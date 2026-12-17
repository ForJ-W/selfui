package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUILoadingState
import dev.selfui.core.generated.SelfUITone
import dev.selfui.core.generated.SelfUITokens
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.launch

/** One navigation row used by the native application shell. */
public data class SelfUINavigationItem(
    public val id: String,
    public val label: String,
    public val selected: Boolean = false,
    public val badge: String? = null,
    public val disabled: Boolean = false,
    public val onSelect: () -> Unit = {},
)

/** Account identity rendered by the native shell footer. */
public data class SelfUIShellAccount(
    public val name: String,
    public val description: String? = null,
    public val role: String? = null,
    public val authMethod: String? = null,
    public val onSelect: (() -> Unit)? = null,
)

/** Native application shell with responsive navigation drawer. */
@Composable
public fun SelfUIAppShell(
    title: String,
    navigation: List<SelfUINavigationItem>,
    account: SelfUIShellAccount,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    navigationOpen: Boolean = false,
    onNavigationOpenChange: (Boolean) -> Unit = {},
    actions: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    val drawerState = rememberDrawerState(if (navigationOpen) DrawerValue.Open else DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val notifyNavigation by rememberUpdatedState(onNavigationOpenChange)
    LaunchedEffect(drawerState) {
        snapshotFlow { drawerState.isOpen }.drop(1).collect { notifyNavigation(it) }
    }
    LaunchedEffect(navigationOpen) {
        if (navigationOpen && !drawerState.isOpen) drawerState.open()
        if (!navigationOpen && drawerState.isOpen) drawerState.close()
    }
    BoxWithConstraints(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas)) {
        val wide = maxWidth >= 840.dp
        if (wide) {
            Row(modifier = Modifier.fillMaxSize()) {
                SelfUINavigationPanel(title, subtitle, navigation, account, Modifier.width(240.dp).fillMaxHeight())
                Column(modifier = Modifier.weight(1f).fillMaxHeight()) {
                    SelfUIAppShellTopBar(title, subtitle, onMenu = null, actions = actions)
                    Box(modifier = Modifier.weight(1f).padding(SelfUITokens.spaceXl).verticalScroll(rememberScrollState())) { content() }
                }
            }
        } else {
            ModalNavigationDrawer(
                drawerState = drawerState,
                gesturesEnabled = true,
                drawerContent = {
                    ModalDrawerSheet { SelfUINavigationPanel(title, subtitle, navigation, account, Modifier.width(280.dp).fillMaxHeight()) }
                },
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    SelfUIAppShellTopBar(title, subtitle, onMenu = { scope.launch { drawerState.open() } }, actions = actions)
                    Box(modifier = Modifier.weight(1f).padding(SelfUITokens.spaceLg).verticalScroll(rememberScrollState())) { content() }
                }
            }
        }
    }
}

@Composable
private fun SelfUINavigationPanel(
    title: String,
    subtitle: String?,
    navigation: List<SelfUINavigationItem>,
    account: SelfUIShellAccount,
    modifier: Modifier = Modifier,
): Unit {
    Column(
        modifier = modifier.background(SelfUIThemeColors.colorSurface).border(1.dp, SelfUIThemeColors.colorLine).padding(SelfUITokens.spaceMd),
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
    ) {
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontHeading, fontWeight = FontWeight(SelfUITokens.weightHeading))
        if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Spacer(Modifier.height(SelfUITokens.spaceSm))
        navigation.forEach { item ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(SelfUITokens.radiusControl))
                    .background(if (item.selected) SelfUIThemeColors.colorAccentSoft else SelfUIThemeColors.colorSurface)
                    .clickable(enabled = !item.disabled, onClick = item.onSelect)
                    .heightIn(min = SelfUITokens.sizeTouchTarget)
                    .padding(horizontal = SelfUITokens.spaceSm),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                Text(item.label, modifier = Modifier.weight(1f), color = if (item.disabled) SelfUIThemeColors.colorMuted else SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                if (item.badge != null) SelfUIBadge(item.badge)
            }
        }
        Spacer(Modifier.weight(1f))
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        SelfUIAppShellAccountPanel(account, Modifier.fillMaxWidth())
    }
}

