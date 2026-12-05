import { execFile, spawn } from "node:child_process";
import { access, constants } from "node:fs/promises";
import { basename, dirname, isAbsolute } from "node:path";
import { promisify } from "node:util";
import {
  checkVp8Encoder,
  createAppWorker,
  stopChild,
  type AppLauncher,
} from "./app-worker.ts";
import { fixtureEnvironment } from "./config.ts";
import type { PreviewWorker } from "./worker.ts";

const run = promisify(execFile);
const bundle = "dev.selfui.preview.ios";
const xcrun = "/usr/bin/xcrun";
const dedicatedSimulator = /^SelfUI_Preview_[\w.-]{1,48}$/;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function exists(path: string) {
  try {
    await access(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function dedicatedApp(
  platform: "windows" | "macos",
  path: string,
): AppLauncher {
  const binary =
    platform === "windows" ? "SelfUI.WinUI.Preview.exe" : "SelfUIPreviewMac";
  if (!isAbsolute(path) || basename(path) !== binary)
    throw new Error(`Configure the absolute path to ${binary}`);
  return {
    platform,
    ready: () => exists(path),
    async launch(environment, signal) {
      signal.throwIfAborted();
      const child = spawn(path, [], {
        cwd: dirname(path),
        env: { ...fixtureEnvironment(), ...environment },
        stdio: "ignore",
        windowsHide: true,
      });
      const ended = new Promise<void>((resolve) =>
        child.once("close", resolve),
      );
      await new Promise<void>((resolve, reject) => {
        child.once("error", reject);
        child.once("spawn", resolve);
      });
      return { ended, close: () => stopChild(child) };
    },
  };
}

function invokeSim(
  args: string[],
  env = fixtureEnvironment(),
  signal?: AbortSignal,
) {
  return run(xcrun, ["simctl", ...args], {
    env,
    signal,
    timeout: 6000,
    maxBuffer: 512 * 1024,
  });
}

function iosSimulator(serial: string): AppLauncher {
  let readiness: { at: number; value: Promise<boolean> } | undefined;
  async function verify(signal?: AbortSignal) {
    const { stdout } = await invokeSim(
      ["list", "devices", "booted", "--json"],
      undefined,
      signal,
    );
    const devices = (
      JSON.parse(stdout) as {
        devices: Record<
          string,
          { udid: string; name: string; state: string; isAvailable: boolean }[]
        >;
      }
    ).devices;
    const isSlot = Object.entries(devices).some(
      ([runtime, entries]) =>
        runtime.startsWith("com.apple.CoreSimulator.SimRuntime.iOS-") &&
        entries.some(
          (entry) =>
            entry.udid.toUpperCase() === serial &&
            entry.state === "Booted" &&
            entry.isAvailable &&
            dedicatedSimulator.test(entry.name),
        ),
    );
    if (!isSlot) return false;
    const installed = await invokeSim(
      ["get_app_container", serial, bundle, "app"],
      undefined,
      signal,
    );
    return installed.stdout.trim().endsWith(".app");
  }
  return {
    platform: "ios",
    ready() {
      if (!readiness || Date.now() - readiness.at > 2000)
        readiness = { at: Date.now(), value: verify().catch(() => false) };
      return readiness.value;
    },
    async launch(environment, signal) {
      if (!(await verify(signal)))
        throw new Error("Dedicated iOS simulator and preview app are required");
      signal.throwIfAborted();
      const simEnv = {
        ...fixtureEnvironment(),
        ...Object.fromEntries(
          Object.entries(environment).map(([key, value]) => [
            `SIMCTL_CHILD_${key}`,
            value,
          ]),
        ),
      };
      const terminate = async () => {
        // Only the fixed package inside the assigned simulator, never the simulator desktop.
        await invokeSim(["terminate", serial, bundle]).catch(() => {});
      };
      try {
        await invokeSim(
          ["launch", "--terminate-running-process", serial, bundle],
          simEnv,
          signal,
        );
        return { close: terminate };
      } catch (error) {
        await terminate();
        throw error;
      }
    },
  };
}

export function nativeAppWorkers(
  env = process.env,
  os: NodeJS.Platform = process.platform,
): PreviewWorker[] {
  const windows = env.SELFUI_WINDOWS_PREVIEW_APP;
  const macos = env.SELFUI_MACOS_PREVIEW_APP;
  const simulators = env.SELFUI_IOS_PREVIEW_SIMULATORS;
  if (windows && os !== "win32")
    throw new Error("The Windows preview app requires a Windows host");
  if ((macos || simulators) && os !== "darwin")
    throw new Error("The Apple preview apps require a Mac host");
  const ffmpeg = env.SELFUI_PREVIEW_FFMPEG || "ffmpeg";
  const canEncode = checkVp8Encoder(ffmpeg);
  const appSlots: AppLauncher[] = [];
  if (windows) {
    const slots = Number(env.SELFUI_WINDOWS_PREVIEW_SLOTS ?? "1");
    if (!Number.isInteger(slots) || slots < 1 || slots > 4)
      throw new Error("Windows supports 1 to 4 dedicated fixture processes");
    for (let i = 0; i < slots; i++)
      appSlots.push(dedicatedApp("windows", windows));
  }
  if (macos) appSlots.push(dedicatedApp("macos", macos));
  if (simulators) {
    const entries = simulators
      .split(",")
      .map((device) => device.trim().toUpperCase());
    if (
      entries.length > 4 ||
      entries.some((entry) => !uuid.test(entry)) ||
      new Set(entries).size !== entries.length
    )
      throw new Error("Configure 1 to 4 distinct iOS simulator UUIDs");
    for (const serial of entries) appSlots.push(iosSimulator(serial));
  }
  return appSlots.map((launcher) =>
    createAppWorker(launcher, ffmpeg, canEncode),
  );
}
