package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.Placeable
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUITokens
import org.commonmark.ext.autolink.AutolinkExtension
import org.commonmark.ext.gfm.strikethrough.*
import org.commonmark.ext.gfm.tables.TableBlock
import org.commonmark.ext.gfm.tables.TableHead
import org.commonmark.ext.gfm.tables.TablesExtension
import org.commonmark.ext.task.list.items.*
import org.commonmark.node.*
import org.commonmark.node.Text as Literal
import org.commonmark.parser.Parser
import java.net.URI

internal val selfUIMarkdownParser: Parser = Parser.builder().extensions(listOf(
    TablesExtension.create(), StrikethroughExtension.create(), TaskListItemsExtension.create(), AutolinkExtension.create(),
)).build()

internal fun markdownLink(raw: String): String? {
    if (raw.isEmpty() || raw.any { it <= ' ' || it == '\u007f' || it == '\\' }) return null
    val uri = try { URI(raw) } catch (_: java.net.URISyntaxException) { return null }
    return when (uri.scheme?.lowercase()) {
        "http", "https" -> raw.takeIf { !uri.host.isNullOrEmpty() && uri.rawAuthority?.contains('@') == false }
        "mailto" -> raw.takeIf { uri.isOpaque && !uri.rawSchemeSpecificPart.startsWith("/") && uri.rawSchemeSpecificPart.substringBefore('?').isNotBlank() }
        else -> null
    }
}

private fun Node.children() = generateSequence(firstChild) { it.next }.toList()
private fun AnnotatedString.Builder.inline(node: Node, link: ((String) -> Unit)?, linkColor: Color, codeBg: Color) {
    fun children() { node.children().forEach { inline(it, link, linkColor, codeBg) } }
    when (node) {
        is Literal -> append(node.literal)
        is SoftLineBreak -> append(" ")
        is HardLineBreak -> append("\n")
        is Code -> withStyle(SpanStyle(fontFamily = FontFamily.Monospace, color = linkColor, background = codeBg)) { append(" ${node.literal} ") }
        is StrongEmphasis -> withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { children() }
        is Emphasis -> withStyle(SpanStyle(fontStyle = FontStyle.Italic)) { children() }
        is Strikethrough -> withStyle(SpanStyle(textDecoration = TextDecoration.LineThrough)) { children() }
        is Image -> { append("[图片"); if (node.firstChild != null) { append("："); node.children().forEach { inline(it, null, linkColor, codeBg) } }; append("]") }
        is Link -> {
            val url = markdownLink(node.destination)
            if (url != null && link != null) withLink(LinkAnnotation.Clickable(url,
                styles = TextLinkStyles(SpanStyle(color = linkColor, textDecoration = TextDecoration.Underline)),
                linkInteractionListener = { link(url) })) { children() } else children()
        }
        is HtmlInline, is HtmlBlock, is TaskListItemMarker -> Unit
        else -> children()
    }
}

/** Parses cumulative text as CommonMark + GFM; no HTML renderer, image loader or implicit navigation. */
@Composable
public fun SelfUIChatMarkdown(text: String, modifier: Modifier = Modifier, lightCodeSnippet: Boolean = false, onLink: ((String) -> Unit)? = null, onCopy: ((String) -> Unit)? = null): Unit {
    val document = remember(text) { selfUIMarkdownParser.parse(text) }
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        MarkdownBlocks(document, lightCodeSnippet, onLink, onCopy)
    }
}

