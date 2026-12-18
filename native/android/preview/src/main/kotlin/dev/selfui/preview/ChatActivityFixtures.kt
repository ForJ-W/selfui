package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.unit.dp
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIChatArtifactPanel
import dev.selfui.core.SelfUIChatChangeSummary
import dev.selfui.core.SelfUIChatCommand
import dev.selfui.core.SelfUIChatCommandActivity
import dev.selfui.core.SelfUIChatExecutionGroup
import dev.selfui.core.SelfUIChatExploration
import dev.selfui.core.SelfUIChatFileChange
import dev.selfui.core.SelfUIChatFileDiff
import dev.selfui.core.SelfUIChatFileReview
import dev.selfui.core.SelfUIChatFollowUp
import dev.selfui.core.SelfUIChatFollowUps
import dev.selfui.core.SelfUIChatHeaderActions
import dev.selfui.core.SelfUIChatImageActivity
import dev.selfui.core.SelfUIChatPlan
import dev.selfui.core.SelfUIChatPlanItem
import dev.selfui.core.SelfUIChatPlanProposal
import dev.selfui.core.SelfUIChatReplyActions
import dev.selfui.core.SelfUIChatResponse
import dev.selfui.core.SelfUIChatTaskRun
import dev.selfui.core.SelfUIChatToolCall
import dev.selfui.core.SelfUIChatToolDetail
import dev.selfui.core.SelfUIChatToolDetails
import dev.selfui.core.SelfUIChatWorkspace
import dev.selfui.core.SelfUISandboxPreview
import dev.selfui.core.generated.SelfUIActivityStatus

private val reviewChanges = listOf(
    SelfUIChatFileChange("release-notes.md", additions = 2, deletions = 1, patch = "− 等待预检\n+ 预检通过\n+ 等待人工验收"),
    SelfUIChatFileChange("checklist.txt", status = "added", additions = 1, patch = "+ 核对本机演示结果"),
)

