// @vitest-environment node
import { PassThrough } from "node:stream";
import { expect, test } from "vitest";
import { nativePreviewVideo } from "../src/docs/native-preview-protocol.ts";
import { IvfFrames } from "./ivf.ts";
import { waitForPreviewBytes } from "./worker.ts";

function ivfHeader() {
  const header = Buffer.alloc(32);
  header.write("DKIF");
  header.writeUInt16LE(header.length, 6);
  header.write("VP80", 8);
  header.writeUInt16LE(nativePreviewVideo.width, 12);
  header.writeUInt16LE(nativePreviewVideo.height, 14);
  header.writeUInt32LE(20, 16);
  header.writeUInt32LE(1, 20);
  return header;
}

function ivfFrame(frame: number[], offset: bigint) {
  const record = Buffer.alloc(12);
  record.writeUInt32LE(frame.length);
  record.writeBigUInt64LE(offset, 4);
  return Buffer.concat([record, Buffer.from(frame)]);
}

function play(stream: IvfFrames, chunks: readonly Buffer[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const received: Buffer[] = [];
    stream.on("data", (part: Buffer) => received.push(part));
    stream.once("end", () => resolve(Buffer.concat(received)));
    stream.once("error", reject);
    for (const part of chunks) stream.write(part);
    stream.end();
  });
}

test("converts fragmented VP8 headers and packets without losing timing or key frames", async () => {
  const wire = Buffer.concat([
    ivfHeader(),
    ivfFrame([0, 8], 0n),
    ivfFrame([1, 9], 3n),
  ]);
  for (const chunks of [
    [wire],
    Array.from(wire, (byte) => Buffer.from([byte])),
  ]) {
    const result = await play(new IvfFrames(), chunks);
    expect(result.length).toBe(30);
    for (const [offset, timestamp, key, payload] of [
      [0, 0n, 1, [0, 8]],
      [15, 150_000n, 0, [1, 9]],
    ] as const) {
      expect(result.readUInt32BE(offset)).toBe(2);
      expect(result.readBigUInt64BE(offset + 4)).toBe(timestamp);
      expect(result[offset + 12]).toBe(key);
      expect([...result.subarray(offset + 13, offset + 15)]).toEqual(payload);
    }
  }
});

test("rejects invalid headers, dimensions, oversized frames, timebases and incomplete packets", async () => {
  const codec = ivfHeader();
  codec.write("AV01", 8);
  const shape = ivfHeader();
  shape.writeUInt16LE(1, 12);
  const rate = ivfHeader();
  rate.writeUInt32LE(0, 16);
  const oversized = ivfFrame([], 0n);
  oversized.writeUInt32LE(nativePreviewVideo.maxFrameBytes + 1);
  for (const header of [codec, shape, rate])
    await expect(play(new IvfFrames(), [header])).rejects.toThrow(/Unexpected/);
  for (const record of [ivfFrame([], 0n), oversized])
    await expect(play(new IvfFrames(), [ivfHeader(), record])).rejects.toThrow(
      /size/,
    );
  await expect(
    play(new IvfFrames(), [ivfHeader(), ivfFrame([0], (1n << 64n) - 1n)]),
  ).rejects.toThrow(/timestamp/);
  await expect(
    play(new IvfFrames(), [ivfHeader().subarray(0, 8)]),
  ).rejects.toThrow(/Truncated/);
  await expect(
    play(new IvfFrames(), [ivfHeader(), ivfFrame([0], 0n).subarray(0, 12)]),
  ).rejects.toThrow(/Truncated/);
});

test("only opens on video bytes and hands buffered data intact to the HTTP pipe", async () => {
  const input = new PassThrough();
  const abort = new AbortController();
  const ready = waitForPreviewBytes(input, abort.signal);
  input.write("first packet");
  await ready;
  const downstream = input.pipe(new PassThrough());
  input.end(" + more");
  const packets: Buffer[] = [];
  for await (const packet of downstream) packets.push(packet);
  expect(Buffer.concat(packets).toString()).toBe("first packet + more");

  const blank = new PassThrough();
  const missing = expect(
    waitForPreviewBytes(blank, abort.signal),
  ).rejects.toThrow(/no video/);
  blank.destroy();
  await missing;
  const hanging = new PassThrough();
  const cancelled = expect(
    waitForPreviewBytes(hanging, abort.signal),
  ).rejects.toMatchObject({ name: "AbortError" });
  abort.abort();
  await cancelled;
});
