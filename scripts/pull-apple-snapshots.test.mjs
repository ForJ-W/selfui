import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  isAppleRelevantChange,
  isSafeTarEntry,
  parseReleaseMetadata,
  pullAppleSnapshots,
  sanitizeToken,
  validateRepoSlug,
} from "./pull-apple-snapshots.mjs";

function makeSampleArchiveBuffer({ commit = "abcdef1234567", version = "1.1.28" } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "selfui-tar-fixture-"));
  try {
    for (const platform of ["macos", "ios"]) {
      const pDir = path.join(dir, platform);
      mkdirSync(pDir, { recursive: true });
      writeFileSync(
        path.join(pDir, "manifest-fragment.json"),
        JSON.stringify({ platform, version, files: [`${platform}/sample.png`] }, null, 2),
      );
      writeFileSync(path.join(pDir, "sample.png"), Buffer.from("png-placeholder"));
    }
    writeFileSync(
      path.join(dir, "metadata.json"),
      JSON.stringify({ commit, version, platforms: ["macos", "ios"] }),
    );
    const outTar = path.join(dir, "apple-snapshots.tar.gz");
    execFileSync("tar", ["-C", dir, "-czf", outTar, "macos", "ios", "metadata.json"]);
    return readFileSync(outTar);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("validateRepoSlug accepts owner/repo and rejects invalid or traversal inputs", () => {
  assert.equal(validateRepoSlug("  acme/selfui-apple  "), "acme/selfui-apple");
  assert.throws(() => validateRepoSlug(""));
  assert.throws(() => validateRepoSlug("https://github.com/acme/repo"));
  assert.throws(() => validateRepoSlug("../secret"));
  assert.throws(() => validateRepoSlug("acme/.."));
  assert.throws(() => validateRepoSlug("acme/repo/extra"));
});

test("sanitizeToken redacts raw, URL-encoded, and base64 token forms", () => {
  const token = "ghp_SuperSecretTokenValue123456";
  const b64 = Buffer.from(token, "utf8").toString("base64");
  const basic = Buffer.from(`x-access-token:${token}`, "utf8").toString("base64");
  const scrubbed = sanitizeToken(`err ${token} b64=${b64} auth=${basic}`, token);
  assert(!scrubbed.includes(token));
  assert(!scrubbed.includes(b64));
  assert(!scrubbed.includes(basic));
});

test("parseReleaseMetadata and isAppleRelevantChange parse release notes and paths", () => {
  const parsed = parseReleaseMetadata("commit=0123456789abcdef version=1.1.28 run=42");
  assert.deepEqual(parsed, {
    commit: "0123456789abcdef",
    version: "1.1.28",
    run: "42",
  });
  assert.equal(isAppleRelevantChange(["packages/core/src/index.ts"]), false);
  assert.equal(isAppleRelevantChange(["native/apple/preview/Sources/NativePreviewApp.swift"]), true);
  assert.equal(isAppleRelevantChange(["native/contracts/fixtures.json"]), true);
  assert.equal(isAppleRelevantChange([".github/workflows/export-apple-snapshots.yml"]), true);
});

test("isSafeTarEntry allows macos/ios/metadata.json and blocks traversal or unexpected roots", () => {
  assert.equal(isSafeTarEntry("macos/manifest-fragment.json"), true);
  assert.equal(isSafeTarEntry("./ios/button-light.png"), true);
  assert.equal(isSafeTarEntry("metadata.json"), true);
  assert.equal(isSafeTarEntry("../evil"), false);
  assert.equal(isSafeTarEntry("/etc/passwd"), false);
  assert.equal(isSafeTarEntry("macos/../../etc/passwd"), false);
  assert.equal(isSafeTarEntry("windows/foo.png"), false);
});

test("pullAppleSnapshots skips cleanly when SELFUI_APPLE_SNAPSHOTS_REPO is absent", async () => {
  const logs = [];
  const result = await pullAppleSnapshots({
    env: {},
    logger: { log: (m) => logs.push(m), warn: (m) => logs.push(m) },
  });
  assert.equal(result.status, "skipped");
  assert.match(logs[0], /SELFUI_APPLE_SNAPSHOTS_REPO is not set/);
});

test("pullAppleSnapshots strips Authorization across 302 asset redirects and merges output", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "1111111aaaaaaa" });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-e2e-"));
  const cdnHeaders = [];
  const apiHeaders = [];

  const cdnServer = http.createServer((req, res) => {
    cdnHeaders.push(req.headers);
    res.writeHead(200, { "Content-Type": "application/gzip" });
    res.end(archive);
  });

  await new Promise((resolve) => cdnServer.listen(0, "127.0.0.1", resolve));
  const cdnPort = cdnServer.address().port;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    apiHeaders.push({ url: req.url, auth: req.headers.authorization });
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=1111111aaaaaaa version=1.1.28 run=100",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              url: `http://127.0.0.1:${apiPort}/assets/99`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/99") {
      res.writeHead(302, { Location: `http://127.0.0.1:${cdnPort}/blob.tar.gz` });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    let merged = false;
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_secret_redirect_check",
      headSha: "1111111aaaaaaa",
      changedFiles: ["packages/core/src/button.tsx"],
      mergeFn: () => {
        merged = true;
      },
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert.equal(merged, true);
    assert.equal(existsSync(path.join(tempRoot, "previews", "macos", "manifest-fragment.json")), true);
    assert.equal(existsSync(path.join(tempRoot, "previews", "ios", "manifest-fragment.json")), true);
    assert.equal(apiHeaders[0].auth, "Bearer ghp_secret_redirect_check");
    assert.equal(apiHeaders[1].auth, "Bearer ghp_secret_redirect_check");
    assert.equal(cdnHeaders[0].authorization, undefined);
  } finally {
    apiServer.close();
    cdnServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots polls until matching commit when Apple files changed", async () => {
  const targetCommit = "deadbeef123456";
  const archive = makeSampleArchiveBuffer({ commit: targetCommit });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-poll-"));
  let releaseCalls = 0;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      releaseCalls += 1;
      const commit = releaseCalls < 3 ? "0000000oldsha" : targetCommit;
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: `commit=${commit} version=1.1.28 run=${releaseCalls}`,
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              url: `http://127.0.0.1:${apiPort}/assets/1`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/1") {
      res.writeHead(200, { "Content-Type": "application/gzip" });
      res.end(archive);
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    let clock = 0;
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_poll_token",
      headSha: targetCommit,
      changedFiles: ["native/apple/preview/Sources/NativePreviewApp.swift"],
      timeoutMs: 5000,
      pollIntervalMs: 100,
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert.equal(result.attempts, 3);
    assert.equal(result.commit, targetCommit);
  } finally {
    apiServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots briefly retries 404 on non-Apple commits and updates once tag is restored", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "2222222bbbbbbb" });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-404-retry-"));
  let releaseCalls = 0;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      releaseCalls += 1;
      if (releaseCalls < 3) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=2222222bbbbbbb version=1.1.37 run=101",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              url: `http://127.0.0.1:${apiPort}/assets/2`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/2") {
      res.writeHead(200, { "Content-Type": "application/gzip" });
      res.end(archive);
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    let clock = 0;
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_retry_404_token",
      headSha: "3333333nonapple",
      changedFiles: ["packages/core/src/button.tsx"],
      notFoundTimeoutMs: 5000,
      pollIntervalMs: 100,
      now: () => clock,
      sleep: async (ms) => {
        clock += ms;
      },
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert.equal(result.attempts, 3);
    assert.equal(result.commit, "2222222bbbbbbb");
  } finally {
    apiServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots skips 404 retry when waitForMatch is false (--no-wait)", async () => {
  let requests = 0;
  const result = await pullAppleSnapshots({
    repoSlug: "acme/selfui-apple",
    token: "ghp_nowait_token",
    waitForMatch: false,
    fetchImpl: async () => {
      requests += 1;
      return { ok: false, status: 404, text: async () => "" };
    },
    logger: { log() {}, warn() {} },
  });

  assert.equal(result.status, "fallback");
  assert.equal(result.reason, "release-not-found");
  assert.equal(requests, 1);
});

