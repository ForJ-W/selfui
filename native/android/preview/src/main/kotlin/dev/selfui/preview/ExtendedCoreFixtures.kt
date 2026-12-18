package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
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
import dev.selfui.core.SelfUITag
import dev.selfui.core.SelfUITextField
import dev.selfui.core.SelfUITextarea
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.SelfUITimeline
import dev.selfui.core.SelfUITimelineItem
import dev.selfui.core.SelfUIToolbar
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUILoadingState
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun AuthLayoutFixture() {
    var user by remember { mutableStateOf("demo") }
    var secret by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf("") }
    SelfUIAuthLayout(
        title = "登录 Example",
        subtitle = "SelfUI · Android 原生认证",
        footer = { Text("支持密码登录与统一 OIDC 身份源跳转", color = SelfUIThemeColors.colorMuted) },
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SelfUITextField(user, { user = it }, "用户名")
            SelfUIPasswordInput(secret, { secret = it }, label = "密码")
            SelfUIButton(
                "登录",
                { submitted = if (user.isBlank()) "请输入用户名。" else "已提交演示账号：$user" },
                modifier = Modifier.fillMaxWidth(),
                variant = SelfUIButtonVariant.PRIMARY,
            )
            if (submitted.isNotEmpty()) Text(submitted, color = SelfUIThemeColors.colorMuted)
        }
    }
}

@Composable
internal fun ExtendedCoreFixture(fixture: PreviewFixture, stateId: String = "default") {
    var text by remember(fixture, stateId) {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.Textarea -> "示例内容"
                PreviewFixture.Field -> "workspace"
                PreviewFixture.PasswordInput -> "SelfUI-demo"
                else -> ""
            },
        )
    }
    var active by remember(fixture, stateId) { mutableStateOf(stateId == "visible") }
    var step by remember { mutableIntStateOf(1) }
    var loading by remember(fixture, stateId) {
        mutableStateOf(
            when (stateId) {
                "loading" -> SelfUILoadingState.LOADING
                "error" -> SelfUILoadingState.ERROR
                else -> SelfUILoadingState.SUCCESS
            },
        )
    }
    val update: (String) -> Unit = { text = it.take(128) }
    when (fixture) {
        PreviewFixture.Textarea -> {
            SelfUITextarea(text, update, label = "多行内容", placeholder = "输入说明", minLines = 3)
        }
        PreviewFixture.Field -> {
            SelfUITextField(text, update, label = "工作区名称", description = "支持英文和中文", keyboardOptions = editorOptions)
            SelfUITextField("not-a-url", {}, label = "回调地址", error = "请输入独立的 HTTPS 回调路径", keyboardOptions = editorOptions)
        }
        PreviewFixture.SearchField -> {
            SelfUISearchField(text, update, placeholder = "搜索成员")
            Text(if (text.isEmpty()) "输入关键词开始搜索" else "搜索：$text", color = SelfUIThemeColors.colorMuted)
        }
        PreviewFixture.Card -> SelfUICard(
            title = "生产环境",
            description = "API 服务核心集群",
            actions = { SelfUIButton(if (active) "收起" else "查看", { active = !active }) },
            footer = { Text("过去 24 小时可用性 99.99%", color = SelfUIThemeColors.colorMuted) },
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIBadge("运行中", tone = SelfUITone.SUCCESS, dot = true)
                SelfUITag("API", tone = SelfUITone.NEUTRAL)
                SelfUITag("v2", tone = SelfUITone.INFO)
            }
        }
        PreviewFixture.PageHeader -> SelfUIPageHeader(
            title = "团队与权限",
            subtitle = "管理团队访问权限与发布配置",
            eyebrow = "WORKSPACE",
            onBack = { active = !active },
            actions = { SelfUIButton("邀请成员", { active = !active }, variant = SelfUIButtonVariant.PRIMARY) },
        )
        PreviewFixture.Toolbar -> SelfUIToolbar(
            content = { Text(if (active) "已开启筛选" else "筛选与检索") },
            actions = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("筛选", { active = !active })
                    SelfUIButton("＋ 添加", { active = false }, variant = SelfUIButtonVariant.PRIMARY)
                }
            },
        )
        PreviewFixture.LoadingRows -> {
            SelfUILoadingRows(rows = 3)
        }
        PreviewFixture.ErrorNotice -> {
            if (active) {
                SelfUIBadge("已恢复", tone = SelfUITone.SUCCESS)
                SelfUIButton("重现错误", { active = false })
            } else SelfUIErrorNotice(message = "示例请求失败，重试不会连接真实服务。", onRetry = { active = true })
        }
        PreviewFixture.Timeline -> SelfUITimeline(listOf(
            SelfUITimelineItem("构建镜像", "通过基础检查", "10:20", SelfUITone.SUCCESS),
            SelfUITimelineItem("推送镜像", "已同步至制品库", "10:22", SelfUITone.SUCCESS),
            SelfUITimelineItem("切换生产流量", "正在灰度观察", "10:24", SelfUITone.INFO),
            SelfUITimelineItem("完成验收", "等待发布确认"),
        ))
        PreviewFixture.CapabilityStatusList -> SelfUICapabilityStatusList(listOf(
            SelfUICapabilityStatus("runtime:docker", "OK", SelfUITone.SUCCESS),
            SelfUICapabilityStatus("network:bridge", "DEGRADED", SelfUITone.WARNING),
            SelfUICapabilityStatus("transport:secure-tunnel", "UNAVAILABLE", SelfUITone.DANGER),
        ))
        PreviewFixture.Table -> {
            SelfUITable(
                caption = "资源状态示例",
                columns = listOf(
                    SelfUITableColumn("name", "名称", 110.dp),
                    SelfUITableColumn("region", "说明", 140.dp),
                    SelfUITableColumn("status", "状态", 90.dp),
                ),
                rows = listOf(
                    SelfUITableRow(mapOf("name" to "主节点", "region" to "ap-southeast-1", "status" to "正常")),
                    SelfUITableRow(mapOf("name" to "副本节点", "region" to "ap-northeast-1", "status" to "同步中")),
                ),
            )
        }
        PreviewFixture.AuthDivider -> {
            SelfUIButton("使用密码登录", { active = false }, variant = SelfUIButtonVariant.PRIMARY)
            SelfUIAuthDivider(label = "或")
            SelfUIButton("使用单点登录", { active = true })
        }
        PreviewFixture.PasswordInput -> {
            SelfUIPasswordInput(text, update, label = "密码", initialVisible = active)
        }
        PreviewFixture.AuthProgress -> {
            SelfUIAuthProgress(step, 3, label = "正在连接身份服务 · 步骤 $step / 3")
            SelfUIButton("使用本地登录", { step = step % 3 + 1 })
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
                Text("查询状态：成功 · 示例数据：3 条记录")
            }
        }
        else -> NavigationFixture(fixture, stateId)
    }
}
