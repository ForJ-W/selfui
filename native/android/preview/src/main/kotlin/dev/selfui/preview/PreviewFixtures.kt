package dev.selfui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIAuthDivider
import dev.selfui.core.SelfUIAuthError
import dev.selfui.core.SelfUIAuthLayout
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIConfinedPreview
import dev.selfui.core.SelfUIPreviewOnly
import dev.selfui.core.SelfUIPreviewOverlayHost
import dev.selfui.core.SelfUITextField
import dev.selfui.core.SelfUITheme
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

internal enum class PreviewFixture(val id: String) {
    Button("button"), SignIn("sign-in"), Input("input"), Switch("switch"),
    Checkbox("checkbox"), CheckboxField("checkbox-field"), Badge("badge"), Tag("tag"),
    Avatar("avatar"), EmptyState("empty-state"), KeyValue("key-value"), Statistic("statistic"),
    Progress("progress"), Meter("meter"), AuthSettings("auth-settings"),
    AccountSettings("account-settings"), Chat("chat"),
    Textarea("textarea"), Field("field"), SearchField("search-field"), Card("card"), PageHeader("page-header"),
    LoadingRows("loading-rows"), ErrorNotice("error-notice"), Timeline("timeline"), CapabilityStatusList("capability-status-list"),
    Table("table"), AuthLayout("auth-layout"), AuthDivider("auth-divider"), PasswordInput("password-input"),
    AuthProgress("auth-progress"), AuthError("auth-error"), LoadState("load-state"), Toolbar("toolbar"),
    CheckboxGroup("checkbox-group"), Breadcrumbs("breadcrumbs"), Pagination("pagination"), NavGroup("nav-group"), SegmentedControl("segmented-control"),
    Tabs("tabs"), ResourceList("resource-list"), PageTransition("page-transition"), ErrorBoundary("error-boundary"),
    ChatHeader("chat-header"), ChatUserMessage("chat-user-message"), ChatThread("chat-thread"),
    ChatMessage("chat-message"), ChatContent("chat-content"), ChatResponse("chat-response"),
    ChatThinking("chat-thinking"), ChatPlan("chat-plan"), ChatActivity("chat-activity"),
    ChatCommandOutput("chat-command-output"), ChatRunNotice("chat-run-notice"), ChatVoiceWaveform("chat-voice-waveform"),
    ChatApproval("chat-approval"), ChatMessageQueue("chat-message-queue"), ChatComposer("chat-composer"),
    Select("select"), DateField("date-field"), Dialog("dialog"), ConfirmDialog("confirm-dialog"), ActionMenu("action-menu"),
    ScrollArea("scroll-area"), FormDialog("form-dialog"), SecretDialog("secret-dialog"), AccountPasswordDialog("account-password-dialog"),
    AccountOAuthDialog("account-oauth-dialog"), CopyValue("copy-value"), CodeBlock("code-block"), AppShell("app-shell"),
    ChatWorkspace("chat-workspace"), ChatHeaderActions("chat-header-actions"), ChatReplyActions("chat-reply-actions"),
    ChatCommandActivity("chat-command-activity"), ChatImageActivity("chat-image-activity"), ChatPlanProposal("chat-plan-proposal"),
    ChatFollowUps("chat-follow-ups"), ChatTaskRun("chat-task-run"), ChatExecutionGroup("chat-execution-group"),
    ChatToolCall("chat-tool-call"), ChatExploration("chat-exploration"), ChatToolDetails("chat-tool-details"),
    ChatFileDiff("chat-file-diff"), ChatChangeSummary("chat-change-summary"), ChatFileReview("chat-file-review"),
    SandboxPreview("sandbox-preview"),
    ChatProjectDialog("chat-project-dialog"), ChatComposerSelect("chat-composer-select"), ChatAttachments("chat-attachments"),
    ChatAttachmentPreview("chat-attachment-preview"), ChatVoiceSession("chat-voice-session"), ChatVoiceButton("chat-voice-button"),
    ChatVoiceControls("chat-voice-controls"), ChatComposerDictationButton("chat-composer-dictation-button"), ChatComposerAttachmentsMenu("chat-composer-attachments-menu"),
    ChatComposerSpeedPicker("chat-composer-speed-picker"), ChatComposerMenu("chat-composer-menu"), ChatComposerModelPicker("chat-composer-model-picker"),
    ChatComposerRunActions("chat-composer-run-actions"), ChatInlineMessageEdit("chat-inline-message-edit"), ChatLanding("chat-landing"),
    ChatMessageActions("chat-message-actions"), ChatArtifactPanel("chat-artifact-panel"), ChatSessionNavigation("chat-session-navigation"),
    ChatHistorySidebar("chat-history-sidebar"), ChatActivityViewButton("chat-activity-view-button"), ChatConversationSidebar("chat-conversation-sidebar"),
    ChatFileList("chat-file-list"),
    Affix("affix"),
    Autocomplete("autocomplete"),
    Carousel("carousel"),
    CodeEditor("code-editor"),
    Collapse("collapse"),
    ColorSwatchGroup("color-swatch-group"),
    DataTable("data-table"),
    Disclosure("disclosure"),
    FeedbackProvider("feedback-provider"),
    FileDropzone("file-dropzone"),
    FilePicker("file-picker"),
    GradientText("gradient-text"),
    Icon("icon"),
    ImageViewer("image-viewer"),
    InfiniteList("infinite-list"),
    InlineAlert("inline-alert"),
    NumberField("number-field"),
    PageLoading("page-loading"),
    Popover("popover"),
    RadioGroup("radio-group"),
    ResultState("result-state"),
    SelectedFiles("selected-files"),
    Skeleton("skeleton"),
    Slider("slider"),
    Spinner("spinner"),
    Surface("surface"),
    TagInput("tag-input"),
    TextField("text-field"),
    ThemeModeButton("theme-mode-button"),
    ToastProvider("toast-provider"),
    Tooltip("tooltip"),
    AppShellAccountPanel("app-shell-account-panel"),
    DataWorkspace("data-workspace"),
    FormGrid("form-grid"),
    InlineNote("inline-note"),
    MetadataSummary("metadata-summary"),
    RecordList("record-list"),
    RecordRow("record-row"),
    ResourceBrowserLayout("resource-browser-layout"),
    ResourceIcon("resource-icon"),
    ResourcePreview("resource-preview"),
    ResourceWorkspace("resource-workspace"),
    AuthLoadingScreen("auth-loading-screen"),
    ChatActivityIcon("chat-activity-icon"),
    ChatComposerPlanButton("chat-composer-plan-button"),
    ChatComposerReferences("chat-composer-references"),
    ChatMarkdown("chat-markdown"),
    ChatPageNotice("chat-page-notice"),
    ChatRetryButton("chat-retry-button"),
    ChatSidebarToggle("chat-sidebar-toggle"),
    ChatTurn("chat-turn"),
    ChatVoiceStartIcon("chat-voice-start-icon");

