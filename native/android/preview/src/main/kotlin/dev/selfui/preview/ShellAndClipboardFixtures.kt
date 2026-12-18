package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIAppShell
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICard
import dev.selfui.core.SelfUICodeBlock
import dev.selfui.core.SelfUICopyValue
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUINavigationItem
import dev.selfui.core.SelfUIPageHeader
import dev.selfui.core.SelfUIShellAccount
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun ClipboardFixture(fixture: PreviewFixture) {
    var copied by remember { mutableStateOf<String?>(null) }
    val copy: (String) -> Unit = { copied = it }
    if (fixture == PreviewFixture.CopyValue) {
        SelfUICopyValue("https://example.com/resource-01", onCopy = copy)
        SelfUICopyValue("sk-demo-masked-024", secret = true, onCopy = copy)
    } else {
        SelfUICodeBlock("export const ready = true;\nexport function greet(name: string) {\n  return `Hello, \${name}`;\n}", language = "src/Example.tsx", onCopy = copy)
    }
    copied?.let { Text("已复制到当前演示：$it") }
}

@Composable
internal fun AppShellFixture(stateId: String = "default") {
    var page by remember(stateId) { mutableStateOf(if (stateId == "members") "members" else "overview") }
    var drawer by remember { mutableStateOf(false) }
    var signedOut by remember { mutableStateOf(false) }
    fun open(next: String) { page = next; drawer = false }
    SelfUIAppShell(
        title = "Example",
        subtitle = "工作区概览",
        navigation = listOf(
            SelfUINavigationItem("overview", "概览", selected = page == "overview", onSelect = { open("overview") }),
            SelfUINavigationItem("members", "成员", selected = page == "members", onSelect = { open("members") }),
            SelfUINavigationItem("settings", "设置", selected = page == "settings", onSelect = { open("settings") }),
        ),
        account = SelfUIShellAccount("Example User", "本地演示", "维护者", onSelect = { open("overview") }),
        navigationOpen = drawer,
        onNavigationOpenChange = { drawer = it },
        actions = { SelfUIButton("退出登录", variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, onClick = { signedOut = !signedOut }) },
    ) {
        val currentLabel = when (page) {
            "members" -> "成员"
            "settings" -> "设置"
            else -> "概览"
        }
        val title = when (page) {
            "members" -> "成员管理"
            "settings" -> "工作区设置"
            else -> "工作区概览"
        }
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SelfUIPageHeader(title = title, subtitle = "AppShell 只接收导航、账户和退出回调。")
            SelfUICard(
                title = "应用内容",
                description = "主体 children 仍由宿主页面提供。",
                actions = { SelfUIBadge("运行正常", tone = SelfUITone.SUCCESS) },
            ) {
                SelfUIKeyValue(listOf(
                    SelfUIKeyValueItem("当前用户", "Example User (维护者)"),
                    SelfUIKeyValueItem("当前导航", if (signedOut) "$currentLabel · 已触发退出回调" else currentLabel),
                ))
            }
        }
    }
}
