package dev.selfui.preview

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.selfui.core.*
import dev.selfui.core.generated.SelfUISurfaceTone
import dev.selfui.core.generated.SelfUITone

private val documents = listOf(SelfUIRecord("notes", "发布清单", "版本 2.4"), SelfUIRecord("guide", "组件指南", "本地文档"))
private val carouselSlides = listOf(
    SelfUICarouselItem("core", "基础组件"),
    SelfUICarouselItem("auth", "身份认证"),
    SelfUICarouselItem("account", "账户管理"),
)
private const val summary = "## 发布摘要\n\n已完成 **交互验证**。\n\n- [x] 保留草稿\n- [ ] 核对文档\n\n| 平台 | 状态 |\n| --- | --- |\n| 原生 | 可预览 |\n\n```ts\nconst ready = true;\n```"

@Composable
internal fun CatalogueExample(fixture: PreviewFixture, stateId: String = "default") {
    var text by remember(fixture, stateId) {
        mutableStateOf(if (fixture == PreviewFixture.Autocomplete && stateId == "filtered") "设计" else "")
    }
    var active by remember(fixture, stateId) {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.ImageViewer, PreviewFixture.Popover -> stateId == "open"
                PreviewFixture.ThemeModeButton -> stateId == "active"
                PreviewFixture.ChatSidebarToggle -> stateId == "open"
                PreviewFixture.ChatComposerPlanButton -> true
                else -> false
            },
        )
    }
    var choice by remember(fixture, stateId) {
        mutableStateOf(
            when (fixture) {
                PreviewFixture.Carousel -> if (stateId == "auth") "auth" else "core"
                PreviewFixture.RadioGroup, PreviewFixture.ColorSwatchGroup -> if (stateId == "build") "build" else "design"
                else -> "design"
            },
        )
    }
    var value by remember(fixture, stateId) { mutableStateOf<Double?>(40.0) }
    var tags by remember(fixture, stateId) { mutableStateOf(listOf("文档")) }
    var size by remember(fixture, stateId) { mutableIntStateOf(8) }
    var files by remember(fixture, stateId) { mutableStateOf(listOf(SelfUISelectedFile("发布清单.txt", 128))) }
    when (fixture) {
        PreviewFixture.Affix -> Column(modifier = Modifier.heightIn(max = 128.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            SelfUIAffix { SelfUIBadge("工作区") }
            repeat(5) { idx -> Text("记录 ${idx + 1}", color = SelfUIThemeColors.colorInk) }
        }
        PreviewFixture.Autocomplete -> SelfUIAutocomplete(
            text, { text = it },
            listOf(SelfUIAutocompleteOption("design", "设计"), SelfUIAutocompleteOption("build", "研发")),
            label = "团队", initialExpanded = (stateId == "filtered"),
        )
        PreviewFixture.Carousel -> SelfUICarousel(carouselSlides, choice, { choice = it }) { Text("${it.label} · 文档就绪") }
        PreviewFixture.CodeEditor -> { var source by remember { mutableStateOf("const ready = true;") }; SelfUICodeEditor(source, { source = it }, label = "演示代码", minLines = 4) }
        PreviewFixture.Collapse -> SelfUICollapse(
            documents.map { SelfUICollapseItem(it.id, it.title) },
            initialSelected = if (stateId == "expanded") setOf("notes") else emptySet(),
        ) { Text("最后更新：今天 · ${it.title}") }
        PreviewFixture.ColorSwatchGroup -> SelfUIColorSwatchGroup(
            choice,
            listOf(
                SelfUIColorOption("design", "设计", Color(0xFF385970)),
                SelfUIColorOption("build", "研发", Color(0xFF786343)),
            ),
            { choice = it },
        )
        PreviewFixture.DataTable -> Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("工作区文档", color = SelfUIThemeColors.colorMuted, fontSize = dev.selfui.core.generated.SelfUITokens.fontSmall)
            SelfUIDataTable(
                listOf(
                    SelfUITableColumn("name", "文档", 110.dp),
                    SelfUITableColumn("version", "版本", 80.dp),
                    SelfUITableColumn("status", "状态", 80.dp),
                ),
                listOf(
                    SelfUITableRow(mapOf("name" to "发布清单", "version" to "v2.4", "status" to "正常")),
                    SelfUITableRow(mapOf("name" to "组件指南", "version" to "v2.4", "status" to "正常")),
                ),
            )
        }
        PreviewFixture.Disclosure -> SelfUIDisclosure("发布说明", initiallyExpanded = (stateId == "expanded")) { Text("这次更新保留了草稿。") }
        // A relayed click must never open another application's windows or read any host documents.
        PreviewFixture.FileDropzone -> { SelfUIFileDropzone({}, title = "拖入本地文档"); Text(files.joinToString("、") { it.name }, color = SelfUIThemeColors.colorMuted) }
        PreviewFixture.FilePicker -> { SelfUIFilePicker({}, label = "选择文档"); Text(files.joinToString("、") { it.name }, color = SelfUIThemeColors.colorMuted) }
        PreviewFixture.GradientText -> SelfUIGradientText("工作区指南")
        PreviewFixture.Icon -> SelfUIIcon(contentDescription = "收藏") { Text("★") }
        PreviewFixture.ImageViewer -> { SelfUIButton("查看封面", { active = true }); SelfUIImageViewer(active, { active = it }, "蓝色圆形封面", images = listOf(SampleCover)) }
        PreviewFixture.InfiniteList -> SelfUIInfiniteList((1..size).toList(), modifier = Modifier.height(200.dp), onLoadMore = if (size < 60) ({ size += 4 }) else null) { Text("记录 $it") }
        PreviewFixture.InlineAlert -> SelfUIInlineAlert(title = "待核对", message = "发布前请检查清单。", tone = SelfUITone.WARNING)
        PreviewFixture.NumberField -> SelfUINumberField(value, { value = it }, label = "条数", min = 0.0, max = 100.0)
        PreviewFixture.PageLoading -> SelfUIPageLoading(modifier = Modifier.height(180.dp), label = "正在整理工作区…")
        PreviewFixture.Popover -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIButton("查看详情", { active = !active })
            SelfUIPopover(active, { active = false }) { Text("文档已就绪。") }
        }
        PreviewFixture.RadioGroup -> SelfUIRadioGroup("团队", listOf(SelfUIRadioOption("design", "设计"), SelfUIRadioOption("build", "研发")), choice, { choice = it })
        PreviewFixture.ResultState -> SelfUIResultState("核对完成", description = "所有示例记录已就绪。", tone = SelfUITone.SUCCESS)
        PreviewFixture.SelectedFiles -> { SelfUISelectedFiles(files, onRemove = { i -> files = files.filterIndexed { j, _ -> j != i } }); if (files.isEmpty()) Text("尚未选择文件") }
        PreviewFixture.Skeleton -> SelfUISkeleton(width = 180.dp, height = 18.dp)
        PreviewFixture.Slider -> SelfUISlider(value?.toFloat() ?: 0f, { value = it.toDouble() }, label = "不透明度")
        PreviewFixture.Spinner -> SelfUISpinner(label = "正在同步")
        PreviewFixture.Surface -> SelfUISurface(tone = SelfUISurfaceTone.MUTED) { Text("预览区 · 工作区指南") }
        PreviewFixture.TagInput -> SelfUITagInput(tags, { tags = it }, "标签", max = 5)
        PreviewFixture.TextField -> SelfUITextField(text, { text = it }, "文档标题", placeholder = "输入标题", keyboardOptions = editorOptions)
        PreviewFixture.ThemeModeButton -> { SelfUIThemeModeButton(active, { active = !active }); Text(if (active) "深色" else "浅色") }
        PreviewFixture.ToastProvider -> {
            val toast = rememberSelfUIToastState()
            LaunchedEffect(stateId) { if (stateId == "visible") toast.show("已保存清单") }
            SelfUIToastProvider(Modifier.fillMaxWidth().height(140.dp), state = toast) {
                SelfUIButton("显示提示", { toast.show("已保存清单") })
            }
        }
        PreviewFixture.Tooltip -> SelfUITooltip(
            content = { SelfUIButton("保存说明", {}) },
            initialOpen = (stateId == "open"),
            tooltip = { Text("保存到当前演示") },
        )
        PreviewFixture.FeedbackProvider -> {
            val feedback = rememberSelfUIFeedbackState()
            LaunchedEffect(stateId) {
                if (stateId == "notice") {
                    feedback.message("已保存清单", SelfUITone.SUCCESS)
                    feedback.notify("发布清单", "文档已更新。")
                } else if (stateId == "confirm") {
                    feedback.confirm("检查清单？", "只影响本次演示。") {}
                }
            }
            SelfUIFeedbackProvider(state = feedback) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("添加消息", { feedback.message("已保存清单", SelfUITone.SUCCESS) })
                    SelfUIButton("添加通知", { feedback.notify("发布清单", "文档已更新。") })
                }
                SelfUIButton("排队两个确认", { listOf("检查清单？", "完成核对？").forEach { title -> feedback.confirm(title, "只影响本次演示。") { feedback.message("已确认：$title") } } })
            }
        }
        PreviewFixture.AppShellAccountPanel -> SelfUIAppShellAccountPanel(SelfUIShellAccount("演示访客", "本地工作区"))
        PreviewFixture.DataWorkspace -> SelfUIDataWorkspace(
            header = {
                SelfUIPageHeader(
                    title = "工作区文档",
                    subtitle = "共享规范与发布说明示例",
                    actions = { SelfUIBadge("2 项记录", tone = SelfUITone.INFO) },
                )
            },
        ) { SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id }) }
        PreviewFixture.FormGrid -> SelfUIFormGrid {
            SelfUITextField(text, { text = it }, "名称", keyboardOptions = editorOptions)
            SelfUITextField("", {}, "说明", keyboardOptions = editorOptions)
        }
        PreviewFixture.InlineNote -> SelfUIInlineNote("草稿只保存在本次演示中。")
        PreviewFixture.MetadataSummary -> SelfUIMetadataSummary(listOf(SelfUIKeyValueItem("版本", "2.4"), SelfUIKeyValueItem("状态", "就绪")))
        PreviewFixture.RecordList -> SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id })
        PreviewFixture.RecordRow -> SelfUIRecordRow(documents.first(), selected = active, onSelect = { active = !active })
        PreviewFixture.ResourceBrowserLayout -> SelfUIResourceBrowserLayout(
            list = { SelfUIRecordList(documents, onSelect = { text = it.title }) },
            detail = {
                SelfUIResourcePreview(text.ifEmpty { "设计令牌规范" }) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("版本 2.4 · 含字体、间距与组件边界约定。", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                        SelfUIMetadataSummary(listOf(
                            SelfUIKeyValueItem("路径", "docs/tokens.md"),
                            SelfUIKeyValueItem("状态", "已发布"),
                            SelfUIKeyValueItem("大小", "14 KB"),
                        ))
                    }
                }
            },
        )
        PreviewFixture.ResourceIcon -> SelfUIResourceIcon("文档")
        PreviewFixture.ResourcePreview -> SelfUIResourcePreview("发布清单") { Text("版本 2.4 · 文档就绪") }
        PreviewFixture.ResourceWorkspace -> SelfUIResourceWorkspace(
            preview = {
                SelfUIResourcePreview(text.ifEmpty { "组件指南" }) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("涵盖表单控件、对话框与多端原语边界。", color = SelfUIThemeColors.colorMuted, fontSize = 13.sp)
                        SelfUIMetadataSummary(listOf(
                            SelfUIKeyValueItem("文档", "components.md"),
                            SelfUIKeyValueItem("版本", "2.4"),
                        ))
                    }
                }
            },
        ) { SelfUIRecordList(documents, onSelect = { text = it.title }) }
        PreviewFixture.AuthLoadingScreen -> SelfUIAuthLoadingScreen(Modifier.height(200.dp), "正在验证演示账户…")
        PreviewFixture.ChatActivityIcon -> SelfUIChatActivityIcon(active = true)
        PreviewFixture.ChatComposerPlanButton -> SelfUIChatComposerPlanButton(active, { active = it })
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
