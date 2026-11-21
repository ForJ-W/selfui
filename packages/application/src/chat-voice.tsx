import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button, Textarea, cn } from "@selfui/core";
import {
  ArrowUp,
  AudioLines,
  Check,
  CircleAlert,
  Headphones,
  LoaderCircle,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  ShieldAlert,
  TimerOff,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

export type ChatVoicePhase =
  | "idle"
  | "starting"
  | "active"
  | "reconnecting"
  | "stopping"
  | "error"
  | "unavailable";

export type ChatVoiceUnavailableCode =
  | "permission-denied"
  | "limit-reached"
  | "remote-project"
  | "unsupported"
  | "unknown";

export type ChatVoiceAvailability = {
  available: boolean;
  code?: ChatVoiceUnavailableCode;
  message?: string;
  resetAt?: string | number;
};

export type ChatVoiceErrorCode =
  | "connection"
  | "transport"
  | "permission-denied"
  | "limit-reached"
  | "unknown";

export type ChatVoiceError = {
  code?: ChatVoiceErrorCode;
  message: string;
  resetAt?: string | number;
};

export type ChatVoiceTranscriptItem = {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  final?: boolean;
  createdAt?: number;
};

export type ChatVoiceTranscriptUpdate = Omit<
  ChatVoiceTranscriptItem,
  "createdAt"
> & {
  createdAt?: number;
};

export type ChatVoiceEventHandlers = {
  connected: () => void;
  reconnecting: (message?: string) => void;
  transcript: (item: ChatVoiceTranscriptUpdate) => void;
  error: (error: ChatVoiceError | string) => void;
  ended: () => void;
};

/**
 * Host adapter for the actual audio transport. SelfUI owns the page state and
 * interactions; the host owns devices, WebRTC, authentication and transcription.
 */
export type ChatVoiceTransport = {
  start: (events: ChatVoiceEventHandlers) => void | Promise<void>;
  stop?: () => void | Promise<void>;
  cancel?: () => void | Promise<void>;
  retry?: (events: ChatVoiceEventHandlers) => void | Promise<void>;
  reconnect?: (events: ChatVoiceEventHandlers) => void | Promise<void>;
  setMicrophoneMuted?: (muted: boolean) => void | Promise<void>;
  setSpeakersMuted?: (muted: boolean) => void | Promise<void>;
  sendText?: (text: string) => void | Promise<void>;
  requestPermission?: () => void | Promise<void>;
  dispose?: () => void;
};

type MaybePromise = void | Promise<void>;

const activePhases = new Set<ChatVoicePhase>([
  "starting",
  "active",
  "reconnecting",
  "stopping",
]);

function errorFrom(cause: unknown): ChatVoiceError {
  if (cause instanceof Error)
    return { code: "transport", message: cause.message || "语音传输失败。" };
  if (typeof cause === "string" && cause.trim())
    return { code: "transport", message: cause };
  return { code: "unknown", message: "语音聊天发生未知错误。" };
}

function errorFromEvent(value: ChatVoiceError | string): ChatVoiceError {
  return typeof value === "string" ? { message: value } : value;
}

/** Shared duration formatter for voice session controls and transcript labels. */
export function formatChatVoiceDuration(durationMs: number) {
  const total = Math.max(0, Math.floor(durationMs / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Shared Codex-style voice glyph used by every voice-start entry. */
export function ChatVoiceStartIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("sf-chat-voice-start-icon", className)}
      data-selfui-chat-voice-icon=""
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8.2227 3.3333V16.6663M4 7.8333V12.1663M12.4443 5.5002V13.8333M16.667 8.3333V11.6663"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
/**
 * Owns the complete voice page state machine. The host adapter supplies
 * connection and transcription facts but does not need to recreate controls,
 * busy guards, retry handling, elapsed time or transcript merging.
 */
export function useChatVoiceSession({
  transport,
  availability = { available: true },
  initialPhase = "idle",
  initialTranscript = [],
  initialElapsedMs = 0,
  autoStopOnUnmount = true,
}: {
  transport: ChatVoiceTransport | null;
  availability?: ChatVoiceAvailability;
  initialPhase?: ChatVoicePhase;
  initialTranscript?: readonly ChatVoiceTranscriptItem[];
  initialElapsedMs?: number;
  autoStopOnUnmount?: boolean;
}) {
  const [phase, setPhase] = useState<ChatVoicePhase>(() =>
    availability.available ? initialPhase : "unavailable",
  );
  const [transcript, setTranscript] = useState<ChatVoiceTranscriptItem[]>(
    () => [...initialTranscript],
  );
  const [microphoneMuted, setMicrophoneMuted] = useState(false);
  const [speakersMuted, setSpeakersMuted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(initialElapsedMs);
  const [error, setError] = useState<ChatVoiceError>();
  const [busy, setBusy] = useState(false);
  const phaseRef = useRef(phase);
  const operation = useRef(0);
  const connectedAt = useRef<number | null>(
    activePhases.has(initialPhase) ? Date.now() - initialElapsedMs : null,
  );
  const remotePhase = useRef<ChatVoicePhase | null>(null);
  const sequence = useRef(initialTranscript.length);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (!availability.available) {
      if (phaseRef.current === "idle" || phaseRef.current === "unavailable")
        setPhase("unavailable");
    } else if (phaseRef.current === "unavailable") {
      setPhase("idle");
    }
  }, [availability.available]);

  useEffect(() => {
    if (
      phase !== "active" &&
      phase !== "reconnecting" &&
      phase !== "starting"
    )
      return;
    const update = () =>
      setElapsedMs(
        connectedAt.current === null
          ? 0
          : Math.max(0, Date.now() - connectedAt.current),
      );
    update();
    const timer = globalThis.setInterval(update, 1000);
    return () => globalThis.clearInterval(timer);
  }, [phase]);

  useEffect(
    () => () => {
      if (autoStopOnUnmount && activePhases.has(phaseRef.current))
        void transport?.stop?.();
      transport?.dispose?.();
    },
    [autoStopOnUnmount, transport],
  );

  const upsertTranscript = (item: ChatVoiceTranscriptUpdate) => {
    setTranscript((current) => {
      const index = current.findIndex((message) => message.id === item.id);
      if (index < 0)
        return [
          ...current,
          {
            ...item,
            createdAt: item.createdAt ?? Date.now(),
          },
        ];
      const next = [...current];
      next[index] = { ...next[index], ...item };
      return next;
    });
  };

  const markConnected = (ticket: number) => {
    if (ticket !== operation.current) return;
    remotePhase.current = "active";
    connectedAt.current ??= Date.now();
    setPhase("active");
  };

  const makeHandlers = (ticket: number): ChatVoiceEventHandlers => ({
    connected: () => markConnected(ticket),
    reconnecting: (message) => {
      if (ticket !== operation.current) return;
      remotePhase.current = "reconnecting";
      setPhase("reconnecting");
      if (message) setError({ code: "connection", message });
    },
    transcript: (item) => {
      if (ticket === operation.current) upsertTranscript(item);
    },
    error: (cause) => {
      if (ticket !== operation.current) return;
      remotePhase.current = "error";
      setError(errorFromEvent(cause));
      setPhase("error");
    },
    ended: () => {
      if (ticket !== operation.current) return;
      remotePhase.current = "idle";
      setPhase("idle");
      connectedAt.current = null;
    },
  });

  const runStart = async (
    task: (events: ChatVoiceEventHandlers) => MaybePromise,
    {
      resetTranscript = false,
      preserveElapsed = false,
    }: { resetTranscript?: boolean; preserveElapsed?: boolean } = {},
  ) => {
    if (busy || !transport) return false;
    if (!availability.available) {
      setPhase("unavailable");
      return false;
    }
    const ticket = ++operation.current;
    remotePhase.current = "starting";
    setBusy(true);
    setError(undefined);
    setPhase("starting");
    if (!preserveElapsed) {
      connectedAt.current = null;
      setElapsedMs(0);
    }
    if (resetTranscript) setTranscript([]);
    try {
      await task(makeHandlers(ticket));
      if (ticket !== operation.current) return false;
      if (
        remotePhase.current === "starting" ||
        remotePhase.current === null
      )
        markConnected(ticket);
      return true;
    } catch (cause) {
      if (ticket === operation.current) {
        remotePhase.current = "error";
        setError(errorFrom(cause));
        setPhase("error");
      }
      return false;
    } finally {
      if (ticket === operation.current) setBusy(false);
    }
  };

  const start = (options?: { resetTranscript?: boolean }) =>
    runStart((events) => transport!.start(events), options);

  const finish = async (task: () => MaybePromise, allowDuringBusy = false) => {
    if (busy && !allowDuringBusy) return false;
    const ticket = ++operation.current;
    setBusy(true);
    setError(undefined);
    setPhase("stopping");
    try {
      await task();
      if (ticket === operation.current) {
        remotePhase.current = "idle";
        setPhase("idle");
        connectedAt.current = null;
      }
      return true;
    } catch (cause) {
      if (ticket === operation.current) {
        remotePhase.current = "error";
        setError(errorFrom(cause));
        setPhase("error");
      }
      return false;
    } finally {
      if (ticket === operation.current) setBusy(false);
    }
  };

  const stop = () =>
    transport?.stop
      ? finish(() => transport.stop!())
      : finish(() => undefined);

  const cancel = () =>
    transport?.cancel || transport?.stop
      ? finish(() => (transport.cancel ?? transport.stop)!(), true)
      : finish(() => undefined, true);

  const retry = () => {
    if (!transport) return Promise.resolve(false);
    return runStart(
      (events) =>
        transport.retry ? transport.retry(events) : transport.start(events),
      { resetTranscript: true },
    );
  };

  const reconnect = () => {
    if (!transport?.reconnect) return start();
    return runStart((events) => transport.reconnect!(events), {
      preserveElapsed: true,
    });
  };

  const setMicrophone = async (muted: boolean) => {
    if (!transport?.setMicrophoneMuted || busy) return false;
    const previous = microphoneMuted;
    setMicrophoneMuted(muted);
    try {
      await transport.setMicrophoneMuted(muted);
      return true;
    } catch (cause) {
      setMicrophoneMuted(previous);
      setError(errorFrom(cause));
      return false;
    }
  };

  const setSpeakers = async (muted: boolean) => {
    if (!transport?.setSpeakersMuted || busy) return false;
    const previous = speakersMuted;
    setSpeakersMuted(muted);
    try {
      await transport.setSpeakersMuted(muted);
      return true;
    } catch (cause) {
      setSpeakersMuted(previous);
      setError(errorFrom(cause));
      return false;
    }
  };

  const sendText = async (text: string) => {
    const value = text.trim();
    if (!value || !transport?.sendText || phase === "error") return false;
    const item: ChatVoiceTranscriptItem = {
      id: `voice-local-${++sequence.current}`,
      role: "user",
      text: value,
      final: true,
      createdAt: Date.now(),
    };
    upsertTranscript(item);
    try {
      await transport.sendText(value);
      return true;
    } catch (cause) {
      setTranscript((current) =>
        current.filter((message) => message.id !== item.id),
      );
      setError(errorFrom(cause));
      return false;
    }
  };

  const dismiss = () => {
    const current = phaseRef.current;
    operation.current++;
    if (
      current === "starting" ||
      current === "active" ||
      current === "reconnecting"
    )
      void (transport?.cancel ?? transport?.stop)?.();
    connectedAt.current = null;
    remotePhase.current = "idle";
    setError(undefined);
    setBusy(false);
    setPhase(availability.available ? "idle" : "unavailable");
  };

  const requestPermission = async () => {
    if (!transport?.requestPermission || busy) return false;
    setBusy(true);
    setError(undefined);
    try {
      await transport.requestPermission();
      if (availability.code === "permission-denied") setPhase("idle");
      return true;
    } catch (cause) {
      setError(errorFrom(cause));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return {
    availability,
    phase,
    transcript,
    error,
    busy,
    microphoneMuted,
    speakersMuted,
    elapsedMs,
    active: phase === "active",
    starting: phase === "starting",
    reconnecting: phase === "reconnecting",
    stopping: phase === "stopping",
    unavailable: phase === "unavailable" || !availability.available,
    canSendText: Boolean(transport?.sendText) && phase !== "error",
    canToggleMicrophone: Boolean(transport?.setMicrophoneMuted),
    canToggleSpeakers: Boolean(transport?.setSpeakersMuted),
    start,
    cancel,
    stop,
    retry,
    reconnect,
    sendText,
    toggleMicrophone: () => setMicrophone(!microphoneMuted),
    toggleSpeakers: () => setSpeakers(!speakersMuted),
    requestPermission,
    dismiss,
  };
}

export type ChatVoiceSessionController = ReturnType<
  typeof useChatVoiceSession
>;

export function ChatVoiceWaveform({
  active = true,
  level,
  className,
}: {
  active?: boolean;
  level?: number;
  className?: string;
}) {
  const normalized =
    level === undefined ? undefined : Math.max(0.08, Math.min(1, level));
  return (
    <span
      className={cn("sf-chat-voice-waveform", className)}
      data-active={active ? "" : undefined}
      style={
        normalized === undefined
          ? undefined
          : ({ "--sf-chat-voice-level": normalized } as CSSProperties)
      }
      aria-hidden="true"
    >
      {Array.from({ length: 7 }, (_, index) => (
        <i key={index} />
      ))}
    </span>
  );
}

/** A compact start/cancel/end control for composer and header toolbars. */
export function ChatVoiceButton({
  phase,
  onStart,
  onCancel,
  onStop,
  onRetry,
  showLabel = true,
  disabled,
  unavailableMessage,
  className,
}: {
  phase: ChatVoicePhase;
  onStart?: () => void;
  onCancel?: () => void;
  onStop?: () => void;
  onRetry?: () => void;
  showLabel?: boolean;
  disabled?: boolean;
  unavailableMessage?: string;
  className?: string;
}) {
  const busy = phase === "stopping";
  const active = phase === "active" || phase === "reconnecting";
  const starting = phase === "starting";
  const unavailable = phase === "unavailable";
  const label = unavailable
    ? unavailableMessage ?? "语音聊天不可用"
    : starting
      ? "取消语音聊天"
      : active
        ? "结束语音聊天"
        : phase === "error"
          ? "重试语音聊天"
          : "开始语音聊天";
  return (
    <Button
      className={cn("sf-chat-voice-button", className)}
      size={showLabel ? "small" : "icon"}
      variant={active ? "primary" : "ghost"}
      aria-label={label}
      title={label}
      disabled={disabled || unavailable || busy}
      busy={busy}
      onClick={starting ? onCancel : active ? onStop : phase === "error" ? (onRetry ?? onStart) : onStart}
    >
      {active ? (
        <PhoneOff aria-hidden="true" />
      ) : starting ? (
        <X aria-hidden="true" />
      ) : (
        <ChatVoiceStartIcon aria-hidden="true" />
      )}
      {showLabel && (
        <span>
          {starting
            ? "取消"
            : active
              ? "结束"
              : phase === "error"
                ? "重试语音"
                : "语音"}
        </span>
      )}
      {active && <ChatVoiceWaveform />}
    </Button>
  );
}

/** Shared microphone, speaker and end controls for the active voice surface. */
export function ChatVoiceControls({
  phase,
  microphoneMuted,
  speakersMuted,
  elapsedMs = 0,
  onToggleMicrophone,
  onToggleSpeakers,
  onCancel,
  onStop,
  disabled,
  className,
}: {
  phase: ChatVoicePhase;
  microphoneMuted: boolean;
  speakersMuted: boolean;
  elapsedMs?: number;
  onToggleMicrophone?: () => void;
  onToggleSpeakers?: () => void;
  onCancel?: () => void;
  onStop?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  if (phase === "idle" || phase === "unavailable" || phase === "error")
    return null;
  const active = phase === "active" || phase === "reconnecting";
  return (
    <div
      className={cn("sf-chat-voice-controls", className)}
      role="group"
      aria-label="语音聊天控制"
    >
      {active && (
        <>
          <Button
            size="icon"
            variant={microphoneMuted ? "secondary" : "ghost"}
            aria-label={microphoneMuted ? "打开麦克风" : "关闭麦克风"}
            title={microphoneMuted ? "打开麦克风" : "关闭麦克风"}
            aria-pressed={!microphoneMuted}
            disabled={disabled}
            onClick={onToggleMicrophone}
          >
            {microphoneMuted ? (
              <MicOff aria-hidden="true" />
            ) : (
              <Mic aria-hidden="true" />
            )}
          </Button>
          <Button
            size="icon"
            variant={speakersMuted ? "secondary" : "ghost"}
            aria-label={speakersMuted ? "打开语音播放" : "静音语音播放"}
            title={speakersMuted ? "打开语音播放" : "静音语音播放"}
            aria-pressed={!speakersMuted}
            disabled={disabled}
            onClick={onToggleSpeakers}
          >
            {speakersMuted ? (
              <VolumeX aria-hidden="true" />
            ) : (
              <Volume2 aria-hidden="true" />
            )}
          </Button>
          <span className="sf-chat-voice-duration" aria-label="语音通话时长">
            {formatChatVoiceDuration(elapsedMs)}
          </span>
        </>
      )}
      {phase === "starting" ? (
        <Button
          size="small"
          variant="secondary"
          disabled={disabled}
          onClick={onCancel}
        >
          <X aria-hidden="true" />
          取消
        </Button>
      ) : (
        <Button
          className="sf-chat-voice-end"
          size="small"
          variant="primary"
          aria-label={
            phase === "stopping" ? "正在结束语音聊天" : "结束语音聊天"
          }
          disabled={disabled || phase === "stopping"}
          busy={phase === "stopping"}
          onClick={onStop}
        >
          {phase === "stopping" ? "正在结束…" : "结束"}
          {active && <ChatVoiceWaveform />}
        </Button>
      )}
    </div>
  );
}

const unavailableCopy: Record<
  ChatVoiceUnavailableCode,
  { title: string; description: string; icon: ReactNode }
> = {
  "permission-denied": {
    title: "无法使用麦克风",
    description: "请在系统或浏览器设置中允许麦克风权限，然后重试。",
    icon: <MicOff aria-hidden="true" />,
  },
  "limit-reached": {
    title: "语音额度已用完",
    description: "请稍后重试，或使用文本继续这个聊天。",
    icon: <TimerOff aria-hidden="true" />,
  },
  "remote-project": {
    title: "远程项目不支持语音",
    description: "请在本地项目中开始语音聊天，或改用文本输入。",
    icon: <ChatVoiceStartIcon aria-hidden="true" />,
  },
  unsupported: {
    title: "当前环境不支持语音",
    description: "宿主未提供可用的语音传输能力。",
    icon: <CircleAlert aria-hidden="true" />,
  },
  unknown: {
    title: "语音聊天不可用",
    description: "暂时无法开始语音聊天，请稍后重试。",
    icon: <CircleAlert aria-hidden="true" />,
  },
};

function transcriptRoleLabel(role: ChatVoiceTranscriptItem["role"]) {
  return role === "user" ? "你" : role === "assistant" ? "助手" : "系统";
}

/** Complete voice-chat page interaction, driven only by the shared voice hook. */
export function ChatVoiceSession({
  voice,
  title = "语音聊天",
  subtitle,
  emptyTitle = "开始说话吧",
  emptyDescription = "你的语音会实时转写到这里；需要时也可以改用文字。",
  onClose,
  className,
}: {
  voice: ChatVoiceSessionController;
  title?: string;
  subtitle?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  onClose?: () => void;
  className?: string;
}) {
  const [draft, setDraft] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);
  const code = voice.availability.code ?? "unknown";
  const unavailable = unavailableCopy[code] ?? unavailableCopy.unknown;
  const hasTranscript = voice.transcript.length > 0;

  useEffect(() => {
    if (!voice.transcript.length) return;
    const node = transcriptRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [voice.transcript]);

  const close = () => {
    voice.dismiss();
    onClose?.();
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (await voice.sendText(draft)) setDraft("");
  };

  return (
    <section
      className={cn("sf-chat-voice-session", className)}
      data-phase={voice.phase}
      aria-label={`${title}页面`}
    >
      <header className="sf-chat-voice-header">
        <span className="sf-chat-voice-identity" aria-hidden="true">
          <AudioLines />
          <i />
        </span>
        <div className="sf-chat-voice-heading">
          <span>VOICE</span>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="sf-chat-voice-head-meta">
          {(voice.active || voice.reconnecting) && (
            <span className="sf-chat-voice-live">
              <i />
              {voice.reconnecting ? "正在重连" : "通话中"} ·{" "}
              {formatChatVoiceDuration(voice.elapsedMs)}
            </span>
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="退出语音聊天"
            title="退出语音聊天"
            onClick={close}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      </header>

      {voice.phase === "unavailable" || voice.unavailable ? (
        <div className="sf-chat-voice-state" role="status">
          <span className="sf-chat-voice-state-icon">{unavailable.icon}</span>
          <h3>{unavailable.title}</h3>
          <p>
            {voice.availability.message ?? unavailable.description}
            {voice.availability.resetAt !== undefined &&
              ` 可在 ${voice.availability.resetAt} 后重试。`}
          </p>
          {voice.availability.code === "permission-denied" && (
            <Button
              variant="primary"
              busy={voice.busy}
              onClick={() => void voice.requestPermission()}
            >
              <ShieldAlert aria-hidden="true" />
              请求麦克风权限
            </Button>
          )}
          <Button variant="ghost" onClick={close}>
            返回文字聊天
          </Button>
        </div>
      ) : voice.phase === "error" ? (
        <div className="sf-chat-voice-state" role="alert">
          <span className="sf-chat-voice-state-icon error">
            <CircleAlert aria-hidden="true" />
          </span>
          <h3>语音聊天未能继续</h3>
          <p>{voice.error?.message ?? "连接已中断，请重试。"}</p>
          <div className="sf-chat-voice-state-actions">
            <Button
              variant="primary"
              disabled={voice.busy || voice.unavailable}
              onClick={() => void voice.retry()}
            >
              <RefreshCw aria-hidden="true" />
              重试
            </Button>
            <Button variant="ghost" onClick={close}>
              返回文字聊天
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={transcriptRef}
            className="sf-chat-voice-transcript"
            aria-live="polite"
            aria-label="语音转写"
          >
            {voice.reconnecting && (
              <div className="sf-chat-voice-reconnect" role="status">
                <LoaderCircle className="ui-spin" aria-hidden="true" />
                正在重新连接语音聊天…
              </div>
            )}
            {voice.error && voice.phase === "active" && (
              <div className="sf-chat-voice-inline-error" role="alert">
                <CircleAlert aria-hidden="true" />
                {voice.error.message}
              </div>
            )}
            {hasTranscript ? (
              <div className="sf-chat-voice-messages">
                {voice.transcript.map((message) => (
                  <article
                    key={message.id}
                    className="sf-chat-voice-message"
                    data-role={message.role}
                    data-final={message.final === false ? false : undefined}
                  >
                    <span className="sf-chat-voice-message-role">
                      {transcriptRoleLabel(message.role)}
                      {message.final === false && <i aria-label="正在转写" />}
                    </span>
                    <p>{message.text || "正在听取…"}</p>
                  </article>
                ))}
              </div>
            ) : voice.phase === "starting" ? (
              <div className="sf-chat-voice-connecting">
                <span className="sf-chat-voice-orb starting" aria-hidden="true">
                  <Mic />
                </span>
                <h3>正在连接语音聊天…</h3>
                <p>连接建立后，可直接说话。</p>
                <Button variant="ghost" onClick={() => void voice.cancel()}>
                  取消
                </Button>
              </div>
            ) : (
              <div className="sf-chat-voice-empty">
                <span className="sf-chat-voice-orb" aria-hidden="true">
                  <ChatVoiceWaveform active={!voice.microphoneMuted} />
                </span>
                <h3>{emptyTitle}</h3>
                <p>{emptyDescription}</p>
              </div>
            )}
          </div>

          <footer className="sf-chat-voice-footer">
            {voice.phase === "starting" ? (
              <ChatVoiceControls
                phase={voice.phase}
                microphoneMuted={voice.microphoneMuted}
                speakersMuted={voice.speakersMuted}
                onCancel={() => void voice.cancel()}
              />
            ) : (
              <ChatVoiceControls
                phase={voice.phase}
                microphoneMuted={voice.microphoneMuted}
                speakersMuted={voice.speakersMuted}
                elapsedMs={voice.elapsedMs}
                onToggleMicrophone={() => void voice.toggleMicrophone()}
                onToggleSpeakers={() => void voice.toggleSpeakers()}
                onStop={() => void voice.stop()}
              />
            )}
            <form className="sf-chat-voice-text" onSubmit={send}>
              <Textarea
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing &&
                    event.keyCode !== 229
                  ) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="在语音聊天中发送文字…"
                aria-label="在语音聊天中发送文字"
                disabled={!voice.canSendText || voice.stopping}
              />
              <Button
                type="submit"
                size="icon"
                variant="secondary"
                aria-label="发送语音聊天文字"
                disabled={!draft.trim() || !voice.canSendText}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
            </form>
            <p className="sf-chat-voice-hint">
              <Check aria-hidden="true" />
              语音内容仅作为当前会话的输入；传输与保存由宿主管理。
            </p>
          </footer>
        </>
      )}
    </section>
  );
}

export type ChatDictationPhase =
  | "idle"
  | "starting"
  | "listening"
  | "stopping"
  | "error";

export type ChatDictationEventHandlers = {
  listening: () => void;
  transcript: (text: string, options: { final: boolean }) => void;
  error: (message: string) => void;
  ended: () => void;
};

export type ChatDictationTransport = {
  start: (events: ChatDictationEventHandlers) => MaybePromise;
  stop?: () => MaybePromise;
  cancel?: () => MaybePromise;
};

/** Owns dictation state and transcript callbacks; audio capture belongs to the host. */
export function useChatDictation({
  transport,
  onTranscript,
  unavailable = false,
}: {
  transport: ChatDictationTransport | null;
  onTranscript?: (text: string, options: { final: boolean }) => void;
  unavailable?: boolean;
}) {
  const [phase, setPhase] = useState<ChatDictationPhase>("idle");
  const [error, setError] = useState<string>();
  const pending = useRef(false);
  const phaseRef = useRef<ChatDictationPhase>("idle");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(
    () => () => {
      if (
        phaseRef.current === "starting" ||
        phaseRef.current === "listening"
      )
        void transport?.stop?.();
    },
    [transport],
  );

  const start = async () => {
    if (!transport || pending.current || unavailable) return false;
    pending.current = true;
    setError(undefined);
    setPhase("starting");
    try {
      await transport.start({
        listening: () => setPhase("listening"),
        transcript: (text, options) => onTranscript?.(text, options),
        error: (message) => {
          setError(message);
          setPhase("error");
        },
        ended: () => setPhase("idle"),
      });
      if (phaseRef.current === "starting") setPhase("listening");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "听写启动失败。");
      setPhase("error");
      return false;
    } finally {
      pending.current = false;
    }
  };

  const stop = async () => {
    if (!transport || pending.current) return false;
    pending.current = true;
    setPhase("stopping");
    try {
      await (transport.stop ?? transport.cancel)?.();
      setPhase("idle");
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "听写结束失败。");
      setPhase("error");
      return false;
    } finally {
      pending.current = false;
    }
  };

  const toggle = () =>
    phase === "listening" || phase === "starting" ? stop() : start();

  return {
    phase,
    error,
    available: !unavailable && Boolean(transport),
    listening: phase === "listening",
    busy: phase === "starting" || phase === "stopping",
    start,
    stop,
    toggle,
  };
}

export function ChatComposerDictationButton({
  dictation,
  disabled,
  showLabel = false,
}: {
  dictation: ReturnType<typeof useChatDictation>;
  disabled?: boolean;
  showLabel?: boolean;
}) {
  const listening = dictation.listening;
  const label = !dictation.available
    ? "听写不可用"
    : listening
      ? "结束听写"
      : dictation.phase === "error"
        ? "重试听写"
        : "开始听写";
  return (
    <Button
      className="sf-chat-dictation-button"
      size={showLabel ? "small" : "icon"}
      variant={listening ? "primary" : "ghost"}
      aria-label={label}
      title={dictation.error ?? label}
      aria-pressed={listening}
      disabled={disabled || !dictation.available || dictation.busy}
      busy={dictation.busy}
      onClick={() => void dictation.toggle()}
    >
      {listening ? (
        <AudioLines className="sf-chat-dictation-active-icon" aria-hidden="true" />
      ) : (
        <Mic className="sf-chat-dictation-idle-icon" aria-hidden="true" />
      )}
      {showLabel && <span>{listening ? "停止听写" : "听写"}</span>}
      {listening && <i className="sf-chat-dictation-live" aria-hidden="true" />}
    </Button>
  );
}