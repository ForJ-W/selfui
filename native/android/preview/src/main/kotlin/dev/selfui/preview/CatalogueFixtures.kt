package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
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
import androidx.compose.ui.Alignment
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
import dev.selfui.core.SelfUIStatisticGrid
import dev.selfui.core.SelfUIStatisticItem
import dev.selfui.core.SelfUISurface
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
internal fun CoreFixture(fixture: PreviewFixture, stateId: String = "default") {
    var input by remember { mutableStateOf("name@example.com") }
    var checked by remember(fixture, stateId) { mutableStateOf(stateId != "off" && stateId != "unchecked") }
    var loadedEmpty by remember(fixture, stateId) { mutableStateOf(stateId == "loaded") }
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
                Text(if (checked) "状态：已开启" else "状态：已关闭", color = SelfUIThemeColors.colorInk)
            }
            PreviewFixture.Checkbox -> {
                SelfUICheckbox(checked, { checked = it }, label = "启用通知")
                SelfUICheckbox(false, {}, label = "全选部分项目", indeterminate = true)
                Text("checked：$checked", color = SelfUIThemeColors.colorInk)
            }
            PreviewFixture.CheckboxField -> {
                SelfUICheckboxField(checked, { checked = it }, label = "启用通知", description = "只在安全事件发生时发送邮件。")
            }
            PreviewFixture.Badge -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIBadge("在线", tone = SelfUITone.SUCCESS, dot = true)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIBadge("默认", tone = SelfUITone.NEUTRAL, dot = true)
                    SelfUIBadge("信息", tone = SelfUITone.INFO, dot = true)
                    SelfUIBadge("成功", tone = SelfUITone.SUCCESS, dot = true)
                    SelfUIBadge("警告", tone = SelfUITone.WARNING, dot = true)
                    SelfUIBadge("失败", tone = SelfUITone.DANGER, dot = true)
                }
            }
            PreviewFixture.Tag -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("设计系统", onRemove = {}, tone = SelfUITone.INFO)
                    SelfUITag("前端", onRemove = {}, tone = SelfUITone.NEUTRAL)
                    SelfUITag("可用", tone = SelfUITone.SUCCESS)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("默认", tone = SelfUITone.NEUTRAL)
                    SelfUITag("信息", tone = SelfUITone.INFO)
                    SelfUITag("成功", tone = SelfUITone.SUCCESS)
                    SelfUITag("警告", tone = SelfUITone.WARNING)
                    SelfUITag("失败", tone = SelfUITone.DANGER)
                }
            }
            PreviewFixture.Avatar -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                SelfUIAvatar("Ada Chen")
                SelfUIAvatar("Lin Zhou")
                SelfUIAvatar("Example User")
            }
            PreviewFixture.EmptyState -> if (loadedEmpty) {
                SelfUIEmptyState("已载入成员", description = "当前工作区已有 3 位演示成员。", action = { SelfUIButton("清空", { loadedEmpty = false }) })
            } else {
                SelfUIEmptyState("还没有成员", description = "先邀请第一位团队成员。", action = { SelfUIButton("邀请成员", { loadedEmpty = true }, variant = SelfUIButtonVariant.PRIMARY) })
            }
            PreviewFixture.KeyValue -> SelfUIKeyValue(listOf(
                SelfUIKeyValueItem("名称", "Example workspace"),
                SelfUIKeyValueItem("状态", "正常"),
                SelfUIKeyValueItem("区域", "Asia / Shanghai"),
                SelfUIKeyValueItem("更新时间", "刚刚"),
            ))
            PreviewFixture.Statistic -> SelfUIStatisticGrid(listOf(
                SelfUIStatisticItem("活跃成员", "24 人", "+3"),
                SelfUIStatisticItem("部署成功率", "99.8%", "过去 24 小时"),
                SelfUIStatisticItem("待处理告警", "2", "低优先级"),
            ))
            PreviewFixture.Progress -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SelfUIProgress(0.72f, label = "上传进度", valueText = "72%", tone = SelfUITone.SUCCESS)
                SelfUIProgress(0.40f, label = "数据迁移", valueText = "2 / 5 项")
                SelfUIProgress(0f, label = "等待处理", valueText = "0%")
            }
            PreviewFixture.Meter -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SelfUIMeter(0.40f, label = "内存 6.4/16 GB", tone = SelfUITone.WARNING)
                SelfUIMeter(0.38f, label = "CPU 38%", tone = SelfUITone.SUCCESS)
                SelfUIMeter(0.36f, label = "存储 1.8/5 TB", tone = SelfUITone.INFO)
            }
            PreviewFixture.Select, PreviewFixture.DateField, PreviewFixture.Dialog,
            PreviewFixture.ConfirmDialog, PreviewFixture.ActionMenu -> OverlayFixture(fixture, stateId)
            PreviewFixture.CopyValue, PreviewFixture.CodeBlock -> ClipboardFixture(fixture)
            PreviewFixture.ScrollArea -> {
                Text("在列表区域内拖动；标题与下方说明不会随列表滚动。")
                SelfUIScrollArea(Modifier.fillMaxWidth().height(265.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        repeat(8) { index ->
                            SelfUISurface {
                                Text("区块 ${index + 1} · 可滚动演示内容")
                            }
                        }
                    }
                }
                Text("列表外的固定说明")
            }
            PreviewFixture.FormDialog, PreviewFixture.SecretDialog, PreviewFixture.AccountPasswordDialog,
            PreviewFixture.AccountOAuthDialog -> ApplicationDialogFixture(fixture, stateId)
            PreviewFixture.SandboxPreview -> ChatActivityFixture(fixture, stateId)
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
            PreviewFixture.ChatSidebarToggle, PreviewFixture.ChatTurn, PreviewFixture.ChatVoiceStartIcon -> CatalogueExample(fixture, stateId)
            else -> if (fixture.id.startsWith("chat-")) ChatComponentFixture(fixture, stateId) else ExtendedCoreFixture(fixture, stateId)
        }
    }
}

