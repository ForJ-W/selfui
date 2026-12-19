package dev.selfui.core

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.generated.SelfUIActivityStatus
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUISurfacePadding
import dev.selfui.core.generated.SelfUISurfaceTone
import dev.selfui.core.generated.SelfUITone
import dev.selfui.core.generated.SelfUITokens
import kotlinx.coroutines.launch

/** A data row displayed by [SelfUIKeyValue]. */
public data class SelfUIKeyValueItem(
    public val label: String,
    public val value: String,
    public val badgeTone: SelfUITone? = null,
    public val badgeDot: Boolean = false,
)

/** A label/value pair displayed by [SelfUIStatistic]. */
public data class SelfUIStatisticItem(
    public val label: String,
    public val value: String,
    public val detail: String? = null,
    public val unit: String? = null,
    public val trend: String? = null,
    public val trendTone: SelfUITone = SelfUITone.NEUTRAL,
)

/** One event in [SelfUITimeline]. */
public data class SelfUITimelineItem(
    public val title: String,
    public val description: String? = null,
    public val meta: String? = null,
    public val tone: SelfUITone = SelfUITone.NEUTRAL,
    public val actionLabel: String? = null,
    public val onAction: (() -> Unit)? = null,
)

/** One selectable row in [SelfUIResourceList]. */
public data class SelfUIResourceItem(
    public val id: String,
    public val title: String,
    public val description: String? = null,
    public val meta: String? = null,
    public val icon: Painter? = null,
    public val coverKind: String? = null,
    public val badgeTone: SelfUITone = SelfUITone.NEUTRAL,
    public val tagText: String? = null,
    public val tagTone: SelfUITone = SelfUITone.NEUTRAL,
    public val statusDot: Boolean = false,
    public val actionLabel: String? = null,
    public val showAvatar: Boolean = true,
)

/** One capability and its current status label. */
public data class SelfUICapabilityStatus(
    public val label: String,
    public val status: String,
    public val tone: SelfUITone = SelfUITone.NEUTRAL,
    public val detail: String? = null,
)

public fun SelfUITone.foreground(): Color = when (this) {
    SelfUITone.NEUTRAL -> SelfUITokens.colorInk
    SelfUITone.INFO -> SelfUITokens.colorAccentInk
    SelfUITone.SUCCESS -> SelfUITokens.colorSuccess
    SelfUITone.WARNING -> SelfUITokens.colorWarning
    SelfUITone.DANGER -> SelfUITokens.colorDanger
}

public fun SelfUITone.container(): Color = when (this) {
    SelfUITone.NEUTRAL -> SelfUITokens.colorSurfaceSoft
    SelfUITone.INFO -> SelfUITokens.colorAccentSoft
    SelfUITone.SUCCESS -> SelfUITokens.colorSuccessSoft
    SelfUITone.WARNING -> SelfUITokens.colorWarningSoft
    SelfUITone.DANGER -> SelfUITokens.colorDangerSoft
}

@Composable
@ReadOnlyComposable
internal fun SelfUITone.themedForeground(): Color = when (this) {
    SelfUITone.NEUTRAL -> SelfUIThemeColors.colorInk
    SelfUITone.INFO -> SelfUIThemeColors.colorAccentInk
    SelfUITone.SUCCESS -> SelfUIThemeColors.colorSuccess
    SelfUITone.WARNING -> SelfUIThemeColors.colorWarning
    SelfUITone.DANGER -> SelfUIThemeColors.colorDanger
}

@Composable
@ReadOnlyComposable
internal fun SelfUITone.themedContainer(): Color = when (this) {
    SelfUITone.NEUTRAL -> SelfUIThemeColors.colorSurfaceSoft
    SelfUITone.INFO -> SelfUIThemeColors.colorAccentSoft
    SelfUITone.SUCCESS -> SelfUIThemeColors.colorSuccessSoft
    SelfUITone.WARNING -> SelfUIThemeColors.colorWarningSoft
    SelfUITone.DANGER -> SelfUIThemeColors.colorDangerSoft
}

private fun SelfUIActivityStatus.tone(): SelfUITone = when (this) {
    SelfUIActivityStatus.PENDING -> SelfUITone.NEUTRAL
    SelfUIActivityStatus.RUNNING -> SelfUITone.INFO
    SelfUIActivityStatus.COMPLETE -> SelfUITone.SUCCESS
    SelfUIActivityStatus.FAILED -> SelfUITone.DANGER
    SelfUIActivityStatus.BLOCKED -> SelfUITone.WARNING
}

private fun SelfUISurfacePadding.padding(): Dp = when (this) {
    SelfUISurfacePadding.NONE -> 0.dp
    SelfUISurfacePadding.SMALL -> SelfUITokens.spaceSm
    SelfUISurfacePadding.DEFAULT -> SelfUITokens.spaceMd
    SelfUISurfacePadding.LARGE -> 18.dp
}

