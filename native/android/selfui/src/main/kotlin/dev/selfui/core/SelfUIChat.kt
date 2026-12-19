package dev.selfui.core

import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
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
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUIActivityStatus
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIChatRole
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUISurfacePadding
import dev.selfui.core.generated.SelfUISurfaceTone
import dev.selfui.core.generated.SelfUITone
import dev.selfui.core.generated.SelfUITokens
import kotlinx.coroutines.launch

/** A native chat attachment. Binary content remains owned by the host. */
public data class SelfUIChatAttachment(
    public val name: String,
    public val sizeBytes: Long = 0,
    public val mimeType: String? = null,
    public val uri: Uri? = null,
    public val image: Painter? = null,
    public val sampleCover: String? = null,
)

/** One chat message rendered by the native chat components. */
public data class SelfUIChatMessageData(
    public val id: String,
    public val role: SelfUIChatRole,
    public val content: String,
    public val author: String? = null,
    public val timestamp: String? = null,
    public val status: SelfUIActivityStatus = SelfUIActivityStatus.COMPLETE,
    public val attachments: List<SelfUIChatAttachment> = emptyList(),
)

/** One chat session in native navigation. */
public data class SelfUIChatSession(
    public val id: String,
    public val title: String,
    public val subtitle: String? = null,
    public val meta: String? = null,
    public val active: Boolean = false,
    public val unread: Int = 0,
)

/** One grouped chat history section. */
public data class SelfUIChatSessionGroup(
    public val title: String,
    public val sessions: List<SelfUIChatSession>,
    public val emptyLabel: String? = null,
    public val icon: SelfUIIconKind? = null,
    public val trailingIcons: List<SelfUIIconKind> = emptyList(),
    public val subgroups: List<SelfUIChatSessionGroup> = emptyList(),
)

/** One suggested follow-up prompt. */
public data class SelfUIChatFollowUp(
    public val label: String,
    public val onSelect: () -> Unit = {},
    public val description: String? = null,
)

/** One plan item and its platform-owned execution status. */
public data class SelfUIChatPlanItem(
    public val title: String,
    public val description: String? = null,
    public val status: SelfUIActivityStatus = SelfUIActivityStatus.PENDING,
)

/** A lazily expandable tool detail. */
public data class SelfUIChatToolDetail(
    public val title: String,
    public val detail: String,
)

/** One native command transcript entry. */
public data class SelfUIChatCommand(
    public val command: String,
    public val output: String? = null,
    public val exitCode: Int? = null,
    public val status: SelfUIActivityStatus = SelfUIActivityStatus.PENDING,
)

/** One changed file in chat review. */
public data class SelfUIChatFileChange(
    public val path: String,
    public val status: String = "modified",
    public val additions: Int = 0,
    public val deletions: Int = 0,
    public val patch: String? = null,
)

/** A native approval request. */
public data class SelfUIChatApprovalRequest(
    public val title: String,
    public val description: String,
    public val status: SelfUIActivityStatus = SelfUIActivityStatus.BLOCKED,
    public val command: String? = null,
)

/** A model/speed/command choice for native composer menus. */
public data class SelfUIChatChoice(
    public val value: String,
    public val label: String,
    public val description: String? = null,
)

/** Native voice state with no implicit microphone access. */
public data class SelfUIChatVoiceState(
    public val available: Boolean = true,
    public val recording: Boolean = false,
    public val paused: Boolean = false,
    public val durationMs: Long = 0,
    public val levels: List<Float> = emptyList(),
)

/** Root Chat layout. The host owns transport, persistence and permissions. */
@Composable
public fun SelfUIChatPage(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    sidebar: (@Composable () -> Unit)? = null,
    sidebarOpen: Boolean = false,
    onSidebarOpenChange: (Boolean) -> Unit = {},
    headerActions: (@Composable () -> Unit)? = null,
    composer: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit = SelfUIAgentTheme {
    val drawerState = rememberDrawerState(if (sidebarOpen) DrawerValue.Open else DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    LaunchedEffect(sidebarOpen) {
        if (sidebarOpen && !drawerState.isOpen) drawerState.open()
        if (!sidebarOpen && drawerState.isOpen) drawerState.close()
    }
    BoxWithConstraints(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas)) {
        if (sidebar != null && maxWidth >= 920.dp) {
            Row(modifier = Modifier.fillMaxSize()) {
                Box(modifier = Modifier.width(260.dp).fillMaxHeight().background(SelfUIThemeColors.colorSidebarSurface)) { sidebar() }
                Box(modifier = Modifier.width(1.dp).fillMaxHeight().background(SelfUIThemeColors.colorSidebarBorder))
                Column(modifier = Modifier.weight(1f).fillMaxHeight()) {
                    SelfUIChatHeader(
                        title,
                        subtitle = subtitle,
                        leading = { onSidebarOpenChange(!sidebarOpen) },
                        actions = headerActions,
                    )
                    Box(modifier = Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = SelfUITokens.spaceXl)) { content() }
                    composer?.let {
                        Box(modifier = Modifier.fillMaxWidth().padding(horizontal = SelfUITokens.spaceXl, vertical = SelfUITokens.spaceMd)) {
                            it()
                        }
                    }
                }
            }
        } else {
            ModalNavigationDrawer(
                drawerState = drawerState,
                drawerContent = {
                    ModalDrawerSheet(drawerContainerColor = SelfUIThemeColors.colorSidebarSurface) {
                        if (sidebar != null) Box(Modifier.width(280.dp).fillMaxHeight()) { sidebar() }
                    }
                },
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    SelfUIChatHeader(title, subtitle = subtitle, leading = if (sidebar != null) ({ scope.launch { drawerState.open(); onSidebarOpenChange(true) } }) else null, actions = headerActions)
                    Box(modifier = Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = SelfUITokens.spaceLg)) { content() }
                    composer?.let {
                        Box(modifier = Modifier.fillMaxWidth().padding(horizontal = SelfUITokens.spaceLg, vertical = SelfUITokens.spaceSm)) {
                            it()
                        }
                    }
                }
            }
        }
    }
}

/** Native chat header. */
@Composable
public fun SelfUIChatHeader(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    status: String? = null,
    leading: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    onBack: (() -> Unit)? = null,
): Unit = SelfUIChatHeader(title, false, modifier, subtitle, status, leading, actions, onBack)

