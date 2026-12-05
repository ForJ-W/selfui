import { readFileSync } from "node:fs";
import {
  isNativePreviewPlatform,
  nativePreviewTargetsFor,
  type NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import type { NativePreviewPlatform } from "../src/docs/preview-platforms.ts";

export const proxyTokenHeader = "x-selfui-preview-proxy";

export interface PreviewConfig {
  origin: URL;
  gatewayPort: number;
  proxyToken: string;
}

export function readPreviewCredential(name: string, env = process.env) {
  const direct = env[name];
  const file = env[`${name}_FILE`];
  if (file !== undefined && direct !== undefined)
    throw new Error(`Configure either ${name} or ${name}_FILE, not both`);
  let value = direct;
  if (file !== undefined) {
    try {
      value = readFileSync(file, "utf8").replace(/\r?\n$/, "");
    } catch {
      throw new Error(`Cannot read ${name}_FILE`);
    }
  }
  if (!value || value.length !== 64 || !/^[a-f0-9]+$/.test(value))
    throw new Error(
      `Set ${name} or ${name}_FILE to 32 random bytes encoded as lowercase hex`,
    );
  return value;
}

export function readPreviewConfig(env = process.env): PreviewConfig {
  const raw = env.SELFUI_PREVIEW_ORIGIN ?? "http://127.0.0.1:5190";
  const origin = URL.canParse(raw) ? new URL(raw) : undefined;
  if (
    !origin ||
    origin.origin !== raw ||
    (origin.protocol !== "https:" &&
      !(origin.protocol === "http:" && origin.hostname === "127.0.0.1"))
  ) {
    throw new Error(
      "SELFUI_PREVIEW_ORIGIN must be a canonical HTTPS origin or loopback HTTP origin",
    );
  }
  const port = env.SELFUI_PREVIEW_GATEWAY_PORT ?? "5191";
  const gatewayPort = Number(port);
  if (!/^\d{1,5}$/.test(port) || gatewayPort < 1 || gatewayPort > 65535)
    throw new Error("Invalid SELFUI_PREVIEW_GATEWAY_PORT");
  const proxyToken = readPreviewCredential("SELFUI_PREVIEW_PROXY_TOKEN", env);
  return { origin, gatewayPort, proxyToken };
}

export type PreviewPublication = ReadonlyMap<
  NativePreviewPlatform,
  ReadonlySet<NativePreviewTarget>
>;

/** Publishing is explicit on HTTPS origins; local development retains discovery. */
export function readPreviewPublication(
  origin: URL,
  source = process.env.SELFUI_PREVIEW_ENABLED_TARGETS,
): PreviewPublication | undefined {
  if (!source) return origin.protocol === "https:" ? new Map() : undefined;
  let value: unknown;
  try {
    value = JSON.parse(source);
  } catch {
    throw new Error("Invalid SELFUI_PREVIEW_ENABLED_TARGETS JSON");
  }
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(
      "Expected a platform-to-target map in SELFUI_PREVIEW_ENABLED_TARGETS",
    );
  const published = new Map<
    NativePreviewPlatform,
    ReadonlySet<NativePreviewTarget>
  >();
  for (const [platform, targets] of Object.entries(value)) {
    if (!isNativePreviewPlatform(platform) || !Array.isArray(targets))
      throw new Error("Invalid published native preview platform");
    const known = nativePreviewTargetsFor(platform).filter((target) =>
      targets.includes(target),
    );
    if (known.length !== targets.length)
      throw new Error("Unknown or duplicate published native preview target");
    published.set(platform, new Set(known));
  }
  return published;
}

/** Worker tools only need OS/runtime settings; they do not inherit ingress/relay secrets. */
export function fixtureEnvironment(env = process.env) {
  return Object.fromEntries(
    Object.entries(env).filter(
      ([key]) => !/^(SELFUI_|SIMCTL_CHILD_)/i.test(key),
    ),
  );
}
