import { useEffect, useMemo, useRef, useState } from "react";
import { formatBytes } from "@selfui/utils";
import {
  ConfirmDialog,
  Dialog,
  KeyValue,
  type ActionMenuItem,
} from "@selfui/core";
import { MessageCircle } from "lucide-react";
import {
  ChatAttachments,
  ChatComposer,
  ChatComposerAttachmentsMenu,
  ChatComposerModelPicker,
  ChatComposerPlanButton,
  ChatComposerReferences,
  ChatComposerRunActions,
  ChatComposerSelect,
  ChatConversationSidebar,
  ChatFileReview,
  ChatHeader,
  ChatHeaderActions,
  ChatLanding,
  ChatMessageQueue,
  ChatPage,
  ChatPageNotice,
  ChatPlanProposal,
  ChatProjectDialog,
  ChatSidebarToggle,
  ChatThread,
  ChatTurn,
  ChatUserMessage,
  ChatWorkspace,
  chatHistoryDefaults,
  useChatAttachmentImages,
  useChatAttachmentPicker,
  useChatComposerSuggestions,
  useChatConversationActions,
  useChatWorkspaceControls,
  type ChatHistoryPreferences,
  type ChatReplyTimestamp,
} from "@selfui/application";
import { ChatDemoTurn, isDemoFinished } from "./ChatDemoTurn";
import { useChatPreviewFrame } from "./chat-preview-channel";
import {
  demoChangesFor,
  demoFile,
  getChatDemo,
  initialPrompt,
  startChatDemo,
  type ChatScenario,
} from "./chat-demo";
import { demoReplyText } from "./chat-demo-reply";
import { chatCaseMessages, isChatCaseScenario } from "./chat-demo-cases";
import {
  demoSubmitMode,
  latestTurn,
  useChatDemoWorkspace,
  type DemoSession,
  type DemoTurn,
} from "./chat-demo-workspace";
import {
  snapshotChatPreview,
  useChatPreviewStorage,
  type SavedChatPreview,
} from "./chat-preview-store";

const demoModels = [
  { value: "SelfUI", label: "SelfUI" },
  { value: "Assistant", label: "Assistant" },
];
const demoEfforts = ["Low", "Medium", "High", "xhigh", "max"].map((value) => ({
  value,
  label: value,
}));

