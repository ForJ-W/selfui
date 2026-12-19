package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

private data class ButtonMetrics(
    val height: Dp,
    val horizontalPadding: Dp,
    val verticalPadding: Dp,
    val fontSize: TextUnit,
)

private fun SelfUIControlSize.buttonMetrics(): ButtonMetrics = when (this) {
    SelfUIControlSize.SMALL -> ButtonMetrics(
        height = SelfUITokens.sizeControlSmall,
        horizontalPadding = 10.dp,
        verticalPadding = 5.dp,
        fontSize = SelfUITokens.fontSmall,
    )
    SelfUIControlSize.DEFAULT -> ButtonMetrics(
        height = SelfUITokens.sizeControlDefault,
        horizontalPadding = 14.dp,
        verticalPadding = 9.dp,
        fontSize = SelfUITokens.fontUi,
    )
    SelfUIControlSize.LARGE -> ButtonMetrics(
        height = SelfUITokens.sizeControlLarge,
        horizontalPadding = 18.dp,
        verticalPadding = 11.dp,
        fontSize = SelfUITokens.fontLarge,
    )
}

/** A native Compose button with SelfUI tone, density, square icon support and busy semantics. */
@Composable
public fun SelfUIButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    variant: SelfUIButtonVariant = SelfUIButtonVariant.SECONDARY,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
    busy: Boolean = false,
    busyLabel: String = "正在加载",
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
    iconOnly: Boolean = false,
): Unit {
    val metrics = size.buttonMetrics()
    val active = enabled && !busy
    val buttonShape = RoundedCornerShape(SelfUITokens.radiusControl)
    val contentPadding = if (iconOnly) {
        PaddingValues(0.dp)
    } else {
        PaddingValues(horizontal = metrics.horizontalPadding, vertical = metrics.verticalPadding)
    }
    val containerColor = when (variant) {
        SelfUIButtonVariant.PRIMARY -> SelfUIThemeColors.colorAccent
        SelfUIButtonVariant.SECONDARY -> SelfUIThemeColors.colorSurface
        SelfUIButtonVariant.GHOST -> Color.Transparent
        SelfUIButtonVariant.DANGER -> SelfUIThemeColors.colorDangerSoft
    }
    val borderColor = when (variant) {
        SelfUIButtonVariant.PRIMARY -> SelfUIThemeColors.colorAccent
        SelfUIButtonVariant.SECONDARY -> if (active) SelfUIThemeColors.colorLineStrong else SelfUIThemeColors.colorLine
        SelfUIButtonVariant.GHOST -> Color.Transparent
        SelfUIButtonVariant.DANGER -> SelfUIThemeColors.colorDanger.copy(alpha = 0.25f)
    }
    val contentColor = when (variant) {
        SelfUIButtonVariant.PRIMARY -> SelfUIThemeColors.colorOnAccent
        SelfUIButtonVariant.SECONDARY -> SelfUIThemeColors.colorInk
        SelfUIButtonVariant.GHOST -> SelfUIThemeColors.colorMuted
        SelfUIButtonVariant.DANGER -> SelfUIThemeColors.colorDanger
    }

    Row(
        modifier = modifier
            .alpha(if (active) 1f else 0.5f)
            .let { if (iconOnly) it.size(metrics.height) else it.heightIn(min = metrics.height) }
            .clip(buttonShape)
            .background(containerColor)
            .let {
                if (borderColor != Color.Transparent) it.border(SelfUITokens.borderWidth, borderColor, buttonShape)
                else it
            }
            .clickable(enabled = active, role = Role.Button, onClick = onClick)
            .semantics {
                if (busy) stateDescription = busyLabel
                if (iconOnly && text.isNotEmpty()) contentDescription = text
            }
            .padding(contentPadding),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CompositionLocalProvider(LocalContentColor provides contentColor) {
            if (busy) {
                CircularProgressIndicator(
                    modifier = Modifier.size(SelfUITokens.sizeIcon),
                    color = contentColor,
                    strokeWidth = 2.dp,
                )
                if (!iconOnly && text.isNotEmpty()) Spacer(Modifier.width(8.dp))
            } else if (leadingIcon != null) {
                leadingIcon()
                if (!iconOnly && text.isNotEmpty()) Spacer(Modifier.width(8.dp))
            }
            if ((!iconOnly || (leadingIcon == null && !busy)) && text.isNotEmpty()) {
                Text(
                    text = text,
                    color = contentColor,
                    fontSize = metrics.fontSize,
                    fontWeight = FontWeight(SelfUITokens.weightUi),
                )
            }
            if (!iconOnly && trailingIcon != null) {
                if (text.isNotEmpty() || leadingIcon != null || busy) Spacer(Modifier.width(8.dp))
                trailingIcon()
            }
        }
    }
}