@Composable
@ReadOnlyComposable
private fun SelfUISurfaceTone.background(): Color = when (this) {
    SelfUISurfaceTone.NEUTRAL -> SelfUIThemeColors.colorSurface
    SelfUISurfaceTone.RAISED -> SelfUIThemeColors.colorSurface
    SelfUISurfaceTone.MUTED -> SelfUIThemeColors.colorSurfaceSoft
}

/** Native rounded-square avatar matching SelfUI Web dimensions and tokens. */
@Composable
public fun SelfUIAvatar(
    name: String,
    modifier: Modifier = Modifier,
    image: Painter? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    useBrandMark: Boolean = false,
): Unit {
    val dimension = when (size) {
        SelfUIControlSize.SMALL -> 24.dp
        SelfUIControlSize.DEFAULT -> 30.dp
        SelfUIControlSize.LARGE -> 42.dp
    }
    val fontSize = when (size) {
        SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
        SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
        SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
    }
    Box(
        modifier = modifier
            .size(dimension)
            .clip(CircleShape)
            .background(SelfUIThemeColors.colorSurfaceSoft),
        contentAlignment = Alignment.Center,
    ) {
        if (useBrandMark) {
            SelfUIBrandMark(size = dimension)
        } else if (image == null) {
            Text(
                text = name.trim().take(1).uppercase(),
                color = SelfUIThemeColors.colorMuted,
                fontSize = fontSize,
                fontWeight = FontWeight(SelfUITokens.weightStrong),
            )
        } else {
            Image(
                painter = image,
                contentDescription = "${name}的头像",
                modifier = Modifier.size(dimension),
            )
        }
    }
}

/** A compact semantic status label. */
@Composable
public fun SelfUIBadge(
    text: String,
    modifier: Modifier = Modifier,
    tone: SelfUITone = SelfUITone.NEUTRAL,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    dot: Boolean = false,
): Unit {
    val fontSize = when (size) {
        SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
        SelfUIControlSize.DEFAULT -> SelfUITokens.fontSmall
        SelfUIControlSize.LARGE -> SelfUITokens.fontUi
    }
    val fg = if (tone == SelfUITone.NEUTRAL) SelfUIThemeColors.colorMuted else tone.themedForeground()
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(6.dp))
            .background(tone.themedContainer())
            .padding(horizontal = 8.dp, vertical = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        if (dot) {
            Box(modifier = Modifier.size(5.dp).clip(CircleShape).background(fg))
        }
        Text(
            text = text,
            color = fg,
            fontSize = fontSize,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
    }
}

/** A removable native tag. */
@Composable
public fun SelfUITag(
    text: String,
    modifier: Modifier = Modifier,
    onRemove: (() -> Unit)? = null,
    tone: SelfUITone = SelfUITone.NEUTRAL,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    leadingIcon: SelfUIIconKind? = null,
): Unit {
    val shape = RoundedCornerShape(
        when (size) {
            SelfUIControlSize.SMALL -> 6.dp
            SelfUIControlSize.DEFAULT -> SelfUITokens.radiusSmall
            SelfUIControlSize.LARGE -> SelfUITokens.radiusControl
        },
    )
    val minHeight = when (size) {
        SelfUIControlSize.SMALL -> 22.dp
        SelfUIControlSize.DEFAULT -> 26.dp
        SelfUIControlSize.LARGE -> 32.dp
    }
    val fg = tone.themedForeground()
    Row(
        modifier = modifier
            .clip(shape)
            .background(tone.themedContainer())
            .heightIn(min = minHeight)
            .padding(horizontal = 9.dp, vertical = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        if (leadingIcon != null) {
            SelfUIIcon(kind = leadingIcon, size = 12.dp, tint = fg)
        }
        Text(
            text = text,
            color = fg,
            fontSize = if (size == SelfUIControlSize.SMALL) SelfUITokens.fontSmall else SelfUITokens.fontUi,
            fontWeight = FontWeight(SelfUITokens.weightUi),
        )
        if (onRemove != null) {
            Box(
                modifier = Modifier
                    .size(18.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .clickable(role = Role.Button, onClick = onRemove),
                contentAlignment = Alignment.Center,
            ) {
                Text("×", fontSize = SelfUITokens.fontSmall, color = SelfUIThemeColors.colorMuted)
            }
        }
    }
}

/** A native surface with SelfUI spacing, border and elevation. */
@Composable
public fun SelfUISurface(
    modifier: Modifier = Modifier,
    tone: SelfUISurfaceTone = SelfUISurfaceTone.NEUTRAL,
    padding: SelfUISurfacePadding = SelfUISurfacePadding.DEFAULT,
    content: @Composable () -> Unit,
): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusPanel)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .let { if (tone == SelfUISurfaceTone.RAISED) it.shadow(4.dp, shape, clip = false) else it }
            .clip(shape)
            .background(tone.background())
            .border(1.dp, SelfUIThemeColors.colorLine, shape)
            .padding(padding.padding()),
    ) {
        CompositionLocalProvider(LocalContentColor provides SelfUIThemeColors.colorInk) {
            content()
        }
    }
}

