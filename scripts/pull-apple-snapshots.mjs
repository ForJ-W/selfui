#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const APPLE_RELEVANT_PATHS = [
  "native/apple/",
  "native/contracts/",
  "ci/check-apple-preview.sh",
  ".github/workflows/export-apple-snapshots.yml",
];

const DEFAULT_API_BASE_URL = "https://api.github.com";
const DEFAULT_RELEASE_TAG = "apple-snapshots";
const DEFAULT_ASSET_NAME = "apple-snapshots.tar.gz";
const DEFAULT_TIMEOUT_MS = 900_000;
const DEFAULT_NOT_FOUND_TIMEOUT_MS = 60_000;
const DEFAULT_POLL_INTERVAL_MS = 15_000;
const ALLOWED_ARCHIVE_ROOTS = new Set(["macos", "ios", "metadata.json"]);
const REPO_SLUG_RE = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;

export function validateRepoSlug(rawSlug) {
  const slug = String(rawSlug ?? "").trim();
  if (!slug || !REPO_SLUG_RE.test(slug)) {
    throw new Error(`Invalid GitHub repository slug: expected "owner/repo".`);
  }
  const [owner, repo] = slug.split("/");
  if (
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".." ||
    slug.includes("..")
  ) {
    throw new Error(`Invalid GitHub repository slug: path traversal segments are not allowed.`);
  }
  return slug;
}

export function sanitizeToken(text, token) {
  let output = String(text ?? "");
  if (!token) {
    return output;
  }
  const candidates = new Set([
    token,
    encodeURIComponent(token),
    Buffer.from(token, "utf8").toString("base64"),
    Buffer.from(`x-access-token:${token}`, "utf8").toString("base64"),
  ]);
  for (const candidate of candidates) {
    if (candidate && candidate.length >= 4) {
      output = output.split(candidate).join("[REDACTED]");
    }
  }
  return output;
}

export function parseReleaseMetadata(body) {
  const text = String(body ?? "");
  const commitMatch = text.match(/(?:^|\s)commit=([0-9a-fA-F]{7,64})(?=\s|$)/);
  const versionMatch = text.match(/(?:^|\s)version=([^\s]+)(?=\s|$)/);
  const runMatch = text.match(/(?:^|\s)run=([^\s]+)(?=\s|$)/);
  return {
    commit: commitMatch ? commitMatch[1] : null,
    version: versionMatch ? versionMatch[1] : null,
    run: runMatch ? runMatch[1] : null,
  };
}

export function isAppleRelevantChange(changedFiles) {
  return (changedFiles || []).some((filePath) => {
    const normalized = String(filePath ?? "").replace(/\\/g, "/");
    return APPLE_RELEVANT_PATHS.some((prefix) =>
      prefix.endsWith("/")
        ? normalized.startsWith(prefix)
        : normalized === prefix,
    );
  });
}

export function isSafeTarEntry(entry) {
  const raw = String(entry ?? "").trim();
  if (!raw) return false;
  if (raw.startsWith("/") || raw.includes("\\")) return false;
  if (/^[A-Za-z]:/.test(raw)) return false;
  const cleaned = raw.replace(/^\.\//, "").replace(/\/+$/, "");
  if (!cleaned) return false;
  const parts = cleaned.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) {
    return false;
  }
  return ALLOWED_ARCHIVE_ROOTS.has(parts[0]);
}

