import { readPreviewFrames } from "../src/components/native-preview/frames.ts";
import {
  nativeFixtureFor,
  nativePreviewPath,
  nativePreviewTargetsFor,
  nativePreviewVersion,
  type NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import { nativePreviewViewport } from "../src/components/native-preview/viewport.ts";
import { verifyAppleButton } from "./apple-preview-check.ts";
import { readPreviewPublication } from "./config.ts";
import {
  decodePreviewLuma,
  hasPreviewDetail,
  verifyPreviewKeyframe,
} from "./preview-frame-check.ts";
import type { NativePreviewPlatform } from "../src/docs/preview-platforms.ts";

// A release check against the actual browser-facing origin, not the private
// gateway. No ingress credentials are needed and no server settings are changed.
const [originValue, mode] = process.argv.slice(2);
const apple = mode === "--apple";
const rendered = mode === "--rendered" || apple;
const origin =
  originValue && URL.canParse(originValue) ? new URL(originValue) : undefined;
if (
  !origin ||
  originValue !== origin.origin ||
  (mode && mode !== "--stream" && !rendered) ||
  (apple && (origin.protocol !== "http:" || origin.hostname !== "127.0.0.1")) ||
  process.argv.length > 4 ||
  (origin.protocol !== "https:" &&
    !(origin.protocol === "http:" && origin.hostname === "127.0.0.1"))
) {
  throw new Error(
    "Usage: check-site.ts ORIGIN [--stream | --rendered], or check-site.ts http://127.0.0.1:PORT --apple",
  );
}
const publication = apple
  ? new Map(
      (["macos", "ios"] as const).map((platform) => [
        platform,
        new Set(nativePreviewTargetsFor(platform)),
      ]),
    )
  : readPreviewPublication(origin);
const expected = Object.fromEntries(
  [...(publication ?? [])].map(([platform, targets]) => [
    platform,
    [...targets].sort(),
  ]),
);
if (!Object.values(expected).some((targets) => targets.length))
  throw new Error(
    "Set SELFUI_PREVIEW_ENABLED_TARGETS to the expected, non-empty release matrix",
  );
const base = new URL(nativePreviewPath, origin);
const request = (path: string, init: RequestInit = {}) =>
  fetch(`${base}${path}`, {
    ...init,
    signal: init.signal ?? AbortSignal.timeout(8_000),
    cache: "no-store",
    redirect: "error",
  });

const response = await request("/status");
if (
  !response.ok ||
  !response.headers.get("content-type")?.startsWith("application/json") ||
  !response.headers.get("cache-control")?.includes("no-store")
)
  throw new Error(
    "The browser-facing status endpoint is not live, uncached JSON",
  );
const status = await response.json();
if (
  status?.version !== nativePreviewVersion ||
  !status.platforms ||
  Array.isArray(status.platforms)
)
  throw new Error("Unexpected preview response or protocol version");
const platforms = new Set([
  ...Object.keys(expected),
  ...Object.keys(status.platforms),
]);
const problems: string[] = [];
for (const platform of platforms) {
  const want = expected[platform] ?? [];
  const got = status.platforms[platform] ?? [];
  if (
    !Array.isArray(got) ||
    JSON.stringify([...got].sort()) !== JSON.stringify(want)
  )
    problems.push(
      `${platform}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`,
    );
}
if (problems.length)
  throw new Error(
    `Published targets differ from release matrix:\n${problems.join("\n")}`,
  );

async function verifyStream(
  platform: NativePreviewPlatform,
  target: NativePreviewTarget,
) {
  const opened = await request("/sessions", {
    method: "POST",
    headers: { origin: origin!.origin, "content-type": "application/json" },
    body: JSON.stringify({ platform, target }),
    signal: AbortSignal.timeout(24_000),
  });
  if (opened.status !== 201) {
    await opened.body?.cancel();
    throw new Error(`open HTTP ${opened.status}`);
  }
  const lease = await opened.json();
  if (
    !/^[a-f0-9]{36}$/.test(lease?.id ?? "") ||
    !/^[a-f0-9]{64}$/.test(lease?.accessToken ?? "")
  )
    throw new Error("Invalid lease receipt");
  const path = `/sessions/${lease.id}`;
  const headers = { authorization: `Bearer ${lease.accessToken}` };
  try {
    const stream = new AbortController();
    const checkButton = apple && target === "component/button";
    const video = await request(`${path}/stream`, {
      headers,
      signal: AbortSignal.any([
        stream.signal,
        AbortSignal.timeout(checkButton ? 24_000 : 16_000),
      ]),
    });
    if (
      !video.ok ||
      !video.body ||
      video.headers.get("content-type") !== "application/octet-stream" ||
      video.headers.get("content-encoding") ||
      !video.headers.get("cache-control")?.includes("no-store")
    ) {
      await video.body?.cancel();
      throw new Error("Missing uncached native video");
    }
    const frames = readPreviewFrames(video.body);
    try {
      const first = (await frames.next()).value;
      const second = (await frames.next()).value;
      if (
        !first ||
        !second ||
        first.type !== "key" ||
        second.timestamp <= first.timestamp
      )
        throw new Error("No advancing video frames");
      verifyPreviewKeyframe(first.data);
      if (!rendered) return;
      const ffmpeg = process.env.SELFUI_PREVIEW_FFMPEG || "ffmpeg";
      const fixture = nativeFixtureFor(target, platform);
      if (!fixture) throw new Error("Missing fixture for the expected target");
      // For Apple also reject a heading-only capture when the website would
      // crop that heading out of the component viewport.
      const viewport = apple
        ? nativePreviewViewport(target, fixture)
        : undefined;
      const initial = [first, second];
      async function readKeyframe(budget: { frames: number }) {
        while (budget.frames-- > 0) {
          const frame = initial.shift() ?? (await frames.next()).value;
          if (!frame) break;
          if (frame.type === "key")
            return decodePreviewLuma(frame.data, ffmpeg);
        }
        throw new Error("No decodable native preview keyframe");
      }
      // A toolkit can produce a blank first frame while laying out. Inspect
      // later independent keyframes too, with explicit time and frame limits.
      const initialBudget = { frames: 120 };
      for (let keys = 0; keys < 4; keys++) {
        const luma = await readKeyframe(initialBudget);
        if (!hasPreviewDetail(luma, viewport)) continue;
        if (checkButton) {
          const interactionBudget = { frames: 240 };
          await verifyAppleButton(
            luma,
            () => readKeyframe(interactionBudget),
            async (input) => {
              const sent = await request(`${path}/input`, {
                method: "POST",
                headers: {
                  ...headers,
                  origin: origin!.origin,
                  "content-type": "application/json",
                },
                body: JSON.stringify(input),
              });
              await sent.body?.cancel();
              if (sent.status !== 204)
                throw new Error(`input HTTP ${sent.status}`);
            },
          );
        }
        return;
      }
      throw new Error(
        "No native preview keyframe with visible fixture content",
      );
    } finally {
      stream.abort();
      await frames.return(undefined);
    }
  } finally {
    const closed = await request(path, {
      method: "DELETE",
      headers: { ...headers, origin: origin!.origin },
    });
    await closed.body?.cancel();
    if (closed.status !== 204 && closed.status !== 404)
      throw new Error(`close HTTP ${closed.status}`);
  }
}

if (mode) {
  for (const [platform, targets] of publication!) {
    for (const target of targets) {
      try {
        await verifyStream(platform, target);
        console.log(
          `${platform} ${target}: ${apple && target === "component/button" ? "visible content, increment and reset verified" : rendered ? "visible content decoded" : "VP8 frames received"}`,
        );
      } catch (error) {
        problems.push(
          `${platform} ${target}: ${error instanceof Error ? error.message : "stream check failed"}`,
        );
      }
    }
  }
}
if (problems.length) throw new Error(problems.join("\n"));
console.log(`Preview status matches the matrix at ${origin.origin}`);
