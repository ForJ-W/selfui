import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile, mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  assertRelease,
  assertReleaseAncestry,
  assertTagTarget,
  npm as runNpm,
  sanitizedError,
  compareVersions,
  integrity,
  packageOrder,
  publishRelease,
  safePath,
  validateArtifacts,
  validatePackageSources,
} from "./lib.mjs";

const commit = "a".repeat(40);
function fixture() {
  return {
    schema: 1,
    version: "0.7.1",
    commit,
    packages: packageOrder.map((name) => ({
      name: `@selfui/${name}`,
      file: `packages/${name}.tgz`,
      integrity: integrity(Buffer.from(name)),
    })),
    site: {
      file: "site.tar.gz",
      integrity: integrity(Buffer.from("site")),
      files: {
        "index.html": "b".repeat(64),
        "selfui-release.json": "c".repeat(64),
      },
    },
  };
}
function registryFixture(manifest, existing = 0, failName) {
  const values = new Map();
  const events = [];
  const metadata = (item) => ({
    name: item.name,
    version: manifest.version,
    gitHead: manifest.commit,
    dist: { integrity: item.integrity },
  });
  for (const item of manifest.packages.slice(0, existing))
    values.set(item.name, metadata(item));
  return {
    values,
    events,
    adapter: {
      async lookup(name, version) {
        return version === "latest"
          ? (values.get(name + ":latest") ?? null)
          : (values.get(name) ?? null);
      },
      async upload(item) {
        events.push("upload:" + item.name);
        if (item.name === failName) throw Error("模拟上传失败");
        values.set(item.name, metadata(item));
      },
      async verifyTarball(_metadata, item) {
        events.push("verify:" + item.name);
      },
      async promote(item) {
        events.push("latest:" + item.name);
        values.set(item.name + ":latest", metadata(item));
      },
    },
  };
}

