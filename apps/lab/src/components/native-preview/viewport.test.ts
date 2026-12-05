import { expect, test } from "vitest";
import {
  nativePreviewVideo,
  type NativePreviewFixture,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol";
import { nativePreviewPointer, nativePreviewViewport } from "./viewport";

const fullHeight = nativePreviewVideo.height;
const button = nativePreviewViewport("component/button", "button");

test("excludes duplicate headings and unused space for bounded component fixtures", () => {
  expect(button).toEqual({ top: 96, height: 184 });
  expect(nativePreviewViewport("component/badge", "badge").height).toBeLessThan(
    button.height,
  );
});

test.each([
  ["component/dialog", "dialog"],
  ["component/select", "select"],
  ["component/chat-project-dialog", "chat-project-dialog"],
  ["component/scroll-area", "scroll-area"],
  ["application/authentication/sign-in", "sign-in"],
  ["application/ai-agent/chat", "chat"],
] satisfies [NativePreviewTarget, NativePreviewFixture][])(
  "shows the complete viewport for %s",
  (target, fixture) =>
    expect(nativePreviewViewport(target, fixture)).toEqual({
      top: 0,
      height: fullHeight,
    }),
);

test("maps a downscaled, vertically offset canvas back to the full native frame", () => {
  const rect = { left: 40, top: 100, width: 240, height: 92 };
  expect(
    nativePreviewPointer({ clientX: 100, clientY: 114 }, rect, button),
  ).toEqual({
    x: 0.25,
    y: 124 / fullHeight,
  });
  expect(
    nativePreviewPointer({ clientX: 350, clientY: 280 }, rect, button),
  ).toEqual({
    x: 1,
    y: 280 / fullHeight,
  });
  expect(
    nativePreviewPointer({ clientX: 20, clientY: 90 }, rect, button),
  ).toEqual({ x: 0, y: 96 / fullHeight });
  expect(
    nativePreviewPointer(
      { clientX: 100, clientY: 114 },
      { ...rect, height: 0 },
      button,
    ),
  ).toBeUndefined();
});

test("full previews still map points in the lower half of a viewport", () => {
  const viewport = nativePreviewViewport("component/dialog", "dialog");
  const rect = { left: 0, top: 0, width: 480, height: fullHeight };
  expect(
    nativePreviewPointer({ clientX: 120, clientY: 636 }, rect, viewport),
  ).toEqual({ x: 0.25, y: 0.75 });
});
