package dev.selfui.preview

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import dev.selfui.core.SelfUIActionItem
import dev.selfui.core.SelfUIButton
import dev.selfui.core.SelfUIChatActivityViewButton
import dev.selfui.core.SelfUIChatArtifactPanel
import dev.selfui.core.SelfUIChatAttachment
import dev.selfui.core.SelfUIChatAttachmentPreview
import dev.selfui.core.SelfUIChatAttachments
import dev.selfui.core.SelfUIChatChoice
import dev.selfui.core.SelfUIChatComposerAttachmentsMenu
import dev.selfui.core.SelfUIChatComposerDictationButton
import dev.selfui.core.SelfUIChatComposerMenu
import dev.selfui.core.SelfUIChatComposerModelPicker
import dev.selfui.core.SelfUIChatComposerRunActions
import dev.selfui.core.SelfUIChatComposerSelect
import dev.selfui.core.SelfUIChatComposerSpeedPicker
import dev.selfui.core.SelfUIChatConversationSidebar
import dev.selfui.core.SelfUIChatFileList
import dev.selfui.core.SelfUIChatFollowUp
import dev.selfui.core.SelfUIChatHistorySidebar
import dev.selfui.core.SelfUIChatInlineMessageEdit
import dev.selfui.core.SelfUIChatLanding
import dev.selfui.core.SelfUIChatMessageActions
import dev.selfui.core.SelfUIChatProjectDialog
import dev.selfui.core.SelfUIChatSession
import dev.selfui.core.SelfUIChatSessionGroup
import dev.selfui.core.SelfUIChatSessionNavigation
import dev.selfui.core.SelfUIChatUserMessage
import dev.selfui.core.SelfUIChatVoiceButton
import dev.selfui.core.SelfUIChatVoiceControls
import dev.selfui.core.SelfUIChatVoiceSession
import dev.selfui.core.SelfUIChatVoiceState

private val demoFiles = listOf(
    SelfUIChatAttachment("", 0, "image/png", image = SampleCover),
    SelfUIChatAttachment("", 0, "image/png", image = SampleCover),
)
internal val demoProjects = listOf(SelfUIChatChoice("local", "本机"), SelfUIChatChoice("worktree", "示例工作树"))
private val demoModels = listOf(SelfUIChatChoice("std", "标准模型 均衡"), SelfUIChatChoice("SelfUI", "SelfUI"), SelfUIChatChoice("Assistant", "Assistant"))
private val demoSpeeds = listOf(
    SelfUIChatChoice("Standard", "Standard"),
    SelfUIChatChoice("Fast", "Fast"),
    SelfUIChatChoice("Ultrafast", "Ultrafast"),
)
private const val initialMessage = "等待编辑的示例消息。"

