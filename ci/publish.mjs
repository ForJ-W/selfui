import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  assertRelease,
  assertReleaseAncestry,
  assertTagTarget,
  command,
  integrity,
  npm,
  publishRelease,
  registry,
  safePath,
  sanitizedError,
  validateArtifacts,
  validatePackageSources,
} from "./lib.mjs";

let temporary;
try {
  const directory = path.resolve("artifacts/ci");
  const manifest = await validateArtifacts(directory);
  const release = assertRelease(manifest);
  validatePackageSources(directory, manifest);
  const releaseTag = release.tag;
  const token = process.env.REGISTRY_ACCESS_TOKEN;
  assert(
    token &&
      !token.includes(":") &&
      /^[A-Za-z0-9._~+/=-]{16,512}$/.test(token),
    "缺少有效的 Forgejo npm 发布凭据",
  );
  temporary = await mkdtemp(path.join(os.tmpdir(), "selfui-npm-"));
  const config = path.join(temporary, "npmrc");
  await writeFile(
    config,
    "//for.shenmo.club/api/packages/ui/npm/:_authToken=${REGISTRY_ACCESS_TOKEN}\n",
    { mode: 0o600 },
  );
  const checkoutToken = process.env.FORGEJO_TOKEN;
  assert(checkoutToken, "缺少 Forgejo 仓库只读任务凭据");
  const gitAuthorization = Buffer.from(`x-access-token:${checkoutToken}`).toString("base64");
  const gitEnv = {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    GIT_CONFIG_COUNT: "3",
    GIT_CONFIG_KEY_0: "http.https://for.shenmo.club/ui/selfui.git.extraHeader",
    GIT_CONFIG_VALUE_0: "Authorization: Basic " + gitAuthorization,
    GIT_CONFIG_KEY_1: "credential.helper",
    GIT_CONFIG_VALUE_1: "",
    GIT_CONFIG_KEY_2: "http.followRedirects",
    GIT_CONFIG_VALUE_2: "false",
  };
  for (const key of Object.keys(gitEnv))
    if (key.startsWith("GIT_TRACE") || key === "GIT_CURL_VERBOSE")
      delete gitEnv[key];
  const refs = command(
    "git",
    [
      "ls-remote",
      "https://for.shenmo.club/ui/selfui.git",
      `refs/tags/${releaseTag}`,
      `refs/tags/${releaseTag}^{}`,
    ],
    { env: gitEnv, capture: true },
  );
  assertTagTarget(refs, releaseTag, manifest.commit);
  assertReleaseAncestry(temporary, releaseTag, manifest.commit, gitEnv);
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
        headers: { Authorization: `token ${token}` },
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
      { version: manifest.version, tag: releaseTag, commit: manifest.commit, packages },
      null,
      2,
    ) + "\n",
  );
  console.log(`正式发布核验完成：${releaseTag} / ${manifest.commit}`);
} catch (error) {
  console.error(sanitizedError(error));
  process.exitCode = 1;
} finally {
  if (temporary) await rm(temporary, { recursive: true, force: true });
}
