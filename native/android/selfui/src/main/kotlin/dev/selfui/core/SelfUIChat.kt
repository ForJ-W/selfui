package dev.selfui.core

import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIActivityStatus
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIChatRole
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
)

/** One suggested follow-up prompt. */
public data class SelfUIChatFollowUp(
    public val label: String,
    public val onSelect: () -> Unit = {},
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
): Unit {
    val drawerState = rememberDrawerState(if (sidebarOpen) DrawerValue.Open else DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    LaunchedEffect(sidebarOpen) {
        if (sidebarOpen && !drawerState.isOpen) drawerState.open()
        if (!sidebarOpen && drawerState.isOpen) drawerState.close()
    }
    BoxWithConstraints(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorCanvas)) {
        if (sidebar != null && maxWidth >= 920.dp) {
            Row(modifier = Modifier.fillMaxSize()) {
                Box(modifier = Modifier.width(280.dp).fillMaxHeight().background(SelfUIThemeColors.colorSurface)) { sidebar() }
                Column(modifier = Modifier.weight(1f).fillMaxHeight()) {
                    SelfUIChatHeader(title, subtitle = subtitle, leading = null, actions = headerActions)
                    Box(modifier = Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = SelfUITokens.spaceXl)) { content() }
                    composer?.invoke()
                }
            }
        } else {
            ModalNavigationDrawer(
                drawerState = drawerState,
                drawerContent = { ModalDrawerSheet { if (sidebar != null) Box(Modifier.width(300.dp).fillMaxHeight()) { sidebar() } } },
            ) {
                Column(modifier = Modifier.fillMaxSize()) {
                    SelfUIChatHeader(title, subtitle = subtitle, leading = if (sidebar != null) ({ scope.launch { drawerState.open(); onSidebarOpenChange(true) } }) else null, actions = headerActions)
                    Box(modifier = Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = SelfUITokens.spaceLg)) { content() }
                    composer?.invoke()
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
): Unit = SelfUIChatHeader(title, false, modifier, subtitle, status, leading, actions)

@Composable
public fun SelfUIChatHeader(
    title: String,
    sidebarOpen: Boolean,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    status: String? = null,
    leading: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
): Unit {
    Row(
        modifier = modifier.fillMaxWidth().heightIn(min = 56.dp).background(SelfUIThemeColors.colorSurface).border(0.5.dp, SelfUIThemeColors.colorLine).padding(horizontal = SelfUITokens.spaceMd),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        if (leading != null) SelfUIChatSidebarToggle(sidebarOpen, leading)
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
                if (status != null) SelfUIBadge(status)
            }
            if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        actions?.invoke()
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
): Unit {
    Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (onFind != null) TextButton(onClick = onFind) { Text(if (findOpen) "关闭查找" else "查找") }
        if (onReview != null) TextButton(onClick = onReview) { Text(if (reviewOpen) "关闭审阅" else "审阅") }
        if (onMore != null) TextButton(onClick = onMore) { Text("•••") }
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
        Text(content, modifier = Modifier.widthIn(max = 680.dp).clip(RoundedCornerShape(SelfUITokens.radiusPanel)).background(SelfUIThemeColors.colorAccentSoft).padding(SelfUITokens.spaceMd), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontBody)
        if (attachments.isNotEmpty()) SelfUIChatAttachments(attachments)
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
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (timestamp != null) Text(timestamp, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        if (onCopy != null) TextButton(onClick = onCopy) { Text("复制") }
        if (onRetry != null) TextButton(onClick = onRetry) { Text("重试") }
        if (onFeedback != null) {
            TextButton(onClick = { onFeedback("up") }) { Text(if (feedback == "up") "已赞" else "赞") }
            TextButton(onClick = { onFeedback("down") }) { Text(if (feedback == "down") "已踩" else "踩") }
        }
    }
}

/** Native project selection dialog. */
@Composable
public fun SelfUIChatProjectDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    onSubmit: (String) -> Unit,
    modifier: Modifier = Modifier,
    projects: List<SelfUIChatChoice> = emptyList(),
    selectedValue: String? = null,
): Unit {
    var selected by remember(open, selectedValue, projects) {
        mutableStateOf(projects.firstOrNull { it.value == selectedValue }?.value ?: projects.firstOrNull()?.value.orEmpty())
    }
    SelfUIDialog(open, { onOpenChange(false) }, "选择项目", modifier) {
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            projects.forEach { project ->
                Row(modifier = Modifier.fillMaxWidth().clickable { selected = project.value }.padding(SelfUITokens.spaceSm), verticalAlignment = Alignment.CenterVertically) {
                    Text(if (selected == project.value) "◉" else "○", modifier = Modifier.padding(end = SelfUITokens.spaceSm))
                    Text(project.label)
                }
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = { onOpenChange(false) }) { Text("取消") }
                Button(onClick = { onSubmit(selected) }, enabled = selected.isNotBlank()) { Text("打开") }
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

/** Native command activity with collapsed command and output text. */
@Composable
public fun SelfUIChatCommandActivity(command: SelfUIChatCommand, modifier: Modifier = Modifier): Unit = SelfUIChatToolCall(
    title = command.command,
    detail = command.output.orEmpty(),
    status = command.status,
    modifier = modifier,
    meta = command.exitCode?.let { "退出码 $it" },
)

/** Native image activity. */
@Composable
public fun SelfUIChatImageActivity(
    title: String,
    modifier: Modifier = Modifier,
    images: List<Painter> = emptyList(),
    description: String? = null,
): Unit = SelfUIChatActivity(title = title, modifier = modifier, status = SelfUIActivityStatus.COMPLETE, description = description) {
    Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        images.forEach { image -> androidx.compose.foundation.Image(image, title, modifier = Modifier.size(120.dp).clip(RoundedCornerShape(SelfUITokens.radiusControl))) }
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
): Unit {
    var open by remember { mutableStateOf(false) }
    Box(modifier = modifier) {
        OutlinedButton(onClick = { open = true }, modifier = Modifier.heightIn(min = 36.dp)) { Text(options.firstOrNull { it.value == value }?.label ?: label) }
        androidx.compose.material3.DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            options.forEach { option -> androidx.compose.material3.DropdownMenuItem(text = { Text(option.label) }, onClick = { onValueChange(option.value); open = false }) }
        }
    }
}

/** Native plan proposal. */
@Composable
public fun SelfUIChatPlanProposal(
    items: List<SelfUIChatPlanItem>,
    modifier: Modifier = Modifier,
    title: String = "计划提案",
    approved: Boolean = false,
    onApprove: (() -> Unit)? = null,
    onReject: (() -> Unit)? = null,
): Unit = SelfUIChatPlan(items, modifier, title = title, footer = if (!approved && (onApprove != null || onReject != null)) {
    {
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (onReject != null) OutlinedButton(onClick = onReject) { Text("拒绝") }
            if (onApprove != null) Button(onClick = onApprove) { Text("批准并继续") }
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
public fun SelfUIChatContent(content: String, modifier: Modifier = Modifier): Unit = Text(content, modifier = modifier.fillMaxWidth(), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontBody)

/** Native assistant response. */
@Composable
public fun SelfUIChatResponse(
    content: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.COMPLETE,
    timestamp: String? = null,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    SelfUIChatContent(content)
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        SelfUIBadge(status.contractValue, tone = status.uiTone())
        timestamp?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
    }
}

/** Native suggested follow-up prompts. */
@Composable
public fun SelfUIChatFollowUps(items: List<SelfUIChatFollowUp>, modifier: Modifier = Modifier): Unit = Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    items.forEach { item -> OutlinedButton(onClick = item.onSelect) { Text(item.label) } }
}

/** Native thinking indicator. */
@Composable
public fun SelfUIChatThinking(modifier: Modifier = Modifier, label: String = "正在思考", content: String? = null): Unit = SelfUIChatActivity(title = label, modifier = modifier, status = SelfUIActivityStatus.RUNNING, description = content) {}

/** Native activity disclosure. */
@Composable
public fun SelfUIChatActivity(
    title: String,
    modifier: Modifier = Modifier,
    status: SelfUIActivityStatus = SelfUIActivityStatus.PENDING,
    description: String? = null,
    initiallyExpanded: Boolean = status == SelfUIActivityStatus.RUNNING,
    content: @Composable () -> Unit,
): Unit {
    var open by remember { mutableStateOf(initiallyExpanded) }
    Column(modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(SelfUITokens.radiusControl)).border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusControl))) {
        Row(modifier = Modifier.fillMaxWidth().clickable { open = !open }.heightIn(min = SelfUITokens.sizeTouchTarget).padding(SelfUITokens.spaceSm), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            Text(if (open) "▾" else "▸", color = SelfUIThemeColors.colorMuted)
            Text(title, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontFamily = FontFamily.Monospace)
            SelfUIBadge(status.contractValue, tone = status.uiTone())
        }
        if (open) Column(modifier = Modifier.padding(SelfUITokens.spaceSm), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            content()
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
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.MUTED, padding = SelfUISurfacePadding.DEFAULT) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        items.forEachIndexed { index, item ->
            Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
                Text("${index + 1}.", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                Column(modifier = Modifier.weight(1f)) {
                    Text(item.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    if (item.description != null) Text(item.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
                SelfUIBadge(item.status.contractValue, tone = item.status.uiTone())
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
): Unit = SelfUIChatActivity(title = title, modifier = modifier, status = status, description = meta) {
    if (!detail.isNullOrBlank()) SelfUIChatCommandOutput(detail)
}

/** Native exploration steps. */
@Composable
public fun SelfUIChatExploration(
    steps: List<String>,
    modifier: Modifier = Modifier,
    title: String = "探索",
): Unit = SelfUIChatActivity(title = title, modifier = modifier, status = SelfUIActivityStatus.COMPLETE) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) { steps.forEach { Text("· $it", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) } }
}

/** Native lazily expanded tool details. */
@Composable
public fun SelfUIChatToolDetails(details: List<SelfUIChatToolDetail>, modifier: Modifier = Modifier): Unit = Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    details.forEach { SelfUIDisclosure(summary = it.title) { SelfUIChatCommandOutput(it.detail) } }
}

/** Native command output block. */
@Composable
public fun SelfUIChatCommandOutput(output: String, modifier: Modifier = Modifier, exitCode: Int? = null): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.MUTED, padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (exitCode != null) Text("退出码 $exitCode", color = if (exitCode == 0) SelfUIThemeColors.colorSuccess else SelfUIThemeColors.colorDanger, fontSize = SelfUITokens.fontSmall)
        Text(output, color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
    }
}
/** Native file diff. */
@Composable
public fun SelfUIChatFileDiff(file: SelfUIChatFileChange, modifier: Modifier = Modifier): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(file.path, color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
            Text("+${file.additions} −${file.deletions}", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        file.patch?.let { Text(it, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall, color = SelfUIThemeColors.colorMuted) }
    }
}

/** Native summary of changed files. */
@Composable
public fun SelfUIChatChangeSummary(files: List<SelfUIChatFileChange>, modifier: Modifier = Modifier, title: String = "更改摘要"): Unit = SelfUISurface(modifier = modifier.fillMaxWidth()) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        files.forEach { file -> Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text(file.path, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall); Text("+${file.additions} −${file.deletions}", fontSize = SelfUITokens.fontSmall, color = SelfUIThemeColors.colorMuted) } }
    }
}

