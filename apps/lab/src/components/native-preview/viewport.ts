import {
  nativePreviewVideo,
  type NativePreviewFixture,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol.ts";

// Only opt in top-aligned, bounded scenes with no overlays or overflowing
// content. The crop excludes the fixture heading already shown by the docs;
// its bottom must cover every state, not just the first frame. Everything else
// keeps the whole native viewport (including app features).
const compactTop = 96;
const compactBottoms: Partial<Record<NativePreviewFixture, number>> = {
  avatar: 200,
  badge: 180,
  button: 280,
  checkbox: 240,
  "checkbox-field": 280,
  "empty-state": 360,
  input: 340,
  "key-value": 260,
  meter: 280,
  progress: 280,
  statistic: 240,
  switch: 240,
  tag: 180,
};

type PreviewViewport = { top: number; height: number };

export function nativePreviewViewport(
  target: NativePreviewTarget,
  fixture: NativePreviewFixture,
): PreviewViewport {
  const bottom = target.startsWith("component/")
    ? compactBottoms[fixture]
    : undefined;
  return bottom === undefined
    ? { top: 0, height: nativePreviewVideo.height }
    : { top: compactTop, height: bottom - compactTop };
}

export function nativePreviewPointer(
  point: { clientX: number; clientY: number },
  rect: Pick<DOMRectReadOnly, "left" | "top" | "width" | "height">,
  { top, height }: PreviewViewport,
) {
  if (rect.width <= 0 || rect.height <= 0) return;
  const unit = (value: number) => Math.max(0, Math.min(1, value));
  return {
    x: unit((point.clientX - rect.left) / rect.width),
    // Convert the visible crop back to the native host's full frame.
    y:
      (top + unit((point.clientY - rect.top) / rect.height) * height) /
      nativePreviewVideo.height,
  };
}
