package dev.selfui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIBreadcrumbItem
import dev.selfui.core.SelfUIBreadcrumbs
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICheckboxGroup
import dev.selfui.core.SelfUICheckboxOption
import dev.selfui.core.SelfUICopyValue
import dev.selfui.core.SelfUIErrorBoundary
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
import dev.selfui.core.SelfUINavGroup
import dev.selfui.core.SelfUIPageTransition
import dev.selfui.core.SelfUIPagination
import dev.selfui.core.SelfUIResourceItem
import dev.selfui.core.SelfUIResourceList
import dev.selfui.core.SelfUISegmentedControl
import dev.selfui.core.SelfUISurface
import dev.selfui.core.SelfUITabItem
import dev.selfui.core.SelfUITabs
import dev.selfui.core.SelfUITextField
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITokens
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
                    SelfUICheckboxOption("email", "邮件", "发送到账户当前邮箱。"),
                    SelfUICheckboxOption("webhook", "Webhook", "推送到自定义 HTTPS 地址。"),
                    SelfUICheckboxOption("sms", "短信", disabled = true),
                ),
                checked, { checked = it }, description = "可以选择多种渠道。", required = true,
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
            Text(if (active) "已返回根目录" else "当前目录", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.Pagination -> {
            SelfUIPagination(page, 12, { page = it }, pageSize = 10, totalItems = 118)
        }
        PreviewFixture.NavGroup -> {
            SelfUINavGroup("基础组件", meta = "@selfui/core", count = 3, overviewLabel = "查看全部分类", initiallyExpanded = (stateId != "collapsed")) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    listOf("概览", "成员", "设置").forEach { name ->
                        SelfUIButton(name, { value = name }, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL)
                    }
                }
            }
            Text("整行都能展开收起；进入「基础组件」这一层的是面板第一行。", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.SegmentedControl -> {
            val segmentedOptions = listOf(
                SelfUITabItem("details", "全部"),
                SelfUITabItem("active", "有效"),
                SelfUITabItem("disabled", "不可用", disabled = true),
            )
            SelfUISegmentedControl(value, { value = it }, segmentedOptions, label = null)
        }
        PreviewFixture.Tabs -> SelfUITabs(value, { value = it }, options) {
            if (value == "access") {
                SelfUICopyValue("https://example.com/resource-01", label = "复制链接")
            } else {
                SelfUIKeyValue(listOf(
                    SelfUIKeyValueItem("标识", "resource-01"),
                    SelfUIKeyValueItem("状态", "正常", badgeTone = SelfUITone.SUCCESS, badgeDot = true),
                ))
            }
        }
        PreviewFixture.ResourceList -> {
            SelfUIResourceList(
                listOf(
                    SelfUIResourceItem("gateway", "API 网关", "ap-southeast-1", "运行中", badgeTone = SelfUITone.SUCCESS, tagText = "公开入口", tagTone = SelfUITone.INFO, statusDot = true, actionLabel = "管理", showAvatar = false),
                    SelfUIResourceItem("db", "主数据库", "8 vCPU · 32 GB", "维护中", badgeTone = SelfUITone.WARNING, tagText = "内部", tagTone = SelfUITone.NEUTRAL, statusDot = true, actionLabel = "查看", showAvatar = false),
                    SelfUIResourceItem("storage", "对象存储", "1.8 TB / 5 TB", "同步中", badgeTone = SelfUITone.INFO, tagText = "归档", tagTone = SelfUITone.NEUTRAL, statusDot = true, actionLabel = "详情", showAvatar = false),
                ),
                onSelect = { value = it.id },
            )
        }
        PreviewFixture.PageTransition -> {
            SelfUIButton("播放切换动画", { value = if (value == "step-1") "step-2" else "step-1" }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIPageTransition(value) {
                val cardShape = RoundedCornerShape(12.dp)
                Box(
                    modifier = Modifier
                        .widthIn(max = 600.dp)
                        .fillMaxWidth()
                        .heightIn(min = 132.dp)
                        .shadow(10.dp, cardShape, ambientColor = Color(0x1414213D), spotColor = Color(0x1414213D), clip = false)
                        .clip(cardShape)
                        .background(
                            Brush.linearGradient(
                                colors = listOf(SelfUIThemeColors.colorSurface, SelfUIThemeColors.colorAccentSoft),
                                start = androidx.compose.ui.geometry.Offset(0f, 900f),
                                end = androidx.compose.ui.geometry.Offset(900f, 0f),
                            ),
                        )
                        .border(1.dp, SelfUIThemeColors.colorLine, cardShape)
                        .padding(22.dp),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        SelfUIBadge(if (value == "step-2") "第 2 次进入" else "第 1 次进入", tone = SelfUITone.INFO)
                        Text("页面内容已切换", color = SelfUIThemeColors.colorInk, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                        Text("transitionKey 变化时只重放视觉过渡，不接管路由状态。", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
                    }
                }
            }
        }
        PreviewFixture.ErrorBoundary -> {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("点击后子组件会抛出渲染错误，由 ErrorBoundary 显示恢复界面。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontUi)
                SelfUIErrorBoundary(active, onRetry = { active = false }) {
                    SelfUITextField("子组件渲染正常", {}, label = "安全内容", readOnly = true)
                }
                if (!active) {
                    SelfUIButton("触发渲染错误", { active = true }, variant = SelfUIButtonVariant.DANGER)
                }
            }
        }
        else -> error("Not a navigation fixture: $fixture")
    }
}