@Composable
internal fun ChatActivityFixture(fixture: PreviewFixture, stateId: String = "default") {
    var report by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.ChatWorkspace -> {
            var open by remember(stateId) { mutableStateOf(stateId == "artifact-open") }
            SelfUIButton(if (open) "关闭产物" else "打开产物", { open = !open })
            SelfUIChatWorkspace(
                modifier = Modifier.height(340.dp), artifactOpen = open,
                artifact = {
                    SelfUIChatArtifactPanel(Modifier.height(174.dp), title = "发布摘要", actions = {
                        SelfUIButton("查看", { report = "已查看本地发布摘要。" })
                    }) { Text("预检通过，等待验收。") }
                },
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    dev.selfui.core.SelfUIChatHeader("发布说明评审", subtitle = "docs · main")
                    SelfUIChatResponse("这是会话主区。打开产物后仍能查看这条回复。", timestamp = "10:43")
                }
            }
        }
        PreviewFixture.ChatHeaderActions -> {
            var find by remember { mutableStateOf(false) }
            var review by remember { mutableStateOf(false) }
            SelfUIChatHeaderActions(
                findOpen = find, onFind = { find = !find; report = if (find) "已打开查找" else "已关闭查找" },
                reviewOpen = review, onReview = { review = !review; report = if (review) "已打开审阅" else "已关闭审阅" },
                onMore = { report = "更多操作：这是本机演示会话。" },
            )
        }
        PreviewFixture.ChatReplyActions -> {
            var feedback by remember { mutableStateOf<String?>(null) }
            var retries by remember { mutableIntStateOf(0) }
            SelfUIChatReplyActions(
                timestamp = "10:43", feedback = feedback,
                onCopy = { report = "已在当前演示中复制：预检通过。" },
                onRetry = { report = "已重新生成演示回复（第 ${++retries} 次）" },
                onFeedback = { feedback = it; report = if (it == "up") "已记录有帮助" else "已记录无帮助" },
            )
        }
        PreviewFixture.ChatCommandActivity -> SelfUIChatCommandActivity(SelfUIChatCommand(
            "预检文档（演示记录）", "3 个示例页面通过验证。未调用系统命令。", 0, SelfUIActivityStatus.COMPLETE,
        ))
        PreviewFixture.ChatImageActivity -> SelfUIChatImageActivity(
            "生成封面 · 内置样图", images = listOf(SampleCover), description = "本地生成的色块样图，没有读取用户图片。",
        )
        PreviewFixture.ChatPlanProposal -> {
            var decision by remember(stateId) { mutableStateOf<Boolean?>(if (stateId == "approved") true else null) }
            when (decision) {
                null -> SelfUIChatPlanProposal(
                    listOf(SelfUIChatPlanItem("核对发布说明", "使用固定演示记录"), SelfUIChatPlanItem("确认预览状态", "不触发发布")),
                    title = "发布计划提案", onApprove = { decision = true }, onReject = { decision = false },
                )
                true -> SelfUIChatPlan(listOf(SelfUIChatPlanItem("核对发布说明", status = SelfUIActivityStatus.COMPLETE)), title = "计划已批准")
                false -> SelfUIBadge("计划已拒绝 · 未执行任何任务")
            }
        }
        PreviewFixture.ChatFollowUps -> SelfUIChatFollowUps(listOf(
            SelfUIChatFollowUp("查看摘要") { report = "已选：查看摘要" },
            SelfUIChatFollowUp("补充示例") { report = "已选：补充示例" },
        ))
        PreviewFixture.ChatTaskRun -> {
            var done by remember { mutableStateOf(false) }
            SelfUIButton("切换样例状态", { done = !done })
            SelfUIChatTaskRun(
                title = "检查发布说明",
                status = if (done) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.RUNNING,
                initiallyExpanded = (stateId != "collapsed"),
            ) {
                Text(if (done) "已整理 3 条演示结果。" else "正在整理 3 条演示结果。")
            }
        }
        PreviewFixture.ChatExecutionGroup -> SelfUIChatExecutionGroup("发布预检 · 2 项本地记录", initiallyExpanded = true) {
            SelfUIChatToolCall("核对清单", detail = "3 项通过")
            SelfUIChatToolCall("整理摘要", detail = "等待确认", status = SelfUIActivityStatus.PENDING)
        }
        PreviewFixture.ChatToolCall -> SelfUIChatToolCall("核对发布清单", detail = "checked: 3\nfailed: 0", meta = "固定演示响应")
        PreviewFixture.ChatExploration -> SelfUIChatExploration(listOf("已定位演示清单", "共 3 项预检记录"), title = "探索发布资料")
        PreviewFixture.ChatToolDetails -> SelfUIChatToolDetails(listOf(SelfUIChatToolDetail("请求参数", "mode: demo"), SelfUIChatToolDetail("执行结果", "checked: 3\nfailed: 0")))
        PreviewFixture.ChatFileDiff -> {
            var selected by remember { mutableIntStateOf(0) }
            SelfUIButton("切换示例文件", { selected = 1 - selected })
            SelfUIChatFileDiff(reviewChanges[selected])
        }
        PreviewFixture.ChatChangeSummary -> {
            var all by remember { mutableStateOf(true) }
            SelfUIButton("切换更改范围", { all = !all })
            SelfUIChatChangeSummary(if (all) reviewChanges else reviewChanges.take(1))
        }
        PreviewFixture.ChatFileReview -> SelfUIChatFileReview(
            reviewChanges,
            onAccept = { report = "已保留演示变更。没有写入文件。" },
            onRevert = { report = "已还原演示变更。没有写入文件。" },
        )
        PreviewFixture.SandboxPreview -> {
            var reloads by remember { mutableIntStateOf(0) }
            SelfUISandboxPreview(Modifier.height(235.dp), status = if (reloads == 0) "已就绪" else "已重载 $reloads 次", onReload = { reloads++ }) {
                key(reloads) {
                    var count by remember { mutableIntStateOf(0) }
                    Column(Modifier.padding(8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("发布计数卡")
                        SelfUIButton("点按演示", { count++ })
                        Text("已点击 $count 次")
                    }
                }
            }
        }
        else -> ChatInteractionFixture(fixture, stateId)
    }
    if (report.isNotEmpty()) Text(report)
}

internal object SampleCover : Painter() {
    override val intrinsicSize = Size(120f, 120f)
    override fun DrawScope.onDraw() {
        drawRect(Color(0xFFDEEFE8))
        drawCircle(Color(0xFFF5B44A), size.width * .108f, Offset(size.width * .71f, size.height * .275f))
        drawPath(Path().apply {
            moveTo(0f, size.height * .87f)
            lineTo(size.width * .37f, size.height * .68f)
            lineTo(size.width, size.height * .97f)
            lineTo(size.width, size.height)
            lineTo(0f, size.height)
            close()
        }, Color(0xFF3D664F))
    }
}
