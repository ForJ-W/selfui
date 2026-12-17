package dev.selfui.core

import androidx.compose.foundation.layout.*
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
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
                    Text(item.title, color = SelfUIThemeColors.colorInk)
                    item.description?.let { Text(it, color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall) }
                }
                if (onRemove != null) TextButton(onClick = { onRemove(item.id) },
                    modifier = Modifier.semantics { contentDescription = "移除引用 " + item.title }) {
                    Text("移除", modifier = Modifier.clearAndSetSemantics {})
                }
            }
        }
    }
}

@Composable
public fun SelfUIChatComposerPlanButton(active: Boolean, onActiveChange: (Boolean) -> Unit, modifier: Modifier = Modifier): Unit {
    if (active) OutlinedButton(onClick = { onActiveChange(false) }, modifier = modifier.semantics { selected = true; contentDescription = "关闭计划模式" }) { Text("计划") }
}