/** Native file review sheet content. */
@Composable
public fun SelfUIChatFileReview(
    files: List<SelfUIChatFileChange>,
    modifier: Modifier = Modifier,
    onClose: (() -> Unit)? = null,
    onAccept: (() -> Unit)? = null,
    onRevert: (() -> Unit)? = null,
): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text("文件审阅", modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        onClose?.let { TextButton(onClick = it) { Text("关闭") } }
    }
    files.forEach { SelfUIChatFileDiff(it) }
    if (onAccept != null || onRevert != null) {
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            onAccept?.let { Button(onClick = it) { Text("保留变更") } }
            onRevert?.let { OutlinedButton(onClick = it) { Text("撤销变更") } }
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
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Text(request.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        Text(request.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
            OutlinedButton(onClick = { onDecision("deny") }, enabled = !busy) { Text("拒绝") }
            OutlinedButton(onClick = { onDecision("allow-session") }, enabled = !busy) { Text("本会话允许") }
            Button(onClick = { onDecision("allow-once") }, enabled = !busy) { Text("允许一次") }
        }
    }
}

/** Native attachment list. */
@Composable
public fun SelfUIChatAttachments(attachments: List<SelfUIChatAttachment>, modifier: Modifier = Modifier, onRemove: ((Int) -> Unit)? = null): Unit = Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    attachments.forEachIndexed { index, attachment ->
        Row(modifier = Modifier.fillMaxWidth().heightIn(min = SelfUITokens.sizeTouchTarget), verticalAlignment = Alignment.CenterVertically) {
            Text(attachment.name, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
            Text("${(attachment.sizeBytes / 1024L).coerceAtLeast(1L)} KB", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            onRemove?.let { TextButton(onClick = { it(index) }) { Text("移除") } }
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
public fun SelfUIChatVoiceSession(state: SelfUIChatVoiceState, modifier: Modifier = Modifier, title: String = "语音会话", onStart: (() -> Unit)? = null, onPause: (() -> Unit)? = null, onStop: (() -> Unit)? = null): Unit = SelfUISurface(modifier = modifier, tone = SelfUISurfaceTone.RAISED) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
        SelfUIChatVoiceWaveform(state.levels, Modifier.fillMaxWidth())
        Text("%02d:%02d".format(state.durationMs / 1000 / 60, state.durationMs / 1000 % 60), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        SelfUIChatVoiceControls(state, onStart = onStart, onPause = onPause, onStop = onStop)
    }
}

/** Native voice action button. */
@Composable
public fun SelfUIChatVoiceButton(recording: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true): Unit = Button(onClick = onClick, modifier = modifier.heightIn(min = 44.dp), enabled = enabled) {
    if (!recording) SelfUIChatVoiceStartIcon(Modifier.padding(end = SelfUITokens.spaceXs))
    Text(if (recording) "停止" else "语音")
}

/** Native voice controls. */
@Composable
public fun SelfUIChatVoiceControls(state: SelfUIChatVoiceState, modifier: Modifier = Modifier, onStart: (() -> Unit)? = null, onPause: (() -> Unit)? = null, onStop: (() -> Unit)? = null): Unit = Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    if (!state.recording) Button(onClick = { onStart?.invoke() }, enabled = state.available) { Text("开始") }
    if (state.recording) {
        OutlinedButton(onClick = { onPause?.invoke() }) { Text(if (state.paused) "继续" else "暂停") }
        Button(onClick = { onStop?.invoke() }) { Text("结束") }
    }
}

/** Native amplitude waveform. */
@Composable
public fun SelfUIChatVoiceWaveform(levels: List<Float>, modifier: Modifier = Modifier): Unit = Row(modifier = modifier.height(36.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
    levels.take(32).forEach { level -> Box(Modifier.width(3.dp).height((6 + level.coerceIn(0f, 1f) * 30).dp).clip(RoundedCornerShape(999.dp)).background(SelfUIThemeColors.colorAccent)) }
}

/** Native composer dictation action. */
@Composable
public fun SelfUIChatComposerDictationButton(recording: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true): Unit = TextButton(onClick = onClick, modifier = modifier.heightIn(min = 44.dp), enabled = enabled) { Text(if (recording) "结束听写" else "听写") }

/** Native attachment menu. */
@Composable
public fun SelfUIChatComposerAttachmentsMenu(onPickFiles: () -> Unit, modifier: Modifier = Modifier, onPickImages: (() -> Unit)? = null): Unit = SelfUIActionMenu(label = "添加附件", items = listOf(SelfUIActionItem(label = "选择文件", onSelect = onPickFiles), SelfUIActionItem(label = "选择图片", onSelect = onPickImages)), modifier = modifier)

/** Native composer speed picker. */
@Composable
public fun SelfUIChatComposerSpeedPicker(value: String, options: List<SelfUIChatChoice>, onValueChange: (String) -> Unit, modifier: Modifier = Modifier): Unit = SelfUIChatComposerSelect(value, options, onValueChange, modifier, "速度")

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
): Unit = SelfUIChatComposer(value, onValueChange, onSend, emptyList(), modifier = modifier, placeholder = placeholder,
    attachments = attachments, busy = busy, modelLabel = modelLabel, tools = tools)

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
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.SMALL) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        SelfUIChatComposerReferences(references, onRemove = onRemoveReference)
        if (attachments.isNotEmpty()) SelfUIChatAttachments(attachments)
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text(placeholder) },
            minLines = 2,
            maxLines = 8,
            enabled = !busy,
            shape = RoundedCornerShape(SelfUITokens.radiusControl),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = SelfUIThemeColors.colorInk,
                unfocusedTextColor = SelfUIThemeColors.colorInk,
                disabledTextColor = SelfUIThemeColors.colorMuted,
                focusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                unfocusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                focusedBorderColor = SelfUIThemeColors.colorAccent,
                unfocusedBorderColor = SelfUIThemeColors.colorLineStrong,
                disabledBorderColor = SelfUIThemeColors.colorLine,
                focusedContainerColor = SelfUIThemeColors.colorSurface,
                unfocusedContainerColor = SelfUIThemeColors.colorSurface,
                disabledContainerColor = SelfUIThemeColors.colorSurfaceSoft,
                cursorColor = SelfUIThemeColors.colorAccent,
            ),
        )
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            tools?.invoke()
            Spacer(Modifier.weight(1f))
            modelLabel?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
            SelfUIButton(text = if (busy) "发送中" else "发送", onClick = onSend, variant = SelfUIButtonVariant.PRIMARY, enabled = !busy && value.isNotBlank())
        }
    }
}

