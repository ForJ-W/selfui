package dev.selfui.core

import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.Text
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
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUILoadingState
import dev.selfui.core.generated.SelfUISurfaceTone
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
    public val icon: SelfUIIconKind? = null,
)

/** Account identity rendered by the native shell footer. */
public data class SelfUIShellAccount(
    public val name: String,
    public val description: String? = null,
    public val role: String? = null,
    public val authMethod: String? = null,
    public val onSelect: (() -> Unit)? = null,
    public val onSignOut: (() -> Unit)? = null,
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
                SelfUINavigationPanel(title, subtitle, navigation, account, Modifier.width(220.dp).fillMaxHeight())
                Box(modifier = Modifier.width(1.dp).fillMaxHeight().background(SelfUIThemeColors.colorLine))
                Column(modifier = Modifier.weight(1f).fillMaxHeight()) {
                    if (actions != null) SelfUIAppShellTopBar(title, subtitle, onMenu = null, actions = actions)
                    Box(modifier = Modifier.weight(1f).padding(horizontal = 32.dp, vertical = 24.dp).verticalScroll(rememberScrollState())) { content() }
                }
            }
        } else {
            ModalNavigationDrawer(
                drawerState = drawerState,
                gesturesEnabled = true,
                drawerContent = {
                    ModalDrawerSheet(drawerContainerColor = SelfUIThemeColors.colorSurfaceSoft) {
                        SelfUINavigationPanel(title, subtitle, navigation, account, Modifier.width(280.dp).fillMaxHeight())
                    }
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
        modifier = modifier.background(SelfUIThemeColors.colorSurfaceSoft).padding(SelfUITokens.spaceMd),
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            SelfUIBrandMark(size = 22.dp)
            Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontHeading, fontWeight = FontWeight(SelfUITokens.weightHeading))
        }
        if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Spacer(Modifier.height(SelfUITokens.spaceSm))
        navigation.forEach { item ->
            val shape = RoundedCornerShape(SelfUITokens.radiusControl)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(shape)
                    .background(if (item.selected) SelfUIThemeColors.colorSurface else Color.Transparent)
                    .let { if (item.selected) it.border(1.dp, SelfUIThemeColors.colorLine, shape) else it }
                    .clickable(enabled = !item.disabled, onClick = item.onSelect)
                    .heightIn(min = 40.dp)
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                if (item.icon != null) {
                    SelfUIIcon(
                        kind = item.icon,
                        size = 16.dp,
                        tint = when {
                            item.disabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.55f)
                            item.selected -> SelfUIThemeColors.colorAccentInk
                            else -> SelfUIThemeColors.colorMuted
                        },
                    )
                }
                Text(
                    item.label,
                    modifier = Modifier.weight(1f),
                    color = when {
                        item.disabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.55f)
                        item.selected -> SelfUIThemeColors.colorAccentInk
                        else -> SelfUIThemeColors.colorInk
                    },
                    fontSize = SelfUITokens.fontUi,
                    fontWeight = FontWeight(if (item.selected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
                )
                if (item.badge != null) SelfUIBadge(item.badge)
            }
        }
        Spacer(Modifier.weight(1f))
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        SelfUIAppShellAccountPanel(account, Modifier.fillMaxWidth(), onSettings = {})
    }
}

