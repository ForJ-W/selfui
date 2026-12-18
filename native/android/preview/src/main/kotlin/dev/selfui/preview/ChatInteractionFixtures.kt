package dev.selfui.preview

import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
    SelfUIChatAttachment("release-notes.md", 2_048, "text/markdown"),
    SelfUIChatAttachment("cover.png", 8_192, "image/png", image = SampleCover),
)
internal val demoProjects = listOf(SelfUIChatChoice("docs", "组件文档"), SelfUIChatChoice("release", "发布工作区"))
private val demoModels = listOf(SelfUIChatChoice("brief", "快速摘要"), SelfUIChatChoice("detail", "深入说明"))
private val demoSpeeds = listOf(SelfUIChatChoice("normal", "均衡"), SelfUIChatChoice("fast", "快速"))
private const val initialMessage = "请核对演示发布说明。"

@Composable
internal fun ChatInteractionFixture(fixture: PreviewFixture, stateId: String = "default") {
    var report by remember { mutableStateOf("") }
    when (fixture) {
        PreviewFixture.ChatProjectDialog -> {
            var open by remember(stateId) { mutableStateOf(stateId == "open") }
            var project by remember { mutableStateOf(demoProjects.first().value) }
            SelfUIButton("选择演示项目", { open = true })
            SelfUIChatProjectDialog(open, { open = it; if (!it) report = "已取消，未更改项目。" }, onSubmit = { value ->
                project = value
                open = false
                report = "已选定演示项目。"
            }, projects = demoProjects, selectedValue = project)
            Text("当前项目：${demoProjects.first { it.value == project }.label}")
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
                PreviewFixture.ChatComposerSelect -> SelfUIChatComposerSelect(value, options, change, label = "上下文")
                PreviewFixture.ChatComposerSpeedPicker -> SelfUIChatComposerSpeedPicker(value, options, change)
                else -> SelfUIChatComposerModelPicker(value, options, change)
            }
            Text("当前选项：${options.first { it.value == value }.label}")
        }
        PreviewFixture.ChatAttachments -> {
            var files by remember { mutableStateOf(demoFiles) }
            SelfUIChatAttachments(files, onRemove = { index ->
                report = "已移除 ${files[index].name}（演示附件）"
                files = files.filterIndexed { i, _ -> i != index }
            })
            SelfUIButton("还原演示附件", { files = demoFiles; report = "" }, enabled = files.size < demoFiles.size)
        }
        PreviewFixture.ChatAttachmentPreview -> SelfUIChatAttachmentPreview(demoFiles[1], onOpen = { report = "已选择内置封面，没有打开本地文件。" })
        PreviewFixture.ChatVoiceSession, PreviewFixture.ChatVoiceControls, PreviewFixture.ChatVoiceButton, PreviewFixture.ChatComposerDictationButton ->
            VoiceFixture(fixture, stateId)
        PreviewFixture.ChatComposerAttachmentsMenu -> SelfUIChatComposerAttachmentsMenu(
            onPickFiles = { report = "已加入演示附件 release-notes.md" }, onPickImages = { report = "已加入演示附件 cover.png" },
        )
        PreviewFixture.ChatComposerMenu -> SelfUIChatComposerMenu(listOf(
            SelfUIActionItem("清空演示草稿", onSelect = { report = "已清空当前演示的草稿。" }),
            SelfUIActionItem("查看快捷键", onSelect = { report = "可用：Enter 提交当前演示。" }),
            SelfUIActionItem("不可用操作", disabled = true),
        ))
        PreviewFixture.ChatComposerRunActions -> {
            var running by remember(stateId) { mutableStateOf(stateId == "running") }
            SelfUIChatComposerRunActions(
                running = running,
                onStop = { running = false; report = "已停止本地演示运行。" },
                onSend = if (running) null else { { running = true; report = "已启动本地演示运行，不请求模型。" } },
                onQueue = if (running) { { report = "已添加一条本地排队消息。" } } else null,
            )
        }
        PreviewFixture.ChatInlineMessageEdit -> {
            var message by remember(stateId) { mutableStateOf(initialMessage) }
            var draft by remember(stateId) { mutableStateOf(message) }
            var open by remember(stateId) { mutableStateOf(stateId != "saved") }
            if (open) SelfUIChatInlineMessageEdit(
                draft, { draft = it.take(128) },
                onSave = { if (draft.isNotBlank()) { message = draft.trim(); open = false; report = "已保存演示消息。" } },
                onCancel = { open = false; report = "已取消编辑。" }, keyboardOptions = editorOptions,
            ) else {
                SelfUIChatUserMessage(message)
                SelfUIButton("继续编辑", { draft = message; open = true })
            }
        }
        PreviewFixture.ChatLanding -> SelfUIChatLanding(subtitle = "选择一个起始问题，不调用模型。", prompts = listOf(
            SelfUIChatFollowUp("打开示例") { report = "已选起始问题：打开示例。" },
            SelfUIChatFollowUp("查看摘要") { report = "已选起始问题：查看摘要。" },
        ))
        PreviewFixture.ChatMessageActions -> {
            var deleted by remember { mutableStateOf(false) }
            if (deleted) SelfUIButton("还原演示消息", { deleted = false; report = "" })
            else {
                SelfUIChatUserMessage(initialMessage)
                SelfUIChatMessageActions(
                    onCopy = { report = "已复制到当前演示：$initialMessage" },
                    onEdit = { report = "已选择编辑这条示例消息。" },
                    onDelete = { deleted = true; report = "已从当前演示移除消息。" },
                )
            }
        }
        PreviewFixture.ChatArtifactPanel -> {
            var open by remember { mutableStateOf(false) }
            SelfUIChatArtifactPanel(Modifier.height(190.dp), title = "发布摘要", actions = {
                SelfUIButton(if (open) "收起" else "打开", { open = !open })
            }) { Text(if (open) "检查 3 项 · 通过 3 项 · 等待人工验收" else "点击打开查看内置产物。") }
        }
        PreviewFixture.ChatSessionNavigation, PreviewFixture.ChatHistorySidebar, PreviewFixture.ChatConversationSidebar -> {
            var selected by remember { mutableStateOf("overview") }
            val sessions = listOf(
                SelfUIChatSession("overview", "工作区摘要", "今天 · 10:42", active = selected == "overview"),
                SelfUIChatSession("release", "发布验收", "今天 · 09:20", active = selected == "release", unread = if (selected == "release") 0 else 1),
            )
            val webSessions = listOf(
                SelfUIChatSession("composer", "窄屏会话抽屉适配", "web · main", active = false),
                SelfUIChatSession("docs", "多端快照验收清单", "docs · main", active = false),
            )
            val groups = listOf(
                SelfUIChatSessionGroup("优先事项", sessions),
                SelfUIChatSessionGroup("web", webSessions),
            )
            val select: (SelfUIChatSession) -> Unit = { selected = it.id; report = "当前会话：${it.title}" }
            val newChat: () -> Unit = { selected = ""; report = "已打开空白演示会话。" }
            when (fixture) {
                PreviewFixture.ChatSessionNavigation -> SelfUIChatSessionNavigation(sessions, select)
                PreviewFixture.ChatHistorySidebar -> SelfUIChatHistorySidebar(groups, select, onNewChat = newChat)
                else -> SelfUIChatConversationSidebar(groups, select, Modifier.height(275.dp), onNewChat = newChat, onSearch = { report = "本地会话：工作区摘要、发布验收" })
            }
        }
        PreviewFixture.ChatActivityViewButton -> {
            var open by remember { mutableStateOf(false) }
            SelfUIChatActivityViewButton(open, { open = !open })
            Text(if (open) "活动：已核对 3 项演示清单。" else "对话：请查看演示清单。")
        }
        PreviewFixture.ChatFileList -> SelfUIChatFileList(demoFiles, onOpen = { report = "已选择 ${it.name}（演示文件）" })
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
    val state = SelfUIChatVoiceState(recording = recording, paused = paused, durationMs = if (recording || completed) 7_000 else 0,
        levels = if (recording && !paused) listOf(.2f, .7f, .4f, .95f, .6f, .2f, .35f, .7f) else List(8) { .08f })
    Text("使用合成样本，不调用麦克风。")
    when (fixture) {
        PreviewFixture.ChatVoiceSession -> SelfUIChatVoiceSession(state, onStart = start, onPause = pause, onStop = stop)
        PreviewFixture.ChatVoiceControls -> SelfUIChatVoiceControls(state, onStart = start, onPause = pause, onStop = stop)
        PreviewFixture.ChatVoiceButton -> SelfUIChatVoiceButton(recording, toggle)
        else -> SelfUIChatComposerDictationButton(recording, toggle)
    }
    Text(when {
        completed && fixture == PreviewFixture.ChatComposerDictationButton -> "演示转写：预检通过，等待验收。"
        completed -> "合成样本已结束。"
        paused -> "合成样本已暂停。"
        recording -> "正在演示语音。"
        else -> "尚未开始。"
    })
}