@Composable
public fun SelfUIChatHeader(
    title: String,
    sidebarOpen: Boolean,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    status: String? = null,
    leading: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    onBack: (() -> Unit)? = null,
): Unit {
    Column(modifier = modifier.fillMaxWidth().background(SelfUIThemeColors.colorSurface)) {
        Row(
            modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp).padding(horizontal = SelfUITokens.spaceLg, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
        ) {
            if (onBack != null) {
                SelfUIButton(
                    text = "返回",
                    onClick = onBack,
                    variant = SelfUIButtonVariant.GHOST,
                    size = SelfUIControlSize.SMALL,
                    leadingIcon = { SelfUIIcon(SelfUIIconKind.ArrowLeft, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
                    iconOnly = true,
                )
            } else if (leading != null) {
                SelfUIChatSidebarToggle(sidebarOpen, leading)
            }
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
                if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                if (status != null) SelfUIBadge(status)
            }
            actions?.invoke()
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
    }
}

/** Chat workspace with an optional native artifact pane. */
@Composable
public fun SelfUIChatWorkspace(
    modifier: Modifier = Modifier,
    artifactOpen: Boolean = false,
    artifact: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    BoxWithConstraints(modifier = modifier.fillMaxSize()) {
        if (artifactOpen && artifact != null && maxWidth >= 1040.dp) {
            Row(modifier = Modifier.fillMaxSize(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
                Box(modifier = Modifier.weight(1f).fillMaxHeight()) { content() }
                Box(modifier = Modifier.widthIn(min = 340.dp, max = 520.dp).fillMaxHeight()) { artifact() }
            }
        } else {
            Column(modifier = Modifier.fillMaxSize()) { content(); if (artifactOpen) artifact?.invoke() }
        }
    }
}

/** Native chat header action row. */
@Composable
public fun SelfUIChatHeaderActions(
    modifier: Modifier = Modifier,
    findOpen: Boolean = false,
    onFind: (() -> Unit)? = null,
    reviewOpen: Boolean = false,
    onReview: (() -> Unit)? = null,
    onMore: (() -> Unit)? = null,
    iconOnly: Boolean = true,
): Unit {
    Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs), verticalAlignment = Alignment.CenterVertically) {
        if (onFind != null) {
            SelfUIButton(
                text = if (findOpen) "关闭查找" else "查找",
                onClick = onFind,
                variant = if (findOpen) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST,
                size = SelfUIControlSize.SMALL,
                leadingIcon = { SelfUIIcon(SelfUIIconKind.Search, size = 14.dp, tint = SelfUIThemeColors.colorInk) },
                iconOnly = iconOnly,
            )
        }
        if (onReview != null) {
            SelfUIButton(
                text = if (reviewOpen) "关闭审阅" else "审阅",
                onClick = onReview,
                variant = if (reviewOpen) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST,
                size = SelfUIControlSize.SMALL,
                leadingIcon = { SelfUIIcon(SelfUIIconKind.FileDiff, size = 14.dp, tint = SelfUIThemeColors.colorInk) },
                iconOnly = iconOnly,
            )
        }
        if (onMore != null) {
            SelfUIButton(
                text = "更多",
                onClick = onMore,
                variant = SelfUIButtonVariant.GHOST,
                size = SelfUIControlSize.SMALL,
                leadingIcon = { SelfUIIcon(SelfUIIconKind.Ellipsis, size = 14.dp, tint = SelfUIThemeColors.colorInk) },
                iconOnly = true,
            )
        }
    }
}

/** Native user message. */
@Composable
public fun SelfUIChatUserMessage(
    content: String,
    modifier: Modifier = Modifier,
    author: String? = null,
    timestamp: String? = null,
    attachments: List<SelfUIChatAttachment> = emptyList(),
    actions: (@Composable () -> Unit)? = null,
): Unit {
    Column(modifier = modifier.fillMaxWidth(), horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (author != null || timestamp != null) Text(listOfNotNull(author, timestamp).joinToString(" · "), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Column(
            modifier = Modifier
                .widthIn(max = 680.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(SelfUIThemeColors.colorBubble)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
        ) {
            if (content.isNotEmpty()) {
                Text(
                    text = content,
                    color = SelfUIThemeColors.colorInk,
                    fontSize = SelfUITokens.fontBody,
                )
            }
            if (attachments.isNotEmpty()) {
                SelfUIChatAttachments(attachments)
            }
        }
        actions?.invoke()
    }
}

/** Native assistant reply action row. */
@Composable
public fun SelfUIChatReplyActions(
    modifier: Modifier = Modifier,
    timestamp: String? = null,
    feedback: String? = null,
    onCopy: (() -> Unit)? = null,
    onRetry: (() -> Unit)? = null,
    onFeedback: ((String) -> Unit)? = null,
): Unit {
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
        if (onCopy != null) SelfUIButton("复制", onCopy, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Copy, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true)
        if (onFeedback != null) {
            SelfUIButton(if (feedback == "up") "已赞" else "赞", { onFeedback("up") }, variant = if (feedback == "up") SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.ThumbsUp, size = 14.dp, tint = if (feedback == "up") SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted) }, iconOnly = true)
            SelfUIButton(if (feedback == "down") "已踩" else "踩", { onFeedback("down") }, variant = if (feedback == "down") SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.ThumbsDown, size = 14.dp, tint = if (feedback == "down") SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted) }, iconOnly = true)
        }
        if (onRetry != null) SelfUIButton("重试", onRetry, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.RotateCw, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true)
        if (timestamp != null) Text(timestamp, modifier = Modifier.padding(start = 6.dp), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    }
}

/** Native project selection and creation dialog. */
@Composable
public fun SelfUIChatProjectDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    onSubmit: (String) -> Unit,
    modifier: Modifier = Modifier,
    projects: List<SelfUIChatChoice> = emptyList(),
    selectedValue: String? = null,
    createMode: Boolean = false,
    onCreateProject: ((String, String) -> Unit)? = null,
): Unit {
    var selected by remember(open, selectedValue, projects) {
        mutableStateOf(projects.firstOrNull { it.value == selectedValue }?.value ?: projects.firstOrNull()?.value.orEmpty())
    }
    var isCreate by remember(open, createMode, projects) {
        mutableStateOf(createMode || projects.isEmpty())
    }
    var projectName by remember(open) { mutableStateOf("") }
    var projectPath by remember(open) { mutableStateOf("") }
    SelfUIDialog(
        open = open,
        onDismiss = { onOpenChange(false) },
        title = if (isCreate) "添加项目" else "选择项目",
        modifier = modifier,
        footer = {
            SelfUIButton("取消", { onOpenChange(false) }, variant = SelfUIButtonVariant.SECONDARY)
            if (isCreate) {
                SelfUIButton(
                    text = "创建",
                    onClick = {
                        val trimmed = projectName.trim()
                        onCreateProject?.invoke(trimmed, projectPath.trim())
                        onSubmit(trimmed)
                    },
                    variant = SelfUIButtonVariant.PRIMARY,
                    enabled = projectName.isNotBlank(),
                )
            } else {
                SelfUIButton("打开", { onSubmit(selected) }, variant = SelfUIButtonVariant.PRIMARY, enabled = selected.isNotBlank())
            }
        },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (isCreate) {
                SelfUITextField(value = projectName, onValueChange = { projectName = it }, label = "项目名称", placeholder = "例如：selfui-web")
                SelfUITextField(value = projectPath, onValueChange = { projectPath = it }, label = "工作目录", placeholder = "例如：/workspace/selfui")
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                    projects.forEach { project ->
                        val isSelected = selected == project.value
                        val rowShape = RoundedCornerShape(SelfUITokens.radiusControl)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(rowShape)
                                .background(if (isSelected) SelfUIThemeColors.colorAccentSoft else Color.Transparent)
                                .clickable { selected = project.value }
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(if (isSelected) "◉" else "○", modifier = Modifier.padding(end = SelfUITokens.spaceSm), color = if (isSelected) SelfUIThemeColors.colorAccentInk else SelfUIThemeColors.colorMuted)
                            Text(project.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                        }
                    }
                }
            }
            if (projects.isNotEmpty()) {
                SelfUIButton(
                    text = if (isCreate) "选择已有项目" else "添加项目",
                    onClick = { isCreate = !isCreate },
                    variant = SelfUIButtonVariant.GHOST,
                    size = SelfUIControlSize.SMALL,
                    leadingIcon = { SelfUIIcon(if (isCreate) SelfUIIconKind.Folder else SelfUIIconKind.Plus, size = 14.dp, tint = SelfUIThemeColors.colorMuted) },
                )
            }
        }
    }
}

private fun SelfUIActivityStatus.uiTone(): SelfUITone = when (this) {
    SelfUIActivityStatus.COMPLETE -> SelfUITone.SUCCESS
    SelfUIActivityStatus.FAILED -> SelfUITone.DANGER
    SelfUIActivityStatus.BLOCKED -> SelfUITone.WARNING
    SelfUIActivityStatus.RUNNING -> SelfUITone.INFO
    SelfUIActivityStatus.PENDING -> SelfUITone.NEUTRAL
}

private fun SelfUIActivityStatus.uiLabel(): String = when (this) {
    SelfUIActivityStatus.PENDING -> "等待中"
    SelfUIActivityStatus.RUNNING -> "进行中"
    SelfUIActivityStatus.COMPLETE -> "已完成"
    SelfUIActivityStatus.FAILED -> "失败"
    SelfUIActivityStatus.BLOCKED -> "待批准"
}

/** Native command activity with collapsed command and output text. */
@Composable
public fun SelfUIChatCommandActivity(
    command: SelfUIChatCommand,
    modifier: Modifier = Modifier,
    initiallyExpanded: Boolean = false,
): Unit = SelfUIChatActivity(
    title = command.command,
    modifier = modifier,
    status = command.status,
    initiallyExpanded = initiallyExpanded,
    iconKind = SelfUIIconKind.SquareTerminal,
) {
    SelfUIChatCommandOutput(output = command.output.orEmpty(), commandText = command.command, exitCode = command.exitCode)
}

/** Native image activity. */
@Composable
public fun SelfUIChatImageActivity(
    title: String,
    modifier: Modifier = Modifier,
    images: List<Painter> = emptyList(),
    description: String? = null,
    sampleCovers: List<String> = emptyList(),
): Unit = SelfUIChatActivity(
    title = title,
    modifier = modifier,
    status = SelfUIActivityStatus.COMPLETE,
    description = description,
    initiallyExpanded = images.isNotEmpty() || sampleCovers.isNotEmpty(),
    iconKind = SelfUIIconKind.Image,
) {
    Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        images.forEach { image -> androidx.compose.foundation.Image(image, title, modifier = Modifier.width(92.dp).height(64.dp).clip(RoundedCornerShape(SelfUITokens.radiusControl))) }
        sampleCovers.forEach { kind -> SelfUISampleCover(kind, modifier = Modifier.width(92.dp).height(64.dp).clip(RoundedCornerShape(SelfUITokens.radiusControl))) }
    }
}

