// @vitest-environment node
import { execFile } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, rmdir, writeFile } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough, Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { afterEach, expect, test, vi } from "vitest";
import {
  nativePreviewPath,
  type NativePreviewInput,
  type NativePreviewTarget,
} from "../src/docs/native-preview-protocol.ts";
import { readAndroidSlots } from "./android-worker.ts";
import {
  fixtureEnvironment,
  proxyTokenHeader,
  readPreviewConfig,
  readPreviewPublication,
  type PreviewPublication,
} from "./config.ts";
import { createPreviewGateway } from "./gateway.ts";
import { nativeAppWorkers } from "./platform-workers.ts";
import { createRelayWorker, readPreviewRelays } from "./relay-worker.ts";
import type { PreviewWorker } from "./worker.ts";

const end: Array<() => Promise<void>> = [];
afterEach(async () => {
  await Promise.all(end.splice(0).map((close) => close()));
});

const config = readPreviewConfig({
  SELFUI_PREVIEW_ORIGIN: "https://preview.example.test",
  SELFUI_PREVIEW_PROXY_TOKEN: "ab".repeat(32),
});
const button = "component/button" as const;
const signIn = "application/authentication/sign-in" as const;

function slot(label: string, available = true) {
  const inputs: NativePreviewInput[] = [];
  const cleaned = vi.fn();
  const worker: PreviewWorker = {
    platform: "android",
    targets: [button, signIn],
    availableTargets: async () => (available ? [button, signIn] : []),
    open: async (target) => {
      inputs.length = 0;
      const frames = new PassThrough();
      frames.write(`${label}:${target}`);
      return {
        frames,
        send(input) {
          inputs.push(input);
          return true;
        },
        async close() {
          frames.destroy();
          cleaned();
        },
      };
    },
  };
  return { worker, inputs, cleaned };
}

async function harness(
  workers: PreviewWorker[],
  leaseOptions?: {
    claimMs?: number;
    leaseMs?: number;
    publication?: PreviewPublication | null;
  },
  optionsConfig = config,
) {
  const targetsByPlatform = new Map<
    PreviewWorker["platform"],
    Set<NativePreviewTarget>
  >();
  for (const worker of workers) {
    targetsByPlatform.set(
      worker.platform,
      new Set([
        ...(targetsByPlatform.get(worker.platform) ?? []),
        ...worker.targets,
      ]),
    );
  }
  const gateway = createPreviewGateway(optionsConfig, workers, {
    ...leaseOptions,
    publication:
      leaseOptions?.publication === null
        ? undefined
        : (leaseOptions?.publication ?? targetsByPlatform),
  });
  const { server } = gateway;
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No test port");
  end.push(async () => {
    await gateway.releaseAll();
    const closing = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closing;
  });
  const url = `http://127.0.0.1:${address.port}${nativePreviewPath}`;
  type Options = {
    method?: string;
    signal?: AbortSignal;
    headers?: Record<string, string>;
    body?: string;
  };
  function call(path: string, options: Options = {}) {
    // Exercise the relay side of the hop. Browser Fetch cannot set Host.
    return new Promise<Response>((resolve, reject) => {
      const req = request(
        `${url}${path}`,
        {
          method: options.method,
          signal: options.signal ?? undefined,
          headers: {
            host: optionsConfig.origin.host,
            origin: optionsConfig.origin.origin,
            [proxyTokenHeader]: optionsConfig.proxyToken,
            "sec-fetch-site": "same-origin",
            ...options.headers,
          },
        },
        (res) => {
          const status = res.statusCode!;
          const headers = new Headers();
          for (const [name, values] of Object.entries(res.headersDistinct)) {
            for (const value of values ?? []) headers.append(name, value);
          }
          if (status === 204) res.resume();
          resolve(
            new Response(
              status === 204
                ? null
                : (Readable.toWeb(res) as ReadableStream<Uint8Array>),
              { status, headers },
            ),
          );
        },
      );
      req.once("error", reject);
      req.end(options.body);
    });
  }
  function create(target: NativePreviewTarget = button, options: Options = {}) {
    return call("/sessions", {
      ...options,
      method: "POST",
      headers: { "content-type": "application/json", ...options.headers },
      body: options.body ?? JSON.stringify({ platform: "android", target }),
    });
  }
  return { call, create, port: address.port };
}

