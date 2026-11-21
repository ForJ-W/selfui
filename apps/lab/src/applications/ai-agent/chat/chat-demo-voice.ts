import type {
  ChatDictationEventHandlers,
  ChatDictationTransport,
  ChatVoiceEventHandlers,
  ChatVoiceTransport,
} from "@selfui/application";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Synthetic host adapter. It emits data events only; all voice UI state is public. */
export function createDemoVoiceTransport(): ChatVoiceTransport {
  let events: ChatVoiceEventHandlers | undefined;
  let timers: ReturnType<typeof setTimeout>[] = [];
  let sequence = 0;

  const clear = () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
  };
  const later = (delay: number, task: () => void) => {
    timers.push(setTimeout(task, delay));
  };
  const streamReply = (text: string) => {
    const id = `demo-voice-reply-${++sequence}`;
    later(170, () =>
      events?.transcript({ id, role: "assistant", text: text.slice(0, 12), final: false }),
    );
    later(820, () =>
      events?.transcript({ id, role: "assistant", text, final: true }),
    );
  };
  const connect = async (next: ChatVoiceEventHandlers) => {
    clear();
    events = next;
    later(230, () => next.connected());
    later(720, () =>
      next.transcript({
        id: "demo-voice-welcome",
        role: "assistant",
        text: "我已经连接好了。你可以直接说需求，我会在这里实时转写并继续这个聊天。",
        final: true,
      }),
    );
    later(1480, () =>
      next.transcript({
        id: "demo-voice-user",
        role: "user",
        text: "请帮我把语音聊天的控制区接进输入框。",
        final: true,
      }),
    );
    later(2050, () =>
      next.transcript({
        id: "demo-voice-answer",
        role: "assistant",
        text: "可以。公共层负责语音页状态、控件、计时和错误处理",
        final: false,
      }),
    );
    later(2780, () =>
      next.transcript({
        id: "demo-voice-answer",
        role: "assistant",
        text: "可以。公共层负责语音页状态、控件、计时和错误处理；Lab 只提供这段合成传输数据。",
        final: true,
      }),
    );
    await wait(360);
  };

  return {
    start: connect,
    retry: connect,
    reconnect: async (next) => {
      clear();
      events = next;
      next.reconnecting("正在恢复演示连接…");
      later(680, () => next.connected());
    },
    stop: async () => {
      clear();
      await wait(180);
    },
    cancel: async () => {
      clear();
      await wait(100);
    },
    setMicrophoneMuted: () => wait(80),
    setSpeakersMuted: () => wait(80),
    sendText: async (text) => {
      clear();
      events?.transcript({
        id: `demo-voice-typed-${++sequence}`,
        role: "user",
        text,
        final: true,
      });
      streamReply(`我收到了这段文字：“${text}”。这是一个本地合成回复。`);
      await wait(100);
    },
    requestPermission: () => wait(120),
    dispose: clear,
  };
}

/** Synthetic dictation adapter; text insertion remains in the public dictation hook. */
export function createDemoDictationTransport(): ChatDictationTransport {
  let events: ChatDictationEventHandlers | undefined;
  let timers: ReturnType<typeof setTimeout>[] = [];
  const clear = () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers = [];
  };
  const later = (delay: number, task: () => void) => {
    timers.push(setTimeout(task, delay));
  };
  return {
    start: async (next) => {
      clear();
      events = next;
      later(100, () => next.listening());
      later(620, () => next.transcript("请检查", { final: false }));
      later(1120, () => next.transcript("语音输入，", { final: true }));
      later(1720, () => next.transcript("并保留当前草稿。", { final: true }));
      await wait(180);
    },
    stop: async () => {
      clear();
      events?.ended();
      await wait(100);
    },
    cancel: async () => {
      clear();
      events?.ended();
      await wait(80);
    },
  };
}