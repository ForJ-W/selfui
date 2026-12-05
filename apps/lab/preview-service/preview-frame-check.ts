import { spawnSync } from "node:child_process";
import { nativePreviewVideo } from "../src/docs/native-preview-protocol.ts";
import { fixtureEnvironment } from "./config.ts";

const { width, height, maxFrameBytes } = nativePreviewVideo;

export function verifyPreviewKeyframe(data: Uint8Array) {
  const side = (offset: number) =>
    (data[offset] | (data[offset + 1] << 8)) & 0x3fff;
  if (
    data.length < 10 ||
    data.length > maxFrameBytes ||
    (data[0] & 1) !== 0 ||
    data[3] !== 0x9d ||
    data[4] !== 0x01 ||
    data[5] !== 0x2a ||
    side(6) !== width ||
    side(8) !== height
  )
    throw new Error("Unexpected VP8 keyframe or picture dimensions");
}

/** Wrap one independently decodable keyframe for ffmpeg's IVF demuxer. */
export function previewKeyframeIvf(data: Uint8Array): Buffer {
  verifyPreviewKeyframe(data);
  const header = Buffer.alloc(44);
  header.write("DKIF");
  header.writeUInt16LE(32, 6);
  header.write("VP80", 8);
  header.writeUInt16LE(width, 12);
  header.writeUInt16LE(height, 14);
  header.writeUInt32LE(1, 16);
  header.writeUInt32LE(1, 20);
  header.writeUInt32LE(1, 24);
  header.writeUInt32LE(data.byteLength, 32);
  return Buffer.concat([header, data]);
}

/** Reject flat surfaces and small codec artifacts without requiring pixel parity. */
export function hasPreviewDetail(
  luma: Uint8Array,
  viewport: { top: number; height: number } = { top: 0, height },
): boolean {
  if (
    luma.length !== width * height ||
    !Number.isInteger(viewport.top) ||
    !Number.isInteger(viewport.height) ||
    viewport.top < 0 ||
    viewport.height < 1 ||
    viewport.top + viewport.height > height
  )
    return false;
  const histogram = new Uint32Array(256);
  for (const value of luma.subarray(
    viewport.top * width,
    (viewport.top + viewport.height) * width,
  ))
    histogram[value]++;
  const minimumPixels = 128;
  let dark = 0;
  let light = 255;
  for (
    let count = histogram[dark];
    count < minimumPixels;
    count += histogram[++dark]
  ) {}
  for (
    let count = histogram[light];
    count < minimumPixels;
    count += histogram[--light]
  ) {}
  return light - dark >= 24;
}

/** Acceptance tooling only; the gateway doesn't decode or store client frames. */
export function decodePreviewLuma(
  data: Uint8Array,
  executable: string,
): Buffer {
  const decoded = spawnSync(
    executable,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-nostdin",
      "-threads",
      "1",
      "-f",
      "ivf",
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "gray",
      "-threads",
      "1",
      "pipe:1",
    ],
    {
      input: previewKeyframeIvf(data),
      timeout: 5_000,
      maxBuffer: width * height * 2,
      env: fixtureEnvironment(),
      windowsHide: true,
    },
  );
  if (
    decoded.error ||
    decoded.status !== 0 ||
    decoded.stdout.length !== width * height
  )
    throw new Error(
      "Could not decode one native preview frame; check SELFUI_PREVIEW_FFMPEG",
    );
  return decoded.stdout;
}