@Composable
internal fun ChatInteractionFixture(fixture: PreviewFixture, stateId: String = "default") {
    var report by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.ChatProjectDialog -> {
            var open by remember(stateId) { mutableStateOf(stateId == "open") }
            var project by remember { mutableStateOf(demoProjects.first().value) }
            SelfUIButton("添加示例项目", { open = true }, modifier = Modifier.fillMaxWidth())
            SelfUIChatProjectDialog(open, { open = it }, onSubmit = { value ->
                project = value
                open = false
            }, projects = demoProjects, selectedValue = project)
        }
        PreviewFixture.ChatComposerSelect, PreviewFixture.ChatComposerSpeedPicker, PreviewFixture.ChatComposerModelPicker -> {
            val options = when (fixture) {
                PreviewFixture.ChatComposerSelect -> demoProjects
                PreviewFixture.ChatComposerSpeedPicker -> demoSpeeds
                else -> demoModels
            }
            var value by remember { mutableStateOf(options.first().value) }
            val change: (String) -> Unit = { value = it }
            when (fixture) {
                PreviewFixture.ChatComposerSelect -> SelfUIChatComposerSelect(value, options, change, label = "选择工作环境")
                PreviewFixture.ChatComposerSpeedPicker -> SelfUIChatComposerSpeedPicker(value, options, change)
                else -> SelfUIChatComposerModelPicker(value, options, change)
            }
        }
        PreviewFixture.ChatAttachments -> {
            var files by remember { mutableStateOf(demoFiles) }
            SelfUIButton("添加示例图片", { files = files + SelfUIChatAttachment("", 0, "image/png", image = SampleCover) }, modifier = Modifier.fillMaxWidth())
            SelfUIChatAttachments(files, onRemove = { index ->
                files = files.filterIndexed { i, _ -> i != index }
            })
        }
        PreviewFixture.ChatAttachmentPreview -> {
            var open by remember { mutableStateOf(false) }
            if (open) {
                SelfUIChatAttachmentPreview(SelfUIChatAttachment("preview.png", 4096, "image/png", image = SampleCover), onOpen = { open = false })
            } else {
                SelfUIButton("打开图片预览", { open = true })
            }
        }
        PreviewFixture.ChatVoiceSession, PreviewFixture.ChatVoiceControls, PreviewFixture.ChatVoiceButton, PreviewFixture.ChatComposerDictationButton ->
            VoiceFixture(fixture, stateId)
        PreviewFixture.ChatComposerAttachmentsMenu -> SelfUIChatComposerAttachmentsMenu(
            onPickFiles = { report = "已选择文件" }, onPickImages = { report = "已选择图片" },
        )
        PreviewFixture.ChatComposerMenu -> SelfUIChatComposerMenu(listOf(
            SelfUIActionItem("本机", onSelect = { report = "已选：本机" }),
            SelfUIActionItem("示例工作树", onSelect = { report = "已选：示例工作树" }),
        ))
        PreviewFixture.ChatComposerRunActions -> {
            var running by remember(stateId) { mutableStateOf(stateId == "running") }
            SelfUIChatComposerRunActions(
                running = running,
                onStop = { running = false; report = "已停止。" },
                onSend = if (running) null else { { running = true; report = "已启动。" } },
                onQueue = if (running) { { report = "已排队。" } } else null,
            )
        }
        PreviewFixture.ChatInlineMessageEdit -> {
            var message by remember(stateId) { mutableStateOf(initialMessage) }
            var draft by remember(stateId) { mutableStateOf(message) }
            var open by remember(stateId) { mutableStateOf(stateId != "saved") }
            if (open) SelfUIChatInlineMessageEdit(
                draft, { draft = it.take(128) },
                onSave = { if (draft.isNotBlank()) { message = draft.trim(); open = false; report = "已保存演示消息。" } },
                onCancel = { open = false }, keyboardOptions = editorOptions,
            ) else {
                SelfUIChatUserMessage(message)
            }
        }
        PreviewFixture.ChatLanding -> SelfUIChatLanding(title = "ChatLanding", subtitle = "聊天记录在第一条消息之后创建。", prompts = listOf(
            SelfUIChatFollowUp("开始聊天", { report = "已开始聊天" }),
        ))
        PreviewFixture.ChatMessageActions -> {
            Text("ChatMessageActions")
            SelfUIChatMessageActions(compactFeedbackOnly = true, onCopy = { report = "已记录有帮助" })
        }
        PreviewFixture.ChatArtifactPanel -> {
            SelfUIChatArtifactPanel(Modifier.height(190.dp), title = "ChatArtifactPanel") {
                Text("独立的产物展示，不加载外部资源。")
            }
        }
        PreviewFixture.ChatSessionNavigation, PreviewFixture.ChatHistorySidebar, PreviewFixture.ChatConversationSidebar -> {
            var selected by remember { mutableStateOf("1") }
            val navSessions = listOf(
                SelfUIChatSession("1", "ChatSessionNavigation 1", active = selected == "1"),
                SelfUIChatSession("2", "ChatSessionNavigation 2", active = selected == "2"),
            )
            val historyGroups = listOf(
                SelfUIChatSessionGroup("优先事项", listOf(
                    SelfUIChatSession("build", "构建流水线排查示例", "检查打包失败原因和缓存命中", active = selected == "build"),
                    SelfUIChatSession("current", "多行输入布局示例", "保持草稿、附件和发送行为", active = selected == "current"),
                )),
                SelfUIChatSessionGroup("web", listOf(
                    SelfUIChatSession("focus", "键盘焦点顺序检查", active = selected == "focus", unread = 1),
                    SelfUIChatSession("drawer", "窄屏会话抽屉适配", active = selected == "drawer"),
                    SelfUIChatSession("release", "版本变更说明草稿", active = selected == "release"),
                )),
                SelfUIChatSessionGroup("docs", listOf(
                    SelfUIChatSession("docs-assets", "文档站资源清单核对", active = selected == "docs-assets"),
                )),
            )
            val convGroups = listOf(
                SelfUIChatSessionGroup("已置顶", listOf(SelfUIChatSession("pinned", "已置顶的聊天", "项目示例", active = selected == "pinned"))),
                SelfUIChatSessionGroup("项目 · 项目示例", listOf(SelfUIChatSession("pending", "待查看的聊天", "项目示例", active = true, unread = 1))),
                SelfUIChatSessionGroup("已归档", listOf(SelfUIChatSession("archived", "暂无已归档聊天"))),
            )
            val select: (SelfUIChatSession) -> Unit = { selected = it.id }
            val newChat: () -> Unit = { selected = "" }
            when (fixture) {
                PreviewFixture.ChatSessionNavigation -> SelfUIChatSessionNavigation(navSessions, select, onNewChat = newChat)
                PreviewFixture.ChatHistorySidebar -> SelfUIChatHistorySidebar(historyGroups, select, modifier = Modifier.width(260.dp), onNewChat = newChat, brandName = "SelfUI")
                else -> SelfUIChatConversationSidebar(convGroups, select, Modifier.width(260.dp).height(332.dp), onNewChat = newChat, onSearch = {}, borderedCard = true)
            }
        }
        PreviewFixture.ChatActivityViewButton -> {
            var open by remember { mutableStateOf(false) }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                SelfUIChatActivityViewButton(open, { open = !open }, hasUnread = !open)
                if (!open) Text("有待处理聊天", color = dev.selfui.core.SelfUIThemeColors.colorMuted, fontSize = dev.selfui.core.generated.SelfUITokens.fontSmall)
            }
        }
        PreviewFixture.ChatFileList -> SelfUIChatFileList(
            listOf(
                SelfUIChatAttachment("ChatFileList.tsx", 2_048, "text/tsx"),
                SelfUIChatAttachment("example.test.tsx", 1_024, "text/tsx"),
            ),
            subtexts = listOf("已检查", ""),
        )
        else -> error("Unknown chat fixture: $fixture")
    }
    if (report.isNotEmpty()) Text(report)
}