@Composable
private fun SelfUIAppShellTopBar(
    title: String,
    subtitle: String?,
    onMenu: (() -> Unit)?,
    actions: (@Composable () -> Unit)?,
): Unit {
    Column(modifier = Modifier.fillMaxWidth().background(SelfUIThemeColors.colorSurface)) {
        Row(
            modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = SelfUITokens.spaceLg, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
        ) {
            if (onMenu != null) {
                SelfUIButton(
                    text = "菜单",
                    onClick = onMenu,
                    variant = SelfUIButtonVariant.GHOST,
                    size = SelfUIControlSize.SMALL,
                    leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Menu, size = 18.dp, tint = SelfUIThemeColors.colorInk) },
                    iconOnly = true,
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
                if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
            if (actions != null) actions()
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
    }
}

/** Native shell account footer. */
@Composable
public fun SelfUIAppShellAccountPanel(
    account: SelfUIShellAccount,
    modifier: Modifier = Modifier,
    onSettings: (() -> Unit)? = null,
): Unit {
    Row(
        modifier = modifier.heightIn(min = SelfUITokens.sizeTouchTarget).padding(vertical = SelfUITokens.spaceXs).clickable(enabled = account.onSelect != null) { account.onSelect?.invoke() },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        SelfUIAvatar(account.name, size = dev.selfui.core.generated.SelfUIControlSize.SMALL)
        Column(modifier = Modifier.weight(1f)) {
            Text(account.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
            val meta = listOfNotNull(account.description, account.role, account.authMethod).joinToString(" · ")
            if (meta.isNotEmpty()) {
                Text(meta, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
        if (onSettings != null) {
            SelfUIButton(
                text = "设置",
                onClick = onSettings,
                variant = SelfUIButtonVariant.GHOST,
                size = SelfUIControlSize.SMALL,
                leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Settings, size = 15.dp, tint = SelfUIThemeColors.colorMuted) },
                iconOnly = true,
            )
        }
        if (account.onSignOut != null) {
            SelfUIButton(
                text = "退出",
                onClick = account.onSignOut,
                variant = SelfUIButtonVariant.GHOST,
                size = SelfUIControlSize.SMALL,
                leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.LogOut, size = 15.dp, tint = SelfUIThemeColors.colorMuted) },
                iconOnly = true,
            )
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
    SelfUIDialog(
        open = open,
        onDismiss = { if (!busy) onOpenChange(false) },
        title = title,
        modifier = modifier,
        description = description,
        footer = {
            SelfUIButton(
                text = "取消",
                onClick = { if (!busy) onOpenChange(false) },
                variant = SelfUIButtonVariant.SECONDARY,
                enabled = !busy,
            )
            SelfUIButton(
                text = if (busy) "处理中…" else submitLabel,
                onClick = {
                    attemptedSubmit = true
                    val result = fields.associate { it.name to it.resolvedValue(values[it.name]) }
                    if (!busy && fields.all { it.validationError(result.getValue(it.name)) == null }) onSubmit(result)
                },
                variant = SelfUIButtonVariant.PRIMARY,
                enabled = !busy,
                busy = busy,
            )
        },
    ) {
        Column(
            modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
        ) {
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
    secretValue: String? = null,
    busy: Boolean = false,
): Unit {
    var value by remember(open) { mutableStateOf("") }
    SelfUIDialog(
        open = open,
        onDismiss = { if (!busy) onOpenChange(false) },
        title = title,
        modifier = modifier,
        description = description,
        footer = {
            if (secretValue != null) {
                SelfUIButton(text = "我已保存", onClick = { onSubmit(secretValue) }, variant = SelfUIButtonVariant.PRIMARY, enabled = !busy, busy = busy)
            } else {
                SelfUIButton(text = "取消", onClick = { onOpenChange(false) }, variant = SelfUIButtonVariant.SECONDARY, enabled = !busy)
                SelfUIButton(text = "确认", onClick = { if (value.isNotBlank()) onSubmit(value) }, variant = SelfUIButtonVariant.PRIMARY, enabled = !busy && value.isNotBlank(), busy = busy)
            }
        },
    ) {
        if (secretValue != null) {
            SelfUICopyValue(value = secretValue, secret = true)
        } else {
            SelfUITextField(value, { value = it }, label, enabled = !busy, visualTransformation = PasswordVisualTransformation())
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
            action = onRetry?.let { { SelfUIButton(text = "重试", onClick = it, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL) } },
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
        SelfUIResultState(
            title = "页面暂时无法显示",
            description = "重新加载后可以继续。",
            tone = SelfUITone.DANGER,
            modifier = modifier,
            action = { SelfUIButton(text = "重新加载", onClick = onRetry, variant = SelfUIButtonVariant.PRIMARY) },
        )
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
            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) { content(); if (preview != null) preview() }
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
    BoxWithConstraints(modifier = modifier.fillMaxWidth()) {
        if (maxWidth >= 960.dp) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
                Box(modifier = Modifier.widthIn(min = 240.dp, max = 320.dp)) { list() }
                Box(modifier = Modifier.weight(1f)) { detail() }
            }
        } else {
            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
                list()
                detail()
            }
        }
    }
}

/** Native resource icon wrapper. */
@Composable
public fun SelfUIResourceIcon(
    title: String,
    modifier: Modifier = Modifier,
    image: androidx.compose.ui.graphics.painter.Painter? = null,
    iconKind: SelfUIIconKind = SelfUIIconKind.FileText,
): Unit {
    if (image != null) {
        SelfUIAvatar(title, modifier, image, dev.selfui.core.generated.SelfUIControlSize.SMALL)
        return
    }
    val shape = RoundedCornerShape(8.dp)
    Box(
        modifier = modifier
            .size(28.dp)
            .clip(shape)
            .background(SelfUIThemeColors.colorWarningSoft)
            .border(1.dp, SelfUIThemeColors.colorWarning.copy(alpha = 0.25f), shape),
        contentAlignment = Alignment.Center,
    ) {
        SelfUIIcon(kind = iconKind, size = 15.dp, tint = SelfUIThemeColors.colorWarning)
    }
}

/** Native resource preview shell. */
@Composable
public fun SelfUIResourcePreview(
    title: String = "",
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit = Box(
    modifier = modifier
        .fillMaxWidth()
        .heightIn(min = 160.dp)
        .clip(RoundedCornerShape(SelfUITokens.radiusPanel))
        .background(SelfUIThemeColors.colorSurfaceSoft)
        .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusPanel))
        .padding(SelfUITokens.spaceLg),
) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
        if (title.isNotBlank()) {
            Text(title, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
        }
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
        modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(SelfUITokens.radiusControl)).background(if (selected) SelfUIThemeColors.colorAccentSoft else Color.Transparent).clickable(enabled = onSelect != null) { onSelect?.invoke() }.heightIn(min = SelfUITokens.sizeTouchTarget).padding(SelfUITokens.spaceMd),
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
    if (records.isEmpty()) SelfUIEmptyState(emptyText, modifier) else Column(modifier = modifier.fillMaxWidth()) {
        records.forEachIndexed { index, record ->
            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
            SelfUIRecordRow(record, selected = record.id == selectedId, onSelect = onSelect?.let { { it(record) } })
        }
    }
}

/** Native data workspace container. */
@Composable
public fun SelfUIDataWorkspace(
    modifier: Modifier = Modifier,
    header: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusCard)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, shape)
            .padding(SelfUITokens.spaceLg),
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
    ) {
        header?.invoke()
        content()
    }
}

