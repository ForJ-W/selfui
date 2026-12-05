import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import {
  createServer,
  request,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import { nativePreviewPath } from "../src/docs/native-preview-protocol.ts";
import { proxyTokenHeader, readPreviewConfig } from "./config.ts";

// Local staging only: a static production build and a separate gateway behind
// the same origin. There is no Vite middleware or developer URL in the assets.
const config = readPreviewConfig();
if (
  config.origin.protocol !== "http:" ||
  config.origin.hostname !== "127.0.0.1" ||
  !config.origin.port
)
  throw new Error("The local staging origin must be http://127.0.0.1:PORT");
const dist = new URL("../dist/", import.meta.url);
if (!(await stat(new URL("index.html", dist)).catch(() => null))?.isFile())
  throw new Error("Run npm run build before starting the local staging site");

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

function proxy(req: IncomingMessage, res: ServerResponse) {
  // Only pass end-to-end headers required by the API. The shared proxy proof
  // is injected here, never accepted from the browser or echoed to it.
  const headers: Record<string, string> = {
    host: config.origin.host,
    [proxyTokenHeader]: config.proxyToken,
  };
  for (const name of [
    "origin",
    "sec-fetch-site",
    "authorization",
    "content-type",
    "content-length",
  ]) {
    const value = req.headers[name];
    if (typeof value === "string") headers[name] = value;
  }
  const upstream = request(
    {
      hostname: "127.0.0.1",
      port: config.gatewayPort,
      path: req.url,
      method: req.method,
      headers,
    },
    (response) => {
      const {
        connection: _connection,
        "transfer-encoding": _encoding,
        "keep-alive": _keepAlive,
        ...headers
      } = response.headers;
      response.on("error", () => res.destroy());
      res.writeHead(response.statusCode ?? 502, headers);
      res.flushHeaders();
      response.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(502, {
      "content-type": "application/json",
      "cache-control": "no-store",
    });
    res.end('{"error":"Native preview gateway unavailable"}');
  });
  res.once("close", () => upstream.destroy());
  req.on("error", () => upstream.destroy());
  req.pipe(upstream);
}

async function site(req: IncomingMessage, res: ServerResponse) {
  if (req.headers.host !== config.origin.host) return res.writeHead(403).end();
  if (req.url?.startsWith(`${nativePreviewPath}/`)) return proxy(req, res);
  if (req.method !== "GET" && req.method !== "HEAD")
    return res.writeHead(405).end();
  const path = req.url?.split("?")[0];
  if (
    !path ||
    !/^\/(?:[a-zA-Z0-9._/-]+)?$/.test(path) ||
    path.includes("//") ||
    path.split("/").some((part) => part.startsWith("."))
  )
    return res.writeHead(404).end();
  const url = new URL(path === "/" ? "index.html" : path.slice(1), dist);
  const file = fileURLToPath(url);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return res.writeHead(404).end();
  res.writeHead(200, {
    "content-type": types[extname(file)] ?? "application/octet-stream",
    "content-length": info.size,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(file)
    .on("error", () => res.destroy())
    .pipe(res);
}

const server = createServer(
  { maxHeaderSize: 8192, headersTimeout: 10_000, requestTimeout: 15_000 },
  (req, res) =>
    void site(req, res).catch(() => {
      if (res.headersSent) res.destroy();
      else res.writeHead(500).end();
    }),
);
server.listen(Number(config.origin.port), "127.0.0.1", () => {
  console.log(`SelfUI staging site at ${config.origin.origin}`);
});
