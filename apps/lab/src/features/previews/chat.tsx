import { chatDocs } from "../../docs/chat";
import { chatAttachmentExamples } from "../../fixtures/chat-attachments";
import { extraChatChangeExamples } from "../../fixtures/chat-changes";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { ActionMenu, Button } from "@selfui/core";
import {
  ChatPage,
  ChatHeader,
  ChatHeaderActions,
  ChatWorkspace,
  ChatUserMessage,
  ChatReplyActions,
  ChatProjectDialog,
  ChatCommandActivity,
  ChatImageActivity,
  ChatComposerSelect,
  ChatPlanProposal,
  ChatThread,
  ChatTurn,
  ChatMessage,
  ChatContent,
  ChatResponse,
  ChatComposer,
  ChatFloatingDock,
  type ChatFloatingDockMode,
  type ChatFloatingDockStatus,
  ChatComposerMenu,
  ChatComposerModelPicker,
  ChatComposerSpeedPicker,
  ChatComposerAttachmentsMenu,
  ChatComposerDictationButton,
  ChatComposerRunActions,
  ChatVoiceButton,
  ChatVoiceControls,
  ChatVoiceSession,
  ChatVoiceWaveform,
  useChatComposerSuggestions,
  useChatDictation,
  useChatVoiceSession,
  formatChatVoiceDuration,
  type ChatVoicePhase,
  type ChatVoiceTransport,
  type ChatDictationTransport,
  ChatActivityViewButton,
  ChatConversationSidebar,
  ChatInlineMessageEdit,
  ChatLanding,
  ChatMessageQueue,
  chatHistoryDefaults,
  useChatConversationActions,
  type ChatConversation,
  type ChatQueuedMessage,
  ChatActivity,
  ChatTaskRun,
  ChatThinking,
  ChatExecutionGroup,
  formatChatTaskDuration,
  ChatPlan,
  ChatToolCall,
  ChatCommandOutput,
  ChatFileDiff,
  ChatExploration,
  ChatToolDetails,
  ChatChangeSummary,
  ChatFileReview,
  type ChatReviewFile,
  ChatApproval,
  ChatAttachments,
  ChatAttachmentPreview,
  ChatMessageActions,
  ChatArtifactPanel,
  SandboxPreview,
  ChatSessionNavigation,
  ChatHistorySidebar,
  ChatRunNotice,
  ChatFileList,
  ChatFollowUps,
} from "@selfui/application";
import {
  ArrowLeft,
  ChevronDown,
  Eraser,
  FileText,
  Folder,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  SquareTerminal,
  ThumbsUp,
} from "lucide-react";
import { previewString, type PreviewValues } from "./playground";
import "./chat.css";

function ConversationSidebarPreview() {
  const projects = [{ id: "sample", title: "项目示例" }];
  const [conversations, setConversations] = useState<ChatConversation[]>([
    { id: "unread", title: "待查看的聊天", projectId: "sample", unread: true },
    { id: "pinned", title: "已置顶的聊天", projectId: "sample", pinned: true },
  ]);
  const [current, setCurrent] = useState("unread");
  const [search, setSearch] = useState(false);
  const [preferences, setPreferences] = useState(chatHistoryDefaults);
  const patch = (ids: readonly string[], values: Partial<ChatConversation>) =>
    setConversations((previous) =>
      previous.map((chat) =>
        ids.includes(chat.id) ? { ...chat, ...values } : chat,
      ),
    );
  const actions = useChatConversationActions({
    conversations,
    projects,
    commands: {
      rename: (id, title) => patch([id], { title }),
      pin: (id, pinned) => patch([id], { pinned }),
      setUnread: (ids, unread) => patch(ids, { unread }),
    },
  });
  return (
    <div className="lab-chat-public-history-sidebar">
      <ChatConversationSidebar
        conversations={conversations}
        projects={projects}
        currentId={current}
        actions={actions}
        preferences={preferences}
        onPreferencesChange={setPreferences}
        onSelect={(id) => {
          setCurrent(id);
          patch([id], { unread: false });
        }}
        searchOpen={search}
        onSearchOpenChange={setSearch}
      />
      {actions.dialogs}
    </div>
  );
}

function MessageQueuePreview() {
  const [paused, setPaused] = useState(true);
  const [items, setItems] = useState<ChatQueuedMessage[]>([
    { id: "one", text: "检查这两处布局改动。" },
    { id: "two", text: "补充相关的回归测试。" },
  ]);
  const remove = (id: string) =>
    setItems((previous) => previous.filter((item) => item.id !== id));
  return items.length ? (
    <ChatMessageQueue
      items={items}
      paused={paused}
      onResume={() => setPaused(false)}
      onEdit={(id, text) =>
        setItems((previous) =>
          previous.map((item) => (item.id === id ? { ...item, text } : item)),
        )
      }
      onRemove={remove}
      onSteer={remove}
    />
  ) : (
    <p role="status">没有等待发送的消息。</p>
  );
}

