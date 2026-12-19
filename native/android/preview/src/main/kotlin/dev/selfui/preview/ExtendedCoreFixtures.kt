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
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
import dev.selfui.core.SelfUIIcon
import dev.selfui.core.SelfUIIconKind
import dev.selfui.core.SelfUIInlineAlert
import dev.selfui.core.SelfUIKeyValue
import dev.selfui.core.SelfUIKeyValueItem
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
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUILoadingState
import dev.selfui.core.generated.SelfUITokens
import dev.selfui.core.generated.SelfUITone

@Composable
internal fun AuthLayoutFixture() {
    var user by remember { mutableStateOf("") }
    var secret by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf("") }
    SelfUIAuthLayout(
        title = "登录 Example",
        brandName = "Example",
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
            SelfUITextarea(text, update)
        }
        PreviewFixture.Field -> Column(
            modifier = Modifier.widthIn(max = 280.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            SelfUITextField(text, update, label = "工作区名称", description = "支持英文和中文", keyboardOptions = editorOptions)
            SelfUIInlineAlert(message = "错误态示例：下方值故意无效，用于展示 HTTPS 路径校验提示。", tone = SelfUITone.WARNING)
            SelfUITextField("not-a-url", {}, label = "回调地址", error = "请输入独立的 HTTPS 回调路径", keyboardOptions = editorOptions)
        }
        PreviewFixture.SearchField -> {
            SelfUISearchField(text, update, placeholder = "搜索成员", modifier = Modifier.width(260.dp))
            Text(if (text.isEmpty()) "输入关键词开始搜索" else "搜索：$text", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.Card -> SelfUICard(
            title = "生产环境",
            description = "Asia / Shanghai · 最近更新于 2 分钟前",
            status = { SelfUIBadge("运行中", tone = SelfUITone.SUCCESS, dot = true) },
            tags = {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    SelfUITag("API", tone = SelfUITone.INFO, size = SelfUIControlSize.SMALL)
                    SelfUITag("v2", tone = SelfUITone.NEUTRAL, size = SelfUIControlSize.SMALL)
                }
            },
            actions = { SelfUIButton("查看", { active = !active }, size = SelfUIControlSize.SMALL) },
            footer = { Text("过去 24 小时可用性 99.99%", color = SelfUIThemeColors.colorMuted) },
        ) {
            Text("卡片正文可组合任意 SelfUI 内容，状态、标签和操作分别保持独立语义。", color = SelfUIThemeColors.colorInk)
        }
        PreviewFixture.PageHeader -> SelfUIPageHeader(
            title = "工作区成员",
            subtitle = "管理团队成员、角色和访问状态。",
            eyebrow = "WORKSPACE",
            actions = { SelfUIButton("邀请成员", { active = !active }, variant = SelfUIButtonVariant.PRIMARY) },
        )
        PreviewFixture.Toolbar -> SelfUIToolbar(
            modifier = Modifier.widthIn(max = 780.dp),
            content = { SelfUISearchField(text, update, placeholder = "搜索成员", modifier = Modifier.width(240.dp)) },
            actions = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("筛选", { active = !active })
                    SelfUIButton("添加", { active = false }, variant = SelfUIButtonVariant.PRIMARY, leadingIcon = { SelfUIIcon(SelfUIIconKind.Plus, size = 15.dp, tint = SelfUIThemeColors.colorOnAccent) })
                }
            },
        )
        PreviewFixture.LoadingRows -> {
            SelfUILoadingRows(rows = 4)
            Text("aria-label：正在加载示例成员", color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
        }
        PreviewFixture.ErrorNotice -> {
            if (active) {
                SelfUIBadge("已恢复", tone = SelfUITone.SUCCESS)
                SelfUIButton("切换错误状态", { active = false })
            } else {
                SelfUIErrorNotice(message = "示例请求失败，重试不会连接真实服务。", onRetry = { active = true })
                SelfUIButton("切换错误状态", { active = true })
            }
        }
        PreviewFixture.Timeline -> SelfUITimeline(listOf(
            SelfUITimelineItem("构建镜像", "commit 82ad37c · linux/amd64", "10:20", SelfUITone.SUCCESS),
            SelfUITimelineItem("推送镜像", "镜像已推送到私有注册表。", "10:22", SelfUITone.SUCCESS),
            SelfUITimelineItem("切换生产流量", "正在验证健康检查和真实请求。", "10:24", SelfUITone.INFO, actionLabel = "查看日志", onAction = {}),
            SelfUITimelineItem("完成验收"),
        ))
        PreviewFixture.CapabilityStatusList -> SelfUICapabilityStatusList(listOf(
            SelfUICapabilityStatus("runtime:docker", "OK", SelfUITone.SUCCESS),
            SelfUICapabilityStatus("network:bridge", "DEGRADED", SelfUITone.WARNING, "桥接网络不可用，已回退到默认网络。"),
            SelfUICapabilityStatus("transport:secure-tunnel", "UNAVAILABLE", SelfUITone.DANGER, "未安装传输组件。"),
        ))
        PreviewFixture.Table -> {
            SelfUITable(
                caption = "资源状态示例",
                columns = listOf(
                    SelfUITableColumn("name", "名称", 220.dp),
                    SelfUITableColumn("status", "状态", 120.dp),
                ),
                rows = listOf(
                    SelfUITableRow(mapOf("name" to "主节点", "status" to "正常"), badges = mapOf("status" to SelfUITone.SUCCESS)),
                ),
            )
        }
        PreviewFixture.AuthDivider -> Column(modifier = Modifier.width(320.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            SelfUIButton("使用密码登录", { active = false }, modifier = Modifier.fillMaxWidth(), variant = SelfUIButtonVariant.PRIMARY)
            SelfUIAuthDivider(label = "或")
            SelfUIButton("使用单点登录", { active = true }, modifier = Modifier.fillMaxWidth())
        }
        PreviewFixture.PasswordInput -> {
            Column(modifier = Modifier.width(320.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                SelfUIPasswordInput(text, update, label = "密码", initialVisible = active)
                Text("点击右侧按钮显示或隐藏输入内容", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
        }
        PreviewFixture.AuthProgress -> Column(modifier = Modifier.width(320.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SelfUIAuthProgress(step, 3, label = "", onLocal = { active = false })
            SelfUIButton(if (active) "正在连接…" else "重新展示进度", { active = !active }, modifier = Modifier.fillMaxWidth(), size = SelfUIControlSize.SMALL)
        }
        PreviewFixture.AuthError -> Column(modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            SelfUIAuthError(
                message = "身份服务暂不可用，请重试。",
                onRetry = { active = !active },
                onPasswordLogin = { active = true },
            )
            SelfUIButton("切换错误状态", { active = !active }, size = SelfUIControlSize.SMALL)
        }
        PreviewFixture.LoadState -> {
            SelfUILoadState(loading, error = "示例查询失败", onRetry = { loading = SelfUILoadingState.SUCCESS }) {
                SelfUIKeyValue(listOf(
                    SelfUIKeyValueItem("查询状态", "成功"),
                    SelfUIKeyValueItem("示例数据", "3 条记录"),
                ))
            }
        }
        else -> NavigationFixture(fixture, stateId)
    }
}
