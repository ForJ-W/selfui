import { Transform, type TransformCallback } from "node:stream";
import { nativePreviewVideo } from "../src/docs/native-preview-protocol.ts";

/** Convert the private FFmpeg VP8 IVF stream to the shared browser frame wire format. */
export class IvfFrames extends Transform {
  #rest: Buffer<ArrayBufferLike> = Buffer.alloc(0);
  #scale?: { numerator: bigint; denominator: bigint };

  _transform(chunk: Buffer, _: BufferEncoding, callback: TransformCallback) {
    try {
      const bytes = Buffer.concat([this.#rest, chunk]);
      let offset = 0;
      if (!this.#scale && bytes.length >= 32) {
        const denominator = bytes.readUInt32LE(16);
        const numerator = bytes.readUInt32LE(20);
        if (
          bytes.toString("ascii", 0, 4) !== "DKIF" ||
          bytes.readUInt16LE(4) !== 0 ||
          bytes.readUInt16LE(6) !== 32 ||
          bytes.toString("ascii", 8, 12) !== "VP80" ||
          bytes.readUInt16LE(12) !== nativePreviewVideo.width ||
          bytes.readUInt16LE(14) !== nativePreviewVideo.height ||
          !denominator ||
          !numerator
        ) {
          throw new Error("Unexpected native VP8 encoder stream");
        }
        this.#scale = {
          numerator: BigInt(numerator),
          denominator: BigInt(denominator),
        };
        offset = 32;
      }
      if (this.#scale)
        while (bytes.length - offset >= 12) {
          const size = bytes.readUInt32LE(offset);
          if (!size || size > nativePreviewVideo.maxFrameBytes)
            throw new Error("Invalid IVF frame size");
          const end = offset + 12 + size;
          if (bytes.length < end) break;
          const timestamp =
            (bytes.readBigUInt64LE(offset + 4) *
              this.#scale.numerator *
              1_000_000n) /
            this.#scale.denominator;
          if (timestamp > BigInt(Number.MAX_SAFE_INTEGER))
            throw new Error("Invalid IVF timestamp");
          const packet = Buffer.allocUnsafe(13 + size);
          packet.writeUInt32BE(size);
          packet.writeBigUInt64BE(timestamp, 4);
          packet[12] = (bytes[offset + 12] & 1) === 0 ? 1 : 0;
          bytes.copy(packet, 13, offset + 12, end);
          this.push(packet);
          offset = end;
        }
      this.#rest = bytes.subarray(offset);
      callback();
    } catch (error) {
      callback(error as Error);
    }
  }

  _flush(callback: TransformCallback) {
    callback(
      !this.#scale || this.#rest.length
        ? new Error("Truncated native VP8 stream")
        : undefined,
    );
  }
}
