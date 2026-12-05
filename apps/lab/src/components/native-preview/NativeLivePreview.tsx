import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import { Button, Input } from "@selfui/core";
import {
  nativePreviewVideo,
  nativePreviewAcceptsText,
  nativePreviewPath,
  parseNativePreviewInput,
  type NativePreviewFixture,
  type NativePreviewInput,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../../docs/preview-platforms";
import { readPreviewFrames } from "./frames";
import { nativePreviewPointer, nativePreviewViewport } from "./viewport";

type ConnectionState =
  { phase: "connecting" | "live" } | { phase: "ended"; message: string };
type PointerPhase = Extract<NativePreviewInput, { type: "pointer" }>["phase"];

const videoConfig: VideoDecoderConfig = {
  codec: nativePreviewVideo.codec,
  codedWidth: nativePreviewVideo.width,
  codedHeight: nativePreviewVideo.height,
  optimizeForLatency: true,
};

export default function NativeLivePreview({
  platform,
  target,
  fixture,
}: {
  platform: NativePreviewPlatform;
  target: NativePreviewTarget;
  fixture: NativePreviewFixture;
}) {
  const { label } = previewPlatforms[platform];
  const acceptsText = nativePreviewAcceptsText(fixture);
  const viewport = nativePreviewViewport(target, fixture);
  const { top: visibleTop, height: visibleHeight } = viewport;
  const id = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLInputElement>(null);
  const input = useRef<((value: unknown) => void) | null>(null);
  const activePointer = useRef<number | null>(null);
  const lastPosition = useRef({ x: 0, y: 0 });
  const lastMove = useRef(0);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<ConnectionState>({ phase: "connecting" });
  const live = state.phase === "live";

  useEffect(() => {
    const abort = new AbortController();
    let disposed = false;
    let session:
      { url: string; headers: { authorization: string } } | undefined;
    let decoder: VideoDecoder | undefined;
    let painted = false;
    const release = () => {
      input.current = null;
      activePointer.current = null;
      abort.abort();
      if (decoder && decoder.state !== "closed") decoder.close();
      if (session) {
        void fetch(session.url, {
          method: "DELETE",
          headers: session.headers,
          keepalive: true,
        }).catch(() => {});
        session = undefined;
      }
    };
    const fail = (message: string) => {
      if (!disposed && !abort.signal.aborted)
        setState({ phase: "ended", message });
      clearTimeout(firstFrameTimer);
      release();
    };
    const firstFrameTimer = window.setTimeout(
      () => fail("未收到原生画面，请重试。"),
      22_000,
    );
    const onPageHide = () => fail("预览会话已关闭。");
    window.addEventListener("pagehide", onPageHide);
    const context = canvas.current?.getContext("2d");
    context?.clearRect(0, 0, nativePreviewVideo.width, visibleHeight);
    setState({ phase: "connecting" });

    void (async () => {
      try {
        if (
          !context ||
          typeof VideoDecoder === "undefined" ||
          !(await VideoDecoder.isConfigSupported(videoConfig)).supported
        ) {
          fail("此浏览器不支持实时原生预览所需的 VP8 解码。");
          return;
        }
        abort.signal.throwIfAborted();
        const open = () =>
          fetch(`${nativePreviewPath}/sessions`, {
            method: "POST",
            signal: abort.signal,
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ platform, target }),
          });
        let opened = await open();
        if (opened.status === 409) {
          // A previous preview on this page may still be removing its forward
          // while the route or tab changes. Retrying once avoids that race.
          await opened.body?.cancel();
          await new Promise((resolve) => window.setTimeout(resolve, 250));
          abort.signal.throwIfAborted();
          opened = await open();
        }
        const result = await opened.json().catch(() => null);
        if (!opened.ok) {
          fail(
            typeof result?.error === "string"
              ? result.error
              : "原生会话无法启动。",
          );
          return;
        }
        if (
          typeof result?.id !== "string" ||
          !/^[a-f0-9]{36}$/.test(result.id) ||
          typeof result.accessToken !== "string" ||
          !/^[a-f0-9]{64}$/.test(result.accessToken)
        )
          throw new Error("Invalid preview lease");
        const sessionUrl = `${nativePreviewPath}/sessions/${result.id}`;
        const authorization = { authorization: `Bearer ${result.accessToken}` };
        session = { url: sessionUrl, headers: authorization };
        if (abort.signal.aborted) {
          release();
          return;
        }
        const response = await fetch(`${sessionUrl}/stream`, {
          headers: authorization,
          signal: abort.signal,
        });
        if (!response.ok || !response.body) throw new Error("No native stream");
        abort.signal.throwIfAborted();
        decoder = new VideoDecoder({
          output(frame) {
            try {
              if (abort.signal.aborted) return;
              context.drawImage(
                frame,
                0,
                visibleTop,
                nativePreviewVideo.width,
                visibleHeight,
                0,
                0,
                nativePreviewVideo.width,
                visibleHeight,
              );

              if (!painted) {
                painted = true;
                clearTimeout(firstFrameTimer);
                setState({ phase: "live" });
              }
            } finally {
              frame.close();
            }
          },
          error() {
            fail("原生视频无法解码，请重试。");
          },
        });
        decoder.configure(videoConfig);
        let commands: Promise<void> = Promise.resolve();
        let queued = 0;
        input.current = (candidate) => {
          const value = parseNativePreviewInput(candidate);
          if (!value || !painted || abort.signal.aborted) return;
          if (value.type === "pointer" && value.phase === "move" && queued >= 4)
            return;
          if (queued >= 24) {
            fail("原生输入连接超时，请重试。");
            return;
          }
          queued++;
          commands = commands
            .then(async () => {
              if (abort.signal.aborted) return;
              const sent = await fetch(`${sessionUrl}/input`, {
                method: "POST",
                signal: abort.signal,
                headers: {
                  ...authorization,
                  "content-type": "application/json",
                },
                body: JSON.stringify(value),
              });
              if (!sent.ok) fail("原生输入连接已中断，请重试。");
            })
            .catch(() => {
              if (!abort.signal.aborted) fail("原生输入连接已中断，请重试。");
            })
            .finally(() => {
              queued--;
            });
        };
        let keyReceived = false;
        for await (const frame of readPreviewFrames(response.body)) {
          if (abort.signal.aborted) break;
          if (frame.type === "key") keyReceived = true;
          if (!keyReceived) continue;
          if (decoder.decodeQueueSize > 30)
            throw new Error("Native video stalled");
          decoder.decode(new EncodedVideoChunk(frame));
        }
        fail(painted ? "原生预览会话已结束。" : "未返回实时原生画面，请重试。");
      } catch {
        if (!abort.signal.aborted) fail("无法连接原生预览，请重试。");
      }
    })();
    return () => {
      disposed = true;
      clearTimeout(firstFrameTimer);
      window.removeEventListener("pagehide", onPageHide);
      release();
    };
  }, [platform, target, retry, visibleTop, visibleHeight]);

  function pointer(
    event: PointerEvent<HTMLCanvasElement>,
    phase: PointerPhase,
  ) {
    if (!live || !event.isPrimary) return;
    if (phase === "down") {
      if (event.button !== 0 || activePointer.current !== null) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      activePointer.current = event.pointerId;
    } else if (activePointer.current !== event.pointerId) return;
    if (phase === "move") {
      if (event.timeStamp - lastMove.current < 14) return;
      lastMove.current = event.timeStamp;
    }
    const position = nativePreviewPointer(
      event,
      event.currentTarget.getBoundingClientRect(),
      viewport,
    );
    if (position) {
      lastPosition.current = position;
      input.current?.({ type: "pointer", phase, ...position });
    }
    if (phase === "up" || phase === "cancel") activePointer.current = null;
  }

  function sendText(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!live || !text.current?.value) return;
    input.current?.({ type: "text", text: text.current.value });
    text.current.value = "";
  }

  return (
    <section
      className="lab-native-preview"
      aria-label={`${label} 原生交互预览`}
      data-native-preview={fixture}
      data-native-layout={visibleTop > 0 && live ? "compact" : undefined}
    >
      <div className={live ? "sr-only" : "lab-native-preview-notice"}>
        <p role="status">
          {state.phase === "ended"
            ? state.message
            : live
              ? "原生预览已连接。"
              : "正在连接原生预览…"}
        </p>
        {state.phase === "ended" && (
          <Button size="small" onClick={() => setRetry((value) => value + 1)}>
            重新连接
          </Button>
        )}
      </div>
      <canvas
        className="lab-native-preview-canvas"
        ref={canvas}
        width={nativePreviewVideo.width}
        height={visibleHeight}
        tabIndex={live ? 0 : -1}
        hidden={!live}
        aria-label={`${label} SelfUI 原生界面`}
        aria-describedby={acceptsText ? `${id}-help` : undefined}
        onPointerDown={(event) => pointer(event, "down")}
        onPointerMove={(event) => pointer(event, "move")}
        onPointerUp={(event) => pointer(event, "up")}
        onPointerCancel={(event) => pointer(event, "cancel")}
        onLostPointerCapture={(event) => {
          if (activePointer.current !== event.pointerId) return;
          activePointer.current = null;
          input.current?.({
            type: "pointer",
            phase: "cancel",
            ...lastPosition.current,
          });
        }}
        onKeyDown={(event) => {
          if (
            !live ||
            !acceptsText ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.nativeEvent.isComposing
          )
            return;
          const candidate =
            event.key.length === 1
              ? { type: "text", text: event.key }
              : { type: "key", key: event.key };
          if (!parseNativePreviewInput(candidate)) return;
          event.preventDefault();
          input.current?.(candidate);
        }}
      />
      {live && acceptsText && (
        <form className="lab-native-preview-input" onSubmit={sendText}>
          <p id={`${id}-help`}>
            先点原生输入框，再用键盘或下方输入栏发送演示文本。请勿输入真实凭据。
          </p>
          <Input
            ref={text}
            aria-label={`发送到 ${label} 的演示文本`}
            placeholder="输入演示文本"
            maxLength={128}
            autoComplete="off"
          />
          <Button type="submit" size="small">
            发送文本
          </Button>
        </form>
      )}
    </section>
  );
}
