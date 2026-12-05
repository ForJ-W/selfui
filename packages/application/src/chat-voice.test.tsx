import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import {
  ChatComposerRunActions,
  ChatVoiceButton,
  ChatVoiceControls,
  ChatVoiceSession,
  formatChatVoiceDuration,
  useChatDictation,
  useChatVoiceSession,
  type ChatDictationEventHandlers,
  type ChatVoiceEventHandlers,
  type ChatVoiceTransport,
} from "./index";

function voiceTransport(overrides: Partial<ChatVoiceTransport> = {}) {
  return {
    start: vi.fn((events: ChatVoiceEventHandlers) => events.connected()),
    stop: vi.fn(),
    cancel: vi.fn(),
    retry: vi.fn((events: ChatVoiceEventHandlers) => events.connected()),
    setMicrophoneMuted: vi.fn(),
    setSpeakersMuted: vi.fn(),
    sendText: vi.fn(),
    ...overrides,
  } satisfies ChatVoiceTransport;
}

it("runs the voice state machine, merges streaming transcript updates and guards actions", async () => {
  let events: ChatVoiceEventHandlers | undefined;
  const transport = voiceTransport({
    start: vi.fn((next) => {
      events = next;
      next.connected();
    }),
  });
  const { result } = renderHook(() =>
    useChatVoiceSession({ transport, autoStopOnUnmount: false }),
  );

  await act(async () => {
    await result.current.start();
  });
  expect(result.current.phase).toBe("active");
  expect(result.current.busy).toBe(false);

  act(() => {
    events!.transcript({ id: "answer", role: "assistant", text: "正在", final: false });
    events!.transcript({ id: "answer", role: "assistant", text: "正在转写", final: true });
  });
  expect(result.current.transcript).toHaveLength(1);
  expect(result.current.transcript[0]).toMatchObject({
    id: "answer",
    text: "正在转写",
    final: true,
  });

  await act(async () => {
    await result.current.toggleMicrophone();
    await result.current.toggleSpeakers();
  });
  expect(transport.setMicrophoneMuted).toHaveBeenCalledWith(true);
  expect(transport.setSpeakersMuted).toHaveBeenCalledWith(true);
  expect(result.current.microphoneMuted).toBe(true);
  expect(result.current.speakersMuted).toBe(true);

  await act(async () => {
    await result.current.stop();
  });
  expect(transport.stop).toHaveBeenCalledOnce();
  expect(result.current.phase).toBe("idle");
});

it("cancels a pending start and retries a failed connection", async () => {
  let pendingResolve!: () => void;
  const start = vi.fn(
    () => new Promise<void>((resolve) => (pendingResolve = resolve)),
  );
  const retry = vi.fn((events: ChatVoiceEventHandlers) => events.connected());
  const transport = voiceTransport({ start, retry, cancel: vi.fn() });
  const { result } = renderHook(() =>
    useChatVoiceSession({ transport, autoStopOnUnmount: false }),
  );

  act(() => {
    void result.current.start();
  });
  expect(result.current.phase).toBe("starting");
  expect(result.current.busy).toBe(true);
  await act(async () => {
    await result.current.cancel();
    pendingResolve();
  });
  expect(result.current.phase).toBe("idle");
  expect(transport.cancel).toHaveBeenCalledOnce();

  start.mockRejectedValueOnce(new Error(" microphone unavailable "));
  await act(async () => {
    await result.current.start();
  });
  expect(result.current.phase).toBe("error");
  expect(result.current.error?.message).toContain("microphone unavailable");

  await act(async () => {
    await result.current.retry();
  });
  expect(result.current.phase).toBe("active");
  expect(result.current.error).toBeUndefined();
});

