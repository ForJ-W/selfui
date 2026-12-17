package dev.selfui.preview

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.unit.dp
import dev.selfui.core.*
import dev.selfui.core.generated.SelfUITokens
import dev.selfui.core.generated.SelfUITone

private val documents = listOf(SelfUIRecord("notes", "发布清单", "版本 2.4"), SelfUIRecord("guide", "组件指南", "本地文档"))
private const val summary = "## 发布摘要\n\n已完成 **交互验证**。\n\n- [x] 保留草稿\n- [ ] 核对文档\n\n| 平台 | 状态 |\n| --- | --- |\n| 原生 | 可预览 |\n\n```ts\nconst ready = true;\n```"

@Composable
internal fun CatalogueExample(fixture: PreviewFixture) {
    var text by remember(fixture) { mutableStateOf("") }
    var active by remember(fixture) { mutableStateOf(false) }
    var choice by remember(fixture) { mutableStateOf("design") }
    var value by remember(fixture) { mutableStateOf<Double?>(40.0) }
    var tags by remember(fixture) { mutableStateOf(listOf("文档")) }
    var size by remember(fixture) { mutableIntStateOf(8) }
    var files by remember(fixture) { mutableStateOf(listOf(SelfUISelectedFile("发布清单.txt", 128))) }
    when (fixture) {
        PreviewFixture.Affix -> SelfUIAffix { SelfUIBadge("工作区文档") }
        PreviewFixture.Autocomplete -> SelfUIAutocomplete(text, { text = it }, listOf(SelfUIAutocompleteOption("design", "设计"), SelfUIAutocompleteOption("build", "研发")), label = "团队")
        PreviewFixture.Carousel -> SelfUICarousel(documents.map { SelfUICarouselItem(it.id, it.title) }, choice, { choice = it }) { Text("${it.label} · 文档就绪") }
        PreviewFixture.CodeEditor -> { var source by remember { mutableStateOf("const ready = true;") }; SelfUICodeEditor(source, { source = it }, label = "演示代码", minLines = 4) }
        PreviewFixture.Collapse -> SelfUICollapse(documents.map { SelfUICollapseItem(it.id, it.title) }) { Text("发布说明 · ${it.title}") }
        PreviewFixture.ColorSwatchGroup -> SelfUIColorSwatchGroup(choice, listOf(SelfUIColorOption("design", "设计", SelfUIThemeColors.colorAccent), SelfUIColorOption("build", "研发", SelfUIThemeColors.colorWarning)), { choice = it })
        PreviewFixture.DataTable -> SelfUIDataTable(listOf(SelfUITableColumn("name", "文档")), documents.map { SelfUITableRow(mapOf("name" to it.title)) })
        PreviewFixture.Disclosure -> SelfUIDisclosure("发布说明") { Text("这次更新保留了草稿。") }
        // A relayed click must never open another application's windows or read any host documents.
        PreviewFixture.FileDropzone -> { SelfUIFileDropzone({}, title = "拖入文档", enabled = false); Text("远程演示不接收设备文件。") }
        PreviewFixture.FilePicker -> { SelfUIFilePicker({}, label = "选择文档", enabled = false); Text("系统选择器仅在宿主应用内启用。") }
        PreviewFixture.GradientText -> SelfUIGradientText("工作区指南")
        PreviewFixture.Icon -> SelfUIIcon(contentDescription = "收藏") { Text("★") }
        PreviewFixture.ImageViewer -> { SelfUIButton("查看封面", { active = true }); SelfUIImageViewer(active, { active = it }, "示例封面", images = listOf(ColorPainter(SelfUIThemeColors.colorAccent))) }
        PreviewFixture.InfiniteList -> SelfUIInfiniteList((1..size).toList(), modifier = Modifier.height(200.dp), onLoadMore = if (size < 60) ({ size += 4 }) else null) { Text("记录 $it") }
        PreviewFixture.InlineAlert -> SelfUIInlineAlert(title = "待核对", message = "发布前请检查清单。", tone = SelfUITone.WARNING)
        PreviewFixture.NumberField -> SelfUINumberField(value, { value = it }, label = "条数", min = 0.0, max = 100.0)
        PreviewFixture.PageLoading -> SelfUIPageLoading(modifier = Modifier.height(180.dp), label = "正在整理工作区…")
        PreviewFixture.Popover -> { SelfUIButton("查看详情", { active = true }); SelfUIPopover(active, { active = false }) { SelfUIButton("文档已就绪 · 关闭", { active = false }) } }
        PreviewFixture.RadioGroup -> SelfUIRadioGroup("团队", listOf(SelfUIRadioOption("design", "设计"), SelfUIRadioOption("build", "研发")), choice, { choice = it })
        PreviewFixture.ResultState -> SelfUIResultState("核对完成", description = "所有示例记录已就绪。", tone = SelfUITone.SUCCESS)
        PreviewFixture.SelectedFiles -> { SelfUISelectedFiles(files, onRemove = { i -> files = files.filterIndexed { j, _ -> j != i } }); if (files.isEmpty()) Text("尚未选择文件") }
        PreviewFixture.Skeleton -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { SelfUISkeleton(width = 180.dp, height = 16.dp); SelfUISkeleton(width = 120.dp, height = 12.dp) }
        PreviewFixture.Slider -> SelfUISlider(value?.toFloat() ?: 0f, { value = it.toDouble() }, label = "不透明度")
        PreviewFixture.Spinner -> SelfUISpinner(label = "正在同步")
        PreviewFixture.Surface -> SelfUISurface { Text("预览区 · 工作区指南") }
        PreviewFixture.TagInput -> SelfUITagInput(tags, { tags = it }, "标签", max = 5)
        PreviewFixture.TextField -> SelfUITextField(text, { text = it }, "文档标题", placeholder = "输入标题", keyboardOptions = editorOptions)
        PreviewFixture.ThemeModeButton -> { SelfUIThemeModeButton(active, { active = !active }); Text(if (active) "深色" else "浅色") }
        PreviewFixture.ToastProvider -> { val toast = rememberSelfUIToastState(); SelfUIToastProvider(Modifier.fillMaxWidth().height(140.dp), state = toast) { SelfUIButton("显示提示", { toast.show("已保存清单") }) } }
        PreviewFixture.Tooltip -> SelfUITooltip(content = { Text("保存说明") }, tooltip = { Text("保存到当前演示") })
        PreviewFixture.FeedbackProvider -> {
            val feedback = rememberSelfUIFeedbackState()
            SelfUIFeedbackProvider(state = feedback) {
                Row { SelfUIButton("添加消息", { feedback.message("已保存清单", SelfUITone.SUCCESS) }); SelfUIButton("添加通知", { feedback.notify("发布清单", "文档已更新。") }) }
                SelfUIButton("排队两个确认", { listOf("检查清单？", "完成核对？").forEach { title -> feedback.confirm(title, "只影响本次演示。") { feedback.message("已确认：$title") } } })
            }
        }
        PreviewFixture.AppShellAccountPanel -> SelfUIAppShellAccountPanel(SelfUIShellAccount("演示访客", "本地工作区"))
        PreviewFixture.DataWorkspace -> SelfUIDataWorkspace(header = { Text("工作区文档") }) { SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id }) }
        PreviewFixture.FormGrid -> SelfUIFormGrid { SelfUITextField(text, { text = it }, "名称", keyboardOptions = editorOptions) }
        PreviewFixture.InlineNote -> SelfUIInlineNote("草稿只保存在本次演示中。")
        PreviewFixture.MetadataSummary -> SelfUIMetadataSummary(listOf(SelfUIKeyValueItem("版本", "2.4"), SelfUIKeyValueItem("状态", "就绪")))
        PreviewFixture.RecordList -> SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id })
        PreviewFixture.RecordRow -> SelfUIRecordRow(documents.first(), selected = active, onSelect = { active = !active })
        PreviewFixture.ResourceBrowserLayout -> SelfUIResourceBrowserLayout(list = { SelfUIRecordList(documents, onSelect = { text = it.title }) }, detail = { Text(text.ifEmpty { "选择文档以查看详情" }) })
        PreviewFixture.ResourceIcon -> SelfUIResourceIcon("文档")
        PreviewFixture.ResourcePreview -> SelfUIResourcePreview("发布清单") { Text("版本 2.4 · 文档就绪") }
        PreviewFixture.ResourceWorkspace -> SelfUIResourceWorkspace(preview = { Text(text.ifEmpty { "组件指南" }) }) { SelfUIRecordList(documents, onSelect = { text = it.title }) }
        PreviewFixture.AuthLoadingScreen -> SelfUIAuthLoadingScreen(Modifier.height(200.dp), "正在验证演示账户…")
        PreviewFixture.ChatActivityIcon -> SelfUIChatActivityIcon(active = true)
        PreviewFixture.ChatComposerPlanButton -> SelfUIChatComposerPlanButton(!active, { active = !it })
        PreviewFixture.ChatComposerReferences -> SelfUIChatComposerReferences(tags.map { SelfUIChatComposerReference(it, it) }, onRemove = { id -> tags = tags - id })
        PreviewFixture.ChatMarkdown -> { SelfUIChatMarkdown(summary, onCopy = { text = "已复制到本次预览" }); if (text.isNotEmpty()) Text(text) }
        PreviewFixture.ChatPageNotice -> SelfUIChatPageNotice("只使用本地示例。")
        PreviewFixture.ChatRetryButton -> { SelfUIChatRetryButton({ text = "已重新载入样例" }); Text(text) }
        PreviewFixture.ChatSidebarToggle -> { SelfUIChatSidebarToggle(active, { active = !active }); if (active) Text("工作区会话") }
        PreviewFixture.ChatTurn -> SelfUIChatTurn("演示对话") { SelfUIChatContent("已收到工作区摘要。") }
        PreviewFixture.ChatVoiceStartIcon -> SelfUIChatVoiceStartIcon()
        else -> error("Not a catalogue example: $fixture")
    }
}
