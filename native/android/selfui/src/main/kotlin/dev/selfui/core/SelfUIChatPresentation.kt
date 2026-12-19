package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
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
            SelfUIIcon(kind = SelfUIIconKind.RotateCw, contentDescription = null, size = SelfUITokens.sizeIcon, tint = SelfUIThemeColors.colorInk)
        }
    } else {
        SelfUIButton(
            text = label,
            onClick = onRetry,
            modifier = modifier,
            variant = SelfUIButtonVariant.SECONDARY,
            size = SelfUIControlSize.SMALL,
            leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.RotateCw, size = 14.dp, tint = SelfUIThemeColors.colorInk) },
        )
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
        SelfUIIcon(kind = SelfUIIconKind.PanelLeft, contentDescription = null, size = SelfUITokens.sizeIcon, tint = SelfUIThemeColors.colorInk)
    }
}

@Composable
public fun SelfUIChatActivityIcon(modifier: Modifier = Modifier, kind: SelfUIChatToolKind = SelfUIChatToolKind.TOOL, active: Boolean = false): Unit {
    val iconKind = when (kind) {
        SelfUIChatToolKind.COMMAND -> SelfUIIconKind.SquareTerminal
        SelfUIChatToolKind.FILE -> SelfUIIconKind.FileText
        SelfUIChatToolKind.SEARCH -> SelfUIIconKind.Search
        SelfUIChatToolKind.EDIT -> SelfUIIconKind.Pencil
        SelfUIChatToolKind.TOOL -> SelfUIIconKind.Wrench
        SelfUIChatToolKind.IMAGE -> SelfUIIconKind.Image
        SelfUIChatToolKind.NETWORK -> SelfUIIconKind.Globe
        SelfUIChatToolKind.APPROVAL -> SelfUIIconKind.ShieldCheck
    }
    SelfUIIcon(
        kind = iconKind,
        contentDescription = null,
        modifier = modifier,
        size = SelfUITokens.sizeIcon,
        tint = if (active) SelfUIThemeColors.colorAccentInk else SelfUIThemeColors.colorMuted,
    )
}

@Composable
public fun SelfUIChatVoiceStartIcon(modifier: Modifier = Modifier): Unit =
    SelfUIIcon(kind = SelfUIIconKind.AudioLines, contentDescription = null, modifier = modifier, size = SelfUITokens.sizeIcon, tint = SelfUIThemeColors.colorInk)
