import { useEffect, useState } from "react";
import type {
  ChatDiffLine,
  ChatExplorationStep,
  ChatReviewFile,
} from "@selfui/application";
import { demoReplyLength } from "./chat-demo-reply";
import { extraChatChangeExamples } from "../../../fixtures/chat-changes";

export const chatScenarios = [
  ["files", "多文件与附件"],
  ["many-files", "大量文件（32）"],
  ["complete", "完成回复"],
  ["replay", "完整过程"],
  ["thinking", "思考中"],
  ["command", "命令执行中"],
  ["tools", "工具与文件"],
  ["streaming", "流式回复"],
  ["failed", "执行失败"],
  ["approval", "等待批准"],
  ["stopped", "主动停止"],
  ["rich", "丰富内容"],
] as const;
export type ChatScenario = (typeof chatScenarios)[number][0];
export const initialPrompt =
  "把聊天输入框改成换行后上下布局。单行时保持紧凑，同时保留草稿、附件和发送行为，最后运行相关测试。";
export const demoDiff: readonly ChatDiffLine[] = [
  {
    kind: "context",
    text: "export function Composer() {",
    oldLine: 24,
    newLine: 24,
  },
  {
    kind: "remove",
    text: '  const expanded = value.includes("\\n");',
    oldLine: 25,
  },
  {
    kind: "remove",
    text: "  return <InlineComposer value={value} />;",
    oldLine: 26,
  },
  {
    kind: "add",
    text: "  const expanded = measuredLineCount > 1;",
    newLine: 25,
  },
  {
    kind: "add",
    text: "  return <ComposerLayout expanded={expanded}>",
    newLine: 26,
  },
  {
    kind: "add",
    text: "    <StableEditor value={value} onChange={setValue} />",
    newLine: 27,
  },
  { kind: "add", text: "  </ComposerLayout>;", newLine: 28 },
  { kind: "context", text: "}", oldLine: 27, newLine: 29 },
];
export const demoFile: ChatReviewFile = {
  path: "src/chat/composer.tsx",
  lines: demoDiff,
  source: demoDiff
    .filter((line) => line.kind !== "remove")
    .map((line) => line.text)
    .join("\n"),
};
// Each file has its own synthetic patch/source, shared by the summary and review.
export const demoChangedFiles: readonly ChatReviewFile[] = [
  demoFile,
  {
    path: "src/chat/useComposerLayout.ts",
    lines: [
      { kind: "remove", text: 'export const expanded = (value: string) => value.includes("\\n");', oldLine: 1 },
      { kind: "add", text: "export const expanded = (lineCount: number) => lineCount > 1;", newLine: 1 },
    ],
    source: "export const expanded = (lineCount: number) => lineCount > 1;",
  },
  {
    path: "src/chat/composer.css",
    lines: [
      { kind: "remove", text: ".composer { display: flex; }", oldLine: 1 },
      { kind: "add", text: ".composer { display: grid; min-width: 0; }", newLine: 1 },
      { kind: "add", text: '.composer[data-expanded="true"] { grid-template-columns: 1fr; }', newLine: 2 },
    ],
    source: '.composer { display: grid; min-width: 0; }\n.composer[data-expanded="true"] { grid-template-columns: 1fr; }',
  },
  {
    path: "src/chat/composer.test.tsx",
    lines: [
      { kind: "add", text: '// Synthetic fixture, not an executed test result.', newLine: 1 },
      { kind: "add", text: 'const cases = ["single line", "multiline", "stable editor", "attachments"];', newLine: 2 },
    ],
    source: '// Synthetic fixture, not an executed test result.\nconst cases = ["single line", "multiline", "stable editor", "attachments"];',
  },
];
const demoManyChangedFiles = [...demoChangedFiles, ...extraChatChangeExamples];

export function demoChangesFor(scenario: ChatScenario): readonly ChatReviewFile[] {
  if (scenario === "many-files") return demoManyChangedFiles;
  if (scenario === "files") return demoChangedFiles;
  return [demoFile];
}