const previewVoiceTransport = (): ChatVoiceTransport => ({
  start(events) {
    events.connected();
  },
  stop() {},
  cancel() {},
  retry(events) {
    events.connected();
  },
  setMicrophoneMuted() {},
  setSpeakersMuted() {},
  sendText() {},
});

const previewDictationTransport = (): ChatDictationTransport => ({
  start(events) {
    events.listening();
  },
  stop() {},
});

function VoicePreview({ full = false }: { full?: boolean }) {
  const transport = useMemo(previewVoiceTransport, []);
  const voice = useChatVoiceSession({ transport, autoStopOnUnmount: false });
  return (
    <div className="lab-chat-voice-preview">
      {full ? (
        <ChatVoiceSession voice={voice} title="独立语音预览" />
      ) : (
        <>
          <p role="status">
            阶段：{voice.phase} · {formatChatVoiceDuration(voice.elapsedMs)}
          </p>
          <div className="lab-chat-preview-actions">
            <Button onClick={() => void voice.start({ resetTranscript: true })}>
              开始语音状态机
            </Button>
            <Button variant="secondary" onClick={() => void voice.stop()}>
              结束
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function VoiceButtonPreview() {
  const [phase, setPhase] = useState<ChatVoicePhase>("idle");
  return (
    <div className="lab-chat-preview-actions">
      <ChatVoiceButton
        phase={phase}
        onStart={() => setPhase("active")}
        onCancel={() => setPhase("idle")}
        onStop={() => setPhase("idle")}
      />
      <Button
        variant="secondary"
        onClick={() => setPhase(phase === "idle" ? "starting" : "idle")}
      >
        切换启动阶段
      </Button>
    </div>
  );
}

function VoiceControlsPreview() {
  const [microphoneMuted, setMicrophoneMuted] = useState(false);
  const [speakersMuted, setSpeakersMuted] = useState(false);
  return (
    <ChatVoiceControls
      phase="active"
      microphoneMuted={microphoneMuted}
      speakersMuted={speakersMuted}
      elapsedMs={65200}
      onToggleMicrophone={() => setMicrophoneMuted((value) => !value)}
      onToggleSpeakers={() => setSpeakersMuted((value) => !value)}
      onStop={() => {}}
    />
  );
}

function DictationPreview() {
  const transport = useMemo(previewDictationTransport, []);
  const [transcript, setTranscript] = useState("");
  const dictation = useChatDictation({
    transport,
    onTranscript: (text) =>
      setTranscript((current) => `${current}${current ? " " : ""}${text}`),
  });
  return (
    <div className="lab-chat-preview-actions">
      <ChatComposerDictationButton dictation={dictation} showLabel />
      <p role="status">
        {dictation.phase} · 示例转写：{transcript || "尚未开始"}
      </p>
    </div>
  );
}

function SuggestionsPreview() {
  const [value, setValue] = useState("");
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const suggestions = useChatComposerSuggestions({
    value,
    onValueChange: setValue,
    editorRef,
    commands: [
      {
        id: "status",
        label: "查看示例状态",
        description: "只回调，不发送消息",
        onSelect: () => setValue(""),
      },
    ],
    mentions: [
      { id: "src/app.tsx", label: "src/app.tsx", kind: "file" },
      { id: "src", label: "src", kind: "folder" },
    ],
  });
  return (
    <div className="lab-chat-preview-stack">
      <textarea
        ref={editorRef}
        aria-label="输入 @ 或 /"
        placeholder="输入 @ 或 /"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        {...suggestions.editorProps}
      />
      {suggestions.picker}
    </div>
  );
}

function DurationPreview() {
  return (
    <dl className="lab-chat-duration-preview">
      <div><dt>65 秒</dt><dd>{formatChatVoiceDuration(65_000)}</dd></div>
      <div><dt>1 小时 2 分 5 秒</dt><dd>{formatChatVoiceDuration(3_725_000)}</dd></div>
    </dl>
  );
}

function FloatingDockPreview({
  title,
  initialMode,
  status,
}: {
  title: string;
  initialMode: ChatFloatingDockMode;
  status: ChatFloatingDockStatus;
}) {
  const [mode, setMode] = useState<ChatFloatingDockMode>(initialMode);
  const [draft, setDraft] = useState("");
  const statusLabel =
    status === "running"
      ? "处理中"
      : status === "error"
        ? "执行异常"
        : status === "complete"
          ? "已完成"
          : undefined;
  return (
    <ChatFloatingDock
      mode={mode}
      onModeChange={setMode}
      placement="inline"
      title={title}
      subtitle="示例会话"
      status={status}
      statusLabel={statusLabel}
      peekContent={
        <span>
          {status === "error"
            ? "连接上游超时，点击标题展开查看完整步骤。"
            : status === "running"
              ? "已检查当前窗口，正在整理答复..."
              : "点击标题原地展开完整对话记录与执行细节。"}
        </span>
      }
      composer={
        <ChatComposer
          layout="panel"
          aria-label="悬浮对话输入"
          placeholder="继续输入指令..."
          value={draft}
          onValueChange={setDraft}
          submitDisabled={!draft.trim()}
          onSubmit={(event) => {
            event.preventDefault();
            setDraft("");
            setMode("expanded");
          }}
          trailing={
            <Button type="submit" size="small" variant="primary" disabled={!draft.trim()}>
              发送
            </Button>
          }
        />
      }
    >
      <ChatThread>
        <ChatTurn label="检查批次详情">
          <ChatUserMessage text="检查批次详情是否正常显示" allowEditing={false} />
          <ChatMessage speaker="assistant">
            <ChatTaskRun
              defaultOpen={false}
              status={status === "error" ? "error" : status === "running" ? "running" : "complete"}
              label="已执行 2 个操作 · 用时 4 秒"
            >
              <ChatToolCall kind="image" label="查看屏幕" status="complete" defaultOpen={false}>
                <span>已完成截图与布局核验</span>
              </ChatToolCall>
              <ChatToolCall kind="tool" label="核对批次明细" status="complete" defaultOpen={false}>
                <span>共 6 个文件，1495 条记录校验通过。</span>
              </ChatToolCall>
            </ChatTaskRun>
            {status === "running" ? (
              <ChatThinking label="正在思考..." />
            ) : status === "error" ? (
              <ChatRunNotice status="error">连接上游超时，请重试。</ChatRunNotice>
            ) : (
              <ChatContent appearance="agent" text="批次详情显示正常，6 个文件均已校验通过。" />
            )}
          </ChatMessage>
        </ChatTurn>
      </ChatThread>
    </ChatFloatingDock>
  );
}

function TaskDurationPreview() {
  return (
    <dl className="lab-chat-duration-preview">
      <div><dt>42 秒</dt><dd>{formatChatTaskDuration(42_000)}</dd></div>
      <div><dt>23 分 15 秒</dt><dd>{formatChatTaskDuration(1_395_000)}</dd></div>
      <div><dt>1 小时 2 分 3 秒</dt><dd>{formatChatTaskDuration(3_723_000)}</dd></div>
    </dl>
  );
}
/** Each public preview exercises one capability, never embeds the Chat application. */
export function ChatComponentPreview({
  id,
  values = {},
}: {
  id: string;
  values?: PreviewValues;
}) {
  const label = previewString(
    values,
    "label",
    chatDocs.find((doc) => doc.id === id)?.name ?? "独立组件示例",
  );
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState("one");
  const [expanded, setExpanded] = useState(false);
  const [count, setCount] = useState(2);
  const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);
  const [previewAttachment, setPreviewAttachment] = useState<string | null>(
    null,
  );
  const [extraAttachmentCount, setExtraAttachmentCount] = useState(0);
  const [manyChanges, setManyChanges] = useState(false);
  const [historySearchOpen, setHistorySearchOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [historyActivity, setHistoryActivity] = useState(true);
  const [composerModel, setComposerModel] = useState("standard");
  const [composerEffort, setComposerEffort] = useState("balanced");
  const [composerSpeed, setComposerSpeed] = useState("standard");
  const [showPriority, setShowPriority] = useState(true);
  const [showPinned, setShowPinned] = useState(true);
  const [showScheduled, setShowScheduled] = useState(true);
  const attachments = [
    ...chatAttachmentExamples,
    ...Array.from({ length: extraAttachmentCount }, (_, index) => ({
      ...chatAttachmentExamples[index % chatAttachmentExamples.length],
      id: `extra-image-${index}`,
      name: `example-${index + 3}.png`,
    })),
  ].filter((item) => !removedAttachments.includes(item.id));
  const [voted, setVoted] = useState(false);
  const file: ChatReviewFile = {
    path: "src/example.ts",
    lines: [
      { kind: "remove", text: "const ready = false;", oldLine: 1 },
      { kind: "add", text: "const ready = true;", newLine: 1 },
    ],
    source: "const ready = true;",
  };
  const modelPicker = (
    <ChatComposerModelPicker
      models={[
        { value: "standard", label: "标准模型" },
        { value: "fast", label: "快速模型" },
      ]}
      efforts={[
        { value: "balanced", label: "均衡" },
        { value: "deep", label: "深入" },
      ]}
      model={composerModel}
      effort={composerEffort}
      speed={composerSpeed}
      speedLabel={composerSpeed === "fast" ? "Fast" : "Standard"}
      presets={[
        {
          id: "balanced",
          label: "标准模型 · 均衡",
          description: "Standard",
          onSelect: () => {
            setComposerModel("standard");
            setComposerEffort("balanced");
            setComposerSpeed("standard");
          },
        },
        {
          id: "quick",
          label: "快速模型 · 深入",
          description: "Fast",
          onSelect: () => {
            setComposerModel("fast");
            setComposerEffort("deep");
            setComposerSpeed("fast");
          },
        },
      ]}
      onModelChange={setComposerModel}
      onEffortChange={setComposerEffort}
    />
  );
  let preview: ReactNode;
  switch (id) {
    case "chat-header-actions":
      preview = <ChatHeader title={label} actions={<ChatHeaderActions
        find={{ open: expanded, onToggle: () => setExpanded(!expanded) }}
        review={{ open: Boolean(note), onToggle: () => setNote(note ? "" : "文件审阅已打开") }}
        items={[{ label: "重命名聊天", onSelect: () => setNote("选择了重命名") }]}
      />} />;
      break;
    case "chat-user-message":
      preview = <ChatUserMessage text={note || label} onEdit={setNote} attachments={chatAttachmentExamples.slice(0, 1)} />;
      break;
    case "chat-reply-actions":
      preview = <ChatReplyActions copy={label} allowFeedback onRetry={() => setNote("选择了重试，不发送请求")} />;
      break;
    case "chat-project-dialog":
      preview = <>
        <Button onClick={() => setExpanded(true)}>添加示例项目</Button>
        {expanded && <ChatProjectDialog onClose={() => setExpanded(false)} onCreate={(name) => setNote(`已添加 ${name}`)} />}
      </>;
      break;
    case "chat-command-activity":
      preview = <ChatCommandActivity command="test --example" status="complete" output="检查完成（静态输出）" durationMs={1200} exitCode={0} />;
      break;
    case "chat-image-activity":
      preview = (
        <ChatImageActivity
          defaultOpen
          items={chatAttachmentExamples.slice(0, 2)}
        />
      );
      break;
    case "chat-composer-select":
      preview = <ChatComposerSelect
        label="选择工作环境"
        kind={expanded ? "worktree" : "local"}
        value={expanded ? "worktree" : "local"}
        options={[{ value: "local", label: "本机" }, { value: "worktree", label: "示例工作树" }]}
        onValueChange={(value) => setExpanded(value === "worktree")}
      />;
      break;
    case "chat-plan-proposal":
      preview = <ChatPlanProposal items={[{ id: "inspect", title: "检查现状" }, { id: "verify", title: "验证结果" }]} onApply={() => setNote("选择了实施，不执行命令")} />;
      break;
    case "chat-page":
      preview = (
        <div className="lab-chat-public-page">
          <ChatHeader title={label} />
          <p>标题、内容与输入区域由调用方组合。</p>
        </div>
      );
      break;
    case "chat-header":
      preview = (
        <ChatHeader
          title={label}
          subtitle="project · main"
          leading={
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例返回"
              onClick={() => setNote("已选择返回操作")}
            >
              <ArrowLeft />
            </Button>
          }
          actions={
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例菜单"
              onClick={() => setNote("已选择菜单操作")}
            >
              <MoreHorizontal />
            </Button>
          }
        />
      );
      break;
    case "chat-workspace":
      preview = (
        <>
          <Button onClick={() => setExpanded(!expanded)}>
            {expanded ? "关闭产物面板" : "打开产物面板"}
          </Button>
          <ChatWorkspace
            artifactOpen={expanded}
            artifact={
              expanded ? <ChatArtifactPanel>产物内容</ChatArtifactPanel> : null
            }
          >
            <div>{label}</div>
          </ChatWorkspace>
        </>
      );
      break;
    case "chat-thread":
      preview = (
        <div className="lab-chat-public-thread">
          <ChatThread find={{ open: expanded, onClose: () => setExpanded(false) }}>
            {Array.from({ length: count }, (_, index) => (
              <ChatMessage
                key={index}
                speaker={index % 2 ? "assistant" : "user"}
              >
                {label} {index + 1}
              </ChatMessage>
            ))}
          </ChatThread>
          <Button onClick={() => setExpanded(true)}>在此聊天中查找</Button>
          <Button onClick={() => setCount(count + 1)}>追加示例消息</Button>
        </div>
      );
      break;
    case "chat-message":
      preview = (
        <>
          <ChatMessage speaker={expanded ? "assistant" : "user"}>
            {label}
          </ChatMessage>
          <Button onClick={() => setExpanded(!expanded)}>切换消息角色</Button>
        </>
      );
      break;
    case "chat-content":
      preview = (
        <ChatContent
          appearance="agent"
          text={`${label}\n\n\`\`\`tsx\nconst safe = true;\n\`\`\``}
        />
      );
      break;
    case "chat-response":
      preview = (
        <ChatResponse>
          <h2>{label}</h2>
          <ul>
            <li>安全的 React 内容</li>
            <li>不解释原始 HTML</li>
          </ul>
          <blockquote>组件不包含模型运行时。</blockquote>
        </ChatResponse>
      );
      break;
    case "chat-plan":
      preview = (
        <>
          <ChatPlan
            label={label}
            items={[
              { id: "inspect", title: "检查输入测量", status: "complete" },
              {
                id: "adjust",
                title: "调整窄屏布局",
                detail: expanded
                  ? "尺寸与焦点检查完成"
                  : "只更新宿主提供的状态",
                status: expanded ? "complete" : "running",
              },
              {
                id: "verify",
                title: "运行回归测试",
                status: expanded ? "complete" : "pending",
              },
            ]}
          />
          <Button onClick={() => setExpanded(!expanded)}>
            {expanded ? "重置示例进度" : "标记当前步骤完成"}
          </Button>
        </>
      );
      break;
    case "chat-thinking":
      preview = <ChatThinking paused={expanded} />;
      break;
    case "chat-activity":
      preview = (
        <ChatActivity label={label} defaultOpen>
          <p>这一段内容可以独立折叠。</p>
          <p>实际状态由宿主提供。</p>
        </ChatActivity>
      );
      break;
    case "chat-task-run":
      preview = (
        <ChatTaskRun durationMs={1_395_000} defaultOpen>
          <p>宿主负责执行任务；组件只展示耗时、状态和可折叠内容。</p>
          <ChatExecutionGroup
            label="已读取文件"
            icon={<FileText aria-hidden="true" />}
            defaultOpen
          >
            <ChatToolCall kind="file" label="已读取 AGENTS.md">
              <p>已读取项目约定，继续检查相关文件。</p>
            </ChatToolCall>
          </ChatExecutionGroup>
          <ChatExecutionGroup
            label="运行了命令"
            icon={<SquareTerminal aria-hidden="true" />}
            defaultOpen
          >
            <ChatToolCall
              label={<code>pnpm test -- chat</code>}
              kind="command"
              status="complete"
              defaultOpen
            >
              <ChatCommandOutput
                command="pnpm test -- chat"
                output="4 passed (synthetic)"
                exitCode={0}
              />
            </ChatToolCall>
          </ChatExecutionGroup>
        </ChatTaskRun>
      );
      break;
    case "chat-execution-group":
      preview = (
        <ChatExecutionGroup
          label={label}
          status="complete"
          icon={<SquareTerminal aria-hidden="true" />}
          defaultOpen
        >
          <ChatToolCall
            label={<code>pnpm test -- chat</code>}
            kind="command"
            status="complete"
            defaultOpen
          >
            <ChatCommandOutput
              command="pnpm test -- chat"
              output="4 passed (synthetic)"
              exitCode={0}
            />
          </ChatToolCall>
        </ChatExecutionGroup>
      );
      break;
    case "chat-tool-call":
      preview = (
        <ChatToolCall
          label={
            <>
              {label} <code title="npm test">npm test</code>
            </>
          }
          expandedLabel={`${label} command`}
          kind="command"
          status="complete"
          meta="in 0.2s"
        >
          <ChatCommandOutput
            command="example --check"
            output="Synthetic output only"
            exitCode={0}
          />
        </ChatToolCall>
      );
      break;
    case "chat-exploration":
      preview = (
        <ChatExploration
          steps={[
            { kind: "search", query: label },
            { kind: "read", path: "src/example.ts" },
          ]}
          onOpenFile={(path) => setNote(`选中 ${path}`)}
        />
      );
      break;
    case "chat-tool-details":
      preview = (
        <ChatToolDetails
          sections={[
            { label, format: "code", value: '{"limit": 2}' },
            { label: "结果", value: "找到 2 项" },
          ]}
          metadata={[{ label: "工具", value: "search" }]}
        />
      );
      break;
    case "chat-command-output":
      preview = (
        <ChatCommandOutput
          command={label}
          output="检查完成（静态展示，不执行命令）"
          directory="/workspace/example"
          exitCode={1}
        />
      );
      break;
    case "chat-file-diff":
      preview = (
        <ChatFileDiff
          filename={label}
          lines={[
            { kind: "remove", text: "const ready = false;", oldLine: 1 },
            { kind: "add", text: "const ready = true;", newLine: 1 },
          ]}
        />
      );
      break;
    case "chat-change-summary":
      preview = (
        <>
          <Button
            size="small"
            aria-pressed={manyChanges}
            onClick={() => setManyChanges((shown) => !shown)}
          >
            大量文件（32）
          </Button>
          <ChatChangeSummary
            files={[
              file,
              { ...file, path: "src/useComposerLayout.ts" },
              {
                ...file,
                path: "src/features/chat/attachments/useChatAttachmentImagePreviewLifecycle.ts",
              },
              { ...file, path: "tests/example.ts" },
              ...(manyChanges ? extraChatChangeExamples : []),
            ]}
            label={values.label ? label : undefined}
            onOpenFile={(path) => setNote(`选中 ${path}`)}
            action={
              <Button
                size="small"
                variant="ghost"
                onClick={() => setNote("本地审阅入口；不读取文件。")}
              >
                查看更改
              </Button>
            }
          />
        </>
      );
      break;
    case "chat-file-review":
      preview = (
        <>
          <Button onClick={() => setExpanded(true)}>打开只读文件审阅</Button>
          <ChatFileReview
            file={expanded ? file : null}
            onClose={() => setExpanded(false)}
          />
        </>
      );
      break;
    case "chat-approval":
      preview = (
        <ChatApproval
          title={label}
          description="批准后继续执行该操作。"
          command="example --apply"
          onDecision={(decision) =>
            setNote(`已选择：${decision}`)
          }
        />
      );
      break;
    case "chat-attachments":
      preview = (
        <>
          <Button
            disabled={extraAttachmentCount >= 10}
            onClick={() => setExtraAttachmentCount((count) => count + 1)}
          >
            添加示例图片
          </Button>
          {attachments.length ? (
            <ChatAttachments
              items={attachments}
              onRemove={(itemId) =>
                setRemovedAttachments((ids) => [...ids, itemId])
              }
            />
          ) : (
            <Button onClick={() => setRemovedAttachments([])}>
              恢复示例附件
            </Button>
          )}
        </>
      );
      break;
    case "chat-attachment-preview":
      preview = (
        <>
          <Button
            onClick={() => setPreviewAttachment(chatAttachmentExamples[0].id)}
          >
            打开图片预览
          </Button>
          <ChatAttachmentPreview
            items={chatAttachmentExamples}
            activeId={previewAttachment}
            onActiveIdChange={setPreviewAttachment}
          />
        </>
      );
      break;
    case "chat-follow-ups":
      preview = (
        <ChatFollowUps
          label={label}
          items={[
            {
              id: "tests",
              label: "补充回归测试",
              description: "覆盖输入法状态与窄屏触控",
            },
            {
              id: "explain",
              label: "解释修改差异",
              description: "按文件说明布局调整",
            },
          ]}
          onSelect={(choice) =>
            setNote("已选择“" + choice + "”；仅回调，不自动发送。")
          }
        />
      );
      break;
    case "chat-composer-attachments-menu":
      preview = (
        <ChatComposerAttachmentsMenu
          onChoosePhotos={() => setNote("请求宿主选择照片")}
          onChooseFiles={() => setNote("请求宿主选择文件")}
          onTakePhoto={() => setNote("请求宿主打开相机")}
          onChooseFolder={() => setNote("请求宿主选择文件夹")}
          onTakeScreenshot={() => setNote("请求宿主截取屏幕")}
          onCaptureAppshot={() => setNote("请求宿主截取应用窗口")}
          onChooseRemoteFiles={() => setNote("请求宿主选择远程文件")}
        />
      );
      break;
    case "chat-composer-speed-picker":
      preview = (
        <ChatComposerSpeedPicker
          speeds={[
            { value: "standard", label: "Standard", description: "平衡质量与等待" },
            { value: "fast", label: "Fast", description: "更快响应" },
            { value: "ultrafast", label: "Ultrafast", description: "最低等待" },
          ]}
          value={composerSpeed}
          onValueChange={setComposerSpeed}
        />
      );
      break;
    case "chat-composer-dictation-button":
      preview = <DictationPreview />;
      break;
    case "chat-voice-session":
      preview = <VoicePreview full />;
      break;
    case "chat-voice-button":
      preview = <VoiceButtonPreview />;
      break;
    case "chat-voice-controls":
      preview = <VoiceControlsPreview />;
      break;
    case "chat-voice-waveform":
      preview = (
        <>
          <ChatVoiceWaveform active={!expanded} level={expanded ? 0.9 : 0.25} />
          <Button onClick={() => setExpanded(!expanded)}>切换音量等级</Button>
        </>
      );
      break;
    case "use-chat-voice-session":
      preview = <VoicePreview />;
      break;
    case "use-chat-dictation":
      preview = <DictationPreview />;
      break;
    case "use-chat-composer-suggestions":
      preview = <SuggestionsPreview />;
      break;
    case "format-chat-voice-duration":
      preview = <DurationPreview />;
      break;
    case "format-chat-task-duration":
      preview = <TaskDurationPreview />;
      break;
    case "chat-composer":
      preview = (
        <ChatComposer
          aria-label={label}
          layout="adaptive"
          rows={1}
          placeholder="输入消息…"
          value={draft}
          onValueChange={setDraft}
          onSubmit={(event) => {
            event.preventDefault();
            setNote(`本地提交：${draft}`);
            setDraft("");
          }}
          submitDisabled={!draft.trim()}
          leading={
            <ChatComposerMenu
              label="添加上下文"
              icon={<Plus aria-hidden="true" />}
              align="start"
              items={[{
                label: "插入示例上下文",
                onSelect: () => setDraft((current) => `${current}${current ? "\n" : ""}请检查输入框排版。`),
              }]}
            />
          }
          options={modelPicker}
          footer="输入与草稿"
          trailing={<ChatComposerRunActions canSubmit={Boolean(draft.trim())} />}
        />
      );
      break;
    case "chat-composer-menu":
      preview = (
        <ChatComposerMenu
          label="选择工作环境"
          summary={expanded ? "示例工作树" : "本机"}
          icon={<Folder aria-hidden="true" />}
          align="start"
          items={[
            { label: "本机", onSelect: () => setExpanded(false) },
            { label: "示例工作树", onSelect: () => setExpanded(true) },
          ]}
        />
      );
      break;
    case "chat-composer-model-picker":
      preview = modelPicker;
      break;
    case "chat-message-actions":
      preview = (
        <>
          <p>{label}</p>
          <ChatMessageActions>
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例有帮助"
              aria-pressed={voted}
              onClick={() => setVoted(!voted)}
            >
              <ThumbsUp />
            </Button>
          </ChatMessageActions>
        </>
      );
      break;
    case "chat-artifact-panel":
      preview = (
        <div className="lab-chat-public-artifact">
          <ChatArtifactPanel aria-label={label}>
            <h2>{label}</h2>
            <p>独立的产物展示，不加载外部资源。</p>
          </ChatArtifactPanel>
        </div>
      );
      break;
    case "sandbox-preview":
      preview = (
        <SandboxPreview
          title={label}
          srcDoc={`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'"><p>静态隔离预览</p>`}
        />
      );
      break;
    case "chat-session-navigation":
      preview = (
        <ChatSessionNavigation
          items={Array.from({ length: count }, (_, index) => ({
            id: index === 0 ? "one" : `session-${index}`,
            title: `${label} ${index + 1}`,
            current: selected === (index === 0 ? "one" : `session-${index}`),
          }))}
          onSelect={setSelected}
          onCreate={() => setCount(count + 1)}
        />
      );
      break;
    case "chat-conversation-sidebar":
      preview = <ConversationSidebarPreview />;
      break;
    case "chat-activity-view-button":
      preview = (
        <>
          <ChatActivityViewButton active={historyActivity} needsAttention={expanded} onActiveChange={setHistoryActivity} />
          <Button variant="ghost" aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
            有待处理聊天
          </Button>
        </>
      );
      break;
    case "chat-message-queue":
      preview = <MessageQueuePreview />;
      break;
    case "chat-inline-message-edit":
      preview = <ChatInlineMessageEdit key={count} initialValue={note || "等待编辑的示例消息。"}
        onSubmit={(text) => { setNote(text); setCount(count + 1); }} onCancel={() => setCount(count + 1)} />;
      break;
    case "chat-landing":
      preview = <ChatLanding title={label} description="聊天记录在第一条消息之后创建。"><Button onClick={() => setNote("已聚焦新聊天入口")}>开始聊天</Button></ChatLanding>;
      break;
    case "chat-composer-run-actions":
      preview = <ChatComposer layout="adaptive" value={draft} aria-label="消息" onValueChange={setDraft} submitDisabled={!draft.trim()}
        onSubmit={(event) => { event.preventDefault(); setNote(expanded ? "已加入示例队列" : "已开始示例回复"); setDraft(""); setExpanded(true); }}
        trailing={<ChatComposerRunActions mode={expanded ? "queue" : "send"} canSubmit={Boolean(draft.trim())} onStop={expanded ? () => { setExpanded(false); setNote("已停止示例回复"); } : undefined} />} />;
      break;
    case "chat-history-sidebar": {
      const sessionExamples = [
        {
          title: "构建流水线排查示例",
          description:
            "演示如何排查构建环境与依赖校验失败的日志输出。",
          context: "web",
        },
        {
          title: "多行输入布局示例",
          description:
            "单行保持紧凑，换行后切换上下布局，同时保留草稿和附件状态。",
          context: "main",
        },
        {
          title: "键盘焦点顺序检查",
          description:
            "核对抽屉打开、Escape 关闭以及选中会话后的焦点恢复。",
          context: "main",
        },
        {
          title: "窄屏会话抽屉适配",
          description: "窄屏下用左侧抽屉承载示例会话列表，并保留草稿与附件状态。",
          context: "main",
        },
        {
          title: "版本变更说明草稿",
          description: "汇总示例组件的界面与交互调整，按影响范围整理变更说明。",
          context: "main",
        },
        {
          title: "文档站资源清单核对",
          description: "核对示例文档站点的静态资源引用与未使用文件清单。",
          context: "docs",
        },
      ];
      const items = Array.from({ length: Math.max(count, 6) }, (_, index) => {
        const id = index === 0 ? "one" : `session-${index}`;
        const sample = sessionExamples[index % sessionExamples.length];
        return {
          id,
          title:
            index < sessionExamples.length
              ? sample.title
              : `${label} ${index + 1}`,
          description: sample.description,
          context: sample.context,
          current: selected === id,
          unread: index === 2,
        };
      }).filter((item) =>
        `${item.title} ${item.description} ${item.context}`
          .toLocaleLowerCase("zh-CN")
          .includes(historyQuery.trim().toLocaleLowerCase("zh-CN")),
      );
      preview = (
        <div className="lab-chat-public-history-sidebar">
          <ChatHistorySidebar
            title={label}
            brand={
              <>
                <span>SelfUI</span>
                <ChevronDown aria-hidden="true" />
              </>
            }
            headerActions={
              <>
                <ChatActivityViewButton
                  active={historyActivity}
                  needsAttention={items.some((item) => item.unread)}
                  onActiveChange={setHistoryActivity}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="搜索聊天"
                  aria-expanded={historySearchOpen}
                  onClick={() => setHistorySearchOpen((open) => !open)}
                >
                  <Search aria-hidden="true" />
                </Button>
              </>
            }
            toolbar={
              historySearchOpen ? (
                <label className="sf-chat-history-sidebar-search">
                  <Search aria-hidden="true" />
                  <input
                    aria-label="搜索聊天"
                    placeholder="搜索聊天"
                    value={historyQuery}
                    onChange={(event) => setHistoryQuery(event.target.value)}
                  />
                </label>
              ) : undefined
            }
            groups={[
              {
                id: "priority",
                title: "优先事项",
                actions: (
                  <>
                    <ActionMenu
                      trigger={<SlidersHorizontal aria-hidden="true" />}
                      label="活动视图选项"
                      items={[
                        {
                          kind: "checkbox",
                          label: "优先事项部分",
                          checked: showPriority,
                          onCheckedChange: setShowPriority,
                        },
                        {
                          kind: "checkbox",
                          label: "已置顶",
                          checked: showPinned,
                          onCheckedChange: setShowPinned,
                        },
                        {
                          kind: "checkbox",
                          label: "定时任务",
                          checked: showScheduled,
                          onCheckedChange: setShowScheduled,
                        },
                        { kind: "separator" },
                        {
                          kind: "item",
                          label: "全部标为已读",
                          onSelect: () => setNote("已触发全部标为已读示例"),
                        },
                      ]}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="清除已读聊天"
                      onClick={() => setNote("已触发清除已读聊天示例")}
                    >
                      <Eraser aria-hidden="true" />
                    </Button>
                  </>
                ),
                items: showPriority ? items.slice(0, 2) : [],
              },
              {
                id: "web",
                title: "web",
                icon: <Folder aria-hidden="true" />,
                items: items.slice(historyActivity ? 2 : 0, 5),
              },
              {
                id: "docs",
                title: "docs",
                icon: <Folder aria-hidden="true" />,
                items: items.slice(5),
              },
            ].filter((group) =>
              group.id === "priority" ? historyActivity : group.items.length > 0,
            )}
            onSelect={setSelected}
            onCreate={() => setCount(count + 1)}
            createLabel="新对话"
          />
        </div>
      );
      break;
    }
    case "chat-run-notice":
      preview = (
        <ChatRunNotice
          status="error"
          action={
            <Button onClick={() => setNote("已触发本地重试回调，不执行请求。")}>
              重试回调
            </Button>
          }
        >
          {label}
        </ChatRunNotice>
      );
      break;
    case "chat-file-list":
      preview = (
        <ChatFileList
          items={[
            { path: `${label}.tsx`, detail: "已检查" },
            { path: "example.test.tsx" },
          ]}
          onSelect={(path) => setNote(`已选择 ${path}`)}
        />
      );
      break;
    case "chat-floating-dock": {
      const dockMode = previewString(values, "mode", "expanded") as ChatFloatingDockMode;
      const dockStatus = previewString(values, "status", "running") as ChatFloatingDockStatus;
      preview = (
        <FloatingDockPreview
          key={`${dockMode}-${dockStatus}`}
          title={label}
          initialMode={dockMode}
          status={dockStatus}
        />
      );
      break;
    }
    default:
      return null;
  }
  return (
    <div className="lab-chat-capability-preview" data-public-capability={id}>
      <ChatPage appearance="agent">{preview}</ChatPage>
      {note && (
        <p className="lab-chat-public-note" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
