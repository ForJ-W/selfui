package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIAccountIdentity
import dev.selfui.core.SelfUIAccountOAuthDialog
import dev.selfui.core.SelfUIAccountPasswordDialog
import dev.selfui.core.SelfUIAccountSettings
import dev.selfui.core.SelfUIScrollArea
import dev.selfui.core.SelfUIAuthError
import dev.selfui.core.SelfUIAuthenticationSettings
import dev.selfui.core.SelfUIAvatar
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICard
import dev.selfui.core.SelfUICheckbox
import dev.selfui.core.SelfUICheckboxField
import dev.selfui.core.SelfUICopyValue
import dev.selfui.core.SelfUIEmptyState
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUIMeter
import dev.selfui.core.SelfUIPageHeader
import dev.selfui.core.SelfUIProgress
import dev.selfui.core.SelfUIStatistic
import dev.selfui.core.SelfUISwitch
import dev.selfui.core.SelfUITag
import dev.selfui.core.SelfUITextField
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens
import dev.selfui.core.generated.SelfUITone
import java.net.URI

internal val editorOptions = KeyboardOptions(showKeyboardOnFocus = false)

@Composable
internal fun PreviewSection(title: String, content: @Composable () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        content()
    }
}

@Composable
internal fun CoreFixture(fixture: PreviewFixture) {
    var input by remember { mutableStateOf("name@example.com") }
    var checked by remember { mutableStateOf(true) }
    var progress by remember { mutableIntStateOf(40) }
    val title = when (fixture) {
        PreviewFixture.CheckboxField -> "CheckboxField"
        PreviewFixture.KeyValue -> "KeyValue"
        PreviewFixture.EmptyState -> "EmptyState"
        else -> fixture.name
    }
    PreviewSection(title) {
        when (fixture) {
            PreviewFixture.Input -> {
                SelfUITextField(input, { input = it.take(128) }, label = "邮箱", description = "不会向外部服务发送数据", keyboardOptions = editorOptions)
                SelfUITextField("只读示例", {}, label = "禁用状态", enabled = false, readOnly = true)
            }
            PreviewFixture.Switch -> {
                SelfUISwitch(checked, { checked = it }, label = "自动保存")
                SelfUISwitch(true, {}, label = "发送使用统计")
                SelfUISwitch(false, {}, label = "保持登录", enabled = false)
                Text(if (checked) "状态：已开启" else "状态：已关闭")
            }
            PreviewFixture.Checkbox -> {
                SelfUICheckbox(checked, { checked = it }, label = "启用通知")
                SelfUICheckbox(true, {}, label = "全选部分项目", enabled = false)
                Text("checked：$checked")
            }
            PreviewFixture.CheckboxField -> {
                SelfUICheckboxField(checked, { checked = it }, label = "启用发布前检查", description = "在生成正式产物前自动执行版本与依赖校验。")
            }
            PreviewFixture.Badge -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIBadge("默认", tone = SelfUITone.NEUTRAL)
                SelfUIBadge("信息", tone = SelfUITone.INFO)
                SelfUIBadge("成功", tone = SelfUITone.SUCCESS)
                SelfUIBadge("警告", tone = SelfUITone.WARNING)
                SelfUIBadge("失败", tone = SelfUITone.DANGER)
            }
            PreviewFixture.Tag -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("设计系统", tone = SelfUITone.INFO)
                    SelfUITag("前端", tone = SelfUITone.NEUTRAL)
                    SelfUITag("可用", tone = SelfUITone.SUCCESS)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("默认", tone = SelfUITone.NEUTRAL)
                    SelfUITag("信息", tone = SelfUITone.INFO)
                    SelfUITag("成功", tone = SelfUITone.SUCCESS)
                    SelfUITag("警告", tone = SelfUITone.WARNING)
                    SelfUITag("危险", tone = SelfUITone.DANGER)
                }
            }
            PreviewFixture.Avatar -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                SelfUIAvatar("Ada Chen", size = SelfUIControlSize.SMALL)
                SelfUIAvatar("Lin Zhou")
                SelfUIAvatar("Example User", size = SelfUIControlSize.LARGE)
            }
            PreviewFixture.EmptyState -> if (checked) {
                SelfUIEmptyState("已载入示例", description = "这是当前会话的示例项目。", action = { SelfUIButton("清空", { checked = false }) })
            } else {
                SelfUIEmptyState("暂无项目", description = "可以载入一条本地演示数据。", action = { SelfUIButton("载入示例", { checked = true }) })
            }
            PreviewFixture.KeyValue -> SelfUIKeyValue(listOf(SelfUIKeyValueItem("区域", "华东"), SelfUIKeyValueItem("环境", "预览")))
            PreviewFixture.Statistic -> SelfUIStatistic("活跃工作区", "24", detail = "本地演示数据")
            PreviewFixture.Progress, PreviewFixture.Meter -> {
                if (fixture == PreviewFixture.Progress) SelfUIProgress(progress / 100f, label = "上传 $progress%")
                else SelfUIMeter(progress / 100f, label = "容量 $progress%", tone = SelfUITone.INFO)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("增加", { progress = (progress + 20).coerceAtMost(100) })
                    SelfUIButton("重置", { progress = 40 })
                }
            }
            PreviewFixture.Select, PreviewFixture.DateField, PreviewFixture.Dialog,
            PreviewFixture.ConfirmDialog, PreviewFixture.ActionMenu -> OverlayFixture(fixture)
            PreviewFixture.CopyValue, PreviewFixture.CodeBlock -> ClipboardFixture(fixture)
            PreviewFixture.ScrollArea -> {
                Text("在列表区域内拖动；标题与下方说明不会随列表滚动。")
                SelfUIScrollArea(Modifier.fillMaxWidth().height(265.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        repeat(16) { index -> SelfUIBadge("发布记录 ${index + 1} · ${if (index == 15) "列表末尾" else "已完成"}") }
                    }
                }
                Text("列表外的固定说明")
            }
            PreviewFixture.FormDialog, PreviewFixture.SecretDialog, PreviewFixture.AccountPasswordDialog,
            PreviewFixture.AccountOAuthDialog -> ApplicationDialogFixture(fixture)
            PreviewFixture.SandboxPreview -> ChatActivityFixture(fixture)
            PreviewFixture.Affix, PreviewFixture.Autocomplete, PreviewFixture.Carousel, PreviewFixture.CodeEditor, PreviewFixture.Collapse,
            PreviewFixture.ColorSwatchGroup, PreviewFixture.DataTable, PreviewFixture.Disclosure, PreviewFixture.FeedbackProvider,
            PreviewFixture.FileDropzone, PreviewFixture.FilePicker, PreviewFixture.GradientText, PreviewFixture.Icon,
            PreviewFixture.ImageViewer, PreviewFixture.InfiniteList, PreviewFixture.InlineAlert, PreviewFixture.NumberField,
            PreviewFixture.PageLoading, PreviewFixture.Popover, PreviewFixture.RadioGroup, PreviewFixture.ResultState,
            PreviewFixture.SelectedFiles, PreviewFixture.Skeleton, PreviewFixture.Slider, PreviewFixture.Spinner,
            PreviewFixture.Surface, PreviewFixture.TagInput, PreviewFixture.TextField, PreviewFixture.ThemeModeButton,
            PreviewFixture.ToastProvider, PreviewFixture.Tooltip, PreviewFixture.AppShellAccountPanel, PreviewFixture.DataWorkspace,
            PreviewFixture.FormGrid, PreviewFixture.InlineNote, PreviewFixture.MetadataSummary, PreviewFixture.RecordList,
            PreviewFixture.RecordRow, PreviewFixture.ResourceBrowserLayout, PreviewFixture.ResourceIcon, PreviewFixture.ResourcePreview,
            PreviewFixture.ResourceWorkspace, PreviewFixture.AuthLoadingScreen, PreviewFixture.ChatActivityIcon, PreviewFixture.ChatComposerPlanButton,
            PreviewFixture.ChatComposerReferences, PreviewFixture.ChatMarkdown, PreviewFixture.ChatPageNotice, PreviewFixture.ChatRetryButton,
            PreviewFixture.ChatSidebarToggle, PreviewFixture.ChatTurn, PreviewFixture.ChatVoiceStartIcon -> CatalogueExample(fixture)
            else -> if (fixture.id.startsWith("chat-")) ChatComponentFixture(fixture) else ExtendedCoreFixture(fixture)
        }
    }
}

