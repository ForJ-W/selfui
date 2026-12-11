import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const registry = "https://for.shenmo.club/api/packages/pub/npm/";
export const packageOrder = ["utils", "core", "application", "auth", "account"];
export const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export const releaseTagPattern = /^[1-9]\d*\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
export const digest = (bytes, algorithm = "sha256") =>
  createHash(algorithm).update(bytes).digest("hex");
export const integrity = (bytes) =>
  "sha512-" + createHash("sha512").update(bytes).digest("base64");
export const jsonFile = async (file) =>
  JSON.parse(await readFile(file, "utf8"));

export function parseNpmViewOutput(output) {
  const trimmed = String(output ?? "").trim();
  if (!trimmed) return null;
  return JSON.parse(trimmed);
}

export function compareVersions(a, b) {
  assert(
    stableVersion.test(a) && stableVersion.test(b),
    "只接受无前缀的正式 SemVer",
  );
  const left = a.split(".").map(BigInt),
    right = b.split(".").map(BigInt);
  for (let i = 0; i < 3; i++)
    if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
  return 0;
}

export function safePath(root, relative) {
  assert(
    typeof relative === "string" &&
      relative &&
      !relative.includes("\\") &&
      !relative.includes("\0"),
    "无效的产物路径",
  );
  assert(
    !path.posix.isAbsolute(relative) &&
      !relative
        .split("/")
        .some((part) => part === ".." || part === "." || !part),
    "产物路径越界",
  );
  const result = path.resolve(root, ...relative.split("/"));
  assert(
    result.startsWith(path.resolve(root) + path.sep),
    "产物必须位于指定目录内",
  );
  return result;
}

export function command(
  file,
  args,
  { capture = false, env = process.env, cwd = process.cwd(), input } = {},
) {
  const result = spawnSync(file, args, {
    cwd,
    env,
    input,
    encoding: "utf8",
    stdio: capture ? "pipe" : "inherit",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const error = new Error(
      `${path.basename(file)} 执行失败，退出码 ${result.status}`,
    );
    error.stdout = result.stdout ?? "";
    error.stderr = result.stderr ?? "";
    throw error;
  }
  return result.stdout?.trim() ?? "";
}

export function npm(args, options = {}) {
  // Termux Node 的 execPath 是 linker64，不能拿它启动 npm 的 JS/包装脚本。
  if (process.platform !== "win32") return command("npm", args, options);
  let cli = process.env.npm_execpath;
  if (!cli && process.platform === "win32") {
    const candidate = path.join(
      path.dirname(process.execPath),
      "node_modules/npm/bin/npm-cli.js",
    );
    if (existsSync(candidate)) cli = candidate;
  }
  return cli
    ? command(process.execPath, [cli, ...args], options)
    : command("npm", args, options);
}

export async function validateArtifacts(directory) {
  const manifest = await jsonFile(path.join(directory, "manifest.json"));
  assert(
    manifest.schema === 1 && stableVersion.test(manifest.version),
    "无效的发布清单或正式版本",
  );
  assert(/^[a-f0-9]{40}$/.test(manifest.commit), "无效的源提交");
  assert.deepEqual(
    manifest.packages.map((item) => item.name),
    packageOrder.map((name) => `@selfui/${name}`),
    "发布包集合或顺序不正确",
  );
  for (const item of [...manifest.packages, manifest.site]) {
    const data = await readFile(safePath(directory, item.file));
    assert.equal(
      integrity(data),
      item.integrity,
      `产物完整性不匹配：${item.file}`,
    );
  }
  assert(
    manifest.site.files["index.html"] &&
      manifest.site.files["selfui-release.json"],
    "站点入口或版本信息缺失",
  );
  for (const [name, hash] of Object.entries(manifest.site.files)) {
    safePath(directory, name);
    assert(/^[a-f0-9]{64}$/.test(hash), "无效的站点文件摘要");
  }
  return manifest;
}

export function releaseProductVersion(tag) {
  assert(
    typeof tag === "string" && releaseTagPattern.test(tag),
    "触发标签必须是与包版本一致的三段正式版本 X.Y.Z",
  );
  return tag;
}

export function assertRelease(
  manifest,
  {
    tag = process.env.SELFUI_RELEASE_TAG,
    ref = process.env.SELFUI_REF,
    commit = process.env.SELFUI_COMMIT,
  } = {},
) {
  const version = releaseProductVersion(tag);
  assert.equal(ref, `refs/tags/${tag}`, "发行标签与任务引用必须一致");
  assert.equal(version, manifest.version, "发行标签的产品版本必须等于包版本");
  assert.equal(commit, manifest.commit, "依赖产物必须来自本次构建的同一提交");
  return { tag, version };
}

export function assertTagTarget(refs, tag, commit) {
  releaseProductVersion(tag);
  const entries = new Map(
    refs
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => line.trim().split(/\s+/).reverse()),
  );
  const ref = `refs/tags/${tag}`;
  assert(entries.has(ref), "远端正式标签不存在");
  assert.equal(
    entries.get(ref + "^{}") ?? entries.get(ref),
    commit,
    "远端标签必须准确指向本次发布提交，不能只是可达祖先",
  );
}

