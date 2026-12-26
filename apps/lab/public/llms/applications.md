# SelfUI Application Compositions

> Version: `1.1.47` · Web Applications: https://selfui.shenmo.club/#/application

Application examples demonstrate how host applications compose public SelfUI capabilities while keeping APIs, authentication runtimes, permissions, routing, and persistence in host code.

## AI-Agent (`ai-agent`)

以公共对话组件组合智能体交互，不包含模型或工具执行运行时。

### AI-Agent / Chat

Route: https://selfui.shenmo.club/#/application/ai-agent/chat

语音/听写、已归档分组、临时聊天、@ 提及、模型菜单内速度档位、历史搜索、消息排队与 Codex 风格任务时间线。

**Referenced Components (60)**: ChatPage (`chat-page`), ChatHeader (`chat-header`), ChatHeaderActions (`chat-header-actions`), ChatWorkspace (`chat-workspace`), ChatSessionNavigation (`chat-session-navigation`), ChatHistorySidebar (`chat-history-sidebar`), ChatConversationSidebar (`chat-conversation-sidebar`), ChatProjectDialog (`chat-project-dialog`), ChatActivityViewButton (`chat-activity-view-button`), ChatLanding (`chat-landing`), ChatThread (`chat-thread`), ChatMessage (`chat-message`), ChatUserMessage (`chat-user-message`), ChatReplyActions (`chat-reply-actions`), ChatContent (`chat-content`), ChatResponse (`chat-response`), ChatFollowUps (`chat-follow-ups`), ChatActivity (`chat-activity`), ChatTaskRun (`chat-task-run`), ChatExecutionGroup (`chat-execution-group`), ChatPlan (`chat-plan`), ChatPlanProposal (`chat-plan-proposal`), ChatToolCall (`chat-tool-call`), ChatCommandOutput (`chat-command-output`), ChatCommandActivity (`chat-command-activity`), ChatFileDiff (`chat-file-diff`), ChatChangeSummary (`chat-change-summary`), ChatFileReview (`chat-file-review`), ChatArtifactPanel (`chat-artifact-panel`), ChatApproval (`chat-approval`), ChatAttachments (`chat-attachments`), ChatAttachmentPreview (`chat-attachment-preview`), ChatComposer (`chat-composer`), ChatComposerMenu (`chat-composer-menu`), ChatComposerSelect (`chat-composer-select`), ChatComposerModelPicker (`chat-composer-model-picker`), ChatComposerSpeedPicker (`chat-composer-speed-picker`), ChatComposerAttachmentsMenu (`chat-composer-attachments-menu`), ChatComposerDictationButton (`chat-composer-dictation-button`), ChatComposerRunActions (`chat-composer-run-actions`), ChatVoiceSession (`chat-voice-session`), ChatVoiceButton (`chat-voice-button`), ChatVoiceControls (`chat-voice-controls`), ChatVoiceWaveform (`chat-voice-waveform`), ChatMessageQueue (`chat-message-queue`), ChatInlineMessageEdit (`chat-inline-message-edit`), ChatMessageActions (`chat-message-actions`), ChatRunNotice (`chat-run-notice`), ChatExploration (`chat-exploration`), ChatToolDetails (`chat-tool-details`), Button (`button`), ActionMenu (`action-menu`), CopyValue (`copy-value`), Tabs (`tabs`), Select (`select`), Dialog (`dialog`), KeyValue (`key-value`), CodeBlock (`code-block`), ScrollArea (`scroll-area`), Textarea (`textarea`)

**Referenced Hooks & Tools (6)**: formatBytes (`format-bytes`), useChatVoiceSession (`use-chat-voice-session`), useChatDictation (`use-chat-dictation`), useChatComposerSuggestions (`use-chat-composer-suggestions`), formatChatVoiceDuration (`format-chat-voice-duration`), formatChatTaskDuration (`format-chat-task-duration`)

#### Canonical Composition

```tsx
const actions = useChatConversationActions({ conversations, projects, commands });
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
        <ChatContent format="markdown" text={reply} streaming={isReceivingReply} />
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
{actions.dialogs}
```

## Authentication (`authentication`)

用公共认证组件组合登录和身份认证设置页面。

### Authentication / SignIn

Route: https://selfui.shenmo.club/#/application/authentication/sign-in

用户名与密码输入、密码可见性切换和本地错误恢复。

**Referenced Components (7)**: AuthLayout (`auth-layout`), AuthDivider (`auth-divider`), PasswordInput (`password-input`), AuthError (`auth-error`), Button (`button`), Input (`input`), Field (`field`)

**Referenced Hooks & Tools (0)**: None

#### Canonical Composition

```tsx
<AuthLayout name="Example" logo="/favicon.svg" title="登录">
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
</AuthLayout>
```

### Authentication / Settings

Route: https://selfui.shenmo.club/#/application/authentication/settings

OIDC 设置、加载/提交状态与连接验证展示。

**Referenced Components (13)**: AuthenticationSettings (`authentication-settings`), PageHeader (`page-header`), PasswordInput (`password-input`), ConfirmDialog (`confirm-dialog`), LoadingRows (`loading-rows`), ErrorNotice (`error-notice`), Field (`field`), Input (`input`), Select (`select`), Checkbox (`checkbox`), Button (`button`), Badge (`badge`), CopyValue (`copy-value`)

**Referenced Hooks & Tools (1)**: ToastProvider / useToast (`toast`)

#### Canonical Composition

```tsx
<AuthenticationSettings actions={hostActions} />
```

## Account (`account`)

用公共账户组件组合资料、安全与第三方账号设置。

### Account / Settings

Route: https://selfui.shenmo.club/#/application/account/settings

资料展示、修改密码、第三方账号连接和退出交互的本地演示。

**Referenced Components (10)**: AccountSettings (`account-settings`), AccountPasswordDialog (`account-password-dialog`), AccountOAuthDialog (`account-oauth-dialog`), PageHeader (`page-header`), Avatar (`avatar`), Badge (`badge`), Dialog (`dialog`), Field (`field`), Input (`input`), Button (`button`)

**Referenced Hooks & Tools (2)**: accountAccessLabel (`account-access-label`), ToastProvider / useToast (`toast`)

#### Canonical Composition

```tsx
<AccountSettings identity={identity} password={passwordActions} oauth={oauthActions} loggingOut={loggingOut} onLogout={logout} />
```