@Composable
internal fun AuthSettingsFixture(stateId: String = "default") {
    var enabled by remember { mutableStateOf(true) }
    var ssoEnabled by remember { mutableStateOf(true) }
    var issuer by remember { mutableStateOf("https://identity.example.test/.well-known/openid-configuration") }
    var client by remember { mutableStateOf("selfui-lab") }
    var scopes by remember { mutableStateOf("openid profile email") }
    var feedback by remember(stateId) { mutableStateOf(if (stateId == "verified") "连接验证成功（合成结果）" else "") }
    var invalid by remember { mutableStateOf(false) }
    fun check() = runCatching { URI(issuer) }.getOrNull()?.let { it.scheme == "https" && it.host != null } == true && client.isNotBlank()
    Box(modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(24.dp), contentAlignment = Alignment.TopCenter) {
        Column(
            modifier = Modifier.fillMaxWidth().widthIn(max = 880.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            SelfUIPageHeader(
                title = "统一认证配置",
                subtitle = "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
                actions = { SelfUIBadge("OIDC 已启用", tone = SelfUITone.SUCCESS) },
            )
            SelfUIAuthenticationSettings {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUISwitch(enabled, { enabled = it; feedback = "" }, label = "启用 OIDC", description = "允许成员通过统一身份提供商完成认证。", modifier = Modifier.weight(1f))
                        SelfUISwitch(ssoEnabled, { ssoEnabled = it }, label = "启用单点登录 (SSO)", description = "在登录页展示外部身份源入口。", modifier = Modifier.weight(1f))
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUITextField(issuer, { issuer = it.take(128); feedback = "" }, label = "Well-Known 发现地址", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                        SelfUITextField(client, { client = it.take(128); feedback = "" }, label = "客户端 ID", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUITextField(scopes, { scopes = it.take(128) }, label = "Scopes", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                            Text("回调地址 (Redirect URI)", color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLabel, fontWeight = FontWeight(SelfUITokens.weightLabel))
                            SelfUICopyValue("https://app.example.test/auth/callback", label = "复制")
                        }
                    }
                    SelfUIKeyValue(
                        listOf(
                            SelfUIKeyValueItem("PKCE 方法", "S256（推荐）"),
                            SelfUIKeyValueItem("会话超时", "7 天（604800 秒）"),
                            SelfUIKeyValueItem("字段映射", "sub · preferred_username · email"),
                        ),
                    )
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End)) {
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
}

@Composable
internal fun AccountSettingsFixture(stateId: String = "default") {
    var mode by remember(stateId) { mutableStateOf(if (stateId == "password-dialog") "password" else "") }
    var linked by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf("") }
    var passwordError by remember { mutableStateOf<String?>(null) }
    Box(modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(24.dp), contentAlignment = Alignment.TopCenter) {
        Column(
            modifier = Modifier.fillMaxWidth().widthIn(max = 880.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            SelfUIAccountSettings(
                identity = SelfUIAccountIdentity("Example User", "成员", "example", "user@example.test", "本地密码登录"),
            ) {
                SelfUICard(
                    title = "密码安全",
                    description = "建议定期更换登录密码，新密码至少需要 8 位字符。",
                    actions = {
                        SelfUIButton("更改密码", { mode = "password"; passwordError = null; feedback = "" }, size = SelfUIControlSize.SMALL)
                    },
                ) {
                    SelfUIBadge("已设置密码", tone = SelfUITone.SUCCESS)
                }
                SelfUICard(
                    title = "第三方身份关联",
                    description = "绑定外部 OIDC 身份源后，可快捷完成单点登录。",
                    actions = {
                        SelfUIButton("关联账户", { mode = "provider"; feedback = "" }, size = SelfUIControlSize.SMALL)
                    },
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
}