/** Native composer native select. */
@Composable
public fun SelfUIChatComposerSelect(
    value: String,
    options: List<SelfUIChatChoice>,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "选择",
    leadingIcon: SelfUIIconKind = SelfUIIconKind.LayoutDashboard,
): Unit {
    var open by remember { mutableStateOf(false) }
    Box(modifier = modifier) {
        Row(
            modifier = Modifier
                .clip(RoundedCornerShape(7.dp))
                .clickable { open = true }
                .padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            SelfUIIcon(kind = leadingIcon, size = 13.dp, tint = SelfUIThemeColors.colorMuted)
            Text(
                text = options.firstOrNull { it.value == value }?.label ?: label,
                color = SelfUIThemeColors.colorInk,
                fontSize = SelfUITokens.fontSmall,
                fontWeight = FontWeight(SelfUITokens.weightLabel),
            )
            SelfUIIcon(kind = SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorMuted)
        }
        DropdownMenu(
            expanded = open,
            onDismissRequest = { open = false },
            containerColor = SelfUIThemeColors.colorSurface,
            shape = RoundedCornerShape(SelfUITokens.radiusPanel),
            border = BorderStroke(1.dp, SelfUIThemeColors.colorLine),
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi) },
                    onClick = { onValueChange(option.value); open = false },
                )
            }
        }
    }
}

/** Native plan proposal. */
@Composable
public fun SelfUIChatPlanProposal(
    items: List<SelfUIChatPlanItem>,
    modifier: Modifier = Modifier,
    title: String = "建议计划",
    approved: Boolean = false,
    onApprove: (() -> Unit)? = null,
    onReject: (() -> Unit)? = null,
): Unit = SelfUIChatPlan(items, modifier, title = title, footer = if (!approved && (onApprove != null || onReject != null)) {
    {
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (onApprove != null) SelfUIButton("实施此计划", onApprove, variant = SelfUIButtonVariant.PRIMARY, size = SelfUIControlSize.SMALL)
            if (onReject != null) SelfUIButton("拒绝", onReject, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL)
        }
    }
} else null)

/** Native chat thread. */
@Composable
public fun SelfUIChatThread(
    messages: List<SelfUIChatMessageData>,
    modifier: Modifier = Modifier,
    messageActions: (@Composable (SelfUIChatMessageData) -> Unit)? = null,
): Unit {
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXl)) {
        messages.forEach { message ->
            SelfUIChatMessage(message)
            messageActions?.invoke(message)
        }
    }
}

/** Native chat message by semantic role. */
@Composable
public fun SelfUIChatMessage(message: SelfUIChatMessageData, modifier: Modifier = Modifier): Unit {
    when (message.role) {
        SelfUIChatRole.USER -> SelfUIChatUserMessage(message.content, modifier, message.author, message.timestamp, message.attachments)
        SelfUIChatRole.ASSISTANT -> SelfUIChatResponse(message.content, modifier, message.status, message.timestamp)
        SelfUIChatRole.SYSTEM -> SelfUIChatRunNotice(message.content, modifier = modifier, status = message.status)
    }
}

/** Native rich text content boundary. */
@Composable
public fun SelfUIChatContent(content: String, modifier: Modifier = Modifier): Unit = SelfUIChatMarkdown(content, modifier = modifier.fillMaxWidth(), lightCodeSnippet = true)

/** Native assistant response. */
@Composable
public fun SelfUIChatResponse(
    content: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.COMPLETE,
    timestamp: String? = null,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    SelfUIChatContent(content)
    if (status == SelfUIActivityStatus.FAILED || status == SelfUIActivityStatus.BLOCKED || timestamp != null) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (status == SelfUIActivityStatus.FAILED || status == SelfUIActivityStatus.BLOCKED) {
                SelfUIBadge(status.uiLabel(), tone = status.uiTone())
            }
            timestamp?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
        }
    }
}

/** Native suggested follow-up prompts. */
@Composable
public fun SelfUIChatFollowUps(
    items: List<SelfUIChatFollowUp>,
    modifier: Modifier = Modifier,
    title: String? = null,
): Unit {
    val hasCards = title != null || items.any { !it.description.isNullOrBlank() }
    if (!hasCards) {
        Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            items.forEach { item -> SelfUIButton(item.label, item.onSelect, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL) }
        }
        return
    }
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        if (!title.isNullOrBlank()) {
            Text(title, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        }
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            items.forEach { item ->
                val shape = RoundedCornerShape(SelfUITokens.radiusControl)
                Row(
                    modifier = Modifier
                        .weight(1f)
                        .clip(shape)
                        .background(SelfUIThemeColors.colorSurface)
                        .border(1.dp, SelfUIThemeColors.colorLine, shape)
                        .clickable { item.onSelect() }
                        .padding(SelfUITokens.spaceMd),
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                    verticalAlignment = Alignment.Top,
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(item.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
                        if (!item.description.isNullOrBlank()) {
                            Text(item.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                        }
                    }
                    SelfUIIcon(kind = SelfUIIconKind.ArrowUpRight, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
                }
            }
        }
    }
}

