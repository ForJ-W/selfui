package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.password
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

internal fun SelfUIControlSize.inputHeight(): Dp = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.sizeControlSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.sizeControlDefault
    SelfUIControlSize.LARGE -> SelfUITokens.sizeControlLarge
}

internal fun SelfUIControlSize.inputFontSize(): TextUnit = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
    SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
}

internal fun SelfUIControlSize.inputShape(): RoundedCornerShape = RoundedCornerShape(
    if (this == SelfUIControlSize.SMALL) SelfUITokens.radiusSmall else SelfUITokens.radiusControl,
)

@OptIn(SelfUIPreviewOnly::class)
@Composable
internal fun SelfUIRawTextInput(
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    isError: Boolean = false,
    singleLine: Boolean = true,
    minLines: Int = 1,
    maxLines: Int = if (singleLine) 1 else Int.MAX_VALUE,
    textStyle: TextStyle = TextStyle(fontSize = size.inputFontSize()),
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
    visualTransformation: VisualTransformation = VisualTransformation.None,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
): Unit {
    val interactionSource = remember { MutableInteractionSource() }
    val focused by interactionSource.collectIsFocusedAsState()
    val shape = size.inputShape()
    val horizontalPad = when (size) {
        SelfUIControlSize.SMALL -> 10.dp
        SelfUIControlSize.DEFAULT -> 12.dp
        SelfUIControlSize.LARGE -> 14.dp
    }
    val verticalPad = when (size) {
        SelfUIControlSize.SMALL -> 4.dp
        SelfUIControlSize.DEFAULT -> 8.dp
        SelfUIControlSize.LARGE -> 10.dp
    }
    val minHeight = if (singleLine) {
        size.inputHeight()
    } else {
        (minLines.coerceAtLeast(3) * 24 + 16).dp
    }
    val borderColor = when {
        isError -> SelfUIThemeColors.colorDanger
        focused && enabled -> SelfUIThemeColors.colorAccent
        !enabled -> SelfUIThemeColors.colorLine
        else -> SelfUIThemeColors.colorLineStrong
    }
    val containerColor = if (enabled) SelfUIThemeColors.colorSurface else SelfUIThemeColors.colorSurfaceSoft
    val resolvedTextColor = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted
    val resolvedOptions = if (LocalSelfUIPreviewOverlay.current != null) {
        keyboardOptions.copy(showKeyboardOnFocus = false)
    } else {
        keyboardOptions
    }
    val isPassword = visualTransformation is PasswordVisualTransformation

    BasicTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = minHeight)
            .clip(shape)
            .background(containerColor)
            .border(SelfUITokens.borderWidth, borderColor, shape)
            .semantics {
                if (isPassword) password()
            },
        enabled = enabled,
        readOnly = readOnly,
        textStyle = textStyle.copy(color = resolvedTextColor),
        keyboardOptions = resolvedOptions,
        keyboardActions = keyboardActions,
        singleLine = singleLine,
        minLines = minLines,
        maxLines = maxLines,
        visualTransformation = visualTransformation,
        interactionSource = interactionSource,
        cursorBrush = SolidColor(SelfUIThemeColors.colorAccent),
        decorationBox = { innerTextField ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = horizontalPad, vertical = verticalPad),
                verticalAlignment = if (singleLine) Alignment.CenterVertically else Alignment.Top,
            ) {
                if (leadingIcon != null) {
                    leadingIcon()
                    Spacer(Modifier.width(8.dp))
                }
                Box(modifier = Modifier.weight(1f), contentAlignment = if (singleLine) Alignment.CenterStart else Alignment.TopStart) {
                    if (value.isEmpty() && placeholder != null) {
                        Text(
                            text = placeholder,
                            color = SelfUIThemeColors.colorMuted,
                            fontSize = textStyle.fontSize,
                            fontFamily = textStyle.fontFamily,
                        )
                    }
                    innerTextField()
                }
                if (trailingIcon != null) {
                    Spacer(Modifier.width(8.dp))
                    trailingIcon()
                }
            }
        },
    )
}

/**
 * A native Android text field. The label, description and error remain visible
 * around the field so screen readers and users get the same information.
 */
@Composable
public fun SelfUITextField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    description: String? = null,
    error: String? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    required: Boolean = false,
    singleLine: Boolean = true,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
    visualTransformation: VisualTransformation = VisualTransformation.None,
    leadingIcon: (@Composable () -> Unit)? = null,
    trailingIcon: (@Composable () -> Unit)? = null,
): Unit {
    val supportText = error ?: description
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(
            text = if (required) "$label *" else label,
            color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
            fontSize = SelfUITokens.fontLabel,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        SelfUIRawTextInput(
            value = value,
            onValueChange = onValueChange,
            placeholder = placeholder,
            size = size,
            enabled = enabled,
            readOnly = readOnly,
            isError = error != null,
            singleLine = singleLine,
            keyboardOptions = keyboardOptions,
            keyboardActions = keyboardActions,
            visualTransformation = visualTransformation,
            leadingIcon = leadingIcon,
            trailingIcon = trailingIcon,
        )
        if (supportText != null) {
            Text(
                text = supportText,
                modifier = Modifier.semantics {
                    if (error != null) liveRegion = LiveRegionMode.Polite
                },
                color = if (error != null) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted,
                fontSize = SelfUITokens.fontSmall,
            )
        }
    }
}
