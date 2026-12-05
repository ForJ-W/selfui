import { request, type IncomingMessage } from "node:http";
import {
  nativePreviewPath,
  nativePreviewTargetsFor,
  nativePreviewVersion,
  isNativePreviewPlatform,
  type NativePreviewStatus,
  type NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import type { NativePreviewPlatform } from "../src/docs/preview-platforms.ts";
import {
  proxyTokenHeader,
  readPreviewCredential,
  type PreviewConfig,
} from "./config.ts";
import {
  PreviewCapacityError,
  waitForPreviewBytes,
  type PreviewWorker,
} from "./worker.ts";

interface Relay {
  platform: NativePreviewPlatform;
  port: number;
  credential: string;
  transport: "loopback" | "docker-host";
}

/** Operator-managed private relays, never destinations specified by visitors. */
export function readPreviewRelays(config: PreviewConfig, env = process.env) {
  if (!env.SELFUI_PREVIEW_RELAYS) return [];
  let records: unknown;
  try {
    records = JSON.parse(env.SELFUI_PREVIEW_RELAYS);
  } catch {
    throw new Error("Invalid native preview relay JSON");
  }
  if (!Array.isArray(records) || records.length > 16)
    throw new Error("Configure at most 16 native preview relay slots");
  const relays: Relay[] = [];
  for (const entry of records) {
    const relay = entry as {
      platform?: unknown;
      port?: unknown;
      credentialEnv?: unknown;
      slots?: unknown;
      transport?: unknown;
    } | null;
    const slots = relay?.slots === undefined ? 1 : relay.slots;
    const transport =
      relay?.transport === undefined ? "loopback" : relay.transport;
    if (
      !isNativePreviewPlatform(relay?.platform) ||
      typeof relay.port !== "number" ||
      !Number.isInteger(relay.port) ||
      relay.port < 1 ||
      relay.port > 65535 ||
      relay.port === config.gatewayPort ||
      relay.port === Number(config.origin.port) ||
      typeof slots !== "number" ||
      !Number.isInteger(slots) ||
      slots < 1 ||
      relays.length + slots > 16 ||
      (transport !== "loopback" && transport !== "docker-host") ||
      typeof relay.credentialEnv !== "string" ||
      !/^SELFUI_PREVIEW_RELAY_[A-Z0-9_]{1,48}$/.test(relay.credentialEnv)
    )
      throw new Error("Invalid native preview relay config");
    const credential = readPreviewCredential(relay.credentialEnv, env);
    if (
      relays.some(
        (value) =>
          value.port === relay.port &&
          value.platform === relay.platform &&
          value.transport === transport,
      )
    )
      throw new Error("Repeated platform relay slot");
    for (let i = 0; i < slots; i++)
      relays.push({
        platform: relay.platform,
        port: relay.port,
        credential,
        transport,
      });
  }
  return relays;
}

export function createRelayWorker(
  config: PreviewConfig,
  relay: Relay,
): PreviewWorker {
  function call(
    path: string,
    {
      method = "GET",
      payload,
      token,
      signal,
    }: {
      method?: string;
      payload?: unknown;
      token?: string;
      signal?: AbortSignal;
    } = {},
  ) {
    const body =
      payload === undefined ? undefined : Buffer.from(JSON.stringify(payload));
    return new Promise<IncomingMessage>((resolve, reject) => {
      const headers: Record<string, string | number> = {
        host: config.origin.host,
        origin: config.origin.origin,
        [proxyTokenHeader]: relay.credential,
      };
      if (body)
        Object.assign(headers, {
          "content-type": "application/json",
          "content-length": body.length,
        });
      if (token) headers.authorization = `Bearer ${token}`;
      const req = request(
        {
          hostname:
            relay.transport === "docker-host"
              ? "host.docker.internal"
              : "127.0.0.1",
          port: relay.port,
          path: `${nativePreviewPath}${path}`,
          method,
          headers,
          signal,
        },
        resolve,
      );
      req.once("error", reject);
      req.end(body);
    });
  }
  async function json(response: IncomingMessage) {
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of response) {
      size += part.length;
      if (size > 32 * 1024) throw new Error("Invalid preview relay metadata");
      parts.push(part);
    }
    return JSON.parse(Buffer.concat(parts).toString("utf-8"));
  }
  let readiness:
    { at: number; result: Promise<readonly NativePreviewTarget[]> } | undefined;
  const configuredTargets = nativePreviewTargetsFor(relay.platform);
  return {
    platform: relay.platform,
    targets: configuredTargets,
    availableTargets() {
      if (!readiness || Date.now() - readiness.at > 2000) {
        const result = (async () => {
          const response = await call("/status", {
            signal: AbortSignal.timeout(2500),
          });
          const data: NativePreviewStatus = await json(response);
          const targets = data.platforms?.[relay.platform];
          return response.statusCode === 200 &&
            data.version === nativePreviewVersion &&
            Array.isArray(targets)
            ? configuredTargets.filter((entry) => targets.includes(entry))
            : [];
        })().catch(() => []);
        readiness = { at: Date.now(), result };
      }
      return readiness.result;
    },
    async open(target, signal) {
      const deadline = AbortSignal.any([signal, AbortSignal.timeout(18_000)]);
      const upstream = await call("/sessions", {
        method: "POST",
        payload: { platform: relay.platform, target },
        signal: deadline,
      });
      if (upstream.statusCode === 409) {
        upstream.resume();
        throw new PreviewCapacityError(
          "Private preview gateway is at capacity",
        );
      }
      const session = await json(upstream);
      if (
        upstream.statusCode !== 201 ||
        typeof session?.id !== "string" ||
        !/^[a-f0-9]{36}$/.test(session.id) ||
        typeof session.accessToken !== "string" ||
        !/^[a-f0-9]{64}$/.test(session.accessToken)
      )
        throw new Error("Relay lease unavailable");
      const path = `/sessions/${session.id}`;
      const token: string = session.accessToken;
      let frames: IncomingMessage | undefined;
      let closed = false;
      const close = async () => {
        if (closed) return;
        closed = true;
        frames?.destroy();
        const response = await call(path, {
          method: "DELETE",
          token,
          signal: AbortSignal.timeout(5000),
        });
        response.resume();
        if (response.statusCode !== 204 && response.statusCode !== 404)
          throw new Error("Relay cleanup rejected");
      };
      try {
        frames = await call(`${path}/stream`, { token, signal });
        frames.on("error", () => {});
        if (
          frames.statusCode !== 200 ||
          frames.headers["content-type"] !== "application/octet-stream"
        )
          throw new Error("Relay video stream unavailable");
        const video = frames;
        await waitForPreviewBytes(video, deadline);
        let queue = Promise.resolve();
        let pending = 0;
        return {
          frames: video,
          send(input) {
            if (closed || signal.aborted || pending >= 24) return false;
            pending++;
            queue = queue
              .then(async () => {
                if (closed || signal.aborted) return;
                const response = await call(`${path}/input`, {
                  method: "POST",
                  token,
                  payload: input,
                  signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
                });
                response.resume();
                if (response.statusCode !== 204)
                  throw new Error("Relay input unavailable");
              })
              .catch(() => {
                video.destroy();
              })
              .finally(() => {
                pending--;
              });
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