@Composable
private fun SelfUIAppShellTopBar(
    title: String,
    subtitle: String?,
    onMenu: (() -> Unit)?,
    actions: (@Composable () -> Unit)?,
): Unit {
    Row(
        modifier = Modifier.fillMaxWidth().heightIn(min = 56.dp).background(SelfUIThemeColors.colorSurface).border(0.5.dp, SelfUIThemeColors.colorLine).padding(horizontal = SelfUITokens.spaceMd),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        if (onMenu != null) TextButton(onClick = onMenu) { Text("☰") }
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
            if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        if (actions != null) actions()
    }
}

/** Native shell account footer. */
@Composable
public fun SelfUIAppShellAccountPanel(
    account: SelfUIShellAccount,
    modifier: Modifier = Modifier,
): Unit {
    Row(
        modifier = modifier.heightIn(min = SelfUITokens.sizeTouchTarget).padding(vertical = SelfUITokens.spaceXs).clickable(enabled = account.onSelect != null) { account.onSelect?.invoke() },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        SelfUIAvatar(account.name, size = dev.selfui.core.generated.SelfUIControlSize.SMALL)
        Column(modifier = Modifier.weight(1f)) {
            Text(account.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
            Text(listOfNotNull(account.description, account.role, account.authMethod).joinToString(" · "), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
    }
}

/** A native declarative form dialog. Values are returned only after submit. */
@Composable
public fun SelfUIFormDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    title: String,
    fields: List<SelfUIFormField>,
    onSubmit: (Map<String, String>) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    submitLabel: String = "保存",
    busy: Boolean = false,
    error: String? = null,
): Unit {
    if (!open) return
    val values = remember(open, fields) { mutableStateMapOf<String, String>().apply { fields.forEach { put(it.name, it.value) } } }
    var attemptedSubmit by remember(fields) { mutableStateOf(false) }
    SelfUIDialog(open = open, onDismiss = { if (!busy) onOpenChange(false) }, title = title, modifier = modifier, description = description) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.fillMaxWidth().weight(1f, fill = false).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
                fields.forEach { field ->
                    val value = field.resolvedValue(values[field.name])
                    val issue = if (attemptedSubmit) field.validationError(value) else null
                    when (field.kind) {
                        SelfUIFormFieldKind.CHECKBOX -> SelfUICheckboxField(
                            checked = value == "true",
                            onCheckedChange = { values[field.name] = it.toString() },
                            label = if (field.required) "${field.label} *" else field.label,
                            description = field.hint, error = issue,
                            enabled = !field.disabled && !busy,
                        )
                        SelfUIFormFieldKind.SELECT -> SelfUISelect(
                            value = value.ifBlank { null },
                            options = field.options,
                            onValueChange = { values[field.name] = it },
                            label = if (field.required) "${field.label} *" else field.label,
                            placeholder = field.placeholder ?: "请选择",
                            description = field.hint, error = issue,
                            enabled = !field.disabled && !busy,
                        )
                        else -> SelfUITextField(
                            value = value,
                            onValueChange = { values[field.name] = it },
                            label = field.label,
                            placeholder = field.placeholder,
                            description = field.hint,
                            error = issue,
                            keyboardOptions = KeyboardOptions(keyboardType = when (field.kind) {
                                SelfUIFormFieldKind.PASSWORD -> KeyboardType.Password
                                SelfUIFormFieldKind.NUMBER -> KeyboardType.Decimal
                                SelfUIFormFieldKind.URL -> KeyboardType.Uri
                                else -> KeyboardType.Text
                            }),
                            enabled = !field.disabled && !busy,
                            required = field.required,
                            singleLine = field.kind != SelfUIFormFieldKind.TEXTAREA,
                            visualTransformation = if (field.kind == SelfUIFormFieldKind.PASSWORD) PasswordVisualTransformation() else VisualTransformation.None,
                        )
                    }
                }
                if (error != null) SelfUIInlineAlert(title = "无法提交", message = error, tone = SelfUITone.DANGER)
            }
            Spacer(Modifier.height(SelfUITokens.spaceMd))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = { if (!busy) onOpenChange(false) }, enabled = !busy) { Text("取消") }
                Button(
                    onClick = {
                        attemptedSubmit = true
                        val result = fields.associate { it.name to it.resolvedValue(values[it.name]) }
                        if (!busy && fields.all { it.validationError(result.getValue(it.name)) == null }) onSubmit(result)
                    },
                    enabled = !busy,
                ) { Text(if (busy) "处理中…" else submitLabel) }
            }
        }
    }
}

