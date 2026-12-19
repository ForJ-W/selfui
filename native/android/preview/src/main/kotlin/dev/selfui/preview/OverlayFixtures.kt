package dev.selfui.preview

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.SelfUIActionItem
import dev.selfui.core.SelfUIActionKind
import dev.selfui.core.SelfUIActionMenu
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIConfirmDialog
import dev.selfui.core.SelfUIDateField
import dev.selfui.core.SelfUIDialog
import dev.selfui.core.SelfUISelect
import dev.selfui.core.SelfUISelectOption
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUITokens
import java.time.Instant
import java.time.ZoneOffset

@Composable
internal fun OverlayFixture(fixture: PreviewFixture, stateId: String = "default") {
    var open by remember(fixture, stateId) { mutableStateOf(stateId == "open") }
    var status by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.Select -> Column(modifier = Modifier.width(260.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val options = listOf(SelfUISelectOption("fast", "优先速度"), SelfUISelectOption("balanced", "均衡"), SelfUISelectOption("safe", "优先安全"))
            var selected by remember { mutableStateOf<String?>("balanced") }
            SelfUISelect(selected, options, { selected = it }, label = "运行策略", initialExpanded = (stateId == "open"))
            Text("当前值：${selected ?: "balanced"}", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.DateField -> Column(modifier = Modifier.width(260.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            var date by remember { mutableStateOf<Long?>(Instant.parse("2026-10-15T00:00:00Z").toEpochMilli()) }
            SelfUIDateField(date, { date = it }, label = "开始日期", initialOpen = (stateId == "open"))
            Text("点日历图标或直接键入", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
            val formatted = date?.let {
                val local = Instant.ofEpochMilli(it).atOffset(ZoneOffset.UTC).toLocalDate()
                "已选择 ${local.year} 年 ${local.monthValue} 月 ${local.dayOfMonth} 日"
            } ?: "尚未选择日期"
            Text(formatted, color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.Dialog -> {
            fun dismiss() { open = false }
            SelfUIButton("打开 Dialog", { open = true }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIDialog(open, ::dismiss, "编辑成员", description = "焦点会进入弹层，关闭后返回触发按钮。", footer = {
                SelfUIButton("取消", ::dismiss)
                SelfUIButton("保存", { dismiss(); status = "示例已保存" }, variant = SelfUIButtonVariant.PRIMARY)
            }) { Text("Dialog 负责焦点陷阱、Escape、遮罩和 aria 标题，内容与行为由宿主提供。") }
        }
        PreviewFixture.ConfirmDialog -> {
            SelfUIButton("打开危险确认", { open = true }, variant = SelfUIButtonVariant.DANGER)
            SelfUIConfirmDialog(open, { open = it }, "删除示例成员？", "这个动作只会修改实验台中的本地状态。", { status = "示例成员已删除" }, confirmLabel = "确认删除", danger = true)
        }
        PreviewFixture.ActionMenu -> {
            val shape = RoundedCornerShape(SelfUITokens.radiusCard)
            Row(
                modifier = Modifier
                    .width(360.dp)
                    .clip(shape)
                    .background(SelfUIThemeColors.colorSurface)
                    .border(1.dp, SelfUIThemeColors.colorLine, shape)
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("成员列表行", color = SelfUIThemeColors.colorInk, fontSize = 14.sp)
                SelfUIActionMenu("更多操作", listOf(
                    SelfUIActionItem("刷新", onSelect = { }),
                    SelfUIActionItem("停用", disabled = true),
                    SelfUIActionItem("删除", danger = true, onSelect = { }),
                ), triggerText = "•••", initialOpen = (stateId == "open"))
            }
        }
        else -> error("Not an overlay fixture: $fixture")
    }
    if (status.isNotEmpty()) Text(status, color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
}
