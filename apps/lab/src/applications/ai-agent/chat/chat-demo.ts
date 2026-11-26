import type {
  ChatDiffLine,
  ChatExplorationStep,
  ChatReviewFile,
} from "@selfui/application";
import { demoReplyLength } from "./chat-demo-reply";
import { extraChatChangeExamples } from "../../../fixtures/chat-changes";
import { chatReviewCases } from "../../../fixtures/chat-review-cases";

export const chatScenarios = [
  ["files", "多文件与附件"],
  ["many-files", "大量文件（32）"],
  ["complete", "完成回复"],
  ["replay", "完整过程"],
  ["thinking", "正在思考"],
  ["command", "命令执行中"],
  ["tools", "工具与文件"],
  ["streaming", "流式回复"],
  ["failed", "执行失败"],
  ["approval", "等待批准"],
  ["stopped", "主动停止"],
  ["rich", "丰富内容"],
  ["empty", "新建会话"],
  ["images", "图像与预览"],
  ["image-states", "图像加载与失败"],
  ["review-cases", "文件审阅边界"],
  ["plan", "计划提案"],
  ["search", "代码搜索与读取"],
  ["mcp", "网页与 MCP 工具"],
  ["denied", "批准已拒绝"],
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
      { kind: "add", text: 'const cases = ["single line", "multiline", "stable editor", "attachments"];', newLine: 1 },
    ],
    source: 'const cases = ["single line", "multiline", "stable editor", "attachments"];',
  },
];
const demoManyChangedFiles = [...demoChangedFiles, ...extraChatChangeExamples];

export function demoChangesFor(scenario: ChatScenario): readonly ChatReviewFile[] {
  if (["empty", "images", "image-states", "plan", "search", "mcp", "denied"].includes(scenario)) return [];
  if (scenario === "review-cases") return [demoFile, ...chatReviewCases];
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
    source: "export const expanded = (lineCount: number) => lineCount > 1;",
  },
  {
    path: "src/chat/composer.test.tsx",
    lines: [],
    source:
      'test("keeps the same editor when wrapped", verifyEditorIdentity);',
  },
];
export const demoExploration: readonly ChatExplorationStep[] = [
  { kind: "search", query: '"ComposerLayout|measuredLineCount"' },
  ...demoExploredFiles.map(({ path }) => ({ kind: "read" as const, path })),
  { kind: "search", query: '"draft|attachments"' },
];
// Milliseconds on a synthetic clock. Pausing or changing speed does not
// advance the clock; each tool becomes visible only after its own start.
export const demoTickMs = 50;
const tickMs = demoTickMs;
const replyCharsPerTick = 5;
const replyDuration = Math.ceil(demoReplyLength / replyCharsPerTick) * tickMs;
const replay = {
  explore: 1200,
  command: 2400,
  edit: 5400,
  verify: 6600,
  reply: 9600,
};
const readDuration = (replay.command - replay.explore) / demoExploredFiles.length;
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

export const startChatDemo = (scenario: ChatScenario): ChatDemoSnapshot => ({ scenario, paused: false, elapsedMs: 0 });

/** All progress is synthetic; derive each turn independently of which chat is on screen. */
export function getChatDemo({ scenario, paused, elapsedMs, stopped }: ChatDemoSnapshot) {
  // The large dataset uses the existing completed file-review presentation.
  const presentation = scenario === "many-files" || scenario === "review-cases"
    ? "files"
    : scenario === "empty" || scenario === "plan" ? "complete" : scenario;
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
    // During exploration start one read at a time. Stopping keeps the same
    // partial timeline; it must not manufacture the remaining file reads.
    readingIndex:
      progress === "exploring"
        ? Math.min(
            demoExploredFiles.length - 1,
            Math.floor(Math.max(0, elapsedMs - replay.explore) / readDuration),
          )
        : undefined,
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
    streamLength,
    hasPartialReply:
      view === "stopped" && progress === "streaming" && streamLength > 0,
  };
}

export function advanceChatDemo(snapshot: ChatDemoSnapshot): ChatDemoSnapshot {
  if (snapshot.paused || !getChatDemo(snapshot).canPause) return snapshot;
  return { ...snapshot, elapsedMs: snapshot.elapsedMs + tickMs };
}

export function stopChatDemo(snapshot: ChatDemoSnapshot): ChatDemoSnapshot {
  const { busy, view } = getChatDemo(snapshot);
  if (!busy) return snapshot;
  return { ...snapshot, scenario: "stopped", stopped: { at: view, from: snapshot.scenario }, paused: false };
}