/** Native form grid. */
@Composable
public fun SelfUIFormGrid(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit = Row(modifier = modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) { content() }

/** Inline note for data workspaces. */
@Composable
public fun SelfUIInlineNote(
    message: String,
    modifier: Modifier = Modifier,
    tone: SelfUITone = SelfUITone.INFO,
): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(SelfUIThemeColors.colorSurfaceSoft)
            .border(1.dp, SelfUIThemeColors.colorLine, shape)
            .padding(horizontal = SelfUITokens.spaceMd, vertical = SelfUITokens.spaceSm),
    ) {
        Text(message, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    }
}

/** Metadata summary for data workspaces. */
@Composable
public fun SelfUIMetadataSummary(
    items: List<SelfUIKeyValueItem>,
    modifier: Modifier = Modifier,
): Unit = SelfUIKeyValue(items, modifier = modifier)

/** Native authentication layout. */
@Composable
public fun SelfUIAuthLayout(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    showBrandMark: Boolean = true,
    brandName: String? = null,
    footer: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    val cardShape = RoundedCornerShape(20.dp)
    val accent = SelfUIThemeColors.colorAccent
    val gridColor = accent.copy(alpha = 0.05f)
    val shapeFill = accent.copy(alpha = 0.03f)
    val shapeStroke = accent.copy(alpha = 0.18f)
    Box(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val stepPx = 48.dp.toPx()
            var x = stepPx
            while (x < size.width) {
                drawLine(gridColor, Offset(x, 0f), Offset(x, size.height), strokeWidth = 1f)
                x += stepPx
            }
            var y = stepPx
            while (y < size.height) {
                drawLine(gridColor, Offset(0f, y), Offset(size.width, y), strokeWidth = 1f)
                y += stepPx
            }
            val cr = CornerRadius(24.dp.toPx(), 24.dp.toPx())
            val w1 = minOf(size.width * 0.44f, 560.dp.toPx())
            val h1 = minOf(size.width * 0.32f, 320.dp.toPx())
            val s1 = Offset((size.width / 2f) - 150.dp.toPx() - w1, size.height * 0.12f)
            rotate(-12f, pivot = Offset(s1.x + w1 / 2f, s1.y + h1 / 2f)) {
                drawRoundRect(shapeFill, s1, Size(w1, h1), cr)
                drawRoundRect(shapeStroke, s1, Size(w1, h1), cr, style = Stroke(1f))
            }
            val s2 = Offset((size.width / 2f) + 170.dp.toPx(), size.height - size.height * 0.10f - h1)
            rotate(14f, pivot = Offset(s2.x + w1 / 2f, s2.y + h1 / 2f)) {
                drawRoundRect(shapeFill, s2, Size(w1, h1), cr)
                drawRoundRect(shapeStroke, s2, Size(w1, h1), cr, style = Stroke(1f))
            }
            val w3 = minOf(size.width * 0.24f, 300.dp.toPx())
            val s3 = Offset((size.width / 2f) + 230.dp.toPx(), size.height - size.height * 0.16f - h1)
            rotate(28f, pivot = Offset(s3.x + w3 / 2f, s3.y + h1 / 2f)) {
                drawRoundRect(shapeFill, s3, Size(w3, h1), cr)
                drawRoundRect(shapeStroke, s3, Size(w3, h1), cr, style = Stroke(1f))
            }
        }
        Column(
            modifier = Modifier
                .padding(SelfUITokens.spaceXl)
                .widthIn(min = 280.dp, max = 432.dp)
                .shadow(4.dp, cardShape, clip = false)
                .clip(cardShape)
                .background(SelfUIThemeColors.colorSurface)
                .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
                .padding(36.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp),
            horizontalAlignment = Alignment.Start,
        ) {
            if (showBrandMark) {
                if (!brandName.isNullOrBlank()) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        SelfUIBrandMark(size = 40.dp)
                        Text(brandName, color = SelfUIThemeColors.colorInk, fontSize = 24.sp, fontWeight = FontWeight(SelfUITokens.weightHeading))
                    }
                } else {
                    SelfUIBrandMark(size = 40.dp)
                }
            }
            Column(horizontalAlignment = Alignment.Start, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = 25.sp, fontWeight = FontWeight(SelfUITokens.weightHeading))
                if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
            }
            Box(modifier = Modifier.fillMaxWidth()) { content() }
            footer?.let { Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { it() } }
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