type Session = { id: string; accessToken: string };
async function opened(response: Response): Promise<Session> {
  expect(response.status).toBe(201);
  return response.json();
}
const auth = (session: Session) => ({
  authorization: `Bearer ${session.accessToken}`,
});

async function readFirstFrame(reader: ReadableStreamDefaultReader<Uint8Array>) {
  const chunk = await reader.read();
  expect(chunk.done).toBe(false);
  return new TextDecoder().decode(chunk.value);
}

test("only configures distinct named emulator slots and restricts the external origin to HTTPS", () => {
  expect(
    readAndroidSlots(
      "emulator-5584=SelfUI_Preview_A, emulator-5586=SelfUI_Preview_B",
    ),
  ).toEqual([
    { serial: "emulator-5584", avd: "SelfUI_Preview_A" },
    { serial: "emulator-5586", avd: "SelfUI_Preview_B" },
  ]);
  expect(() => readAndroidSlots("192.0.2.2:5555=SelfUI_Preview_A")).toThrow();
  expect(() => readAndroidSlots("emulator-5584=Personal")).toThrow();
  expect(() =>
    readAndroidSlots(
      "emulator-5584=SelfUI_Preview_A,emulator-5584=SelfUI_Preview_B",
    ),
  ).toThrow();
  expect(() =>
    readAndroidSlots(
      "emulator-5584=SelfUI_Preview_A,emulator-5586=SelfUI_Preview_a",
    ),
  ).toThrow();
  expect(() =>
    readPreviewConfig({ SELFUI_PREVIEW_ORIGIN: "http://preview.example.test" }),
  ).toThrow(/HTTPS/);
  expect(() =>
    readPreviewConfig({ SELFUI_PREVIEW_PROXY_TOKEN: "unset" }),
  ).toThrow(/TOKEN/);
});

test("requires the relay proof, matching origin and the strict fixture allowlist", async () => {
  const { call, create } = await harness([slot("A").worker]);
  const invalid: Record<string, string>[] = [
    { [proxyTokenHeader]: "00".repeat(32) },
    { host: "127.0.0.1:5191" },
    { origin: "null" },
    { "sec-fetch-site": "cross-site" },
  ];
  for (const headers of invalid) {
    expect((await call("/status", { headers })).status).toBe(403);
  }
  expect((await create(button, { headers: { origin: "" } })).status).toBe(403);
  expect((await create("component/unknown")).status).toBe(404);
  expect(
    (
      await create(button, {
        body: JSON.stringify({ platform: "web", target: button }),
      })
    ).status,
  ).toBe(400);
  expect(
    (await create(button, { body: JSON.stringify("x".repeat(1024)) })).status,
  ).toBe(400);
  const result = await call("/status");
  expect(await result.json()).toEqual({
    version: 1,
    platforms: { android: [button, signIn] },
  });
  expect(result.headers.get("cache-control")).toBe("no-store");
});

test("does not advertise or open a route absent from the native worker's readiness list", async () => {
  const select = "component/select";
  const mock = slot("A").worker;
  const open = vi.fn(mock.open);
  const { call, create } = await harness([
    {
      ...mock,
      platform: "macos",
      targets: [button, select],
      availableTargets: async () => [button],
      open,
    },
  ]);
  expect(await (await call("/status")).json()).toEqual({
    version: 1,
    platforms: { macos: [button] },
  });
  const refused = await create(select, {
    body: JSON.stringify({ platform: "macos", target: select }),
  });
  expect(refused.status).toBe(503);
  expect(open).not.toHaveBeenCalled();
  expect(
    readPreviewPublication(config.origin, JSON.stringify({ ios: [select] })),
  ).toEqual(new Map([["ios", new Set([select])]]));
  expect(() =>
    readPreviewPublication(config.origin, '{"ios":["component/unknown"]}'),
  ).toThrow(/published native preview target/);
});

