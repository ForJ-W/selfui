package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import dev.selfui.core.SelfUIBadge
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIChatActivity
import dev.selfui.core.SelfUIChatActivityIcon
import dev.selfui.core.SelfUIChatChangeSummary
import dev.selfui.core.SelfUIChatCommand
import dev.selfui.core.SelfUIChatCommandActivity
import dev.selfui.core.SelfUIChatExecutionGroup
import dev.selfui.core.SelfUIChatFileChange
import dev.selfui.core.SelfUIChatHeaderActions
import dev.selfui.core.SelfUIChatImageActivity
import dev.selfui.core.SelfUIChatPageNotice
import dev.selfui.core.SelfUIChatRetryButton
import dev.selfui.core.SelfUIChatTaskRun
import dev.selfui.core.SelfUIChatToolCall
import dev.selfui.core.SelfUIChatTurn
import dev.selfui.core.SelfUIThemeColors
import dev.selfui.core.generated.SelfUIChatToolKind
import dev.selfui.core.generated.SelfUITokens
import dev.selfui.core.SelfUIChatApproval
import dev.selfui.core.SelfUIChatApprovalRequest
import dev.selfui.core.SelfUIChatAttachment
import dev.selfui.core.SelfUIChatCommandOutput
import dev.selfui.core.SelfUIChatComposer
import dev.selfui.core.SelfUIChatComposerPlanButton
import dev.selfui.core.SelfUIChatComposerReference
import dev.selfui.core.SelfUIChatContent
import dev.selfui.core.SelfUIChatConversationSidebar
import dev.selfui.core.SelfUIChatHeader
import dev.selfui.core.SelfUIChatMessage
import dev.selfui.core.SelfUIChatMessageData
import dev.selfui.core.SelfUIChatMessageQueue
import dev.selfui.core.SelfUIChatPage
import dev.selfui.core.SelfUIChatPlan
import dev.selfui.core.SelfUIChatPlanItem
import dev.selfui.core.SelfUIChatProjectDialog
import dev.selfui.core.SelfUIChatResponse
import dev.selfui.core.SelfUIChatRunNotice
import dev.selfui.core.SelfUIChatSession
import dev.selfui.core.SelfUIChatSessionGroup
import dev.selfui.core.SelfUIChatThinking
import dev.selfui.core.SelfUIChatThread
import dev.selfui.core.SelfUIChatUserMessage
import dev.selfui.core.SelfUIChatVoiceWaveform
import dev.selfui.core.generated.SelfUIActivityStatus
import dev.selfui.core.generated.SelfUIChatRole
import dev.selfui.core.generated.SelfUITone

private const val prompt = "请给我一份工作区摘要。"
private const val answer = "演示工作区有三个项目。此内容只在预览内生成。"
private val confirmation = SelfUIChatApprovalRequest(
    title = "允许运行工作区命令？",
    description = "命令仅读取仓库变更状态，不修改磁盘文件。",
    command = "git status --short",
)
private val history = listOf(SelfUIChatMessageData("prompt", SelfUIChatRole.USER, prompt), SelfUIChatMessageData("answer", SelfUIChatRole.ASSISTANT, answer))
private fun plan(complete: Boolean) = listOf(
    SelfUIChatPlanItem("准备本地样例", "使用固定演示数据", SelfUIActivityStatus.COMPLETE),
    SelfUIChatPlanItem("生成示例摘要", "不请求模型", if (complete) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.PENDING),
)