/** Native composer overflow menu. */
@Composable
public fun SelfUIChatComposerMenu(items: List<SelfUIActionItem>, modifier: Modifier = Modifier, initialOpen: Boolean = false): Unit =
    SelfUIActionMenu("更多输入操作", items, modifier, initialOpen = initialOpen)

/** Native model picker. */
@Composable
public fun SelfUIChatComposerModelPicker(value: String, options: List<SelfUIChatChoice>, onValueChange: (String) -> Unit, modifier: Modifier = Modifier): Unit = SelfUIChatComposerSelect(value, options, onValueChange, modifier, "模型")

/** Native composer run actions. */
@Composable
public fun SelfUIChatComposerRunActions(modifier: Modifier = Modifier, running: Boolean = false, onStop: (() -> Unit)? = null, onSend: (() -> Unit)? = null, onQueue: (() -> Unit)? = null): Unit = Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    if (running && onStop != null) SelfUIButton(text = "停止", onClick = onStop, variant = SelfUIButtonVariant.SECONDARY)
    if (onQueue != null) SelfUIButton(text = "排队", onClick = onQueue, variant = SelfUIButtonVariant.GHOST)
    if (onSend != null) SelfUIButton(text = "发送", onClick = onSend, variant = SelfUIButtonVariant.PRIMARY)
}