test("正式标签、任务引用、包版本和源提交必须同时匹配", () => {
  const manifest = { ...fixture(), version: "1.0.0" };
  const event = (tag) => ({ tag, ref: `refs/tags/${tag}`, commit });
  assert.deepEqual(assertRelease(manifest, event("1.0.0")), {
    tag: "1.0.0",
    version: "1.0.0",
  });
  for (const tag of [
    "v1.0.0",
    "release/1.0.0",
    "1.0.0.1",
    "1.0.0.0",
    "1.0.0-rc.1",
    "1.0.0-dev.1",
    "other",
    "1.0.1",
    "0.7.1",
    "0.0.0",
    "01.0.0",
    "1.2.3'evil",
  ])
    assert.throws(() => assertRelease(manifest, event(tag)));
  assert.throws(() =>
    assertRelease(manifest, { ...event("1.0.0"), ref: "refs/heads/main" }),
  );
  assert.throws(() =>
    assertRelease(manifest, { ...event("1.0.0"), commit: "b".repeat(40) }),
  );
});
test("版本比较不允许字典顺序或大整数截断", () => {
  assert.equal(compareVersions("0.7.10", "0.7.9"), 1);
  assert.equal(
    compareVersions("9007199254740993.0.0", "9007199254740992.0.0"),
    1,
  );
});
test("产物路径拒绝越界和不同平台分隔符", () => {
  for (const name of ["../a", "/tmp/a", "a/../b", "a\\b", "a//b", "./a"])
    assert.throws(() => safePath(os.tmpdir(), name));
});
test("部分发布失败不推进任何 latest，再运行只补缺失包", async () => {
  const manifest = fixture();
  const state = registryFixture(manifest, 2, "@selfui/auth");
  await assert.rejects(publishRelease(manifest, state.adapter), /模拟上传失败/);
  assert(!state.events.some((event) => event.startsWith("latest:")));
  const resumed = registryFixture(manifest, 3);
  const report = await publishRelease(manifest, resumed.adapter);
  assert.equal(report.filter((item) => item.reused).length, 3);
  assert.equal(
    resumed.events.filter((event) => event.startsWith("upload:")).length,
    2,
  );
  assert(
    resumed.events.indexOf("latest:@selfui/utils") >
      resumed.events.indexOf("verify:@selfui/account"),
  );
});
test("已存在版本内容不一致时，在任何上传之前失败", async () => {
  const manifest = fixture(),
    state = registryFixture(manifest, 1);
  state.values.get("@selfui/utils").gitHead = "b".repeat(40);
  await assert.rejects(publishRelease(manifest, state.adapter), /来自其他提交/);
  assert.equal(state.events.length, 0);
});
test("Forgejo omission of gitHead is supported only with matching archived bytes", async () => {
  const manifest = fixture();
  const matching = registryFixture(manifest, 1);
  const lookup = matching.adapter.lookup;
  matching.adapter.lookup = async (...args) => {
    const value = await lookup(...args);
    if (!value) return null;
    const { gitHead, ...rest } = value;
    return rest;
  };
  const report = await publishRelease(manifest, matching.adapter);
  assert.equal(report.filter((item) => item.reused).length, 1);
  assert(matching.events.includes("verify:@selfui/utils"));

  const mismatch = registryFixture(manifest, 1);
  delete mismatch.values.get("@selfui/utils").gitHead;
  mismatch.adapter.verifyTarball = async () => {
    throw Error("registry tarball mismatch");
  };
  await assert.rejects(publishRelease(manifest, mismatch.adapter), /registry tarball mismatch/);
  assert.deepEqual(mismatch.events, []);
});
test("旧构建不能回退 registry latest", async () => {
  const manifest = fixture(),
    state = registryFixture(manifest);
  state.values.set("@selfui/core:latest", { version: "0.8.0" });
  await assert.rejects(publishRelease(manifest, state.adapter), /禁止旧发布/);
  assert.equal(state.events.length, 0);
});
test("全部存在且一致的发布可安全重入", async () => {
  const manifest = fixture(),
    state = registryFixture(manifest, 5);
  const first = await publishRelease(manifest, state.adapter);
  assert(first.every((item) => item.reused));
  state.events.length = 0;
  await publishRelease(manifest, state.adapter);
  assert(
    !state.events.some(
      (event) => event.startsWith("upload:") || event.startsWith("latest:"),
    ),
  );
});
test("the checked package tarball must embed the tagged source, name and version", async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), "selfui-source-proof-"));
  const packageDir = path.join(folder, "package");
  const manifest = fixture();
  const item = manifest.packages[0];
  try {
    await mkdir(packageDir);
    await mkdir(path.join(folder, "packages"));
    async function writeTarball(metadata) {
      await writeFile(path.join(packageDir, "package.json"), JSON.stringify(metadata));
      const tar = spawnSync("tar", ["-czf", path.join(folder, item.file), "-C", folder, "package/package.json"]);
      assert.equal(tar.status, 0, tar.error?.message ?? tar.stderr?.toString());
    }
    const correct = { name: item.name, version: manifest.version, gitHead: manifest.commit };
    const partial = { ...manifest, packages: [item] };
    await writeTarball(correct);
    validatePackageSources(folder, partial);
    for (const change of [
      { name: "@selfui/wrong" },
      { version: "9.0.0" },
      { gitHead: "f".repeat(40) },
      { gitHead: undefined },
    ]) {
      await writeTarball({ ...correct, ...change });
      assert.throws(() => validatePackageSources(folder, partial), /产物.*不匹配/);
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
test("产物校验检查实际字节而不是只相信清单", async () => {
  const directory = await mkdtemp(
    path.join(os.tmpdir(), "selfui-artifact-test-"),
  );
  try {
    const manifest = fixture();
    await mkdir(path.join(directory, "packages"));
    for (const item of manifest.packages)
      await writeFile(path.join(directory, item.file), item.name.split("/")[1]);
    await writeFile(path.join(directory, "site.tar.gz"), "site");
    await writeFile(
      path.join(directory, "manifest.json"),
      JSON.stringify(manifest),
    );
    await validateArtifacts(directory);
    await writeFile(
      path.join(directory, manifest.packages[0].file),
      "tampered",
    );
    await assert.rejects(validateArtifacts(directory), /完整性不匹配/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("CI 必须完整校验，发布与部署依赖成功产物且不依赖 tar 缓存", async () => {
  const yaml = await readFile(".onedev-buildspec.yml", "utf8");
  assert(!yaml.includes("SetupCacheStep"));
  const artifactBuilder = await readFile("ci/artifacts.mjs", "utf8");
  assert(artifactBuilder.includes('"run.sh"'), "下游产物必须包含阶段 shell");
  const runner = await readFile("ci/run.sh", "utf8");
  assert(runner.includes("npm run release:check"));
  assert(runner.includes("SELFUI_CI_PROVIDER"), "CI 必须区分 OneDev 与 Forgejo 提供方");
  assert(yaml.includes("bash ./ci/run.sh ci"));
  assert(yaml.includes("bash ./artifacts/ci/runner/run.sh publish"));
  const publish = yaml.slice(
    yaml.indexOf("  - name: publish\n"),
    yaml.indexOf("  - name: deploy\n"),
  );
  assert(
    publish.includes(
      "branch_artifacts.py --project-id 80 --branch main --job ci --layout selfui",
    ),
  );
  assert(publish.includes("@secret:access-token@"));
  assert(
    !publish.includes("jobDependencies:") && !publish.includes("run.sh ci"),
  );
  assert(yaml.includes("jobName: publish"));
  assert.equal((yaml.match(/requireSuccessful: true/g) ?? []).length, 1);
  const deploy = yaml.slice(yaml.indexOf("  - name: deploy\n"));
  assert(deploy.includes("bash ./artifacts/ci/runner/run.sh deploy"));
  assert.doesNotMatch(deploy, /^    triggers:/m, "部署必须由用户手动触发");
  for (const [name, value] of [
    ["SELFUI_RELEASE_TAG", "@tag@"],
    ["SELFUI_REF", "@ref@"],
    ["SELFUI_COMMIT", "@commit_hash@"],
  ]) {
    const binding = new RegExp(
      `^[ ]+- name: ${name}\n[ ]+value: (["'])${value}\\1$`,
      "m",
    );
    assert.match(publish, binding, `publish 缺少 ${name} 的 OneDev 绑定`);
    assert.match(deploy, binding, `deploy 缺少 ${name} 的 OneDev 绑定`);
  }
  assert(
    !deploy.includes("access-token") && !deploy.includes("SELFUI_NPM_TOKEN"),
  );
});
test("提交门禁覆盖全部应用的功能公共复用", async () => {
  const manifest = JSON.parse(await readFile("package.json", "utf8"));
  assert.match(manifest.scripts.verify, /npm run check:boundaries/);
  const boundaries = await readFile("scripts/check-boundaries.mjs", "utf8");
  assert.match(boundaries, /auditApplicationReuse/);
  assert.match(boundaries, /src\/applications\//);
  const policy = await readFile("packages/utils/tooling/ui-policy.mjs", "utf8");
  assert.match(policy, /application-public-import/);
  assert.match(policy, /package-internal-import/);
});
test("依赖安全审计覆盖正式 npm 的完整依赖树并阻断 CI", async () => {
  const manifest = JSON.parse(await readFile("package.json", "utf8"));
  assert.equal(
    manifest.scripts["audit:dependencies"],
    "npm audit --include=dev --include=optional --include=peer --registry=https://registry.npmjs.org",
  );
  const runner = await readFile("ci/run.sh", "utf8");
  const ci = runner.slice(
    runner.indexOf("    ci)"),
    runner.indexOf("    publish)"),
  );
  assert.match(runner, /^set -eu$/m);
  assert.match(ci, /^        npm run audit:dependencies$/m);
  assert.match(ci, /^        npm ci --cache \.npm --prefer-offline$/m);
  const auditIndex = ci.indexOf("npm run audit:dependencies");
  assert(ci.indexOf("npm ci ") < auditIndex);
  assert(auditIndex < ci.indexOf("npm run release:check"));
  assert(!ci.includes("||"));
});

test("Mac 原生预览是可选的回环 sidecar，静态站不启用预览路由", async () => {
  const root = "deploy/mac-selfui";
  const compose = await readFile(`${root}/compose.yml`, "utf8");
  const [site, gateway] = compose.split(/^  gateway:\s*$/m);
  assert.match(site, /^  selfui:$/m);
  assert.ok(gateway, "missing opt-in gateway service");
  assert.doesNotMatch(site, /native-preview/);
  assert.match(gateway, /^    profiles: \[native-preview\]$/m);
  assert.match(gateway, /^    network_mode: service:selfui$/m);
  assert.match(
    gateway,
    /image: docker\.io\/library\/node:.+@sha256:[a-f0-9]{64}$/m,
  );
  assert.match(
    gateway,
    /SELFUI_PREVIEW_PROXY_TOKEN_FILE: \/run\/selfui-preview\/proxy-token/,
  );
  assert.doesNotMatch(gateway, /^    (ports|privileged|build):/m);
  const preview = await readFile(
    `${root}/native-preview.location.conf.example`,
    "utf8",
  );
  assert.match(preview, /proxy_pass http:\/\/127\.0\.0\.1:5191;/);
  assert.match(preview, /proxy_buffering off;/);
  assert.doesNotMatch(
    await readFile(`${root}/nginx.conf`, "utf8"),
    /native-preview/,
  );
});

test("Mac 发布失败/恢复与路径安全回归", () => {
  const python =
    process.env.SELFUI_PYTHON ??
    (process.platform === "win32" ? "python" : "python3");
  const result = spawnSync(
    python,
    [
      "-m",
      "unittest",
      "discover",
      "-s",
      "deploy/mac-selfui",
      "-p",
      "test_deploy.py",
      "-v",
    ],
    { encoding: "utf8" },
  );
  assert.equal(
    result.status,
    0,
    (result.stdout ?? "") +
      (result.stderr ?? "") +
      (result.error?.message ?? ""),
  );
});

test("正式标签必须指向提交本身而非祖先", () => {
  assertTagTarget(`${commit}\trefs/tags/1.0.0`, "1.0.0", commit);
  assertTagTarget(
    `${"b".repeat(40)}\trefs/tags/1.0.0\n${commit}\trefs/tags/1.0.0^{}`,
    "1.0.0",
    commit,
  );
  assert.throws(() =>
    assertTagTarget(`${"b".repeat(40)}\trefs/tags/1.0.0`, "1.0.0", commit),
  );
  assert.throws(() => assertTagTarget("", "1.0.0", commit));
});
test("npm 子进程使用真实命令，不误用 Termux linker64", () => {
  assert.match(runNpm(["--version"], { capture: true }), /^\d+\.\d+\.\d+/);
});

test("诊断同时隐藏发布令牌及其编码派生形式", () => {
  const previous = process.env.SELFUI_NPM_TOKEN;
  try {
    process.env.SELFUI_NPM_TOKEN = "fake-forgejo-token-for-regression";
    const base64 = Buffer.from(process.env.SELFUI_NPM_TOKEN).toString("base64");
    const result = sanitizedError({
      message: `${process.env.SELFUI_NPM_TOKEN} ${base64}`,
      stderr: "fake-forgejo-token-for-regression",
    });
    assert(!result.includes("fake-forgejo-token") && !result.includes(base64));
  } finally {
    if (previous === undefined) delete process.env.SELFUI_NPM_TOKEN;
    else process.env.SELFUI_NPM_TOKEN = previous;
  }
});

test("发布必须读取正式标签与 main，并验证实际祖先", () => {
  const calls = [];
  assertReleaseAncestry("/tmp/test-source", "1.0.0", commit, {}, (...args) => calls.push(args));
  assert(calls[1][1].includes("--no-tags"));
  assert(calls[1][1].includes("refs/tags/1.0.0:refs/tags/1.0.0"));
  assert(calls[1][1].includes("refs/heads/main:refs/heads/release-main"));
  assert(calls[2][1].includes("--is-ancestor"));
  assert.throws(() => assertReleaseAncestry("/tmp/test-source", "v1.0.0", commit, {}, () => {}));
});
