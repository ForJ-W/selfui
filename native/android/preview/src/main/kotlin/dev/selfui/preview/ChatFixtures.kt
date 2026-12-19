package dev.selfui.preview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.ui.Alignment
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
import dev.selfui.core.SelfUIChatFollowUp
import dev.selfui.core.SelfUIChatFollowUps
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
import dev.selfui.core.SelfUIChatChoice
import dev.selfui.core.SelfUIChatCommandOutput
import dev.selfui.core.SelfUIChatComposer
import dev.selfui.core.SelfUIChatComposerModelPicker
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
import dev.selfui.core.SelfUIChatReplyActions
import dev.selfui.core.SelfUIChatResponse
import dev.selfui.core.SelfUIChatRunNotice
import dev.selfui.core.SelfUIChatSession
import dev.selfui.core.SelfUIChatSessionGroup
import dev.selfui.core.SelfUIChatThinking
import dev.selfui.core.SelfUIChatThread
import dev.selfui.core.SelfUIChatUserMessage
import dev.selfui.core.SelfUIChatVoiceWaveform
import dev.selfui.core.SelfUIIcon
import dev.selfui.core.SelfUIIconKind
import dev.selfui.core.generated.SelfUIActivityStatus
import dev.selfui.core.generated.SelfUIButtonVariant
import dev.selfui.core.generated.SelfUIChatRole
import dev.selfui.core.generated.SelfUIControlSize
import dev.selfui.core.generated.SelfUITone