/** Native password input with inline visibility toggle. */
@Composable
public fun SelfUIPasswordInput(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "密码",
    placeholder: String? = null,
    error: String? = null,
    enabled: Boolean = true,
    initialVisible: Boolean = false,
): Unit {
    var visible by remember(initialVisible) { mutableStateOf(initialVisible) }
    SelfUITextField(
        value = value,
        onValueChange = onValueChange,
        label = label,
        placeholder = placeholder,
        modifier = modifier,
        error = error,
        enabled = enabled,
        visualTransformation = if (visible) VisualTransformation.None else PasswordVisualTransformation(),
        trailingIcon = {
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .clickable(enabled = enabled, role = androidx.compose.ui.semantics.Role.Button) { visible = !visible }
                    .padding(6.dp),
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(
                    kind = if (visible) SelfUIIconKind.EyeOff else SelfUIIconKind.Eye,
                    contentDescription = if (visible) "隐藏密码" else "显示密码",
                    size = 16.dp,
                    tint = SelfUIThemeColors.colorMuted,
                )
            }
        },
    )
}

/** Native authentication progress with Web-style step dots. */
@Composable
public fun SelfUIAuthProgress(
    step: Int,
    total: Int,
    modifier: Modifier = Modifier,
    label: String? = null,
    onLocal: (() -> Unit)? = null,
): Unit =
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            repeat(total.coerceAtLeast(1)) { idx ->
                val active = idx < step
                Box(
                    modifier = Modifier
                        .size(if (active) 8.dp else 6.dp)
                        .clip(CircleShape)
                        .background(if (active) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorLineStrong),
                )
            }
        }
        val text = label ?: "步骤 $step / $total"
        if (text.isNotBlank()) {
            Text(text, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        if (onLocal != null) {
            SelfUIButton(text = "密码登录", onClick = onLocal, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
        }
    }

/** Native authentication error. */
@Composable
public fun SelfUIAuthError(
    modifier: Modifier = Modifier,
    title: String = "暂时无法加载",
    message: String? = null,
    onRetry: (() -> Unit)? = null,
    onPasswordLogin: (() -> Unit)? = null,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm), horizontalAlignment = Alignment.CenterHorizontally) {
    SelfUIInlineAlert(
        title = title,
        message = message,
        tone = SelfUITone.DANGER,
    )
    if (onPasswordLogin != null) {
        SelfUIButton(
            text = "密码登录",
            onClick = onPasswordLogin,
            modifier = Modifier.fillMaxWidth(),
            variant = SelfUIButtonVariant.PRIMARY,
            trailingIcon = { SelfUIIcon(kind = SelfUIIconKind.ArrowRight, size = 15.dp, tint = SelfUIThemeColors.colorOnAccent) },
        )
    }
    if (onRetry != null) {
        SelfUIButton(
            text = "重试",
            onClick = onRetry,
            variant = if (onPasswordLogin != null) SelfUIButtonVariant.GHOST else SelfUIButtonVariant.SECONDARY,
            leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.RefreshCw, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
        )
    }
}

/** Native full-screen authentication loading state. */
@Composable
public fun SelfUIAuthLoadingScreen(
    modifier: Modifier = Modifier,
    label: String = "正在加载…",
    compactDots: Boolean = true,
): Unit = Box(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas), contentAlignment = if (compactDots) Alignment.TopCenter else Alignment.Center) {
    if (compactDots) {
        Row(modifier = Modifier.padding(top = 24.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            repeat(3) { idx ->
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(if (idx == 0) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorLineStrong),
                )
            }
        }
    } else {
        SelfUIPageLoading(label = label)
    }
}

