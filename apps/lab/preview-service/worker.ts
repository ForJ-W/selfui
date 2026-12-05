import type { Readable } from "node:stream";
import type {
  NativePreviewInput,
  NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import type { NativePreviewPlatform } from "../src/docs/preview-platforms.ts";

/** A healthy upstream exists, but its isolated session capacity is occupied. */
export class PreviewCapacityError extends Error {}

export interface PreviewChannel {
  frames: Readable;
  send(input: NativePreviewInput): boolean;
  close(): Promise<void>;
}

/** A slot backed by one dedicated native runtime, never by a visitor desktop. */
export interface PreviewWorker {
  platform: NativePreviewPlatform;
  targets: readonly NativePreviewTarget[];
  availableTargets(): Promise<readonly NativePreviewTarget[]>;
  open(
    target: NativePreviewTarget,
    signal: AbortSignal,
  ): Promise<PreviewChannel>;
}

/** Wait for actual video bytes without consuming them before the HTTP stream is claimed. */
export function waitForPreviewBytes(stream: Readable, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const check = () => {
      if (signal.aborted) return finish(signal.reason);
      if (stream.destroyed || stream.readableEnded) return ended();
      if (stream.readableLength > 0) finish();
    };
    const ended = () => finish(new Error("Native preview returned no video"));
    function finish(error?: unknown) {
      stream
        .off("readable", check)
        .off("end", ended)
        .off("close", ended)
        .off("error", finish);
      signal.removeEventListener("abort", check);
      if (error) reject(error);
      else resolve();
    }
    stream
      .on("readable", check)
      .once("end", ended)
      .once("close", ended)
      .once("error", finish);
    signal.addEventListener("abort", check, { once: true });
    check();
  });
}