/** Bare Codex thinking indicator. */
@Composable
public fun SelfUIChatThinking(modifier: Modifier = Modifier, label: String = "正在思考", content: String? = null): Unit = Row(
    modifier = modifier,
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
) {
    Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
    if (!content.isNullOrBlank()) {
        Text(content, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
    }
}

/** Native borderless Codex activity disclosure with vertical guide rail. */
@Composable
public fun SelfUIChatActivity(
    title: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.PENDING,
    description: String? = null,
    initiallyExpanded: Boolean = status == SelfUIActivityStatus.RUNNING,
    iconKind: SelfUIIconKind? = null,
    framed: Boolean = false,
    content: @Composable () -> Unit,
): Unit {
    var open by remember { mutableStateOf(initiallyExpanded) }
    val tone = status.uiTone()
    val containerMod = if (framed) {
        val cardShape = RoundedCornerShape(SelfUITokens.radiusCard)
        modifier
            .fillMaxWidth()
            .heightIn(min = 100.dp)
            .clip(cardShape)
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
            .padding(12.dp)
    } else {
        modifier.fillMaxWidth()
    }
    Column(modifier = containerMod) {
        Row(
            modifier = Modifier
                .clip(RoundedCornerShape(6.dp))
                .clickable { open = !open }
                .heightIn(min = 28.dp)
                .padding(horizontal = 4.dp, vertical = 3.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            if (iconKind != null) {
                SelfUIIcon(kind = iconKind, contentDescription = null, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
            } else if (status == SelfUIActivityStatus.RUNNING) {
                CircularProgressIndicator(modifier = Modifier.size(12.dp), strokeWidth = 1.6.dp, color = SelfUIThemeColors.colorMuted)
            }
            Text(title, color = if (framed && status != SelfUIActivityStatus.RUNNING) SelfUIThemeColors.colorMuted else SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
            if (!description.isNullOrBlank()) {
                Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
            if (status == SelfUIActivityStatus.FAILED || status == SelfUIActivityStatus.BLOCKED) {
                SelfUIBadge(status.uiLabel(), tone = tone)
            }
            SelfUIIcon(
                kind = if (open) SelfUIIconKind.ChevronDown else SelfUIIconKind.ChevronRight,
                contentDescription = null,
                size = 13.dp,
                tint = SelfUIThemeColors.colorMuted,
            )
        }
        if (framed) {
            HorizontalDivider(modifier = Modifier.padding(top = 8.dp), color = SelfUIThemeColors.colorLine)
        }
        if (open) {
            if (framed) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
                ) {
                    CompositionLocalProvider(LocalContentColor provides SelfUIThemeColors.colorMuted) {
                        content()
                    }
                }
            } else {
                Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Min).padding(start = 7.dp, top = 2.dp, bottom = 4.dp)) {
                    Box(Modifier.width(1.dp).fillMaxHeight().background(SelfUIThemeColors.colorLine))
                    Column(
                        modifier = Modifier.weight(1f).padding(start = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
                    ) {
                        content()
                    }
                }
            }
        }
    }
}

/** Native task run container. */
@Composable
public fun SelfUIChatTaskRun(
    modifier: Modifier = Modifier,
    title: String = "任务执行",
    status: SelfUIActivityStatus = SelfUIActivityStatus.RUNNING,
    initiallyExpanded: Boolean = status == SelfUIActivityStatus.RUNNING,
    content: @Composable () -> Unit,
): Unit = SelfUIChatActivity(title, modifier, status, initiallyExpanded = initiallyExpanded, content = content)

/** Native grouped execution rows. */
@Composable
public fun SelfUIChatExecutionGroup(
    title: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.COMPLETE,
    initiallyExpanded: Boolean = status == SelfUIActivityStatus.RUNNING,
    content: @Composable () -> Unit,
): Unit = SelfUIChatActivity(title, modifier, status, initiallyExpanded = initiallyExpanded, content = content)

/** Native plan block. */
@Composable
public fun SelfUIChatPlan(
    items: List<SelfUIChatPlanItem>,
    modifier: Modifier = Modifier,
    title: String = "执行计划",
    footer: (@Composable () -> Unit)? = null,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.NEUTRAL, padding = SelfUISurfacePadding.DEFAULT) {
    val doneCount = items.count { it.status == SelfUIActivityStatus.COMPLETE }
    val total = items.size.coerceAtLeast(1)
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            SelfUIIcon(kind = SelfUIIconKind.ListChecks, size = 15.dp, tint = SelfUIThemeColors.colorMuted)
            Text(title, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
            Text("$doneCount/${items.size}", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            Box(
                modifier = Modifier
                    .width(56.dp)
                    .height(5.dp)
                    .clip(RoundedCornerShape(999.dp))
                    .background(SelfUIThemeColors.colorLine),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .fillMaxWidth(doneCount.toFloat() / total.toFloat())
                        .clip(RoundedCornerShape(999.dp))
                        .background(SelfUIThemeColors.colorAccent),
                )
            }
            SelfUIIcon(kind = SelfUIIconKind.ChevronDown, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        items.forEach { item ->
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                when (item.status) {
                    SelfUIActivityStatus.COMPLETE -> SelfUIIcon(kind = SelfUIIconKind.Check, size = 14.dp, tint = SelfUIThemeColors.colorSuccess)
                    SelfUIActivityStatus.RUNNING -> Box(Modifier.padding(horizontal = 1.dp).size(12.dp).border(1.75.dp, SelfUIThemeColors.colorAccent, CircleShape))
                    else -> Box(Modifier.padding(horizontal = 1.dp).size(12.dp).border(1.5.dp, SelfUIThemeColors.colorLineStrong, CircleShape))
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        item.title,
                        color = if (item.status == SelfUIActivityStatus.COMPLETE) SelfUIThemeColors.colorMuted else SelfUIThemeColors.colorInk,
                        fontSize = SelfUITokens.fontUi,
                        fontWeight = FontWeight(if (item.status == SelfUIActivityStatus.RUNNING) SelfUITokens.weightLabel else SelfUITokens.weightUi),
                    )
                    if (item.description != null) Text(item.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
            }
        }
        footer?.invoke()
    }
}

/** Native tool-call summary. */
@Composable
public fun SelfUIChatToolCall(
    title: String,
    modifier: Modifier = Modifier,
    detail: String? = null,
    status: SelfUIActivityStatus = SelfUIActivityStatus.COMPLETE,
    meta: String? = null,
    initiallyExpanded: Boolean = status == SelfUIActivityStatus.RUNNING,
): Unit {
    if (!initiallyExpanded) {
        Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            SelfUIIcon(kind = SelfUIIconKind.SquareTerminal, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
            Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            if (!meta.isNullOrBlank()) Text(meta, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        return
    }
    SelfUIChatActivity(title = title, modifier = modifier, status = status, description = meta, initiallyExpanded = true, iconKind = SelfUIIconKind.SquareTerminal) {
        if (!detail.isNullOrBlank()) SelfUIChatCommandOutput(detail)
    }
}

/** Native exploration steps. */
@Composable
public fun SelfUIChatExploration(
    steps: List<String>,
    modifier: Modifier = Modifier,
    title: String = "探索",
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
    steps.forEachIndexed { idx, step ->
        val isRead = idx > 0 || step.endsWith(".ts") || step.endsWith(".tsx")
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIIcon(kind = if (isRead) SelfUIIconKind.FileText else SelfUIIconKind.Search, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
            Text(if (isRead) "Read" else "Searched for", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            Text(
                step,
                color = SelfUIThemeColors.colorInk,
                fontSize = SelfUITokens.fontSmall,
                fontWeight = FontWeight(SelfUITokens.weightLabel),
                textDecoration = if (isRead) androidx.compose.ui.text.style.TextDecoration.Underline else null,
            )
        }
    }
}

/** Native lazily expanded tool details. */
@Composable
public fun SelfUIChatToolDetails(
    details: List<SelfUIChatToolDetail>,
    modifier: Modifier = Modifier,
    initiallyExpanded: Boolean = true,
    metadata: List<SelfUIChatToolDetail> = emptyList(),
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
    if (details.isNotEmpty()) {
        val shape = RoundedCornerShape(9.dp)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(shape)
                .background(SelfUIThemeColors.colorSurfaceSoft)
                .border(1.dp, SelfUIThemeColors.colorLine, shape),
        ) {
            details.forEachIndexed { index, item ->
                if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
                Column(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Text(item.title, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Text(item.detail, color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
                }
            }
        }
    }
    if (metadata.isNotEmpty()) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            metadata.forEach { item ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(item.title, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Text(item.detail, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
                }
            }
        }
    }
}

/** Native command output block. */
@Composable
public fun SelfUIChatCommandOutput(
    output: String,
    modifier: Modifier = Modifier,
    exitCode: Int? = null,
    commandText: String? = null,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.MUTED, padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        if (!commandText.isNullOrBlank()) {
            Text("Shell", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            Text("$ $commandText", color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        }
        if (output.isNotEmpty() || exitCode != null) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (output.isNotEmpty()) {
                    Text(output, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorMuted, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
                } else {
                    Spacer(Modifier.weight(1f))
                }
                if (exitCode != null) {
                    Text(
                        text = if (exitCode == 0) "✓ 成功" else "退出码 $exitCode",
                        color = if (exitCode == 0) SelfUIThemeColors.colorSuccess else SelfUIThemeColors.colorMuted,
                        fontSize = SelfUITokens.fontSmall,
                        fontWeight = FontWeight(SelfUITokens.weightLabel),
                    )
                }
            }
        }
    }
}
/** Native file diff. */
@Composable
public fun SelfUIChatFileDiff(file: SelfUIChatFileChange, modifier: Modifier = Modifier): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            SelfUIIcon(kind = SelfUIIconKind.FileDiff, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
            Text(file.path, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("+${file.additions}", color = SelfUIThemeColors.colorSuccess, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                Text("−${file.deletions}", color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            }
        }
        file.patch?.let { patch ->
            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                var lineNo = 1
                patch.split("\n").forEach { rawLine ->
                    val isAdd = rawLine.startsWith("+") && !rawLine.startsWith("+++")
                    val isDel = (rawLine.startsWith("-") || rawLine.startsWith("\u2212")) && !rawLine.startsWith("---")
                    val bg = when {
                        isAdd -> SelfUIThemeColors.colorSuccessSoft
                        isDel -> SelfUIThemeColors.colorDangerSoft
                        else -> Color.Transparent
                    }
                    val fg = when {
                        isAdd -> SelfUIThemeColors.colorSuccess
                        isDel -> SelfUIThemeColors.colorDanger
                        else -> SelfUIThemeColors.colorInk
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(4.dp))
                            .background(bg)
                            .padding(horizontal = 6.dp, vertical = 2.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(lineNo.toString(), modifier = Modifier.width(20.dp), color = SelfUIThemeColors.colorMuted, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
                        Text(
                            text = rawLine.ifEmpty { " " },
                            fontFamily = FontFamily.Monospace,
                            fontSize = SelfUITokens.fontSmall,
                            color = fg,
                        )
                    }
                    if (!rawLine.startsWith("@@")) lineNo++
                }
            }
        }
    }
}

/** Native summary of changed files. */
@Composable
public fun SelfUIChatChangeSummary(
    files: List<SelfUIChatFileChange>,
    modifier: Modifier = Modifier,
    title: String = "更改摘要",
    actionLabel: String? = "查看更改",
    onAction: (() -> Unit)? = null,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth()) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
            if (!actionLabel.isNullOrBlank()) {
                SelfUIButton(actionLabel, { onAction?.invoke() }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
            }
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        files.forEach { file ->
            val slash = file.path.lastIndexOf('/')
            val baseName = if (slash >= 0) file.path.substring(slash + 1) else file.path
            val dirName = if (slash > 0) file.path.substring(0, slash) else ""
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                SelfUIIcon(kind = SelfUIIconKind.FileCode, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
                Row(modifier = Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(baseName, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    if (dirName.isNotEmpty()) Text(dirName, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("+${file.additions}", color = SelfUIThemeColors.colorSuccess, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Text("−${file.deletions}", color = SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                }
            }
        }
    }
}

/** Native file review sheet content with file switcher and diff/file mode tabs. */
@Composable
public fun SelfUIChatFileReview(
    files: List<SelfUIChatFileChange>,
    modifier: Modifier = Modifier,
    onClose: (() -> Unit)? = null,
    onAccept: (() -> Unit)? = null,
    onRevert: (() -> Unit)? = null,
): Unit {
    var selectedIndex by remember(files) { mutableIntStateOf(0) }
    var showFileView by remember { mutableStateOf(false) }
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            Text("文件审阅", modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
            SelfUIButton("差异", { showFileView = false }, variant = if (!showFileView) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
            SelfUIButton("文件", { showFileView = true }, variant = if (showFileView) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
            onClose?.let { SelfUIButton("关闭", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL) }
        }
        if (files.isNotEmpty()) {
            val safeIndex = selectedIndex.coerceIn(0, files.lastIndex)
            if (files.size > 1) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                    files.forEachIndexed { index, file ->
                        val shortName = file.path.substringAfterLast('/')
                        SelfUIButton(
                            text = shortName.ifBlank { file.path },
                            onClick = { selectedIndex = index },
                            variant = if (index == safeIndex) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST,
                            size = SelfUIControlSize.SMALL,
                        )
                    }
                }
            }
            val current = files[safeIndex]
            if (showFileView) {
                val fileBody = current.patch.orEmpty()
                    .split("\n")
                    .filter { line ->
                        !line.startsWith("@@") && !line.startsWith("---") && !line.startsWith("+++") && !line.startsWith("-") && !line.startsWith("\u2212")
                    }
                    .joinToString("\n") { line ->
                        if (line.startsWith("+") || line.startsWith(" ")) line.drop(1) else line
                    }
                SelfUIChatCommandOutput(fileBody)
            } else {
                SelfUIChatFileDiff(current)
            }
        }
        if (onAccept != null || onRevert != null) {
            Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                onAccept?.let { SelfUIButton("保留变更", it, variant = SelfUIButtonVariant.PRIMARY, size = SelfUIControlSize.SMALL) }
                onRevert?.let { SelfUIButton("撤销变更", it, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL) }
            }
        }
    }
}

/** Native execution approval. */
@Composable
public fun SelfUIChatApproval(
    request: SelfUIChatApprovalRequest,
    onDecision: (String) -> Unit,
    modifier: Modifier = Modifier,
    busy: Boolean = false,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.MUTED) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIIcon(kind = SelfUIIconKind.ShieldCheck, size = 16.dp, tint = SelfUIThemeColors.colorInk)
            Text(request.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        }
        Text(request.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
        request.command?.takeIf { it.isNotBlank() }?.let { cmd ->
            val cmdShape = RoundedCornerShape(SelfUITokens.radiusControl)
            Text(
                text = cmd,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(cmdShape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, cmdShape)
                    .padding(horizontal = 10.dp, vertical = 8.dp),
                color = SelfUIThemeColors.colorInk,
                fontFamily = FontFamily.Monospace,
                fontSize = SelfUITokens.fontSmall,
            )
        }
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            SelfUIButton("允许一次", { onDecision("allow-once") }, modifier = Modifier.weight(1f), variant = SelfUIButtonVariant.PRIMARY, size = SelfUIControlSize.SMALL, enabled = !busy)
            SelfUIButton("本次会话允许", { onDecision("allow-session") }, modifier = Modifier.weight(1f), variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL, enabled = !busy)
            SelfUIButton("拒绝", { onDecision("deny") }, modifier = Modifier.weight(1f), variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, enabled = !busy)
        }
    }
}

/** Native attachment list. */
@Composable
public fun SelfUIChatAttachments(attachments: List<SelfUIChatAttachment>, modifier: Modifier = Modifier, onRemove: ((Int) -> Unit)? = null): Unit {
    if (attachments.any { it.image != null || it.sampleCover != null }) {
        Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            attachments.forEachIndexed { index, attachment ->
                val cardShape = RoundedCornerShape(SelfUITokens.radiusPanel)
                if ((attachment.image != null || attachment.sampleCover != null) && attachment.name.isEmpty()) {
                    Box(modifier = Modifier.size(76.dp)) {
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .clip(RoundedCornerShape(12.dp))
                                .background(SelfUIThemeColors.colorSurface)
                                .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(12.dp)),
                            contentAlignment = Alignment.Center,
                        ) {
                            when {
                                attachment.sampleCover != null -> SelfUISampleCover(attachment.sampleCover, modifier = Modifier.matchParentSize())
                                attachment.image != null -> androidx.compose.foundation.Image(attachment.image, "附件图片", modifier = Modifier.matchParentSize())
                            }
                        }
                        onRemove?.let { remove ->
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .size(20.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF111827))
                                    .clickable { remove(index) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Text("×", color = Color.White, fontSize = 12.sp)
                            }
                        }
                    }
                } else {
                    Row(
                        modifier = Modifier
                            .clip(cardShape)
                            .background(SelfUIThemeColors.colorSurfaceSoft)
                            .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
                            .padding(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        when {
                            attachment.sampleCover != null -> SelfUISampleCover(attachment.sampleCover, modifier = Modifier.size(40.dp).clip(RoundedCornerShape(SelfUITokens.radiusSmall)))
                            attachment.image != null -> androidx.compose.foundation.Image(attachment.image, attachment.name, modifier = Modifier.size(40.dp).clip(RoundedCornerShape(SelfUITokens.radiusSmall)))
                        }
                        Column {
                            Text(attachment.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                            Text(attachment.mimeType ?: "${(attachment.sizeBytes / 1024L).coerceAtLeast(1L)} KB", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                        }
                        onRemove?.let {
                            SelfUIButton("移除", { it(index) }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
                        }
                    }
                }
            }
        }
    } else {
        Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            attachments.forEachIndexed { index, attachment ->
                Row(modifier = Modifier.fillMaxWidth().heightIn(min = 36.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(attachment.name, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
                    Text("${(attachment.sizeBytes / 1024L).coerceAtLeast(1L)} KB", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    onRemove?.let { SelfUIButton("移除", { it(index) }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL) }
                }
            }
        }
    }
}

/** Native attachment preview. */
@Composable
public fun SelfUIChatAttachmentPreview(attachment: SelfUIChatAttachment, modifier: Modifier = Modifier, onOpen: (() -> Unit)? = null): Unit = Row(modifier = modifier.fillMaxWidth().clickable(enabled = onOpen != null) { onOpen?.invoke() }.padding(SelfUITokens.spaceSm), verticalAlignment = Alignment.CenterVertically) {
    attachment.image?.let { androidx.compose.foundation.Image(it, attachment.name, modifier = Modifier.size(40.dp).clip(RoundedCornerShape(SelfUITokens.radiusSmall))) }
    Column(modifier = Modifier.weight(1f).padding(horizontal = SelfUITokens.spaceSm)) { Text(attachment.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall); attachment.mimeType?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) } }
}

/** Native voice session shell with host-owned microphone transport. */
@Composable
public fun SelfUIChatVoiceSession(
    state: SelfUIChatVoiceState,
    modifier: Modifier = Modifier,
    title: String = "独立语音预览",
    onStart: (() -> Unit)? = null,
    onPause: (() -> Unit)? = null,
    onStop: (() -> Unit)? = null,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.NEUTRAL) {
    Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(SelfUIThemeColors.colorSurfaceSoft)
                        .border(1.dp, SelfUIThemeColors.colorLine, CircleShape),
                    contentAlignment = Alignment.Center,
                ) {
                    SelfUIIcon(SelfUIIconKind.AudioLines, size = 16.dp, tint = SelfUIThemeColors.colorInk)
                }
                Column {
                    Text("VOICE", color = SelfUIThemeColors.colorMuted, fontSize = 10.sp, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
                }
            }
            if (onStop != null) {
                SelfUIButton("关闭", onStop, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.X, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true)
            }
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        Box(
            modifier = Modifier
                .size(100.dp)
                .clip(CircleShape)
                .background(SelfUIThemeColors.colorInk.copy(alpha = 0.05f)),
            contentAlignment = Alignment.Center,
        ) {
            Box(
                modifier = Modifier
                    .size(68.dp)
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                SelfUIChatVoiceWaveform(state.levels, barWidth = 3f)
            }
        }
        Text("开始说话吧", color = SelfUIThemeColors.colorInk, fontSize = 20.sp, fontWeight = FontWeight(SelfUITokens.weightStrong))
        Text(
            if (state.recording) "语音对话进行中；实时音频仅在当前会话使用。" else "你的语音会实时转写到这里；需要时也可以改用文字。",
            color = SelfUIThemeColors.colorMuted,
            fontSize = SelfUITokens.fontSmall,
        )
        if (state.recording) {
            SelfUIChatVoiceControls(state, onStart = onStart, onPause = onPause, onStop = onStop)
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 84.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(SelfUIThemeColors.colorSurface)
                .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(18.dp))
                .padding(start = 14.dp, end = 8.dp, top = 10.dp, bottom = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                "在语音聊天中发送文字…",
                modifier = Modifier.weight(1f).align(Alignment.Top),
                color = SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontSmall,
            )
            Box(
                modifier = Modifier
                    .align(Alignment.Bottom)
                    .size(34.dp)
                    .alpha(0.5f)
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(SelfUIIconKind.ArrowUp, size = 14.dp, tint = SelfUIThemeColors.colorInk)
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            SelfUIIcon(kind = SelfUIIconKind.Check, size = 12.dp, tint = SelfUIThemeColors.colorMuted)
            Text("语音内容仅作为当前会话的输入；传输与保存由宿主管理。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
    }
}

/** Native voice action button. */
@Composable
public fun SelfUIChatVoiceButton(recording: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true): Unit = SelfUIButton(
    text = if (recording) "结束" else "语音",
    onClick = onClick,
    modifier = modifier,
    variant = if (recording) SelfUIButtonVariant.DANGER else SelfUIButtonVariant.GHOST,
    size = SelfUIControlSize.SMALL,
    enabled = enabled,
    leadingIcon = {
        SelfUIIcon(
            kind = if (recording) SelfUIIconKind.Square else SelfUIIconKind.AudioLines,
            size = 14.dp,
            tint = if (recording) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted,
        )
    },
)

/** Native voice controls. */
@Composable
public fun SelfUIChatVoiceControls(
    state: SelfUIChatVoiceState,
    modifier: Modifier = Modifier,
    onStart: (() -> Unit)? = null,
    onPause: (() -> Unit)? = null,
    onStop: (() -> Unit)? = null,
): Unit = Row(
    modifier = modifier.fillMaxWidth(),
    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm, Alignment.CenterHorizontally),
    verticalAlignment = Alignment.CenterVertically,
) {
    if (!state.recording) {
        SelfUIButton("开始通话", { onStart?.invoke() }, variant = SelfUIButtonVariant.PRIMARY, size = SelfUIControlSize.SMALL, enabled = state.available, leadingIcon = { SelfUIIcon(SelfUIIconKind.Mic, size = 14.dp, tint = SelfUIThemeColors.colorOnAccent) })
    } else {
        SelfUIButton(if (state.paused) "取消静音" else "静音", { onPause?.invoke() }, variant = if (state.paused) SelfUIButtonVariant.SECONDARY else SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(if (state.paused) SelfUIIconKind.VolumeX else SelfUIIconKind.Mic, size = 14.dp, tint = SelfUIThemeColors.colorInk) }, iconOnly = true)
        SelfUIButton("扬声器", {}, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Volume2, size = 14.dp, tint = SelfUIThemeColors.colorInk) }, iconOnly = true)
        val minutes = state.durationMs / 1000 / 60
        val seconds = state.durationMs / 1000 % 60
        Text("%d:%02d".format(minutes, seconds), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
        Row(
            modifier = Modifier
                .clip(RoundedCornerShape(999.dp))
                .background(SelfUIThemeColors.colorAccent)
                .clickable { onStop?.invoke() }
                .padding(horizontal = 12.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text("结束", color = SelfUIThemeColors.colorOnAccent, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            Row(modifier = Modifier.height(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                state.levels.take(5).forEach { level ->
                    Box(Modifier.width(2.dp).height((4 + level.coerceIn(0f, 1f) * 10).dp).clip(RoundedCornerShape(999.dp)).background(SelfUIThemeColors.colorOnAccent))
                }
            }
        }
    }
}

/** Native amplitude waveform. */
@Composable
public fun SelfUIChatVoiceWaveform(levels: List<Float>, modifier: Modifier = Modifier, barWidth: Float = 2f): Unit = Row(modifier = modifier.height(18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
    val active = if (levels.isNotEmpty()) levels.take(32) else listOf(0.25f, 0.25f, 0.25f, 0.25f, 0.25f, 0.25f, 0.25f)
    active.forEach { level -> Box(Modifier.width(barWidth.dp).height((4 + level.coerceIn(0f, 1f) * 9).dp).clip(RoundedCornerShape(999.dp)).background(SelfUIThemeColors.colorInk.copy(alpha = 0.62f))) }
}

/** Native composer dictation action. */
@Composable
public fun SelfUIChatComposerDictationButton(recording: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true): Unit =
    SelfUIButton(if (recording) "结束听写" else "听写", onClick, modifier = modifier, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, enabled = enabled, leadingIcon = { SelfUIIcon(if (recording) SelfUIIconKind.Square else SelfUIIconKind.Mic, size = 14.dp, tint = if (recording) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted) })

/** Native attachment menu. */
@Composable
public fun SelfUIChatComposerAttachmentsMenu(onPickFiles: () -> Unit, modifier: Modifier = Modifier, onPickImages: (() -> Unit)? = null): Unit = SelfUIButton(
    text = "添加附件",
    onClick = onPickFiles,
    modifier = modifier,
    variant = SelfUIButtonVariant.GHOST,
    size = SelfUIControlSize.SMALL,
    leadingIcon = { SelfUIIcon(SelfUIIconKind.Plus, size = 16.dp, tint = SelfUIThemeColors.colorInk) },
    iconOnly = true,
)

/** Native composer speed picker. */
@Composable
public fun SelfUIChatComposerSpeedPicker(value: String, options: List<SelfUIChatChoice>, onValueChange: (String) -> Unit, modifier: Modifier = Modifier): Unit = SelfUIChatComposerSelect(value, options, onValueChange, modifier, "速度", leadingIcon = SelfUIIconKind.Zap)

/** Native composer surface. */
@Composable
public fun SelfUIChatComposer(
    value: String,
    onValueChange: (String) -> Unit,
    onSend: () -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "输入消息…",
    attachments: List<SelfUIChatAttachment> = emptyList(),
    busy: Boolean = false,
    modelLabel: String? = null,
    tools: (@Composable () -> Unit)? = null,
    onStop: (() -> Unit)? = null,
    leading: (@Composable () -> Unit)? = null,
    singleRowPill: Boolean = false,
    onRemoveAttachment: ((Int) -> Unit)? = null,
): Unit = SelfUIChatComposer(value, onValueChange, onSend, emptyList(), modifier = modifier, placeholder = placeholder,
    attachments = attachments, busy = busy, modelLabel = modelLabel, tools = tools, onStop = onStop, leading = leading, singleRowPill = singleRowPill, onRemoveAttachment = onRemoveAttachment)

@Composable
public fun SelfUIChatComposer(
    value: String,
    onValueChange: (String) -> Unit,
    onSend: () -> Unit,
    references: List<SelfUIChatComposerReference>,
    modifier: Modifier = Modifier,
    onRemoveReference: ((String) -> Unit)? = null,
    placeholder: String = "输入消息…",
    attachments: List<SelfUIChatAttachment> = emptyList(),
    busy: Boolean = false,
    modelLabel: String? = null,
    tools: (@Composable () -> Unit)? = null,
    onStop: (() -> Unit)? = null,
    leading: (@Composable () -> Unit)? = null,
    singleRowPill: Boolean = false,
    onRemoveAttachment: ((Int) -> Unit)? = null,
): Unit {
    val canAct = busy || value.isNotBlank()
    if (singleRowPill) {
        val pillShape = RoundedCornerShape(24.dp)
        Row(
            modifier = modifier
                .fillMaxWidth()
                .shadow(2.dp, pillShape, clip = false)
                .clip(pillShape)
                .background(SelfUIThemeColors.colorComposerSurface)
                .border(1.dp, SelfUIThemeColors.colorLine, pillShape)
                .padding(start = 12.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
        ) {
            leading?.invoke()
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                modifier = Modifier.weight(1f).padding(horizontal = 4.dp, vertical = 6.dp),
                enabled = !busy,
                singleLine = true,
                textStyle = TextStyle(color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontBody),
                cursorBrush = SolidColor(SelfUIThemeColors.colorAccent),
                decorationBox = { innerTextField ->
                    Box(modifier = Modifier.fillMaxWidth()) {
                        if (value.isEmpty()) {
                            Text(placeholder, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontBody)
                        }
                        innerTextField()
                    }
                },
            )
            tools?.invoke()
            modelLabel?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorAccent)
                    .clickable(enabled = canAct, role = Role.Button) {
                        if (busy) onStop?.invoke() else onSend()
                    }
                    .semantics { contentDescription = if (busy) "停止" else "发送" },
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(
                    kind = if (busy) SelfUIIconKind.Square else SelfUIIconKind.ArrowUp,
                    contentDescription = null,
                    size = 14.dp,
                    tint = SelfUIThemeColors.colorOnAccent,
                )
            }
        }
        return
    }
    val shellShape = RoundedCornerShape(SelfUITokens.radiusComposer)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .shadow(2.dp, shellShape, clip = false)
            .clip(shellShape)
            .background(SelfUIThemeColors.colorComposerSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, shellShape)
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        SelfUIChatComposerReferences(references, onRemove = onRemoveReference)
        if (attachments.isNotEmpty()) SelfUIChatAttachments(attachments, onRemove = onRemoveAttachment)
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth().heightIn(min = if (attachments.isNotEmpty()) 32.dp else 44.dp).padding(horizontal = 4.dp, vertical = 2.dp),
            enabled = !busy,
            minLines = if (attachments.isNotEmpty()) 1 else 2,
            maxLines = 8,
            textStyle = TextStyle(color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontBody),
            cursorBrush = SolidColor(SelfUIThemeColors.colorAccent),
            decorationBox = { innerTextField ->
                Box(modifier = Modifier.fillMaxWidth()) {
                    if (value.isEmpty()) {
                        Text(placeholder, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontBody)
                    }
                    innerTextField()
                }
            },
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
        ) {
            leading?.invoke()
            Spacer(Modifier.weight(1f))
            tools?.invoke()
            modelLabel?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorAccent)
                    .clickable(enabled = canAct, role = Role.Button) {
                        if (busy) onStop?.invoke() else onSend()
                    }
                    .semantics { contentDescription = if (busy) "停止" else "发送" },
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(
                    kind = if (busy) SelfUIIconKind.Square else SelfUIIconKind.ArrowUp,
                    contentDescription = null,
                    size = 15.dp,
                    tint = SelfUIThemeColors.colorOnAccent,
                )
            }
        }
    }
}