test("HTTPS fails closed and only lists or opens explicitly published targets", async () => {
  const mock = slot("A").worker;
  const probe = vi.fn(mock.availableTargets);
  const disabled = await harness([{ ...mock, availableTargets: probe }], {
    publication: null,
  });
  expect(await (await disabled.call("/status")).json()).toEqual({
    version: 1,
    platforms: {},
  });
  expect((await disabled.create()).status).toBe(404);
  expect(probe).not.toHaveBeenCalled();

  const enabled = await harness([mock], {
    publication: readPreviewPublication(
      config.origin,
      JSON.stringify({ android: [button], windows: [signIn] }),
    ),
  });
  expect(await (await enabled.call("/status")).json()).toEqual({
    version: 1,
    platforms: { android: [button] },
  });
  expect((await enabled.create(signIn)).status).toBe(404);
  expect((await enabled.create()).status).toBe(201);
});

test("publication accepts only explicit current targets on known native platforms", () => {
  expect(readPreviewPublication(config.origin, "")).toEqual(new Map());
  expect(
    readPreviewPublication(new URL("http://127.0.0.1:5190"), ""),
  ).toBeUndefined();
  expect(readPreviewPublication(config.origin, '{"ios":[]}')).toEqual(
    new Map([["ios", new Set()]]),
  );
  for (const invalid of [
    "[",
    "[]",
    "null",
    '{"web":[]}',
    '{"windows":"*"}',
    '{"windows":["component/fake"]}',
    `{"windows":["${button}","${button}"]}`,
  ])
    expect(() => readPreviewPublication(config.origin, invalid)).toThrow();
});

test("a relay with a smaller catalogue exposes just its downstream targets", async () => {
  const base = slot("older");
  const privateGateway = await harness([
    {
      ...base.worker,
      targets: [button],
      availableTargets: async () => [button],
    },
  ]);
  const relay = createRelayWorker(config, {
    platform: "android",
    transport: "loopback",
    port: privateGateway.port,
    credential: config.proxyToken,
  });
  const publicGateway = await harness([relay], {
    publication: new Map([["android", new Set([button, signIn])]]),
  });
  expect(await (await publicGateway.call("/status")).json()).toEqual({
    version: 1,
    platforms: { android: [button] },
  });
  expect((await publicGateway.create(signIn)).status).toBe(503);
  await (await publicGateway.create()).json();
});

test("keeps two native leases, input and frames isolated; busy never steals a slot", async () => {
  const a = slot("A");
  const b = slot("B");
  const { call, create } = await harness([
    slot("offline", false).worker,
    a.worker,
    b.worker,
  ]);
  const [first, second] = await Promise.all([
    create().then(opened),
    create(signIn).then(opened),
  ]);
  expect(first.id).not.toBe(second.id);
  expect(first.accessToken).not.toBe(second.accessToken);
  expect((await create()).status).toBe(409);
  expect((await call(`/sessions/${first.id}/stream`)).status).toBe(404);
  expect(
    (
      await call(`/sessions/${first.id}`, {
        method: "DELETE",
        headers: auth(second),
      })
    ).status,
  ).toBe(404);
  const firstStream = await call(`/sessions/${first.id}/stream`, {
    headers: auth(first),
  });
  const secondStream = await call(`/sessions/${second.id}/stream`, {
    headers: auth(second),
  });
  expect(firstStream.status).toBe(200);
  expect(firstStream.headers.get("x-accel-buffering")).toBe("no");
  expect(secondStream.status).toBe(200);
  const firstReader = firstStream.body!.getReader();
  const secondReader = secondStream.body!.getReader();
  const frameA = await readFirstFrame(firstReader);
  const frameB = await readFirstFrame(secondReader);
  expect(frameA.endsWith(button)).toBe(true);
  expect(frameB.endsWith(signIn)).toBe(true);
  expect(frameA[0]).not.toBe(frameB[0]);
  const left = frameA[0] === "A" ? a : b;
  const right = frameA[0] === "A" ? b : a;
  const input = { type: "pointer", phase: "down", x: 0.5, y: 0.5 };
  const send = (id: string, creds: Session, value: object) =>
    call(`/sessions/${id}/input`, {
      method: "POST",
      headers: { ...auth(creds), "content-type": "application/json" },
      body: JSON.stringify(value),
    });
  expect((await send(first.id, second, input)).status).toBe(404);
  expect(
    (await send(first.id, first, { type: "key", key: "Home" })).status,
  ).toBe(400);
  expect(
    (await send(first.id, first, { type: "text", text: "not sent" })).status,
  ).toBe(400);

  expect((await send(first.id, first, input)).status).toBe(204);
  expect(left.inputs).toEqual([input]);
  expect(right.inputs).toEqual([]);
  expect(
    (await call(`/sessions/${first.id}/stream`, { headers: auth(first) }))
      .status,
  ).toBe(404);
  await firstReader.cancel();
  await vi.waitFor(() => expect(left.cleaned).toHaveBeenCalledOnce());
  expect(right.cleaned).not.toHaveBeenCalled();
  const reused = await opened(await create());
  expect(reused.id).not.toBe(first.id);
  expect(left.inputs).toEqual([]);
  expect((await send(first.id, first, input)).status).toBe(404);
  expect(
    (
      await call(`/sessions/${second.id}`, {
        method: "DELETE",
        headers: auth(second),
      })
    ).status,
  ).toBe(204);
  expect(right.cleaned).toHaveBeenCalledOnce();
  expect((await secondReader.read()).done).toBe(true);
});

