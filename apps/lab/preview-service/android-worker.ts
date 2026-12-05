import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { connect, type Socket } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import {
  nativeFixtureFor,
  nativePreviewTargetsFor,
  nativePreviewVideo,
} from "../src/docs/native-preview-protocol.ts";
import { fixtureEnvironment } from "./config.ts";
import type { PreviewWorker } from "./worker.ts";

const run = promisify(execFile);
const packageName = "dev.selfui.preview.live";
const activity = `${packageName}/dev.selfui.preview.PreviewActivity`;
const abstractSocket = "localabstract:selfui-preview-v1";

interface AndroidSlot {
  serial: string;
  avd: string;
}

export function readAndroidSlots(value: string | undefined): AndroidSlot[] {
  if (!value) return [];
  const slots = value.split(",").map((slot) => {
    const match =
      /^(emulator-[1-9]\d{3,4})=(SelfUI_Preview_[\w.-]{1,48})$/.exec(
        slot.trim(),
      );
    if (!match || Number(match[1].slice(9)) > 65535)
      throw new Error(
        "Configure each Android slot as emulator-PORT=SelfUI_Preview_NAME",
      );
    return { serial: match[1], avd: match[2] };
  });
  if (
    slots.length > 16 ||
    new Set(slots.map(({ serial }) => serial)).size !== slots.length ||
    new Set(slots.map(({ avd }) => avd.toLowerCase())).size !== slots.length
  )
    throw new Error(
      "Android preview requires at most 16 distinct emulator serials and AVDs",
    );
  return slots;
}

// Reaching the ADB forward alone proves nothing. The isolated fixture must
// acknowledge its per-launch token before the gateway offers a session.
function openFixtureSocket(port: number, token: string): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host: "127.0.0.1", port });
    let header = Buffer.alloc(0);
    const fail = () => {
      socket.destroy();
      reject(new Error("Fixture socket is not ready"));
    };
    const ready = (part: Buffer) => {
      const needed = nativePreviewVideo.magic.length - header.length;
      header = Buffer.concat([header, part.subarray(0, needed)]);
      if (header.length < nativePreviewVideo.magic.length) return;
      if (header.toString("ascii") !== nativePreviewVideo.magic) return fail();
      socket.pause();
      socket.off("data", ready);
      socket.off("close", fail);
      socket.setTimeout(0);
      if (part.length > needed) socket.unshift(part.subarray(needed));
      resolve(socket);
    };
    socket.once("connect", () => socket.write(`${token}\n`));
    socket.on("data", ready);
    socket.once("error", fail);
    socket.once("close", fail);
    socket.setTimeout(750, fail);
  });
}

export function createAndroidWorker(
  slot: AndroidSlot,
  adbExecutable = "adb",
): PreviewWorker {
  let check: { at: number; result: Promise<boolean> } | undefined;
  let occupied = false;
  let stalePort: number | undefined;
  const adb = async (...args: string[]) =>
    (
      await run(adbExecutable, ["-s", slot.serial, ...args], {
        timeout: 5000,
        env: fixtureEnvironment(),
        windowsHide: true,
        maxBuffer: 16 * 1024,
      })
    ).stdout.trim();
  const identify = async () =>
    (await adb("emu", "avd", "name")).split(/\r?\n/)[0].trim() === slot.avd;
  const verify = async () =>
    (await identify()) &&
    (await adb("shell", "pm", "path", packageName)).startsWith("package:");
  async function resetFixture() {
    if ((await adb("shell", "pm", "clear", packageName)) !== "Success")
      throw new Error("Could not reset the dedicated preview package");
  }
  async function removeForward() {
    if (!stalePort) return;
    const from = `tcp:${stalePort}`;
    try {
      await adb("forward", "--remove", from);
    } catch (error) {
      // A rebooted device may have already lost its old forward. Only forget
      // it when ADB confirms our mapping no longer exists.
      const list = await adb("forward", "--list");
      if (
        list.split(/\r?\n/).some((line) => {
          const [serial, source, destination] = line.trim().split(/\s+/);
          return (
            serial === slot.serial &&
            source === from &&
            destination === abstractSocket
          );
        })
      )
        throw error;
    }
    stalePort = undefined;
  }

  const targets = nativePreviewTargetsFor("android");
  return {
    platform: "android",
    targets,
    async availableTargets() {
      if (!check || Date.now() - check.at > 2000) {
        check = { at: Date.now(), result: verify().catch(() => false) };
      }
      return (await check.result) ? targets : [];
    },
    async open(target, signal) {
      const fixture = nativeFixtureFor(target, "android");
      if (!fixture || occupied) throw new Error("Android slot unavailable");
      occupied = true;
      let socket: Socket | undefined;
      let mayHaveLaunched = false;
      let closed = false;
      const close = async () => {
        if (closed) return;
        closed = true;
        socket?.destroy();
        try {
          if ((stalePort || mayHaveLaunched) && (await identify())) {
            try {
              await removeForward();
            } finally {
              if (mayHaveLaunched) await resetFixture();
            }
          }
        } finally {
          check = undefined;
          occupied = false;
        }
      };
      try {
        if (!(await verify()))
          throw new Error("Dedicated AVD or preview package unavailable");
        signal.throwIfAborted();
        await removeForward();
        // Even after a crashed gateway, the next lease must start with a new
        // process and no app data. A failed reset is never served as a lease.
        await resetFixture();
        signal.throwIfAborted();
        const output = await adb("forward", "tcp:0", abstractSocket);
        const port = Number(output);
        if (!/^\d{1,5}$/.test(output) || port < 1 || port > 65535)
          throw new Error("Unexpected ADB forward port");
        stalePort = port;
        signal.throwIfAborted();
        mayHaveLaunched = true;
        const token = randomBytes(32).toString("hex");
        const launched = await adb(
          "shell",
          "am",
          "start",
          "-S",
          "-n",
          activity,
          "--es",
          "previewFixture",
          fixture,
          "--es",
          "previewToken",
          token,
        );
        if (/Error|Exception/.test(launched))
          throw new Error("Could not open Android fixture");
        const deadline = Date.now() + 8000;
        while (!signal.aborted && Date.now() < deadline) {
          try {
            socket = await openFixtureSocket(port, token);
            break;
          } catch {
            await delay(150, undefined, { signal });
          }
        }
        signal.throwIfAborted();
        if (!socket || socket.destroyed)
          throw new Error("No Android preview stream");
        const transport = socket;
        return {
          frames: transport,
          send(input) {
            if (
              transport.destroyed ||
              !transport.writable ||
              transport.writableLength > 16_384
            )
              return false;
            transport.write(`${JSON.stringify(input)}\n`);
            return true;
          },
          close,
        };
      } catch (error) {
        await close().catch(() => {});
        throw error;
      }
    },
  };
}
