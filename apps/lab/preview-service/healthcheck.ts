import { get, type IncomingMessage } from "node:http";
import { nativePreviewPath } from "../src/docs/native-preview-protocol.ts";
import { proxyTokenHeader, readPreviewConfig } from "./config.ts";

// Probe the protected loopback gateway itself, not worker readiness. An empty
// platform list is healthy and does not claim that any native worker is online.
const config = readPreviewConfig();
const response = await new Promise<IncomingMessage>((resolve, reject) => {
  get(
    {
      hostname: "127.0.0.1",
      port: config.gatewayPort,
      path: `${nativePreviewPath}/status`,
      signal: AbortSignal.timeout(5_000),
      headers: {
        host: config.origin.host,
        [proxyTokenHeader]: config.proxyToken,
      },
    },
    resolve,
  ).once("error", reject);
});
response.destroy();
if (
  response.statusCode !== 200 ||
  !response.headers["content-type"]?.startsWith("application/json")
)
  throw new Error("Preview gateway is not ready");
