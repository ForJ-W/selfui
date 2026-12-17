#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import dns from "node:dns";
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

dns.setDefaultResultOrder?.("ipv4first");

export const APPLE_RELEVANT_PATHS = [
  "native/apple/",
  "native/contracts/",
  "ci/check-apple-preview.sh",
  ".github/workflows/export-apple-snapshots.yml",
];

const DEFAULT_API_BASE_URL = "https://api.github.com";
const DEFAULT_RELEASE_TAG = "apple-snapshots";
const DEFAULT_ASSET_NAME = "apple-snapshots.tar.gz";
const DEFAULT_TIMEOUT_MS = 1_680_000;
const DEFAULT_NOT_FOUND_TIMEOUT_MS = 60_000;
const DEFAULT_POLL_INTERVAL_MS = 15_000;
const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const DEFAULT_CHUNK_TIMEOUT_MS = 35_000;
const DEFAULT_DOWNLOAD_TIMEOUT_MS = 900_000;
const DEFAULT_PARALLEL_CHUNK_TIMEOUT_MS = 300_000;
const DEFAULT_PARALLEL_THRESHOLD_BYTES = 4 * 1024 * 1024;
const DEFAULT_PARALLEL_CHUNK_SIZE = 2 * 1024 * 1024;
const DEFAULT_PARALLEL_CONCURRENCY = 6;
const DEFAULT_MAX_DOWNLOAD_ATTEMPTS = 6;
const PROGRESS_LOG_INTERVAL_BYTES = 2 * 1024 * 1024;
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

function parseContentRangeTotal(value) {
  const match = String(value ?? "").match(/\/\s*(\d+)$/);
  return match ? Number(match[1]) : null;
}

function safeHostLabel(rawUrl) {
  try {
    return new URL(rawUrl).host;
  } catch {
    return "cdn";
  }
}

function createRequestSignal(timeoutMs) {
  if (typeof AbortSignal?.timeout === "function" && Number.isFinite(timeoutMs) && timeoutMs > 0) {
    return AbortSignal.timeout(timeoutMs);
  }
  return undefined;
}

async function fetchReleaseJson({
  apiBaseUrl,
  repoSlug,
  tag,
  token,
  fetchImpl,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
}) {
  const url = `${apiBaseUrl.replace(/\/+$/, "")}/repos/${repoSlug}/releases/tags/${encodeURIComponent(tag)}`;
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "selfui-apple-snapshots-pull",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetchImpl(url, {
    headers,
    signal: createRequestSignal(requestTimeoutMs),
  });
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

async function resolveRedirectedAssetUrl({
  assetUrl,
  token,
  fetchImpl,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
}) {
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
    signal: createRequestSignal(requestTimeoutMs),
  });
  if (
    firstResponse.status >= 300 &&
    firstResponse.status < 400 &&
    firstResponse.headers?.get("location")
  ) {
    return {
      redirectedUrl: new URL(firstResponse.headers.get("location"), assetUrl).toString(),
      directResponse: null,
    };
  }
  if (!firstResponse.ok) {
    throw new Error(`GitHub asset download failed (${firstResponse.status})`);
  }
  return { redirectedUrl: null, directResponse: firstResponse };
}

async function readResponseWithStallTimeout({
  response,
  controller,
  chunkTimeoutMs,
  onChunk,
  getReceivedBytes,
  totalBytes,
  logger,
  suppressProgressLog = false,
}) {
  if (!response.body || typeof response.body.getReader !== "function") {
    const buf = Buffer.from(await response.arrayBuffer());
    onChunk(buf);
    return;
  }

  const reader = response.body.getReader();
  let nextProgressLog =
    (Math.floor(getReceivedBytes() / PROGRESS_LOG_INTERVAL_BYTES) + 1) *
    PROGRESS_LOG_INTERVAL_BYTES;
  let idleTimer = null;

  const armIdleTimer = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      controller.abort(
        new Error(`Download stalled for ${chunkTimeoutMs}ms with no data received`),
      );
    }, chunkTimeoutMs);
  };

  try {
    armIdleTimer();
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      armIdleTimer();
      if (value && value.byteLength > 0) {
        onChunk(value);
        const receivedBytes = getReceivedBytes();
        if (!suppressProgressLog && receivedBytes >= nextProgressLog) {
          const gotMb = (receivedBytes / (1024 * 1024)).toFixed(1);
          const totalMb =
            totalBytes !== null ? (totalBytes / (1024 * 1024)).toFixed(1) : "?";
          logger.log(
            `[native:snapshots:pull] Downloaded ${gotMb} MB / ${totalMb} MB...`,
          );
          while (nextProgressLog <= receivedBytes) {
            nextProgressLog += PROGRESS_LOG_INTERVAL_BYTES;
          }
        }
      }
    }
  } finally {
    clearTimeout(idleTimer);
    try {
      await reader.cancel();
    } catch {
      // Ignore stream cancellation cleanup errors.
    }
  }

  const receivedBytes = getReceivedBytes();
  if (totalBytes !== null && receivedBytes < totalBytes) {
    throw new Error(`Incomplete download (${receivedBytes}/${totalBytes} bytes)`);
  }
}

