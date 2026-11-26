import {
  ChatApproval,
  ChatChangeSummary,
  ChatCommandActivity,
  ChatExecutionGroup,
  ChatFileDiff,
  ChatFollowUps,
  ChatImageActivity,
  ChatMessage,
  ChatReplyActions,
  ChatRetryButton,
  ChatRunNotice,
  ChatTaskRun,
  ChatThinking,
  ChatToolCall,
  formatChatTaskDuration,
  type ChatActivityStatus,
  type ChatReplyTimestamp,
  type ChatReviewFile,
} from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import {
  demoExploredFiles,
  demoFile,
  type getChatDemo,
} from "./chat-demo";
import { demoReplyText } from "./chat-demo-reply";
import { SampleReply } from "./ChatSampleReply";
import { ChatCaseTurn } from "./ChatCaseTurn";
import { isChatCaseScenario } from "./chat-demo-cases";

type Demo = ReturnType<typeof getChatDemo>;
export function isDemoFinished({ view, busy }: Demo) {
  return (
    view === "complete" ||
    view === "rich" ||
    view === "files" ||
    (view === "tools" && !busy)
  );
}
// Local sample packets, not a shell or a second animation clock.
const testStart = "RUN composer.test.tsx";
const terminalLines = [
  [350, "✓ single-line layout"],
  [950, "✓ multiline layout"],
  [1750, "✓ stable editor identity"],
  [2450, "✓ attachments retained"],
] as const;
const demoTestCommand = "pnpm test -- composer";
const testOutput = [testStart, ...terminalLines.map(([, text]) => text), "", "4 passed"].join("\n");
const commandGroupLabels = {
  running: "正在运行命令",
  complete: "已读取文件运行了命令",
  error: "命令执行失败",
  stopped: "命令已停止",
};
const verifyGroupLabels = {
  running: "正在运行验证",
  stopped: "验证已停止",
  complete: "已编辑文件运行了验证",
};
function terminalProgress(ms: number) {
  const lines = [testStart];
  for (const [start, text] of terminalLines) {
    if (ms < start) break;
    lines.push(text.slice(0, 1 + Math.floor((ms - start) / 18)));
  }
  return lines.join("\n");
}
function DemoCommand({
  command = demoTestCommand,
  status,
  durationMs,
  output,
  defaultOpen,
}: {
  command?: string;
  status: ChatActivityStatus;
  durationMs: number;
  output: string;
  defaultOpen?: boolean;
}) {
  return (
    <ChatCommandActivity
      command={command}
      status={status}
      durationMs={durationMs}
      output={output}
      exitCode={status === "error" ? 1 : status === "complete" ? 0 : undefined}
      defaultOpen={defaultOpen}
    />
  );
}

