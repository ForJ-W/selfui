package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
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
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIActivityStatus

private val reviewChanges = listOf(
    SelfUIChatFileChange("release-notes.md", additions = 2, deletions = 1, patch = "- 等待预检\n+ 预检通过\n+ 等待人工验收"),
    SelfUIChatFileChange("checklist.txt", status = "added", additions = 1, patch = "+ 核对本机演示结果"),
)

@Composable
internal fun ChatActivityFixture(fixture: PreviewFixture, stateId: String = "default") {
    var report by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.ChatWorkspace -> {
            var open by remember(stateId) { mutableStateOf(stateId == "artifact-open") }
            SelfUIButton(if (open) "关闭产物面板" else "打开产物面板", { open = !open }, modifier = Modifier.fillMaxWidth())
            if (open) {
                SelfUIChatWorkspace(
                    modifier = Modifier.height(220.dp),
                    artifactOpen = true,
                    artifact = {
                        SelfUIChatArtifactPanel(Modifier.height(174.dp), title = "ChatArtifactPanel") {
                            Text("产物内容")
                        }
                    },
                ) {
                    Text("ChatWorkspace")
                }
            } else {
                Text("ChatWorkspace")
            }
        }
        PreviewFixture.ChatHeaderActions -> {
            var find by remember { mutableStateOf(false) }
            var review by remember { mutableStateOf(false) }
            dev.selfui.core.SelfUIChatHeader(
                "ChatHeaderActions",
                actions = {
                    SelfUIChatHeaderActions(
                        findOpen = find, onFind = { find = !find; report = if (find) "已打开查找" else "已关闭查找" },
                        reviewOpen = review, onReview = { review = !review; report = if (review) "已打开审阅" else "已关闭审阅" },
                        onMore = { report = "更多操作：这是本机演示会话。" },
                    )
                },
            )
        }
        PreviewFixture.ChatReplyActions -> {
            var feedback by remember { mutableStateOf<String?>(null) }
            var retries by remember { mutableIntStateOf(0) }
            SelfUIChatReplyActions(
                feedback = feedback,
                onCopy = { report = "已在当前演示中复制：预检通过。" },
                onRetry = { report = "已重新生成演示回复（第 ${++retries} 次）" },
                onFeedback = { feedback = it; report = if (it == "up") "已记录有帮助" else "已记录无帮助" },
            )
        }
        PreviewFixture.ChatCommandActivity -> SelfUIChatCommandActivity(
            SelfUIChatCommand("test --example", "检查完成（静态输出）", 0, SelfUIActivityStatus.COMPLETE),
            initiallyExpanded = false,
        )
        PreviewFixture.ChatImageActivity -> SelfUIChatImageActivity(
            "已查看 2 张图像", sampleCovers = listOf("layout", "changes"),
        )
        PreviewFixture.ChatPlanProposal -> {
            var decision by remember(stateId) { mutableStateOf<Boolean?>(if (stateId == "approved") true else null) }
            when (decision) {
                null -> SelfUIChatPlanProposal(
                    listOf(SelfUIChatPlanItem("检查现状"), SelfUIChatPlanItem("验证结果")),
                    title = "建议计划", onApprove = { decision = true },
                )
                true -> SelfUIChatPlan(listOf(SelfUIChatPlanItem("检查现状", status = SelfUIActivityStatus.COMPLETE)), title = "计划已批准")
                false -> SelfUIBadge("计划已拒绝")
            }
        }
        PreviewFixture.ChatFollowUps -> SelfUIChatFollowUps(
            items = listOf(
                SelfUIChatFollowUp("补充回归测试", { report = "已选：补充回归测试" }, description = "覆盖输入法状态与窄屏触控"),
                SelfUIChatFollowUp("解释修改差异", { report = "已选：解释修改差异" }, description = "按文件说明布局调整"),
            ),
            title = "ChatFollowUps",
        )
        PreviewFixture.ChatTaskRun -> {
            SelfUIChatTaskRun(
                title = "用时 23 分钟 15 秒",
                status = SelfUIActivityStatus.COMPLETE,
                initiallyExpanded = (stateId != "collapsed"),
            ) {
                Text("宿主负责执行任务；组件只展示耗时、状态和可折叠内容。")
                SelfUIChatExecutionGroup("已读取文件", status = SelfUIActivityStatus.COMPLETE, initiallyExpanded = true) {
                    SelfUIChatToolCall("已读取 AGENTS.md", detail = "已读取项目约定，继续检查相关文件。")
                }
                SelfUIChatExecutionGroup("运行了命令", status = SelfUIActivityStatus.COMPLETE, initiallyExpanded = true) {
                    SelfUIChatCommandActivity(SelfUIChatCommand("pnpm test -- chat", "4 passed (synthetic)", 0, SelfUIActivityStatus.COMPLETE), initiallyExpanded = true)
                }
            }
        }
        PreviewFixture.ChatExecutionGroup -> SelfUIChatExecutionGroup("ChatExecutionGroup", status = SelfUIActivityStatus.COMPLETE, initiallyExpanded = true) {
            SelfUIChatCommandActivity(SelfUIChatCommand("pnpm test -- chat", "4 passed (synthetic)", 0, SelfUIActivityStatus.COMPLETE), initiallyExpanded = true)
        }
        PreviewFixture.ChatToolCall -> SelfUIChatToolCall("ChatToolCall npm test", detail = "Synthetic output only", meta = "in 0.2s")
        PreviewFixture.ChatExploration -> SelfUIChatExploration(listOf("ChatExploration", "src/example.ts"), title = "ChatExploration")
        PreviewFixture.ChatToolDetails -> SelfUIChatToolDetails(
            details = listOf(
                SelfUIChatToolDetail("ChatToolDetails", "{\"limit\": 2}"),
                SelfUIChatToolDetail("结果", "找到 2 项"),
            ),
            metadata = listOf(SelfUIChatToolDetail("工具", "search")),
        )
        PreviewFixture.ChatFileDiff -> SelfUIChatFileDiff(
            SelfUIChatFileChange("ChatFileDiff", additions = 1, deletions = 1, patch = "- const ready = false;\n+ const ready = true;"),
        )
        PreviewFixture.ChatChangeSummary -> {
            SelfUIButton("大量文件（32）", {}, modifier = Modifier.fillMaxWidth())
            SelfUIChatChangeSummary(
                listOf(
                    SelfUIChatFileChange("src/example.ts", additions = 1, deletions = 1),
                    SelfUIChatFileChange("src/useComposerLayout.ts", additions = 1, deletions = 1),
                    SelfUIChatFileChange("src/features/chat/attachments/useChatAttachmentImagePreviewLifecycle.ts", additions = 1, deletions = 1),
                    SelfUIChatFileChange("tests/example.ts", additions = 1, deletions = 1),
                ),
                title = "ChatChangeSummary",
            )
        }
        PreviewFixture.ChatFileReview -> {
            var open by remember { mutableStateOf(false) }
            if (open) {
                SelfUIChatFileReview(reviewChanges, onAccept = { open = false }, onRevert = { open = false })
            } else {
                SelfUIButton("打开只读文件审阅", { open = true }, modifier = Modifier.fillMaxWidth())
            }
        }
        PreviewFixture.SandboxPreview -> {
            SelfUISandboxPreview(minimal = true) {
                Text("静态隔离预览", color = SelfUIThemeColors.colorMuted)
            }
        }
        else -> ChatInteractionFixture(fixture, stateId)
    }
    if (report.isNotEmpty()) Text(report)
}