test("reclaims an unclaimed lease after its attachment window", async () => {
  const a = slot("A");
  const { call, create } = await harness([a.worker], { claimMs: 250 });
  const lease = await opened(await create());
  await vi.waitFor(() => expect(a.cleaned).toHaveBeenCalledOnce(), 3000);
  expect(
    (await call(`/sessions/${lease.id}/stream`, { headers: auth(lease) }))
      .status,
  ).toBe(404);
  await opened(await create());
});

test("ends an attached stream and reclaims the runtime at lease expiry", async () => {
  const a = slot("A");
  const { call, create } = await harness([a.worker], { leaseMs: 1000 });
  const lease = await opened(await create());
  const video = await call(`/sessions/${lease.id}/stream`, {
    headers: auth(lease),
  });
  const reader = video.body!.getReader();
  expect(await readFirstFrame(reader)).toBe(`A:${button}`);
  expect((await reader.read()).done).toBe(true);
  await vi.waitFor(() => expect(a.cleaned).toHaveBeenCalledOnce());
  expect(
    (
      await call(`/sessions/${lease.id}`, {
        method: "DELETE",
        headers: auth(lease),
      })
    ).status,
  ).toBe(404);
});

test("cancels a disconnected startup before giving a slot to another visitor", async () => {
  const a = slot("A");
  const opening = a.worker.open;
  let started!: () => void;
  let stopped!: () => void;
  const starting = new Promise<void>((resolve) => {
    started = resolve;
  });
  const stopping = new Promise<void>((resolve) => {
    stopped = resolve;
  });
  a.worker.open = (target, signal) => {
    a.worker.open = opening;
    return new Promise((_, reject) => {
      signal.addEventListener(
        "abort",
        () => {
          reject(signal.reason);
          stopped();
        },
        { once: true },
      );
      started();
    });
  };
  const { create } = await harness([a.worker]);
  const abort = new AbortController();
  const session = create(button, { signal: abort.signal });
  const rejected = expect(session).rejects.toMatchObject({
    name: "AbortError",
  });
  await starting;
  abort.abort();
  await rejected;
  await stopping;
  await vi.waitFor(async () => {
    expect((await create()).status).toBe(201);
  });
});