function getGitHeadInfo(repoRoot) {
  try {
    const headSha = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    let changedFiles = [];
    try {
      const diffOut = execFileSync(
        "git",
        ["diff-tree", "--no-commit-id", "--name-only", "-r", headSha],
        {
          cwd: repoRoot,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      changedFiles = diffOut
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    } catch {
      changedFiles = [];
    }
    return { headSha, changedFiles };
  } catch {
    return { headSha: null, changedFiles: [] };
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchReleaseJson({ apiBaseUrl, repoSlug, tag, token, fetchImpl }) {
  const url = `${apiBaseUrl.replace(/\/+$/, "")}/repos/${repoSlug}/releases/tags/${encodeURIComponent(tag)}`;
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "selfui-apple-snapshots-pull",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetchImpl(url, { headers });
  if (response.status === 404) {
    return { status: 404, release: null };
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `GitHub release lookup failed (${response.status}): ${body.slice(0, 200)}`,
    );
  }
  const release = await response.json();
  return { status: response.status, release };
}

async function downloadAssetBuffer({ assetUrl, token, fetchImpl }) {
  const headers = {
    Accept: "application/octet-stream",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "selfui-apple-snapshots-pull",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Never forward Authorization across 301/302/303/307/308 redirects to object storage.
  const firstResponse = await fetchImpl(assetUrl, {
    headers,
    redirect: "manual",
  });

  if (
    firstResponse.status >= 300 &&
    firstResponse.status < 400 &&
    firstResponse.headers?.get("location")
  ) {
    const location = firstResponse.headers.get("location");
    const redirectedUrl = new URL(location, assetUrl).toString();
    const cdnResponse = await fetchImpl(redirectedUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": "selfui-apple-snapshots-pull",
      },
    });
    if (!cdnResponse.ok) {
      throw new Error(
        `GitHub asset redirect download failed (${cdnResponse.status})`,
      );
    }
    return Buffer.from(await cdnResponse.arrayBuffer());
  }

  if (!firstResponse.ok) {
    throw new Error(`GitHub asset download failed (${firstResponse.status})`);
  }
  return Buffer.from(await firstResponse.arrayBuffer());
}

function assertExtractedTreeSafe(rootDir) {
  const stack = [rootDir];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = readdirSync(current, { withFileTypes: false });
    for (const name of entries) {
      const fullPath = path.join(current, name);
      const stat = lstatSync(fullPath);
      if (stat.isSymbolicLink()) {
        throw new Error(`Refusing symbolic link inside archive: ${name}`);
      }
      if (stat.isDirectory()) {
        stack.push(fullPath);
      } else if (!stat.isFile()) {
        throw new Error(`Refusing non-regular entry inside archive: ${name}`);
      }
    }
  }
}

function verifyAndExtractArchive(archiveBuffer, previewsDir) {
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-apple-pull-"));
  try {
    const archivePath = path.join(tempRoot, DEFAULT_ASSET_NAME);
    const extractDir = path.join(tempRoot, "extracted");
    mkdirSync(extractDir, { recursive: true });
    writeFileSync(archivePath, archiveBuffer);

    const listOutput = execFileSync("tar", ["-tzf", archivePath], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    const entries = listOutput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (entries.length === 0) {
      throw new Error("Archive is empty.");
    }
    for (const entry of entries) {
      if (!isSafeTarEntry(entry)) {
        throw new Error(`Unsafe tar entry rejected: ${entry}`);
      }
    }

    execFileSync("tar", ["-xzf", archivePath, "-C", extractDir], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    assertExtractedTreeSafe(extractDir);

    const macosFragment = path.join(extractDir, "macos", "manifest-fragment.json");
    const iosFragment = path.join(extractDir, "ios", "manifest-fragment.json");
    const metadataPath = path.join(extractDir, "metadata.json");
    if (!existsSync(macosFragment) || !existsSync(iosFragment)) {
      throw new Error(
        "Archive is missing required macos/manifest-fragment.json or ios/manifest-fragment.json.",
      );
    }

    let metadata = null;
    if (existsSync(metadataPath)) {
      metadata = JSON.parse(readFileSync(metadataPath, "utf8"));
    }

    mkdirSync(previewsDir, { recursive: true });
    for (const platform of ["macos", "ios"]) {
      const srcDir = path.join(extractDir, platform);
      const destDir = path.join(previewsDir, platform);
      rmSync(destDir, { recursive: true, force: true });
      cpSync(srcDir, destDir, { recursive: true });
    }

    return { metadata };
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

function runMergeSnapshots(repoRoot) {
  const mergeScript = path.join(repoRoot, "scripts", "merge-native-snapshots.mjs");
  execFileSync(process.execPath, [mergeScript], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  execFileSync(process.execPath, [mergeScript, "--check"], {
    cwd: repoRoot,
    stdio: "inherit",
  });
}

export async function pullAppleSnapshots(options = {}) {
  const env = options.env ?? process.env;
  const repoRoot = options.repoRoot ?? process.cwd();
  const previewsDir =
    options.previewsDir ??
    path.join(repoRoot, "apps", "lab", "public", "native-previews");
  const apiBaseUrl =
    options.apiBaseUrl ?? env.SELFUI_GITHUB_API_URL ?? DEFAULT_API_BASE_URL;
  const tag = options.tag ?? DEFAULT_RELEASE_TAG;
  const rawSlug = options.repoSlug ?? env.SELFUI_APPLE_SNAPSHOTS_REPO ?? "";
  const token = options.token ?? env.SELFUI_GITHUB_TOKEN ?? "";
  const strict = Boolean(options.strict);
  const fetchImpl = options.fetchImpl ?? fetch;
  const sleep = options.sleep ?? defaultSleep;
  const now = options.now ?? Date.now;
  const logger = options.logger ?? console;
  const mergeFn = options.mergeFn ?? (() => runMergeSnapshots(repoRoot));

  const timeoutMs = Number.parseInt(
    options.timeoutMs ?? env.SELFUI_APPLE_SNAPSHOTS_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS,
    10,
  );
  const notFoundTimeoutMs =
    options.waitForMatch === false
      ? 0
      : Number.parseInt(
          options.notFoundTimeoutMs ??
            env.SELFUI_APPLE_SNAPSHOTS_NOT_FOUND_TIMEOUT_MS ??
            DEFAULT_NOT_FOUND_TIMEOUT_MS,
          10,
        );
  const pollIntervalMs = Number.parseInt(
    options.pollIntervalMs ??
      env.SELFUI_APPLE_SNAPSHOTS_POLL_MS ??
      DEFAULT_POLL_INTERVAL_MS,
    10,
  );

  if (!rawSlug.trim()) {
    const message =
      "[native:snapshots:pull] SELFUI_APPLE_SNAPSHOTS_REPO is not set; keeping existing local snapshots.";
    if (strict) {
      throw new Error(message);
    }
    logger.log(message);
    return { status: "skipped", reason: "missing-repo-slug" };
  }

  let repoSlug;
  try {
    repoSlug = validateRepoSlug(rawSlug);
  } catch (error) {
    const safeMsg = sanitizeToken(error.message, token);
    if (strict) {
      throw new Error(safeMsg);
    }
    logger.warn(`[native:snapshots:pull] ${safeMsg} Keeping existing snapshots.`);
    return { status: "fallback", reason: "invalid-repo-slug" };
  }

  const gitInfo =
    options.headSha !== undefined || options.changedFiles !== undefined
      ? {
          headSha: options.headSha ?? null,
          changedFiles: options.changedFiles ?? [],
        }
      : getGitHeadInfo(repoRoot);

  const shouldWaitForHead =
    options.waitForMatch ??
    (Boolean(gitInfo.headSha) && isAppleRelevantChange(gitInfo.changedFiles));

  try {
    const effectiveTimeoutMs = shouldWaitForHead
      ? timeoutMs
      : Math.min(notFoundTimeoutMs, timeoutMs);
    const deadline = now() + effectiveTimeoutMs;
    let latestRelease = null;
    let latestAsset = null;
    let latestCommit = null;
    let matchedHead = false;
    let attempt = 0;

    while (true) {
      attempt += 1;
      const { release } = await fetchReleaseJson({
        apiBaseUrl,
        repoSlug,
        tag,
        token,
        fetchImpl,
      });

      if (release) {
        const asset = (release.assets || []).find(
          (item) => item && item.name === DEFAULT_ASSET_NAME,
        );
        if (asset) {
          latestRelease = release;
          latestAsset = asset;
          const meta = parseReleaseMetadata(release.body);
          latestCommit = meta.commit;
          if (!shouldWaitForHead || !gitInfo.headSha || meta.commit === gitInfo.headSha) {
            matchedHead = true;
            break;
          }
        }
      }

      const shouldRetryNotFound = !latestAsset && effectiveTimeoutMs > 0;
      if ((!shouldWaitForHead && !shouldRetryNotFound) || now() >= deadline) {
        break;
      }

      const remaining = deadline - now();
      if (remaining <= 0) {
        break;
      }
      if (!latestAsset && !shouldWaitForHead) {
        logger.log(
          `[native:snapshots:pull] Waiting for release tag "${tag}" to become available (attempt ${attempt})...`,
        );
      } else {
        logger.log(
          `[native:snapshots:pull] Waiting for Apple snapshot release matching ${gitInfo.headSha?.slice(0, 7) ?? "HEAD"} (attempt ${attempt}, current=${latestCommit ?? "none"})...`,
        );
      }
      await sleep(Math.min(pollIntervalMs, remaining));
    }

    if (!latestAsset) {
      const msg = `[native:snapshots:pull] Release tag "${tag}" or asset "${DEFAULT_ASSET_NAME}" not found; keeping existing snapshots.`;
      if (strict) {
        throw new Error(msg);
      }
      logger.warn(msg);
      return { status: "fallback", reason: "release-not-found" };
    }

    if (shouldWaitForHead && !matchedHead) {
      if (strict) {
        throw new Error(
          `[native:snapshots:pull] Timed out waiting for Apple snapshots for commit ${gitInfo.headSha}.`,
        );
      }
      logger.warn(
        `[native:snapshots:pull] Timed out waiting for commit ${gitInfo.headSha?.slice(0, 7)}; falling back to latest available archive (${latestCommit ?? "unknown"}).`,
      );
    }

    const buffer = await downloadAssetBuffer({
      assetUrl: latestAsset.url || latestAsset.browser_download_url,
      token,
      fetchImpl,
    });
    const { metadata } = verifyAndExtractArchive(buffer, previewsDir);
    await mergeFn();

    logger.log(
      `[native:snapshots:pull] Updated macOS & iOS snapshots from ${repoSlug}@${tag} (commit=${metadata?.commit ?? latestCommit ?? "unknown"}).`,
    );
    return {
      status: matchedHead ? "updated" : "updated-stale",
      commit: metadata?.commit ?? latestCommit ?? null,
      attempts: attempt,
    };
  } catch (error) {
    const safeMsg = sanitizeToken(
      error instanceof Error ? error.message : String(error),
      token,
    );
    if (strict) {
      throw new Error(safeMsg);
    }
    logger.warn(
      `[native:snapshots:pull] ${safeMsg}. Keeping existing local snapshots.`,
    );
    return { status: "fallback", reason: "error", message: safeMsg };
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const strict = args.has("--strict");
  const waitForMatch = args.has("--no-wait") ? false : undefined;
  await pullAppleSnapshots({ strict, waitForMatch });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  await main();
}
