package dev.selfui.core

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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

/** A native Material 3 button with SelfUI tone, density and busy semantics. */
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
): Unit {
    val metrics = size.buttonMetrics()
    val active = enabled && !busy
    val contentPadding = PaddingValues(
        horizontal = metrics.horizontalPadding,
        vertical = metrics.verticalPadding,
    )
    val contentModifier = Modifier
        .heightIn(min = metrics.height)
        .semantics { if (busy) stateDescription = busyLabel }
    val content: @Composable RowScope.() -> Unit = {
            if (busy) {
                CircularProgressIndicator(
                    modifier = Modifier.size(SelfUITokens.sizeIcon),
                    color = if (variant == SelfUIButtonVariant.PRIMARY) {
                        SelfUIThemeColors.colorOnAccent
                    } else {
                        SelfUIThemeColors.colorAccentInk
                    },
                    strokeWidth = 2.dp,
                )
                Spacer(Modifier.width(8.dp))
            } else if (leadingIcon != null) {
                leadingIcon()
                Spacer(Modifier.width(8.dp))
            }
            Text(
                text = text,
                fontSize = metrics.fontSize,
                fontWeight = FontWeight(SelfUITokens.weightUi),
            )
    }

    val buttonShape = RoundedCornerShape(SelfUITokens.radiusControl)
    when (variant) {
        SelfUIButtonVariant.PRIMARY -> Button(
            onClick = onClick,
            modifier = modifier.then(contentModifier),
            enabled = active,
            shape = buttonShape,
            colors = ButtonDefaults.buttonColors(
                containerColor = SelfUIThemeColors.colorAccent,
                contentColor = SelfUIThemeColors.colorOnAccent,
                disabledContainerColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                disabledContentColor = SelfUIThemeColors.colorOnAccent.copy(alpha = 0.7f),
            ),
            contentPadding = contentPadding,
            content = content,
        )
        SelfUIButtonVariant.SECONDARY -> OutlinedButton(
            onClick = onClick,
            modifier = modifier.then(contentModifier),
            enabled = active,
            shape = buttonShape,
            border = BorderStroke(1.dp, if (active) SelfUIThemeColors.colorLineStrong else SelfUIThemeColors.colorLine),
            colors = ButtonDefaults.outlinedButtonColors(
                containerColor = SelfUIThemeColors.colorSurface,
                contentColor = SelfUIThemeColors.colorInk,
                disabledContainerColor = SelfUIThemeColors.colorSurfaceSoft,
                disabledContentColor = SelfUIThemeColors.colorMuted.copy(alpha = 0.7f),
            ),
            contentPadding = contentPadding,
            content = content,
        )
        SelfUIButtonVariant.GHOST -> TextButton(
            onClick = onClick,
            modifier = modifier.then(contentModifier),
            enabled = active,
            shape = buttonShape,
            colors = ButtonDefaults.textButtonColors(
                contentColor = SelfUIThemeColors.colorMuted,
                disabledContentColor = SelfUIThemeColors.colorMuted.copy(alpha = 0.55f),
            ),
            contentPadding = contentPadding,
            content = content,
        )
        SelfUIButtonVariant.DANGER -> Button(
            onClick = onClick,
            modifier = modifier.then(contentModifier),
            enabled = active,
            shape = buttonShape,
            border = BorderStroke(1.dp, SelfUIThemeColors.colorDanger.copy(alpha = 0.28f)),
            colors = ButtonDefaults.buttonColors(
                containerColor = SelfUIThemeColors.colorDangerSoft,
                contentColor = SelfUIThemeColors.colorDanger,
                disabledContainerColor = SelfUIThemeColors.colorDangerSoft.copy(alpha = 0.55f),
                disabledContentColor = SelfUIThemeColors.colorDanger.copy(alpha = 0.55f),
            ),
            contentPadding = contentPadding,
            content = content,
        )
    }
}
