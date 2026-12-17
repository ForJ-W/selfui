package dev.selfui.preview

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import dev.selfui.core.SelfUIActionItem
import dev.selfui.core.SelfUIActionKind
import dev.selfui.core.SelfUIActionMenu
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIConfirmDialog
import dev.selfui.core.SelfUIDateField
import dev.selfui.core.SelfUIDialog
import dev.selfui.core.SelfUISelect
import dev.selfui.core.SelfUISelectOption
import dev.selfui.core.generated.SelfUIButtonVariant
import java.time.Instant
import java.time.ZoneOffset

@Composable
internal fun OverlayFixture(fixture: PreviewFixture) {
    var open by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.Select -> {
            val options = listOf(SelfUISelectOption("fast", "优先速度"), SelfUISelectOption("balanced", "均衡"), SelfUISelectOption("safe", "优先安全"))
            var selected by remember { mutableStateOf<String?>("balanced") }
            SelfUISelect(selected, options, { selected = it }, label = "运行策略")
            Text("当前值：${selected ?: "balanced"}")
        }
        PreviewFixture.DateField -> {
            var date by remember { mutableStateOf<Long?>(Instant.parse("2026-10-15T00:00:00Z").toEpochMilli()) }
            SelfUIDateField(date, { date = it }, label = "开始日期")
            val formatted = date?.let {
                val local = Instant.ofEpochMilli(it).atOffset(ZoneOffset.UTC).toLocalDate()
                "已选择 ${local.year} 年 ${local.monthValue} 月 ${local.dayOfMonth} 日"
            } ?: "尚未选择日期"
            Text(formatted)
        }
        PreviewFixture.Dialog -> {
            fun dismiss() { open = false; status = "已关闭详情" }
            SelfUIButton("打开详情", { open = true })
            SelfUIDialog(open, ::dismiss, "发布详情", description = "工作区 · 演示内容", footer = {
                SelfUIButton("关闭详情", ::dismiss)
            }) { Text("版本 2.4 · 只读演示记录") }
        }
        PreviewFixture.ConfirmDialog -> {
            SelfUIButton("移除示例", { open = true }, variant = SelfUIButtonVariant.DANGER)
            SelfUIConfirmDialog(open, { next ->
                open = next
                if (!next && status != "已移除示例") status = "操作已取消"
            }, "移除这条记录？", "仅影响当前预览，不会删除任何真实数据。", { status = "已移除示例" }, confirmLabel = "移除", danger = true)
            SelfUIButton("重置示例", { status = "记录仍保留" }, enabled = status == "已移除示例")
        }
        PreviewFixture.ActionMenu -> {
            var pinned by remember { mutableStateOf(false) }
            SelfUIActionMenu("演示操作", listOf(
                SelfUIActionItem("工作区操作", kind = SelfUIActionKind.LABEL),
                SelfUIActionItem("查看详情", onSelect = { status = "已查看详情" }),
                SelfUIActionItem(kind = SelfUIActionKind.SEPARATOR),
                SelfUIActionItem("固定记录", kind = SelfUIActionKind.CHECKBOX, checked = pinned, onCheckedChange = { pinned = it }),
                SelfUIActionItem("仅管理员可用", disabled = true),
            ), triggerText = "更多操作")
            Text(if (pinned) "记录已固定" else "记录未固定")
        }
        else -> error("Not an overlay fixture: $fixture")
    }
    if (status.isNotEmpty()) Text(status)
}
