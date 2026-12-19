package dev.selfui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.draw.clip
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
import dev.selfui.core.SelfUIDisclosure
import dev.selfui.core.SelfUIEmptyState
import dev.selfui.core.SelfUIIcon
import dev.selfui.core.SelfUIIconKind
import dev.selfui.core.SelfUIInlineAlert
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUIMeter
import dev.selfui.core.SelfUIPageHeader
import dev.selfui.core.SelfUIPasswordInput
import dev.selfui.core.SelfUISelect
import dev.selfui.core.SelfUISelectOption
import dev.selfui.core.SelfUITag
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
        modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(28.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        content()
    }
}

@Composable
internal fun CoreFixture(fixture: PreviewFixture, stateId: String = "default") {
    var input by remember(fixture, stateId) { mutableStateOf("") }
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
            PreviewFixture.Input -> Column(
                modifier = Modifier.widthIn(max = 280.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                SelfUITextField(input, { input = it.take(128) }, label = "邮箱", placeholder = "name@example.com", description = "不会向外部服务发送数据", keyboardOptions = editorOptions)
                SelfUITextField("只读示例", {}, label = "禁用状态", enabled = false, readOnly = true)
            }
            PreviewFixture.Switch -> Column(
                modifier = Modifier.widthIn(max = 360.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                SelfUISwitch(checked, { checked = it }, label = "自动保存")
                SelfUISwitch(true, {}, label = "发送使用统计")
                SelfUISwitch(false, {}, label = "保持登录", enabled = false)
                Text(if (checked) "状态：已开启" else "状态：已关闭", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
            }
            PreviewFixture.Checkbox -> {
                SelfUICheckbox(checked, { checked = it }, label = "启用通知")
                SelfUICheckbox(false, {}, label = "全选部分项目", indeterminate = true)
                Text("checked：$checked", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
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
            PreviewFixture.Tag -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("设计系统", onRemove = {}, tone = SelfUITone.INFO, leadingIcon = SelfUIIconKind.Tag)
                    SelfUITag("前端", onRemove = {}, tone = SelfUITone.NEUTRAL)
                    SelfUITag("可用", tone = SelfUITone.SUCCESS)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUITag("默认", tone = SelfUITone.NEUTRAL)
                    SelfUITag("信息", tone = SelfUITone.INFO)
                    SelfUITag("成功", tone = SelfUITone.SUCCESS)
                    SelfUITag("警告", tone = SelfUITone.WARNING)
                    SelfUITag("危险", tone = SelfUITone.DANGER)
                }
                Text("切换样式、尺寸或执行移除操作。", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
            }
            PreviewFixture.Avatar -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                SelfUIAvatar("Example User")
                SelfUIAvatar("Example User")
                SelfUIAvatar("SelfUI", useBrandMark = true)
            }
            PreviewFixture.EmptyState -> if (loadedEmpty) {
                SelfUIEmptyState("已邀请 Example User", description = "已加入本地演示列表。", action = { SelfUIButton("清空", { loadedEmpty = false }) })
            } else {
                SelfUIEmptyState("还没有成员", description = "邀请第一位成员后，他们会出现在这里。", action = { SelfUIButton("邀请成员", { loadedEmpty = true }, variant = SelfUIButtonVariant.PRIMARY, leadingIcon = { SelfUIIcon(SelfUIIconKind.Plus, size = 15.dp, tint = SelfUIThemeColors.colorOnAccent) }) })
            }
            PreviewFixture.KeyValue -> SelfUIKeyValue(listOf(
                SelfUIKeyValueItem("名称", "Example workspace"),
                SelfUIKeyValueItem("状态", "正常", badgeTone = SelfUITone.SUCCESS, badgeDot = true),
                SelfUIKeyValueItem("区域", "Asia / Shanghai"),
                SelfUIKeyValueItem("更新时间", "刚刚"),
            ))
            PreviewFixture.Statistic -> SelfUIStatisticGrid(listOf(
                SelfUIStatisticItem("活跃成员", "24", "较上周", unit = "人", trend = "+3", trendTone = SelfUITone.SUCCESS),
                SelfUIStatisticItem("部署成功率", "99.8", "最近 30 天", unit = "%", trend = "+0.4%", trendTone = SelfUITone.SUCCESS),
                SelfUIStatisticItem("待处理告警", "2", "过去 24 小时", trend = "需关注", trendTone = SelfUITone.WARNING),
            ))
            PreviewFixture.Progress -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SelfUIProgress(0.72f, label = "上传进度", valueText = "72%", tone = SelfUITone.SUCCESS)
                SelfUIProgress(0.40f, label = "数据迁移", valueText = "2 / 5 项", tone = SelfUITone.INFO)
                SelfUIProgress(0f, label = "等待处理", valueText = "0%")
            }
            PreviewFixture.Meter -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                SelfUIMeter(0.40f, label = "内存", valueText = "6.4 GB / 16.0 GB", tone = SelfUITone.WARNING)
                SelfUIMeter(0.38f, label = "CPU", valueText = "38% / 100%", tone = SelfUITone.SUCCESS)
                SelfUIMeter(0.36f, label = "存储", valueText = "1.8 TB / 5.0 TB", tone = SelfUITone.INFO)
            }
            PreviewFixture.Select, PreviewFixture.DateField, PreviewFixture.Dialog,
            PreviewFixture.ConfirmDialog, PreviewFixture.ActionMenu -> OverlayFixture(fixture, stateId)
            PreviewFixture.CopyValue, PreviewFixture.CodeBlock -> ClipboardFixture(fixture)
            PreviewFixture.ScrollArea -> Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                val frameShape = RoundedCornerShape(12.dp)
                val rowShape = RoundedCornerShape(8.dp)
                Box(
                    modifier = Modifier
                        .width(420.dp)
                        .height(188.dp)
                        .clip(frameShape)
                        .background(SelfUIThemeColors.colorSurface)
                        .border(1.dp, SelfUIThemeColors.colorLine, frameShape)
                        .padding(10.dp),
                ) {
                    SelfUIScrollArea(Modifier.fillMaxWidth()) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            repeat(8) { index ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(rowShape)
                                        .background(SelfUIThemeColors.colorSurfaceSoft)
                                        .border(1.dp, SelfUIThemeColors.colorLine, rowShape)
                                        .padding(horizontal = 12.dp, vertical = 9.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text("区块 ${index + 1}", color = SelfUIThemeColors.colorInk, fontSize = 14.sp)
                                    Text("原生滚动内容", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
                Text("颜色从右边或底边往内容侧泛开，两端也自然淡去。滚动、指针移入或键盘聚焦时显示。", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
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
    var secret by remember { mutableStateOf("") }
    var redirectUrl by remember { mutableStateOf("https://app.example.test/auth/callback") }
    var clientAuth by remember { mutableStateOf("post") }
    var sessionHours by remember { mutableStateOf("168") }
    var scopes by remember { mutableStateOf("openid profile email") }
    var pkceMethod by remember { mutableStateOf("s256") }
    var userIdField by remember { mutableStateOf("sub") }
    var usernameField by remember { mutableStateOf("preferred_username") }
    var displayNameField by remember { mutableStateOf("name") }
    var emailField by remember { mutableStateOf("email") }
    var feedback by remember(stateId) { mutableStateOf(if (stateId == "verified") "连接验证成功（合成结果）" else "") }
    var invalid by remember { mutableStateOf(false) }
    fun check() = runCatching { URI(issuer) }.getOrNull()?.let { it.scheme == "https" && it.host != null } == true && client.isNotBlank()
    Box(modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(28.dp), contentAlignment = Alignment.TopStart) {
        Column(
            modifier = Modifier.fillMaxWidth().widthIn(max = 900.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            SelfUIPageHeader(
                eyebrow = "AUTH SETTINGS",
                title = "统一认证配置",
                subtitle = "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
            )
            SelfUICard(
                title = "统一认证",
                icon = SelfUIIconKind.Shield,
                description = "保存后生效，无需重启。",
                status = { SelfUIBadge(if (enabled) "已启用" else "未启用", tone = if (enabled) SelfUITone.SUCCESS else SelfUITone.NEUTRAL, dot = true) },
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(modifier = Modifier.fillMaxWidth().background(SelfUIThemeColors.colorWarningSoft, RoundedCornerShape(SelfUITokens.radiusControl)).padding(12.dp)) {
                        Text("当前使用内存存储，重启会丢失配置。生产环境请使用持久化存储。", color = SelfUIThemeColors.colorWarning, fontSize = 13.sp)
                    }
                    SelfUICheckbox(enabled, { enabled = it; feedback = "" }, label = "启用统一认证")
                    SelfUITextField(issuer, { issuer = it.take(128); feedback = "" }, label = "发现地址", modifier = Modifier.fillMaxWidth(), enabled = enabled, keyboardOptions = editorOptions)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUITextField(client, { client = it.take(128); feedback = "" }, label = "客户端 ID", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            SelfUIPasswordInput(secret, { secret = it.take(128) }, label = "客户端密钥", enabled = enabled)
                            Text("已保存；留空保留原密钥。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                        }
                    }
                    SelfUITextField(redirectUrl, { redirectUrl = it.take(128) }, label = "回调地址", description = "指向本应用 API，在身份服务登记相同地址；路径可自定义。", modifier = Modifier.fillMaxWidth(), enabled = enabled, keyboardOptions = editorOptions)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUISelect(
                            value = clientAuth,
                            options = listOf(SelfUISelectOption("post", "POST（默认）"), SelfUISelectOption("basic", "HTTP Basic")),
                            onValueChange = { clientAuth = it },
                            label = "客户端认证方式",
                            modifier = Modifier.weight(1f),
                            enabled = enabled,
                        )
                        SelfUITextField(sessionHours, { sessionHours = it.take(12) }, label = "登录有效期（小时）", description = "1–720 小时，仅影响新会话。", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        SelfUITextField(scopes, { scopes = it.take(128) }, label = "授权范围", description = "空格分隔，按所填范围申请，不自动追加。", modifier = Modifier.weight(1f), enabled = enabled, keyboardOptions = editorOptions)
                        SelfUISelect(
                            value = pkceMethod,
                            options = listOf(SelfUISelectOption("s256", "S256（推荐）"), SelfUISelectOption("none", "关闭 PKCE")),
                            onValueChange = { pkceMethod = it },
                            label = "PKCE",
                            description = "推荐 S256；不支持时不会自动降级。",
                            modifier = Modifier.weight(1f),
                            enabled = enabled,
                        )
                    }
                    SelfUIDisclosure(summary = "高级配置", initiallyExpanded = false) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("UserInfo 字段映射，支持 user.id 等点分路径；不会改写本地管理员登录名。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                            SelfUITextField(userIdField, { userIdField = it }, label = "用户 ID 字段", keyboardOptions = editorOptions)
                            SelfUITextField(usernameField, { usernameField = it }, label = "用户名字段", keyboardOptions = editorOptions)
                            SelfUITextField(displayNameField, { displayNameField = it }, label = "显示名称字段", keyboardOptions = editorOptions)
                            SelfUITextField(emailField, { emailField = it }, label = "邮箱字段", keyboardOptions = editorOptions)
                        }
                    }
                    SelfUICheckboxField(ssoEnabled, { ssoEnabled = it }, label = "单点登录与退出", description = "统一认证启用时，登录与退出同步身份提供方会话。", enabled = enabled)
                    SelfUITag("Authorization Code")
                    SelfUICopyValue(redirectUrl, label = "复制回调地址")
                    if (feedback.isNotEmpty()) {
                        if (invalid) SelfUIAuthError(title = "设置未通过验证", message = feedback)
                        else SelfUIInlineAlert(title = "发现文档可用", message = "https://identity.example.test · 头像可用 · 单点登录可用 · $feedback", tone = SelfUITone.SUCCESS)
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        SelfUIButton("重新加载", { feedback = "" })
                        SelfUIButton("测试连接", { invalid = !check(); feedback = if (invalid) "请填写 HTTPS 发现地址和客户端 ID。" else "连接验证成功（合成结果）" }, enabled = enabled)
                        SelfUIButton("保存", { invalid = enabled && !check(); feedback = if (invalid) "演示设置未保存，请检查字段。" else "示例认证设置已保存。" }, variant = SelfUIButtonVariant.PRIMARY)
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
    Box(modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(28.dp), contentAlignment = Alignment.TopCenter) {
        Column(
            modifier = Modifier.fillMaxWidth().widthIn(max = 920.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            SelfUIAccountSettings(
                identity = SelfUIAccountIdentity("Example User", "成员", "example", "user@example.test", "本次登录：密码"),
                onChangePassword = { mode = "password"; passwordError = null; feedback = "" },
                onLinkAccount = { mode = "provider"; feedback = "" },
                linkedProvider = if (linked) "Enterprise OIDC" else null,
                onSignOut = { feedback = "已在本地清除演示会话。" },
            ) {
                if (feedback.isNotEmpty()) SelfUIBadge(feedback, tone = SelfUITone.SUCCESS)
            }
            SelfUIAccountPasswordDialog(mode == "password", { if (!it) mode = "" }, onSubmit = { _, next ->
                if (next.length < 8) passwordError = "演示新密码至少需要 8 个字符。"
                else { mode = ""; feedback = "示例密码已更新" }
            }, error = passwordError)
            SelfUIAccountOAuthDialog(mode == "provider", { if (!it) mode = "" }, "Enterprise OIDC", onContinue = {
                linked = !linked
                mode = ""
                feedback = if (linked) "示例绑定完成" else "已解除绑定"
            })
        }
    }
}
