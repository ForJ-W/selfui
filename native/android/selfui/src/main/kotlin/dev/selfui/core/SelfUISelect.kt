package dev.selfui.core

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.ui.text.font.FontWeight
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

/** A native exposed dropdown with SelfUI metrics, labels, and validation. */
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
    val shape = size.inputShape()
    val fontSize = size.inputFontSize()
    val triggerBorder = when {
        error != null -> SelfUIThemeColors.colorDanger
        active -> SelfUIThemeColors.colorAccent
        !enabled -> SelfUIThemeColors.colorLine
        else -> SelfUIThemeColors.colorLineStrong
    }
    val triggerBg = if (enabled) SelfUIThemeColors.colorSurface else SelfUIThemeColors.colorSurfaceSoft
    val horizontalPad = when (size) {
        SelfUIControlSize.SMALL -> 10.dp
        SelfUIControlSize.DEFAULT -> 12.dp
        SelfUIControlSize.LARGE -> 14.dp
    }

    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(7.dp)) {
        Text(
            text = label,
            modifier = Modifier.clickable(enabled = enabled) { expanded = !expanded },
            color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
            fontSize = SelfUITokens.fontLabel,
            fontWeight = FontWeight(SelfUITokens.weightLabel),
        )
        ExposedDropdownMenuBox(
            expanded = active,
            onExpandedChange = { if (enabled) expanded = !expanded },
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable, enabled)
                    .heightIn(min = size.inputHeight())
                    .clip(shape)
                    .background(triggerBg)
                    .border(SelfUITokens.borderWidth, triggerBorder, shape)
                    .padding(horizontal = horizontalPad),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = selected?.label ?: placeholder,
                    color = if (selected != null && enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                    fontSize = fontSize,
                    fontWeight = FontWeight(SelfUITokens.weightUi),
                )
                SelfUIIcon(
                    kind = if (active) SelfUIIconKind.ChevronUp else SelfUIIconKind.ChevronDown,
                    size = 15.dp,
                    tint = SelfUIThemeColors.colorMuted,
                )
            }
            if (LocalSelfUIPreviewOverlay.current == null) {
                ExposedDropdownMenu(
                    expanded = active,
                    onDismissRequest = { expanded = false },
                    containerColor = SelfUIThemeColors.colorSurface,
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, SelfUIThemeColors.colorLine),
                ) {
                    if (options.isEmpty()) {
                        DropdownMenuItem(
                            text = { Text("暂无可选项", color = SelfUIThemeColors.colorMuted, fontSize = fontSize) },
                            onClick = {},
                            enabled = false,
                        )
                    }
                    options.forEach { option ->
                        val isSelected = selected?.value == option.value
                        DropdownMenuItem(
                            text = {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = option.label,
                                        color = if (option.disabled) SelfUIThemeColors.colorMuted else if (isSelected) SelfUIThemeColors.colorAccentInk else SelfUIThemeColors.colorInk,
                                        fontSize = fontSize,
                                        fontWeight = FontWeight(if (isSelected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
                                    )
                                    if (isSelected) {
                                        Text("✓", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontSmall)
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
            SelfUISurface(modifier = Modifier.fillMaxWidth(), tone = SelfUISurfaceTone.RAISED, padding = SelfUISurfacePadding.NONE) {
                Column(modifier = Modifier.padding(5.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (options.isEmpty()) {
                        Text("暂无可选项", color = SelfUIThemeColors.colorMuted, fontSize = fontSize, modifier = Modifier.padding(10.dp))
                    } else {
                        options.forEach { option ->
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
                                    .padding(horizontal = 11.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = option.label,
                                    color = if (option.disabled) SelfUIThemeColors.colorMuted else if (isSelected) SelfUIThemeColors.colorAccentInk else SelfUIThemeColors.colorInk,
                                    fontSize = fontSize,
                                    fontWeight = FontWeight(if (isSelected) SelfUITokens.weightStrong else SelfUITokens.weightUi),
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