test("pullAppleSnapshots resumes truncated CDN download via Range without leaking Authorization", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "4444444rangeok" });
  const splitAt = Math.floor(archive.length / 2);
  const firstHalf = archive.subarray(0, splitAt);
  const secondHalf = archive.subarray(splitAt);
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-range-"));
  const cdnRequests = [];

  const cdnServer = http.createServer((req, res) => {
    cdnRequests.push({
      auth: req.headers.authorization,
      range: req.headers.range ?? null,
    });
    if (!req.headers.range) {
      res.writeHead(200, {
        "Content-Type": "application/gzip",
        "Content-Length": String(archive.length),
      });
      res.write(firstHalf, () => {
        // Drop connection early after flushing firstHalf before sending full Content-Length.
        res.destroy();
      });
      return;
    }
    assert.equal(req.headers.range, `bytes=${splitAt}-`);
    res.writeHead(206, {
      "Content-Type": "application/gzip",
      "Content-Length": String(secondHalf.length),
      "Content-Range": `bytes ${splitAt}-${archive.length - 1}/${archive.length}`,
    });
    res.end(secondHalf);
  });

  await new Promise((resolve) => cdnServer.listen(0, "127.0.0.1", resolve));
  const cdnPort = cdnServer.address().port;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=4444444rangeok version=1.1.38 run=200",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              url: `http://127.0.0.1:${apiPort}/assets/range`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/range") {
      res.writeHead(302, { Location: `http://127.0.0.1:${cdnPort}/blob.tar.gz` });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_range_secret_token",
      headSha: "4444444rangeok",
      changedFiles: ["packages/core/src/button.tsx"],
      maxDownloadAttempts: 2,
      sleep: async () => {},
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert.equal(cdnRequests.length, 2);
    assert.equal(cdnRequests[0].range, null);
    assert.equal(cdnRequests[1].range, `bytes=${splitAt}-`);
    assert.equal(cdnRequests[0].auth, undefined);
    assert.equal(cdnRequests[1].auth, undefined);
  } finally {
    apiServer.close();
    cdnServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots aborts stalled CDN stream on chunk timeout and retries", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "5555555stallok" });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-stall-"));
  let cdnCalls = 0;
  let danglingRes = null;

  const cdnServer = http.createServer((_req, res) => {
    cdnCalls += 1;
    if (cdnCalls === 1) {
      danglingRes = res;
      res.writeHead(200, {
        "Content-Type": "application/gzip",
        "Content-Length": String(archive.length),
      });
      res.write(archive.subarray(0, 16));
      // Deliberately leave response open with no more data to trigger chunkTimeoutMs.
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/gzip",
      "Content-Length": String(archive.length),
    });
    res.end(archive);
  });

  await new Promise((resolve) => cdnServer.listen(0, "127.0.0.1", resolve));
  const cdnPort = cdnServer.address().port;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=5555555stallok version=1.1.38 run=201",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              url: `http://127.0.0.1:${apiPort}/assets/stall`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/stall") {
      res.writeHead(302, { Location: `http://127.0.0.1:${cdnPort}/blob.tar.gz` });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_stall_secret_token",
      headSha: "5555555stallok",
      changedFiles: ["packages/core/src/button.tsx"],
      chunkTimeoutMs: 120,
      downloadTimeoutMs: 5000,
      maxDownloadAttempts: 2,
      sleep: async () => {},
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert.equal(cdnCalls, 2);
  } finally {
    danglingRes?.destroy();
    apiServer.closeAllConnections?.();
    cdnServer.closeAllConnections?.();
    apiServer.close();
    cdnServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots downloads asset in parallel Range chunks and retries a dropped slice", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "6666666parallel" });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-parallel-"));
  const rangeRequests = [];
  let droppedFirstChunkOnce = false;

  const cdnServer = http.createServer((req, res) => {
    const rangeHeader = req.headers.range ?? "";
    rangeRequests.push({
      auth: req.headers.authorization,
      range: rangeHeader,
    });
    const match = /^bytes=(\d+)-(\d+)$/.exec(rangeHeader);
    assert(match, `expected byte range request, got "${rangeHeader}"`);
    const start = Number(match[1]);
    const end = Number(match[2]);
    const slice = archive.subarray(start, end + 1);

    if (start === 0 && !droppedFirstChunkOnce) {
      droppedFirstChunkOnce = true;
      const split = Math.max(1, Math.floor(slice.length / 2));
      res.writeHead(206, {
        "Content-Type": "application/gzip",
        "Content-Length": String(slice.length),
        "Content-Range": `bytes ${start}-${end}/${archive.length}`,
      });
      res.write(slice.subarray(0, split), () => {
        res.destroy();
      });
      return;
    }

    res.writeHead(206, {
      "Content-Type": "application/gzip",
      "Content-Length": String(slice.length),
      "Content-Range": `bytes ${start}-${end}/${archive.length}`,
    });
    res.end(slice);
  });

  await new Promise((resolve) => cdnServer.listen(0, "127.0.0.1", resolve));
  const cdnPort = cdnServer.address().port;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=6666666parallel version=1.1.39 run=300",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              size: archive.length,
              url: `http://127.0.0.1:${apiPort}/assets/parallel`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/parallel") {
      res.writeHead(302, { Location: `http://127.0.0.1:${cdnPort}/blob.tar.gz` });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    const chunkSize = Math.ceil(archive.length / 4);
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_parallel_secret_token",
      headSha: "6666666parallel",
      changedFiles: ["packages/core/src/button.tsx"],
      parallelThresholdBytes: 1,
      parallelChunkSize: chunkSize,
      parallelConcurrency: 3,
      maxDownloadAttempts: 3,
      sleep: async () => {},
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
    assert(rangeRequests.length >= 5);
    assert(rangeRequests.every((entry) => entry.auth === undefined));
    assert(rangeRequests.some((entry) => entry.range.startsWith("bytes=0-")));
  } finally {
    apiServer.closeAllConnections?.();
    cdnServer.closeAllConnections?.();
    apiServer.close();
    cdnServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots falls back to sequential download when CDN ignores Range in parallel mode", async () => {
  const archive = makeSampleArchiveBuffer({ commit: "7777777fallback200" });
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), "selfui-pull-par200-"));

  const cdnServer = http.createServer((_req, res) => {
    res.writeHead(200, {
      "Content-Type": "application/gzip",
      "Content-Length": String(archive.length),
    });
    res.end(archive);
  });

  await new Promise((resolve) => cdnServer.listen(0, "127.0.0.1", resolve));
  const cdnPort = cdnServer.address().port;

  let apiPort = 0;
  const apiServer = http.createServer((req, res) => {
    if (req.url === "/repos/acme/selfui-apple/releases/tags/apple-snapshots") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          body: "commit=7777777fallback200 version=1.1.39 run=301",
          assets: [
            {
              name: "apple-snapshots.tar.gz",
              size: archive.length,
              url: `http://127.0.0.1:${apiPort}/assets/par200`,
            },
          ],
        }),
      );
      return;
    }
    if (req.url === "/assets/par200") {
      res.writeHead(302, { Location: `http://127.0.0.1:${cdnPort}/blob.tar.gz` });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => apiServer.listen(0, "127.0.0.1", resolve));
  apiPort = apiServer.address().port;

  try {
    const result = await pullAppleSnapshots({
      repoRoot: tempRoot,
      previewsDir: path.join(tempRoot, "previews"),
      apiBaseUrl: `http://127.0.0.1:${apiPort}`,
      repoSlug: "acme/selfui-apple",
      token: "ghp_par200_secret_token",
      headSha: "7777777fallback200",
      changedFiles: ["packages/core/src/button.tsx"],
      parallelThresholdBytes: 1,
      parallelChunkSize: Math.ceil(archive.length / 3),
      parallelConcurrency: 2,
      sleep: async () => {},
      mergeFn: () => {},
      logger: { log() {}, warn() {} },
    });

    assert.equal(result.status, "updated");
  } finally {
    apiServer.closeAllConnections?.();
    cdnServer.closeAllConnections?.();
    apiServer.close();
    cdnServer.close();
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test("pullAppleSnapshots degrades gracefully and redacts token on HTTP errors", async () => {
  const token = "ghp_SensitiveErrorLeakTest";
  const warnings = [];
  const result = await pullAppleSnapshots({
    repoSlug: "acme/selfui-apple",
    token,
    fetchImpl: async () => ({
      ok: false,
      status: 500,
      text: async () => `upstream failed with ${token}`,
    }),
    logger: { log() {}, warn: (msg) => warnings.push(msg) },
  });

  assert.equal(result.status, "fallback");
  assert.equal(result.reason, "error");
  assert.equal(warnings.length, 1);
  assert(!warnings[0].includes(token));
});
