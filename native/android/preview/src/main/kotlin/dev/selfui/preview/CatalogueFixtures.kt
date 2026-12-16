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
import dev.selfui.core.SelfUICheckbox
import dev.selfui.core.SelfUICheckboxField
import dev.selfui.core.SelfUIEmptyState
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUIMeter
import dev.selfui.core.SelfUIProgress
import dev.selfui.core.SelfUIStatistic
import dev.selfui.core.SelfUISwitch
import dev.selfui.core.SelfUITag
import dev.selfui.core.SelfUITextField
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
        Text("SELFUI / ANDROID", color = SelfUITokens.colorMuted, fontSize = 13.sp)
        Text(title, color = SelfUITokens.colorInk, fontSize = 28.sp, fontWeight = FontWeight.SemiBold)
        content()
    }
}

@Composable
internal fun CoreFixture(fixture: PreviewFixture) {
    var input by remember { mutableStateOf("demo@example.test") }
    var checked by remember { mutableStateOf(false) }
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
                SelfUITextField(input, { input = it.take(128) }, label = "邮箱", description = "演示输入，不会发送邮件。", keyboardOptions = editorOptions)
                SelfUITextField("随演示生成", {}, label = "只读字段", readOnly = true)
            }
            PreviewFixture.Switch -> {
                SelfUISwitch(checked, { checked = it }, label = "启用通知", description = "只影响当前预览会话。")
                Text(if (checked) "通知已启用" else "通知已关闭")
            }
            PreviewFixture.Checkbox -> {
                SelfUICheckbox(checked, { checked = it }, label = "选中项目")
                SelfUICheckbox(true, {}, label = "不可修改", enabled = false)
            }
            PreviewFixture.CheckboxField -> {
                SelfUICheckboxField(checked, { checked = it }, label = "接受演示条款", description = "此选择仅保留在当前会话。")
                SelfUICheckboxField(false, {}, label = "部分选中", indeterminate = true, enabled = false)
            }
            PreviewFixture.Badge -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIBadge("就绪", tone = SelfUITone.SUCCESS)
                SelfUIBadge("待确认", tone = SelfUITone.WARNING)
                SelfUIBadge("失败", tone = SelfUITone.DANGER)
            }
            PreviewFixture.Tag -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUITag("设计系统")
                SelfUITag("原生", tone = SelfUITone.INFO)
            }
            PreviewFixture.Avatar -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                SelfUIAvatar("Ada Chen")
                SelfUIAvatar("Lin Zhou", size = SelfUIControlSize.LARGE)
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
    var issuer by remember { mutableStateOf("https://identity.example.test") }
    var client by remember { mutableStateOf("selfui-preview") }
    var feedback by remember { mutableStateOf("") }
    var invalid by remember { mutableStateOf(false) }
    fun check() = runCatching { URI(issuer) }.getOrNull()?.let { it.scheme == "https" && it.host != null } == true && client.isNotBlank()
    PreviewSection("Authentication / Settings") {
        SelfUIAuthenticationSettings {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("仅演示 OIDC 设置，不请求真实身份服务。")
                SelfUISwitch(enabled, { enabled = it; feedback = "" }, label = "启用 OIDC")
                SelfUITextField(issuer, { issuer = it.take(128); feedback = "" }, label = "签发者 URL", enabled = enabled, keyboardOptions = editorOptions)
                SelfUITextField(client, { client = it.take(128); feedback = "" }, label = "客户端 ID", enabled = enabled, keyboardOptions = editorOptions)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("模拟验证", { invalid = !check(); feedback = if (invalid) "请填写 HTTPS 签发者地址和客户端 ID。" else "本地格式验证通过。" }, enabled = enabled)
                    SelfUIButton("保存设置", { invalid = enabled && !check(); feedback = if (invalid) "演示设置未保存，请检查字段。" else "已保存演示设置。" }, variant = SelfUIButtonVariant.PRIMARY)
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
    PreviewSection("Account / Settings") {
        SelfUIAccountSettings(
            identity = SelfUIAccountIdentity("Ada Chen", "维护者", "ada-demo", "ada@example.test", "演示账户"),
            onChangePassword = { mode = "password"; passwordError = null; feedback = "" },
            onLinkAccount = { mode = "provider"; feedback = "" },
        ) {
            Text("仅演示，不会修改账户；请勿输入真实密码。", color = SelfUITokens.colorMuted)
            Text(if (linked) "演示身份源：已关联" else "演示身份源：未关联")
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