/** Native composer overflow menu. */
@Composable
public fun SelfUIChatComposerMenu(items: List<SelfUIActionItem>, modifier: Modifier = Modifier, initialOpen: Boolean = false): Unit = Row(
    modifier = modifier.clip(RoundedCornerShape(7.dp)).padding(horizontal = 8.dp, vertical = 4.dp),
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.spacedBy(5.dp),
) {
    SelfUIIcon(SelfUIIconKind.Folder, size = 13.dp, tint = SelfUIThemeColors.colorMuted)
    Text(items.firstOrNull()?.label ?: "本机", color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
    SelfUIIcon(SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorMuted)
}

/** Native model picker. */
@Composable
public fun SelfUIChatComposerModelPicker(value: String, options: List<SelfUIChatChoice>, onValueChange: (String) -> Unit, modifier: Modifier = Modifier): Unit {
    var open by remember { mutableStateOf(false) }
    Box(modifier = modifier) {
        Row(
            modifier = Modifier.clip(RoundedCornerShape(7.dp)).clickable { open = true }.padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Text(options.firstOrNull { it.value == value }?.label ?: "模型", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            SelfUIIcon(SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorMuted)
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            options.forEach { option -> DropdownMenuItem(text = { Text(option.label) }, onClick = { onValueChange(option.value); open = false }) }
        }
    }
}

/** Native composer run actions. */
@Composable
public fun SelfUIChatComposerRunActions(modifier: Modifier = Modifier, running: Boolean = false, onStop: (() -> Unit)? = null, onSend: (() -> Unit)? = null, onQueue: (() -> Unit)? = null): Unit = Row(
    modifier = modifier
        .fillMaxWidth()
        .clip(RoundedCornerShape(24.dp))
        .background(SelfUIThemeColors.colorComposerSurface)
        .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(24.dp))
        .padding(start = 12.dp, end = 8.dp, top = 8.dp, bottom = 8.dp),
    horizontalArrangement = Arrangement.End,
    verticalAlignment = Alignment.CenterVertically,
) {
    if (onQueue != null) {
        SelfUIButton(text = "排队", onClick = onQueue, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
        Spacer(Modifier.width(6.dp))
    }
    Box(
        modifier = Modifier
            .size(30.dp)
            .clip(CircleShape)
            .background(if (running) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorAccent)
            .clickable { if (running) onStop?.invoke() else onSend?.invoke() },
        contentAlignment = Alignment.Center,
    ) {
        SelfUIIcon(if (running) SelfUIIconKind.Square else SelfUIIconKind.ArrowUp, size = 14.dp, tint = SelfUIThemeColors.colorOnAccent)
    }
}

/** Native queued messages. */
@Composable
public fun SelfUIChatMessageQueue(messages: List<String>, modifier: Modifier = Modifier, paused: Boolean = true, onRemove: ((Int) -> Unit)? = null): Unit {
    if (messages.isNotEmpty()) {
        val shape = RoundedCornerShape(SelfUITokens.radiusPanel)
        Column(modifier = modifier.fillMaxWidth().clip(shape).background(SelfUIThemeColors.colorSurface).border(1.dp, SelfUIThemeColors.colorLine, shape)) {
            if (paused) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text("队列因回复中断而暂停", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Text("继续发送", color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                }
                HorizontalDivider(color = SelfUIThemeColors.colorLine)
            }
            messages.forEachIndexed { index, message ->
                if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
                Row(
                    modifier = Modifier.fillMaxWidth().heightIn(min = 40.dp).padding(start = 12.dp, end = 6.dp, top = 4.dp, bottom = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    SelfUIIcon(SelfUIIconKind.ListEnd, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
                    Text(message, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
                    onRemove?.let { SelfUIButton("移除", { it(index) }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Ellipsis, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true) }
                }
            }
        }
    }
}

/** Native inline message editor. */
@Composable
public fun SelfUIChatInlineMessageEdit(
    value: String,
    onValueChange: (String) -> Unit,
    onSave: () -> Unit,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    initialValue: String? = null,
): Unit {
    val trimmed = value.trim()
    val canSave = trimmed.isNotEmpty() && (initialValue == null || trimmed != initialValue.trim())
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(SelfUIThemeColors.colorInk.copy(alpha = 0.05f))
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp),
            minLines = 2,
            textStyle = TextStyle(color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontBody),
            cursorBrush = SolidColor(SelfUIThemeColors.colorAccent),
            keyboardOptions = keyboardOptions,
        )
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End, verticalAlignment = Alignment.CenterVertically) {
            SelfUIButton(text = "取消", onClick = onCancel, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL)
            Spacer(Modifier.width(SelfUITokens.spaceSm))
            SelfUIButton(text = "发送", onClick = onSave, variant = SelfUIButtonVariant.PRIMARY, size = SelfUIControlSize.SMALL, enabled = canSave)
        }
    }
}

/** Native chat landing state. */
@Composable
public fun SelfUIChatLanding(modifier: Modifier = Modifier, title: String = "开始新的对话", subtitle: String? = null, prompts: List<SelfUIChatFollowUp> = emptyList()): Unit = Column(modifier = modifier.fillMaxWidth().padding(SelfUITokens.spaceXl), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
    Text(title, color = SelfUIThemeColors.colorInk, fontSize = 24.sp, fontWeight = FontWeight.Bold)
    if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontBody)
    prompts.forEach { item ->
        SelfUIButton(item.label, item.onSelect, modifier = Modifier.fillMaxWidth(), variant = SelfUIButtonVariant.SECONDARY)
    }
}