function formatReplyTimestamp(value?: number): ChatReplyTimestamp | undefined {
  if (value === undefined) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return {
    label: `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`,
    dateTime: date.toISOString(),
    title: date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}
const demoSpeeds = [
  { value: "Standard", label: "Standard", description: "平衡质量与等待" },
  { value: "Fast", label: "Fast", description: "更快响应" },
  { value: "Ultrafast", label: "Ultrafast", description: "最低等待" },
];
const demoMentions = [
  {
    id: "src/app.tsx",
    label: "src/app.tsx",
    kind: "file" as const,
    description: "当前项目中的入口文件",
  },
  {
    id: "packages/application/src",
    label: "packages/application/src",
    kind: "folder" as const,
    description: "SelfUI 公共组件源码目录",
  },
  {
    id: "ui-review",
    label: "ui-review",
    kind: "skill" as const,
    description: "界面审查技能",
  },
  {
    id: "browser",
    label: "browser",
    kind: "app" as const,
    description: "浏览器应用能力",
  },
];
const demoPermissions = [
  {
    value: "ask",
    label: "请求批准",
    description: "编辑外部文件或使用互联网前始终请求批准",
  },
  {
    value: "approve",
    label: "替我审批",
    description: "仅对检测到可能不安全的操作请求批准",
  },
  {
    value: "full-access",
    label: "完全访问",
    description: "无限制访问互联网和电脑上的任何文件",
  },
];
const demoLocations = [
  { value: "Local", label: "本机" },
  { value: "Worktree", label: "新工作树" },
];

const proposedPlan = [
  { id: "inspect", title: "确认现状和验收条件" },
  { id: "design", title: "确定最小改动与回归范围" },
  { id: "verify", title: "实施后检查结果与未覆盖范围" },
];
function exportTranscript(session: DemoSession) {
  return [
    `# ${session.title}`,
    ...session.turns.flatMap((turn) => {
      const demo = getChatDemo(turn.snapshot);
      const draft = (message: Pick<DemoTurn, "text" | "attachments">) =>
        [
          message.text,
          ...message.attachments.map((file) => `- 附件：${file.name}`),
        ]
          .filter(Boolean)
          .join("\n");
      const reply = turn.planOnly
        ? proposedPlan
            .map(({ title }, index) => `${index + 1}. ${title}`)
            .join("\n")
        : isChatCaseScenario(demo.scenario)
          ? chatCaseMessages[demo.scenario]
          : isDemoFinished(demo) ||
              demo.hasPartialReply ||
              demo.view === "streaming"
            ? demoReplyText({
                rich: demo.view === "rich",
                visibleChars: isDemoFinished(demo)
                  ? undefined
                  : demo.streamLength,
              })
            : demo.view === "failed"
              ? "运行失败。"
              : demo.view === "stopped"
                ? "运行已停止。"
                : "尚未完成。";
      return [
        `## 用户\n\n${draft(turn)}`,
        ...turn.steers.map((message) => `## 用户（引导）\n\n${draft(message)}`),
        `## 助手\n\n${reply}`,
      ];
    }),
  ].join("\n\n");
}

type ChatExampleProps = {
  title?: string;
  subtitle?: string;
  initialScenario?: ChatScenario;
  embeddedPreview?: boolean;
  rememberPreview?: boolean;
};

export default function ChatExample(props: ChatExampleProps) {
  const storage = useChatPreviewStorage(Boolean(props.rememberPreview));
  if (!storage.ready)
    return (
      <ChatPage>
        <ChatPageNotice>正在加载聊天记录…</ChatPageNotice>
      </ChatPage>
    );
  return <ChatExampleView {...props} storage={storage} />;
}

function ChatExampleView({
  title = "修复输入框的换行布局",
  subtitle = "chat-ui · main",
  initialScenario = "complete",
  embeddedPreview = false,
  storage,
}: ChatExampleProps & {
  storage: ReturnType<typeof useChatPreviewStorage>;
}) {
  const [speed, setSpeed] = useState(1);
  const host = useChatDemoWorkspace(
    title,
    initialScenario,
    speed,
    storage.store?.initial?.workspace,
  );
  const { session, state } = host;
  const activeTurn = latestTurn(session);
  const demo = getChatDemo(activeTurn?.snapshot ?? startChatDemo("complete"));
  const [dark, setDark] = useState(false);
  const [preferences, setPreferences] = useState<ChatHistoryPreferences>(
    () => storage.store?.initial?.preferences ?? chatHistoryDefaults,
  );
  const [edit, setEdit] = useState<{
    session: string;
    turn: string;
    text: string;
  } | null>(null);
  const [projectOpen, setProjectOpen] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const fileSequence = useRef(0);
  const lastSaved = useRef<string | undefined>(undefined);
  const imageForFile = useChatAttachmentImages(host.allAttachments);
  const workspace = useChatWorkspaceControls({
    conversationId: session.id,
    canFind: Boolean(activeTurn),
    onCreate: () => newChat(),
  });
  const actions = useChatConversationActions({
    conversations: host.chats,
    projects: state.projects,
    commands: { ...host.commands, fork: (id) => fork(id) },
    canFork: (chat) =>
      Boolean(state.sessions.find(({ id }) => id === chat.id)?.turns.length),
    clipboard: {
      copyId: true,
      getTranscript: (chat) => {
        const target = state.sessions.find(({ id }) => id === chat.id);
        if (!target) throw new Error("找不到该聊天。");
        return exportTranscript(target);
      },
    },
  });
  const project = state.projects.find(({ id }) => id === session.projectId);
  const finished = activeTurn && !activeTurn.planOnly && isDemoFinished(demo);
  const currentFiles = activeTurn
    ? demoChangesFor(activeTurn.snapshot.scenario)
    : [];
  const reviewChanges = () => {
    if (workspace.reviewOpen) workspace.closeReview();
    else
      workspace.openReview(
        demoFile,
        demo.view === "files" ? currentFiles : undefined,
      );
  };
  const canSend = Boolean(
    session.draft.text.trim() ||
      session.draft.attachments.length ||
      session.draft.conversationReferences?.length,
  );
  const mode = demoSubmitMode(session);
  const { store, error: storageError, setError: setStorageError } = storage;
  const snapshot =
    store && !storageError
      ? JSON.stringify(snapshotChatPreview(state, preferences))
      : undefined;
  useEffect(() => {
    if (!store || !snapshot || lastSaved.current === snapshot) return;
    const save = () => {
      if (lastSaved.current === snapshot) return;
      lastSaved.current = snapshot;
      void store
        .write(JSON.parse(snapshot) as SavedChatPreview)
        .catch((error) =>
          setStorageError(
            error instanceof Error ? error.message : "无法保存聊天数据。",
          ),
        );
    };
    const timer = window.setTimeout(save, 160);
    window.addEventListener("pagehide", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
    };
  }, [snapshot, store, setStorageError]);
  const selectChat = (id: string) => {
    workspace.reset();
    host.open(id);
  };
  const newChat = (projectId?: string) => {
    workspace.reset();
    host.create(projectId);
    workspace.focusComposer(true);
  };
  const fork = (id: string, turn?: string) => {
    workspace.reset();
    host.fork(id, turn);
    workspace.focusComposer(true);
  };
  const setDraft = (text: string) => {
    host.setDraft(text);
    workspace.focusComposer();
  };
  const addFiles = (files: readonly File[]) => {
    if (!files.length) return;
    const additions = files.map((file) => {
      const { image, previewError } = imageForFile(file);
      return {
        id: `attachment-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${++fileSequence.current}`}`,
        name: file.name,
        detail: previewError
          ? "图片预览不可用"
          : formatBytes(file.size, "zh-CN"),
        image,
      };
    });
    host.setAttachments((current) => [...current, ...additions]);
  };
  const photoPicker = useChatAttachmentPicker(addFiles, {
    accept: "image/*",
    label: "选择照片",
  });
  const filePicker = useChatAttachmentPicker(addFiles, {
    label: "选择文件",
  });
  const cameraPicker = useChatAttachmentPicker(addFiles, {
    accept: "image/*",
    multiple: false,
    capture: "environment",
    label: "拍照",
  });

  const activeChat = host.chats.find(({ id }) => id === session.id);
  const otherSessions = host.chats.filter(
    ({ id, archived }) => id !== session.id && !archived,
  );
  const sessionMenuItems: ActionMenuItem[] = otherSessions.length
    ? [
        {
          kind: "submenu",
          label: "会话",
          icon: <MessageCircle aria-hidden="true" />,
          items: otherSessions.map((chat) => ({
            label: chat.title,
            onSelect: () => {
              host.addConversationReference({ id: chat.id, title: chat.title });
              requestAnimationFrame(() => workspace.composerRef.current?.focus());
            },
          })),
        },
      ]
    : [];
  const picker = useChatComposerSuggestions({
    value: session.draft.text,
    onValueChange: host.setDraft,
    editorRef: workspace.composerRef,
    mentions: demoMentions,
    commands: [
      {
        id: "plan",
        label: session.settings.plan ? "关闭计划模式" : "开启计划模式",
        onSelect: () => {
          host.setDraft("");
          host.setSettings({ plan: !session.settings.plan });
        },
      },
      ...(activeChat
        ? [
            {
              id: "rename",
              label: "重命名聊天",
              onSelect: () => {
                host.setDraft("");
                actions.rename(session.id);
              },
            },
            {
              id: "pin",
              label: session.pinned ? "取消置顶" : "置顶聊天",
              onSelect: () => {
                host.setDraft("");
                actions.run(() =>
                  host.commands.pin!(session.id, !session.pinned),
                );
              },
            },
            {
              id: "fork",
              label: "分支聊天",
              onSelect: () => {
                host.setDraft("");
                fork(session.id);
              },
            },
          ]
        : []),
      {
        id: "status",
        label: "查看聊天状态",
        onSelect: () => {
          host.setDraft("");
          setShowStatus(true);
        },
      },
    ],
  });
  useChatPreviewFrame(
    embeddedPreview,
    {
      scenario: activeTurn ? demo.scenario : "empty",
      canPause: demo.canPause,
      paused: demo.paused,
      speed,
      dark,
    },
    (command) => {
      switch (command.action) {
        case "select":
          workspace.closeReview();
          host.selectFixture(command.scenario);
          break;
        case "pause":
          if (demo.canPause) host.togglePause();
          break;
        case "speed":
          setSpeed((value) => (value === 2 ? 0.5 : value * 2));
          break;
        case "theme":
          setDark((value) => !value);
          break;
      }
    },
  );
  const composer = (
    <ChatComposer
      ref={workspace.composerRef}
      layout="panel"
      value={session.draft.text}
      rows={1}
      placeholder="和 SelfUI 一起工作"
      aria-label="输入消息"
      spellCheck={false}
      {...picker.editorProps}
      onValueChange={(value) => {
        picker.reset();
        host.setDraft(value);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) {
          host.submit();
          workspace.focusComposer(true);
        }
      }}
      onBackgroundSubmit={() => {
        if (canSend) {
          host.submit();
          workspace.focusComposer();
        }
      }}
      onFilesPaste={addFiles}
      onFilesDrop={addFiles}
      submitDisabled={!canSend}
      before={picker.picker}
      queue={
        session.queue.length > 0 ? (
          <ChatMessageQueue
            key={session.id}
            layout="dock"
            paused={session.queuePaused}
            onResume={host.resumeQueue}
            onEdit={host.editQueued}
            onEditingChange={host.setQueueEditing}
            onRemove={host.removeQueued}
            onSteer={host.canSteer ? host.steerQueued : undefined}
            items={session.queue.map((entry) => ({
              id: entry.id,
              text: entry.text,
              attachmentCount: entry.attachments.length,
              previewAttachment: entry.attachments[0],
              attachments:
                entry.attachments.length > 0 ? (
                  <ChatAttachments items={entry.attachments} />
                ) : undefined,
            }))}
          />
        ) : undefined
      }
      references={
        session.draft.conversationReferences?.length ? (
          <ChatComposerReferences
            items={session.draft.conversationReferences}
            onRemove={host.removeConversationReference}
          />
        ) : undefined
      }
      attachments={
        session.draft.attachments.length > 0 ? (
          <ChatAttachments
            items={session.draft.attachments}
            onRemove={(id) =>
              host.setAttachments((items) =>
                items.filter((item) => item.id !== id),
              )
            }
          />
        ) : undefined
      }
      leading={
        <>
          <ChatComposerAttachmentsMenu
            onChoosePhotos={photoPicker.open}
            onChooseFiles={filePicker.open}
            onTakePhoto={cameraPicker.open}
            items={sessionMenuItems}
          />
          <ChatComposerSelect
            label="权限"
            kind={
              session.settings.permissions === "full-access"
                ? "full-access"
                : session.settings.permissions === "approve"
                  ? "guardian"
                  : "restricted"
            }
            summary={
              demoPermissions.find(
                ({ value }) => value === session.settings.permissions,
              )?.label ?? "请求批准"
            }
            description="应如何批准操作？"
            contentClassName="sf-chat-permissions-menu"
            showChevron={false}
            value={session.settings.permissions}
            options={demoPermissions}
            onValueChange={(value) => {
              if (
                value === "ask" ||
                value === "approve" ||
                value === "full-access"
              )
                host.setSettings({ permissions: value });
            }}
          />
          <ChatComposerPlanButton
            active={session.settings.plan}
            onActiveChange={(plan) => host.setSettings({ plan })}
          />
        </>
      }
      options={
        <>
          <ChatComposerModelPicker
            label="模型和推理强度"
            models={demoModels}
            efforts={demoEfforts}
            speeds={demoSpeeds}
            model={session.settings.model}
            effort={session.settings.effort}
            speed={session.settings.speed}
            speedLabel={session.settings.speed}
            speedOptionsLabel="快速模式"
            onSpeedChange={(speed) =>
              host.setSettings({
                speed:
                  speed === "Fast" || speed === "Ultrafast"
                    ? speed
                    : "Standard",
              })
            }
            presets={[
              {
                id: "balanced",
                label: "SelfUI",
                description: "High",
                trailing: "Standard",
                onSelect: () =>
                  host.setSettings({
                    model: "SelfUI",
                    effort: "High",
                    speed: "Standard",
                  }),
              },
              {
                id: "quick",
                label: "SelfUI",
                description: "Medium",
                trailing: "Fast",
                onSelect: () =>
                  host.setSettings({
                    model: "SelfUI",
                    effort: "Medium",
                    speed: "Fast",
                  }),
              },
            ]}
            contextUsage={
              activeTurn && {
                used: session.turns.reduce(
                  (total, turn) =>
                    total +
                    turn.text.length +
                    turn.steers.reduce(
                      (length, steer) => length + steer.text.length,
                      0,
                    ),
                  0,
                ),
                limit: 4096,
                label: "上下文用量",
              }
            }
            onModelChange={(model) => host.setSettings({ model })}
            onEffortChange={(effort) => host.setSettings({ effort })}
            onReset={() =>
              host.setSettings({
                model: "SelfUI",
                effort: "High",
                speed: "Standard",
              })
            }
          />
        </>
      }
      trailing={
        <ChatComposerRunActions
          mode={mode}
          canSubmit={canSend}
          onStop={demo.busy ? host.stop : undefined}
          sendLabel="发送消息"
          stopLabel="停止"
        />
      }
      footerContext={
        session.transient ? (
          <>
            <ChatComposerSelect
              label="选择项目"
              kind="project"
              summary={project?.title ?? "没有项目"}
              value={session.projectId ?? ""}
              options={[
                { value: "", label: "没有项目" },
                ...state.projects.map(({ id, title }) => ({
                  value: id,
                  label: title,
                })),
              ]}
              onValueChange={(id) => host.setProject(id || undefined)}
            />
            <ChatComposerSelect
              label="选择执行位置"
              kind={
                session.settings.location === "Worktree" ? "worktree" : "local"
              }
              value={session.settings.location}
              options={demoLocations}
              onValueChange={(location) =>
                host.setSettings({
                  location: location === "Worktree" ? "Worktree" : "Local",
                })
              }
            />
          </>
        ) : undefined
      }
    />
  );
  return (
    <>
      <ChatPage
        appearance="agent"
        role="region"
        aria-label="SelfUI Chat"
        sessionKey={session.id}
        {...workspace.pageProps}
        notice={
          storageError && (
            <ChatPageNotice status="error">{storageError}</ChatPageNotice>
          )
        }
        data-theme={dark ? "dark" : "light"}
        data-paused={demo.paused}
        sidebar={
          <ChatConversationSidebar
            conversations={host.chats}
            projects={state.projects}
            currentId={session.id}
            viewSwitcherLabel="切换 SelfUI 工作台视图"
            {...workspace.sidebarProps}
            actions={actions}
            preferences={preferences}
            onPreferencesChange={setPreferences}
            onSelect={selectChat}
            onCreate={newChat}
            onAddProject={() => setProjectOpen(true)}
          />
        }
      >
        <ChatWorkspace
          artifactOpen={embeddedPreview && workspace.reviewOpen}
          artifact={
            <ChatFileReview {...workspace.reviewProps} dock={embeddedPreview} />
          }
          onFilesDrop={addFiles}
        >
          <ChatHeader
            title={session.title}
            subtitle={
              session.temporary
                ? "临时聊天 · 不写入历史"
                : session.archived
                  ? "已归档"
                  : session.transient
                    ? undefined
                    : embeddedPreview
                      ? `${project?.title ?? "没有项目"} · ${session.settings.location === "Worktree" ? "工作树" : "main"}`
                      : subtitle
            }
            leading={<ChatSidebarToggle {...workspace.sidebarToggle} />}
            actions={
              (activeTurn || activeChat) && (
                <ChatHeaderActions
                  find={workspace.findToggle}
                  review={
                    activeTurn && {
                      open: workspace.reviewOpen,
                      disabled: !finished || !currentFiles.length,
                      onToggle: reviewChanges,
                      label: "查看文件差异",
                    }
                  }
                  items={activeChat && actions.itemsFor(activeChat)}
                />
              )
            }
          />
          {activeTurn ? (
            <>
              <ChatThread
                key={session.id}
                initialPosition={
                  session.turns.length > 1 || demo.busy || demo.view === "files"
                    ? "end"
                    : "start"
                }
                find={workspace.find}
              >
                {session.turns.map((turn, index) => {
                  const recent = index === session.turns.length - 1;
                  const turnDemo = recent ? demo : getChatDemo(turn.snapshot);
                  const files = demoChangesFor(turn.snapshot.scenario);
                  const editable = !demo.busy;
                  const onEdit = (text: string) => {
                    if (recent) host.editTurn(session.id, turn.id, text);
                    else setEdit({ session: session.id, turn: turn.id, text });
                  };
                  return (
                    <ChatTurn
                      key={`${turn.id}-${turn.revision}`}
                      label={recent ? "当前对话" : "先前的对话"}
                    >
                      <ChatUserMessage
                        text={turn.text}
                        attachments={turn.attachments}
                        references={turn.conversationReferences}
                        onEdit={onEdit}
                        allowEditing={editable}
                        timestamp={formatReplyTimestamp(
                          turn.createdAt ?? session.updatedAt,
                        )}
                      />
                      {turn.steers.map((message) => (
                        <ChatUserMessage
                          key={message.id}
                          text={message.text}
                          attachments={message.attachments}
                          references={message.conversationReferences}
                          steeringLabel="引导消息"
                          timestamp={formatReplyTimestamp(message.createdAt)}
                        />
                      ))}
                      {turn.planOnly ? (
                        <ChatPlanProposal
                          items={proposedPlan}
                          applyDisabled={mode !== "send"}
                          onApply={
                            recent
                              ? () => host.submit("请实施此计划。", true)
                              : undefined
                          }
                        />
                      ) : (
                        <ChatDemoTurn
                          demo={turnDemo}
                          changedFiles={files}
                          openFile={(file) =>
                            workspace.openReview(
                              file,
                              turnDemo.view === "files" ? files : undefined,
                            )
                          }
                          onRetry={
                            recent ? () => host.runAgain(turn.id) : undefined
                          }
                          onDeny={recent ? host.deny : undefined}
                          onApprove={
                            recent
                              ? (decision) => host.runAgain(turn.id, decision)
                              : undefined
                          }
                          onFork={() => fork(session.id, turn.id)}
                          onSuggestion={recent ? setDraft : undefined}
                          current={recent}
                          timestamp={formatReplyTimestamp(
                            turn.createdAt ?? session.updatedAt,
                          )}
                        />
                      )}
                    </ChatTurn>
                  );
                })}
              </ChatThread>
              {composer}
            </>
          ) : (
            <ChatLanding
              title="接下来要做什么？"
              description="开始新任务，或从历史会话继续。"
            >
              {composer}
            </ChatLanding>
          )}
          {photoPicker.input}
          {filePicker.input}
          {cameraPicker.input}
        </ChatWorkspace>
      </ChatPage>
      {actions.dialogs}
      <ConfirmDialog
        open={Boolean(edit)}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
        title="从这条消息重新开始？"
        description="重新发送会替换这条消息，并移除本聊天中它之后的消息。需要保留原记录时，可先分支聊天。"
        confirmLabel="重新发送"
        onConfirm={async () => {
          if (edit) host.editTurn(edit.session, edit.turn, edit.text);
        }}
      />
      {projectOpen && (
        <ChatProjectDialog
          description="创建聊天分组，用于整理相关会话。"
          onClose={() => setProjectOpen(false)}
          validate={(name) =>
            state.projects.some(
              ({ title }) =>
                title.toLocaleLowerCase() === name.toLocaleLowerCase(),
            )
              ? "已存在同名项目。"
              : undefined
          }
          onCreate={(name) => {
            host.addProject(name);
            setPreferences((current) => ({
              ...current,
              activity: false,
              grouping: "project",
            }));
          }}
        />
      )}
      <Dialog open={showStatus} onOpenChange={setShowStatus} title="聊天状态">
        <KeyValue
          items={[
            { label: "聊天 ID", value: session.id },
            { label: "项目", value: project?.title ?? "没有项目" },
            {
              label: "模型 / 推理强度 / 速度",
              value: `${session.settings.model} / ${session.settings.effort} / ${session.settings.speed}`,
            },
            { label: "模式", value: session.settings.plan ? "计划" : "普通" },
            { label: "等待发送", value: `${session.queue.length} 条` },
          ]}
        />
      </Dialog>
    </>
  );
}
