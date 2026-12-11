import assert from "node:assert/strict";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  realpathSync,
} from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import {
  assertRelease,
  command,
  jsonFile,
  sanitizedError,
  validateArtifacts,
} from "./lib.mjs";

function assertNotSymlink(target) {
  if (existsSync(target)) {
    assert(
      !lstatSync(target).isSymbolicLink(),
      `拒绝通过符号链接路径部署：${target}`,
    );
  }
}

try {
  const directory = path.resolve("artifacts/ci");
  const manifest = await validateArtifacts(directory);
  assertRelease(manifest);
  const report = await jsonFile(path.join(directory, "registry-report.json"));
  assert.equal(
    report.commit,
    manifest.commit,
    "缺少同一提交的 npm 发布成功回执",
  );
  assert.equal(report.version, manifest.version);
  assert.equal(report.tag, manifest.version);
  assert.deepEqual(
    report.packages.map(({ name, version, integrity }) => ({
      name,
      version,
      integrity,
    })),
    manifest.packages.map(({ name, integrity }) => ({
      name,
      version: manifest.version,
      integrity,
    })),
    "发布回执必须覆盖全部已验证包",
  );

  const root = process.env.SELFUI_DEPLOY_ROOT;
  const site = process.env.SELFUI_SITE_URL;
  assert(
    root === "/Users/a1/home/selfui" &&
      site === "https://selfui.shenmo.club",
    "拒绝部署到未授权的目录或入口",
  );

  assert(existsSync(root), "SelfUI 部署根目录不存在");
  assertNotSymlink(root);
  const expectedRoot = path.join(homedir(), "home/selfui");
  assert.equal(
    realpathSync(root),
    realpathSync(expectedRoot),
    "部署根目录必须指向当前用户的 home/selfui",
  );

  const releasesDir = path.join(root, "releases");
  const incomingRoot = path.join(
    releasesDir,
    `${manifest.version}-${manifest.commit}`,
  );
  const incomingDir = path.join(incomingRoot, "incoming");
  for (const dir of [releasesDir, incomingRoot, incomingDir]) {
    assertNotSymlink(dir);
  }
  mkdirSync(incomingDir, { recursive: true });
  for (const dir of [root, releasesDir, incomingRoot, incomingDir]) {
    assertNotSymlink(dir);
  }
  const realRoot = realpathSync(root);
  const realIncoming = realpathSync(incomingDir);
  assert(
    realIncoming.startsWith(realRoot + path.sep),
    "待部署目录必须位于 SelfUI 根目录内",
  );

  copyFileSync(
    path.join(directory, "site.tar.gz"),
    path.join(incomingDir, "site.tar.gz"),
  );
  copyFileSync(
    path.join(directory, "manifest.json"),
    path.join(incomingDir, "manifest.json"),
  );
  copyFileSync(
    path.resolve("deploy/mac-selfui/deploy.py"),
    path.join(incomingDir, "deploy.py"),
  );

  let localFailure;
  try {
    command("/usr/bin/python3", [
      path.join(incomingDir, "deploy.py"),
      "--root",
      root,
      "--release",
      incomingRoot,
      "--site",
      site,
    ]);
  } catch (error) {
    localFailure = error;
  }

  const result = (
    await readFile(path.join(incomingRoot, "deployment-result.json"), "utf8")
  ).trim();
  const parsed = JSON.parse(result);
  await writeFile(
    path.join(directory, "deployment-result.json"),
    result + "\n",
  );
  if (localFailure)
    throw new Error(
      parsed.error ?? "本机部署执行失败，必须核对回执，不能冒充已回退",
    );
  assert.equal(parsed.status, "successful");
  assert.equal(parsed.commit, manifest.commit);
  assert.equal(parsed.version, manifest.version);
  assert.equal(
    parsed.containerBefore,
    parsed.containerAfter,
    "部署期间 SelfUI 容器身份或生命周期发生变化",
  );
  console.log(`Mac 更新及实际入口验收完成：${manifest.version}，未重启容器`);
} catch (error) {
  console.error(sanitizedError(error));
  // 未生成本地回执时不猜测是否切换或回退，只记录本次任务失败。
  try {
    const file = path.resolve("artifacts/ci/deployment-result.json");
    if (!existsSync(file))
      await writeFile(
        file,
        JSON.stringify(
          {
            status: "failed",
            deployState: "unknown",
            version: process.env.SELFUI_RELEASE_TAG,
            commit: process.env.SELFUI_COMMIT,
            error: sanitizedError(error),
          },
          null,
          2,
        ) + "\n",
      );
  } catch {
    /* 发布产物缺失时保留原始错误。 */
  }
  process.exitCode = 1;
}