export const demoOriginalFile: ChatReviewFile = {
  path: demoFile.path,
  lines: [],
  source: demoDiff
    .filter((line) => line.kind !== "add")
    .map((line) => line.text)
    .join("\n"),
};
export const demoExploredFiles: ChatReviewFile[] = [
  demoOriginalFile,
  {
    path: "src/chat/useComposerLayout.ts",
    lines: [],
    source:
      "// Fixture only\nexport const expanded = (lineCount: number) => lineCount > 1;",
  },
  {
    path: "src/chat/composer.test.tsx",
    lines: [],
    source:
      '// Fixture only\ntest("keeps the same editor when wrapped", verifyEditorIdentity);',
  },
];
export const demoExploration: readonly ChatExplorationStep[] = [
  { kind: "search", query: '"ComposerLayout|measuredLineCount"' },
  ...demoExploredFiles.map(({ path }) => ({ kind: "read" as const, path })),
  { kind: "search", query: '"draft|attachments"' },
];
// Milliseconds on a synthetic clock. Pausing or changing speed does not
// advance the clock; each tool becomes visible only after its own start.
const tickMs = 50;
const replyCharsPerTick = 5;
const replyDuration = Math.ceil(demoReplyLength / replyCharsPerTick) * tickMs;
const replay = {
  explore: 1200,
  command: 2400,
  edit: 5400,
  verify: 6600,
  reply: 9600,
};
type ChatView =
  | Exclude<ChatScenario, "replay" | "many-files">
  | "exploring"
  | "verifying";
function replayView(ms: number): ChatView {
  if (ms < replay.explore) return "thinking";
  if (ms < replay.command) return "exploring";
  if (ms < replay.edit) return "command";
  if (ms < replay.verify) return "tools";
  if (ms < replay.reply) return "verifying";
  if (ms < replay.reply + replyDuration) return "streaming";
  return "complete";
}

export type ChatDemoSnapshot = {
  scenario: ChatScenario;
  paused: boolean;
  elapsedMs: number;
  stopped?: { at: ChatView; from: ChatScenario };
};

/** All progress is synthetic. No model, tool, command, storage or network runtime. */
export function useChatDemo(initial: ChatScenario = "complete") {
  const [scenario, setScenario] = useState<ChatScenario>(initial);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [stopped, setStopped] = useState<ChatDemoSnapshot["stopped"]>();
  // The large dataset uses the existing completed file-review presentation.
  const presentation = scenario === "many-files" ? "files" : scenario;
  const view =
    presentation === "replay"
      ? replayView(elapsedMs)
      : presentation === "streaming" && elapsedMs >= replyDuration
        ? "complete"
        : presentation;
  const busy =
    scenario === "replay"
      ? view !== "complete"
      : view === "thinking" ||
        view === "command" ||
        view === "streaming" ||
        view === "approval";
  const canPause = busy && view !== "approval";
  const restore = (snapshot: ChatDemoSnapshot) => {
    setStopped(snapshot.stopped);
    setElapsedMs(snapshot.elapsedMs);
    setScenario(snapshot.scenario);
    setPaused(snapshot.paused);
    setRun((value) => value + 1);
  };
  useEffect(() => {
    if (!canPause || paused) return;
    const end =
      scenario === "replay"
        ? replay.reply + replyDuration
        : scenario === "streaming"
          ? replyDuration
          : Infinity;
    const clock = setInterval(
      () => setElapsedMs((ms) => Math.min(ms + tickMs, end)),
      tickMs / speed,
    );
    return () => clearInterval(clock);
  }, [canPause, paused, scenario, speed, run]);
  const source = stopped?.from ?? scenario;
  const progress = view === "stopped" ? (stopped?.at ?? "command") : view;
  const streamStart = source === "replay" ? replay.reply : 0;
  const streamLength = Math.min(
    demoReplyLength,
    Math.floor(Math.max(0, elapsedMs - streamStart) / tickMs) *
      replyCharsPerTick,
  );
  return {
    scenario:
      scenario === "streaming" && view === "complete" ? "complete" : scenario,
    source,
    view,
    progress,
    run,
    busy,
    canPause,
    elapsed: Math.floor(elapsedMs / 1000),
    commandMs:
      source === "replay"
        ? Math.max(0, Math.min(elapsedMs, replay.edit) - replay.command)
        : elapsedMs,
    verifyMs:
      source === "replay"
        ? Math.max(0, Math.min(elapsedMs, replay.reply) - replay.verify)
        : 4000,
    paused,
    speed,
    streamLength,
    hasPartialReply:
      view === "stopped" && progress === "streaming" && streamLength > 0,
    snapshot: { scenario, paused, elapsedMs, stopped },
    restore,
    select: (next: ChatScenario) =>
      restore({ scenario: next, paused: false, elapsedMs: 0 }),
    stop: () => {
      if (!busy) return;
      setStopped({ at: view, from: scenario });
      setScenario("stopped");
      setPaused(false);
    },
    togglePause: () => setPaused((value) => !value),
    cycleSpeed: () => setSpeed((value) => (value === 2 ? 0.5 : value * 2)),
  };
}
