package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

/** A native Android switch matching SelfUI Web 34x20 track proportions and accessible row target. */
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
    val trackWidth = when (size) {
        SelfUIControlSize.SMALL -> 28.dp
        SelfUIControlSize.DEFAULT -> 34.dp
        SelfUIControlSize.LARGE -> 42.dp
    }
    val trackHeight = when (size) {
        SelfUIControlSize.SMALL -> 16.dp
        SelfUIControlSize.DEFAULT -> 20.dp
        SelfUIControlSize.LARGE -> 24.dp
    }
    val thumbSize = when (size) {
        SelfUIControlSize.SMALL -> 12.dp
        SelfUIControlSize.DEFAULT -> 14.dp
        SelfUIControlSize.LARGE -> 18.dp
    }
    val trackInset = if (size == SelfUIControlSize.SMALL) 2.dp else 3.dp
    val gap = when (size) {
        SelfUIControlSize.SMALL -> 7.dp
        SelfUIControlSize.DEFAULT -> 9.dp
        SelfUIControlSize.LARGE -> 10.dp
    }
    val trackColor = if (checked) SelfUIThemeColors.colorAccent else SelfUIThemeColors.colorLineStrong
    val thumbColor = if (checked) SelfUIThemeColors.colorOnAccent else SelfUIThemeColors.colorSurface

    Column(modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = SelfUITokens.sizeTouchTarget)
                .toggleable(
                    value = checked,
                    enabled = enabled,
                    role = Role.Switch,
                    onValueChange = onCheckedChange,
                )
                .semantics(mergeDescendants = true) {}
                .padding(vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .alpha(if (enabled) 1f else 0.5f)
                    .size(width = trackWidth, height = trackHeight)
                    .clip(CircleShape)
                    .background(trackColor)
                    .padding(trackInset),
                contentAlignment = if (checked) Alignment.CenterEnd else Alignment.CenterStart,
            ) {
                Box(
                    modifier = Modifier
                        .size(thumbSize)
                        .shadow(1.dp, CircleShape, clip = false)
                        .clip(CircleShape)
                        .background(thumbColor),
                )
            }
            Spacer(Modifier.width(gap))
            Text(
                text = label,
                color = if (enabled) SelfUIThemeColors.colorInk else SelfUIThemeColors.colorMuted,
                fontSize = when (size) {
                    SelfUIControlSize.SMALL -> SelfUITokens.fontSmall
                    SelfUIControlSize.DEFAULT -> SelfUITokens.fontUi
                    SelfUIControlSize.LARGE -> SelfUITokens.fontLarge
                },
                fontWeight = FontWeight(SelfUITokens.weightUi),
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