/** Native authentication settings surface. */
@Composable
public fun SelfUIAuthenticationSettings(
    modifier: Modifier = Modifier,
    title: String = "认证设置",
    enabled: Boolean = true,
    onEnabledChange: ((Boolean) -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit = Box(modifier = modifier.fillMaxWidth(), contentAlignment = Alignment.TopStart) {
    SelfUICard(
        modifier = Modifier.widthIn(max = 900.dp),
        title = title,
        icon = SelfUIIconKind.ShieldCheck,
        description = if (enabled) "管理当前账户的登录方式、OIDC 身份源与安全验证。" else "认证设置当前不可用。",
        actions = { SelfUIBadge(if (enabled) "已启用" else "已停用", tone = if (enabled) SelfUITone.SUCCESS else SelfUITone.NEUTRAL) },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
            if (onEnabledChange != null) {
                SelfUISwitch(
                    checked = enabled,
                    onCheckedChange = onEnabledChange,
                    label = "启用统一认证策略",
                    description = "允许成员通过已配置的密码或单点登录方式访问工作区。",
                )
            }
            content()
        }
    }
}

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
    linkedProvider: String? = "Enterprise OIDC",
    onSignOut: (() -> Unit)? = null,
    content: @Composable () -> Unit = {},
): Unit {
    val isBound = !linkedProvider.isNullOrBlank()
    Box(modifier = modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
        Column(modifier = Modifier.widthIn(max = 920.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
            SelfUIPageHeader(title = "账户")
            val cardShape = RoundedCornerShape(16.dp)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(cardShape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
                    .padding(28.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                val initial = identity.name.trim().firstOrNull()?.uppercase() ?: "?"
                Box(
                    modifier = Modifier
                        .size(60.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(SelfUIThemeColors.colorSurfaceSoft)
                        .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(initial, color = SelfUIThemeColors.colorInk, fontSize = 24.sp, fontWeight = FontWeight.SemiBold)
                }
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(identity.name, color = SelfUIThemeColors.colorInk, fontSize = 21.sp, fontWeight = FontWeight.Bold)
                    val handle = identity.username?.let { if (it.startsWith("@")) it else "@$it" }
                    if (handle != null) {
                        Text(handle, color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                        identity.email?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = 13.sp) }
                        identity.authMethod?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = 13.sp) }
                    }
                }
                if (identity.role.isNotBlank()) {
                    val roleShape = RoundedCornerShape(6.dp)
                    Row(
                        modifier = Modifier
                            .align(Alignment.Top)
                            .clip(roleShape)
                            .background(SelfUIThemeColors.colorSurfaceSoft)
                            .border(1.dp, SelfUIThemeColors.colorLine, roleShape)
                            .padding(horizontal = 8.dp, vertical = 3.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        SelfUIIcon(kind = SelfUIIconKind.Shield, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
                        Text(identity.role, color = SelfUIThemeColors.colorMuted, fontSize = 12.sp, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    }
                }
            }
            content()
            if (onChangePassword != null || onLinkAccount != null) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(cardShape)
                        .background(SelfUIThemeColors.colorSurface)
                        .border(1.dp, SelfUIThemeColors.colorLine, cardShape),
                ) {
                    Text(
                        "登录与安全",
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 20.dp),
                        color = SelfUIThemeColors.colorInk,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                    HorizontalDivider(color = SelfUIThemeColors.colorLine)
                    if (onChangePassword != null) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(24.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(18.dp),
                        ) {
                            Box(
                                modifier = Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(SelfUIThemeColors.colorSurfaceSoft),
                                contentAlignment = Alignment.Center,
                            ) {
                                SelfUIIcon(kind = SelfUIIconKind.KeyRound, size = 20.dp, tint = SelfUIThemeColors.colorMuted)
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("本地密码", color = SelfUIThemeColors.colorInk, fontSize = 14.sp, fontWeight = FontWeight(SelfUITokens.weightLabel))
                                Text("已设置", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                            }
                            SelfUIButton(text = "修改密码", onClick = onChangePassword, modifier = Modifier.widthIn(min = 104.dp).heightIn(min = 44.dp), variant = SelfUIButtonVariant.SECONDARY)
                        }
                    }
                    if (onChangePassword != null && onLinkAccount != null) HorizontalDivider(color = SelfUIThemeColors.colorLine)
                    if (onLinkAccount != null) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(24.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(18.dp),
                        ) {
                            Box(
                                modifier = Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(SelfUIThemeColors.colorSurfaceSoft),
                                contentAlignment = Alignment.Center,
                            ) {
                                SelfUIIcon(kind = SelfUIIconKind.Link2, size = 20.dp, tint = SelfUIThemeColors.colorMuted)
                            }
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Text("统一登录", color = SelfUIThemeColors.colorInk, fontSize = 14.sp, fontWeight = FontWeight(SelfUITokens.weightLabel))
                                    SelfUIBadge(if (isBound) "已绑定" else "未绑定", tone = if (isBound) SelfUITone.SUCCESS else SelfUITone.NEUTRAL)
                                }
                                if (isBound) Text(linkedProvider!!, color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                            }
                            SelfUIButton(
                                text = if (isBound) "解除绑定" else "绑定账户",
                                onClick = onLinkAccount,
                                modifier = Modifier.widthIn(min = 104.dp).heightIn(min = 44.dp),
                                variant = if (isBound) SelfUIButtonVariant.DANGER else SelfUIButtonVariant.SECONDARY,
                            )
                        }
                    }
                }
            }
            if (onSignOut != null) {
                SelfUIButton(
                    text = "退出登录",
                    onClick = onSignOut,
                    modifier = Modifier.heightIn(min = 44.dp),
                    variant = SelfUIButtonVariant.SECONDARY,
                    leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.LogOut, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
                )
            }
        }
    }
}