it("reconnects without clearing transcript or restarting the elapsed clock", async () => {
  const transport = voiceTransport({
    reconnect: vi.fn((events: ChatVoiceEventHandlers) => events.connected()),
  });
  const { result } = renderHook(() =>
    useChatVoiceSession({
      transport,
      initialPhase: "active",
      initialElapsedMs: 7_000,
      initialTranscript: [
        {
          id: "kept",
          role: "assistant",
          text: "重连后仍然保留",
          final: true,
        },
      ],
      autoStopOnUnmount: false,
    }),
  );

  await act(async () => {
    await result.current.reconnect();
  });
  expect(transport.reconnect).toHaveBeenCalledOnce();
  expect(result.current.phase).toBe("active");
  expect(result.current.transcript).toHaveLength(1);
  expect(result.current.elapsedMs).toBeGreaterThanOrEqual(7_000);
});
it("renders empty, transcript, text fallback and unavailable states with shared controls", async () => {
  const user = userEvent.setup();
  let events: ChatVoiceEventHandlers | undefined;
  const sendText = vi.fn();
  const transport = voiceTransport({
    start: vi.fn((next) => {
      events = next;
      next.connected();
    }),
    sendText,
  });
  function VoiceHarness() {
    const voice = useChatVoiceSession({ transport, autoStopOnUnmount: false });
    return (
      <>
        <button type="button" onClick={() => void voice.start()}>
          start voice
        </button>
        <ChatVoiceSession voice={voice} title="项目语音" onClose={() => {}} />
      </>
    );
  }
  const { rerender } = render(<VoiceHarness />);
  await user.click(screen.getByRole("button", { name: "start voice" }));
  expect(screen.getByRole("heading", { name: "开始说话吧" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "退出语音聊天" })).toBeVisible();

  act(() => {
    events!.transcript({
      id: "voice-one",
      role: "assistant",
      text: "这是一段语音转写。",
      final: true,
    });
  });
  expect(screen.getByText("这是一段语音转写。")).toBeVisible();
  const field = screen.getByRole("textbox", { name: "在语音聊天中发送文字" });
  await user.type(field, "改用文字");
  await user.click(screen.getByRole("button", { name: "发送语音聊天文字" }));
  expect(sendText).toHaveBeenCalledWith("改用文字");
  expect(screen.getByText("改用文字")).toBeVisible();

  const unavailable = voiceTransport();
  function UnavailableHarness() {
    const voice = useChatVoiceSession({
      transport: unavailable,
      availability: {
        available: false,
        code: "remote-project",
        message: "当前远程项目不提供语音。",
      },
      autoStopOnUnmount: false,
    });
    return <ChatVoiceSession voice={voice} title="远程语音" />;
  }
  rerender(<UnavailableHarness />);
  expect(screen.getByRole("heading", { name: "远程项目不支持语音" })).toBeVisible();
  expect(screen.getByText("当前远程项目不提供语音。")).toBeVisible();
});