@Composable
private fun VoiceFixture(fixture: PreviewFixture, stateId: String = "default") {
    var recording by remember(fixture, stateId) {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.ChatVoiceControls -> true
                PreviewFixture.ChatVoiceSession -> stateId == "recording"
                else -> false
            },
        )
    }
    var paused by remember { mutableStateOf(false) }
    var completed by remember { mutableStateOf(false) }
    val start: () -> Unit = { recording = true; paused = false; completed = false }
    val stop: () -> Unit = { recording = false; paused = false; completed = true }
    val pause: () -> Unit = { paused = !paused }
    val toggle = if (recording) stop else start
    val durationMs = when (fixture) {
        PreviewFixture.ChatVoiceControls -> 65_200L
        else -> if (recording || completed) 7_000L else 0L
    }
    val state = SelfUIChatVoiceState(
        recording = recording,
        paused = paused,
        durationMs = durationMs,
        levels = if (recording && !paused) listOf(.2f, .7f, .4f, .95f, .6f, .2f, .35f, .7f) else List(8) { .08f },
    )
    when (fixture) {
        PreviewFixture.ChatVoiceSession -> SelfUIChatVoiceSession(state, onStart = start, onPause = pause, onStop = stop)
        PreviewFixture.ChatVoiceControls -> SelfUIChatVoiceControls(state, onStart = start, onPause = pause, onStop = stop)
        PreviewFixture.ChatVoiceButton -> Row(verticalAlignment = Alignment.CenterVertically) {
            SelfUIChatVoiceButton(recording, toggle)
            Spacer(Modifier.width(8.dp))
            SelfUIButton("切换启动阶段", toggle)
        }
        else -> SelfUIChatComposerDictationButton(recording, toggle)
    }
    if (fixture == PreviewFixture.ChatComposerDictationButton) {
        Text(if (completed) "示例转写：整理工作区摘要。" else "idle · 示例转写：尚未开始")
    }
}