/** A card with header, optional top-right actions, body and optional footer. */
@Composable
public fun SelfUICard(
    modifier: Modifier = Modifier,
    title: String? = null,
    description: String? = null,
    icon: SelfUIIconKind? = null,
    status: (@Composable () -> Unit)? = null,
    tags: (@Composable () -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    footer: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
): Unit {
    val shape = RoundedCornerShape(12.dp)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .shadow(1.dp, shape, clip = false)
            .clip(shape)
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, shape),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(0.dp)) {
            if (title != null || description != null || icon != null || status != null || tags != null || actions != null) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = SelfUITokens.spaceLg, vertical = 14.dp),
                    verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            if (title != null || icon != null || status != null) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                                ) {
                                    if (icon != null) {
                                        SelfUIIcon(kind = icon, size = 16.dp, tint = SelfUIThemeColors.colorInk)
                                    }
                                    if (title != null) {
                                        Text(
                                            text = title,
                                            color = SelfUIThemeColors.colorInk,
                                            fontSize = SelfUITokens.fontLarge,
                                            fontWeight = FontWeight(SelfUITokens.weightStrong),
                                        )
                                    }
                                    status?.invoke()
                                }
                            }
                            if (description != null) {
                                Text(
                                    text = description,
                                    color = SelfUIThemeColors.colorMuted,
                                    fontSize = SelfUITokens.fontSmall,
                                )
                            }
                        }
                        actions?.invoke()
                    }
                    tags?.invoke()
                }
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(
                        start = SelfUITokens.spaceLg,
                        end = SelfUITokens.spaceLg,
                        top = if (title != null || description != null || actions != null) 0.dp else SelfUITokens.spaceLg,
                        bottom = SelfUITokens.spaceLg,
                    ),
            ) {
                CompositionLocalProvider(LocalContentColor provides SelfUIThemeColors.colorInk) {
                    content()
                }
            }
            if (footer != null) {
                HorizontalDivider(color = SelfUIThemeColors.colorLine)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = SelfUITokens.spaceLg, vertical = SelfUITokens.spaceMd),
                ) {
                    footer()
                }
            }
        }
    }
}

/** Page heading using native typography and controls. */
@Composable
public fun SelfUIPageHeader(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    eyebrow: String? = null,
    onBack: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
): Unit {
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
    ) {
        if (onBack != null) {
            SelfUIButton(
                text = "←",
                onClick = onBack,
                variant = SelfUIButtonVariant.SECONDARY,
                size = SelfUIControlSize.SMALL,
                iconOnly = true,
            )
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            if (eyebrow != null) {
                Text(
                    text = eyebrow,
                    color = SelfUIThemeColors.colorMuted,
                    fontSize = SelfUITokens.fontSmall,
                    fontWeight = FontWeight(SelfUITokens.weightLabel),
                )
            }
            Text(
                text = title,
                color = SelfUIThemeColors.colorInk,
                fontSize = SelfUITokens.fontHeading,
                fontWeight = FontWeight(SelfUITokens.weightHeading),
            )
            if (subtitle != null) {
                Text(text = subtitle, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
            }
        }
        if (actions != null) actions()
    }
}

/** A horizontal native command bar. */
@Composable
public fun SelfUIToolbar(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
    actions: (@Composable () -> Unit)? = null,
): Unit {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(SelfUITokens.radiusControl))
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, RoundedCornerShape(SelfUITokens.radiusControl))
            .padding(horizontal = SelfUITokens.spaceSm, vertical = SelfUITokens.spaceXs),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        content()
        if (actions != null) actions()
    }
}

/** A scrollable content boundary that leaves scrolling to the platform. */
@Composable
public fun SelfUIScrollArea(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    Box(modifier = modifier.verticalScroll(rememberScrollState())) { content() }
}

/** A visual page transition wrapper. */
@Composable
public fun SelfUIPageTransition(
    transitionKey: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    Crossfade(targetState = transitionKey, modifier = modifier) { state -> key(state) { content() } }
}

/** A pinned-style header primitive. The host should place it outside scrolling content. */
@Composable
public fun SelfUIAffix(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
): Unit {
    Box(
        modifier = modifier
            .background(SelfUIThemeColors.colorCanvas.copy(alpha = 0.96f))
            .padding(vertical = SelfUITokens.spaceXs),
    ) { content() }
}