it("uses explicit retry and end actions for the shared voice button", async () => {
  const user = userEvent.setup();
  const start = vi.fn();
  const retry = vi.fn();
  const stop = vi.fn();
  const { rerender } = render(
    <ChatVoiceButton phase="idle" onStart={start} />,
  );
  const voiceButton = screen.getByRole("button", { name: "开始语音聊天" });
  expect(voiceButton.querySelector(".sf-chat-voice-start-icon")).not.toBeNull();
  expect(voiceButton.querySelector("[data-selfui-chat-voice-icon]")).not.toBeNull();
  await user.click(voiceButton);
  expect(start).toHaveBeenCalledOnce();

  rerender(
    <ChatVoiceButton
      phase="error"
      onStart={start}
      onRetry={retry}
      onStop={stop}
    />,
  );
  await user.click(screen.getByRole("button", { name: "重试语音聊天" }));
  expect(retry).toHaveBeenCalledOnce();
  expect(start).toHaveBeenCalledOnce();

  rerender(<ChatVoiceButton phase="active" onStop={stop} />);
  await user.click(screen.getByRole("button", { name: "结束语音聊天" }));
  expect(stop).toHaveBeenCalledOnce();
});
it("uses one primary composer action for voice start, cancel, retry and send", async () => {
  const user = userEvent.setup();
  const start = vi.fn();
  const cancel = vi.fn();
  const stop = vi.fn();
  const retry = vi.fn();
  const voice = {
    phase: "idle" as const,
    onStart: start,
    onCancel: cancel,
    onStop: stop,
    onRetry: retry,
  };
  const { container, rerender } = render(
    <ChatComposerRunActions canSubmit={false} voice={voice} />,
  );
  const voiceButton = screen.getByRole("button", { name: "开始语音聊天" });
  expect(voiceButton.querySelector("[data-selfui-chat-voice-icon]")).not.toBeNull();
  expect(container.querySelectorAll(".sf-chat-composer-run-action")).toHaveLength(1);
  await user.click(voiceButton);
  expect(start).toHaveBeenCalledOnce();

  rerender(<ChatComposerRunActions canSubmit voice={voice} />);
  expect(screen.getByRole("button", { name: "发送消息" })).toBeVisible();
  expect(
    screen.queryByRole("button", { name: "开始语音聊天" }),
  ).not.toBeInTheDocument();
  expect(container.querySelectorAll(".sf-chat-composer-run-action")).toHaveLength(1);

  rerender(
    <ChatComposerRunActions
      canSubmit={false}
      onStop={() => {}}
      voice={{ ...voice, phase: "active" }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "结束语音聊天" }));
  expect(stop).toHaveBeenCalledOnce();

  rerender(
    <ChatComposerRunActions
      canSubmit={false}
      voice={{ ...voice, phase: "error" }}
    />,
  );
  await user.click(screen.getByRole("button", { name: "重试语音聊天" }));
  expect(retry).toHaveBeenCalledOnce();
});
it("reuses the primary slot for an empty-draft action until sending is available", async () => {
  const user = userEvent.setup();
  const startDictation = vi.fn();
  const emptyAction = {
    label: "开始听写",
    icon: <span data-testid="dictation-icon" aria-hidden="true" />,
    onClick: startDictation,
  };
  const { container, rerender } = render(
    <ChatComposerRunActions canSubmit={false} emptyAction={emptyAction} />,
  );
  const dictation = screen.getByRole("button", { name: "开始听写" });
  expect(dictation).toHaveClass(
    "sf-chat-composer-empty-action",
    "ui-button-primary",
  );
  expect(dictation.querySelector("[data-testid=dictation-icon]")).not.toBeNull();
  expect(container.querySelectorAll(".sf-chat-composer-run-action")).toHaveLength(
    1,
  );
  await user.click(dictation);
  expect(startDictation).toHaveBeenCalledOnce();

  rerender(<ChatComposerRunActions canSubmit emptyAction={emptyAction} />);
  expect(screen.getByRole("button", { name: "发送消息" })).toBeVisible();
  expect(
    screen.queryByRole("button", { name: "开始听写" }),
  ).not.toBeInTheDocument();
  expect(container.querySelectorAll(".sf-chat-composer-run-action")).toHaveLength(
    1,
  );
});
it("keeps mutually exclusive microphone, speaker and end controls accessible", async () => {
  const user = userEvent.setup();
  const microphone = vi.fn();
  const speakers = vi.fn();
  const stop = vi.fn();
  const { rerender } = render(
    <ChatVoiceControls
      phase="active"
      microphoneMuted={false}
      speakersMuted={false}
      elapsedMs={65000}
      onToggleMicrophone={microphone}
      onToggleSpeakers={speakers}
      onStop={stop}
    />,
  );
  expect(screen.getByText("1:05")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "关闭麦克风" }));
  await user.click(screen.getByRole("button", { name: "静音语音播放" }));
  await user.click(screen.getByRole("button", { name: "结束语音聊天" }));
  expect(microphone).toHaveBeenCalledOnce();
  expect(speakers).toHaveBeenCalledOnce();
  expect(stop).toHaveBeenCalledOnce();

  rerender(
    <ChatVoiceControls
      phase="stopping"
      microphoneMuted={true}
      speakersMuted={true}
      onStop={stop}
    />,
  );
  expect(
    screen.getByRole("button", { name: "正在结束语音聊天" }),
  ).toBeDisabled();
  expect(formatChatVoiceDuration(3_725_000)).toBe("1:02:05");
});

it("owns dictation lifecycle and forwards final and partial transcript events", async () => {
  let events: ChatDictationEventHandlers | undefined;
  const onTranscript = vi.fn();
  const transport = {
    start: vi.fn((next) => {
      events = next;
      next.listening();
    }),
    stop: vi.fn(),
  };
  const { result } = renderHook(() =>
    useChatDictation({ transport, onTranscript }),
  );
  await act(async () => {
    await result.current.start();
  });
  expect(result.current.phase).toBe("listening");
  expect(result.current.available).toBe(true);

  act(() => {
    events!.transcript("部分", { final: false });
    events!.transcript("完成", { final: true });
  });
  expect(onTranscript).toHaveBeenNthCalledWith(1, "部分", { final: false });
  expect(onTranscript).toHaveBeenNthCalledWith(2, "完成", { final: true });

  await act(async () => {
    await result.current.stop();
  });
  expect(transport.stop).toHaveBeenCalledOnce();
  expect(result.current.phase).toBe("idle");
});