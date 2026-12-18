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
internal fun NavigationFixture(fixture: PreviewFixture, stateId: String = "default") {
    var value by remember(fixture, stateId) {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.Tabs -> if (stateId == "access") "access" else "details"
                PreviewFixture.SegmentedControl -> if (stateId == "active") "active" else "details"
                PreviewFixture.PageTransition -> if (stateId == "step-2") "step-2" else "step-1"
                else -> "alpha"
            },
        )
    }
    var page by remember(fixture, stateId) { mutableIntStateOf(if (stateId == "page-3") 3 else 2) }
    var active by remember(fixture, stateId) { mutableStateOf(stateId == "failed") }
    var checked by remember(fixture, stateId) {
        mutableStateOf(if (stateId == "multi") setOf("email", "webhook") else setOf("email"))
    }
    val options = listOf(SelfUITabItem("details", "详情"), SelfUITabItem("access", "访问"))
    when (fixture) {
        PreviewFixture.CheckboxGroup -> {
            SelfUICheckboxGroup(
                "通知方式",
                listOf(
                    SelfUICheckboxOption("email", "邮件", "接收安全告警与发布摘要"),
                    SelfUICheckboxOption("webhook", "Webhook", "向内部事件总线推送事件"),
                    SelfUICheckboxOption("sms", "短信", "暂未启用", disabled = true),
                ),
                checked, { checked = it }, description = "已选择 ${checked.size} 项",
            )
        }
        PreviewFixture.Breadcrumbs -> {
            val crumbItems = if (active) {
                listOf(SelfUIBreadcrumbItem("资源"))
            } else {
                listOf(
                    SelfUIBreadcrumbItem("资源") { active = true },
                    SelfUIBreadcrumbItem("当前目录"),
                )
            }
            SelfUIBreadcrumbs(crumbItems)
            Text(if (active) "已返回根目录" else "当前目录")
        }
        PreviewFixture.Pagination -> {
            SelfUIPagination(page, 12, { page = it })
            Text("共 118 条 · 第 $page / 12 页")
        }
        PreviewFixture.NavGroup -> {
            SelfUINavGroup("基础组件", initiallyExpanded = (stateId != "collapsed")) {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    SelfUIButton("概览", { value = "alpha" })
                    SelfUIButton("成员", { value = "beta" })
                    SelfUIButton("设置", { value = "gamma" })
                }
            }
            Text("查看全部分类 · @selfui/core")
        }
        PreviewFixture.SegmentedControl -> {
            val segmentedOptions = listOf(
                SelfUITabItem("details", "全部"),
                SelfUITabItem("active", "有效"),
                SelfUITabItem("disabled", "不可用", disabled = true),
            )
            SelfUISegmentedControl(value, { value = it }, segmentedOptions, label = "资源状态")
        }
        PreviewFixture.Tabs -> SelfUITabs(value, { value = it }, options) {
            Text(if (value == "access") "https://example.com/resource-01" else "标识：resource-01 · 状态：正常")
        }
        PreviewFixture.ResourceList -> {
            SelfUIResourceList(
                listOf(
                    SelfUIResourceItem("alpha", "API 网关", "核心网关节点", "正常"),
                    SelfUIResourceItem("beta", "主数据库", "高可用主从集群", "正常"),
                    SelfUIResourceItem("gamma", "对象存储", "静态资产存储", "就绪"),
                ),
                onSelect = { value = it.id },
            )
        }
        PreviewFixture.PageTransition -> {
            SelfUIButton("播放切换动画", { value = if (value == "step-1") "step-2" else "step-1" })
            SelfUIPageTransition(value) {
                SelfUIBadge(if (value == "step-2") "第 2 次进入" else "第 1 次进入", tone = SelfUITone.INFO)
            }
        }
        PreviewFixture.ErrorBoundary -> {
            SelfUIButton("触发渲染错误", { active = true })
            SelfUIErrorBoundary(active, onRetry = { active = false }) { SelfUIBadge("工作区正常", tone = SelfUITone.SUCCESS) }
        }
        else -> error("Not a navigation fixture: $fixture")
    }
}