    companion object {
        fun fromId(id: String?): PreviewFixture? = entries.firstOrNull { it.id == id }
    }
}

@OptIn(SelfUIPreviewOnly::class)
@Composable
internal fun PreviewConfinedHost(content: @Composable () -> Unit) {
    var overlayRenderer by remember { mutableStateOf<(@Composable () -> Unit)?>(null) }
    Box(modifier = Modifier.fillMaxSize()) {
        SelfUIConfinedPreview(
            host = SelfUIPreviewOverlayHost { _, overlayContent ->
                SideEffect { overlayRenderer = overlayContent }
                DisposableEffect(Unit) { onDispose { overlayRenderer = null } }
            },
            content = content,
        )
        overlayRenderer?.let { overlay ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.42f))
                    .padding(20.dp),
                contentAlignment = Alignment.Center,
            ) {
                overlay()
            }
        }
    }
}

@Composable
internal fun PreviewContent(
    fixture: PreviewFixture,
    modifier: Modifier = Modifier,
    darkTheme: Boolean = false,
    stateId: String = "default",
) {
    key(fixture, darkTheme, stateId) {
        SelfUITheme(darkTheme = darkTheme) {
            PreviewConfinedHost {
                Surface(
                    modifier = modifier.fillMaxSize(),
                    color = SelfUIThemeColors.colorCanvas,
                ) {
                    when (fixture) {
                        PreviewFixture.Button -> ButtonFixture()
                        PreviewFixture.SignIn -> SignInFixture(stateId)
                        PreviewFixture.AuthSettings -> AuthSettingsFixture(stateId)
                        PreviewFixture.AccountSettings -> AccountSettingsFixture(stateId)
                        PreviewFixture.Chat -> ChatFixture(stateId)
                        PreviewFixture.AuthLayout -> AuthLayoutFixture()
                        PreviewFixture.AppShell -> AppShellFixture(stateId)
                        else -> CoreFixture(fixture, stateId)
                    }
                }
            }
        }
    }
}