test("native app settings fail closed on the wrong OS and never carry ingress credentials", () => {
  expect(() =>
    nativeAppWorkers({ SELFUI_WINDOWS_PREVIEW_APP: "preview.exe" }, "linux"),
  ).toThrow(/Windows host/);
  expect(() =>
    nativeAppWorkers({ SELFUI_MACOS_PREVIEW_APP: "preview" }, "linux"),
  ).toThrow(/Mac host/);
  expect(() =>
    nativeAppWorkers(
      { SELFUI_IOS_PREVIEW_SIMULATORS: "physical-device" },
      "darwin",
    ),
  ).toThrow(/simulator UUIDs/);
  expect(
    fixtureEnvironment({
      PATH: "/bin",
      DOTNET_ROOT: "runtime",
      SELFUI_PREVIEW_PROXY_TOKEN: "test",
      SELFUI_PREVIEW_PROXY_TOKEN_FILE: "/run/selfui-preview/proxy-token",
      SIMCTL_CHILD_IGNORED: "test",
    }),
  ).toEqual({ PATH: "/bin", DOTNET_ROOT: "runtime" });
});

test("only permits bounded configured private relay slots and rejects loop or duplicate mappings", () => {
  const entry = {
    platform: "macos",
    port: 19100,
    credentialEnv: "SELFUI_PREVIEW_RELAY_MAC",
    slots: 2,
  };
  function configured(records: object[]) {
    return readPreviewRelays(config, {
      SELFUI_PREVIEW_RELAYS: JSON.stringify(records),
      SELFUI_PREVIEW_RELAY_MAC: "ef".repeat(32),
    });
  }
  expect(configured([entry])).toMatchObject([
    { transport: "loopback" },
    { transport: "loopback" },
  ]);
  expect(configured([{ ...entry, transport: "docker-host" }])).toMatchObject([
    { transport: "docker-host" },
    { transport: "docker-host" },
  ]);
  for (const records of [
    [{ ...entry, port: config.gatewayPort }],
    [{ ...entry, platform: "web" }],
    [{ ...entry, slots: 17 }],
    [{ ...entry, credentialEnv: "SELFUI_PREVIEW_PROXY_TOKEN" }],
    [{ ...entry, transport: "arbitrary.example.test" }],
    [{ ...entry, transport: null }],
    [entry, entry],
  ])
    expect(() => configured(records)).toThrow();
});

test("accepts file-backed container credentials and probes the authenticated gateway without workers", async () => {
  const { port } = await harness([]);
  const tmp = await mkdtemp(join(tmpdir(), "selfui-preview-token-"));
  const tokenFile = join(tmp, "token");
  const env = {
    SELFUI_PREVIEW_ORIGIN: config.origin.origin,
    SELFUI_PREVIEW_GATEWAY_PORT: String(port),
    SELFUI_PREVIEW_PROXY_TOKEN_FILE: tokenFile,
  };
  const check = () =>
    promisify(execFile)(
      process.execPath,
      [
        "--experimental-strip-types",
        fileURLToPath(new URL("./healthcheck.ts", import.meta.url)),
      ],
      {
        env: { ...process.env, SELFUI_PREVIEW_PROXY_TOKEN: undefined, ...env },
      },
    );
  try {
    expect(() => readPreviewConfig(env)).toThrow(/Cannot read/);
    await writeFile(tokenFile, `${config.proxyToken}\r\n`);
    expect(readPreviewConfig(env).proxyToken).toBe(config.proxyToken);
    expect(() =>
      readPreviewConfig({
        ...env,
        SELFUI_PREVIEW_PROXY_TOKEN: config.proxyToken,
      }),
    ).toThrow(/not both/);
    expect(
      readPreviewRelays(config, {
        SELFUI_PREVIEW_RELAYS: JSON.stringify([
          {
            platform: "macos",
            port: 15193,
            credentialEnv: "SELFUI_PREVIEW_RELAY_APPLE",
          },
        ]),
        SELFUI_PREVIEW_RELAY_APPLE_FILE: tokenFile,
      }),
    ).toMatchObject([{ credential: config.proxyToken }]);
    await check();
    await writeFile(tokenFile, "cd".repeat(32));
    await expect(check()).rejects.toThrow(/Preview gateway is not ready/);
    await writeFile(tokenFile, `${config.proxyToken}\n\n`);
    expect(() => readPreviewConfig(env)).toThrow(/32 random bytes/);
  } finally {
    await rm(tokenFile, { force: true });
    await rmdir(tmp);
  }
});