/** Native message actions. */
@Composable
public fun SelfUIChatMessageActions(modifier: Modifier = Modifier, compactFeedbackOnly: Boolean = false, onCopy: (() -> Unit)? = null, onRetry: (() -> Unit)? = null, onEdit: (() -> Unit)? = null, onDelete: (() -> Unit)? = null): Unit = Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
    if (compactFeedbackOnly) {
        SelfUIButton("赞", { onCopy?.invoke() }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.ThumbsUp, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true)
        return@Row
    }
    onCopy?.let { SelfUIButton("复制", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Copy, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true) }
    onRetry?.let { SelfUIButton("重试", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.RotateCw, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true) }
    onEdit?.let { SelfUIButton("编辑", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Pencil, size = 14.dp, tint = SelfUIThemeColors.colorMuted) }, iconOnly = true) }
    onDelete?.let { SelfUIButton("删除", it, variant = SelfUIButtonVariant.DANGER, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Trash, size = 14.dp, tint = SelfUIThemeColors.colorDanger) }, iconOnly = true) }
}
/** Native artifact panel. */
@Composable
public fun SelfUIChatArtifactPanel(modifier: Modifier = Modifier, title: String = "产物", actions: (@Composable () -> Unit)? = null, content: @Composable () -> Unit): Unit = SelfUISurface(modifier = modifier.fillMaxSize(), padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Text(title, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong)); actions?.invoke() }
        Box(modifier = Modifier.weight(1f)) { content() }
    }
}