/** Native account password dialog with mismatch check. */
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
    var confirm by remember(open) { mutableStateOf("") }
    var mismatchError by remember(open) { mutableStateOf<String?>(null) }
    val activeError = error ?: mismatchError
    SelfUIDialog(
        open = open,
        onDismiss = { if (!busy) onOpenChange(false) },
        title = "修改密码",
        description = "修改后，其他设备需重新登录。",
        modifier = modifier,
        footer = {
            SelfUIButton(text = "取消", onClick = { onOpenChange(false) }, variant = SelfUIButtonVariant.SECONDARY, enabled = !busy)
            SelfUIButton(
                text = "保存",
                onClick = {
                    if (next != confirm) {
                        mismatchError = "两次密码不一致"
                    } else {
                        mismatchError = null
                        onSubmit(old, next)
                    }
                },
                variant = SelfUIButtonVariant.PRIMARY,
                enabled = !busy && old.isNotBlank() && next.isNotBlank() && confirm.isNotBlank(),
                busy = busy,
            )
        },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
            SelfUIPasswordInput(old, { old = it; mismatchError = null }, label = "当前密码", enabled = !busy)
            SelfUIPasswordInput(next, { next = it; mismatchError = null }, label = "新密码", enabled = !busy)
            Text("至少 8 位字符", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            SelfUIPasswordInput(confirm, { confirm = it; mismatchError = null }, label = "确认新密码", enabled = !busy)
            if (activeError != null) SelfUIAuthError(message = activeError)
        }
    }
}

