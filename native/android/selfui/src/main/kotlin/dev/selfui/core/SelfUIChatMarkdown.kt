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
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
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
            is FencedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), language = block.info?.substringBefore(' ')?.take(30), lightSnippet = lightCodeSnippet, onCopy = copy)
            is IndentedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), lightSnippet = lightCodeSnippet, onCopy = copy)
            is ThematicBreak -> HorizontalDivider(color = lineColor)
            is BlockQuote -> Row(Modifier.padding(vertical = 2.dp)) {
                Box(Modifier.width(3.dp).heightIn(min = 20.dp).background(lineColor))
                Spacer(Modifier.width(SelfUITokens.spaceSm))
                Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceXs)) { MarkdownBlocks(block, lightCodeSnippet, link, copy) }
            }
            is ListItem -> Row {
                val task = block.firstChild as? TaskListItemMarker
                Text(when { task != null -> if (task.isChecked) "☑  " else "☐  "; parent is OrderedList -> "${(parent.markerStartNumber ?: 1) + index}.  "; else -> "•  " }, color = inkColor)
                Column { MarkdownBlocks(block, lightCodeSnippet, link, copy) }
            }
            is TableBlock -> {
                val shape = RoundedCornerShape(SelfUITokens.radiusControl)
                Column(
                    Modifier
                        .horizontalScroll(rememberScrollState())
                        .clip(shape)
                        .border(1.dp, lineColor, shape),
                ) {
                    val sections = block.children()
                    sections.forEach { section ->
                        val rows = section.children()
                        rows.forEachIndexed { rowIdx, row ->
                            val cells = row.children()
                            Row(
                                Modifier
                                    .background(if (section is TableHead) softBg else Color.Transparent),
                            ) {
                                cells.forEachIndexed { cellIdx, cell ->
                                    Text(
                                        text = buildAnnotatedString { inline(cell, link, linkColor, softBg) },
                                        modifier = Modifier
                                            .width(148.dp)
                                            .then(
                                                if (cellIdx < cells.lastIndex) Modifier.padding(0.dp) else Modifier,
                                            )
                                            .padding(horizontal = 10.dp, vertical = 7.dp),
                                        color = inkColor,
                                        fontSize = SelfUITokens.fontSmall,
                                        fontWeight = if (section is TableHead) FontWeight.SemiBold else FontWeight.Normal,
                                    )
                                    if (cellIdx < cells.lastIndex) {
                                        Box(Modifier.width(1.dp).height(32.dp).background(lineColor))
                                    }
                                }
                            }
                            if (section is TableHead || rowIdx < rows.lastIndex) {
                                HorizontalDivider(color = lineColor)
                            }
                        }
                    }
                }
            }
            is ListBlock -> MarkdownBlocks(block, lightCodeSnippet, link, copy)
        }
    }
}
