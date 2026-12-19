package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIAppShell
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICard
import dev.selfui.core.SelfUICodeBlock
import dev.selfui.core.SelfUICopyValue
import dev.selfui.core.SelfUIIconKind
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUINavigationItem
import dev.selfui.core.SelfUIPageHeader
import dev.selfui.core.SelfUIShellAccount
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun ClipboardFixture(fixture: PreviewFixture) {
    if (fixture == PreviewFixture.CopyValue) {
        Column(modifier = Modifier.widthIn(max = 700.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SelfUICopyValue("https://example.com/docs", label = "复制链接")
            SelfUICopyValue("ONE_TIME_TOKEN_DEMO_7J5H3K2M", secret = true)
        }
    } else {
        SelfUICodeBlock("export function Example() {\n  return <Button variant=\"primary\">保存</Button>;\n}", filename = "src/Example.tsx", language = "TSX", customActionLabel = "在编辑器中打开")
    }
}

@Composable
internal fun AppShellFixture(stateId: String = "default") {
    var page by remember(stateId) { mutableStateOf(if (stateId == "members") "members" else "overview") }
    var drawer by remember { mutableStateOf(false) }
    var signedOut by remember { mutableStateOf(false) }
    fun open(next: String) { page = next; drawer = false }
    SelfUIAppShell(
        title = "Example",
        navigation = listOf(
            SelfUINavigationItem("overview", "概览", selected = page == "overview", onSelect = { open("overview") }, icon = SelfUIIconKind.LayoutDashboard),
            SelfUINavigationItem("members", "成员", selected = page == "members", onSelect = { open("members") }, icon = SelfUIIconKind.Users),
            SelfUINavigationItem("settings", "设置", selected = page == "settings", onSelect = { open("settings") }, icon = SelfUIIconKind.Settings),
        ),
        account = SelfUIShellAccount("Example User", onSelect = { open("overview") }, onSignOut = { signedOut = !signedOut }),
        navigationOpen = drawer,
        onNavigationOpenChange = { drawer = it },
    ) {
        val currentLabel = when (page) {
            "members" -> "成员"
            "settings" -> "设置"
            else -> "概览"
        }
        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SelfUIPageHeader(title = "工作区概览", subtitle = "AppShell 只接收导航、账户和退出回调。")
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                SelfUICard(modifier = Modifier.weight(1f)) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        SelfUIBadge("运行正常", tone = SelfUITone.SUCCESS, dot = true)
                        Text("应用内容", color = SelfUIThemeColors.colorInk, fontSize = 15.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                        Text("主体 children 仍由宿主页面提供。", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                    }
                }
                SelfUIKeyValue(
                    modifier = Modifier.width(280.dp),
                    items = listOf(
                        SelfUIKeyValueItem("当前用户", "Example User"),
                        SelfUIKeyValueItem("导航状态", if (signedOut) "$currentLabel · 示例退出完成" else currentLabel),
                    ),
                )
            }
        }
    }
}
