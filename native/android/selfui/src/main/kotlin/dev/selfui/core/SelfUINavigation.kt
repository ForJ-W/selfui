package dev.selfui.core

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUISurfacePadding
import dev.selfui.core.generated.SelfUISurfaceTone
import dev.selfui.core.generated.SelfUITokens

/** One interactive breadcrumb. */
public data class SelfUIBreadcrumbItem(
    public val label: String,
    public val onSelect: (() -> Unit)? = null,
)

/** One native tab definition. */
public data class SelfUITabItem(
    public val value: String,
    public val label: String,
    public val disabled: Boolean = false,
)

/** One native carousel slide definition. */
public data class SelfUICarouselItem(
    public val id: String,
    public val label: String,
    public val disabled: Boolean = false,
)

/** One native collapse item. */
public data class SelfUICollapseItem(
    public val value: String,
    public val title: String,
    public val meta: String? = null,
    public val disabled: Boolean = false,
)

/** One native table column. */
public data class SelfUITableColumn(
    public val key: String,
    public val label: String,
    public val width: Dp? = null,
)

/** One row in [SelfUIDataTable]. */
public data class SelfUITableRow(
    public val values: Map<String, String>,
)

/** Kinds of items accepted by the native action menu. */
public enum class SelfUIActionKind {
    ITEM,
    LABEL,
    SEPARATOR,
    CHECKBOX,
}

/** A native action menu entry. */
public data class SelfUIActionItem(
    public val label: String = "",
    public val description: String? = null,
    public val trailing: String? = null,
    public val kind: SelfUIActionKind = SelfUIActionKind.ITEM,
    public val danger: Boolean = false,
    public val disabled: Boolean = false,
    public val checked: Boolean = false,
    public val onSelect: (() -> Unit)? = null,
    public val onCheckedChange: ((Boolean) -> Unit)? = null,
)

/** Native tabs matching Web compact left-aligned underline tabs. */
@Composable
public fun SelfUITabs(
    value: String,
    onValueChange: (String) -> Unit,
    tabs: List<SelfUITabItem>,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(20.dp),
            verticalAlignment = Alignment.Bottom,
        ) {
            tabs.forEach { tab ->
                val selected = tab.value == value
                Column(
                    modifier = Modifier
                        .width(IntrinsicSize.Max)
                        .clickable(enabled = !tab.disabled) { onValueChange(tab.value) },
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = tab.label,
                        modifier = Modifier.padding(vertical = 8.dp),
                        color = when {
                            tab.disabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.5f)
                            selected -> SelfUIThemeColors.colorInk
                            else -> SelfUIThemeColors.colorMuted
                        },
                        fontSize = SelfUITokens.fontUi,
                        fontWeight = FontWeight(if (selected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(2.dp)
                            .background(if (selected) SelfUIThemeColors.colorAccent else Color.Transparent),
                    )
                }
            }
        }
        HorizontalDivider(color = SelfUIThemeColors.colorLine)
        Box(modifier = Modifier.padding(top = SelfUITokens.spaceMd)) { content() }
    }
}

/** A native segmented control rendered as a unified tray with elevated active item. */
@Composable
public fun SelfUISegmentedControl(
    value: String,
    onValueChange: (String) -> Unit,
    options: List<SelfUITabItem>,
    modifier: Modifier = Modifier,
    label: String? = null,
    enabled: Boolean = true,
): Unit {
    val trayShape = RoundedCornerShape(SelfUITokens.radiusPanel)
    val thumbShape = RoundedCornerShape(SelfUITokens.radiusSmall)
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (label != null) Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Row(
            modifier = Modifier
                .clip(trayShape)
                .background(SelfUIThemeColors.colorSurfaceSoft)
                .border(1.dp, SelfUIThemeColors.colorLine, trayShape)
                .padding(3.dp),
            horizontalArrangement = Arrangement.spacedBy(2.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            options.forEach { option ->
                val selected = option.value == value
                val itemEnabled = enabled && !option.disabled
                Box(
                    modifier = Modifier
                        .let { if (selected) it.shadow(1.dp, thumbShape, clip = false) else it }
                        .clip(thumbShape)
                        .background(if (selected) SelfUIThemeColors.colorSurface else Color.Transparent)
                        .clickable(enabled = itemEnabled) { onValueChange(option.value) }
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = option.label,
                        color = when {
                            !itemEnabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.5f)
                            selected -> SelfUIThemeColors.colorInk
                            else -> SelfUIThemeColors.colorMuted
                        },
                        fontSize = SelfUITokens.fontSmall,
                        fontWeight = FontWeight(if (selected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
                    )
                }
            }
        }
    }
}

