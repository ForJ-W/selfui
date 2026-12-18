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
internal fun OverlayFixture(fixture: PreviewFixture, stateId: String = "default") {
    var open by remember(fixture, stateId) { mutableStateOf(stateId == "open") }
    var status by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.Select -> {
            val options = listOf(SelfUISelectOption("fast", "优先速度"), SelfUISelectOption("balanced", "均衡"), SelfUISelectOption("safe", "优先安全"))
            var selected by remember { mutableStateOf<String?>("balanced") }
            SelfUISelect(selected, options, { selected = it }, label = "运行策略", initialExpanded = (stateId == "open"))
            Text("当前值：${selected ?: "balanced"}")
        }
        PreviewFixture.DateField -> {
            var date by remember { mutableStateOf<Long?>(Instant.parse("2026-10-15T00:00:00Z").toEpochMilli()) }
            SelfUIDateField(date, { date = it }, label = "开始日期", initialOpen = (stateId == "open"))
            val formatted = date?.let {
                val local = Instant.ofEpochMilli(it).atOffset(ZoneOffset.UTC).toLocalDate()
                "已选择 ${local.year} 年 ${local.monthValue} 月 ${local.dayOfMonth} 日"
            } ?: "尚未选择日期"
            Text(formatted)
        }
        PreviewFixture.Dialog -> {
            fun dismiss() { open = false; status = "已关闭详情" }
            SelfUIButton("打开 Dialog", { open = true }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIDialog(open, ::dismiss, "编辑成员", description = "焦点会进入弹层，关闭后返回触发按钮。", footer = {
                SelfUIButton("取消", ::dismiss)
                SelfUIButton("保存", ::dismiss, variant = SelfUIButtonVariant.PRIMARY)
            }) { Text("版本 2.4 · 本地示例记录") }
        }
        PreviewFixture.ConfirmDialog -> {
            SelfUIButton("打开危险确认", { open = true }, variant = SelfUIButtonVariant.DANGER)
            SelfUIConfirmDialog(open, { next ->
                open = next
                if (!next && status != "示例成员已删除") status = "操作已取消"
            }, "删除示例成员？", "这个动作只会修改实验台中的本地状态。", { status = "示例成员已删除" }, confirmLabel = "确认删除", danger = true)
        }
        PreviewFixture.ActionMenu -> {
            var pinned by remember { mutableStateOf(false) }
            SelfUIActionMenu("更多操作", listOf(
                SelfUIActionItem("工作区操作", kind = SelfUIActionKind.LABEL),
                SelfUIActionItem("刷新", onSelect = { status = "已刷新" }),
                SelfUIActionItem("停用", disabled = true),
                SelfUIActionItem(kind = SelfUIActionKind.SEPARATOR),
                SelfUIActionItem("删除", danger = true, onSelect = { status = "已选择删除" }),
            ), triggerText = "•••", initialOpen = (stateId == "open"))
            Text("成员列表行")
        }
        else -> error("Not an overlay fixture: $fixture")
    }
    if (status.isNotEmpty()) Text(status)
}