@Composable
internal fun ChatComponentFixture(fixture: PreviewFixture, stateId: String = "default") {
    var active by remember(fixture, stateId) { mutableStateOf(false) }
    var text by remember(fixture, stateId) {
        mutableStateOf(if (fixture == PreviewFixture.ChatComposer && stateId == "draft") "补充回归测试与截图验收。" else "")
    }
    var sent by remember { mutableStateOf("") }
    var decision by remember(fixture, stateId) {
        mutableStateOf(if (fixture == PreviewFixture.ChatApproval && stateId == "approved") "allow-once" else "")
    }
    var queue by remember { mutableStateOf(listOf("对比两个演示项目。", "列出工作区说明。")) }
    val status = if (active) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.RUNNING
    when (fixture) {
        PreviewFixture.ChatHeader -> {
            var sidebar by remember { mutableStateOf(false) }
            if (sidebar) Text("会话导航：演示工作区")
            SelfUIChatHeader("演示会话", sidebarOpen = sidebar, leading = { sidebar = !sidebar }, subtitle = "本地工作区", status = if (active) "已归档" else "活跃", actions = { SelfUIButton(if (active) "恢复" else "归档", { active = !active }) })
        }
        PreviewFixture.ChatUserMessage -> SelfUIChatUserMessage(prompt, author = "演示访客", timestamp = "10:42")
        PreviewFixture.ChatThread -> {
            SelfUIChatTurn("示例对话轮次") { SelfUIChatThread(if (active) history.reversed() else history) }
            SelfUIButton("切换消息顺序", { active = !active })
        }
        PreviewFixture.ChatMessage -> {
            SelfUIChatMessage(history[if (active) 0 else 1]); SelfUIButton("切换消息角色", { active = !active })
        }
        PreviewFixture.ChatContent -> SelfUIChatContent("工作区摘要\n• 设计系统：更新了组件文档\n• 发布流程：等待验收")
        PreviewFixture.ChatResponse -> {
            SelfUIChatResponse(if (active) answer else "正在生成演示摘要…", status = status, timestamp = "10:43")
            SelfUIButton("切换回复状态", { active = !active })
        }
        PreviewFixture.ChatThinking -> {
            SelfUIChatThinking(label = if (active) "已暂停思考" else "正在思考")
            SelfUIButton(if (active) "继续" else "暂停", { active = !active })
        }
        PreviewFixture.ChatPlan -> {
            SelfUIChatPlan(plan(active)); SelfUIButton("切换计划状态", { active = !active })
        }
        PreviewFixture.ChatActivity -> SelfUIChatActivity(
            "生成演示摘要",
            status = SelfUIActivityStatus.COMPLETE,
            description = "点按展开执行详情",
            initiallyExpanded = (stateId != "collapsed"),
        ) {
            Text("已读取固定演示数据，没有访问文件系统。")
        }
        PreviewFixture.ChatCommandOutput -> {
            Row { SelfUIChatActivityIcon(kind = SelfUIChatToolKind.COMMAND); Text("本地命令输出") }
            SelfUIChatCommandOutput(if (active) "样例 2：校验未通过" else "样例 1：校验通过\n已生成 report.txt（演示）", exitCode = if (active) 1 else 0)
            SelfUIButton("切换退出状态", { active = !active })
        }
        PreviewFixture.ChatRunNotice -> {
            SelfUIChatRunNotice("这是一条本地运行状态。", status = status)
            SelfUIChatPageNotice(if (active) "重试已完成。" else "上次演示未完成。", isError = !active)
            if (active) SelfUIButton("切换运行状态", { active = false }) else SelfUIChatRetryButton({ active = true })
        }
        PreviewFixture.ChatVoiceWaveform -> {
            Text("使用合成幅度，不读取麦克风。")
            SelfUIChatVoiceWaveform(if (active) List(15) { .06f } else listOf(.2f, .45f, .32f, .64f, .88f, .4f, .52f, .91f, .42f, .3f, .62f, .25f, .4f, .68f, .2f))
            SelfUIButton(if (active) "恢复" else "暂停", { active = !active })
        }
        PreviewFixture.ChatApproval -> {
            if (decision.isEmpty()) SelfUIChatApproval(confirmation, onDecision = { decision = it })
            else { SelfUIBadge(if (decision == "deny") "已拒绝" else "已批准", tone = if (decision == "deny") SelfUITone.WARNING else SelfUITone.SUCCESS); SelfUIButton("重新演示", { decision = "" }) }
        }
        PreviewFixture.ChatMessageQueue -> {
            if (queue.isEmpty()) Text("没有排队消息")
            SelfUIChatMessageQueue(queue, onRemove = { index -> queue = queue.filterIndexed { i, _ -> i != index } })
            SelfUIButton("追加演示消息", { if (queue.size < 3) queue = queue + "请补充示例摘要。" }, enabled = queue.size < 3)
        }
        PreviewFixture.ChatComposer -> {
            val sample = remember { SelfUIChatComposerReference("notes", "发布清单", "只附加到本次草稿") }
            var references by remember { mutableStateOf(listOf(sample)) }
            var plan by remember { mutableStateOf(true) }
            SelfUIChatComposer(text, { text = it.take(128) }, { sent = text.trim(); text = "" },
                references = references, onRemoveReference = { id -> references = references.filterNot { it.id == id } },
                modelLabel = "本地演示", tools = { SelfUIChatComposerPlanButton(plan, { plan = it }) })
            if (!plan || references.isEmpty()) SelfUIButton("恢复示例上下文", { references = listOf(sample); plan = true })
            if (sent.isNotEmpty()) Text("刚刚发送：$sent")
        }
        else -> ChatActivityFixture(fixture, stateId)
    }
}

