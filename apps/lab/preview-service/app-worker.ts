import {
  execFile,
  spawn,
  type ChildProcess,
  type ChildProcessWithoutNullStreams,
} from "node:child_process";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { once } from "node:events";
import { createServer, type Socket } from "node:net";
import { promisify } from "node:util";
import {
  nativeFixtureFor,
  nativePreviewTargetsFor,
  nativePreviewVideo,
  type NativePreviewFixture,
} from "../src/docs/native-preview-protocol.ts";
import type { NativePreviewPlatform } from "../src/docs/preview-platforms.ts";
import { fixtureEnvironment } from "./config.ts";
import { IvfFrames } from "./ivf.ts";
import { waitForPreviewBytes, type PreviewWorker } from "./worker.ts";

const run = promisify(execFile);
const startupMs = 17_000;
const fps = 20;

type Platform = Exclude<NativePreviewPlatform, "android">;
type AppLease = { ended?: Promise<void>; close(): Promise<void> };
export interface AppLauncher {
  platform: Platform;
  ready(): Promise<boolean>;
  launch(
    environment: Record<string, string>,
    signal: AbortSignal,
  ): Promise<AppLease>;
}

export function checkVp8Encoder(executable: string) {
  let encoderReady: Promise<boolean> | undefined;
  return () =>
    (encoderReady ??= run(executable, ["-hide_banner", "-encoders"], {
      timeout: 4000,
      windowsHide: true,
      maxBuffer: 128 * 1024,
      env: fixtureEnvironment(),
    }).then(
      ({ stdout }) => /^\s*V\S*\s+libvpx\s/m.test(stdout),
      () => false,
    ));
}

export function stopChild(child: ChildProcess) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null)
    return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => child.kill("SIGKILL"), 1500);
    child.once("close", () => {
      clearTimeout(timer);
      resolve();
    });
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.kill();
  });
}

// A fixture receives only its own normalized input. The host is a client of a
// one-off loopback socket and must prove its one-time launch token before any
// pixels are forwarded to the encoder or input is delivered to it.
async function openPixelPipe(signal: AbortSignal, token: string) {
  const expect = Buffer.from(`${token}\n`);
  const pending = new Set<Socket>();
  let accepted: Socket | undefined;
  let resolve!: (socket: Socket) => void;
  let reject!: (error: unknown) => void;
  const pixels = new Promise<Socket>((ok, bad) => {
    resolve = ok;
    reject = bad;
  });
  void pixels.catch(() => {});
  const server = createServer((socket) => {
    if (pending.size >= 4 || accepted) {
      socket.destroy();
      return;
    }
    pending.add(socket);
    socket.on("error", () => socket.destroy());
    socket.once("close", () => pending.delete(socket));
    socket.setTimeout(1000, () => socket.destroy());
    let received = Buffer.alloc(0);
    const authenticate = (chunk: Buffer) => {
      const count = expect.length - received.length;
      received = Buffer.concat([received, chunk.subarray(0, count)]);
      if (received.length < expect.length) return;
      if (accepted || !timingSafeEqual(received, expect)) {
        socket.destroy();
        return;
      }
      socket.pause();
      socket.off("data", authenticate);
      socket.setTimeout(0);
      socket.setNoDelay(true);
      if (chunk.length > count) socket.unshift(chunk.subarray(count));
      accepted = socket;
      pending.delete(socket);
      closeListener();
      resolve(socket);
    };
    socket.on("data", authenticate);
  });
  function closeListener() {
    server.close();
    for (const socket of pending) socket.destroy();
    pending.clear();
  }
  const stop = () => {
    closeListener();
    accepted?.destroy();
    reject(signal.reason);
  };
  signal.throwIfAborted();
  signal.addEventListener("abort", stop, { once: true });
  server.listen(0, "127.0.0.1");
  try {
    await once(server, "listening", { signal });
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing local preview socket");
    return {
      port: address.port,
      pixels,
      close() {
        signal.removeEventListener("abort", stop);
        stop();
      },
    };
  } catch (error) {
    signal.removeEventListener("abort", stop);
    stop();
    throw error;
  }
}