@Composable
internal fun AuthSettingsFixture() {
    var enabled by remember { mutableStateOf(true) }
    var ssoEnabled by remember { mutableStateOf(true) }
    var issuer by remember { mutableStateOf("https://identity.example.test/.well-known/openid-configuration") }
    var client by remember { mutableStateOf("selfui-lab") }
    var scopes by remember { mutableStateOf("openid profile email") }
    var feedback by remember { mutableStateOf("") }
    var invalid by remember { mutableStateOf(false) }
    fun check() = runCatching { URI(issuer) }.getOrNull()?.let { it.scheme == "https" && it.host != null } == true && client.isNotBlank()
    Column(
        modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        SelfUIPageHeader(
            title = "统一认证配置",
            subtitle = "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
            actions = { SelfUIBadge("OIDC 已启用", tone = SelfUITone.SUCCESS) },
        )
        SelfUIAuthenticationSettings {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                SelfUISwitch(enabled, { enabled = it; feedback = "" }, label = "启用 OIDC", description = "允许成员通过统一身份提供商完成认证。")
                SelfUISwitch(ssoEnabled, { ssoEnabled = it }, label = "启用单点登录 (SSO)", description = "在登录页展示外部身份源入口。")
                SelfUITextField(issuer, { issuer = it.take(128); feedback = "" }, label = "Well-Known 发现地址", enabled = enabled, keyboardOptions = editorOptions)
                SelfUITextField(client, { client = it.take(128); feedback = "" }, label = "客户端 ID", enabled = enabled, keyboardOptions = editorOptions)
                SelfUITextField(scopes, { scopes = it.take(128) }, label = "Scopes", enabled = enabled, keyboardOptions = editorOptions)
                Text("回调地址 (Redirect URI)", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                SelfUICopyValue("https://app.example.test/auth/callback", label = "复制")
                SelfUIKeyValue(
                    listOf(
                        SelfUIKeyValueItem("PKCE 方法", "S256（推荐）"),
                        SelfUIKeyValueItem("会话超时", "7 天（604800 秒）"),
                        SelfUIKeyValueItem("字段映射", "sub · preferred_username · email"),
                    ),
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("模拟验证", { invalid = !check(); feedback = if (invalid) "请填写 HTTPS 发现地址和客户端 ID。" else "连接验证成功（合成结果）" }, enabled = enabled)
                    SelfUIButton("保存设置", { invalid = enabled && !check(); feedback = if (invalid) "演示设置未保存，请检查字段。" else "示例认证设置已保存。" }, variant = SelfUIButtonVariant.PRIMARY)
                }
                if (feedback.isNotEmpty()) {
                    if (invalid) SelfUIAuthError(title = "设置未通过验证", message = feedback)
                    else SelfUIBadge(feedback, tone = SelfUITone.SUCCESS)
                }
            }
        }
    }
}

