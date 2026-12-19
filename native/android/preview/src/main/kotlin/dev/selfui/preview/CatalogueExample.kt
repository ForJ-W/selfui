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

private val documents = listOf(SelfUIRecord("notes", "发布清单", "本地示例记录"), SelfUIRecord("guide", "组件指南", "本地示例记录"))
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
    var tags by remember(fixture, stateId) { mutableStateOf(listOf(if (fixture == PreviewFixture.ChatComposerReferences) "文档" else "文档")) }
    var size by remember(fixture, stateId) { mutableIntStateOf(6) }
    var files by remember(fixture, stateId) { mutableStateOf(listOf(SelfUISelectedFile("发布清单.txt", 6))) }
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
        PreviewFixture.Carousel -> SelfUICarousel(carouselSlides, choice, { choice = it }) { item ->
            val badge = when (item.id) {
                "core" -> "@selfui/core"
                "auth" -> "@selfui/auth"
                else -> "@selfui/account"
            }
            val badgeTone = when (item.id) {
                "core" -> SelfUITone.INFO
                "auth" -> SelfUITone.SUCCESS
                else -> SelfUITone.WARNING
            }
            val title = when (item.id) {
                "core" -> "设计系统原语"
                "auth" -> "OIDC 与登录界面"
                else -> "安全与账户设置"
            }
            val desc = when (item.id) {
                "core" -> "统一交互语义、可访问属性与 Web/原生契约。"
                "auth" -> "展示与配置托管认证流，不内置业务会话状态。"
                else -> "密码更新、OAuth 绑定解绑与安全退出流程。"
            }
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                SelfUIBadge(badge, tone = badgeTone)
                Text(title, color = SelfUIThemeColors.colorInk, fontSize = 15.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                Text(desc, color = SelfUIThemeColors.colorMuted, fontSize = 12.sp)
            }
        }
        PreviewFixture.CodeEditor -> { var source by remember { mutableStateOf("const ready = true;") }; SelfUICodeEditor(source, { source = it }, label = null, minLines = 10) }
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
                listOf(SelfUITableColumn("name", "文档", 320.dp)),
                listOf(
                    SelfUITableRow(mapOf("name" to "发布清单")),
                    SelfUITableRow(mapOf("name" to "组件指南")),
                ),
            )
        }
        PreviewFixture.Disclosure -> SelfUIDisclosure("发布说明", initiallyExpanded = (stateId == "expanded")) { Text("这次更新保留了草稿。") }
        // A relayed click must never open another application's windows or read any host documents.
        PreviewFixture.FileDropzone -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { SelfUIFileDropzone({}, title = "", actionLabel = "拖入本地文档"); Text(files.joinToString("、") { it.name }, color = SelfUIThemeColors.colorMuted) }
        PreviewFixture.FilePicker -> Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) { SelfUIFilePicker({}, label = "选择文档"); Text(files.joinToString("、") { it.name }, color = SelfUIThemeColors.colorMuted) }
        PreviewFixture.GradientText -> SelfUIGradientText("工作区指南")
        PreviewFixture.Icon -> SelfUIIcon(dev.selfui.core.SelfUIIconKind.Star, contentDescription = "收藏", size = 20.dp, filled = true)
        PreviewFixture.ImageViewer -> { SelfUIButton("查看封面", { active = true }); SelfUIImageViewer(active, { active = it }, "蓝色圆形封面", images = listOf(BlueCircleCover)) }
        PreviewFixture.InfiniteList -> SelfUIInfiniteList((1..size).toList(), modifier = Modifier.height(150.dp), onLoadMore = if (size < 60) ({ size += 4 }) else null) { Text("记录 $it", color = SelfUIThemeColors.colorInk, fontSize = 14.sp, lineHeight = 23.sp) }
        PreviewFixture.InlineAlert -> SelfUIInlineAlert(title = "待核对", message = "发布前请检查清单。", tone = SelfUITone.WARNING)
        PreviewFixture.NumberField -> SelfUINumberField(value, { value = it }, label = null, min = 0.0, max = 100.0)
        PreviewFixture.PageLoading -> SelfUIPageLoading(modifier = Modifier.height(180.dp), label = "正在整理工作区…")
        PreviewFixture.Popover -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            SelfUIButton("查看详情", { active = !active })
            SelfUIPopover(active, { active = false }) { Text("文档已就绪。") }
        }
        PreviewFixture.RadioGroup -> SelfUIRadioGroup("团队", listOf(SelfUIRadioOption("design", "设计"), SelfUIRadioOption("build", "研发")), choice, { choice = it })
        PreviewFixture.ResultState -> SelfUIResultState("核对完成", description = "所有示例记录已就绪。", tone = SelfUITone.SUCCESS)
        PreviewFixture.SelectedFiles -> { SelfUISelectedFiles(files, onRemove = { i -> files = files.filterIndexed { j, _ -> j != i } }); if (files.isEmpty()) Text("尚未选择文件") }
        PreviewFixture.Skeleton -> SelfUISkeleton(width = 180.dp, height = 18.dp)
        PreviewFixture.Slider -> SelfUISlider(value?.toFloat() ?: 0f, { value = it.toDouble() }, label = "不透明度", showValue = false)
        PreviewFixture.Spinner -> SelfUISpinner(label = "正在同步")
        PreviewFixture.Surface -> SelfUISurface(tone = SelfUISurfaceTone.MUTED) { Text("预览区 · 工作区指南") }
        PreviewFixture.TagInput -> SelfUITagInput(tags, { tags = it }, "标签", max = 5)
        PreviewFixture.TextField -> SelfUITextField(text, { text = it }, "文档标题", placeholder = "输入标题", keyboardOptions = editorOptions)
        PreviewFixture.ThemeModeButton -> Row(
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            SelfUIThemeModeButton(active, { active = !active })
            Text(if (active) "深色" else "浅色", color = SelfUIThemeColors.colorInk, fontSize = dev.selfui.core.generated.SelfUITokens.fontUi)
        }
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
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    SelfUIButton("添加消息", { feedback.message("已保存清单", SelfUITone.SUCCESS) })
                    SelfUIButton("添加通知", { feedback.notify("发布清单", "文档已更新。") })
                    SelfUIButton("排队两个确认", { listOf("检查清单？", "完成核对？").forEach { title -> feedback.confirm(title, "只影响本次演示。") { feedback.message("已确认：$title") } } })
                }
            }
        }
        PreviewFixture.AppShellAccountPanel -> SelfUIAppShellAccountPanel(SelfUIShellAccount("演示访客", onSignOut = { text = "未连接真实账户" }))
        PreviewFixture.DataWorkspace -> SelfUIDataWorkspace(
            header = {
                Text("工作区文档", color = SelfUIThemeColors.colorInk, fontSize = 15.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold)
            },
        ) { SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id }) }
        PreviewFixture.FormGrid -> SelfUIFormGrid {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                SelfUITextField(text, { text = it }, "名称", modifier = Modifier.weight(1f), keyboardOptions = editorOptions)
                SelfUITextField("", {}, "说明", modifier = Modifier.weight(0.6f), keyboardOptions = editorOptions)
            }
        }
        PreviewFixture.InlineNote -> SelfUIInlineNote("草稿只保存在本次演示中。")
        PreviewFixture.MetadataSummary -> SelfUIMetadataSummary(listOf(SelfUIKeyValueItem("版本", "2.4")))
        PreviewFixture.RecordList -> SelfUIRecordList(documents, selectedId = choice, onSelect = { choice = it.id })
        PreviewFixture.RecordRow -> SelfUIRecordRow(documents.first(), selected = active, onSelect = { active = !active })
        PreviewFixture.ResourceBrowserLayout -> SelfUIResourceBrowserLayout(
            list = { SelfUIRecordList(documents, onSelect = { text = it.title }) },
            detail = { SelfUIResourcePreview(text.ifEmpty { "选择文档以查看详情" }) {} },
        )
        PreviewFixture.ResourceIcon -> SelfUIResourceIcon("文档")
        PreviewFixture.ResourcePreview -> SelfUIResourcePreview("发布清单 · 版本 2.4") {}
        PreviewFixture.ResourceWorkspace -> SelfUIResourceWorkspace(
            preview = { SelfUIResourcePreview(text.ifEmpty { "组件指南" }) {} },
        ) { SelfUIRecordList(documents, onSelect = { text = it.title }) }
        PreviewFixture.AuthLoadingScreen -> SelfUIAuthLoadingScreen(Modifier.height(180.dp), "正在验证演示账户…", compactDots = true)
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