@Composable
internal fun ChatFixture(stateId: String = "default") {
    var draft by remember(stateId) { mutableStateOf("") }
    var messages by remember(stateId) { mutableStateOf(history) }
    var queued by remember(stateId) {
        mutableStateOf(if (stateId == "approval") listOf("补充回归测试并复核 4 端快照。") else listOf<String>())
    }
    var phase by remember(stateId) {
        mutableStateOf(if (stateId == "approval") SelfUIActivityStatus.BLOCKED else SelfUIActivityStatus.PENDING)
    }
    var sequence by remember(stateId) { mutableIntStateOf(0) }
    var details by remember(stateId) { mutableStateOf(stateId == "plan") }
    var findOpen by remember { mutableStateOf(false) }
    var planEnabled by remember { mutableStateOf(true) }
    var project by remember { mutableStateOf(demoProjects.first().value) }
    var projectOpen by remember { mutableStateOf(false) }
    var activeSessionId by remember(stateId) { mutableStateOf("drawer-adapt") }
    val sidebarGroups = remember(activeSessionId) {
        listOf(
            SelfUIChatSessionGroup(
                "已置顶",
                listOf(SelfUIChatSession("drawer-adapt", "窄屏会话抽屉适配", "web · main", active = activeSessionId == "drawer-adapt")),
            ),
            SelfUIChatSessionGroup(
                "项目 · web",
                listOf(
                    SelfUIChatSession("pipeline-check", "构建流水线排查示例", "web", active = activeSessionId == "pipeline-check"),
                    SelfUIChatSession("focus-order", "键盘焦点顺序检查", "web", active = activeSessionId == "focus-order"),
                ),
            ),
            SelfUIChatSessionGroup(
                "项目 · docs",
                listOf(SelfUIChatSession("docs-audit", "文档站资源清单核对", "docs", active = activeSessionId == "docs-audit")),
            ),
            SelfUIChatSessionGroup(
                "已归档",
                listOf(SelfUIChatSession("archived-1", "已归档会话示例", "docs", active = activeSessionId == "archived-1")),
            ),
        )
    }
    val previewAttachments = remember {
        listOf(
            SelfUIChatAttachment("layout-audit.png", 4_096, "image/png", image = SampleCover),
            SelfUIChatAttachment("composer-spec.png", 5_120, "image/png", image = SampleCover),
        )
    }
    fun submit() {
        val value = draft.trim()
        if (value.isEmpty()) return
        if (phase == SelfUIActivityStatus.BLOCKED) {
            if (queued.size >= 2) return
            queued = queued + value
        } else {
            messages = (messages + SelfUIChatMessageData("prompt-${++sequence}", SelfUIChatRole.USER, value)).takeLast(2)
            phase = SelfUIActivityStatus.BLOCKED
        }
        draft = ""
    }
    fun finish(approved: Boolean) {
        messages = (messages + SelfUIChatMessageData("answer-${++sequence}", SelfUIChatRole.ASSISTANT,
            if (approved) answer else "已取消本地演示任务。", status = if (approved) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.FAILED)).takeLast(2)
        phase = if (approved) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.FAILED
    }
    SelfUIChatPage(
        "窄屏会话抽屉适配",
        subtitle = "web · main · ${demoProjects.first { it.value == project }.label}",
        sidebar = {
            SelfUIChatConversationSidebar(
                groups = sidebarGroups,
                onSelect = { activeSessionId = it.id },
                onNewChat = {},
                onSearch = {},
            )
        },
        headerActions = {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIButton("项目", { projectOpen = true }, size = dev.selfui.core.generated.SelfUIControlSize.SMALL)
                SelfUIChatHeaderActions(
                    findOpen = findOpen,
                    onFind = { findOpen = !findOpen },
                    reviewOpen = details,
                    onReview = { details = !details },
                    onMore = {},
                )
            }
        },
        composer = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                if (queued.isNotEmpty()) {
                    SelfUIChatMessageQueue(queued, onRemove = { index -> queued = queued.filterIndexed { i, _ -> i != index } })
                }
                SelfUIChatComposer(
                    draft,
                    { draft = it.take(128) },
                    ::submit,
                    placeholder = "和 SelfUI 一起工作",
                    attachments = previewAttachments,
                    modelLabel = if (phase == SelfUIActivityStatus.BLOCKED) "等待确认 · 可排队" else "SelfUI High",
                    tools = {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            SelfUIChatComposerPlanButton(planEnabled, { planEnabled = it })
                            if (phase != SelfUIActivityStatus.BLOCKED && queued.isNotEmpty()) {
                                SelfUIButton("运行下一条", { draft = queued.first(); queued = queued.drop(1); submit() }, size = dev.selfui.core.generated.SelfUIControlSize.SMALL)
                            }
                        }
                    },
                )
            }
        },
    ) {
        Column(modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (details) {
                SelfUIChatPlan(plan(phase == SelfUIActivityStatus.COMPLETE))
            } else {
                SelfUIChatTaskRun(
                    title = "用时 23 分钟 15 秒",
                    status = SelfUIActivityStatus.COMPLETE,
                    initiallyExpanded = true,
                ) {
                    Text(
                        "我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。",
                        color = SelfUIThemeColors.colorInk,
                    )
                    SelfUIChatImageActivity(
                        "已查看 1 张图像",
                        images = listOf(SampleCover),
                    )
                    SelfUIChatExecutionGroup(
                        title = "已读取文件运行了命令",
                        status = SelfUIActivityStatus.COMPLETE,
                        initiallyExpanded = true,
                    ) {
                        SelfUIChatCommandActivity(
                            SelfUIChatCommand(
                                "pnpm test -- composer",
                                "$ pnpm test -- composer\nRUN composer.test.tsx\n✓ single-line layout\n✓ multiline layout",
                                0,
                                SelfUIActivityStatus.COMPLETE,
                            ),
                            initiallyExpanded = true,
                        )
                    }
                }
                SelfUIChatChangeSummary(
                    listOf(
                        SelfUIChatFileChange("packages/chat/src/Composer.tsx", additions = 2, deletions = 1),
                        SelfUIChatFileChange("packages/chat/src/Composer.css", additions = 1, deletions = 0),
                    ),
                )
                if (sequence > 0 || phase != SelfUIActivityStatus.PENDING) {
                    SelfUIChatThread(messages)
                }
            }
            if (phase == SelfUIActivityStatus.BLOCKED) SelfUIChatApproval(confirmation, onDecision = { finish(it != "deny") })
        }
    }
    SelfUIChatProjectDialog(projectOpen, { projectOpen = it }, onSubmit = { selected ->
        project = selected
        projectOpen = false
    }, projects = demoProjects, selectedValue = project)
}