/** A native secret-entry dialog. */
@Composable
public fun SelfUISecretDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    title: String,
    label: String,
    onSubmit: (String) -> Unit,
    modifier: Modifier = Modifier,
    description: String? = null,
    busy: Boolean = false,
): Unit {
    var value by remember(open) { mutableStateOf("") }
    SelfUIDialog(open = open, onDismiss = { if (!busy) onOpenChange(false) }, title = title, modifier = modifier, description = description) {
        SelfUITextField(value, { value = it }, label, enabled = !busy, visualTransformation = PasswordVisualTransformation())
        Spacer(Modifier.height(SelfUITokens.spaceMd))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
            TextButton(onClick = { onOpenChange(false) }, enabled = !busy) { Text("取消") }
            Button(onClick = { if (value.isNotBlank()) onSubmit(value) }, enabled = !busy && value.isNotBlank()) { Text("确认") }
        }
    }
}

/** Native loading/error/content state boundary. */
@Composable
public fun SelfUILoadState(
    state: SelfUILoadingState,
    modifier: Modifier = Modifier,
    error: String? = null,
    onRetry: (() -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    when (state) {
        SelfUILoadingState.IDLE, SelfUILoadingState.LOADING -> SelfUIPageLoading(modifier = modifier)
        SelfUILoadingState.ERROR -> SelfUIResultState(
            title = "无法加载",
            description = error,
            tone = SelfUITone.DANGER,
            modifier = modifier,
            action = onRetry?.let { { OutlinedButton(onClick = it) { Text("重试") } } },
        )
        SelfUILoadingState.SUCCESS -> content()
    }
}

/** Native fallback for a failed application subtree. */
@Composable
public fun SelfUIErrorBoundary(
    failed: Boolean,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    if (failed) {
        SelfUIResultState(title = "页面暂时无法显示", description = "重新加载后可以继续。", tone = SelfUITone.DANGER, modifier = modifier, action = { Button(onClick = onRetry) { Text("重新加载") } })
    } else {
        content()
    }
}

/** A native resource workspace with optional preview panel. */
@Composable
public fun SelfUIResourceWorkspace(
    modifier: Modifier = Modifier,
    preview: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    BoxWithConstraints(modifier = modifier.fillMaxSize()) {
        if (preview != null && maxWidth >= 960.dp) {
            Row(modifier = Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
                Box(modifier = Modifier.weight(1f).fillMaxHeight()) { content() }
                Box(modifier = Modifier.widthIn(min = 320.dp, max = 480.dp).fillMaxHeight()) { preview() }
            }
        } else {
            Column(modifier = Modifier.fillMaxSize()) { content(); if (preview != null) preview() }
        }
    }
}

/** A two-pane resource browser layout. */
@Composable
public fun SelfUIResourceBrowserLayout(
    list: @Composable () -> Unit,
    detail: @Composable () -> Unit,
    modifier: Modifier = Modifier,
): Unit {
    Row(modifier = modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
        Box(modifier = Modifier.widthIn(min = 240.dp, max = 320.dp).fillMaxHeight()) { list() }
        Box(modifier = Modifier.weight(1f).fillMaxHeight()) { detail() }
    }
}

/** Native resource icon wrapper. */
@Composable
public fun SelfUIResourceIcon(
    title: String,
    modifier: Modifier = Modifier,
    image: androidx.compose.ui.graphics.painter.Painter? = null,
): Unit = SelfUIAvatar(title, modifier, image, dev.selfui.core.generated.SelfUIControlSize.SMALL)

/** Native resource preview shell. */
@Composable
public fun SelfUIResourcePreview(
    title: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit = SelfUISurface(modifier = modifier) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        content()
    }
}

