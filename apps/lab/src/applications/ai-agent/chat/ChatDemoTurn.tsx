import { useState } from "react";
import { ActionMenu, Button, CopyValue } from "@selfui/core";
import {
  ChatActivity,
  ChatApproval,
  ChatChangeSummary,
  ChatCommandOutput,
  ChatExploration,
  ChatFileDiff,
  ChatFollowUps,
  ChatMessage,
  ChatMessageActions,
  ChatPlan,
  ChatRunNotice,
  ChatToolCall,
  ChatToolDetails,
  type ChatActivityStatus,
  type ChatPlanItemStatus,
  type ChatReviewFile,
} from "@selfui/application";
import {
  Ellipsis,
  Globe,
  RotateCcw,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import {
  demoExploration,
  demoExploredFiles,
  demoFile,
  demoChangedFiles,
  initialPrompt,
  type useChatDemo,
} from "./chat-demo";
import { demoReplyText } from "./chat-demo-reply";
import { SampleReply } from "./ChatSampleReply";

type Demo = ReturnType<typeof useChatDemo>;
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
function durationLabel(seconds: number) {
  return seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${seconds % 60}s`
    : `${seconds}s`;
}
function DemoCommand({
  command = demoTestCommand,
  status,
  durationMs,
  output,
}: {
  command?: string;
  status: ChatActivityStatus;
  durationMs: number;
  output: string;
}) {
  const [userOpen, setUserOpen] = useState<boolean>();
  const verb =
    status === "running"
      ? "Running"
      : status === "stopped"
        ? "Stopped"
        : status === "error"
          ? "Failed"
          : "Ran";
  const elapsedPrefix =
    status === "running" ? "for" : status === "stopped" ? "after" : "in";
  return (
    <ChatToolCall
      label={
        <>
          {verb} <code title={command}>{command}</code>
        </>
      }
      expandedLabel={`${verb} command`}
      status={status}
      meta={`${elapsedPrefix} ${durationLabel(Math.floor(durationMs / 1000))}`}
      open={userOpen ?? status !== "complete"}
      onOpenChange={setUserOpen}
    >
      <ChatCommandOutput
        command={command}
        directory="/workspace/chat-ui"
        status={status}
        output={output}
        exitCode={
          status === "error" ? 1 : status === "complete" ? 0 : undefined
        }
      />
    </ChatToolCall>
  );
}

export function ChatDemoTurn({
  demo,
  prompt,
  changedFiles,
  openFile,
  onRetry,
  onEdit,
  onSuggestion,
}: {
  demo: Demo;
  prompt: string;
  changedFiles: readonly ChatReviewFile[];
  openFile: (file: ChatReviewFile) => void;
  onRetry: () => void;
  onEdit: () => void;
  onSuggestion: (prompt: string) => void;
}) {
  const [activityOpen, setActivityOpen] = useState<boolean>();
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const { view, progress, source, elapsed, busy, paused } = demo;
  const stopped = view === "stopped";
  const failed = view === "failed";
  const waiting = view === "approval";
  const showExploration = progress !== "thinking" && source !== "command";
  const finished = isDemoFinished(demo);
  const streaming = view === "streaming";
  const duration = durationLabel(elapsed);
  const custom = prompt !== initialPrompt;
  const rich = view === "rich";
  // The large summary is a data-only fixture, not a longer simulated tool timeline.
  const activityFiles = view === "files" ? demoChangedFiles : [demoFile];
  const status = failed
    ? "error"
    : stopped
      ? "stopped"
      : waiting
        ? "waiting"
        : busy
          ? "running"
          : "complete";
  const activityLabel = failed
    ? "Execution failed"
    : stopped
      ? `Stopped after ${duration}`
      : waiting
        ? "Approval requested"
        : view === "thinking"
          ? "Thinking…"
          : view === "exploring"
            ? "Exploring…"
            : view === "command"
              ? "Running command…"
              : view === "verifying"
                ? "Verifying changes…"
                : streaming
                  ? "Writing response…"
                  : busy
                    ? "Working…"
                    : `Worked for ${elapsed ? duration : "42s"}`;
  const testStatus =
    progress === "command"
      ? stopped
        ? "stopped"
        : "running"
      : failed
        ? "error"
        : "complete";
  const hasPatch = [
    "tools",
    "verifying",
    "streaming",
    "complete",
    "rich",
    "files",
  ].includes(progress);
  const showVerification =
    hasPatch && (progress !== "tools" || source === "tools");
  const verifyStatus =
    progress === "verifying" ? (stopped ? "stopped" : "running") : "complete";
  const planStage =
    progress === "thinking"
      ? 0
      : progress === "exploring"
        ? 1
        : progress === "command"
          ? 2
          : progress === "approval" || progress === "tools"
            ? 3
            : progress === "verifying"
              ? 3
              : progress === "streaming"
                ? 4
                : 5;
  const planItems = [
    ["reproduce", "复现换行和编辑器重建问题", "确认触发条件与现有行为"],
    ["inspect", "检查输入测量与生命周期", "读取尺寸变化和编辑器节点"],
    ["adjust", "调整自适应布局", "保持草稿、附件和发送行为"],
    ["verify", "运行输入框回归测试", "检查窄屏、输入法和发送路径"],
    ["report", "核对改动并整理结果", "保留真实命令输出和未覆盖范围"],
  ].map(([id, title, detail], index) => {
    const blockedStep = failed || waiting ? 3 : stopped ? planStage : undefined;
    const blockedHere = index === blockedStep;
    const status: ChatPlanItemStatus = blockedHere
      ? "blocked"
      : blockedStep !== undefined
        ? index < blockedStep
          ? "complete"
          : "pending"
        : finished || index < planStage
          ? "complete"
          : index === planStage
            ? "running"
            : "pending";
    return { id, title, detail, status };
  });
  return (
    <ChatMessage speaker="assistant" aria-label="助手回复" aria-busy={busy}>
      <ChatActivity
        label={activityLabel}
        meta={
          demo.canPause && (
            <span aria-hidden="true">
              {paused ? `已暂停 · ${duration}` : duration}
            </span>
          )
        }
        status={status}
        open={
          activityOpen ??
          (view !== "complete" &&
            view !== "rich" &&
            view !== "files" &&
            !streaming)
        }
        onOpenChange={setActivityOpen}
      >
        <p>
          {waiting
            ? "本地检查已完成，下一步演示需要人工批准的操作。"
            : progress === "thinking"
              ? "正在准备本地回放，尚未调用工具。"
              : "我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。以下过程为固定的本地模拟。"}
        </p>
        <ChatPlan items={planItems} />
        {showExploration && (
          <ChatToolCall
            label={
              <>
                Explored <code>3 files, 2 searches</code>
              </>
            }
            kind="search"
            status="complete"
          >
            <ChatExploration
              steps={demoExploration}
              onOpenFile={(path) => {
                const file =
                  hasPatch && path === demoFile.path
                    ? demoFile
                    : demoExploredFiles.find((item) => item.path === path);
                if (file) openFile(file);
              }}
            />
          </ChatToolCall>
        )}
        {!["thinking", "exploring", "approval"].includes(progress) && (
          <DemoCommand
            command={failed ? "pnpm test -- --run" : demoTestCommand}
            status={testStatus}
            durationMs={
              failed
                ? 1000
                : source === "replay" || progress === "command"
                  ? demo.commandMs
                  : 5000
            }
            output={
              failed
                ? "FAIL composer.test.tsx\nExpected: editor identity preserved\nReceived: editor recreated\n\n1 failed, 3 passed (simulated)"
                : progress === "command"
                  ? terminalProgress(demo.commandMs)
                  : testOutput
            }
          />
        )}
        {hasPatch && (
          <>
            {activityFiles.map((file) => (
              <ChatToolCall
                key={file.path}
                kind="edit"
                label={
                  <>
                    Edited <code>{file.path.split("/").at(-1)}</code>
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
            ))}
            <ChatToolCall
              kind="tool"
              icon={<Globe />}
              label={
                <>
                  Called <code>docs.search</code>
                </>
              }
              status="complete"
              meta="0.4s"
              defaultOpen={view === "tools"}
            >
              <ChatToolDetails
                sections={[
                  {
                    label: "Arguments",
                    value:
                      '{\n  "query": "textarea measured lines and scrollHeight",\n  "limit": 2\n}',
                    format: "code",
                  },
                  {
                    label: "Response",
                    value:
                      "Found 2 documentation sections (simulated)\nHTMLElement.scrollHeight · CSS line-height",
                  },
                ]}
                metadata={[
                  { label: "server", value: "docs" },
                  { label: "tool", value: "search" },
                ]}
              />
            </ChatToolCall>
          </>
        )}
        {showVerification && (
          <DemoCommand
            status={verifyStatus}
            durationMs={demo.verifyMs}
            output={
              verifyStatus === "complete"
                ? testOutput
                : terminalProgress(demo.verifyMs)
            }
          />
        )}
        {waiting && (
          <ChatToolCall
            label={
              <>
                Approval requested <code>git push origin main</code>
              </>
            }
            icon={<ShieldCheck />}
            status="waiting"
            defaultOpen
          >
            <ChatApproval
              description="该操作会向远程仓库推送提交。这里仅演示批准流程，不会连接网络或执行 Git。"
              command="git push origin main"
              onDecision={(decision) =>
                decision === "deny" ? demo.stop() : onRetry()
              }
            />
          </ChatToolCall>
        )}
      </ChatActivity>
      {failed && (
        <ChatRunNotice
          status="error"
          action={
            <Button size="small" onClick={onRetry}>
              <RotateCcw aria-hidden="true" />
              重试本地回放
            </Button>
          }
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
        <>
          <ChatChangeSummary
            files={changedFiles}
            onOpenFile={(path) => {
              const file = changedFiles.find((item) => item.path === path);
              if (file) openFile(file);
            }}
            action={
              <Button size="small" variant="ghost" onClick={() => openFile(demoFile)}>
                查看更改
              </Button>
            }
          />
        </>
      )}
      {finished && (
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
        <ChatMessageActions>
          {(finished || demo.hasPartialReply) && (
            <CopyValue
              value={demoReplyText({
                custom,
                rich,
                visibleChars: stopped ? demo.streamLength : undefined,
              })}
              label="复制回复"
              display="action"
            />
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="有帮助"
            aria-pressed={feedback === "up"}
            onClick={() => setFeedback(feedback === "up" ? null : "up")}
          >
            <ThumbsUp aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="没有帮助"
            aria-pressed={feedback === "down"}
            onClick={() => setFeedback(feedback === "down" ? null : "down")}
          >
            <ThumbsDown aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="重新演示回复"
            onClick={onRetry}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          <ActionMenu
            trigger={<Ellipsis aria-hidden="true" />}
            label="更多回复操作"
            items={[
              { label: "把当前问题放入输入框", onSelect: onEdit },
              ...(finished
                ? [{ label: "查看更改", onSelect: () => openFile(demoFile) }]
                : []),
            ]}
          />
        </ChatMessageActions>
      )}
      <span className="sr-only" role="status">
        {activityLabel}
        {paused ? "，已暂停" : ""}
      </span>
    </ChatMessage>
  );
}
