package dev.selfui.preview

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUISearchField
import dev.selfui.core.SelfUISwitch
import dev.selfui.core.SelfUITheme
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize

@Composable
internal fun ShowcaseScreen(initialFixture: PreviewFixture? = null) {
    var selected by remember { mutableStateOf(initialFixture) }
    var darkTheme by remember { mutableStateOf(false) }
    var query by remember { mutableStateOf("") }

    SelfUITheme(darkTheme = darkTheme) {
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .safeDrawingPadding(),
            color = SelfUIThemeColors.colorCanvas,
        ) {
            val active = selected
            if (active != null) {
                Column(modifier = Modifier.fillMaxSize()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        SelfUIButton(
                            text = "← 返回列表",
                            onClick = { selected = null },
                            variant = SelfUIButtonVariant.GHOST,
                            size = SelfUIControlSize.SMALL,
                        )
                        Text(
                            text = active.id,
                            color = SelfUIThemeColors.colorInk,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 15.sp,
                        )
                        SelfUISwitch(
                            checked = darkTheme,
                            onCheckedChange = { darkTheme = it },
                            label = if (darkTheme) "深色" else "浅色",
                            modifier = Modifier.padding(start = 4.dp),
                            size = SelfUIControlSize.SMALL,
                        )
                    }
                    HorizontalDivider(color = SelfUIThemeColors.colorLine)
                    Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                        PreviewContent(
                            fixture = active,
                            modifier = Modifier.fillMaxSize(),
                            darkTheme = darkTheme,
                        )
                    }
                }
            } else {
                val filtered = remember(query) {
                    val needle = query.trim()
                    if (needle.isEmpty()) PreviewFixture.entries
                    else PreviewFixture.entries.filter { it.id.contains(needle, ignoreCase = true) }
                }
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "SelfUI · Android Showcase",
                                color = SelfUIThemeColors.colorInk,
                                fontSize = 20.sp,
                                fontWeight = FontWeight.SemiBold,
                            )
                            Text(
                                text = "共 ${PreviewFixture.entries.size} 个原生 Compose 场景",
                                fontSize = 13.sp,
                                color = SelfUIThemeColors.colorMuted,
                            )
                        }
                        SelfUISwitch(
                            checked = darkTheme,
                            onCheckedChange = { darkTheme = it },
                            label = if (darkTheme) "深色" else "浅色",
                            size = SelfUIControlSize.SMALL,
                        )
                    }
                    SelfUISearchField(
                        value = query,
                        onValueChange = { query = it },
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = "搜索组件或场景",
                    )
                    LazyColumn(modifier = Modifier.weight(1f).fillMaxWidth()) {
                        items(filtered, key = { it.id }) { item ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { selected = item }
                                    .padding(vertical = 14.dp, horizontal = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(item.id, color = SelfUIThemeColors.colorInk, fontSize = 15.sp)
                                Text(
                                    text = "打开 →",
                                    fontSize = 13.sp,
                                    color = SelfUIThemeColors.colorAccentInk,
                                )
                            }
                            HorizontalDivider(color = SelfUIThemeColors.colorLine)
                        }
                    }
                }
            }
        }
    }
}
