// @vitest-environment node
import { expect, test, vi } from "vitest";
import {
  nativePreviewVideo,
  type NativePreviewInput,
} from "../src/docs/native-preview-protocol.ts";
import { verifyAppleButton } from "./apple-preview-check.ts";

const { width, height } = nativePreviewVideo;
const baseline = new Uint8Array(width * height).fill(244);
const clicked = baseline.slice();
clicked.fill(25, 170 * width + 88, 170 * width + 114);
const otherChange = baseline.slice();
otherChange.fill(25, 124 * width + 40, 124 * width + 150);

function inputs() {
  return vi.fn<(input: NativePreviewInput) => Promise<void>>(async () => {});
}

test("clicks, waits past buffered video and resets using normalized native input", async () => {
  const send = inputs();
  const images = [baseline, clicked, clicked, baseline];
  await verifyAppleButton(baseline, async () => images.shift()!, send);
  expect(send.mock.calls.map(([input]) => input)).toEqual([
    { type: "pointer", phase: "down", x: 72 / width, y: 126 / height },
    { type: "pointer", phase: "up", x: 72 / width, y: 126 / height },
    { type: "pointer", phase: "down", x: 180 / width, y: 126 / height },
    { type: "pointer", phase: "up", x: 180 / width, y: 126 / height },
  ]);
  expect(images).toHaveLength(0);
});

test("fails if only unrelated pixels change or if reset leaves the counter changed", async () => {
  const send = inputs();
  await expect(
    verifyAppleButton(baseline, async () => otherChange, send),
  ).rejects.toThrow(/increment/);
  expect(send).toHaveBeenCalledTimes(2);
  await expect(
    verifyAppleButton(baseline, async () => clicked, send),
  ).rejects.toThrow(/reset/);
  expect(send).toHaveBeenCalledTimes(6);
});
