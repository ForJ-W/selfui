package dev.selfui.core

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AlertDialogDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Tab
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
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

/** Native tabs with Material 3 keyboard and semantics behavior. */
@Composable
public fun SelfUITabs(
    value: String,
    onValueChange: (String) -> Unit,
    tabs: List<SelfUITabItem>,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    val selected = tabs.indexOfFirst { it.value == value }.coerceAtLeast(0)
    Column(modifier = modifier.fillMaxWidth()) {
        PrimaryTabRow(selectedTabIndex = selected, containerColor = Color.Transparent, contentColor = SelfUIThemeColors.colorAccentInk) {
            tabs.forEach { tab ->
                Tab(
                    selected = tab.value == value,
                    onClick = { onValueChange(tab.value) },
                    enabled = !tab.disabled,
                    text = { Text(tab.label, fontSize = SelfUITokens.fontUi) },
                )
            }
        }
        Box(modifier = Modifier.padding(top = SelfUITokens.spaceMd)) { content() }
    }
}

/** A native segmented control implemented as mutually exclusive filter chips. */
@Composable
public fun SelfUISegmentedControl(
    value: String,
    onValueChange: (String) -> Unit,
    options: List<SelfUITabItem>,
    modifier: Modifier = Modifier,
    label: String? = null,
    enabled: Boolean = true,
): Unit {
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        if (label != null) Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
        Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
            options.forEach { option ->
                FilterChip(
                    selected = option.value == value,
                    onClick = { onValueChange(option.value) },
                    enabled = enabled && !option.disabled,
                    label = { Text(option.label, fontSize = SelfUITokens.fontUi) },
                )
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
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
        items.forEachIndexed { index, item ->
            if (index > 0) Text("›", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
            if (item.onSelect != null && index < items.lastIndex) {
                TextButton(onClick = item.onSelect) { Text(item.label, fontSize = SelfUITokens.fontSmall) }
            } else {
                Text(item.label, color = if (index == items.lastIndex) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
    }
}

/** A native pagination control. */
@Composable
public fun SelfUIPagination(
    page: Int,
    pageCount: Int,
    onPageChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
): Unit {
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
        OutlinedButton(onClick = { onPageChange((page - 1).coerceAtLeast(1)) }, enabled = page > 1) { Text("上一页") }
        Text("$page / ${pageCount.coerceAtLeast(1)}", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
        OutlinedButton(onClick = { onPageChange((page + 1).coerceAtMost(pageCount.coerceAtLeast(1))) }, enabled = page < pageCount) { Text("下一页") }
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
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs),
                ) {
                    items.forEach { item ->
                        FilterChip(
                            selected = item.id == current?.id,
                            onClick = { onActiveIdChange(item.id) },
                            enabled = !item.disabled,
                            label = { Text(item.label, fontSize = SelfUITokens.fontSmall) },
                        )
                    }
                }
                if (showArrows && items.size > 1) {
                    Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) {
                        OutlinedButton(
                            onClick = {
                                val next = items[(activeIndex - 1 + items.size) % items.size]
                                if (!next.disabled) onActiveIdChange(next.id)
                            },
                        ) { Text("‹") }
                        OutlinedButton(
                            onClick = {
                                val next = items[(activeIndex + 1) % items.size]
                                if (!next.disabled) onActiveIdChange(next.id)
                            },
                        ) { Text("›") }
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
    content: @Composable (SelfUICollapseItem) -> Unit,
): Unit {
    var selected by remember(items) { mutableStateOf(setOf<String>()) }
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
    Column(modifier = modifier.fillMaxWidth()) {
        TextButton(onClick = { expanded = !expanded }, modifier = Modifier.fillMaxWidth()) {
            Text("${if (expanded) "▾" else "▸"} $title", modifier = Modifier.weight(1f), fontSize = SelfUITokens.fontSmall)
        }
        if (expanded) content()
    }
}

/** A simple native table with horizontal scrolling. */
@Composable
public fun SelfUITable(
    columns: List<SelfUITableColumn>,
    rows: List<SelfUITableRow>,
    modifier: Modifier = Modifier,
    caption: String? = null,
): Unit {
    Column(modifier = modifier.fillMaxWidth()) {
        caption?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
        // Scroll the grid as a unit: headers and body must stay in the same column.
        Column(Modifier.horizontalScroll(rememberScrollState())) {
            Row(
                modifier = Modifier.fillMaxWidth().background(SelfUIThemeColors.colorSurfaceSoft).padding(SelfUITokens.spaceSm),
            ) {
                columns.forEach { column ->
                    Text(column.label, modifier = Modifier.width(column.width ?: 112.dp), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
            }
            rows.forEach { row ->
                Row(modifier = Modifier.fillMaxWidth().padding(SelfUITokens.spaceSm)) {
                    columns.forEach { column ->
                        Text(row.values[column.key].orEmpty(), modifier = Modifier.width(column.width ?: 112.dp), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    }
                }
                HorizontalDivider(color = SelfUIThemeColors.colorLine)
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

/** A native overlay dialog. */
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
    SelfUIOverlayWindow(onDismiss) {
        SelfUISurface(modifier = modifier.widthIn(min = 280.dp, max = 560.dp), tone = dev.selfui.core.generated.SelfUISurfaceTone.RAISED) {
            Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontHeading, fontWeight = androidx.compose.ui.text.font.FontWeight(SelfUITokens.weightHeading))
                if (description != null) Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                content()
                if (footer != null) Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) { footer() }
            }
        }
    }
}

/** A native confirmation dialog. */
@OptIn(SelfUIPreviewOnly::class)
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
        TextButton(onClick = { onConfirm(); onOpenChange(false) }, enabled = !busy) {
            Text(if (busy) "处理中…" else confirmLabel, color = if (danger) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorAccentInk)
        }
    }
    val cancel: @Composable () -> Unit = { TextButton(onClick = dismiss, enabled = !busy) { Text(cancelLabel) } }
    if (LocalSelfUIPreviewOverlay.current != null) {
        SelfUIOverlayWindow(dismiss) {
            Surface(modifier.widthIn(min = 280.dp, max = 440.dp), shape = AlertDialogDefaults.shape,
                color = AlertDialogDefaults.containerColor, tonalElevation = AlertDialogDefaults.TonalElevation) {
                Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
                    Text(title, style = MaterialTheme.typography.headlineSmall, color = AlertDialogDefaults.titleContentColor)
                    Text(description, style = MaterialTheme.typography.bodyMedium, color = AlertDialogDefaults.textContentColor)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) { cancel(); confirm() }
                }
            }
        }
        return
    }
    AlertDialog(onDismissRequest = dismiss, title = { Text(title) }, text = { Text(description) },
        confirmButton = confirm, dismissButton = cancel, modifier = modifier)
}

/** A native action menu rendered as a Material 3 dropdown. */
@Composable
public fun SelfUIActionMenu(
    label: String,
    items: List<SelfUIActionItem>,
    modifier: Modifier = Modifier,
    triggerText: String = "•••",
): Unit {
    var open by remember { mutableStateOf(false) }
    Box(modifier = modifier) {
        OutlinedButton(onClick = { open = true }, modifier = Modifier.semantics { contentDescription = label }) { Text(triggerText) }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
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
    }
}

/** A native tooltip-like popup with long-press and click activation on touch. */
@OptIn(ExperimentalFoundationApi::class)
@Composable
public fun SelfUITooltip(
    content: @Composable () -> Unit,
    modifier: Modifier = Modifier,
    tooltip: @Composable () -> Unit,
): Unit {
    var open by remember { mutableStateOf(false) }
    Box(modifier = modifier.combinedClickable(onClick = { open = !open }, onLongClick = { open = !open })) {
        content()
        if (open) {
            Popup(onDismissRequest = { open = false }, properties = PopupProperties(focusable = true)) {
                SelfUISurface(tone = dev.selfui.core.generated.SelfUISurfaceTone.RAISED, padding = dev.selfui.core.generated.SelfUISurfacePadding.SMALL) { tooltip() }
            }
        }
    }
}

/** A native anchored popover. */
@Composable
public fun SelfUIPopover(
    open: Boolean,
    onDismissRequest: () -> Unit,
    content: @Composable () -> Unit,
): Unit {
    if (!open) return
    Popup(onDismissRequest = onDismissRequest, properties = PopupProperties(focusable = true)) {
        SelfUISurface(tone = dev.selfui.core.generated.SelfUISurfaceTone.RAISED) { content() }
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
                Text(title, color = Color.White, fontSize = SelfUITokens.fontLarge)
                TextButton(onClick = { onOpenChange(false) }) { Text("关闭", color = Color.White) }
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