internal object SampleCover : Painter() {
    override val intrinsicSize = Size(120f, 96f)
    override fun DrawScope.onDraw() {
        val w = size.width; val h = size.height
        val r = androidx.compose.ui.geometry.CornerRadius(w * 0.08f, w * 0.08f)
        drawRoundRect(Color(0xFFF6F7F9), cornerRadius = r)
        drawRoundRect(Color(0xFFDCDFE5), cornerRadius = r, style = androidx.compose.ui.graphics.drawscope.Stroke(width = maxOf(1f, w * 0.015f)))
        drawRoundRect(Color(0xFFE5E8EE), Offset(w * 0.1f, h * 0.12f), Size(w * 0.8f, h * 0.14f), androidx.compose.ui.geometry.CornerRadius(4f, 4f))
        drawRoundRect(Color(0xFFE5E8EE), Offset(w * 0.1f, h * 0.34f), Size(w * 0.56f, h * 0.10f), androidx.compose.ui.geometry.CornerRadius(4f, 4f))
        drawRoundRect(Color(0xFFECEFF4), Offset(w * 0.1f, h * 0.50f), Size(w * 0.42f, h * 0.10f), androidx.compose.ui.geometry.CornerRadius(4f, 4f))
        drawRoundRect(Color(0xFFD8DEE9), Offset(w * 0.1f, h * 0.70f), Size(w * 0.8f, h * 0.16f), androidx.compose.ui.geometry.CornerRadius(6f, 6f))
    }
}

internal object BlueCircleCover : Painter() {
    override val intrinsicSize = Size(320f, 160f)
    override fun DrawScope.onDraw() {
        drawRect(Color(0xFFD9E7F1))
        drawCircle(Color(0xFF385970), minOf(size.width, size.height) * 0.30f, Offset(size.width / 2f, size.height / 2f))
    }
}