/** One generic application record. */
public data class SelfUIRecord(
    public val id: String,
    public val title: String,
    public val description: String? = null,
    public val meta: String? = null,
    public val badge: String? = null,
)

/** Native record row. */
@Composable
public fun SelfUIRecordRow(
    record: SelfUIRecord,
    modifier: Modifier = Modifier,
    selected: Boolean = false,
    onSelect: (() -> Unit)? = null,
): Unit {
    Row(
        modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(SelfUITokens.radiusControl)).background(if (selected) SelfUIThemeColors.colorAccentSoft else SelfUIThemeColors.colorSurface).clickable(enabled = onSelect != null) { onSelect?.invoke() }.heightIn(min = SelfUITokens.sizeTouchTarget).padding(SelfUITokens.spaceMd),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(record.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
            if (record.description != null) Text(record.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        record.badge?.let { SelfUIBadge(it) }
        record.meta?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
    }
}

/** Native record list. */
@Composable
public fun SelfUIRecordList(
    records: List<SelfUIRecord>,
    modifier: Modifier = Modifier,
    selectedId: String? = null,
    onSelect: ((SelfUIRecord) -> Unit)? = null,
    emptyText: String = "暂无记录",
): Unit {
    if (records.isEmpty()) SelfUIEmptyState(emptyText, modifier) else Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        records.forEach { record -> SelfUIRecordRow(record, selected = record.id == selectedId, onSelect = onSelect?.let { { it(record) } }) }
    }
}

/** Native data workspace container. */
@Composable
public fun SelfUIDataWorkspace(
    modifier: Modifier = Modifier,
    header: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
    header?.invoke()
    content()
}

/** Native form grid. */
@Composable
public fun SelfUIFormGrid(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) { content() }

/** Inline note for data workspaces. */
@Composable
public fun SelfUIInlineNote(
    message: String,
    modifier: Modifier = Modifier,
    tone: SelfUITone = SelfUITone.INFO,
): Unit = SelfUIInlineAlert(modifier = modifier, message = message, tone = tone)

/** Metadata summary for data workspaces. */
@Composable
public fun SelfUIMetadataSummary(
    items: List<SelfUIKeyValueItem>,
    modifier: Modifier = Modifier,
): Unit = SelfUISurface(modifier = modifier) { SelfUIKeyValue(items) }

/** Native authentication layout. */
@Composable
public fun SelfUIAuthLayout(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    footer: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    Box(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas).padding(SelfUITokens.spaceXl), contentAlignment = Alignment.Center) {
        SelfUISurface(modifier = Modifier.widthIn(min = 280.dp, max = 420.dp), tone = dev.selfui.core.generated.SelfUISurfaceTone.RAISED) {
            Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontHeading, fontWeight = FontWeight(SelfUITokens.weightHeading))
                if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                Box(modifier = Modifier.fillMaxWidth()) { content() }
                footer?.invoke()
            }
        }
    }
}

/** Native authentication divider. */
@Composable
public fun SelfUIAuthDivider(modifier: Modifier = Modifier, label: String = "或"): Unit = Row(modifier = modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
    HorizontalDivider(modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorLine)
    Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    HorizontalDivider(modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorLine)
}

/** Native password input. */
@Composable
public fun SelfUIPasswordInput(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "密码",
    error: String? = null,
    enabled: Boolean = true,
): Unit = SelfUITextField(value, onValueChange, label, modifier, error = error, enabled = enabled, visualTransformation = PasswordVisualTransformation())