/** A native breadcrumb navigation row. */
@Composable
public fun SelfUIBreadcrumbs(
    items: List<SelfUIBreadcrumbItem>,
    modifier: Modifier = Modifier,
): Unit {
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        items.forEachIndexed { index, item ->
            if (index > 0) Text("›", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
            val current = index == items.lastIndex
            val clickable = item.onSelect != null && !current
            Text(
                text = item.label,
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .let { if (clickable) it.clickable(role = Role.Button) { item.onSelect?.invoke() } else it }
                    .padding(horizontal = 4.dp, vertical = 2.dp),
                color = if (current) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontUi,
                fontWeight = FontWeight(if (current) SelfUITokens.weightLabel else SelfUITokens.weightUi),
            )
        }
    }
}

/** A native pagination control with numbered pages and compact prev/next buttons. */
@Composable
public fun SelfUIPagination(
    page: Int,
    pageCount: Int,
    onPageChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
): Unit {
    val total = pageCount.coerceAtLeast(1)
    val safePage = page.coerceIn(1, total)
    val windowStart = (safePage - 1).coerceIn(1, (total - 2).coerceAtLeast(1))
    val windowEnd = (windowStart + 2).coerceAtMost(total)
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        SelfUIButton(
            text = "上一页",
            onClick = { onPageChange((safePage - 1).coerceAtLeast(1)) },
            variant = SelfUIButtonVariant.SECONDARY,
            size = SelfUIControlSize.SMALL,
            enabled = safePage > 1,
        )
        for (p in windowStart..windowEnd) {
            val active = p == safePage
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(shape)
                    .background(if (active) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorSurface)
                    .border(1.dp, if (active) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorLine, shape)
                    .clickable(enabled = !active, role = Role.Button) { onPageChange(p) },
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = p.toString(),
                    color = if (active) SelfUIThemeColors.colorOnAccent else SelfUIThemeColors.colorInk,
                    fontSize = SelfUITokens.fontSmall,
                    fontWeight = FontWeight(SelfUITokens.weightLabel),
                )
            }
        }
        SelfUIButton(
            text = "下一页",
            onClick = { onPageChange((safePage + 1).coerceAtMost(total)) },
            variant = SelfUIButtonVariant.SECONDARY,
            size = SelfUIControlSize.SMALL,
            enabled = safePage < total,
        )
    }
}

/** Native expandable disclosure. */
@Composable
public fun SelfUIDisclosure(
    summary: String,
    modifier: Modifier = Modifier,
    initiallyExpanded: Boolean = false,
    meta: String? = null,
    content: @Composable () -> Unit,
): Unit {
    var expanded by remember { mutableStateOf(initiallyExpanded) }
    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = !expanded }
                .heightIn(min = SelfUITokens.sizeTouchTarget)
                .padding(vertical = SelfUITokens.spaceSm),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("${if (expanded) "▾" else "▸"} $summary", modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
            if (meta != null) Text(meta, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        }
        if (expanded) Box(Modifier.padding(start = SelfUITokens.spaceLg, bottom = SelfUITokens.spaceSm)) { content() }
    }
}

