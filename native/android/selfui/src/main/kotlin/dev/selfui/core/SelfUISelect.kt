package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUISurfacePadding
import dev.selfui.core.generated.SelfUISurfaceTone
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
@OptIn(ExperimentalMaterial3Api::class, SelfUIPreviewOnly::class)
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
    initialExpanded: Boolean = false,
): Unit {
    var expanded by remember(enabled, initialExpanded) { mutableStateOf(initialExpanded) }
    val active = expanded && enabled
    val selected = options.firstOrNull { option -> option.value == value }
    val supportText = error ?: description
    val shape = RoundedCornerShape(
        if (size == SelfUIControlSize.SMALL) SelfUITokens.radiusSmall else SelfUITokens.radiusControl,
    )
    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            text = label,
            color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
            fontSize = SelfUITokens.fontSmall,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        ExposedDropdownMenuBox(
            expanded = active,
            onExpandedChange = { if (enabled) expanded = !expanded },
            modifier = Modifier.fillMaxWidth(),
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
                shape = shape,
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
            if (LocalSelfUIPreviewOverlay.current == null) {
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
        if (LocalSelfUIPreviewOverlay.current != null && active) {
            SelfUISurface(modifier = Modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.SMALL) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (options.isEmpty()) {
                        Text("暂无可选项", color = SelfUIThemeColors.colorMuted, fontSize = size.selectFontSize(), modifier = Modifier.padding(8.dp))
                    } else {
                        options.forEachIndexed { index, option ->
                            if (index > 0) HorizontalDivider(color = SelfUIThemeColors.colorLine)
                            val isSelected = selected?.value == option.value
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(SelfUITokens.radiusSmall))
                                    .background(if (isSelected) SelfUIThemeColors.colorAccentSoft else SelfUIThemeColors.colorSurface)
                                    .clickable(enabled = enabled && !option.disabled) {
                                        onValueChange(option.value)
                                        expanded = false
                                    }
                                    .padding(horizontal = 10.dp, vertical = 9.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = option.label,
                                    color = if (option.disabled) SelfUIThemeColors.colorMuted else SelfUIThemeColors.colorInk,
                                    fontSize = size.selectFontSize(),
                                    fontWeight = if (isSelected) FontWeight(SelfUITokens.weightStrong) else FontWeight(SelfUITokens.weightUi),
                                )
                                if (isSelected) {
                                    Text("✓", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontSmall)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