@Composable
public fun SelfUISpinner(
    modifier: Modifier = Modifier,
    label: String = "正在加载",
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
): Unit {
    val dimension = when (size) {
        SelfUIControlSize.SMALL -> 16.dp
        SelfUIControlSize.DEFAULT -> 24.dp
        SelfUIControlSize.LARGE -> 34.dp
    }
    CircularProgressIndicator(
        modifier = modifier
            .size(dimension)
            .semantics { liveRegion = LiveRegionMode.Polite },
        color = SelfUIThemeColors.colorAccent,
        strokeWidth = 2.dp,
        trackColor = SelfUIThemeColors.colorLine,
    )
}

@Composable
public fun SelfUISkeleton(
    modifier: Modifier = Modifier,
    width: Dp? = null,
    height: Dp = SelfUITokens.spaceLg,
): Unit {
    val transition = rememberInfiniteTransition(label = "selfui-skeleton")
    val opacity by transition.animateFloat(
        initialValue = 0.42f,
        targetValue = 0.82f,
        animationSpec = infiniteRepeatable(tween(SelfUITokens.slowMs), RepeatMode.Reverse),
        label = "selfui-skeleton-opacity",
    )
    Box(
        modifier = modifier
            .then(if (width == null) Modifier.fillMaxWidth() else Modifier.width(width))
            .height(height)
            .clip(RoundedCornerShape(SelfUITokens.radiusSmall))
            .background(SelfUIThemeColors.colorLine.copy(alpha = 0.72f))
            .alpha(opacity),
    )
}

@Composable
public fun SelfUIProgress(
    value: Float,
    modifier: Modifier = Modifier,
    label: String? = null,
    valueText: String? = null,
    tone: SelfUITone = SelfUITone.NEUTRAL,
): Unit {
    val fraction = value.coerceIn(0f, 1f)
    val fill = if (tone == SelfUITone.NEUTRAL) SelfUIThemeColors.colorAccent else tone.themedForeground()
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        if (label != null || valueText != null) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(label.orEmpty(), color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightLabel))
                Text(valueText ?: "${(fraction * 100).toInt()}%", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .clip(CircleShape)
                .background(SelfUIThemeColors.colorSurfaceSoft)
                .border(1.dp, SelfUIThemeColors.colorLine, CircleShape),
        ) {
            if (fraction > 0f) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(fraction)
                        .fillMaxHeight()
                        .clip(CircleShape)
                        .background(fill),
                )
            }
        }
    }
}

@Composable
public fun SelfUIMeter(
    value: Float,
    modifier: Modifier = Modifier,
    label: String? = null,
    tone: SelfUITone = SelfUITone.INFO,
    valueText: String? = null,
): Unit {
    val fraction = value.coerceIn(0f, 1f)
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        if (label != null || valueText != null) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(label.orEmpty(), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                if (valueText != null) {
                    Text(valueText, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(8.dp)
                .clip(CircleShape)
                .background(SelfUIThemeColors.colorSurfaceSoft)
                .border(1.dp, SelfUIThemeColors.colorLine, CircleShape),
        ) {
            if (fraction > 0f) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(fraction)
                        .fillMaxHeight()
                        .clip(CircleShape)
                        .background(tone.themedForeground()),
                )
            }
        }
    }
}

@Composable
public fun SelfUIPageLoading(
    modifier: Modifier = Modifier,
    label: String = "正在加载",
): Unit {
    Column(
        modifier = modifier.fillMaxWidth().padding(SelfUITokens.spaceXl),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
    ) {
        SelfUISpinner(size = SelfUIControlSize.LARGE, label = label)
        Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
    }
}

@Composable
public fun SelfUILoadingRows(
    modifier: Modifier = Modifier,
    rows: Int = 3,
): Unit {
    Column(modifier = modifier.fillMaxWidth()) {
        repeat(rows.coerceAtLeast(1)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(22.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                SelfUISkeleton(width = 34.dp, height = 34.dp)
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(9.dp),
                ) {
                    SelfUISkeleton(height = 11.dp)
                    SelfUISkeleton(modifier = Modifier.fillMaxWidth(0.55f), height = 11.dp)
                }
            }
            HorizontalDivider(color = SelfUIThemeColors.colorLine)
        }
    }
}