/** Native carousel with tab switcher, step controls, and crossfading stage. */
@Composable
public fun SelfUICarousel(
    items: List<SelfUICarouselItem>,
    activeId: String,
    onActiveIdChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    showArrows: Boolean = true,
    content: @Composable (SelfUICarouselItem) -> Unit,
): Unit {
    val activeIndex = items.indexOfFirst { it.id == activeId }.let { if (it >= 0) it else 0 }
    val current = items.getOrNull(activeIndex)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusPanel))
            .clip(RoundedCornerShape(SelfUITokens.radiusPanel))
            .background(SelfUIThemeColors.colorSurface),
    ) {
        if (items.isNotEmpty()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(SelfUIThemeColors.colorSurfaceSoft)
                    .padding(horizontal = SelfUITokens.spaceMd, vertical = SelfUITokens.spaceSm),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    modifier = Modifier.weight(1f).horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    items.forEach { item ->
                        val selected = item.id == current?.id
                        val pillShape = RoundedCornerShape(SelfUITokens.radiusSmall)
                        Box(
                            modifier = Modifier
                                .clip(pillShape)
                                .background(if (selected) SelfUIThemeColors.colorSurface else Color.Transparent)
                                .let { if (selected) it.border(1.dp, SelfUIThemeColors.colorLine, pillShape) else it }
                                .clickable(enabled = !item.disabled, role = Role.Tab) { onActiveIdChange(item.id) }
                                .padding(horizontal = 10.dp, vertical = 5.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = item.label,
                                color = when {
                                    item.disabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.5f)
                                    selected -> SelfUIThemeColors.colorInk
                                    else -> SelfUIThemeColors.colorMuted
                                },
                                fontSize = SelfUITokens.fontSmall,
                                fontWeight = FontWeight(if (selected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
                            )
                        }
                    }
                }
                if (showArrows && items.size > 1) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        SelfUIButton(
                            text = "‹",
                            onClick = {
                                val next = items[(activeIndex - 1 + items.size) % items.size]
                                if (!next.disabled) onActiveIdChange(next.id)
                            },
                            variant = SelfUIButtonVariant.SECONDARY,
                            size = SelfUIControlSize.SMALL,
                            iconOnly = true,
                        )
                        SelfUIButton(
                            text = "›",
                            onClick = {
                                val next = items[(activeIndex + 1) % items.size]
                                if (!next.disabled) onActiveIdChange(next.id)
                            },
                            variant = SelfUIButtonVariant.SECONDARY,
                            size = SelfUIControlSize.SMALL,
                            iconOnly = true,
                        )
                    }
                }
            }
            HorizontalDivider(color = SelfUIThemeColors.colorLine)
        }
        if (current != null) {
            Box(modifier = Modifier.fillMaxWidth().padding(SelfUITokens.spaceLg)) {
                Crossfade(targetState = current, label = "SelfUICarouselStage") { item ->
                    content(item)
                }
            }
        }
    }
}

/** Native multi-item collapse primitive. */
@Composable
public fun SelfUICollapse(
    items: List<SelfUICollapseItem>,
    modifier: Modifier = Modifier,
    multiple: Boolean = false,
    initialSelected: Set<String> = emptySet(),
    content: @Composable (SelfUICollapseItem) -> Unit,
): Unit {
    var selected by remember(items, initialSelected) { mutableStateOf(initialSelected) }
    Column(modifier = modifier.fillMaxWidth().border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusControl))) {
        items.forEachIndexed { index, item ->
            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
            val open = item.value in selected
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = !item.disabled) {
                            selected = if (open) selected - item.value else if (multiple) selected + item.value else setOf(item.value)
                        }
                        .heightIn(min = SelfUITokens.sizeTouchTarget)
                        .padding(SelfUITokens.spaceMd),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(item.title, modifier = Modifier.weight(1f), color = if (item.disabled) SelfUIThemeColors.colorMuted else SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    if (item.meta != null) Text(item.meta, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
                if (open) Box(Modifier.padding(horizontal = SelfUITokens.spaceMd, vertical = SelfUITokens.spaceSm)) { content(item) }
            }
        }
    }
}

/** A native navigation group with an accessible expand button. */
@Composable
public fun SelfUINavGroup(
    title: String,
    modifier: Modifier = Modifier,
    initiallyExpanded: Boolean = true,
    content: @Composable () -> Unit,
): Unit {
    var expanded by remember { mutableStateOf(initiallyExpanded) }
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(6.dp))
                .clickable(role = Role.Button) { expanded = !expanded }
                .padding(horizontal = 4.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                text = if (expanded) "▾" else "▸",
                color = SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontSmall,
            )
            Text(
                text = title,
                color = SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontSmall,
                fontWeight = FontWeight(SelfUITokens.weightLabel),
            )
        }
        if (expanded) content()
    }
}

