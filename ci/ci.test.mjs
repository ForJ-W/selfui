import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  assertRelease,
  assertReleaseAncestry,
  assertTagTarget,
  npm as runNpm,
  parseNpmViewOutput,
  sanitizedError,
  compareVersions,
  integrity,
  packageOrder,
  publishRelease,
  registry,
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
test("Forgejo splits branch ci.yml and tag release.yml with local Mac deployment", async () => {
  assert.equal(existsSync(".forgejo/workflows/release.yml"), true);
  const ciWorkflow = await readFile(".forgejo/workflows/ci.yml", "utf8");
  const releaseWorkflow = await readFile(".forgejo/workflows/release.yml", "utf8");
  const forbidden =
    /workflow_dispatch|\bprobe:|FORGEJO_ARTIFACT_TOKEN|secrets\.SELFUI_NPM_TOKEN|onedev|dev\.shenmo\.club|branch_artifacts\.py|\bssh\b|\bscp\b|a1@192\.168\.101\.5|SELFUI_DEPLOY_HOST|SELFUI_CONFIRM_PRODUCTION/;
  assert.doesNotMatch(ciWorkflow, forbidden);
  assert.doesNotMatch(releaseWorkflow, forbidden);

  assert.match(ciWorkflow, /^  ci:/m);
  assert.doesNotMatch(ciWorkflow, /^  (?:publish|deploy):|\btags:/m);

  const publishIndex = releaseWorkflow.indexOf("  publish:");
  const deployIndex = releaseWorkflow.indexOf("  deploy:");
  assert(publishIndex > 0 && deployIndex > publishIndex);
  assert.doesNotMatch(releaseWorkflow, /^  ci:|\bbranches:/m);

  const ciJob = ciWorkflow;
  const publishJob = releaseWorkflow.slice(publishIndex, deployIndex);
  const deployJob = releaseWorkflow.slice(deployIndex);

  assert.match(ciJob, /runs-on:\s*p60-termux/);
  assert.match(ciJob, /github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'/);
  assert.match(ciJob, /bash \.\/ci\/run\.sh ci/);
  assert.doesNotMatch(ciJob, /REGISTRY_ACCESS_TOKEN/);

  assert.match(publishJob, /runs-on:\s*p60-termux/);
  assert.match(publishJob, /github\.event_name == 'push' && startsWith\(github\.ref, 'refs\/tags\/'\)/);
  assert.match(publishJob, /forgejo_release\.py branch/);
  assert.match(publishJob, /node ci\/publish\.mjs/);
  assert.match(publishJob, /REGISTRY_ACCESS_TOKEN:\s*\$\{\{ secrets\.REGISTRY_ACCESS_TOKEN \}\}/);
  assert.doesNotMatch(publishJob, /npm (ci|run verify|run build)|run\.sh ci/);

  assert.match(deployJob, /needs:\s*\[publish\]/);
  assert.match(deployJob, /runs-on:\s*mbp17-c02/);
  assert.match(deployJob, /!cancelled\(\) && github\.event_name == 'push' && startsWith\(github\.ref, 'refs\/tags\/'\) && needs\.publish\.result == 'success'/);
  assert.match(deployJob, /python3 -B ci\/forgejo_release\.py current-release/);
  assert.match(deployJob, /node ci\/deploy\.mjs/);
  assert.match(deployJob, /SELFUI_DEPLOY_ROOT:\s*\/Users\/a1\/home\/selfui/);
  assert.match(deployJob, /SELFUI_SITE_URL:\s*https:\/\/selfui\.shenmo\.club/);
  assert.doesNotMatch(deployJob, /runner-env\.sh|REGISTRY_ACCESS_TOKEN|node ci\/publish\.mjs/);

  const launcher = await readFile("ci/deploy.mjs", "utf8");
  assert.doesNotMatch(
    launcher,
    /\bssh\b|\bscp\b|a1@192\.168\.101\.5|SELFUI_DEPLOY_HOST|SELFUI_CONFIRM_PRODUCTION/,
  );
  assert.match(launcher, /command\("\/usr\/bin\/python3"/);

  assert.equal(registry, "https://for.shenmo.club/api/packages/pub/npm/");

  const publisher = await readFile("ci/publish.mjs", "utf8");
  assert.match(publisher, /"--tag",\s*"candidate"/);
  assert.doesNotMatch(publisher, /release-\$\{manifest\.version\}/);
  assert.match(
    publisher,
    /\/\/for\.shenmo\.club\/api\/packages\/pub\/npm\/:_authToken=\$\{REGISTRY_ACCESS_TOKEN\}/,
  );
  const verifySection = publisher.slice(publisher.indexOf("async verifyTarball"));
  assert.doesNotMatch(verifySection, /Authorization:\s*`token/);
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

test("Mac 静态站为纯单容器部署，不启用网关 sidecar 或额外代理路由", async () => {
  const root = "deploy/mac-selfui";
  const compose = await readFile(`${root}/compose.yml`, "utf8");
  assert.match(compose, /^  selfui:$/m);
  assert.doesNotMatch(compose, /^  gateway:/m);
  assert.doesNotMatch(compose, /native-preview/);
  assert.equal(existsSync(`${root}/native-preview.location.conf.example`), false);
  assert.doesNotMatch(
    await readFile(`${root}/nginx.conf`, "utf8"),
    /native-preview/,
  );
});

test("GitHub Apple 快照工作流与 Forgejo 完全单向隔离，且 CI 通过密钥只读拉取产物", async () => {
  const ghWorkflow = await readFile(
    ".github/workflows/export-apple-snapshots.yml",
    "utf8",
  );
  assert.doesNotMatch(
    ghWorkflow,
    /forgejo|shenmo|onedev|SELFUI_JOB_TOKEN|SELFUI_GITHUB_TOKEN|SELFUI_APPLE_SNAPSHOTS_REPO|workflow_dispatch.*https?:/i,
  );
  assert.match(ghWorkflow, /runs-on:\s*macos-15/);
  assert.match(ghWorkflow, /GITHUB_TOKEN/);
  assert.match(ghWorkflow, /apple-snapshots\.tar\.gz/);

  const forgejoCi = await readFile(".forgejo/workflows/ci.yml", "utf8");
  assert.match(forgejoCi, /fetch-depth:\s*2/);
  assert.match(forgejoCi, /secrets\.SELFUI_GITHUB_TOKEN/);
  assert.match(forgejoCi, /secrets\.SELFUI_APPLE_SNAPSHOTS_REPO/);

  const runner = await readFile("ci/run.sh", "utf8");
  const ci = runner.slice(
    runner.indexOf("    ci)"),
    runner.indexOf("    publish)"),
  );
  const pullIndex = ci.indexOf("npm run native:snapshots:pull");
  assert(pullIndex > ci.indexOf("npm run audit:dependencies"));
  assert(pullIndex < ci.indexOf("npm run release:check"));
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
  const previous = process.env.REGISTRY_ACCESS_TOKEN;
  try {
    process.env.REGISTRY_ACCESS_TOKEN = "fake-forgejo-token-for-regression";
    const base64 = Buffer.from(process.env.REGISTRY_ACCESS_TOKEN).toString("base64");
    const result = sanitizedError({
      message: `${process.env.REGISTRY_ACCESS_TOKEN} ${base64}`,
      stderr: "fake-forgejo-token-for-regression",
    });
    assert(!result.includes("fake-forgejo-token") && !result.includes(base64));
  } finally {
    if (previous === undefined) delete process.env.REGISTRY_ACCESS_TOKEN;
    else process.env.REGISTRY_ACCESS_TOKEN = previous;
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

test("首次发布尚无 latest 标签时，npm view 空输出视为未发布而非 JSON 解析失败", async () => {
  assert.equal(parseNpmViewOutput(""), null);
  assert.equal(parseNpmViewOutput("  \n "), null);
  assert.deepEqual(parseNpmViewOutput('{"version":"1.1.22"}'), { version: "1.1.22" });
  assert.throws(() => parseNpmViewOutput("not-json"), SyntaxError);
  const publisher = await readFile("ci/publish.mjs", "utf8");
  assert.match(publisher, /\bparseNpmViewOutput\b/);
});
