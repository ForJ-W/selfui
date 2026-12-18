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
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICodeBlock
import dev.selfui.core.SelfUICopyValue
import dev.selfui.core.SelfUINavigationItem
import dev.selfui.core.SelfUIShellAccount
import dev.selfui.core.generated.SelfUIButtonVariant

@Composable
internal fun ClipboardFixture(fixture: PreviewFixture) {
    var copied by remember { mutableStateOf<String?>(null) }
    val copy: (String) -> Unit = { copied = it }
    if (fixture == PreviewFixture.CopyValue) {
        SelfUICopyValue("https://example.com/resource-01", onCopy = copy)
        SelfUICopyValue("sk-demo-masked-024", onCopy = copy)
    } else {
        SelfUICodeBlock("export const ready = true;\nexport function greet(name: string) {\n  return `Hello, \${name}`;\n}", language = "src/Example.tsx", onCopy = copy)
    }
    copied?.let { Text("已复制到当前演示：$it") }
}

@Composable
internal fun AppShellFixture(stateId: String = "default") {
    var page by remember(stateId) { mutableStateOf(if (stateId == "members") "members" else "overview") }
    var drawer by remember { mutableStateOf(false) }
    fun open(next: String) { page = next; drawer = false }
    SelfUIAppShell(
        title = "Example", subtitle = "SelfUI / Android · 工作区概览",
        navigation = listOf(
            SelfUINavigationItem("overview", "概览", selected = page == "overview", onSelect = { open("overview") }),
            SelfUINavigationItem("members", "成员", selected = page == "members", onSelect = { open("members") }),
            SelfUINavigationItem("settings", "设置", disabled = true),
        ),
        account = SelfUIShellAccount("Ada", "本地演示", "维护者", onSelect = { open("account") }),
        navigationOpen = drawer,
        onNavigationOpenChange = { drawer = it },
        actions = { SelfUIButton("演示账号", variant = SelfUIButtonVariant.GHOST, onClick = { open("account") }) },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            when (page) {
                "members" -> { Text("工作区成员", fontSize = 24.sp); Text("共 3 位演示成员 · 权限与角色已同步") }
                "account" -> { Text("演示账号", fontSize = 24.sp); Text("Ada · 维护者 · 本地演示") }
                else -> { Text("工作区概览", fontSize = 24.sp); Text("当前工作区有 3 条演示记录。") }
            }
        }
    }
}
