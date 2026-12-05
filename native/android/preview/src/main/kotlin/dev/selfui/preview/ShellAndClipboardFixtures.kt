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
        SelfUICopyValue("selfui-demo:release-024", onCopy = copy)
    } else {
        SelfUICodeBlock("const release = {\n  version: \"2.4\", ready: true\n};", language = "JavaScript", onCopy = copy)
    }
    Text(copied?.let { "已复制到当前演示：\n$it" } ?: "尚未复制。内容只会复制到当前演示，不会写入系统剪贴板。")
}

@Composable
internal fun AppShellFixture() {
    var page by remember { mutableStateOf("overview") }
    var drawer by remember { mutableStateOf(false) }
    fun open(next: String) { page = next; drawer = false }
    SelfUIAppShell(
        title = "发布工作区", subtitle = "SelfUI / Android · AppShell",
        navigation = listOf(
            SelfUINavigationItem("overview", "项目", selected = page == "overview", onSelect = { open("overview") }),
            SelfUINavigationItem("releases", "发布", selected = page == "releases", onSelect = { open("releases") }),
            SelfUINavigationItem("settings", "设置", disabled = true),
        ),
        account = SelfUIShellAccount("Ada", "本地演示", "维护者", onSelect = { open("account") }),
        navigationOpen = drawer,
        onNavigationOpenChange = { drawer = it },
        actions = { SelfUIButton("演示账号", variant = SelfUIButtonVariant.GHOST, onClick = { open("account") }) },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            when (page) {
                "releases" -> { Text("发布记录", fontSize = 24.sp); Text("版本 2.4 · 审核通过 · 演示数据") }
                "account" -> { Text("演示账号", fontSize = 24.sp); Text("Ada · 维护者 · 本地演示") }
                else -> { Text("项目概览", fontSize = 24.sp); Text("当前工作区有 3 条演示记录。") }
            }
        }
    }
}