/** Native sandbox preview. */
@Composable
public fun SelfUISandboxPreview(
    modifier: Modifier = Modifier,
    status: String = "预览",
    onReload: (() -> Unit)? = null,
    minimal: Boolean = true,
    content: @Composable () -> Unit,
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth()) {
    if (minimal && onReload == null) {
        content()
    } else {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { SelfUIBadge(status, tone = SelfUITone.SUCCESS); Spacer(Modifier.weight(1f)); onReload?.let { SelfUIButton("重新加载", it, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.RotateCw, size = 14.dp, tint = SelfUIThemeColors.colorInk) }) } }
            Box(modifier = Modifier.fillMaxWidth()) { content() }
        }
    }
}

/** Native session navigation list. */
@Composable
public fun SelfUIChatSessionNavigation(sessions: List<SelfUIChatSession>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier, onNewChat: (() -> Unit)? = null): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(2.dp)) {
    onNewChat?.let {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(SelfUITokens.radiusControl))
                .clickable { it() }
                .heightIn(min = 38.dp)
                .padding(horizontal = SelfUITokens.spaceSm, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            SelfUIIcon(SelfUIIconKind.SquarePen, size = 14.dp, tint = SelfUIThemeColors.colorSidebarText)
            Text("新建会话", color = SelfUIThemeColors.colorSidebarText, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
        }
    }
    sessions.forEach { session -> SelfUIChatConversationSidebarItem(session, onSelect) }
}

