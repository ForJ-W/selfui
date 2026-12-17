package dev.selfui.core

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

/** A native Android switch whose entire label row is a 44dp-or-larger target. */
@Composable
public fun SelfUISwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    error: String? = null,
    size: SelfUIControlSize = SelfUIControlSize.DEFAULT,
    enabled: Boolean = true,
): Unit {
    val minHeight = when (size) {
        SelfUIControlSize.SMALL -> SelfUITokens.sizeTouchTarget
        SelfUIControlSize.DEFAULT -> SelfUITokens.sizeTouchTarget
        SelfUIControlSize.LARGE -> 48.dp
    }
    Column(modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = minHeight)
                .toggleable(
                    value = checked,
                    enabled = enabled,
                    role = Role.Switch,
                    onValueChange = onCheckedChange,
                )
                .semantics(mergeDescendants = true) {},
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Switch(
                checked = checked,
                onCheckedChange = null,
                enabled = enabled,
                modifier = Modifier.clearAndSetSemantics {},
                colors = SwitchDefaults.colors(
                    checkedThumbColor = SelfUIThemeColors.colorOnAccent,
                    checkedTrackColor = SelfUIThemeColors.colorAccent,
                    checkedBorderColor = SelfUIThemeColors.colorAccent,
                    uncheckedThumbColor = SelfUIThemeColors.colorSurface,
                    uncheckedTrackColor = SelfUIThemeColors.colorSurfaceSoft,
                    uncheckedBorderColor = SelfUIThemeColors.colorLineStrong,
                ),
            )
            Spacer(Modifier.width(10.dp))
            Text(
                text = label,
                color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = when (size) {
                    SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
                    SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
                    SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
                },
            )
        }
        val helper = error ?: description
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
