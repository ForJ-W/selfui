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
  ChatToolCall,
  formatChatTaskDuration,
  type ChatActivityStatus,
  type ChatReviewFile,
} from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import {
  demoExploredFiles,
  demoFile,
  demoChangedFiles,
  initialPrompt,
  type getChatDemo,
} from "./chat-demo";
import { demoReplyText } from "./chat-demo-reply";
import { SampleReply } from "./ChatSampleReply";

type Demo = ReturnType<typeof getChatDemo>;
export function isDemoFinished({ view, busy }: Demo) {
  return (
    view === "complete" ||
    view === "rich" ||
    view === "files" ||
    (view === "tools" && !busy)
  );
}
const terminalLines = [
  "RUN composer.test.tsx (simulated)",
  "✓ single-line layout",
  "Checking multiline layout…",
];
const demoTestCommand = "pnpm test -- composer";
const testOutput =
  "✓ single-line layout\n✓ multiline layout\n✓ stable editor identity\n✓ attachments retained\n\n4 passed (simulated)";
const terminalProgress = (ms: number) =>
  terminalLines.slice(0, Math.floor(ms / 500) + 1).join("\n");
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
  prompt,
  changedFiles,
  openFile,
  onRetry,
  onStop,
  onApprove,
  onFork,
  onEdit,
  onSuggestion,
}: {
  demo: Demo;
  prompt: string;
  changedFiles: readonly ChatReviewFile[];
  openFile: (file: ChatReviewFile) => void;
  onRetry?: () => void;
  onStop?: () => void;
  onApprove?: (decision: "allow-once" | "allow-session") => void;
  onFork?: () => void;
  onEdit?: () => void;
  onSuggestion?: (prompt: string) => void;
}) {
  const { view, progress, source, elapsed, busy, paused } = demo;
  const stopped = view === "stopped";
  const failed = view === "failed";
  const waiting = view === "approval";
  const finished = isDemoFinished(demo);
  const streaming = view === "streaming";
  const custom = prompt !== initialPrompt;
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
  const testStatus: ChatActivityStatus =
    progress === "command"
      ? stopped
        ? "stopped"
        : "running"
      : failed
        ? "error"
        : "complete";
  const verifyStatus: ChatActivityStatus =
    progress === "verifying" ? (stopped ? "stopped" : "running") : "complete";
  const commandDurationMs = failed
    ? 1000
    : source === "replay" || progress === "command"
      ? demo.commandMs
      : 5000;
  const activityFiles = view === "files" ? demoChangedFiles : [demoFile];
  const executionStatus: ChatActivityStatus =
    failed ? "error" : stopped ? "stopped" : waiting ? "waiting" : busy ? "running" : "complete";
  const primaryGroupLabel =
    showReads && showCommand
      ? "已读取文件运行了命令"
      : showReads
        ? "已读取文件"
        : "运行了命令";
  const primaryGroupStatus = showCommand ? executionStatus : "complete";
  const primaryGroupKind = showReads && showCommand
    ? "tool"
    : showReads
      ? "file"
      : "command";
  const secondaryGroupLabel =
    hasPatch && showVerification
      ? "已编辑文件运行了验证"
      : hasPatch
        ? "已编辑文件"
        : "运行了验证";
  const readRows = demoExploredFiles.map((file) => (
    <ChatToolCall
      key={file.path}
      kind="file"
      status="complete"
      label={
        <>
          已读取 <code>{file.path.split("/").at(-1)}</code>
        </>
      }
    >
      <p>已读取 {file.path}（固定本地演示，不访问磁盘）。</p>
    </ChatToolCall>
  ));
  const commandRow = (
    <DemoCommand
      command={failed ? "pnpm test -- --run" : demoTestCommand}
      status={testStatus}
      durationMs={commandDurationMs}
      defaultOpen={finished || progress === "command"}
      output={
        failed
          ? "FAIL composer.test.tsx\nExpected: editor identity preserved\nReceived: editor recreated\n\n1 failed, 3 passed (simulated)"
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
          已编辑 <code>{file.path.split("/").at(-1)}</code>
        </>
      }
      status="complete"
      patch={file.lines}
      defaultOpen={view === "tools"}
    >
      <ChatFileDiff
        filename={file.path}
        lines={file.lines}
        onOpenFile={() => openFile(file)}
      />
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
            ? "本地检查已完成，下一步演示需要人工批准的操作。"
            : progress === "thinking"
              ? "正在准备本地回放，尚未调用工具。"
              : "我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。以下过程为固定的本地模拟。"}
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
            status={
              failed ? "error" : showVerification ? verifyStatus : "complete"
            }
            kind={hasPatch && showVerification ? "tool" : hasPatch ? "edit" : "command"}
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
              description="该操作会向远程仓库推送提交。这里仅演示批准流程，不会连接网络或执行 Git。"
              command="git push origin main"
              disabled={!onApprove || !onStop}
              onDecision={(decision) =>
                decision === "deny" ? onStop?.() : onApprove?.(decision)
              }
            />
          </ChatToolCall>
        )}
      </ChatTaskRun>
      {failed && (
        <ChatRunNotice
          status="error"
          action={onRetry && <ChatRetryButton label="重试本地回放" onRetry={onRetry} />}
        >
          模拟命令执行失败。没有修改真实文件，也不会自动重试。
        </ChatRunNotice>
      )}
      {(streaming || finished || demo.hasPartialReply) && (
        <SampleReply
          custom={custom}
          rich={rich}
          visibleChars={finished ? undefined : demo.streamLength}
        />
      )}
      {stopped && (
        <ChatRunNotice status="stopped">
          已停止。已生成的内容保留，不会继续运行。
        </ChatRunNotice>
      )}
      {finished && (
        <ChatChangeSummary
          files={changedFiles}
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
          allowFeedback
          copy={finished || demo.hasPartialReply ? demoReplyText({
            custom,
            rich,
            visibleChars: stopped ? demo.streamLength : undefined,
          }) : undefined}
          onRetry={onRetry}
          retryLabel="重新演示回复"
          onFork={onFork}
          onRestorePrompt={onEdit}
          onReview={finished ? () => openFile(demoFile) : undefined}
        />
      )}
    </ChatMessage>
  );
}
