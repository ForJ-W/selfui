import {
  componentDocs,
  docById,
  collectionForDoc,
  type ComponentDoc,
} from "../docs";

import type { FeaturePreview } from "./preview-request";

export type ApplicationId = "ai-agent" | "authentication" | "account";
export type ApplicationFeature = {
  id: string;
  name: string;
  summary: string;
  preview: FeaturePreview;
  componentIds: readonly string[];
  toolIds: readonly string[];
  composition: string;
};
export type ApplicationDefinition = {
  id: ApplicationId;
  name: string;
  summary: string;
  features: readonly ApplicationFeature[];
};

/** Applications only reference independently registered public capabilities. */
export const applications: readonly ApplicationDefinition[] = [
  {
    id: "ai-agent",
    name: "AI-Agent",
    summary: "以公共对话组件组合智能体交互，不包含模型或工具执行运行时。",
    features: [
      {
        id: "chat",
        name: "Chat",
        summary: "语音/听写、已归档分组、临时聊天、@ 提及、模型菜单内速度档位、历史搜索、消息排队与 Codex 风格任务时间线示例。完整预览只在浏览器保留聊天文字，不连接模型或执行命令。",
        preview: "chat",
        componentIds: [
          "chat-page",
          "chat-header",
          "chat-header-actions",
          "chat-workspace",
          "chat-session-navigation",
          "chat-history-sidebar",
          "chat-conversation-sidebar",
          "chat-project-dialog",
          "chat-activity-view-button",
          "chat-landing",
          "chat-thread",
          "chat-message",
          "chat-user-message",
          "chat-reply-actions",
          "chat-content",
          "chat-response",
          "chat-follow-ups",
          "chat-activity",
          "chat-task-run",
          "chat-execution-group",
          "chat-plan",
          "chat-plan-proposal",
          "chat-tool-call",
          "chat-command-output",
          "chat-command-activity",
          "chat-file-diff",
          "chat-change-summary",
          "chat-file-review",
          "chat-artifact-panel",
          "chat-approval",
          "chat-attachments",
          "chat-attachment-preview",
          "chat-composer",
          "chat-composer-menu",
          "chat-composer-select",
          "chat-composer-model-picker",
          "chat-composer-speed-picker",
          "chat-composer-attachments-menu",
          "chat-composer-dictation-button",
          "chat-composer-run-actions",
          "chat-voice-session",
          "chat-voice-button",
          "chat-voice-controls",
          "chat-voice-waveform",
          "chat-message-queue",
          "chat-inline-message-edit",
          "chat-message-actions",
          "chat-run-notice",
          "chat-exploration",
          "chat-tool-details",
          "button",
          "action-menu",
          "copy-value",
          "tabs",
          "select",
          "dialog",
          "key-value",
          "code-block",
          "scroll-area",
          "textarea",
        ],
        toolIds: [
          "format-bytes",
          "use-chat-voice-session",
          "use-chat-dictation",
          "use-chat-composer-suggestions",
          "format-chat-voice-duration",
          "format-chat-task-duration",
        ],
        composition: `const actions = useChatConversationActions({ conversations, projects, commands });
const workspace = useChatWorkspaceControls({ conversationId: currentId, canFind: true, onCreate: createSession });
const voice = useChatVoiceSession({ transport: voiceTransport, availability });
const dictation = useChatDictation({ transport: dictationTransport, onTranscript: appendDraft });
const suggestions = useChatComposerSuggestions({ value: draft, onValueChange: setDraft, editorRef: workspace.composerRef, commands, mentions });

<ChatPage
  appearance="agent"
  {...workspace.pageProps}
  sidebar={
    <ChatConversationSidebar
      conversations={conversations}
      projects={projects}
      currentId={currentId}
      actions={actions}
      preferences={preferences}
      onPreferencesChange={setPreferences}
      onSelect={openSession}
      onCreate={createSession}
      {...workspace.sidebarProps}
    />
  }
>
  <ChatWorkspace
    artifactOpen={workspace.reviewOpen}
    artifact={<ChatFileReview {...workspace.reviewProps} dock />}
  >
    <ChatHeader title={title} subtitle={project}
      leading={<ChatSidebarToggle {...workspace.sidebarToggle} />}
      actions={<ChatHeaderActions find={workspace.findToggle} items={actions.itemsFor(current)} />}
    />
    <ChatThread find={workspace.find}>
      <ChatUserMessage text={prompt} attachments={attachments} onEdit={editMessage} />
      <ChatMessage speaker="assistant">
        <ChatTaskRun durationMs={task.elapsedMs} status={status}>
          <p>{summary}</p>
          <ChatExecutionGroup label="已读取文件运行了命令">
            <ChatToolCall kind="file" label={<>已读取 <code>AGENTS.md</code></>}>
              {fileDetail}
            </ChatToolCall>
            <ChatCommandActivity command={command} output={toolOutput} status={status} exitCode={exitCode} />
          </ChatExecutionGroup>
        </ChatTaskRun>
        <ChatContent appearance="agent" text={reply} />
        <ChatChangeSummary files={changes} onOpenFile={openFile} />
        <ChatFollowUps items={suggestions} onSelect={fillDraft} />
      </ChatMessage>
    </ChatThread>
    <ChatComposer
      aria-label="输入消息"
      layout="adaptive"
      value={draft}
      onValueChange={setDraft}
      {...suggestions.editorProps}
      options={
        <ChatComposerModelPicker
          models={models} efforts={efforts} model={model} effort={effort}
          speeds={speeds} speed={speed} speedLabel={speedLabel}
          presets={recentPresets} onSpeedChange={setSpeed}
          onModelChange={setModel} onEffortChange={setEffort}
        />
      }
      before={<>
        {suggestions.picker}
        <ChatMessageQueue items={queued} paused={queuePaused} onResume={resume} />
      </>}
      submitDisabled={!draft.trim()}
      trailing={<>
        <ChatComposerDictationButton dictation={dictation} disabled={voice.phase !== "idle"} />
        <ChatComposerRunActions
          mode={submitMode}
          canSubmit={!!draft.trim()}
          onStop={busy ? stop : undefined}
          voice={{ phase: voice.phase, onStart: voice.start, onCancel: voice.cancel, onStop: voice.stop, onRetry: voice.retry }}
        />
      </>}
      onSubmit={(event) => {
        event.preventDefault();
        submit(draft, submitMode);
      }}
      onBackgroundSubmit={() => submit(draft, "background")}
    />
  </ChatWorkspace>
</ChatPage>
{actions.dialogs}`,
      },
    ],
  },
  {
    id: "authentication",
    name: "Authentication",
    summary: "用公共认证组件组合登录和身份认证设置页面。",
    features: [
      {
        id: "sign-in",
        name: "SignIn",
        summary: "用户名与密码输入、密码可见性切换和本地错误恢复。",
        preview: "auth",
        componentIds: [
          "auth-layout",
          "auth-divider",
          "password-input",
          "auth-error",
          "button",
          "input",
          "field",
        ],
        toolIds: [],
        composition: `<AuthLayout name="Example" logo="/favicon.svg" title="登录">
  <form onSubmit={signIn}>
    <Field label="用户名" htmlFor="username">
      <Input id="username" autoComplete="username" />
    </Field>
    <Field label="密码" htmlFor="password">
      <PasswordInput id="password" autoComplete="current-password" />
    </Field>
    <Button type="submit" variant="primary">登录</Button>
  </form>
  <AuthDivider />
  {error && <AuthError message={error} onRetry={retry} />}
</AuthLayout>`,
      },
      {
        id: "settings",
        name: "Settings",
        summary: "OIDC 设置、加载/提交状态与连接验证展示。",
        preview: "settings",
        componentIds: [
          "authentication-settings",
          "page-header",
          "password-input",
          "confirm-dialog",
          "loading-rows",
          "error-notice",
          "field",
          "input",
          "select",
          "checkbox",
          "button",
          "badge",
          "copy-value",
        ],
        toolIds: ["toast"],
        composition: `<AuthenticationSettings actions={hostActions} />`,
      },
    ],
  },
  {
    id: "account",
    name: "Account",
    summary: "用公共账户组件组合资料、安全与第三方账号设置。",
    features: [
      {
        id: "settings",
        name: "Settings",
        summary: "资料展示、修改密码、第三方账号连接和退出交互的本地演示。",
        preview: "account",
        componentIds: [
          "account-settings",
          "account-password-dialog",
          "account-oauth-dialog",
          "page-header",
          "avatar",
          "badge",
          "dialog",
          "field",
          "input",
          "button",
        ],
        toolIds: ["account-access-label", "toast"],
        composition: `<AccountSettings identity={identity} password={passwordActions} oauth={oauthActions} loggingOut={loggingOut} onLogout={logout} />`,
      },
    ],
  },
];