/** Native OAuth account-link and unlink dialog. */
@Composable
public fun SelfUIAccountOAuthDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    provider: String,
    onContinue: () -> Unit,
    modifier: Modifier = Modifier,
    linked: Boolean = false,
    requirePassword: Boolean = false,
    onUnlink: ((String?) -> Unit)? = null,
): Unit {
    var password by remember(open) { mutableStateOf("") }
    SelfUIDialog(
        open = open,
        onDismiss = { onOpenChange(false) },
        title = if (linked) "解除绑定" else "绑定账户",
        modifier = modifier,
        description = if (linked) {
            "仅解除当前应用的绑定并撤销其 OAuth 会话，不影响本地账户、数据和其他应用。"
        } else {
            "将使用身份服务中当前登录的账户。如需更换，请先在身份服务中切换账号，再继续。"
        },
        footer = {
            SelfUIButton(text = "取消", onClick = { onOpenChange(false) }, variant = SelfUIButtonVariant.SECONDARY)
            SelfUIButton(
                text = if (linked) "确认解除" else "继续绑定",
                onClick = {
                    if (linked && onUnlink != null) onUnlink(if (requirePassword) password else null)
                    else onContinue()
                },
                variant = if (linked) SelfUIButtonVariant.DANGER else SelfUIButtonVariant.PRIMARY,
                enabled = !(linked && requirePassword && password.isBlank()),
            )
        },
    ) {
        if (linked && requirePassword) {
            Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                SelfUIPasswordInput(password, { password = it }, label = "本地密码")
                Text("使用 OAuth 登录的设备将退出，请使用本地密码重新登录。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
    }
}