export function ChatDemoTurn({
  demo,
  changedFiles,
  openFile,
  onRetry,
  onDeny,
  onApprove,
  onFork,
  onSuggestion,
  current = false,
  timestamp,
}: {
  demo: Demo;
  changedFiles: readonly ChatReviewFile[];
  openFile: (file: ChatReviewFile) => void;
  onRetry?: () => void;
  onDeny?: () => void;
  onApprove?: (decision: "allow-once" | "allow-session") => void;
  onFork?: () => void;
  onSuggestion?: (prompt: string) => void;
  current?: boolean;
  timestamp?: ChatReplyTimestamp;
}) {
  if (isChatCaseScenario(demo.scenario)) {
    return <ChatCaseTurn scenario={demo.scenario} timestamp={timestamp} current={current} onFork={onFork} />;
  }
  const { view, progress, source, elapsed, busy, paused } = demo;
  const stopped = view === "stopped";
  const failed = view === "failed";
  const waiting = view === "approval";
  const finished = isDemoFinished(demo);
  const streaming = view === "streaming";
  const rich = view === "rich";
  const taskDurationMs = finished
    ? 23 * 60_000 + 15_000
    : Math.max(0, elapsed * 1000);
  const taskDuration = formatChatTaskDuration(taskDurationMs);
  const status: ChatActivityStatus = failed
    ? "error"
    : stopped
      ? "stopped"
      : waiting
        ? "waiting"
        : busy
          ? "running"
          : "complete";
  const taskLabel = paused
    ? `已暂停 · 用时 ${taskDuration}`
    : failed
      ? `执行失败 · 用时 ${taskDuration}`
      : stopped
        ? `已停止 · 用时 ${taskDuration}`
        : waiting
          ? `等待操作 · 用时 ${taskDuration}`
          : busy
            ? `正在处理 · ${taskDuration}`
            : `用时 ${taskDuration}`;
  const showReads = progress !== "thinking";
  const showCommand = !["thinking", "exploring", "approval"].includes(progress);
  const hasPatch = [
    "tools",
    "verifying",
    "streaming",
    "complete",
    "rich",
    "files",
  ].includes(progress);
  const showVerification =
    progress === "verifying" ||
    progress === "streaming" ||
    progress === "complete" ||
    progress === "rich" ||
    progress === "files";
  const inFlight = stopped ? "stopped" : "running";
  const testStatus: ChatActivityStatus =
    progress === "command" ? inFlight : failed ? "error" : "complete";
  const verifyStatus: ChatActivityStatus =
    progress === "verifying" ? inFlight : "complete";
  const commandDurationMs = failed
    ? 1000
    : source === "replay" || progress === "command"
      ? demo.commandMs
      : 5000;
  const activityFiles = view === "files"
    ? changedFiles.filter((file) => file.lines.length > 0)
    : [demoFile];
  const { readingIndex } = demo;
  const readVerb = stopped ? "已停止读取" : "正在读取";
  const primaryGroupStatus = readingIndex === undefined ? testStatus : inFlight;
  const primaryGroupLabel = showCommand
    ? commandGroupLabels[testStatus]
    : `${readingIndex === undefined ? "已读取" : readVerb}文件`;
  const primaryGroupKind = !showCommand
    ? "file"
    : testStatus === "complete" ? "tool" : "command";
  const editStatus =
    source === "replay" && progress === "tools" ? inFlight : "complete";
  const editVerb = editStatus === "complete" ? "已编辑" : stopped ? "已停止编辑" : "正在编辑";
  const secondaryGroupLabel = showVerification
    ? verifyGroupLabels[verifyStatus]
    : `${editVerb}文件`;
  const startedFiles = readingIndex === undefined
    ? demoExploredFiles
    : demoExploredFiles.slice(0, readingIndex + 1);
  const readRows = startedFiles.map((file, index) => {
    const verb = index === readingIndex ? readVerb : "已读取";
    return (
      <ChatToolCall
        key={file.path}
        kind="file"
        status={index === readingIndex ? inFlight : "complete"}
        label={<>{verb} <code>{file.path.split("/").at(-1)}</code></>}
      >
        <p>{verb} {file.path}。</p>
      </ChatToolCall>
    );
  });
  const commandRow = (
    <DemoCommand
      command={failed ? "pnpm test -- --run" : demoTestCommand}
      status={testStatus}
      durationMs={commandDurationMs}
      defaultOpen={finished || progress === "command"}
      output={
        failed
          ? "FAIL composer.test.tsx\nExpected: editor identity preserved\nReceived: editor recreated\n\n1 failed, 3 passed"
          : progress === "command"
            ? terminalProgress(demo.commandMs)
            : testOutput
      }
    />
  );
  const editRows = activityFiles.map((file) => (
    <ChatToolCall
      key={file.path}
      kind="edit"
      label={
        <>
          {editVerb} <code>{file.path.split("/").at(-1)}</code>
        </>
      }
      status={editStatus}
      patch={editStatus === "complete" ? file.lines : undefined}
      defaultOpen={view === "tools" && editStatus === "complete"}
    >
      {editStatus === "complete" ? (
        <ChatFileDiff filename={file.path} lines={file.lines} onOpenFile={() => openFile(file)} />
      ) : (
        <p>{stopped ? "编辑已停止，尚未收到差异。" : "正在等待编辑结果。"}</p>
      )}
    </ChatToolCall>
  ));
  const verificationRow = (
    <DemoCommand
      status={verifyStatus}
      durationMs={demo.verifyMs}
      output={
        verifyStatus === "complete"
          ? testOutput
          : terminalProgress(demo.verifyMs)
      }
    />
  );
  if (progress === "thinking") {
    return (
      <ChatMessage speaker="assistant" aria-label="助手回复">
        {stopped ? (
          <>
            <ChatRunNotice status="stopped">
              已停止思考，尚未生成回复。
            </ChatRunNotice>
            <ChatReplyActions
              onFork={onFork}
              revealOnHover={!current}
              timestamp={timestamp}
            />
          </>
        ) : (
          <ChatThinking paused={paused} />
        )}
      </ChatMessage>
    );
  }
  return (
    <ChatMessage speaker="assistant" aria-label="助手回复" aria-busy={busy}>
      <ChatTaskRun
        label={taskLabel}
        status={status}
        durationMs={taskDurationMs}
        defaultOpen
      >
        <p>
          {waiting
            ? "检查已完成，下一步操作需要批准。"
            : "我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。"}
        </p>
        {showReads && (
          <ChatImageActivity
            items={chatAttachmentExamples.slice(0, 1)}
            status="complete"
            defaultOpen
          />
        )}
        {(showReads || showCommand) && (
          <ChatExecutionGroup
            label={primaryGroupLabel}
            status={primaryGroupStatus}
            kind={primaryGroupKind}
            defaultOpen
          >
            {showCommand && commandRow}
            {readRows}
          </ChatExecutionGroup>
        )}
        {(hasPatch || showVerification) && (
          <ChatExecutionGroup
            label={secondaryGroupLabel}
            status={showVerification ? verifyStatus : editStatus}
            kind={!showVerification ? "edit" : verifyStatus === "complete" ? "tool" : "command"}
            defaultOpen
          >
            {hasPatch && editRows}
            {showVerification && verificationRow}
          </ChatExecutionGroup>
        )}
        {waiting && (
          <ChatToolCall
            label={
              <>
                等待批准 <code>git push origin main</code>
              </>
            }
            kind="approval"
            status="waiting"
            defaultOpen
          >
            <ChatApproval
              description="该操作会向远程仓库推送提交，请确认是否继续。"
              command="git push origin main"
              disabled={!onApprove || !onDeny}
              onDecision={(decision) =>
                decision === "deny" ? onDeny?.() : onApprove?.(decision)
              }
            />
          </ChatToolCall>
        )}
      </ChatTaskRun>
      {failed && (
        <ChatRunNotice
          status="error"
          action={onRetry && <ChatRetryButton label="重试" onRetry={onRetry} />}
        >
          命令执行失败。
        </ChatRunNotice>
      )}
      {(streaming || finished || demo.hasPartialReply) && (
        <SampleReply
          rich={rich}
          visibleChars={finished ? undefined : demo.streamLength}
          streaming={streaming && !paused}
        />
      )}
      {stopped && (
        <ChatRunNotice status="stopped">
          已停止，已生成的内容已保留。
        </ChatRunNotice>
      )}
      {finished && (
        <ChatChangeSummary
          files={changedFiles}
          label={demo.scenario === "review-cases" ? `${changedFiles.length} 个文件审阅示例` : undefined}
          onOpenFile={(path) => {
            const file = changedFiles.find((item) => item.path === path);
            if (file) openFile(file);
          }}
          onReview={() => openFile(demoFile)}
        />
      )}
      {finished && onSuggestion && (
        <ChatFollowUps
          items={[
            {
              id: "tests",
              label: "补充回归测试",
              description: "覆盖输入法状态和更多窄屏尺寸",
            },
            {
              id: "explain",
              label: "解释修改差异",
              description: "按文件说明布局与生命周期调整",
            },
            {
              id: "review",
              label: "检查移动端预览",
              description: "只把建议放入输入框，不自动发送",
            },
          ]}
          onSelect={(choice) =>
            onSuggestion(
              {
                tests: "请补充输入法状态和更多窄屏尺寸的回归测试。",
                explain: "请按文件解释这次布局和编辑器生命周期调整。",
                review: "请检查 390px 手机预览中的触控和内容换行。",
              }[choice] ?? "",
            )
          }
        />
      )}
      {(finished || stopped) && (
        <ChatReplyActions
          copy={finished || demo.hasPartialReply ? demoReplyText({
            rich,
            visibleChars: stopped ? demo.streamLength : undefined,
          }) : undefined}
          onFork={onFork}
          revealOnHover={!current}
          timestamp={timestamp}
        />
      )}
    </ChatMessage>
  );
}
