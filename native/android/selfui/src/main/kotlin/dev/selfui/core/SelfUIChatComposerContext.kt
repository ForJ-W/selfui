package dev.selfui.core

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens

public data class SelfUIChatComposerReference(public val id: String, public val title: String, public val description: String? = null)

@Composable
public fun SelfUIChatComposerReferences(
    items: List<SelfUIChatComposerReference>, modifier: Modifier = Modifier,
    label: String = "引用的会话", onRemove: ((String) -> Unit)? = null,
): Unit {
    if (items.isEmpty()) return
    Column(modifier.fillMaxWidth().semantics { contentDescription = label }) {
        for (item in items) key(item.id) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(item.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall)
                    item.description?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
                }
                if (onRemove != null) {
                    SelfUIButton(
                        text = "移除",
                        onClick = { onRemove(item.id) },
                        modifier = Modifier.semantics { contentDescription = "移除引用 " + item.title },
                        variant = SelfUIButtonVariant.GHOST,
                        size = SelfUIControlSize.SMALL,
                    )
                }
            }
        }
    }
}

@Composable
public fun SelfUIChatComposerPlanButton(active: Boolean, onActiveChange: (Boolean) -> Unit, modifier: Modifier = Modifier): Unit {
    if (active) {
        Row(
            modifier = modifier
                .heightIn(min = 32.dp)
                .clip(CircleShape)
                .background(SelfUIThemeColors.colorAccentSoft)
                .border(SelfUITokens.borderWidth, SelfUIThemeColors.colorLineStrong, CircleShape)
                .clickable(role = Role.Button) { onActiveChange(false) }
                .semantics { selected = true; contentDescription = "关闭计划模式" }
                .padding(horizontal = 12.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text("✓", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightStrong))
            Text("计划", color = SelfUIThemeColors.colorAccentInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
        }
    }
}