export function validateApplications(
  definitions: readonly ApplicationDefinition[],
  docs: readonly ComponentDoc[] = componentDocs,
) {
  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const errors: string[] = [];
  const appIds = new Set<string>();
  for (const app of definitions) {
    if (appIds.has(app.id)) errors.push(`Duplicate application: ${app.id}`);
    appIds.add(app.id);
    const features = new Set<string>();
    for (const feature of app.features) {
      if (features.has(feature.id))
        errors.push(`Duplicate feature: ${app.id}/${feature.id}`);
      features.add(feature.id);
      for (const [ids, kind] of [
        [feature.componentIds, "components"],
        [feature.toolIds, "tools"],
      ] as const) {
        if (new Set(ids).size !== ids.length)
          errors.push(`Duplicate references: ${app.id}/${feature.id}/${kind}`);
        for (const id of ids) {
          const doc = byId.get(id);
          if (!doc)
            errors.push(
              `Missing public capability: ${app.id}/${feature.id} → ${id}`,
            );
          else if (collectionForDoc(doc) !== kind)
            errors.push(`Wrong public kind: ${app.id}/${feature.id} → ${id}`);
        }
      }
    }
  }
  return errors;
}

export const applicationById = new Map<string, ApplicationDefinition>(
  applications.map((app) => [app.id, app]),
);
export function featureById(applicationId: string, featureId: string) {
  return applicationById
    .get(applicationId)
    ?.features.find((feature) => feature.id === featureId);
}
export function featuresUsingCapability(id: string) {
  return applications.flatMap((application) =>
    application.features
      .filter((feature) =>
        [...feature.componentIds, ...feature.toolIds].includes(id),
      )
      .map((feature) => ({ application, feature })),
  );
}
export function capabilitiesForFeature(
  feature: ApplicationFeature,
  kind: "components" | "tools",
) {
  return (kind === "components" ? feature.componentIds : feature.toolIds).map(
    (id) => {
      const doc = docById.get(id);
      if (!doc || collectionForDoc(doc) !== kind)
        throw new Error(`Unregistered public capability: ${id}`);
      return doc;
    },
  );
}