/** A native table with full-width column distribution and unified horizontal scrolling. */
@Composable
public fun SelfUITable(
    columns: List<SelfUITableColumn>,
    rows: List<SelfUITableRow>,
    modifier: Modifier = Modifier,
    caption: String? = null,
): Unit {
    BoxWithConstraints(modifier = modifier.fillMaxWidth()) {
        val availableWidth = maxWidth
        val count = columns.size.coerceAtLeast(1)
        val innerAvail = (availableWidth - 28.dp).coerceAtLeast(112.dp)
        val rawWidths = columns.map { column ->
            column.width ?: maxOf(112.dp, innerAvail / count)
        }
        val rawSum = rawWidths.fold(0.dp) { acc, w -> acc + w }
        val columnWidths = if (rawSum < innerAvail) {
            val extra = (innerAvail - rawSum) / count
            rawWidths.map { it + extra }
        } else {
            rawWidths
        }
        val tableShape = RoundedCornerShape(SelfUITokens.radiusPanel)
        Column(modifier = Modifier.fillMaxWidth()) {
            caption?.let {
                Text(
                    text = it,
                    modifier = Modifier.padding(bottom = 6.dp),
                    color = SelfUIThemeColors.colorMuted,
                    fontSize = SelfUITokens.fontSmall,
                )
            }
            // Scroll the grid as a unit: headers and body must stay in the same column.
            Column(
                modifier = Modifier
                    .horizontalScroll(rememberScrollState())
                    .clip(tableShape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, tableShape),
            ) {
                Row(
                    modifier = Modifier
                        .background(SelfUIThemeColors.colorSurfaceSoft)
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                ) {
                    columns.forEachIndexed { colIndex, column ->
                        Text(
                            text = column.label,
                            modifier = Modifier.width(columnWidths[colIndex]),
                            color = SelfUIThemeColors.colorMuted,
                            fontSize = SelfUITokens.fontSmall,
                            fontWeight = FontWeight(SelfUITokens.weightLabel),
                        )
                    }
                }
                rows.forEach { row ->
                    HorizontalDivider(color = SelfUIThemeColors.colorLine)
                    Row(modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)) {
                        columns.forEachIndexed { colIndex, column ->
                            Text(
                                text = row.values[column.key].orEmpty(),
                                modifier = Modifier.width(columnWidths[colIndex]),
                                color = SelfUIThemeColors.colorInk,
                                fontSize = SelfUITokens.fontUi,
                            )
                        }
                    }
                }
            }
        }
    }
}

/** A native data table sharing [SelfUITable] semantics. */
@Composable
public fun SelfUIDataTable(
    columns: List<SelfUITableColumn>,
    rows: List<SelfUITableRow>,
    modifier: Modifier = Modifier,
    emptyText: String = "暂无数据",
): Unit {
    if (rows.isEmpty()) SelfUIEmptyState(title = emptyText, modifier = modifier)
    else SelfUITable(columns, rows, modifier)
}

/** An infinitely loading native list. */
@Composable
public fun <T> SelfUIInfiniteList(
    items: List<T>,
    modifier: Modifier = Modifier,
    onLoadMore: (() -> Unit)? = null,
    itemContent: @Composable (T) -> Unit,
): Unit {
    LazyColumn(modifier = modifier.fillMaxWidth()) {
        itemsIndexed(items) { index, item ->
            if (index == items.lastIndex) {
                LaunchedEffect(items.size) { onLoadMore?.invoke() }
            }
            itemContent(item)
        }
    }
}