export function createAppWorker(
  launcher: AppLauncher,
  executable: string,
  encoderReady = checkVp8Encoder(executable),
): PreviewWorker {
  const targets = nativePreviewTargetsFor(launcher.platform);
  let retryAfter = 0;
  return {
    platform: launcher.platform,
    targets,
    async availableTargets() {
      return Date.now() >= retryAfter && (await encoderReady()) && (await launcher.ready())
        ? targets
        : [];
    },
    async open(target, aborted) {
      const fixture: NativePreviewFixture | undefined =
        nativeFixtureFor(target, launcher.platform);
      if (!fixture) throw new Error("Unregistered native preview fixture");
      const startup = new AbortController();
      const cancellation = AbortSignal.any([startup.signal, aborted]);
      const timer = setTimeout(
        () => startup.abort(new Error("Native preview startup timeout")),
        startupMs,
      );
      const token = randomBytes(32).toString("hex");
      let pipe: Awaited<ReturnType<typeof openPixelPipe>> | undefined;
      let app: AppLease | undefined;
      let encoder: ChildProcessWithoutNullStreams | undefined;
      let frames: IvfFrames | undefined;
      let closing: Promise<void> | undefined;
      const close = () =>
        (closing ??= (async () => {
          pipe?.close();
          frames?.destroy();
          await Promise.all([app?.close(), encoder && stopChild(encoder)]);
        })());
      try {
        pipe = await openPixelPipe(cancellation, token);
        app = await launcher.launch(
          {
            SELFUI_NATIVE_PREVIEW_PORT: String(pipe.port),
            SELFUI_NATIVE_PREVIEW_TOKEN: token,
            SELFUI_NATIVE_PREVIEW_FIXTURE: fixture,
          },
          cancellation,
        );
        const exited = app.ended?.then(() => {
          throw new Error("Native preview process exited");
        });
        const socket = await (exited
          ? Promise.race([pipe.pixels, exited])
          : pipe.pixels);
        cancellation.throwIfAborted();
        encoder = spawn(
          executable,
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-nostdin",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgra",
            "-video_size",
            `${nativePreviewVideo.width}x${nativePreviewVideo.height}`,
            "-framerate",
            String(fps),
            "-i",
            "pipe:0",
            "-an",
            "-c:v",
            "libvpx",
            "-deadline",
            "realtime",
            "-cpu-used",
            "8",
            "-lag-in-frames",
            "0",
            "-g",
            String(fps),
            "-threads",
            "2",
            "-pix_fmt",
            "yuv420p",
            "-b:v",
            "900k",
            "-f",
            "ivf",
            "-flush_packets",
            "1",
            "pipe:1",
          ],
          { stdio: "pipe", windowsHide: true, env: fixtureEnvironment() },
        );
        const video = (frames = new IvfFrames());
        // Do not log application I/O or session credentials.
        encoder.stderr.resume();
        video.on("error", () => {});
        encoder.once("error", (error) => video.destroy(error));
        encoder.stdin.on("error", (error) => video.destroy(error));
        encoder.stdout.on("error", (error) => video.destroy(error));
        socket.once("close", () => video.destroy());
        socket.pipe(encoder.stdin);
        encoder.stdout.pipe(video);
        const playing = waitForPreviewBytes(video, cancellation);
        await (exited ? Promise.race([playing, exited]) : playing);
        return {
          frames: video,
          send(input) {
            if (
              socket.destroyed ||
              !socket.writable ||
              socket.writableLength >= 16_384
            )
              return false;
            socket.write(`${JSON.stringify(input)}\n`);
            return true;
          },
          close,
        };
      } catch (error) {
        if (!aborted.aborted) retryAfter = Date.now() + 5000;
        await close();
        throw error;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