/** Native queued messages. */
@Composable
public fun SelfUIChatMessageQueue(messages: List<String>, modifier: Modifier = Modifier, onRemove: ((Int) -> Unit)? = null): Unit {
    if (messages.isNotEmpty()) {
        Column(modifier = modifier.fillMaxWidth().background(SelfUIThemeColors.colorSurfaceSoft).padding(SelfUITokens.spaceSm), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            messages.forEachIndexed { index, message -> Row(verticalAlignment = Alignment.CenterVertically) { Text(message, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall); onRemove?.let { TextButton(onClick = { it(index) }) { Text("移除") } } } }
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
): Unit = SelfUISurface(modifier = modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth(),
            minLines = 3,
            keyboardOptions = keyboardOptions,
            shape = RoundedCornerShape(SelfUITokens.radiusControl),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = SelfUIThemeColors.colorInk,
                unfocusedTextColor = SelfUIThemeColors.colorInk,
                focusedBorderColor = SelfUIThemeColors.colorAccent,
                unfocusedBorderColor = SelfUIThemeColors.colorLineStrong,
                focusedContainerColor = SelfUIThemeColors.colorSurface,
                unfocusedContainerColor = SelfUIThemeColors.colorSurface,
                cursorColor = SelfUIThemeColors.colorAccent,
            ),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            SelfUIButton(text = "取消", onClick = onCancel, variant = SelfUIButtonVariant.GHOST)
            SelfUIButton(text = "保存", onClick = onSave, variant = SelfUIButtonVariant.PRIMARY)
        }
    }
}

