import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { chatScenarios, type ChatScenario } from "./chat-demo";

export const chatPreviewChannel = "selfui.lab.chat-preview.v1";
export type ChatPreviewCommand =
  | { action: "select"; scenario: ChatScenario }
  | { action: "pause" | "speed" | "theme" };
export type ChatPreviewState = {
  scenario: ChatScenario;
  canPause: boolean;
  paused: boolean;
  speed: number;
  dark: boolean;
};

function isScenario(value: unknown): value is ChatScenario {
  return chatScenarios.some(([id]) => id === value);
}
function readMessage(
  data: unknown,
  type: string,
): Record<string, unknown> | null {
  if (!data || typeof data !== "object") return null;
  const message = data as Record<string, unknown>;
  return message.channel === chatPreviewChannel && message.type === type
    ? message
    : null;
}
function readCommand(data: unknown): ChatPreviewCommand | null {
  const message = readMessage(data, "command");
  if (!message) return null;
  const { action, scenario } = message;
  if (action === "select" && isScenario(scenario)) return { action, scenario };
  return action === "pause" || action === "speed" || action === "theme"
    ? { action }
    : null;
}
function readState(data: unknown): ChatPreviewState | null {
  const message = readMessage(data, "state");
  if (!message) return null;
  const { scenario, canPause, paused, speed, dark } = message;
  return isScenario(scenario) &&
    typeof canPause === "boolean" &&
    typeof paused === "boolean" &&
    (speed === 0.5 || speed === 1 || speed === 2) &&
    typeof dark === "boolean"
    ? { scenario, canPause, paused, speed, dark }
    : null;
}
function post(target: Window, message: Record<string, unknown>) {
  target.postMessage(
    { ...message, channel: chatPreviewChannel },
    window.location.origin,
  );
}

/** Lab-only, same-origin bridge. No chat content, paths, files or execution data are sent. */
export function useChatPreviewHost(enabled: boolean) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const ready = useRef<Window | null>(null);
  const pending = useRef<ChatPreviewCommand | null>(null);
  const [state, setState] = useState<ChatPreviewState | null>(null);
  useLayoutEffect(() => {
    if (!enabled) return;
    const receive = (event: MessageEvent) => {
      const child = frameRef.current?.contentWindow;
      if (
        !child ||
        event.source !== child ||
        event.origin !== window.location.origin
      )
        return;
      const snapshot = readState(event.data);
      if (!snapshot) return;
      ready.current = child;
      setState(snapshot);
      if (pending.current) {
        post(child, { type: "command", ...pending.current });
        pending.current = null;
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [enabled]);
  const send = (command: ChatPreviewCommand) => {
    const child = frameRef.current?.contentWindow;
    if (child && ready.current === child)
      post(child, { type: "command", ...command });
    else pending.current = command;
  };
  return { frameRef, state, send };
}

export function useChatPreviewFrame(
  enabled: boolean,
  { scenario, canPause, paused, speed, dark }: ChatPreviewState,
  onCommand: (command: ChatPreviewCommand) => void,
) {
  const handle = useEffectEvent(onCommand);
  // The preview owns its iframe, including the theme for dialogs portalled to its body.
  useLayoutEffect(() => {
    if (!enabled || window.parent === window) return;
    const html = document.documentElement;
    const original = html.dataset.mode;
    html.dataset.mode = dark ? "dark" : "light";
    return () => {
      if (original === undefined) delete html.dataset.mode;
      else html.dataset.mode = original;
    };
  }, [enabled, dark]);
  useEffect(() => {
    if (!enabled || window.parent === window) return;
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent
      )
        return;
      const command = readCommand(event.data);
      if (command) handle(command);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [enabled]);
  useEffect(() => {
    if (!enabled || window.parent === window) return;
    post(window.parent, {
      type: "state",
      scenario,
      canPause,
      paused,
      speed,
      dark,
    });
  }, [enabled, scenario, canPause, paused, speed, dark]);
}