async function downloadAssetInParallel({
  assetUrl,
  assetSize,
  token,
  fetchImpl,
  logger = console,
  sleep = defaultSleep,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  chunkTimeoutMs = DEFAULT_CHUNK_TIMEOUT_MS,
  chunkAttemptTimeoutMs = DEFAULT_PARALLEL_CHUNK_TIMEOUT_MS,
  maxDownloadAttempts = DEFAULT_MAX_DOWNLOAD_ATTEMPTS,
  parallelChunkSize = DEFAULT_PARALLEL_CHUNK_SIZE,
  parallelConcurrency = DEFAULT_PARALLEL_CONCURRENCY,
}) {
  const startedAt = Date.now();
  const initial = await resolveRedirectedAssetUrl({
    assetUrl,
    token,
    fetchImpl,
    requestTimeoutMs,
  });
  if (initial.directResponse) {
    const directBuffer = Buffer.from(await initial.directResponse.arrayBuffer());
    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
    logger.log(
      `[native:snapshots:pull] Downloaded ${DEFAULT_ASSET_NAME} (${directBuffer.length} bytes in ${elapsed}s).`,
    );
    return directBuffer;
  }

  const ranges = [];
  for (let start = 0; start < assetSize; start += parallelChunkSize) {
    ranges.push({
      index: ranges.length,
      start,
      end: Math.min(start + parallelChunkSize - 1, assetSize - 1),
    });
  }

  const totalChunks = ranges.length;
  const concurrency = Math.min(parallelConcurrency, totalChunks);
  let currentRedirectedUrl = initial.redirectedUrl;
  let refreshPromise = null;
  const refreshRedirectedUrl = async (staleUrl) => {
    if (currentRedirectedUrl !== staleUrl) {
      return currentRedirectedUrl;
    }
    if (!refreshPromise) {
      refreshPromise = resolveRedirectedAssetUrl({
        assetUrl,
        token,
        fetchImpl,
        requestTimeoutMs,
      })
        .then(({ redirectedUrl: nextUrl }) => {
          if (nextUrl) {
            currentRedirectedUrl = nextUrl;
          }
          return currentRedirectedUrl;
        })
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  };

  logger.log(
    `[native:snapshots:pull] Downloading ${DEFAULT_ASSET_NAME} (${(assetSize / (1024 * 1024)).toFixed(1)} MB) in ${totalChunks} chunks (concurrency=${concurrency}) from ${safeHostLabel(currentRedirectedUrl)}...`,
  );

  const results = new Array(totalChunks);
  const parallelAbort = new AbortController();
  let completedChunks = 0;
  let completedBytes = 0;
  let nextIdx = 0;
  let fallbackToSequential = false;

  const runWorker = async () => {
    while (true) {
      if (fallbackToSequential || parallelAbort.signal.aborted) {
        return;
      }
      const range = ranges[nextIdx];
      nextIdx += 1;
      if (!range) {
        return;
      }

      const sliceExpected = range.end - range.start + 1;
      const sliceChunks = [];
      let sliceGot = 0;
      const appendSliceChunk = (chunk) => {
        const buf = Buffer.from(chunk);
        if (buf.length > 0) {
          sliceChunks.push(buf);
          sliceGot += buf.length;
        }
      };

      let succeeded = false;
      for (let attempt = 1; attempt <= maxDownloadAttempts; attempt += 1) {
        if (fallbackToSequential || parallelAbort.signal.aborted) {
          return;
        }
        const requestUrl = currentRedirectedUrl;
        const controller = new AbortController();
        const onParentAbort = () => controller.abort(parallelAbort.signal.reason);
        parallelAbort.signal.addEventListener("abort", onParentAbort, { once: true });
        const attemptTimer = setTimeout(() => {
          controller.abort(
            new Error(
              `Chunk ${range.index + 1}/${totalChunks} timed out after ${chunkAttemptTimeoutMs}ms`,
            ),
          );
        }, chunkAttemptTimeoutMs);

        try {
          const cdnResponse = await fetchImpl(requestUrl, {
            redirect: "follow",
            headers: {
              "User-Agent": "selfui-apple-snapshots-pull",
              Range: `bytes=${range.start + sliceGot}-${range.end}`,
            },
            signal: controller.signal,
          });

          if (cdnResponse.status === 200) {
            logger.warn(
              `[native:snapshots:pull] CDN ignored Range header on chunk ${range.index + 1}/${totalChunks}; falling back to sequential download.`,
            );
            fallbackToSequential = true;
            parallelAbort.abort(new Error("CDN ignored Range header"));
            return;
          }
          if (cdnResponse.status !== 206) {
            throw new Error(
              `GitHub asset chunk download failed (${cdnResponse.status})`,
            );
          }

          await readResponseWithStallTimeout({
            response: cdnResponse,
            controller,
            chunkTimeoutMs,
            onChunk: appendSliceChunk,
            getReceivedBytes: () => sliceGot,
            totalBytes: sliceExpected,
            logger,
            suppressProgressLog: true,
          });
          succeeded = true;
          break;
        } catch (error) {
          if (fallbackToSequential || parallelAbort.signal.aborted) {
            return;
          }
          const safeError = sanitizeToken(
            error instanceof Error ? error.message : String(error),
            token,
          );
          logger.warn(
            `[native:snapshots:pull] Chunk ${range.index + 1}/${totalChunks} attempt ${attempt}/${maxDownloadAttempts} failed at +${sliceGot}/${sliceExpected}: ${safeError}`,
          );
          if (attempt >= maxDownloadAttempts) {
            parallelAbort.abort(error);
            throw error;
          }
          try {
            await refreshRedirectedUrl(requestUrl);
          } catch {
            // Keep existing redirected URL if refresh fails transiently.
          }
          await sleep(Math.min(1500 * attempt, 5000));
        } finally {
          clearTimeout(attemptTimer);
          parallelAbort.signal.removeEventListener("abort", onParentAbort);
        }
      }

      if (!succeeded) {
        return;
      }

      const combinedSlice = Buffer.concat(sliceChunks);
      if (combinedSlice.length !== sliceExpected) {
        throw new Error(
          `Chunk ${range.index + 1}/${totalChunks} size mismatch (${combinedSlice.length}/${sliceExpected})`,
        );
      }
      results[range.index] = combinedSlice;
      completedChunks += 1;
      completedBytes += combinedSlice.length;
      logger.log(
        `[native:snapshots:pull] Chunk ${range.index + 1}/${totalChunks} done (${completedChunks}/${totalChunks}, ${(completedBytes / (1024 * 1024)).toFixed(1)} / ${(assetSize / (1024 * 1024)).toFixed(1)} MB)...`,
      );
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => runWorker()));
  if (fallbackToSequential) {
    return null;
  }

  const full = Buffer.concat(results);
  if (full.length !== assetSize) {
    throw new Error(
      `Parallel download size mismatch (${full.length}/${assetSize} bytes)`,
    );
  }
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  logger.log(
    `[native:snapshots:pull] Downloaded ${DEFAULT_ASSET_NAME} in ${totalChunks} chunks (${full.length} bytes in ${elapsed}s).`,
  );
  return full;
}

async function downloadAssetSequential({
  assetUrl,
  token,
  fetchImpl,
  logger = console,
  sleep = defaultSleep,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  chunkTimeoutMs = DEFAULT_CHUNK_TIMEOUT_MS,
  downloadTimeoutMs = DEFAULT_DOWNLOAD_TIMEOUT_MS,
  maxDownloadAttempts = DEFAULT_MAX_DOWNLOAD_ATTEMPTS,
}) {
  let chunks = [];
  let receivedBytes = 0;
  let totalBytes = null;
  const appendChunk = (chunk) => {
    const buf = Buffer.from(chunk);
    if (buf.length > 0) {
      chunks.push(buf);
      receivedBytes += buf.length;
    }
  };
  const startedAt = Date.now();

  for (let attempt = 1; attempt <= maxDownloadAttempts; attempt += 1) {
    logger.log(
      `[native:snapshots:pull] Downloading ${DEFAULT_ASSET_NAME} (attempt ${attempt}/${maxDownloadAttempts}, offset=${receivedBytes})...`,
    );

    const controller = new AbortController();
    const overallTimer = setTimeout(() => {
      controller.abort(
        new Error(`Download attempt timed out after ${downloadTimeoutMs}ms`),
      );
    }, downloadTimeoutMs);

    try {
      const { redirectedUrl, directResponse } = await resolveRedirectedAssetUrl({
        assetUrl,
        token,
        fetchImpl,
        requestTimeoutMs,
      });

      if (redirectedUrl) {
        logger.log(
          `[native:snapshots:pull] Fetching asset payload from ${safeHostLabel(redirectedUrl)}...`,
        );

        const cdnHeaders = {
          "User-Agent": "selfui-apple-snapshots-pull",
        };
        if (receivedBytes > 0) {
          cdnHeaders.Range = `bytes=${receivedBytes}-`;
        }

        const cdnResponse = await fetchImpl(redirectedUrl, {
          redirect: "follow",
          headers: cdnHeaders,
          signal: controller.signal,
        });

        if (receivedBytes > 0 && cdnResponse.status === 200) {
          chunks = [];
          receivedBytes = 0;
        } else if (receivedBytes > 0 && cdnResponse.status === 416) {
          const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
          logger.log(
            `[native:snapshots:pull] Downloaded ${DEFAULT_ASSET_NAME} (${receivedBytes} bytes in ${elapsed}s).`,
          );
          return Buffer.concat(chunks);
        } else if (!cdnResponse.ok) {
          throw new Error(
            `GitHub asset redirect download failed (${cdnResponse.status})`,
          );
        }

        if (totalBytes === null) {
          const rangeTotal = parseContentRangeTotal(
            cdnResponse.headers?.get("content-range"),
          );
          if (rangeTotal !== null) {
            totalBytes = rangeTotal;
          } else if (cdnResponse.status === 200) {
            const len = Number.parseInt(
              cdnResponse.headers?.get("content-length") ?? "",
              10,
            );
            if (Number.isFinite(len) && len > 0) {
              totalBytes = len;
            }
          }
        }

        await readResponseWithStallTimeout({
          response: cdnResponse,
          controller,
          chunkTimeoutMs,
          onChunk: appendChunk,
          getReceivedBytes: () => receivedBytes,
          totalBytes,
          logger,
        });

        const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
        logger.log(
          `[native:snapshots:pull] Downloaded ${DEFAULT_ASSET_NAME} (${receivedBytes} bytes in ${elapsed}s).`,
        );
        return Buffer.concat(chunks);
      }

      const directBuffer = Buffer.from(await directResponse.arrayBuffer());
      const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
      logger.log(
        `[native:snapshots:pull] Downloaded ${DEFAULT_ASSET_NAME} (${directBuffer.length} bytes in ${elapsed}s).`,
      );
      return directBuffer;
    } catch (error) {
      const safeError = sanitizeToken(
        error instanceof Error ? error.message : String(error),
        token,
      );
      logger.warn(
        `[native:snapshots:pull] Download attempt ${attempt}/${maxDownloadAttempts} failed at offset=${receivedBytes}: ${safeError}`,
      );
      if (attempt >= maxDownloadAttempts) {
        throw error;
      }
      await sleep(Math.min(2000 * attempt, 5000));
    } finally {
      clearTimeout(overallTimer);
    }
  }
}

async function downloadAssetBuffer({
  assetUrl,
  assetSize = null,
  token,
  fetchImpl,
  logger = console,
  sleep = defaultSleep,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  chunkTimeoutMs = DEFAULT_CHUNK_TIMEOUT_MS,
  downloadTimeoutMs = DEFAULT_DOWNLOAD_TIMEOUT_MS,
  chunkAttemptTimeoutMs = DEFAULT_PARALLEL_CHUNK_TIMEOUT_MS,
  maxDownloadAttempts = DEFAULT_MAX_DOWNLOAD_ATTEMPTS,
  parallelThresholdBytes = DEFAULT_PARALLEL_THRESHOLD_BYTES,
  parallelChunkSize = DEFAULT_PARALLEL_CHUNK_SIZE,
  parallelConcurrency = DEFAULT_PARALLEL_CONCURRENCY,
}) {
  if (
    Number.isFinite(assetSize) &&
    assetSize >= parallelThresholdBytes &&
    parallelConcurrency > 1
  ) {
    const parallelBuffer = await downloadAssetInParallel({
      assetUrl,
      assetSize,
      token,
      fetchImpl,
      logger,
      sleep,
      requestTimeoutMs,
      chunkTimeoutMs,
      chunkAttemptTimeoutMs,
      maxDownloadAttempts,
      parallelChunkSize,
      parallelConcurrency,
    });
    if (parallelBuffer) {
      return parallelBuffer;
    }
  }

  return downloadAssetSequential({
    assetUrl,
    token,
    fetchImpl,
    logger,
    sleep,
    requestTimeoutMs,
    chunkTimeoutMs,
    downloadTimeoutMs,
    maxDownloadAttempts,
  });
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
  const requestTimeoutMs = Number.parseInt(
    options.requestTimeoutMs ??
      env.SELFUI_APPLE_SNAPSHOTS_REQUEST_TIMEOUT_MS ??
      DEFAULT_REQUEST_TIMEOUT_MS,
    10,
  );
  const chunkTimeoutMs = Number.parseInt(
    options.chunkTimeoutMs ??
      env.SELFUI_APPLE_SNAPSHOTS_CHUNK_TIMEOUT_MS ??
      DEFAULT_CHUNK_TIMEOUT_MS,
    10,
  );
  const downloadTimeoutMs = Number.parseInt(
    options.downloadTimeoutMs ??
      env.SELFUI_APPLE_SNAPSHOTS_DOWNLOAD_TIMEOUT_MS ??
      DEFAULT_DOWNLOAD_TIMEOUT_MS,
    10,
  );
  const maxDownloadAttempts = Number.parseInt(
    options.maxDownloadAttempts ??
      env.SELFUI_APPLE_SNAPSHOTS_DOWNLOAD_ATTEMPTS ??
      DEFAULT_MAX_DOWNLOAD_ATTEMPTS,
    10,
  );
  const chunkAttemptTimeoutMs = Number.parseInt(
    options.chunkAttemptTimeoutMs ??
      env.SELFUI_APPLE_SNAPSHOTS_PARALLEL_CHUNK_TIMEOUT_MS ??
      DEFAULT_PARALLEL_CHUNK_TIMEOUT_MS,
    10,
  );
  const parallelThresholdBytes = Number.parseInt(
    options.parallelThresholdBytes ??
      env.SELFUI_APPLE_SNAPSHOTS_PARALLEL_THRESHOLD_BYTES ??
      DEFAULT_PARALLEL_THRESHOLD_BYTES,
    10,
  );
  const parallelChunkSize = Number.parseInt(
    options.parallelChunkSize ??
      env.SELFUI_APPLE_SNAPSHOTS_PARALLEL_CHUNK_SIZE ??
      DEFAULT_PARALLEL_CHUNK_SIZE,
    10,
  );
  const parallelConcurrency = Number.parseInt(
    options.parallelConcurrency ??
      env.SELFUI_APPLE_SNAPSHOTS_PARALLEL_CONCURRENCY ??
      DEFAULT_PARALLEL_CONCURRENCY,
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
        requestTimeoutMs,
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
      assetSize: typeof latestAsset.size === "number" ? latestAsset.size : null,
      token,
      fetchImpl,
      logger,
      sleep,
      requestTimeoutMs,
      chunkTimeoutMs,
      downloadTimeoutMs,
      chunkAttemptTimeoutMs,
      maxDownloadAttempts,
      parallelThresholdBytes,
      parallelChunkSize,
      parallelConcurrency,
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
