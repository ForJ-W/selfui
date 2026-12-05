import {
  nativePreviewVideo,
  type NativePreviewInput,
} from "../src/docs/native-preview-protocol.ts";

const { width, height } = nativePreviewVideo;
const increment = { x: 72, y: 126 };
const reset = { x: 180, y: 126 };
// Match the counter in the real SwiftUI Button fixture, not its heading or
// any area that can change due to a button hover, encoder noise or an overlay.
const counter = { x: 24, y: 160, width: 160, height: 28 };

function difference(a: Uint8Array, b: Uint8Array) {
  if (a.length !== width * height || b.length !== width * height)
    throw new Error("Invalid Apple preview frame size");
  let changed = 0;
  for (let row = counter.y; row < counter.y + counter.height; row++) {
    const start = row * width + counter.x;
    for (let index = start; index < start + counter.width; index++) {
      if (Math.abs(a[index] - b[index]) >= 48) changed++;
    }
  }
  return changed;
}

/** Exercise real, normal browser input and wait for the native count to change. */
export async function verifyAppleButton(
  baseline: Uint8Array,
  readFrame: () => Promise<Uint8Array>,
  sendInput: (input: NativePreviewInput) => Promise<void>,
) {
  async function click(point: typeof increment) {
    for (const phase of ["down", "up"] as const) {
      await sendInput({
        type: "pointer",
        phase,
        x: point.x / width,
        y: point.y / height,
      });
    }
  }
  async function expectCounter(
    predicate: (changed: number) => boolean,
    failure: string,
  ) {
    // A keyframe already in flight can still have the previous count.
    for (let attempt = 0; attempt < 4; attempt++) {
      if (predicate(difference(baseline, await readFrame()))) return;
    }
    throw new Error(failure);
  }
  await click(increment);
  await expectCounter(
    (changed) => changed >= 16,
    "Apple Button did not visibly increment",
  );
  await click(reset);
  await expectCounter(
    (changed) => changed <= 6,
    "Apple Button did not visibly reset",
  );
}
