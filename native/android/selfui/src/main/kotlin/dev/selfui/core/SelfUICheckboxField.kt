package dev.selfui.core

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.triStateToggleable
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TriStateCheckbox
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

/** A native Android checkbox with a label, description, validation and tri-state display. */
@Composable
public fun SelfUICheckboxField(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    error: String? = null,
    indeterminate: Boolean = false,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
): Unit {
    val state = when {
        indeterminate -> ToggleableState.Indeterminate
        checked -> ToggleableState.On
        else -> ToggleableState.Off
    }
    val helper = error ?: description
    val fontSize = when (size) {
        SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
        SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
        SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
    }
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = SelfUITokens.sizeTouchTarget)
            .triStateToggleable(
                state = state,
                enabled = enabled,
                role = Role.Checkbox,
                onClick = { onCheckedChange(indeterminate || !checked) },
            )
            .semantics(mergeDescendants = true) {
                if (indeterminate) stateDescription = "部分选中"
            }
            .padding(vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        TriStateCheckbox(
            state = state,
            onClick = null,
            enabled = enabled,
            modifier = Modifier.clearAndSetSemantics {},
            colors = CheckboxDefaults.colors(
                checkedColor = SelfUIThemeColors.colorAccent,
                uncheckedColor = SelfUIThemeColors.colorLineStrong,
                checkmarkColor = SelfUIThemeColors.colorOnAccent,
                disabledCheckedColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
                disabledUncheckedColor = SelfUIThemeColors.colorLine,
                disabledIndeterminateColor = SelfUIThemeColors.colorAccent.copy(alpha = 0.5f),
            ),
        )
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = label,
                color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = fontSize,
            )
            if (helper != null) {
                Text(
                    text = helper,
                    modifier = Modifier.semantics {
                        if (error != null) liveRegion = LiveRegionMode.Polite
                    },
                    color = if (error != null) SelfUIThemeColors.colorDanger else SelfUIThemeColors.colorMuted,
                    fontSize = SelfUITokens.fontSmall,
                )
            }
        }
    }
}
