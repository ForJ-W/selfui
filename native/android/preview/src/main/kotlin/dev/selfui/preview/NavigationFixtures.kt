package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.unit.dp
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIBreadcrumbItem
import dev.selfui.core.SelfUIBreadcrumbs
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICheckboxGroup
import dev.selfui.core.SelfUICheckboxOption
import dev.selfui.core.SelfUIErrorBoundary
import dev.selfui.core.SelfUINavGroup
import dev.selfui.core.SelfUIPageTransition
import dev.selfui.core.SelfUIPagination
import dev.selfui.core.SelfUIResourceItem
import dev.selfui.core.SelfUIResourceList
import dev.selfui.core.SelfUISegmentedControl
import dev.selfui.core.SelfUITabItem
import dev.selfui.core.SelfUITabs
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun NavigationFixture(fixture: PreviewFixture) {
    var value by remember { mutableStateOf("alpha") }
    var page by remember { mutableIntStateOf(1) }
    var active by remember { mutableStateOf(false) }
    var checked by remember { mutableStateOf(setOf("alpha")) }
    val options = listOf(SelfUITabItem("alpha", "概览"), SelfUITabItem("beta", "详情"))
    val section = if (value == "alpha") "概览" else "详情"
    when (fixture) {
        PreviewFixture.CheckboxGroup -> {
            SelfUICheckboxGroup(
                "同步范围", listOf(SelfUICheckboxOption("alpha", "项目说明"), SelfUICheckboxOption("beta", "变更历史"), SelfUICheckboxOption("locked", "系统日志", disabled = true)),
                checked, { checked = it }, description = "只更改本次演示的选项。",
            )
            Text("已选择 ${checked.size} 项")
        }
        PreviewFixture.Breadcrumbs -> {
            val crumbItems = if (active) {
                listOf(SelfUIBreadcrumbItem("工作区"))
            } else {
                listOf(
                    SelfUIBreadcrumbItem("工作区") { active = true },
                    SelfUIBreadcrumbItem("设计系统") { active = true },
                    SelfUIBreadcrumbItem("基础组件"),
                )
            }
            SelfUIBreadcrumbs(crumbItems)
        }
        PreviewFixture.Pagination -> {
            SelfUIPagination(page, 3, { page = it })
            Text("第 $page 页：演示项目 ${listOf("Alpha", "Beta", "Gamma")[page - 1]}")
        }
        PreviewFixture.NavGroup -> {
            SelfUINavGroup("工作区") {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    SelfUIButton("概览", { value = "alpha" })
                    SelfUIButton("详情", { value = "beta" })
                }
            }
            Text("当前：$section")
        }
        PreviewFixture.SegmentedControl -> {
            val segmentedOptions = listOf(
                SelfUITabItem("alpha", "概览"),
                SelfUITabItem("beta", "代码"),
                SelfUITabItem("gamma", "属性"),
            )
            val segmentedLabel = when (value) {
                "beta" -> "代码"
                "gamma" -> "属性"
                else -> "概览"
            }
            SelfUISegmentedControl(value, { value = it }, segmentedOptions, label = "显示模式")
            Text("当前：$segmentedLabel")
        }
        PreviewFixture.Tabs -> SelfUITabs(value, { value = it }, options + SelfUITabItem("locked", "不可选", disabled = true)) {
            Text("$section · 演示数据")
        }
        PreviewFixture.ResourceList -> {
            SelfUIResourceList(listOf(SelfUIResourceItem("alpha", "设计规范", "公共组件资料", "12 KB"), SelfUIResourceItem("beta", "部署记录", "只读演示报告", "8 KB")), onSelect = { value = it.id })
            Text("已选择：${if (value == "alpha") "设计规范" else "部署记录"}")
        }
        PreviewFixture.PageTransition -> {
            SelfUIButton("切换页面", { value = if (value == "alpha") "beta" else "alpha" })
            SelfUIPageTransition(value) { Text("$section · 演示页面") }
        }
        PreviewFixture.ErrorBoundary -> {
            SelfUIButton("模拟失败", { active = true })
            SelfUIErrorBoundary(active, onRetry = { active = false }) { SelfUIBadge("工作区正常", tone = SelfUITone.SUCCESS) }
        }
        else -> error("Not a navigation fixture: $fixture")
    }
}
