import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  assertRelease,
  integrity,
  npm,
  publishRelease,
  registry,
  safePath,
  sanitizedError,
  validateArtifacts,
} from "./lib.mjs";

let temporary;
try {
  const directory = path.resolve("ci-artifacts");
  const manifest = await validateArtifacts(directory);
  assertRelease(manifest);
  assert(process.env.SELFUI_NPM_TOKEN, "缺少任务级 npm 发布凭据");
  temporary = await mkdtemp(path.join(os.tmpdir(), "selfui-npm-"));
  const config = path.join(temporary, "npmrc");
  await writeFile(
    config,
    "//dev.shenmo.club/ui/~npm/:_authToken=${SELFUI_NPM_TOKEN}\n",
    { mode: 0o600 },
  );
  const env = {
    ...process.env,
    NPM_CONFIG_USERCONFIG: config,
    NPM_CONFIG_CACHE: path.join(temporary, "cache"),
  };
  function lookup(name, version) {
    try {
      return JSON.parse(
        npm(["view", `${name}@${version}`, "--registry", registry, "--json"], {
          env,
          capture: true,
        }),
      );
    } catch (error) {
      let parsed;
      try {
        parsed = JSON.parse(error.stdout);
      } catch {
        /* 非 JSON 错误不得冒充版本不存在。 */
      }
      if (parsed?.error?.code === "E404") return null;
      throw error;
    }
  }
  const packages = await publishRelease(manifest, {
    lookup,
    upload(item) {
      console.log(`上传候选 ${item.name}@${manifest.version}`);
      npm(
        [
          "publish",
          safePath(directory, item.file),
          "--registry",
          registry,
          "--tag",
          `release-${manifest.version}`,
          "--ignore-scripts",
        ],
        { env },
      );
    },
    promote(item) {
      npm(
        [
          "dist-tag",
          "add",
          `${item.name}@${manifest.version}`,
          "latest",
          "--registry",
          registry,
        ],
        { env },
      );
    },
    async verifyTarball(metadata, item) {
      const url = new URL(metadata.dist.tarball);
      assert(
        url.protocol === "https:" &&
          url.host === new URL(registry).host &&
          url.pathname.startsWith(new URL(registry).pathname),
        "registry 返回了未授权的 tarball 地址",
      );
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${process.env.SELFUI_NPM_TOKEN}` },
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
      });
      assert(response.ok, `无法下载已发布包：HTTP ${response.status}`);
      assert.equal(
        integrity(Buffer.from(await response.arrayBuffer())),
        item.integrity,
        "registry 实际 tarball 与 CI 产物不一致",
      );
    },
  });
  await writeFile(
    path.join(directory, "registry-report.json"),
    JSON.stringify(
      { version: manifest.version, commit: manifest.commit, packages },
      null,
      2,
    ) + "\n",
  );
  console.log(`正式发布核验完成：${manifest.version} / ${manifest.commit}`);
} catch (error) {
  console.error(sanitizedError(error));
  process.exitCode = 1;
} finally {
  if (temporary) await rm(temporary, { recursive: true, force: true });
}
