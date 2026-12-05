import { nativePreviewVideo } from "../../docs/native-preview-protocol.ts";

// Each record holds one frame of the native VP8 stream. TCP and HTTP chunk boundaries
// do not necessarily match frames. Integers on the wire are big-endian.
export async function* readPreviewFrames(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  let rest = new Uint8Array(0);
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        if (rest.length) throw new Error("Truncated native video frame");
        return;
      }
      const bytes = new Uint8Array(rest.length + value.length);
      bytes.set(rest);
      bytes.set(value, rest.length);
      const view = new DataView(bytes.buffer);
      let offset = 0;
      const headerBytes = 13;
      while (bytes.length - offset >= headerBytes) {
        const size = view.getUint32(offset);
        const timestamp = Number(view.getBigUint64(offset + 4));
        const flags = view.getUint8(offset + 12);
        if (
          size === 0 ||
          size > nativePreviewVideo.maxFrameBytes ||
          !Number.isSafeInteger(timestamp) ||
          flags > 1
        ) {
          throw new Error("Invalid native video frame");
        }
        const end = offset + headerBytes + size;
        if (bytes.length < end) break;
        yield {
          data: bytes.subarray(offset + headerBytes, end),
          timestamp,
          type: flags === 1 ? ("key" as const) : ("delta" as const),
        };
        offset = end;
      }
      rest = bytes.subarray(offset);
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