/** Native chat landing state. */
@Composable
public fun SelfUIChatLanding(modifier: Modifier = Modifier, title: String = "开始新的对话", subtitle: String? = null, prompts: List<SelfUIChatFollowUp> = emptyList()): Unit = Column(modifier = modifier.fillMaxWidth().padding(SelfUITokens.spaceXl), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
    Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontHeading, fontWeight = FontWeight(SelfUITokens.weightHeading))
    if (subtitle != null) Text(subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontBody)
    SelfUIChatFollowUps(prompts)
}

/** Native message actions. */
@Composable
public fun SelfUIChatMessageActions(modifier: Modifier = Modifier, onCopy: (() -> Unit)? = null, onRetry: (() -> Unit)? = null, onEdit: (() -> Unit)? = null, onDelete: (() -> Unit)? = null): Unit = Row(modifier = modifier, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
    onCopy?.let { TextButton(onClick = it) { Text("复制") } }
    onRetry?.let { TextButton(onClick = it) { Text("重试") } }
    onEdit?.let { TextButton(onClick = it) { Text("编辑") } }
    onDelete?.let { TextButton(onClick = it) { Text("删除") } }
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
public fun SelfUISandboxPreview(modifier: Modifier = Modifier, status: String = "预览", onReload: (() -> Unit)? = null, content: @Composable () -> Unit): Unit = SelfUISurface(modifier = modifier.fillMaxSize()) {
    Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { SelfUIBadge(status, tone = SelfUITone.SUCCESS); Spacer(Modifier.weight(1f)); onReload?.let { TextButton(onClick = it) { Text("重新加载") } } }
        Box(modifier = Modifier.weight(1f)) { content() }
    }
}

