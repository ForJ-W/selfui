// @vitest-environment node
import { expect, test } from "vitest";
import { nativePreviewVideo } from "../src/docs/native-preview-protocol.ts";
import {
  hasPreviewDetail,
  previewKeyframeIvf,
  verifyPreviewKeyframe,
} from "./preview-frame-check.ts";

const { width, height } = nativePreviewVideo;
const keyframe = Uint8Array.of(
  0,
  0,
  0,
  0x9d,
  0x01,
  0x2a,
  width & 0xff,
  width >> 8,
  height & 0xff,
  height >> 8,
);

test("packages exactly one geometry-checked keyframe as IVF", () => {
  const file = previewKeyframeIvf(keyframe);
  expect(file.toString("ascii", 0, 4)).toBe("DKIF");
  expect(file.toString("ascii", 8, 12)).toBe("VP80");
  expect(file.readUInt16LE(12)).toBe(width);
  expect(file.readUInt16LE(14)).toBe(height);
  expect(file.readUInt32LE(24)).toBe(1);
  expect(file.readUInt32LE(32)).toBe(keyframe.length);
  expect([...file.subarray(44)]).toEqual([...keyframe]);
  expect(() => verifyPreviewKeyframe(keyframe.subarray(0, 7))).toThrow(
    /keyframe/,
  );
  const delta = keyframe.slice();
  delta[0] = 1;
  expect(() => verifyPreviewKeyframe(delta)).toThrow(/keyframe/);
  const wrongSize = keyframe.slice();
  wrongSize[6] = 0;
  expect(() => verifyPreviewKeyframe(wrongSize)).toThrow(/dimensions/);
});

test("distinguishes rendered fixture content from light or dark blank captures", () => {
  const light = new Uint8Array(width * height).fill(244);
  const dark = new Uint8Array(width * height).fill(8);
  expect(hasPreviewDetail(light)).toBe(false);
  expect(hasPreviewDetail(dark)).toBe(false);
  expect(hasPreviewDetail(light.subarray(5))).toBe(false);
  dark.fill(255, 0, 25); // A handful of bright pixels does not count.
  expect(hasPreviewDetail(dark)).toBe(false);
  dark.fill(210, width, width + 200);
  light.fill(92, width, width + 200);
  expect(hasPreviewDetail(dark)).toBe(true);
  expect(hasPreviewDetail(light)).toBe(true);
});
test("rejects a heading-only frame when the browser crops that heading out", () => {
  const data = new Uint8Array(width * height).fill(248);
  const viewport = { top: 96, height: 184 };
  data.fill(24, width * 26, width * 27);
  expect(hasPreviewDetail(data)).toBe(true);
  expect(hasPreviewDetail(data, viewport)).toBe(false);
  data.fill(24, width * 140, width * 141);
  expect(hasPreviewDetail(data, viewport)).toBe(true);
});