// Forgejo's packument omits gitHead. Bind the release to the commit recorded
// inside each verified archive; compare the registry's actual bytes before
// promotion instead of treating a packument field as the source of truth.
export function validatePackageSources(directory, manifest) {
  for (const item of manifest.packages) {
    const archive = safePath(directory, item.file);
    const metadata = JSON.parse(
      command("tar", ["-xOzf", archive, "package/package.json"], { capture: true }),
    );
    assert.equal(metadata.name, item.name, "发布产物的包名不匹配");
    assert.equal(metadata.version, manifest.version, "发布产物的版本不匹配");
    assert.equal(metadata.gitHead, manifest.commit, "发布产物的源提交不匹配");
  }
}

export function assertPublished(metadata, item, manifest) {
  assert.equal(metadata.name, item.name, "registry 包名不匹配");
  assert.equal(metadata.version, manifest.version, "registry 版本不匹配");
  if (metadata.gitHead !== undefined)
    assert.equal(
      metadata.gitHead,
      manifest.commit,
      "已发布版本来自其他提交，禁止覆盖或假成功",
    );
  assert.equal(
    metadata.dist?.integrity,
    item.integrity,
    "已发布版本的内容与验证产物不一致",
  );
}

// registry 不支持跨五个包的事务：先上传候选，全部验真后再推进 latest；失败可重入。
export async function publishRelease(manifest, adapter) {
  const state = [];
  for (const item of manifest.packages) {
    const existing = await adapter.lookup(item.name, manifest.version);
    if (existing) {
      assertPublished(existing, item, manifest);
      await adapter.verifyTarball(existing, item);
    }
    const latest = await adapter.lookup(item.name, "latest");
    if (latest && stableVersion.test(latest.version))
      assert(
        compareVersions(latest.version, manifest.version) <= 0,
        "禁止旧发布回退 registry latest",
      );
    state.push({ item, exists: !!existing });
  }
  for (const entry of state) {
    if (!entry.exists) await adapter.upload(entry.item);
    const confirmed = await adapter.lookup(entry.item.name, manifest.version);
    assert(confirmed, `发布后缺少 ${entry.item.name}`);
    assertPublished(confirmed, entry.item, manifest);
    await adapter.verifyTarball(confirmed, entry.item);
  }
  for (const { item } of state) {
    const latest = await adapter.lookup(item.name, "latest");
    if (latest && stableVersion.test(latest.version))
      assert(
        compareVersions(latest.version, manifest.version) <= 0,
        "并发发布已推进 latest，拒绝降级",
      );
    if (latest?.version !== manifest.version) await adapter.promote(item);
    assertPublished(await adapter.lookup(item.name, "latest"), item, manifest);
  }
  return state.map(({ item, exists }) => ({
    name: item.name,
    version: manifest.version,
    integrity: item.integrity,
    reused: exists,
  }));
}

export function sanitizedError(error) {
  let text = [error.message, error.stderr].filter(Boolean).join("\n");
  for (const token of [process.env.REGISTRY_ACCESS_TOKEN, process.env.FORGEJO_TOKEN]) {
    if (!token) continue;
    for (const secret of [token, Buffer.from(token).toString("base64"),
      Buffer.from(`x-access-token:${token}`).toString("base64")])
      text = text.replaceAll(secret, "<redacted>");
  }
  return text;
}

export function assertReleaseAncestry(directory, tag, commit, env, git = command) {
  releaseProductVersion(tag);
  assert(/^[a-f0-9]{40}$/.test(commit), "无效的源提交");
  const repo = path.join(directory, "release-source.git");
  git("git", ["init", "--bare", "--quiet", repo], { env });
  git("git", ["-C", repo, "fetch", "--quiet", "--filter=blob:none", "--no-tags", "--no-recurse-submodules",
    "https://for.shenmo.club/ui/selfui.git",
    "refs/heads/main:refs/heads/release-main", `refs/tags/${tag}:refs/tags/${tag}`], { env });
  git("git", ["-C", repo, "merge-base", "--is-ancestor", commit, "refs/heads/release-main"], { env });
}