@Composable
private fun ButtonFixture() {
    var active by remember { mutableStateOf("primary / default") }
    Column(
        modifier = Modifier.verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        SelfUIButton(text = "保存更改", variant = SelfUIButtonVariant.PRIMARY, onClick = { active = "primary / default" })
        Text("当前：$active", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIButton(text = "主操作", variant = SelfUIButtonVariant.PRIMARY, onClick = { active = "primary / default" })
            SelfUIButton(text = "次操作", variant = SelfUIButtonVariant.SECONDARY, onClick = { active = "secondary / default" })
            SelfUIButton(text = "幽灵按钮", variant = SelfUIButtonVariant.GHOST, onClick = { active = "ghost / default" })
            SelfUIButton(text = "危险操作", variant = SelfUIButtonVariant.DANGER, onClick = { active = "danger / default" })
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIButton(text = "小尺寸", size = SelfUIControlSize.SMALL, onClick = { active = "secondary / small" })
            SelfUIButton(text = "大尺寸", size = SelfUIControlSize.LARGE, onClick = { active = "secondary / large" })
            SelfUIButton(text = "＋", variant = SelfUIButtonVariant.SECONDARY, onClick = { active = "secondary / icon" })
        }
    }
}

@Composable
private fun SignInFixture(stateId: String = "default") {
    var username by remember(stateId) { mutableStateOf(if (stateId == "error" || stateId == "signed-in") "demo" else "") }
    var password by remember(stateId) { mutableStateOf(if (stateId == "error") "wrong" else "") }
    var showPassword by remember(stateId) { mutableStateOf(false) }
    var failed by remember(stateId) { mutableStateOf(stateId == "error") }
    var signedIn by remember(stateId) { mutableStateOf(stateId == "signed-in") }
    SelfUIAuthLayout(
        title = if (signedIn) "已登录演示工作区" else "登录 Example",
        subtitle = "SelfUI · Android 原生认证",
        footer = {
            Text("支持密码登录与统一 OIDC 身份源跳转", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        },
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (signedIn) {
                Text("登录已在本地完成，没有建立真实会话。", color = SelfUIThemeColors.colorInk)
                SelfUIButton(text = "返回登录", onClick = {
                    username = ""
                    password = ""
                    showPassword = false
                    signedIn = false
                })
            } else {
                Text("本地演示，不创建真实会话或发起认证请求。", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                SelfUITextField(
                    value = username, onValueChange = { username = it.take(128) },
                    label = "用户名", required = true, placeholder = "demo",
                    keyboardOptions = KeyboardOptions(showKeyboardOnFocus = false),
                )
                SelfUITextField(
                    value = password, onValueChange = { password = it.take(128) },
                    label = "密码", required = true, placeholder = "selfui",
                    keyboardOptions = KeyboardOptions(showKeyboardOnFocus = false),
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                )
                SelfUIButton(
                    text = "登录",
                    modifier = Modifier.fillMaxWidth(),
                    variant = SelfUIButtonVariant.PRIMARY,
                    onClick = {
                        signedIn = username == "demo" && password == "selfui"
                        failed = !signedIn
                    },
                )
                SelfUIAuthDivider(label = "或")
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SelfUIButton(
                        text = "使用 OIDC 单点登录",
                        variant = SelfUIButtonVariant.SECONDARY,
                        onClick = {
                            signedIn = true
                            failed = false
                        },
                    )
                    SelfUIButton(
                        text = if (showPassword) "隐藏密码" else "显示密码",
                        variant = SelfUIButtonVariant.GHOST,
                        onClick = { showPassword = !showPassword },
                    )
                }
                if (failed) {
                    SelfUIAuthDivider(label = "本地反馈")
                    SelfUIAuthError(message = "请检查演示用户名和密码。", onRetry = { failed = false })
                }
            }
        }
    }
}
