package dev.selfui.core

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

private fun SelfUIControlSize.fieldHeight(): Dp = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.sizeControlSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.sizeControlDefault
    SelfUIControlSize.LARGE -> SelfUITokens.sizeControlLarge
}

private fun SelfUIControlSize.fieldFontSize(): TextUnit = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
    SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
}

/**
 * A native Android text field. The label, description and error remain visible
 * around the field so screen readers and users get the same information.
 */
@OptIn(SelfUIPreviewOnly::class)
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
    val shape = RoundedCornerShape(
        if (size == SelfUIControlSize.SMALL) SelfUITokens.radiusSmall else SelfUITokens.radiusControl,
    )
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = if (required) "$label *" else label,
            color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
            fontSize = SelfUITokens.fontSmall,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = size.fieldHeight()),
            enabled = enabled,
            readOnly = readOnly,
            placeholder = placeholder?.let { { Text(it) } },
            supportingText = supportText?.let {
                {
                    Text(
                        text = it,
                        modifier = Modifier.semantics {
                            if (error != null) liveRegion = LiveRegionMode.Polite
                        },
                        color = if (error != null) {
                            SelfUIThemeColors.colorDanger
                        } else {
                            SelfUIThemeColors.colorMuted
                        },
                        fontSize = SelfUITokens.fontSmall,
                    )
                }
            },
            isError = error != null,
            singleLine = singleLine,
            shape = shape,
            textStyle = size.textStyle(),
            keyboardOptions = if (LocalSelfUIPreviewOverlay.current != null) keyboardOptions.copy(showKeyboardOnFocus = false) else keyboardOptions,
            keyboardActions = keyboardActions,
            visualTransformation = visualTransformation,
            leadingIcon = leadingIcon,
            trailingIcon = trailingIcon,
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = SelfUIThemeColors.colorInk,
                unfocusedTextColor = SelfUIThemeColors.colorInk,
                disabledTextColor = SelfUIThemeColors.colorMuted,
                errorTextColor = SelfUIThemeColors.colorInk,
                focusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                unfocusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                focusedBorderColor = SelfUIThemeColors.colorAccent,
                unfocusedBorderColor = SelfUIThemeColors.colorLineStrong,
                disabledBorderColor = SelfUIThemeColors.colorLine,
                errorBorderColor = SelfUIThemeColors.colorDanger,
                focusedContainerColor = SelfUIThemeColors.colorSurface,
                unfocusedContainerColor = SelfUIThemeColors.colorSurface,
                disabledContainerColor = SelfUIThemeColors.colorSurfaceSoft,
                cursorColor = SelfUIThemeColors.colorAccent,
                focusedLabelColor = SelfUIThemeColors.colorAccent,
                unfocusedLabelColor = SelfUIThemeColors.colorMuted,
                errorLabelColor = SelfUIThemeColors.colorDanger,
            ),
        )
    }
}

private fun SelfUIControlSize.textStyle(): androidx.compose.ui.text.TextStyle =
    androidx.compose.ui.text.TextStyle(fontSize = fieldFontSize())