@Composable
internal fun AccountSettingsFixture() {
    var mode by remember { mutableStateOf("") }
    var linked by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf("") }
    var passwordError by remember { mutableStateOf<String?>(null) }
    Column(
        modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        SelfUIAccountSettings(
            identity = SelfUIAccountIdentity("Example User", "成员", "example", "user@example.test", "本地密码登录"),
            onChangePassword = { mode = "password"; passwordError = null; feedback = "" },
            onLinkAccount = { mode = "provider"; feedback = "" },
        ) {
            SelfUICard(
                title = "密码安全",
                description = "建议定期更换登录密码，新密码至少需要 8 位字符。",
            ) {
                SelfUIBadge("已设置密码", tone = SelfUITone.SUCCESS)
            }
            SelfUICard(
                title = "第三方身份关联",
                description = "绑定外部 OIDC 身份源后，可快捷完成单点登录。",
            ) {
                SelfUIBadge(if (linked) "已关联示例身份源" else "未关联", tone = if (linked) SelfUITone.SUCCESS else SelfUITone.NEUTRAL)
            }
        }
        SelfUIAccountPasswordDialog(mode == "password", { if (!it) mode = "" }, onSubmit = { _, next ->
            if (next.length < 8) passwordError = "演示新密码至少需要 8 个字符。"
            else { mode = ""; feedback = "本地密码流程完成。" }
        }, error = passwordError)
        SelfUIAccountOAuthDialog(mode == "provider", { if (!it) mode = "" }, "示例身份源", onContinue = {
            linked = !linked
            mode = ""
            feedback = if (linked) "本地关联完成，未打开浏览器。" else "本地关联已解除。"
        })
        if (feedback.isNotEmpty()) SelfUIBadge(feedback, tone = SelfUITone.SUCCESS)
    }
}
