import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import {
  assertRelease,
  command,
  jsonFile,
  sanitizedError,
  validateArtifacts,
} from "./lib.mjs";

try {
  assert.equal(
    process.env.SELFUI_CONFIRM_PRODUCTION,
    "true",
    "SelfUI production deployment requires explicit opt-in",
  );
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
  const host = process.env.SELFUI_DEPLOY_HOST;
  const root = process.env.SELFUI_DEPLOY_ROOT;
  const site = process.env.SELFUI_SITE_URL;
  assert(
    host === "a1@192.168.101.5" &&
      root === "/Users/a1/home/selfui" &&
      site === "https://selfui.shenmo.club",
    "拒绝部署到未授权的主机、目录或入口",
  );
  const options = [
    "-o",
    "BatchMode=yes",
    "-o",
    "StrictHostKeyChecking=yes",
    "-o",
    "UpdateHostKeys=no",
    "-o",
    "ConnectTimeout=10",
  ];
  const incoming = `${root}/releases/${manifest.version}-${manifest.commit}`;
  // 上传前也核对真实目标及每级目录，不能先沿服务器上的联接写入再验证。
  const preflight = `from pathlib import Path; r=Path("${root}"); p=Path("${incoming}/incoming"); assert not r.is_symlink() and r.resolve()==(Path.home()/"home/selfui").resolve(); assert all(not x.is_symlink() for x in [r,r/"releases",p.parent,p]); assert r.resolve() in p.resolve().parents; p.mkdir(parents=True,exist_ok=True)`;
  command("ssh", [...options, host, `/usr/bin/python3 -c '${preflight}'`]);
  command("scp", [
    ...options,
    path.join(directory, "site.tar.gz"),
    path.join(directory, "manifest.json"),
    path.resolve("deploy/mac-selfui/deploy.py"),
    `${host}:${incoming}/incoming/`,
  ]);
  let remoteFailure;
  try {
    command("ssh", [
      ...options,
      host,
      `/usr/bin/python3 '${incoming}/incoming/deploy.py' --root '${root}' --release '${incoming}' --site '${site}'`,
    ]);
  } catch (error) {
    remoteFailure = error;
  }
  const result = command(
    "ssh",
    [...options, host, `cat '${incoming}/deployment-result.json'`],
    { capture: true },
  );
  const parsed = JSON.parse(result);
  await writeFile(
    path.join(directory, "deployment-result.json"),
    result + "\n",
  );
  if (remoteFailure)
    throw new Error(
      parsed.error ?? "远端执行失败，必须核对回执，不能冒充已回退",
    );
  assert.equal(parsed.status, "successful");
  assert.equal(parsed.commit, manifest.commit);
  assert.equal(parsed.version, manifest.version);
  assert.equal(
    parsed.containerBefore,
    parsed.containerAfter,
    "部署期间 SelfUI 容器身份或生命周期发生变化",
  );
  await writeFile(
    path.join(directory, "deployment-result.json"),
    result + "\n",
  );
  console.log(`Mac 更新及实际入口验收完成：${manifest.version}，未重启容器`);
} catch (error) {
  console.error(sanitizedError(error));
  // 未收到远端回执时不猜测是否切换或回退，只记录本次任务失败。
  try {
    const file = path.resolve("artifacts/ci/deployment-result.json");
    const { existsSync } = await import("node:fs");
    if (!existsSync(file))
      await writeFile(
        file,
        JSON.stringify(
          {
            status: "failed",
            remoteState: "unknown",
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