@Composable
public fun SelfUIInlineAlert(
    modifier: Modifier = Modifier,
    title: String? = null,
    message: String? = null,
    tone: SelfUITone = SelfUITone.INFO,
    action: (@Composable () -> Unit)? = null,
): Unit {
    val iconKind = when (tone) {
        SelfUITone.DANGER -> SelfUIIconKind.CircleAlert
        SelfUITone.WARNING -> SelfUIIconKind.TriangleAlert
        SelfUITone.SUCCESS -> SelfUIIconKind.CircleCheckBig
        else -> SelfUIIconKind.Info
    }
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(SelfUITokens.radiusControl))
            .background(tone.themedContainer())
            .border(1.dp, tone.themedForeground().copy(alpha = 0.22f), RoundedCornerShape(SelfUITokens.radiusControl))
            .padding(SelfUITokens.spaceMd)
            .semantics { liveRegion = LiveRegionMode.Polite },
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
        verticalAlignment = Alignment.Top,
    ) {
        SelfUIIcon(kind = iconKind, size = 16.dp, tint = tone.themedForeground(), modifier = Modifier.padding(top = 2.dp))
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            if (title != null) {
                Text(title, color = tone.themedForeground(), fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
            }
            if (message != null) {
                Text(message, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
            }
        }
        if (action != null) action()
    }
}

@Composable
public fun SelfUIResultState(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    tone: SelfUITone = SelfUITone.INFO,
    iconKind: SelfUIIconKind? = null,
    action: (@Composable () -> Unit)? = null,
): Unit {
    Column(
        modifier = modifier.fillMaxWidth().padding(vertical = 20.dp, horizontal = SelfUITokens.spaceLg),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        val kind = iconKind ?: when (tone) {
            SelfUITone.DANGER -> SelfUIIconKind.CircleAlert
            SelfUITone.WARNING -> SelfUIIconKind.TriangleAlert
            SelfUITone.SUCCESS -> SelfUIIconKind.CircleCheckBig
            else -> SelfUIIconKind.Info
        }
        if (tone == SelfUITone.SUCCESS && iconKind == null) {
            SelfUIIcon(kind = kind, size = 20.dp, tint = tone.themedForeground())
        } else {
            val badgeShape = RoundedCornerShape(12.dp)
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(badgeShape)
                    .background(tone.themedContainer())
                    .border(1.dp, SelfUIThemeColors.colorLine, badgeShape),
                contentAlignment = Alignment.Center,
            ) {
                SelfUIIcon(kind = kind, size = 20.dp, tint = tone.themedForeground())
            }
        }
        Text(title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontLarge, fontWeight = FontWeight(SelfUITokens.weightHeading))
        if (description != null) {
            Text(description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
        }
        if (action != null) action()
    }
}

@Composable
public fun SelfUIEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    action: (@Composable () -> Unit)? = null,
): Unit {
    SelfUIResultState(title = title, modifier = modifier, description = description, tone = SelfUITone.NEUTRAL, iconKind = SelfUIIconKind.Inbox, action = action)
}

@Composable
public fun SelfUIErrorNotice(
    modifier: Modifier = Modifier,
    title: String = "暂时无法加载",
    message: String? = null,
    onRetry: (() -> Unit)? = null,
): Unit {
    SelfUIInlineAlert(
        modifier = modifier,
        title = title,
        message = message,
        tone = SelfUITone.DANGER,
        action = onRetry?.let {
            {
                SelfUIButton(
                    text = "重试",
                    onClick = it,
                    variant = SelfUIButtonVariant.SECONDARY,
                    size = SelfUIControlSize.SMALL,
                )
            }
        },
    )
}