private const val prompt = "把聊天输入框改成换行后上下布局。单行时保持紧凑，同时保留草稿、附件和发送行为，最后运行相关测试。"
private const val answer = "演示工作区有三个项目。此内容只在预览内生成。"
private val confirmation = SelfUIChatApprovalRequest(
    title = "ChatApproval",
    description = "批准后继续执行该操作。",
    command = "example --apply",
)
private val history = listOf(
    SelfUIChatMessageData("first", SelfUIChatRole.USER, "ChatThread 1"),
    SelfUIChatMessageData("second", SelfUIChatRole.ASSISTANT, "ChatThread 2"),
)
private fun plan(complete: Boolean) = listOf(
    SelfUIChatPlanItem("检查输入测量", status = SelfUIActivityStatus.COMPLETE),
    SelfUIChatPlanItem(
        "调整窄屏布局",
        if (complete) "尺寸与焦点检查完成" else "只更新宿主提供的状态",
        if (complete) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.RUNNING,
    ),
    SelfUIChatPlanItem("运行回归测试", status = if (complete) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.PENDING),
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
    var queue by remember { mutableStateOf(listOf("检查这两处布局改动。", "补充相关的回归测试。")) }
    when (fixture) {
        PreviewFixture.ChatHeader -> {
            SelfUIChatHeader(
                "ChatHeader",
                subtitle = "project · main",
                onBack = {},
                actions = {
                    SelfUIButton(
                        "更多", {},
                        variant = SelfUIButtonVariant.GHOST,
                        size = SelfUIControlSize.SMALL,
                        leadingIcon = { SelfUIIcon(SelfUIIconKind.Ellipsis, size = 14.dp, tint = SelfUIThemeColors.colorInk) },
                        iconOnly = true,
                    )
                },
            )
        }
        PreviewFixture.ChatUserMessage -> SelfUIChatUserMessage(
            "ChatUserMessage",
            attachments = listOf(SelfUIChatAttachment("", 0, "image/png", sampleCover = "layout")),
        )
        PreviewFixture.ChatThread -> {
            SelfUIChatTurn("ChatThread") { SelfUIChatThread(history) }
            SelfUIButton("在此聊天中查找", {}, modifier = Modifier.fillMaxWidth(), variant = SelfUIButtonVariant.SECONDARY)
            SelfUIButton("追加示例消息", {}, modifier = Modifier.fillMaxWidth(), variant = SelfUIButtonVariant.SECONDARY)
        }
        PreviewFixture.ChatMessage -> {
            SelfUIChatMessage(SelfUIChatMessageData("single", if (active) SelfUIChatRole.ASSISTANT else SelfUIChatRole.USER, "ChatMessage"))
            SelfUIButton("切换消息角色", { active = !active }, modifier = Modifier.fillMaxWidth())
        }
        PreviewFixture.ChatContent -> SelfUIChatContent("ChatContent\n\n```tsx\nconst safe = true;\n```")
        PreviewFixture.ChatResponse -> {
            SelfUIChatResponse(
                "## ChatResponse\n\n- 安全的 React 内容\n- 不解释原始 HTML\n\n> 组件不包含模型运行时。",
                status = SelfUIActivityStatus.COMPLETE,
            )
        }
        PreviewFixture.ChatThinking -> {
            SelfUIChatThinking(label = "正在思考")
        }
        PreviewFixture.ChatPlan -> {
            SelfUIChatPlan(plan(active), title = "ChatPlan"); SelfUIButton(if (active) "重置示例进度" else "标记当前步骤完成", { active = !active }, modifier = Modifier.fillMaxWidth())
        }
        PreviewFixture.ChatActivity -> SelfUIChatActivity(
            "ChatActivity",
            status = SelfUIActivityStatus.COMPLETE,
            initiallyExpanded = (stateId != "collapsed"),
            framed = true,
        ) {
            Text("这一段内容可以独立折叠。\n实际状态由宿主提供。", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontBody)
        }
        PreviewFixture.ChatCommandOutput -> {
            SelfUIChatCommandOutput("检查完成（静态展示，不执行命令）", exitCode = 1, commandText = "ChatCommandOutput")
        }
        PreviewFixture.ChatRunNotice -> {
            SelfUIChatRunNotice("ChatRunNotice", status = SelfUIActivityStatus.FAILED, actionLabel = "重试回调", onAction = {})
        }
        PreviewFixture.ChatVoiceWaveform -> {
            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                SelfUIChatVoiceWaveform(if (active) listOf(.75f, .92f, .65f, 1f, .8f, .88f, .68f) else List(7) { .25f })
            }
            SelfUIButton("切换音量等级", { active = !active }, modifier = Modifier.fillMaxWidth())
        }
        PreviewFixture.ChatApproval -> {
            if (decision.isEmpty()) SelfUIChatApproval(confirmation, onDecision = { decision = it })
            else SelfUIBadge(if (decision == "deny") "已拒绝" else "已批准", tone = if (decision == "deny") SelfUITone.WARNING else SelfUITone.SUCCESS)
        }
        PreviewFixture.ChatMessageQueue -> {
            if (queue.isEmpty()) Text("没有排队消息")
            SelfUIChatMessageQueue(queue, onRemove = { index -> queue = queue.filterIndexed { i, _ -> i != index } })
        }
        PreviewFixture.ChatComposer -> {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SelfUIChatComposer(
                    text, { text = it.take(128) }, { sent = text.trim(); text = "" },
                    placeholder = "输入消息…",
                    singleRowPill = true,
                    leading = {
                        SelfUIButton(
                            "添加", {},
                            variant = SelfUIButtonVariant.GHOST,
                            size = SelfUIControlSize.SMALL,
                            leadingIcon = { SelfUIIcon(SelfUIIconKind.Plus, size = 15.dp, tint = SelfUIThemeColors.colorInk) },
                            iconOnly = true,
                        )
                    },
                    tools = {
                        SelfUIChatComposerModelPicker("std", listOf(SelfUIChatChoice("std", "标准模型 均衡")), {})
                    },
                )
                Text(if (sent.isNotEmpty()) "刚刚发送：$sent" else "输入与草稿", color = SelfUIThemeColors.colorMuted, fontSize = SelfUITokens.fontSmall)
            }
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
    var planEnabled by remember { mutableStateOf(false) }
    var activeSessionId by remember(stateId) { mutableStateOf("current") }
    val sidebarGroups = remember(activeSessionId) {
        listOf(
            SelfUIChatSessionGroup(
                "已置顶",
                listOf(SelfUIChatSession("current", "多行输入布局示例", meta = "web", active = activeSessionId == "current")),
                trailingIcons = listOf(SelfUIIconKind.SlidersHorizontal),
            ),
            SelfUIChatSessionGroup(
                "项目",
                emptyList(),
                trailingIcons = listOf(SelfUIIconKind.SlidersHorizontal, SelfUIIconKind.Plus),
                subgroups = listOf(
                    SelfUIChatSessionGroup(
                        "web",
                        listOf(
                            SelfUIChatSession("pipeline-check", "构建流水线排查示例", meta = "web", active = activeSessionId == "pipeline-check", unread = 1),
                            SelfUIChatSession("focus-order", "键盘焦点顺序检查", meta = "web", active = activeSessionId == "focus-order"),
                            SelfUIChatSession("drawer-adapt", "窄屏会话抽屉适配", meta = "web", active = activeSessionId == "drawer-adapt"),
                            SelfUIChatSession("release-draft", "版本变更说明草稿", meta = "web", active = activeSessionId == "release-draft"),
                        ),
                        icon = SelfUIIconKind.Folder,
                        trailingIcons = listOf(SelfUIIconKind.SlidersHorizontal),
                    ),
                    SelfUIChatSessionGroup(
                        "docs",
                        listOf(
                            SelfUIChatSession("docs-audit", "文档站资源清单核对", meta = "docs", active = activeSessionId == "docs-audit"),
                            SelfUIChatSession("form-validation", "表单校验状态演示", meta = "docs", active = activeSessionId == "form-validation"),
                        ),
                        icon = SelfUIIconKind.Folder,
                        trailingIcons = listOf(SelfUIIconKind.SlidersHorizontal),
                    ),
                ),
            ),
            SelfUIChatSessionGroup(
                "昨天",
                listOf(SelfUIChatSession("thursday-log", "日常会话记录示例", active = activeSessionId == "thursday-log")),
                trailingIcons = listOf(SelfUIIconKind.SlidersHorizontal, SelfUIIconKind.SquarePen),
            ),
            SelfUIChatSessionGroup(
                "已归档",
                listOf(SelfUIChatSession("archived-1", "已归档会话示例", meta = "docs", active = activeSessionId == "archived-1")),
            ),
        )
    }
    var previewAttachments by remember {
        mutableStateOf(
            listOf(
                SelfUIChatAttachment("", 0, "image/png", sampleCover = "layout"),
                SelfUIChatAttachment("", 0, "image/png", sampleCover = "changes"),
            ),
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
        "多行输入布局示例",
        subtitle = "web · main",
        sidebar = {
            SelfUIChatConversationSidebar(
                groups = sidebarGroups,
                onSelect = { activeSessionId = it.id },
                onNewChat = {},
                onSearch = {},
                hasUnreadActivity = true,
            )
        },
        headerActions = {
            SelfUIChatHeaderActions(
                findOpen = findOpen,
                onFind = { findOpen = !findOpen },
                reviewOpen = details,
                onReview = { details = !details },
                onMore = {},
            )
        },
        composer = {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                if (phase == SelfUIActivityStatus.BLOCKED) SelfUIChatApproval(confirmation, onDecision = { finish(it != "deny") })
                if (queued.isNotEmpty()) {
                    SelfUIChatMessageQueue(queued, onRemove = { index -> queued = queued.filterIndexed { i, _ -> i != index } })
                }
                SelfUIChatComposer(
                    draft,
                    { draft = it.take(128) },
                    ::submit,
                    placeholder = "和 SelfUI 一起工作",
                    attachments = previewAttachments,
                    onRemoveAttachment = { index -> previewAttachments = previewAttachments.filterIndexed { i, _ -> i != index } },
                    modelLabel = if (phase == SelfUIActivityStatus.BLOCKED) "等待确认 · 可排队" else null,
                    leading = {
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                            SelfUIButton("添加", {}, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.Plus, size = 15.dp) }, iconOnly = true)
                            SelfUIButton("请求批准", {}, variant = SelfUIButtonVariant.GHOST, size = SelfUIControlSize.SMALL, leadingIcon = { SelfUIIcon(SelfUIIconKind.ShieldCheck, size = 14.dp, tint = SelfUIThemeColors.colorMuted) })
                            SelfUIChatComposerPlanButton(planEnabled, { planEnabled = it })
                        }
                    },
                    tools = {
                        if (phase != SelfUIActivityStatus.BLOCKED) {
                            Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
                                if (queued.isNotEmpty()) {
                                    SelfUIButton("运行下一条", { draft = queued.first(); queued = queued.drop(1); submit() }, size = dev.selfui.core.generated.SelfUIControlSize.SMALL)
                                }
                                SelfUIChatComposerModelPicker("selfui-high", listOf(SelfUIChatChoice("selfui-high", "SelfUI High"), SelfUIChatChoice("assistant", "Assistant")), {})
                            }
                        }
                    },
                )
            }
        },
    ) {
        Column(modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            if (details) {
                SelfUIChatPlan(
                    listOf(
                        SelfUIChatPlanItem("确认现状和验收条件", status = SelfUIActivityStatus.COMPLETE),
                        SelfUIChatPlanItem("确定最小改动与回归范围", status = if (phase == SelfUIActivityStatus.COMPLETE) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.RUNNING),
                        SelfUIChatPlanItem("实施后检查结果与未覆盖范围", status = if (phase == SelfUIActivityStatus.COMPLETE) SelfUIActivityStatus.COMPLETE else SelfUIActivityStatus.PENDING),
                    ),
                    title = "执行计划",
                )
            } else {
                SelfUIChatResponse(
                    "```tsx\n<ComposerLayout expanded={hasMultipleLines}>\n  <StableEditor value={draft} onChange={setDraft} />\n  <ComposerActions onSend={sendMessage} />\n</ComposerLayout>\n```\n\n## 验证\n\n`pnpm test -- composer`：**4 项测试通过**。",
                    status = SelfUIActivityStatus.COMPLETE,
                )
                SelfUIChatChangeSummary(
                    listOf(
                        SelfUIChatFileChange("src/chat/composer.tsx", additions = 4, deletions = 2),
                        SelfUIChatFileChange("src/chat/useComposerLayout.ts", additions = 1, deletions = 1),
                        SelfUIChatFileChange("src/chat/composer.css", additions = 2, deletions = 1),
                        SelfUIChatFileChange("src/chat/composer.test.tsx", status = "added", additions = 1),
                    ),
                    title = "4 个文件已更改",
                )
                SelfUIChatFollowUps(
                    listOf(
                        SelfUIChatFollowUp("补充回归测试", {}, description = "覆盖输入法状态与窄屏触控"),
                        SelfUIChatFollowUp("解释修改差异", {}, description = "按文件说明布局和生命周期调整"),
                        SelfUIChatFollowUp("检查移动端预览", {}, description = "只把设置放入输入框，不自动发送"),
                    ),
                    title = "继续追问",
                )
                SelfUIChatReplyActions(timestamp = "16:31", onCopy = {}, onFeedback = {}, onRetry = {})
                if (sequence > 0 || phase != SelfUIActivityStatus.PENDING) {
                    SelfUIChatThread(messages)
                }
            }
        }
    }
}