test("relays only its assigned native platform and forwards stream, ordered input and release over a private gateway", async () => {
  const win = slot("Windows");
  win.worker.platform = "windows";
  const workerConfig = { ...config, proxyToken: "ef".repeat(32) };
  const privateGateway = await harness([win.worker], undefined, workerConfig);
  const correct = {
    platform: "windows",
    transport: "loopback",
    port: privateGateway.port,
    credential: workerConfig.proxyToken,
  } as const;
  const outside = await harness([
    createRelayWorker(config, correct),
    createRelayWorker(config, { ...correct, platform: "macos" }),
    createRelayWorker(config, { ...correct, credential: config.proxyToken }),
  ]);
  expect(await (await outside.call("/status")).json()).toEqual({
    version: 1,
    platforms: { windows: [button, signIn] },
  });
  expect(
    (
      await privateGateway.call("/status", {
        headers: { [proxyTokenHeader]: config.proxyToken },
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await outside.create(button, {
        body: JSON.stringify({ platform: "macos", target: button }),
      })
    ).status,
  ).toBe(503);
  const session = await opened(
    await outside.create(signIn, {
      body: JSON.stringify({ platform: "windows", target: signIn }),
    }),
  );
  expect((await outside.call(`/sessions/${session.id}/stream`)).status).toBe(
    404,
  );
  const reader = (
    await outside.call(`/sessions/${session.id}/stream`, {
      headers: auth(session),
    })
  ).body!.getReader();
  expect(await readFirstFrame(reader)).toBe(`Windows:${signIn}`);
  const steps = [
    { type: "text", text: "demo" },
    { type: "key", key: "Enter" },
  ];
  for (const step of steps) {
    expect(
      (
        await outside.call(`/sessions/${session.id}/input`, {
          method: "POST",
          headers: { ...auth(session), "content-type": "application/json" },
          body: JSON.stringify(step),
        })
      ).status,
    ).toBe(204);
  }
  await vi.waitFor(() => expect(win.inputs).toEqual(steps));
  await reader.cancel();
  await vi.waitFor(() => expect(win.cleaned).toHaveBeenCalledOnce());
  expect(
    (
      await outside.call(`/sessions/${session.id}/stream`, {
        headers: auth(session),
      })
    ).status,
  ).toBe(404);
});

test("relay disconnect and authenticated deletion wait for the same downstream cleanup", async () => {
  let notifyCleanup!: () => void;
  let finishCleanup!: () => void;
  const started = new Promise<void>((resolve) => {
    notifyCleanup = resolve;
  });
  const allowCleanup = new Promise<void>((resolve) => {
    finishCleanup = resolve;
  });
  const actual = slot("private");
  const internal = await harness([
    {
      ...actual.worker,
      async open(target, signal) {
        const channel = await actual.worker.open(target, signal);
        return {
          ...channel,
          async close() {
            notifyCleanup();
            await allowCleanup;
            await channel.close();
          },
        };
      },
    },
  ]);
  const relay = () =>
    createRelayWorker(config, {
      platform: "android",
      transport: "loopback",
      port: internal.port,
      credential: config.proxyToken,
    });
  const ingress = await harness([relay(), relay()]);
  try {
    const session = await ingress.create().then(opened);
    const reader = (
      await ingress.call(`/sessions/${session.id}/stream`, {
        headers: auth(session),
      })
    ).body!.getReader();
    expect(await readFirstFrame(reader)).toBe(`private:${button}`);
    await reader.cancel();
    await started;
    const ended = vi.fn();
    const deletion = ingress
      .call(`/sessions/${session.id}`, {
        method: "DELETE",
        headers: auth(session),
      })
      .then(ended);
    expect((await ingress.create()).status).toBe(409);
    expect(ended).not.toHaveBeenCalled();
    expect(actual.cleaned).not.toHaveBeenCalled();
    finishCleanup();
    await deletion;
    expect(ended).toHaveBeenCalledWith(
      expect.objectContaining({ status: 204 }),
    );
    expect(actual.cleaned).toHaveBeenCalledOnce();
    await ingress.create().then(opened);
  } finally {
    finishCleanup();
  }
});