/** A native overlay dialog matching Web 16px modal proportions. */
@Composable
public fun SelfUIDialog(
    open: Boolean,
    onDismiss: () -> Unit,
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    footer: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    if (!open) return
    val shape = RoundedCornerShape(SelfUITokens.radiusDialog)
    SelfUIOverlayWindow(onDismiss) {
        Box(
            modifier = modifier
                .widthIn(min = 280.dp, max = 520.dp)
                .shadow(12.dp, shape, clip = false)
                .clip(shape)
                .background(SelfUIThemeColors.colorSurface)
                .border(1.dp, SelfUIThemeColors.colorLine, shape),
        ) {
            CompositionLocalProvider(LocalContentColor provides SelfUIThemeColors.colorInk) {
            Column {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Text(
                        title,
                        color = SelfUIThemeColors.colorInk,
                        fontSize = SelfUITokens.fontLarge,
                        fontWeight = FontWeight(SelfUITokens.weightHeading),
                    )
                    if (description != null) {
                        Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                }
                HorizontalDivider(color = SelfUIThemeColors.colorLine)
                Column(
                    modifier = Modifier.fillMaxWidth().padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    content()
                }
                if (footer != null) {
                    HorizontalDivider(color = SelfUIThemeColors.colorLine)
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm, Alignment.End),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        footer()
                    }
                }
            }
            }
        }
    }
}

/** A native confirmation dialog matching Web 16px modal & neutral surface tokens. */
@Composable
public fun SelfUIConfirmDialog(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    title: String,
    description: String,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    confirmLabel: String = "确认",
    cancelLabel: String = "取消",
    danger: Boolean = false,
    busy: Boolean = false,
): Unit {
    if (!open) return
    val dismiss = { if (!busy) onOpenChange(false) }
    val confirm: @Composable () -> Unit = {
        SelfUIButton(
            text = if (busy) "处理中…" else confirmLabel,
            onClick = { onConfirm(); onOpenChange(false) },
            variant = if (danger) SelfUIButtonVariant.DANGER else SelfUIButtonVariant.PRIMARY,
            enabled = !busy,
        )
    }
    val cancel: @Composable () -> Unit = {
        SelfUIButton(text = cancelLabel, onClick = dismiss, variant = SelfUIButtonVariant.SECONDARY, enabled = !busy)
    }
    SelfUIDialog(
        open = true,
        onDismiss = dismiss,
        title = title,
        modifier = modifier.widthIn(min = 280.dp, max = 420.dp),
        footer = {
            cancel()
            confirm()
        },
    ) {
        Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
    }
}

/** A native action menu rendered as a dropdown or confined preview menu. */
@OptIn(SelfUIPreviewOnly::class)
@Composable
public fun SelfUIActionMenu(
    label: String,
    items: List<SelfUIActionItem>,
    modifier: Modifier = Modifier,
    triggerText: String = "•••",
    initialOpen: Boolean = false,
): Unit {
    var open by remember(initialOpen) { mutableStateOf(initialOpen) }
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        SelfUIButton(
            text = triggerText,
            onClick = { open = !open },
            modifier = Modifier.semantics { contentDescription = label },
            variant = SelfUIButtonVariant.SECONDARY,
            size = SelfUIControlSize.SMALL,
        )
        if (LocalSelfUIPreviewOverlay.current == null) {
            DropdownMenu(
                expanded = open,
                onDismissRequest = { open = false },
                containerColor = SelfUIThemeColors.colorSurface,
                shape = RoundedCornerShape(SelfUITokens.radiusPanel),
                border = BorderStroke(1.dp, SelfUIThemeColors.colorLine),
            ) {
                items.forEach { item ->
                    when (item.kind) {
                        SelfUIActionKind.SEPARATOR -> HorizontalDivider(color = SelfUIThemeColors.colorLine)
                        SelfUIActionKind.LABEL -> DropdownMenuItem(text = { Text(item.label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }, onClick = {}, enabled = false)
                        SelfUIActionKind.CHECKBOX -> DropdownMenuItem(
                            text = { Text("${if (item.checked) "✓" else "　"} ${item.label}${item.description?.let { " — $it" } ?: ""}") },
                            onClick = { item.onCheckedChange?.invoke(!item.checked) },
                            enabled = !item.disabled,
                        )
                        SelfUIActionKind.ITEM -> DropdownMenuItem(
                            text = { Text(item.label, color = if (item.danger) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorInk) },
                            onClick = { item.onSelect?.invoke(); open = false },
                            enabled = !item.disabled,
                            trailingIcon = item.trailing?.let { { Text(it) } },
                        )
                    }
                }
            }
        } else if (open) {
            SelfUISurface(modifier = Modifier.widthIn(min = 210.dp, max = 280.dp), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.SMALL) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    items.forEach { item ->
                        when (item.kind) {
                            SelfUIActionKind.SEPARATOR -> HorizontalDivider(color = SelfUIThemeColors.colorLine)
                            SelfUIActionKind.LABEL -> Text(
                                item.label,
                                color = SelfUIThemeColors.colorMuted,
                                fontSize = SelfUITokens.fontSmall,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                            SelfUIActionKind.CHECKBOX -> Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(SelfUITokens.radiusSmall))
                                    .clickable(enabled = !item.disabled) { item.onCheckedChange?.invoke(!item.checked) }
                                    .padding(horizontal = 8.dp, vertical = 7.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(if (item.checked) "✓" else "○", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontSmall)
                                Text(item.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                            }
                            SelfUIActionKind.ITEM -> Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(SelfUITokens.radiusSmall))
                                    .clickable(enabled = !item.disabled) { item.onSelect?.invoke(); open = false }
                                    .padding(horizontal = 8.dp, vertical = 7.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    item.label,
                                    color = when {
                                        item.disabled -> SelfUIThemeColors.colorMuted.copy(alpha = 0.5f)
                                        item.danger -> SelfUIThemeColors.colorDanger
                                        else -> SelfUIThemeColors.colorInk
                                    },
                                    fontSize = SelfUITokens.fontUi,
                                )
                                item.trailing?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
                            }
                        }
                    }
                }
            }
        }
    }
}

