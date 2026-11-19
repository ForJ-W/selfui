import { chatDocs } from "../../docs/chat";
import { chatAttachmentExamples } from "../../fixtures/chat-attachments";
import { extraChatChangeExamples } from "../../fixtures/chat-changes";
import { useState, type ReactNode } from "react";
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
  ChatComposerSelect,
  ChatPlanProposal,
  ChatThread,
  ChatMessage,
  ChatContent,
  ChatResponse,
  ChatComposer,
  ChatComposerMenu,
  ChatComposerModelPicker,
  ChatComposerRunActions,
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
  Folder,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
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
    case "chat-activity":
      preview = (
        <ChatActivity label={label} defaultOpen>
          <p>这一段内容可以独立折叠。</p>
          <p>实际状态由宿主提供。</p>
        </ChatActivity>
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
            { label: "结果", value: "找到 2 项（演示）" },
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
          description="本地批准回调示例，不执行任何命令。"
          command="example --apply"
          onDecision={(decision) =>
            setNote(`本地决定：${decision}；未执行命令。`)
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
          footer="仅本地输入示例"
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
          title: "修复 WSL AUS Agent 构建失败",
          description:
            "排查 WSL 构建机缺少 linux/arm64 平台的问题，并核对 OneDev OCI 镜像门禁。",
          context: "selfing-net",
        },
        {
          title: "修复输入框的换行布局",
          description:
            "单行保持紧凑，换行后切换上下布局，同时保留草稿和附件状态。",
          context: "main",
        },
        {
          title: "检查侧栏键盘焦点",
          description:
            "核对打开、Escape 关闭、遮罩点击，以及选择会话后的焦点恢复。",
          context: "main",
        },
        {
          title: "优化移动端会话入口",
          description: "窄屏下用左侧抽屉承载会话列表，并保留草稿与附件状态。",
          context: "main",
        },
        {
          title: "整理 0.10.1 发布说明",
          description: "汇总聊天、文档和滚动区域改动，按用户影响整理发布说明。",
          context: "main",
        },
        {
          title: "校对组件使用说明",
          description: "核对文档中的组件用法与预览交互。",
          context: "docs-site",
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
                id: "selfing-net",
                title: "selfing-net",
                icon: <Folder aria-hidden="true" />,
                items: items.slice(historyActivity ? 2 : 0, 5),
              },
              {
                id: "docs-site",
                title: "docs-site",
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