/** Native authentication progress. */
@Composable
public fun SelfUIAuthProgress(step: Int, total: Int, modifier: Modifier = Modifier, label: String? = null): Unit = Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    Text(label ?: "步骤 $step / $total", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    SelfUIProgress(value = (step.toFloat() / total.coerceAtLeast(1)).coerceIn(0f, 1f))
}

/** Native authentication error. */
@Composable
public fun SelfUIAuthError(modifier: Modifier = Modifier, title: String = "无法登录", message: String? = null, onRetry: (() -> Unit)? = null): Unit = SelfUIInlineAlert(modifier = modifier, title = title, message = message, tone = SelfUITone.DANGER, action = onRetry?.let { { TextButton(onClick = it) { Text("重试") } } })

/** Native full-screen authentication loading state. */
@Composable
public fun SelfUIAuthLoadingScreen(modifier: Modifier = Modifier, label: String = "正在加载…"): Unit = Box(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas), contentAlignment = Alignment.Center) { SelfUIPageLoading(label = label) }

/** Native authentication settings surface. */
@Composable
public fun SelfUIAuthenticationSettings(
    modifier: Modifier = Modifier,
    title: String = "认证设置",
    enabled: Boolean = true,
    content: @Composable () -> Unit,
): Unit = SelfUICard(modifier = modifier, title = title, description = if (enabled) "管理当前账户的登录方式与安全验证。" else "认证设置当前不可用。") { content() }

/** Native account identity model. */
public data class SelfUIAccountIdentity(
    public val name: String,
    public val role: String,
    public val username: String? = null,
    public val email: String? = null,
    public val authMethod: String? = null,
)

/** Native account settings surface. */
@Composable
public fun SelfUIAccountSettings(
    identity: SelfUIAccountIdentity,
    modifier: Modifier = Modifier,
    onChangePassword: (() -> Unit)? = null,
    onLinkAccount: (() -> Unit)? = null,
    content: @Composable () -> Unit = {},
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
        SelfUIPageHeader(title = "账户设置", subtitle = "${identity.role}${identity.authMethod?.let { " · $it" }.orEmpty()}")
        SelfUICard {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
                SelfUIAvatar(identity.name, size = dev.selfui.core.generated.SelfUIControlSize.LARGE)
                Column(modifier = Modifier.weight(1f)) {
                    Text(identity.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
                    Text(listOfNotNull(identity.username, identity.email).joinToString(" · "), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                }
            }
        }
        content()
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (onChangePassword != null) OutlinedButton(onClick = onChangePassword) { Text("更改密码") }
            if (onLinkAccount != null) OutlinedButton(onClick = onLinkAccount) { Text("关联账户") }
        }
    }
}

/** Native account password dialog. */
@Composable
public fun SelfUIAccountPasswordDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    onSubmit: (oldPassword: String, newPassword: String) -> Unit,
    modifier: Modifier = Modifier,
    busy: Boolean = false,
    error: String? = null,
): Unit {
    var old by remember(open) { mutableStateOf("") }
    var next by remember(open) { mutableStateOf("") }
    SelfUIDialog(open, { if (!busy) onOpenChange(false) }, "更改密码", modifier) {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
            SelfUIPasswordInput(old, { old = it }, label = "当前密码", enabled = !busy)
            SelfUIPasswordInput(next, { next = it }, label = "新密码", enabled = !busy)
            if (error != null) SelfUIAuthError(message = error)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = { onOpenChange(false) }, enabled = !busy) { Text("取消") }
                Button(onClick = { onSubmit(old, next) }, enabled = !busy && old.isNotBlank() && next.isNotBlank()) { Text("保存") }
            }
        }
    }
}

/** Native OAuth account-link dialog. */
@Composable
public fun SelfUIAccountOAuthDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    provider: String,
    onContinue: () -> Unit,
    modifier: Modifier = Modifier,
): Unit = SelfUIDialog(open, { onOpenChange(false) }, "关联 $provider", modifier, description = "系统浏览器或平台授权界面将接管登录流程。") {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
        TextButton(onClick = { onOpenChange(false) }) { Text("取消") }
        Button(onClick = onContinue) { Text("继续") }
    }
}