/** A native tooltip with inverted accent styling and confined preview support. */
@OptIn(ExperimentalFoundationApi::class, SelfUIPreviewOnly::class)
@Composable
public fun SelfUITooltip(
    content: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    initialOpen: Boolean = false,
    tooltip: @Composable () -> Unit,
): Unit {
    var open by remember(initialOpen) { mutableStateOf(initialOpen) }
    val bubble: @Composable () -> Unit = {
        val tipShape = RoundedCornerShape(SelfUITokens.radiusSmall)
        Box(
            modifier = Modifier
                .shadow(4.dp, tipShape, clip = false)
                .clip(tipShape)
                .background(SelfUIThemeColors.colorAccent)
                .padding(horizontal = 10.dp, vertical = 6.dp),
        ) {
            CompositionLocalProvider(LocalContentColor provides SelfUIThemeColors.colorOnAccent) {
                tooltip()
            }
        }
    }
    Column(
        modifier = modifier.combinedClickable(onClick = { open = !open }, onLongClick = { open = !open }),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        content()
        if (open) {
            if (LocalSelfUIPreviewOverlay.current != null) {
                bubble()
            } else {
                Popup(onDismissRequest = { open = false }, properties = PopupProperties(focusable = true)) {
                    bubble()
                }
            }
        }
    }
}

/** A native anchored popover with confined preview support. */
@OptIn(SelfUIPreviewOnly::class)
@Composable
public fun SelfUIPopover(
    open: Boolean,
    onDismissRequest: () -> Unit,
    content: @Composable () -> Unit,
): Unit {
    if (!open) return
    if (LocalSelfUIPreviewOverlay.current != null) {
        SelfUISurface(tone = SelfUISurfaceTone.RAISED) { content() }
    } else {
        Popup(onDismissRequest = onDismissRequest, properties = PopupProperties(focusable = true)) {
            SelfUISurface(tone = SelfUISurfaceTone.RAISED) { content() }
        }
    }
}

/** A full-screen native image viewer. */
@Composable
public fun SelfUIImageViewer(
    open: Boolean,
    onOpenChange: (Boolean) -> Unit,
    title: String,
    modifier: Modifier = Modifier,
    images: List<Painter> = emptyList(),
): Unit {
    if (!open) return
    SelfUIOverlayWindow({ onOpenChange(false) }) {
        Column(
            modifier = modifier.fillMaxSize().background(Color(0xFF111418)).padding(SelfUITokens.spaceLg),
            verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(title, color = Color.White, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightStrong))
                SelfUIButton(
                    text = "关闭",
                    onClick = { onOpenChange(false) },
                    variant = SelfUIButtonVariant.SECONDARY,
                    size = SelfUIControlSize.SMALL,
                )
            }
            images.forEach { painter ->
                androidx.compose.foundation.Image(
                    painter = painter,
                    contentDescription = title,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
    }
}
