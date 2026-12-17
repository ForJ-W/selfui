package dev.selfui.core

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

/** A select option rendered by the platform dropdown menu. */
public data class SelfUISelectOption(
    public val value: String,
    public val label: String,
    public val disabled: Boolean = false,
)

private fun SelfUIControlSize.selectFontSize(): TextUnit = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
    SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
}

private fun SelfUIControlSize.selectHeight(): androidx.compose.ui.unit.Dp = when (this) {
    SelfUIControlSize.SMALL -> SelfUITokens.sizeControlSmall
    SelfUIControlSize.DEFAULT -> SelfUITokens.sizeControlDefault
    SelfUIControlSize.LARGE -> SelfUITokens.sizeControlLarge
}

/** A native Material 3 exposed dropdown with SelfUI labels and validation. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun SelfUISelect(
    value: String?,
    options: List<SelfUISelectOption>,
    onValueChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String = "请选择",
    description: String? = null,
    error: String? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
): Unit {
    var expanded by remember(enabled) { mutableStateOf(false) }
    val active = expanded && enabled
    val selected = options.firstOrNull { option -> option.value == value }
    val supportText = error ?: description
    ExposedDropdownMenuBox(
        expanded = active,
        onExpandedChange = { if (enabled) expanded = !expanded },
        modifier = modifier.fillMaxWidth(),
    ) {
        OutlinedTextField(
            value = selected?.label.orEmpty(),
            onValueChange = {},
            modifier = Modifier
                .fillMaxWidth()
                .menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable, enabled)
                .heightIn(min = size.selectHeight()),
            enabled = enabled,
            readOnly = true,
            label = { Text(label) },
            placeholder = { Text(placeholder) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = active) },
            supportingText = supportText?.let { message ->
                {
                    Text(
                        text = message,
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
            textStyle = TextStyle(fontSize = size.selectFontSize()),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = SelfUIThemeColors.colorInk,
                unfocusedTextColor = SelfUIThemeColors.colorInk,
                disabledTextColor = SelfUIThemeColors.colorMuted,
                errorTextColor = SelfUIThemeColors.colorInk,
                focusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                unfocusedPlaceholderColor = SelfUIThemeColors.colorMuted,
                focusedTrailingIconColor = SelfUIThemeColors.colorMuted,
                unfocusedTrailingIconColor = SelfUIThemeColors.colorMuted,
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
        ExposedDropdownMenu(
            expanded = active,
            onDismissRequest = { expanded = false },
        ) {
            if (options.isEmpty()) {
                DropdownMenuItem(
                    text = { Text("暂无可选项") },
                    onClick = {},
                    enabled = false,
                )
            }
            options.forEach { option ->
                DropdownMenuItem(
                    text = {
                        Column {
                            Text(text = option.label, fontSize = size.selectFontSize())
                            if (selected?.value == option.value) {
                                Text(
                                    text = "已选择",
                                    color = SelfUIThemeColors.colorMuted,
                                    fontSize = SelfUITokens.fontSmall,
                                )
                            }
                        }
                    },
                    onClick = {
                        onValueChange(option.value)
                        expanded = false
                    },
                    enabled = enabled && !option.disabled,
                )
            }
        }
    }
}
