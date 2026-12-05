import { randomBytes, timingSafeEqual } from "node:crypto";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import {
  isNativePreviewPlatform,
  nativePreviewAcceptsText,
  nativeFixtureFor,
  nativePreviewTargetsFor,
  nativePreviewPath,
  nativePreviewVersion,
  parseNativePreviewInput,
  type NativePreviewFixture,
  type NativePreviewStatus,
  type NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import {
  proxyTokenHeader,
  readPreviewPublication,
  type PreviewConfig,
  type PreviewPublication,
} from "./config.ts";
import {
  PreviewCapacityError,
  type PreviewChannel,
  type PreviewWorker,
} from "./worker.ts";

interface Lease {
  id: string;
  accessToken: string;
  worker: PreviewWorker;
  fixture: NativePreviewFixture;
  cancel: AbortController;
  opening: Promise<PreviewChannel>;
  channel?: PreviewChannel;
  response?: ServerResponse;
  timer?: NodeJS.Timeout;
  expiry?: NodeJS.Timeout;
  releasing?: Promise<void>;
  lastWindow: number;
  inputs: number;
}

const isLoopback = (address?: string) =>
  address === "127.0.0.1" || address === "::ffff:127.0.0.1";

function tokenMatches(header: string | string[] | undefined, expected: string) {
  return (
    typeof header === "string" &&
    /^[a-f0-9]{64}$/.test(header) &&
    timingSafeEqual(Buffer.from(header, "hex"), Buffer.from(expected, "hex"))
  );
}

function allowedRequest(req: IncomingMessage, config: PreviewConfig) {
  const site = req.headers["sec-fetch-site"];
  const origin = req.headers.origin;
  return (
    isLoopback(req.socket.localAddress) &&
    isLoopback(req.socket.remoteAddress) &&
    req.headers.host === config.origin.host &&
    tokenMatches(req.headers[proxyTokenHeader], config.proxyToken) &&
    (!site || site === "same-origin" || site === "none") &&
    ((req.method === "GET" && origin === undefined) ||
      origin === config.origin.origin)
  );
}

function json(res: ServerResponse, code: number, value?: unknown) {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(value === undefined ? undefined : JSON.stringify(value));
}

async function readJson(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<unknown> {
  const max = 1024;
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    throw new Error("Expected JSON");
  if (Number(req.headers["content-length"]) > max) {
    res.setHeader("connection", "close");
    throw new Error("Request is too large");
  }
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    size += part.length;
    if (size > max) {
      res.setHeader("connection", "close");
      throw new Error("Request is too large");
    }
    parts.push(part);
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}

export function createPreviewGateway(
  config: PreviewConfig,
  workers: readonly PreviewWorker[],
  {
    claimMs = 10_000,
    leaseMs = 5 * 60_000,
    publication = readPreviewPublication(config.origin, ""),
  }: {
    claimMs?: number;
    leaseMs?: number;
    publication?: PreviewPublication;
  } = {},
) {
  const leases = new Map<string, Lease>();
  const occupied = new Set<PreviewWorker>();
  let stopping = false;

  function release(lease: Lease) {
    if (!lease.releasing) {
      lease.releasing = lease.opening
        .then(
          (channel) => channel.close(),
          () => {},
        )
        .catch(() => {
          console.error("SelfUI preview slot cleanup did not complete");
        })
        .finally(() => {
          occupied.delete(lease.worker);
          leases.delete(lease.id);
        });
      lease.cancel.abort();
      clearTimeout(lease.timer);
      clearTimeout(lease.expiry);
      if (lease.response) {
        lease.channel?.frames.unpipe(lease.response);
        lease.response.end();
      }
    }
    return lease.releasing;
  }

  function allowedTargets(worker: PreviewWorker) {
    const supported = nativePreviewTargetsFor(worker.platform);
    const allowed = publication?.get(worker.platform);
    return worker.targets.filter(
      (target) =>
        supported.includes(target) && (!publication || allowed?.has(target)),
    );
  }

  async function online(pool = workers, requested?: NativePreviewTarget) {
    return Promise.all(
      pool.map(async (worker) => {
        const configured = allowedTargets(worker);
        if (
          !configured.length ||
          (requested && !configured.includes(requested))
        )
          return { worker, targets: [] };
        try {
          const available = await worker.availableTargets();
          return {
            worker,
            targets: configured.filter((target) => available.includes(target)),
          };
        } catch {
          return { worker, targets: [] };
        }
      }),
    );
  }

  async function open(req: IncomingMessage, res: ServerResponse) {
    const body = (await readJson(req, res).catch(() => null)) as {
      platform?: unknown;
      target?: unknown;
    } | null;
    if (
      !isNativePreviewPlatform(body?.platform) ||
      typeof body.target !== "string"
    )
      return json(res, 400);
    const target = body.target as NativePreviewTarget;
    const fixture = nativeFixtureFor(target, body.platform);
    if (!fixture) return json(res, 404);
    const candidates = workers.filter(
      (worker) =>
        worker.platform === body.platform &&
        allowedTargets(worker).includes(target),
    );
    if (!candidates.length) return json(res, 404);
    const ready = (await online(candidates, target))
      .filter(({ targets }) => targets.includes(target))
      .map(({ worker }) => worker);
    if (res.destroyed || stopping) return json(res, 503);
    if (!ready.length)
      return json(res, 503, { error: "原生预览暂时离线，请稍后重试。" });
    const worker = ready.find((slot) => !occupied.has(slot));
    if (!worker)
      return json(res, 409, { error: "原生预览会话已满，请稍后重试。" });
    const cancel = new AbortController();
    occupied.add(worker);
    const lease: Lease = {
      id: randomBytes(18).toString("hex"),
      accessToken: randomBytes(32).toString("hex"),
      worker,
      fixture,
      cancel,
      opening: Promise.resolve().then(() => worker.open(target, cancel.signal)),
      lastWindow: 0,
      inputs: 0,
    };
    leases.set(lease.id, lease);
    const disconnected = () => {
      void release(lease);
    };
    res.once("close", disconnected);
    lease.timer = setTimeout(disconnected, 20_000);
    try {
      const channel = await lease.opening;
      clearTimeout(lease.timer);
      if (lease.releasing || channel.frames.destroyed)
        throw new Error("No preview channel");
      lease.channel = channel;
      channel.frames.once("end", disconnected);
      channel.frames.once("close", disconnected);
      channel.frames.once("error", disconnected);
      lease.timer = setTimeout(disconnected, claimMs);
      lease.expiry = setTimeout(disconnected, leaseMs);
      json(res, 201, { id: lease.id, accessToken: lease.accessToken });
    } catch (error) {
      void release(lease);
      if (error instanceof PreviewCapacityError) {
        json(res, 409, { error: "原生预览会话已满，请稍后重试。" });
      } else {
        json(res, 503, { error: "原生会话启动失败，请重试。" });
      }
    } finally {
      res.off("close", disconnected);
    }
  }

  async function handle(req: IncomingMessage, res: ServerResponse) {
    if (!allowedRequest(req, config)) return json(res, 403);
    if (stopping) return json(res, 503);
    const pathname = req.url?.slice(nativePreviewPath.length);
    if (!req.url?.startsWith(`${nativePreviewPath}/`) || !pathname)
      return json(res, 404);
    if (req.method === "GET" && pathname === "/status") {
      const platforms: NativePreviewStatus["platforms"] = {};
      for (const { worker, targets } of await online()) {
        if (!targets.length) continue;
        const previous = platforms[worker.platform] ?? [];
        platforms[worker.platform] = [...new Set([...previous, ...targets])];
      }
      return json(res, 200, { version: nativePreviewVersion, platforms });
    }
    if (req.method === "POST" && pathname === "/sessions")
      return open(req, res);
    const match = /^\/sessions\/([a-f0-9]{36})(?:\/(stream|input))?$/.exec(
      pathname,
    );
    const lease = match && leases.get(match[1]);
    const channel = lease && lease.channel;
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : undefined;
    if (!match || !lease || !channel || !tokenMatches(token, lease.accessToken))
      return json(res, 404);
    if (req.method === "DELETE" && !match[2]) {
      // Explicit deletion confirms cleanup even if stream disconnect started it.
      // A relay must not return a quota slot until the downstream slot is clean.
      await release(lease);
      return json(res, 204);
    }
    if (lease.releasing) return json(res, 404);
    if (req.method === "GET" && match[2] === "stream" && !lease.response) {
      clearTimeout(lease.timer);
      lease.response = res;
      res.once("close", () => {
        void release(lease);
      });
      res.writeHead(200, {
        "content-type": "application/octet-stream",
        "cache-control": "no-store, no-transform",
        "x-content-type-options": "nosniff",
        "x-accel-buffering": "no",
      });
      res.flushHeaders();
      channel.frames.pipe(res, { end: false });
      return;
    }
    if (req.method === "POST" && match[2] === "input" && lease.response) {
      const input = parseNativePreviewInput(
        await readJson(req, res).catch(() => null),
      );
      if (
        !input ||
        (input.type !== "pointer" && !nativePreviewAcceptsText(lease.fixture))
      )
        return json(res, 400);
      if (lease.releasing) return json(res, 410);
      const now = Date.now();
      if (now - lease.lastWindow >= 1000) {
        lease.lastWindow = now;
        lease.inputs = 0;
      }
      return json(
        res,
        ++lease.inputs <= 150 && channel.send(input) ? 204 : 429,
      );
    }
    return json(res, 404);
  }

  const server = createServer(
    { maxHeaderSize: 8192, headersTimeout: 10_000, requestTimeout: 15_000 },
    (req, res) => {
      void handle(req, res).catch(() => {
        if (res.headersSent) res.destroy();
        else json(res, 500);
      });
    },
  );
  return {
    server,
    async releaseAll() {
      stopping = true;
      await Promise.all([...leases.values()].map(release));
    },
  };
}
