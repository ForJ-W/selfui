import { createAndroidWorker, readAndroidSlots } from "./android-worker.ts";
import { readPreviewConfig, readPreviewPublication } from "./config.ts";
import { createPreviewGateway } from "./gateway.ts";
import { nativeAppWorkers } from "./platform-workers.ts";
import { createRelayWorker, readPreviewRelays } from "./relay-worker.ts";

const config = readPreviewConfig();
const adb = process.env.SELFUI_ANDROID_PREVIEW_ADB || "adb";
const workers = [
  ...readAndroidSlots(process.env.SELFUI_ANDROID_PREVIEW_WORKERS).map((slot) =>
    createAndroidWorker(slot, adb),
  ),
  ...nativeAppWorkers(),
  ...readPreviewRelays(config).map((relay) => createRelayWorker(config, relay)),
];
const { server, releaseAll } = createPreviewGateway(config, workers, {
  publication: readPreviewPublication(config.origin),
});
server.listen(config.gatewayPort, "127.0.0.1", () => {
  console.log(
    `SelfUI preview gateway on loopback:${config.gatewayPort} (${workers.length} native slots)`,
  );
});
function stop() {
  server.close();
  void releaseAll();
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
