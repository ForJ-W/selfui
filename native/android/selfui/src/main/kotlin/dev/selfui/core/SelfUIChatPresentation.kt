package dev.selfui.core

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIChatToolKind
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

@Composable
public fun SelfUIChatTurn(label: String, modifier: Modifier = Modifier, content: @Composable () -> Unit): Unit =
    Column(modifier.semantics { isTraversalGroup = true; contentDescription = label }, verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm)) { content() }

@Composable
public fun SelfUIChatPageNotice(message: String, modifier: Modifier = Modifier, isError: Boolean = false): Unit =
    Text(message, modifier.semantics { liveRegion = if (isError) LiveRegionMode.Assertive else LiveRegionMode.Polite },
        color = if (isError) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted,
        fontSize = SelfUITokens.fontSmall)

@Composable
public fun SelfUIChatRetryButton(onRetry: () -> Unit, modifier: Modifier = Modifier, label: String = "重试", iconOnly: Boolean = false): Unit {
    if (iconOnly) {
        val shape = RoundedCornerShape(SelfUITokens.radiusControl)
        Box(
            modifier = modifier
                .size(SelfUITokens.sizeControlSmall)
                .clip(shape)
                .background(SelfUIThemeColors.colorSurface)
                .border(1.dp, SelfUIThemeColors.colorLineStrong, shape)
                .clickable(role = Role.Button, onClick = onRetry)
                .semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) {
            ChatGlyph("M6 9 A7 7 0 1 1 5 15 M6 4 V9 H11", color = SelfUIThemeColors.colorInk)
        }
    } else {
        SelfUIButton(text = label, onClick = onRetry, modifier = modifier, variant = SelfUIButtonVariant.SECONDARY, size = SelfUIControlSize.SMALL)
    }
}

@Composable
public fun SelfUIChatSidebarToggle(open: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    Box(
        modifier = modifier
            .size(SelfUITokens.sizeControlSmall)
            .clip(shape)
            .background(if (open) SelfUIThemeColors.colorAccentSoft else Color.Transparent)
            .clickable(role = Role.Button, onClick = onToggle)
            .semantics {
                contentDescription = if (open) "关闭会话导航" else "打开会话导航"
                stateDescription = if (open) "已展开" else "已收起"
            },
        contentAlignment = Alignment.Center,
    ) {
        ChatGlyph("M3 4 H21 V20 H3 Z M9 4 V20", color = SelfUIThemeColors.colorInk)
    }
}

@Composable
private fun ChatGlyph(description: String, modifier: Modifier = Modifier, color: Color = LocalContentColor.current) {
    val path = remember(description) { PathParser().parsePathString(description).toPath() }
    Canvas(modifier.size(SelfUITokens.sizeIcon)) {
        withTransform({ scale(size.width / 24, size.height / 24, Offset.Zero) }) {
            drawPath(path, color, style = Stroke(width = 1.8f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}

@Composable
public fun SelfUIChatActivityIcon(modifier: Modifier = Modifier, kind: SelfUIChatToolKind = SelfUIChatToolKind.TOOL, active: Boolean = false): Unit {
    val path = when (kind) {
        SelfUIChatToolKind.COMMAND -> "M3 4 H21 V20 H3 Z M6 9 L9 12 L6 15 M12 15 H16"
        SelfUIChatToolKind.FILE -> "M5 3 H14 L19 8 V21 H5 Z M14 3 V8 H19 M8 13 H16 M8 17 H14"
        SelfUIChatToolKind.SEARCH -> "M16 10 A6 6 0 1 1 4 10 A6 6 0 1 1 16 10 M15 15 L21 21"
        SelfUIChatToolKind.EDIT -> "M4 20 L5 15 L16 4 L20 8 L9 19 Z M14 6 L18 10"
        SelfUIChatToolKind.TOOL -> "M14 4 A6 6 0 0 0 8 11 L3 17 L7 21 L13 15 A6 6 0 0 0 20 8 L16 12 L12 8 Z"
        SelfUIChatToolKind.IMAGE -> "M3 4 H21 V20 H3 Z M4 17 L9 12 L13 16 L16 12 L21 17"
        SelfUIChatToolKind.NETWORK -> "M21 12 A9 9 0 1 1 3 12 A9 9 0 1 1 21 12 M3 12 H21 M12 3 Q5 12 12 21 Q19 12 12 3"
        SelfUIChatToolKind.APPROVAL -> "M12 2 L20 6 V12 Q20 17 12 22 Q4 17 4 12 V6 Z M8 12 L11 15 L16 9"
    }
    ChatGlyph(path, modifier, if (active) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorMuted)
}

@Composable
public fun SelfUIChatVoiceStartIcon(modifier: Modifier = Modifier): Unit = ChatGlyph("M4 9 V15 M9 3 V21 M14 6 V18 M19 10 V14", modifier)
