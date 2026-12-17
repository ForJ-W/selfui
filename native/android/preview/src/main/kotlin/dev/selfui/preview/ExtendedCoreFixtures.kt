package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import dev.selfui.core.SelfUIAuthDivider
import dev.selfui.core.SelfUIAuthError
import dev.selfui.core.SelfUIAuthLayout
import dev.selfui.core.SelfUIAuthProgress
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUICapabilityStatus
import dev.selfui.core.SelfUICapabilityStatusList
import dev.selfui.core.SelfUICard
import dev.selfui.core.SelfUIErrorNotice
import dev.selfui.core.SelfUIField
import dev.selfui.core.SelfUILoadState
import dev.selfui.core.SelfUILoadingRows
import dev.selfui.core.SelfUIPageHeader
import dev.selfui.core.SelfUIPasswordInput
import dev.selfui.core.SelfUISearchField
import dev.selfui.core.SelfUITable
import dev.selfui.core.SelfUITableColumn
import dev.selfui.core.SelfUITableRow
import dev.selfui.core.SelfUITextField
import dev.selfui.core.SelfUITextarea
import dev.selfui.core.SelfUITimeline
import dev.selfui.core.SelfUITimelineItem
import dev.selfui.core.SelfUIToolbar
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUILoadingState
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun AuthLayoutFixture() {
    var accepted by remember { mutableStateOf(false) }
    SelfUIAuthLayout(title = "预览工作区", subtitle = "SelfUI · Android", footer = { Text("仅在当前预览运行") }) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(if (accepted) "已进入演示工作区" else "查看登录布局的内容和页脚插槽。")
            SelfUIButton(if (accepted) "返回" else "继续演示", { accepted = !accepted }, variant = SelfUIButtonVariant.PRIMARY)
        }
    }
}

@Composable
internal fun ExtendedCoreFixture(fixture: PreviewFixture) {
    var text by remember {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.Textarea -> "本次更新优化了表单尺寸与深浅色主题对比度。"
                PreviewFixture.Field -> "workspace"
                else -> ""
            },
        )
    }
    var active by remember { mutableStateOf(false) }
    var step by remember { mutableIntStateOf(1) }
    var loading by remember { mutableStateOf(SelfUILoadingState.LOADING) }
    val update: (String) -> Unit = { text = it.take(128) }
    when (fixture) {
        PreviewFixture.Textarea -> {
            SelfUITextarea(text, update, label = "发布说明", placeholder = "输入说明", minLines = 4)
            Text("${text.length}/128")
        }
        PreviewFixture.Field -> {
            SelfUIField(label = "工作区名称", hint = "支持英文和中文", required = true) {
                OutlinedTextField(text, update, modifier = Modifier.fillMaxWidth(), singleLine = true, keyboardOptions = editorOptions)
            }
            SelfUIField(label = "回调地址", error = "请输入独立的 HTTPS 回调路径") {
                OutlinedTextField("not-a-url", {}, modifier = Modifier.fillMaxWidth(), singleLine = true, keyboardOptions = editorOptions)
            }
        }
        PreviewFixture.SearchField -> {
            val names = listOf("Alpha", "Beta", "Gamma")
            SelfUISearchField(text, update, placeholder = "搜索组件或工具")
            val matches = names.filter { it.contains(text, ignoreCase = true) }
            Text(if (matches.isEmpty()) "没有匹配结果" else matches.joinToString(" · "))
        }
        PreviewFixture.Card -> SelfUICard(title = "演示工作区", description = "展示标题、内容和底部操作。", actions = {
            SelfUIButton(if (active) "收起详情" else "展开详情", { active = !active })
        }) { Text(if (active) "环境：预览 · 区域：华东" else "当前有 3 个项目。") }
        PreviewFixture.PageHeader -> SelfUIPageHeader(
            title = if (active) "工作区概览" else "项目详情", subtitle = "本地样例", onBack = { active = true },
            actions = { SelfUIButton("查看详情", { active = false }) },
        )
        PreviewFixture.Toolbar -> SelfUIToolbar(
            content = { Text(if (active) "仅显示已启用" else "显示全部项目") },
            actions = { SelfUIButton("切换筛选", { active = !active }) },
        )
        PreviewFixture.LoadingRows -> {
            SelfUIButton(if (active) "显示加载骨架" else "完成加载", { active = !active })
            if (active) SelfUIBadge("示例数据已加载", tone = SelfUITone.SUCCESS) else SelfUILoadingRows(rows = 3)
        }
        PreviewFixture.ErrorNotice -> {
            if (active) {
                SelfUIBadge("已恢复", tone = SelfUITone.SUCCESS)
                SelfUIButton("重现错误", { active = false })
            } else SelfUIErrorNotice(message = "示例请求暂不可用。", onRetry = { active = true })
        }
        PreviewFixture.Timeline -> SelfUITimeline(listOf(
            SelfUITimelineItem("校验输入", "已通过", "10:20", SelfUITone.SUCCESS),
            SelfUITimelineItem("生成报告", "正在处理", "10:24", SelfUITone.INFO),
            SelfUITimelineItem("人工确认", "等待检查"),
        ))
        PreviewFixture.CapabilityStatusList -> SelfUICapabilityStatusList(listOf(
            SelfUICapabilityStatus("本地存储", "就绪", SelfUITone.SUCCESS),
            SelfUICapabilityStatus("演示队列", "待确认", SelfUITone.WARNING),
            SelfUICapabilityStatus("外部服务", "不可用", SelfUITone.DANGER),
        ))
        PreviewFixture.Table -> {
            SelfUITable(
                columns = listOf(SelfUITableColumn("name", "项目", 124.dp), SelfUITableColumn("status", "状态", 96.dp)),
                rows = listOf(SelfUITableRow(mapOf("name" to "Alpha", "status" to "就绪")), SelfUITableRow(mapOf("name" to "Beta", "status" to "待确认"))),
            )
        }
        PreviewFixture.AuthDivider -> {
            SelfUIButton("演示密码登录", { active = false })
            SelfUIAuthDivider(label = "或")
            SelfUIButton("演示身份源", { active = true })
            Text(if (active) "选择：身份源" else "选择：密码")
        }
        PreviewFixture.PasswordInput -> {
            SelfUIPasswordInput(text, update, label = "演示密码", error = if (active && text.length < 8) "至少 8 个字符" else null)
            Text("仅使用测试数据，不要输入真实密码。")
            SelfUIButton("本地校验", { active = true })
            if (active && text.length >= 8) SelfUIBadge("示例格式正确", tone = SelfUITone.SUCCESS)
        }
        PreviewFixture.AuthProgress -> {
            SelfUIAuthProgress(step, 3, label = "验证步骤 $step / 3")
            SelfUIButton(if (step == 3) "重新开始" else "下一步", { step = step % 3 + 1 })
        }
        PreviewFixture.AuthError -> {
            if (active) {
                SelfUIBadge("可以重新登录", tone = SelfUITone.SUCCESS)
                SelfUIButton("重现错误", { active = false })
            } else SelfUIAuthError(message = "演示凭据不匹配。", onRetry = { active = true })
        }
        PreviewFixture.LoadState -> {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIButton("加载", { loading = SelfUILoadingState.LOADING })
                SelfUIButton("成功", { loading = SelfUILoadingState.SUCCESS })
                SelfUIButton("失败", { loading = SelfUILoadingState.ERROR })
            }
            SelfUILoadState(loading, error = "演示任务未完成。", onRetry = { loading = SelfUILoadingState.SUCCESS }) {
                Text("已加载示例项目 Alpha。")
            }
        }
        else -> NavigationFixture(fixture)
    }
}