/** Native grouped chat history sidebar. */
@Composable
public fun SelfUIChatHistorySidebar(groups: List<SelfUIChatSessionGroup>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier, onNewChat: (() -> Unit)? = null, brandName: String? = null): Unit {
    val body: @Composable () -> Unit = {
        Column(modifier = Modifier.fillMaxWidth().padding(SelfUITokens.spaceSm), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (!brandName.isNullOrBlank()) {
                Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(brandName, color = SelfUIThemeColors.colorSidebarText, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                        SelfUIIcon(SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
                    }
                    val hasAnyUnread = groups.any { g -> g.sessions.any { it.unread > 0 } }
                    SelfUIChatActivityViewButton(open = true, onToggle = {}, hasUnread = hasAnyUnread)
                    Spacer(Modifier.width(4.dp))
                    SelfUIIcon(SelfUIIconKind.Search, size = 14.dp, tint = SelfUIThemeColors.colorSidebarLabel)
                }
            }
            onNewChat?.let {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(SelfUITokens.radiusControl))
                        .clickable { it() }
                        .heightIn(min = 34.dp)
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    SelfUIIcon(SelfUIIconKind.SquarePen, size = 14.dp, tint = SelfUIThemeColors.colorSidebarText)
                    Text("新对话", color = SelfUIThemeColors.colorSidebarText, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                }
            }
            groups.forEach { group ->
                SelfUIChatSessionGroupSection(group, onSelect)
            }
        }
    }
    if (!brandName.isNullOrBlank()) {
        val shape = RoundedCornerShape(SelfUITokens.radiusPanel)
        Box(modifier = modifier.clip(shape).background(SelfUIThemeColors.colorSidebarSurface).border(1.dp, SelfUIThemeColors.colorLine, shape)) { body() }
    } else {
        Box(modifier = modifier.fillMaxWidth()) { body() }
    }
}

@Composable
private fun SelfUIChatSessionGroupSection(group: SelfUIChatSessionGroup, onSelect: (SelfUIChatSession) -> Unit, depth: Int = 0): Unit {
    val leadingIcon = group.icon ?: if (group.title == "web" || group.title == "docs") SelfUIIconKind.Folder else null
    Row(
        modifier = Modifier.fillMaxWidth().padding(start = (4 + depth * 8).dp, end = 4.dp, top = 2.dp, bottom = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        if (leadingIcon != null) SelfUIIcon(leadingIcon, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
        Text(group.title, color = SelfUIThemeColors.colorSidebarLabel, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        SelfUIIcon(SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
        Spacer(Modifier.weight(1f))
        if (group.trailingIcons.isNotEmpty()) {
            group.trailingIcons.forEach { icon ->
                SelfUIIcon(icon, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
            }
        } else if (group.title == "优先事项") {
            SelfUIIcon(SelfUIIconKind.SlidersHorizontal, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
            Spacer(Modifier.width(4.dp))
            SelfUIIcon(SelfUIIconKind.Eraser, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
        }
    }
    if (group.sessions.isNotEmpty()) {
        SelfUIChatSessionNavigation(group.sessions, onSelect)
    }
    group.subgroups.forEach { sub ->
        SelfUIChatSessionGroupSection(sub, onSelect, depth + 1)
    }
    if (group.sessions.isEmpty() && group.subgroups.isEmpty() && !group.emptyLabel.isNullOrBlank()) {
        Text(
            group.emptyLabel,
            color = SelfUIThemeColors.colorSidebarLabel,
            fontSize = SelfUITokens.fontSmall,
            modifier = Modifier.padding(start = (8 + depth * 8).dp, end = 8.dp, top = 4.dp, bottom = 4.dp),
        )
    }
}

@Composable
private fun SelfUIChatConversationSidebarItem(session: SelfUIChatSession, onSelect: (SelfUIChatSession) -> Unit): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(if (session.active) SelfUIThemeColors.colorInk.copy(alpha = 0.08f) else Color.Transparent)
            .clickable { onSelect(session) }
            .heightIn(min = 38.dp)
            .padding(horizontal = SelfUITokens.spaceSm, vertical = 6.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(session.title, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorSidebarText, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(if (session.active) SelfUITokens.weightLabel else SelfUITokens.weightUi), maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
                session.meta?.takeIf { it.isNotBlank() }?.let {
                    Text(it, color = SelfUIThemeColors.colorSidebarLabel, fontSize = SelfUITokens.fontSmall)
                }
                if (session.unread > 0) {
                    Box(Modifier.size(6.dp).clip(CircleShape).background(SelfUIThemeColors.colorSidebarText))
                }
            }
            session.subtitle?.let {
                Text(it, color = SelfUIThemeColors.colorSidebarLabel, fontSize = SelfUITokens.fontSmall, maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
            }
        }
    }
}

/** Native activity view toggle. */
@Composable
public fun SelfUIChatActivityViewButton(open: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier, hasUnread: Boolean = false): Unit = Box(
    modifier = modifier
        .size(30.dp)
        .clip(RoundedCornerShape(8.dp))
        .background(if (open) SelfUIThemeColors.colorInk.copy(alpha = 0.09f) else Color.Transparent)
        .clickable(role = Role.Button) { onToggle() }
        .semantics { contentDescription = if (open) "关闭活动视图" else if (hasUnread) "查看活动，有聊天需要处理" else "查看活动" },
    contentAlignment = Alignment.Center,
) {
    Box(modifier = Modifier.size(18.dp), contentAlignment = Alignment.Center) {
        SelfUIIcon(SelfUIIconKind.Bell, size = 15.dp, tint = if (open) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted)
        if (hasUnread) {
            Box(
                Modifier
                    .size(6.dp)
                    .align(Alignment.TopEnd)
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorActivityBadge),
            )
        }
    }
}

/** Native conversation sidebar. */
@Composable
public fun SelfUIChatConversationSidebar(groups: List<SelfUIChatSessionGroup>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier, onNewChat: (() -> Unit)? = null, onSearch: (() -> Unit)? = null, brandName: String = "SelfUI", borderedCard: Boolean = false, hasUnreadActivity: Boolean = false, showBrandChevron: Boolean = true): Unit {
    val cardMod = if (borderedCard) modifier.clip(RoundedCornerShape(SelfUITokens.radiusPanel)).background(SelfUIThemeColors.colorSidebarSurface).border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusPanel)) else modifier.fillMaxSize().background(SelfUIThemeColors.colorSidebarSurface)
    Column(modifier = cardMod) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(brandName, color = SelfUIThemeColors.colorSidebarText, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
            if (showBrandChevron) SelfUIIcon(SelfUIIconKind.ChevronDown, size = 12.dp, tint = SelfUIThemeColors.colorSidebarLabel)
        }
        SelfUIChatActivityViewButton(open = false, onToggle = {}, hasUnread = hasUnreadActivity)
        onSearch?.let { SelfUIButton("搜索", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Search, size = 14.dp, tint = SelfUIThemeColors.colorSidebarLabel) }, iconOnly = true) }
    }
    onNewChat?.let {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 2.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            SelfUIButton("新聊天", it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.SquarePen, size = 14.dp, tint = SelfUIThemeColors.colorSidebarText) })
        }
    }
    Box(modifier = Modifier.weight(1f).verticalScroll(rememberScrollState())) { SelfUIChatHistorySidebar(groups, onSelect) }
    }
}

/** Native run notice. */
@Composable
public fun SelfUIChatRunNotice(
    message: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.RUNNING,
    onAction: (() -> Unit)? = null,
    actionLabel: String = "重试回调",
    showHeader: Boolean = false,
): Unit {
    if (showHeader) {
        SelfUIInlineAlert(
            modifier = modifier,
            title = when (status) {
                SelfUIActivityStatus.RUNNING -> "正在运行"
                SelfUIActivityStatus.FAILED -> "运行失败"
                SelfUIActivityStatus.BLOCKED -> "等待处理"
                SelfUIActivityStatus.COMPLETE -> "运行完成"
                SelfUIActivityStatus.PENDING -> "等待运行"
            },
            message = message,
            tone = status.uiTone(),
            action = onAction?.let { { SelfUIButton(actionLabel, it, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL) } },
        )
        return
    }
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Text(message, color = if (status == SelfUIActivityStatus.FAILED) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
        onAction?.let { SelfUIButton(actionLabel, it, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL) }
    }
}

/** Native chat file list. */
@Composable
public fun SelfUIChatFileList(files: List<SelfUIChatAttachment>, modifier: Modifier = Modifier, subtexts: List<String> = emptyList(), onOpen: ((SelfUIChatAttachment) -> Unit)? = null): Unit = Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
    files.forEachIndexed { idx, file ->
        val sub = subtexts.getOrNull(idx)
        Row(
            modifier = Modifier.clickable(enabled = onOpen != null) { onOpen?.invoke(file) }.padding(vertical = 2.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            SelfUIIcon(SelfUIIconKind.FileText, size = 14.dp, tint = SelfUIThemeColors.colorMuted)
            Column {
                Text(file.name, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel), textDecoration = androidx.compose.ui.text.style.TextDecoration.Underline)
                if (!sub.isNullOrBlank()) Text(sub, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
    }
}
