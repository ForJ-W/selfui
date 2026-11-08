import { Button, Select } from "@selfui/core";
import { Moon, Pause, Play, Sun } from "lucide-react";
import { chatScenarios } from "./chat-demo";
import type {
  ChatPreviewCommand,
  ChatPreviewState,
} from "./chat-preview-channel";
import "./chat-preview-controls.css";

export function ChatPreviewControls({
  state,
  onCommand,
}: {
  state: ChatPreviewState | null;
  onCommand: (command: ChatPreviewCommand) => void;
}) {
  return (
    <div
      className="lab-preview-chat-controls"
      role="group"
      aria-label="本地演示控制"
    >
      <span className="lab-preview-chat-caption">本地演示</span>
      <Select
        size="small"
        aria-label="选择演示状态"
        disabled={!state}
        value={state?.scenario ?? "complete"}
        onValueChange={(value) => {
          const scenario = chatScenarios.find(([id]) => id === value)?.[0];
          if (scenario) onCommand({ action: "select", scenario });
        }}
      >
        {chatScenarios.map(([id, label]) => (
          <option value={id} key={id}>
            {label}
          </option>
        ))}
      </Select>
      <Button
        size="small"
        disabled={!state}
        onClick={() => onCommand({ action: "select", scenario: "files" })}
      >
        多文件与附件
      </Button>
      <Button
        size="small"
        aria-label="完整回放"
        disabled={!state}
        onClick={() => onCommand({ action: "select", scenario: "replay" })}
      >
        <Play aria-hidden="true" />
        <span>完整回放</span>
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label={state?.paused ? "继续回放" : "暂停回放"}
        aria-pressed={state?.paused ?? false}
        disabled={!state?.canPause}
        onClick={() => onCommand({ action: "pause" })}
      >
        {state?.paused ? (
          <Play aria-hidden="true" />
        ) : (
          <Pause aria-hidden="true" />
        )}
      </Button>
      <Button
        size="small"
        variant="ghost"
        disabled={!state}
        aria-label="切换演示速度"
        onClick={() => onCommand({ action: "speed" })}
      >
        {state?.speed ?? 1}×
      </Button>
      <Button
        size="icon"
        variant="ghost"
        disabled={!state}
        aria-label={state?.dark ? "切换浅色外观" : "切换深色外观"}
        onClick={() => onCommand({ action: "theme" })}
      >
        {state?.dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </Button>
    </div>
  );
}
