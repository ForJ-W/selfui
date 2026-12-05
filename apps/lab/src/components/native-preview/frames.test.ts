import { describe, expect, it } from "vitest";
import { nativePreviewVideo } from "../../docs/native-preview-protocol";
import { readPreviewFrames } from "./frames";

function packet(
  timestamp: number,
  flag: number,
  payload: number[],
  length = payload.length,
) {
  const bytes = new Uint8Array(13 + payload.length);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, length);
  view.setBigUint64(4, BigInt(timestamp));
  view.setUint8(12, flag);
  bytes.set(payload, 13);
  return bytes;
}

function stream(...chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(chunk));
      controller.close();
    },
  });
}

async function collect(input: ReadableStream<Uint8Array>) {
  const frames = [];
  for await (const { data, ...header } of readPreviewFrames(input))
    frames.push({ ...header, data: [...data] });
  return frames;
}

describe("native frame transport", () => {
  it("decodes frames despite split headers and multiple frames in one HTTP chunk", async () => {
    const a = packet(1000, 1, [2, 4, 6]);
    const b = packet(20_000, 0, [1, 3]);
    expect(
      await collect(
        stream(a.subarray(0, 7), new Uint8Array([...a.subarray(7), ...b])),
      ),
    ).toEqual([
      { timestamp: 1000, type: "key", data: [2, 4, 6] },
      { timestamp: 20_000, type: "delta", data: [1, 3] },
    ]);
  });

  it("rejects oversized, invalid, or truncated packets", async () => {
    await expect(
      collect(stream(packet(1, 1, [], nativePreviewVideo.maxFrameBytes + 1))),
    ).rejects.toThrow("Invalid native video frame");
    await expect(collect(stream(packet(1, 2, [1])))).rejects.toThrow(
      "Invalid native video frame",
    );
    await expect(collect(stream(packet(1, 1, [7], 4)))).rejects.toThrow(
      "Truncated native video frame",
    );
  });
});
