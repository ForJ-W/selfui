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
    Row(modifier.semantics { contentDescription = label }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        for (item in items) key(item.id) {
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(SelfUIThemeColors.colorSurfaceSoft)
                    .border(SelfUITokens.borderWidth, SelfUIThemeColors.colorLine, CircleShape)
                    .padding(start = 10.dp, end = if (onRemove != null) 4.dp else 10.dp, top = 4.dp, bottom = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                SelfUIIcon(SelfUIIconKind.FileText, contentDescription = null, size = 12.dp, tint = SelfUIThemeColors.colorMuted)
                Text(item.title, color = SelfUIThemeColors.colorInk, fontSize = SelfUITokens.fontSmall, fontWeight = FontWeight(SelfUITokens.weightLabel))
                if (onRemove != null) {
                    Box(
                        modifier = Modifier
                            .size(20.dp)
                            .clip(CircleShape)
                            .clickable(role = Role.Button) { onRemove(item.id) }
                            .semantics { contentDescription = "移除引用 " + item.title },
                        contentAlignment = Alignment.Center,
                    ) {
                        SelfUIIcon(SelfUIIconKind.X, contentDescription = null, size = 11.dp, tint = SelfUIThemeColors.colorMuted)
                    }
                }
            }
        }
    }
}

@Composable
public fun SelfUIChatComposerPlanButton(active: Boolean, onActiveChange: (Boolean) -> Unit, modifier: Modifier = Modifier): Unit {
    if (active) {
        Box(
            modifier = modifier
                .size(30.dp)
                .clip(CircleShape)
                .background(SelfUIThemeColors.colorAccentSoft)
                .border(SelfUITokens.borderWidth, SelfUIThemeColors.colorLine, CircleShape)
                .clickable(role = Role.Button) { onActiveChange(false) }
                .semantics { selected = true; contentDescription = "关闭计划模式" },
            contentAlignment = Alignment.Center,
        ) {
            SelfUIIcon(SelfUIIconKind.ListChecks, contentDescription = null, size = 15.dp, tint = SelfUIThemeColors.colorAccentInk)
        }
    }
}