@Composable
private fun MarkdownBlocks(parent: Node, lightCodeSnippet: Boolean, link: ((String) -> Unit)?, copy: ((String) -> Unit)?) {
    val linkColor = SelfUIThemeColors.colorAccentInk
    val inkColor = SelfUIThemeColors.colorInk
    val mutedColor = SelfUIThemeColors.colorMuted
    val lineColor = SelfUIThemeColors.colorLine
    val softBg = SelfUIThemeColors.colorSurfaceSoft
    parent.children().forEachIndexed { index, block ->
        when (block) {
            is org.commonmark.node.Paragraph, is Heading -> {
                val title = block as? Heading
                val headingSize = when (title?.level) {
                    1 -> 18.sp
                    2 -> 16.sp
                    3 -> 15.sp
                    else -> 14.sp
                }
                Text(
                    text = buildAnnotatedString { inline(block, link, linkColor, softBg) },
                    modifier = if (title == null) Modifier else Modifier.semantics { heading() },
                    fontSize = if (title != null) headingSize else SelfUITokens.fontBody,
                    fontWeight = if (title != null) FontWeight.SemiBold else FontWeight.Normal,
                    lineHeight = if (title != null) 24.sp else 22.sp,
                    color = inkColor,
                )
            }
            is FencedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), language = block.info?.substringBefore(' ')?.take(30), lightSnippet = lightCodeSnippet, snippet = true, onCopy = copy)
            is IndentedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), lightSnippet = lightCodeSnippet, snippet = true, onCopy = copy)
            is ThematicBreak -> HorizontalDivider(color = lineColor)
            is BlockQuote -> Row(Modifier.padding(vertical = 2.dp)) {
                Box(Modifier.width(3.dp).heightIn(min = 20.dp).background(lineColor))
                Spacer(Modifier.width(SelfUITokens.spaceSm))
                Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) { MarkdownBlocks(block, lightCodeSnippet, link, copy) }
            }
            is ListItem -> Row {
                val task = (block.firstChild as? TaskListItemMarker)
                    ?: (block.firstChild as? org.commonmark.node.Paragraph)?.firstChild as? TaskListItemMarker
                if (task != null) {
                    val boxShape = RoundedCornerShape(3.dp)
                    val lineStrong = SelfUIThemeColors.colorLineStrong
                    val surfaceColor = SelfUIThemeColors.colorSurface
                    Box(
                        modifier = Modifier
                            .padding(start = 12.dp, top = 4.dp, end = 6.dp)
                            .size(13.dp)
                            .clip(boxShape)
                            .background(if (task.isChecked) mutedColor else surfaceColor)
                            .border(1.dp, lineStrong, boxShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (task.isChecked) {
                            SelfUIIcon(kind = SelfUIIconKind.Check, size = 9.dp, tint = surfaceColor)
                        }
                    }
                } else {
                    Text(
                        if (parent is OrderedList) "${(parent.markerStartNumber ?: 1) + index}.  " else "•  ",
                        modifier = Modifier.padding(start = 8.dp),
                        color = inkColor,
                    )
                }
                Column { MarkdownBlocks(block, lightCodeSnippet, link, copy) }
            }
            is TableBlock -> {
                val allRows = buildList {
                    block.children().forEach { section ->
                        val isHead = section is TableHead
                        section.children().forEach { row -> add(isHead to row.children()) }
                    }
                }
                val colCount = allRows.maxOfOrNull { it.second.size } ?: 0
                if (colCount > 0) {
                    val lineStrongColor = SelfUIThemeColors.colorLineStrong
                    Box(Modifier.horizontalScroll(rememberScrollState())) {
                        Layout(
                            content = {
                                allRows.forEachIndexed { rowIdx, (isHead, cells) ->
                                    for (c in 0 until colCount) {
                                        val cell = cells.getOrNull(c)
                                        Text(
                                            text = if (cell != null) buildAnnotatedString { inline(cell, link, linkColor, softBg) } else AnnotatedString(""),
                                            modifier = Modifier.padding(top = 6.dp, bottom = 6.dp, end = 24.dp),
                                            color = inkColor,
                                            fontSize = SelfUITokens.fontSmall,
                                            fontWeight = if (isHead) FontWeight.SemiBold else FontWeight.Normal,
                                        )
                                    }
                                    if (isHead || rowIdx < allRows.lastIndex) {
                                        Box(Modifier.height(1.dp).background(if (isHead) lineStrongColor else lineColor))
                                    }
                                }
                            },
                        ) { measurables, constraints ->
                            val cellConstraints = constraints.copy(minWidth = 0, minHeight = 0)
                            val rowPlaceables = mutableListOf<List<Placeable>>()
                            val dividerMeasurables = mutableListOf<Pair<Int, Measurable>>()
                            val colWidths = IntArray(colCount)
                            var idx = 0
                            allRows.forEachIndexed { rowIdx, (isHead, _) ->
                                val rowCells = List(colCount) { c ->
                                    val p = measurables[idx++].measure(cellConstraints)
                                    if (p.width > colWidths[c]) colWidths[c] = p.width
                                    p
                                }
                                rowPlaceables.add(rowCells)
                                if (isHead || rowIdx < allRows.lastIndex) {
                                    dividerMeasurables.add(rowIdx to measurables[idx++])
                                }
                            }
                            val totalWidth = colWidths.sum()
                            val dividerPlaceables = dividerMeasurables.associate { (rowIdx, m) ->
                                rowIdx to m.measure(Constraints.fixedWidth(totalWidth))
                            }
                            val rowHeights = rowPlaceables.map { row -> row.maxOfOrNull { it.height } ?: 0 }
                            val totalHeight = rowHeights.sum() + dividerPlaceables.values.sumOf { it.height }
                            layout(totalWidth, totalHeight) {
                                var y = 0
                                rowPlaceables.forEachIndexed { rowIdx, rowCells ->
                                    var x = 0
                                    rowCells.forEachIndexed { c, p ->
                                        p.placeRelative(x, y)
                                        x += colWidths[c]
                                    }
                                    y += rowHeights[rowIdx]
                                    dividerPlaceables[rowIdx]?.let { d ->
                                        d.placeRelative(0, y)
                                        y += d.height
                                    }
                                }
                            }
                        }
                    }
                }
            }
            is ListBlock -> MarkdownBlocks(block, lightCodeSnippet, link, copy)
        }
    }
}
