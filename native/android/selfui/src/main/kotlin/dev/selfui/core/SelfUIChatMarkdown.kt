package dev.selfui.core

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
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
private fun AnnotatedString.Builder.inline(node: Node, link: ((String) -> Unit)?, linkColor: Color) {
    fun children() { node.children().forEach { inline(it, link, linkColor) } }
    when (node) {
        is Literal -> append(node.literal)
        is SoftLineBreak -> append(" ")
        is HardLineBreak -> append("\n")
        is Code -> withStyle(SpanStyle(fontFamily = FontFamily.Monospace)) { append(node.literal) }
        is StrongEmphasis -> withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { children() }
        is Emphasis -> withStyle(SpanStyle(fontStyle = FontStyle.Italic)) { children() }
        is Strikethrough -> withStyle(SpanStyle(textDecoration = TextDecoration.LineThrough)) { children() }
        is Image -> { append("[图片"); if (node.firstChild != null) { append("："); node.children().forEach { inline(it, null, linkColor) } }; append("]") }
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
public fun SelfUIChatMarkdown(text: String, modifier: Modifier = Modifier, onLink: ((String) -> Unit)? = null, onCopy: ((String) -> Unit)? = null): Unit {
    val document = remember(text) { selfUIMarkdownParser.parse(text) }
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) {
        MarkdownBlocks(document, onLink, onCopy)
    }
}

@Composable
private fun MarkdownBlocks(parent: Node, link: ((String) -> Unit)?, copy: ((String) -> Unit)?) {
    val linkColor = SelfUIThemeColors.colorAccentInk
    val inkColor = SelfUIThemeColors.colorInk
    val mutedColor = SelfUIThemeColors.colorMuted
    parent.children().forEachIndexed { index, block ->
        when (block) {
            is org.commonmark.node.Paragraph, is Heading -> {
                val title = block as? Heading
                Text(buildAnnotatedString { inline(block, link, linkColor) }, modifier = if (title == null) Modifier else Modifier.semantics { heading() },
                    fontSize = title?.let { (26 - it.level * 2).sp } ?: SelfUITokens.fontBody,
                    fontWeight = if (title != null) FontWeight.Bold else FontWeight.Normal, color = inkColor)
            }
            is FencedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), language = block.info?.substringBefore(' ')?.take(30), onCopy = copy)
            is IndentedCodeBlock -> SelfUICodeBlock(block.literal.removeSuffix("\n"), onCopy = copy)
            is ThematicBreak -> HorizontalDivider(color = SelfUIThemeColors.colorLine)
            is BlockQuote -> Row { Text("│ ", color = mutedColor); Column { MarkdownBlocks(block, link, copy) } }
            is ListItem -> Row {
                val task = block.firstChild as? TaskListItemMarker
                Text(when { task != null -> if (task.isChecked) "☑  " else "☐  "; parent is OrderedList -> "${(parent.markerStartNumber ?: 1) + index}.  "; else -> "•  " }, color = inkColor)
                Column { MarkdownBlocks(block, link, copy) }
            }
            is TableBlock -> Column(Modifier.horizontalScroll(rememberScrollState())) {
                block.children().forEach { section -> section.children().forEach { row ->
                    Row { row.children().forEach { cell -> Text(buildAnnotatedString { inline(cell, link, linkColor) }, Modifier.width(144.dp).padding(4.dp),
                        color = inkColor, fontWeight = if (section is TableHead) FontWeight.Bold else FontWeight.Normal) } }
                    HorizontalDivider(color = SelfUIThemeColors.colorLine)
                } }
            }
            is ListBlock -> MarkdownBlocks(block, link, copy)
        }
    }
}