@Composable
public fun SelfUIKeyValue(
    items: List<SelfUIKeyValueItem>,
    modifier: Modifier = Modifier,
): Unit {
    Column(modifier = modifier.fillMaxWidth()) {
        items.forEachIndexed { index, item ->
            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
            Row(
                modifier = Modifier.fillMaxWidth().heightIn(min = 34.dp).padding(vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(item.label, modifier = Modifier.width(104.dp), color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                if (item.badgeTone != null) {
                    SelfUIBadge(text = item.value, tone = item.badgeTone, dot = item.badgeDot)
                } else {
                    Text(item.value, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                }
            }
        }
    }
}

@Composable
public fun SelfUIStatistic(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
    detail: String? = null,
    unit: String? = null,
    trend: String? = null,
    trendTone: SelfUITone = SelfUITone.NEUTRAL,
): Unit {
    val shape = RoundedCornerShape(12.dp)
    Column(
        modifier = modifier
            .clip(shape)
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, shape)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(label, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(value, color = SelfUIThemeColors.colorInk, fontSize = 26.sp, fontWeight = FontWeight(SelfUITokens.weightHeading))
            if (!unit.isNullOrBlank()) {
                Text(unit, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall, modifier = Modifier.padding(bottom = 4.dp))
            }
        }
        if (trend != null || detail != null) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (!trend.isNullOrBlank()) {
                    Text(trend, color = trendTone.themedForeground(), fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                }
                if (!detail.isNullOrBlank()) {
                    Text(detail, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                }
            }
        }
    }
}

@Composable
public fun SelfUIStatisticGrid(items: List<SelfUIStatisticItem>, modifier: Modifier = Modifier): Unit {
    BoxWithConstraints(modifier = modifier.fillMaxWidth()) {
        val cols = when {
            maxWidth >= 600.dp && items.size >= 3 -> 3
            maxWidth >= 380.dp && items.size >= 2 -> 2
            else -> 1
        }
        Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
            items.chunked(cols).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceLg)) {
                    row.forEach { SelfUIStatistic(it.label, it.value, Modifier.weight(1f), it.detail, it.unit, it.trend, it.trendTone) }
                    repeat(cols - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
    }
}

@Composable
public fun SelfUITimeline(
    items: List<SelfUITimelineItem>,
    modifier: Modifier = Modifier,
): Unit {
    Column(modifier = modifier.fillMaxWidth()) {
        items.forEachIndexed { index, item ->
            Row(
                modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
            ) {
                Column(
                    modifier = Modifier.fillMaxHeight(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val markerBorder = if (item.tone == SelfUITone.NEUTRAL) SelfUIThemeColors.colorLineStrong else item.tone.themedForeground()
                    val markerDot = if (item.tone == SelfUITone.NEUTRAL) SelfUIThemeColors.colorMuted else item.tone.themedForeground()
                    Box(
                        modifier = Modifier
                            .padding(top = 2.dp)
                            .size(16.dp)
                            .clip(CircleShape)
                            .background(SelfUIThemeColors.colorSurface)
                            .border(1.5.dp, markerBorder, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(markerDot))
                    }
                    if (index < items.lastIndex) {
                        Box(
                            modifier = Modifier
                                .padding(top = 4.dp)
                                .width(1.dp)
                                .weight(1f)
                                .fillMaxHeight()
                                .background(SelfUIThemeColors.colorLine),
                        )
                    }
                }
                Column(modifier = Modifier.weight(1f).padding(bottom = if (index < items.lastIndex) SelfUITokens.spaceLg else 0.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(item.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi, fontWeight = FontWeight(SelfUITokens.weightStrong))
                        if (item.meta != null) Text(item.meta, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                    if (item.description != null) {
                        Text(item.description, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                    if (item.actionLabel != null && item.onAction != null) {
                        SelfUIButton(
                            text = item.actionLabel,
                            onClick = item.onAction,
                            variant = SelfUIButtonVariant.GHOST,
                            size = SelfUIControlSize.SMALL,
                        )
                    }
                }
            }
        }
    }
}

@Composable
public fun SelfUIResourceList(
    items: List<SelfUIResourceItem>,
    modifier: Modifier = Modifier,
    columns: Int = 0,
    onSelect: ((SelfUIResourceItem) -> Unit)? = null,
): Unit {
    if (items.isEmpty()) {
        SelfUIEmptyState(title = "暂无资源", modifier = modifier)
        return
    }
    BoxWithConstraints(modifier = modifier.fillMaxWidth()) {
        val colCount = if (columns > 0) columns else when {
            maxWidth >= 660.dp && items.size >= 3 -> 3
            maxWidth >= 420.dp && items.size >= 2 -> 2
            else -> 1
        }
        val rows = items.chunked(colCount)
        val cardShape = RoundedCornerShape(SelfUITokens.radiusCard)
        Column(verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd)) {
            rows.forEach { rowItems ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceMd),
                ) {
                    rowItems.forEach { item ->
                        val clickMod = if (onSelect == null) {
                            Modifier
                        } else {
                            Modifier.clickable(role = Role.Button) { onSelect(item) }
                        }
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .shadow(1.dp, cardShape, clip = false)
                                .clip(cardShape)
                                .background(SelfUIThemeColors.colorSurface)
                                .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
                                .then(clickMod)
                                .padding(SelfUITokens.spaceMd),
                            verticalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                        ) {
                            if (item.coverKind != null) {
                                SelfUISampleCover(
                                    kind = item.coverKind,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(84.dp)
                                        .clip(RoundedCornerShape(SelfUITokens.radiusControl)),
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.Top,
                                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
                            ) {
                                if (item.showAvatar) {
                                    SelfUIAvatar(name = item.title, image = item.icon, size = SelfUIControlSize.SMALL)
                                }
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    ) {
                                        Text(
                                            text = item.title,
                                            color = SelfUIThemeColors.colorInk,
                                            fontSize = SelfUITokens.fontLarge,
                                            fontWeight = FontWeight(SelfUITokens.weightStrong),
                                        )
                                        if (item.meta != null) SelfUIBadge(item.meta, tone = item.badgeTone, dot = item.statusDot)
                                    }
                                    if (item.description != null) {
                                        Text(
                                            text = item.description,
                                            color = SelfUIThemeColors.colorMuted,
                                            fontSize = SelfUITokens.fontSmall,
                                        )
                                    }
                                }
                                if (item.actionLabel != null) {
                                    SelfUIButton(
                                        text = item.actionLabel,
                                        onClick = { onSelect?.invoke(item) },
                                        size = SelfUIControlSize.SMALL,
                                    )
                                }
                            }
                            if (item.tagText != null) {
                                SelfUITag(item.tagText, tone = item.tagTone, size = SelfUIControlSize.SMALL)
                            }
                        }
                    }
                    repeat(colCount - rowItems.size) {
                        Spacer(modifier = Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
public fun SelfUICapabilityStatusList(
    items: List<SelfUICapabilityStatus>,
    modifier: Modifier = Modifier,
): Unit {
    val shape = RoundedCornerShape(SelfUITokens.radiusPanel)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(SelfUIThemeColors.colorSurface)
            .border(1.dp, SelfUIThemeColors.colorLine, shape),
    ) {
        items.forEachIndexed { index, item ->
            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
            val (statusText, statusTone) = when (item.status.trim().uppercase()) {
                "OK" -> "正常" to SelfUITone.SUCCESS
                "DEGRADED" -> "降级" to SelfUITone.WARNING
                "UNAVAILABLE" -> "不可用" to SelfUITone.DANGER
                else -> item.status to item.tone
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = SelfUITokens.sizeTouchTarget)
                    .padding(horizontal = SelfUITokens.spaceMd, vertical = SelfUITokens.spaceSm),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
            ) {
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(item.label, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontUi)
                    if (!item.detail.isNullOrBlank()) {
                        Text(item.detail, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
                    }
                }
                SelfUIBadge(statusText, tone = statusTone, dot = true)
            }
        }
    }
}

@Composable
public fun SelfUIIcon(
    modifier: Modifier = Modifier,
    contentDescription: String? = null,
    content: @Composable () -> Unit,
): Unit {
    Box(modifier = modifier.size(20.dp), contentAlignment = Alignment.Center) { content() }
}

@Composable
public fun SelfUIIcon(
    kind: SelfUIIconKind,
    contentDescription: String? = null,
    modifier: Modifier = Modifier,
    size: Dp = 16.dp,
    tint: Color = LocalContentColor.current,
    filled: Boolean = false,
): Unit {
    androidx.compose.material3.Icon(
        imageVector = SelfUIIcons.vector(kind, filled = filled),
        contentDescription = contentDescription,
        modifier = modifier.size(size),
        tint = tint,
    )
}

@Composable
public fun SelfUIIcon(
    name: String,
    contentDescription: String? = null,
    modifier: Modifier = Modifier,
    size: Dp = 16.dp,
    tint: Color = LocalContentColor.current,
): Unit {
    val kind = SelfUIIconKind.fromName(name)
    if (kind != null) {
        SelfUIIcon(kind = kind, contentDescription = contentDescription, modifier = modifier, size = size, tint = tint)
    } else {
        Box(modifier = modifier.size(size))
    }
}

@Composable
public fun SelfUIGradientText(
    text: String,
    modifier: Modifier = Modifier,
): Unit {
    Text(
        text = text,
        modifier = modifier,
        style = TextStyle(
            brush = Brush.linearGradient(listOf(SelfUIThemeColors.colorInk, SelfUIThemeColors.colorSuccess)),
            fontSize = SelfUITokens.fontHeading,
            fontWeight = FontWeight(SelfUITokens.weightHeading),
        ),
    )
}

@Composable
public fun SelfUICodeBlock(
    code: String,
    modifier: Modifier = Modifier,
    language: String? = null,
    filename: String? = null,
    customActionLabel: String? = null,
    lightSnippet: Boolean = false,
    snippet: Boolean = false,
    onCopy: ((String) -> Unit)? = null,
): Unit {
    val copy = rememberCopyAction(code, onCopy)
    val shape = RoundedCornerShape(12.dp)
    val codeSurface = if (lightSnippet) SelfUIThemeColors.colorSurfaceSoft else Color(0xFF171B21)
    val codeHeader = if (lightSnippet) SelfUIThemeColors.colorSurfaceSoft else Color(0xFF1D2229)
    val codeBorder = if (lightSnippet) SelfUIThemeColors.colorLine else Color(0xFF2A313D)
    val codeInk = if (lightSnippet) SelfUIThemeColors.colorInk else Color(0xFFEDF1F7)
    val codeMuted = if (lightSnippet) SelfUIThemeColors.colorMuted else Color(0xFF9AA5B4)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(codeSurface)
            .border(1.dp, codeBorder, shape),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(codeHeader)
                .padding(start = 14.dp, end = 9.dp, top = 7.dp, bottom = 7.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!filename.isNullOrBlank()) {
                    Text(filename, color = codeInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(5.dp))
                            .background(Color(0xFF232A34))
                            .border(1.dp, codeBorder, RoundedCornerShape(5.dp))
                            .padding(horizontal = 6.dp, vertical = 2.dp),
                    ) {
                        Text(language ?: "代码", color = codeMuted, fontSize = 11.sp)
                    }
                } else {
                    Text(language ?: "代码", color = codeMuted, fontSize = SelfUITokens.fontSmall)
                }
            }
            if (!filename.isNullOrBlank()) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (!customActionLabel.isNullOrBlank()) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(Color(0xFF232A34))
                                .border(1.dp, codeBorder, RoundedCornerShape(6.dp))
                                .padding(horizontal = 9.dp, vertical = 3.dp),
                        ) {
                            Text(customActionLabel, color = codeInk, fontSize = SelfUITokens.fontSmall)
                        }
                    }
                    Box(Modifier.size(26.dp), contentAlignment = Alignment.Center) {
                        SelfUIIcon(kind = SelfUIIconKind.TextWrap, size = 13.dp, tint = codeMuted)
                    }
                    Box(
                        modifier = Modifier.size(26.dp).clickable(role = Role.Button, onClick = copy),
                        contentAlignment = Alignment.Center,
                    ) {
                        SelfUIIcon(kind = SelfUIIconKind.Copy, contentDescription = "复制", size = 13.dp, tint = codeMuted)
                    }
                    Box(Modifier.size(26.dp), contentAlignment = Alignment.Center) {
                        SelfUIIcon(kind = SelfUIIconKind.Download, size = 13.dp, tint = codeMuted)
                    }
                }
            } else if (lightSnippet || snippet) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Box(Modifier.size(26.dp), contentAlignment = Alignment.Center) {
                        SelfUIIcon(kind = SelfUIIconKind.TextWrap, size = 13.dp, tint = codeMuted)
                    }
                    Box(
                        modifier = Modifier.size(26.dp).clickable(role = Role.Button, onClick = copy),
                        contentAlignment = Alignment.Center,
                    ) {
                        SelfUIIcon(kind = SelfUIIconKind.Copy, contentDescription = "复制", size = 13.dp, tint = codeMuted)
                    }
                }
            } else {
                val copyBtnShape = RoundedCornerShape(7.dp)
                Box(
                    modifier = Modifier
                        .heightIn(min = 28.dp)
                        .clip(copyBtnShape)
                        .background(Color(0xFF272E37))
                        .border(1.dp, Color(0xFF3B4450), copyBtnShape)
                        .clickable(role = Role.Button, onClick = copy)
                        .padding(horizontal = 9.dp, vertical = 4.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        SelfUIIcon(kind = SelfUIIconKind.Copy, size = 13.dp, tint = Color(0xFFCBD5E1))
                        Text("复制", color = Color(0xFFCBD5E1), fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightUi))
                    }
                }
            }
        }
        HorizontalDivider(color = codeBorder)
        Text(
            text = code,
            modifier = Modifier.fillMaxWidth().padding(SelfUITokens.spaceMd),
            color = codeInk,
            fontFamily = FontFamily.Monospace,
            fontSize = SelfUITokens.fontUi,
        )
    }
}