/** Native session navigation list. */
@Composable
public fun SelfUIChatSessionNavigation(sessions: List<SelfUIChatSession>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier): Unit = Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(2.dp)) {
    sessions.forEach { session -> SelfUIChatConversationSidebarItem(session, onSelect) }
}

/** Native grouped chat history sidebar. */
@Composable
public fun SelfUIChatHistorySidebar(groups: List<SelfUIChatSessionGroup>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier, onNewChat: (() -> Unit)? = null): Unit = Column(modifier = modifier.fillMaxWidth().padding(SelfUITokens.spaceSm), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
    onNewChat?.let { Button(onClick = it, modifier = Modifier.fillMaxWidth()) { Text("新对话") } }
    groups.forEach { group ->
        Text(group.title, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        SelfUIChatSessionNavigation(group.sessions, onSelect)
    }
}

@Composable
private fun SelfUIChatConversationSidebarItem(session: SelfUIChatSession, onSelect: (SelfUIChatSession) -> Unit): Unit = Row(
    modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(SelfUITokens.radiusControl)).background(if (session.active) SelfUIThemeColors.colorAccentSoft else Color.Transparent).clickable { onSelect(session) }.heightIn(min = SelfUITokens.sizeTouchTarget).padding(horizontal = SelfUITokens.spaceSm),
    verticalAlignment = Alignment.CenterVertically,
) {
    Column(modifier = Modifier.weight(1f)) { Text(session.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi); session.subtitle?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) } }
    if (session.unread > 0) SelfUIBadge(session.unread.toString(), tone = SelfUITone.INFO)
}

/** Native activity view toggle. */
@Composable
public fun SelfUIChatActivityViewButton(open: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier): Unit = TextButton(onClick = onToggle, modifier = modifier.heightIn(min = 44.dp)) { Text(if (open) "对话" else "活动") }

/** Native conversation sidebar. */
@Composable
public fun SelfUIChatConversationSidebar(groups: List<SelfUIChatSessionGroup>, onSelect: (SelfUIChatSession) -> Unit, modifier: Modifier = Modifier, onNewChat: (() -> Unit)? = null, onSearch: (() -> Unit)? = null): Unit = Column(modifier = modifier.fillMaxSize().background(SelfUIThemeColors.colorSurface)) {
    Row(modifier = Modifier.fillMaxWidth().padding(SelfUITokens.spaceSm), horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        onNewChat?.let { Button(onClick = it, modifier = Modifier.weight(1f)) { Text("新对话") } }
        onSearch?.let { OutlinedButton(onClick = it) { Text("搜索") } }
    }
    Box(modifier = Modifier.weight(1f).verticalScroll(rememberScrollState())) { SelfUIChatHistorySidebar(groups, onSelect) }
}

/** Native run notice. */
@Composable
public fun SelfUIChatRunNotice(message: String, modifier: Modifier = Modifier, status: SelfUIActivityStatus = SelfUIActivityStatus.RUNNING, onAction: (() -> Unit)? = null): Unit = SelfUIInlineAlert(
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
    action = onAction?.let { { TextButton(onClick = it) { Text("查看") } } },
)

/** Native chat file list. */
@Composable
public fun SelfUIChatFileList(files: List<SelfUIChatAttachment>, modifier: Modifier = Modifier, onOpen: ((SelfUIChatAttachment) -> Unit)? = null): Unit = Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(2.dp)) {
    files.forEach { file -> Row(modifier = Modifier.fillMaxWidth().clickable(enabled = onOpen != null) { onOpen?.invoke(file) }.heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically) { Text(file.name, modifier = Modifier.weight(1f), fontSize = SelfUITokens.fontSmall); Text("${(file.sizeBytes / 1024L).coerceAtLeast(1L)} KB", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) } }
}