@Composable
public fun SelfUICopyValue(
    value: String,
    modifier: Modifier = Modifier,
    label: String = "复制",
    secret: Boolean = false,
    maskValue: Boolean = false,
    onCopy: ((String) -> Unit)? = null,
): Unit {
    val copy = rememberCopyAction(value, onCopy)
    val displayed = if (maskValue) {
        if (value.length <= 4) "•".repeat(value.length.coerceAtLeast(4)) else "•".repeat(14) + value.takeLast(4)
    } else value
    val shape = RoundedCornerShape(SelfUITokens.radiusControl)
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = SelfUITokens.sizeControlDefault)
            .clip(shape)
            .background(SelfUIThemeColors.colorSurfaceSoft)
            .border(1.dp, SelfUIThemeColors.colorLine, shape)
            .padding(start = 12.dp, end = 4.dp, top = 3.dp, bottom = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(SelfUITokens.spaceSm),
    ) {
        Text(displayed, modifier = Modifier.weight(1f), color = SelfUIThemeColors.colorInk, fontFamily = FontFamily.Monospace, fontSize = SelfUITokens.fontSmall)
        SelfUIButton(
            text = label,
            onClick = copy,
            variant = SelfUIButtonVariant.GHOST,
            size = SelfUIControlSize.SMALL,
            leadingIcon = { SelfUIIcon(kind = SelfUIIconKind.Copy, size = 14.dp, tint = SelfUIThemeColors.colorMuted) },
            iconOnly = true,
        )
    }
}

@Composable
private fun rememberCopyAction(value: String, onCopy: ((String) -> Unit)?): () -> Unit {
    // The preview supplies its own copy destination and never accesses LocalClipboard.
    if (onCopy != null) return { onCopy(value) }
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    return { scope.launch { clipboard.setClipEntry(ClipEntry(android.content.ClipData.newPlainText("SelfUI", value))) } }
}
