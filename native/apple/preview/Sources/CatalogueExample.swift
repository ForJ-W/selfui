@_spi(Preview) import SelfUI
import SwiftUI

extension FixtureView {
    var additionalCatalogueExample: some View {
        VStack(alignment: .leading, spacing: 14) {
            PreviewFixtureHeading(platform: platform, title: state.target.rawValue.split(separator: "-").map(\.capitalized).joined())
            CatalogueExample(target: state.target, stateId: state.stateId)
        }.frame(maxWidth: .infinity, alignment: .leading).padding(24)
    }
}

private struct CatalogueExample: View {
    let target: PreviewTarget
    let stateId: String
    @State private var text = ""
    @State private var code = "const ready = true;"
    @State private var active: Bool
    @State private var selected: String?
    @State private var number = 40.0
    @State private var tags = ["文档"]
    @State private var batch = 8
    @State private var values: [String: String] = [:]
    @State private var files = [SelfUISelectedFile(url: URL(fileURLWithPath: "/example/notes.txt"), name: "发布清单.txt", sizeBytes: 128)]
    @StateObject private var feedback: SelfUIFeedbackState
    @StateObject private var toast: SelfUIToastState
    private let docs: [SelfUIRecord] = [.init(id: "notes", title: "发布清单", meta: "版本 2.4"), .init(id: "guide", title: "组件指南")]
    private let markdown = "## 发布摘要\n\n已完成 **交互验证**。\n\n- [x] 保留草稿\n- [ ] 核对文档\n\n| 平台 | 状态 |\n| --- | --- |\n| 原生 | 可预览 |\n\n```ts\nconst ready = true;\n```"

    init(target: PreviewTarget, stateId: String = "default") {
        self.target = target
        self.stateId = stateId
        let initialActive = (target == .disclosure && stateId == "expanded")
            || (target == .popover && stateId == "open")
            || (target == .themeModeButton && stateId == "active")
            || (target == .chatSidebarToggle && stateId == "open")
        _active = State(initialValue: initialActive)
        let initialSelected: String?
        if target == .carousel {
            initialSelected = stateId == "auth" ? "guide" : "notes"
        } else if (target == .colorSwatchGroup || target == .radioGroup) && stateId == "build" {
            initialSelected = "build"
        } else {
            initialSelected = "design"
        }
        _selected = State(initialValue: initialSelected)
        let toastMsg = (target == .toastProvider && stateId == "visible") ? "已保存清单" : nil
        _toast = StateObject(wrappedValue: SelfUIToastState(initialMessage: toastMsg))
        if target == .feedbackProvider && stateId == "notice" {
            _feedback = StateObject(wrappedValue: SelfUIFeedbackState(initialNoticeTitle: "发布清单", initialNoticeText: "文档已更新。"))
        } else if target == .feedbackProvider && stateId == "confirm" {
            _feedback = StateObject(wrappedValue: SelfUIFeedbackState(initialConfirmTitle: "检查清单？", initialConfirmMessage: "只影响本次演示。"))
        } else {
            _feedback = StateObject(wrappedValue: SelfUIFeedbackState())
        }
    }

    var body: some View {
        switch target {
        case .affix: SelfUIAffix { SelfUIBadge("工作区文档") }
        case .autocomplete: SelfUIAutocomplete(label: "团队", options: [.init("design", label: "设计"), .init("build", label: "研发")], initialQuery: stateId == "filtered" ? "设" : "") { text = $0.label }
        case .carousel: SelfUICarousel(items: [
            .init("notes", label: "基础组件") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUITag("@selfui/core", tone: .neutral)
                    Text("设计系统原语").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("统一交互语义、可访问属性与 Web/原生契约。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
            .init("auth", label: "身份认证") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUITag("@selfui/auth", tone: .info)
                    Text("登录与认证设置").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("OIDC、密钥输入与密码校验演示。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
            .init("guide", label: "账户管理") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUITag("@selfui/account", tone: .success)
                    Text("账户信息与安全").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("关联账户、密码更改与会话信息。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
        ], activeID: Binding(get: { selected ?? "notes" }, set: { selected = $0 }))
        case .codeEditor: SelfUICodeEditor(text: $code).frame(height: 160)
        case .collapse: SelfUICollapse(items: docs.map { item in .init(item.id, title: item.title) { Text("文档就绪") } }, expanded: stateId == "expanded" ? ["notes"] : [])
        case .colorSwatchGroup: SelfUIColorSwatchGroup(options: [.init("design", label: "设计", color: .blue), .init("build", label: "研发", color: .orange)], selectedValue: $selected)
        case .dataTable:
            VStack(alignment: .leading, spacing: 8) {
                Text("工作区文档").font(.system(size: SelfUITokens.Typography.small)).opacity(0.68)
                SelfUIDataTable(
                    columns: [.init("name", label: "文档"), .init("version", label: "版本"), .init("status", label: "状态")],
                    rows: [
                        .init("notes", values: ["name": "发布清单", "version": "v2.4", "status": "正常"]),
                        .init("guide", values: ["name": "组件指南", "version": "v2.4", "status": "正常"]),
                    ]
                )
            }
        case .disclosure: SelfUIDisclosure(title: "发布说明", isExpanded: $active) { Text("这次更新保留了草稿。") }
        case .fileDropzone: SelfUIFileDropzone(title: "拖入文档", description: "远程演示不接收设备文件。") { _ in }.disabled(true).allowsHitTesting(false)
        case .filePicker:
            SelfUIFilePicker(label: "选择文档") { _ in }.disabled(true).allowsHitTesting(false)
            Text("系统选择器仅在宿主应用内启用。")
        case .gradientText: SelfUIGradientText("工作区指南")
        case .icon: SelfUIIcon(systemImage: "star.fill", label: "收藏")
        case .imageViewer:
            if stateId == "open" {
                SelfUIImageViewer(image: Image(systemName: "photo"), label: "示例封面", initialPresented: true)
                    .frame(minHeight: 360)
            } else {
                SelfUIImageViewer(image: Image(systemName: "photo"), label: "示例封面")
                    .frame(height: 200)
            }
        case .infiniteList:
            ScrollView { SelfUIInfiniteList(items: (1...batch).map { SelfUIRecord(id: String($0), title: "记录 \($0)") }, loadMore: batch < 60 ? { batch += 4 } : nil) { Text($0.title) } }.frame(height: 200)
        case .inlineAlert: SelfUIInlineAlert(title: "待核对", message: "发布前请检查清单。", tone: .warning) { EmptyView() }
        case .numberField: SelfUINumberField(label: "条数", value: $number, range: 0...100)
        case .pageLoading: SelfUIPageLoading(label: "正在整理工作区…").frame(height: 180)
        case .popover:
            NativeFixtureButton("查看详情", "example:open") { active.toggle() }
            SelfUIPopover(isPresented: $active) { NativeFixtureButton("文档已就绪 · 关闭", "example:close") { active = false } }
        case .radioGroup: SelfUIRadioGroup(label: "团队", options: [.init("design", label: "设计"), .init("build", label: "研发")], selection: $selected)
        case .resultState: SelfUIResultState(title: "核对完成", description: "所有示例记录已就绪。", tone: .success) { EmptyView() }
        case .selectedFiles: SelfUISelectedFiles(files: files) { file in files.removeAll { $0.id == file.id } }
        case .skeleton:
            VStack(alignment: .leading, spacing: 8) {
                SelfUISkeleton(width: 220, height: 18)
                SelfUISkeleton(width: 150, height: 14)
            }
        case .slider: SelfUISlider(label: "不透明度", value: $number, range: 0...100)
        case .spinner: SelfUISpinner(label: "正在同步")
        case .surface: SelfUISurface { Text("预览区 · 工作区指南") }
        case .tagInput: SelfUITagInput(tags: $tags)
        case .textField: SelfUITextField(text: $text, label: "文档标题", placeholder: "输入标题")
        case .themeModeButton: SelfUIThemeModeButton(isDark: $active); Text(active ? "深色" : "浅色")
        case .toastProvider: SelfUIToastProvider(state: toast) { NativeFixtureButton("显示提示", "example:toast") { toast.show("已保存清单") } }.frame(height: 140)
        case .tooltip: SelfUITooltip("保存到当前演示", isOpen: stateId == "open") { Label("保存说明", systemImage: "info.circle") }
        case .feedbackProvider:
            SelfUIFeedbackProvider(state: feedback) {
                HStack {
                    NativeFixtureButton("添加消息", "example:message") { feedback.message("已保存清单", tone: .success) }
                    NativeFixtureButton("添加通知", "example:notice") { feedback.notify("发布清单", text: "文档已更新。") }
                }
                NativeFixtureButton("排队两个确认", "example:confirm") {
                    for title in ["检查清单？", "完成核对？"] { feedback.confirm(title, message: "只影响本次演示。") { feedback.message("已确认：\(title)"); return () } }
                }
            }
            .frame(minHeight: stateId == "confirm" ? 260 : nil)
        case .appShellAccountPanel: SelfUIAppShellAccountPanel(account: .init(name: "演示访客", description: "本地工作区"))
        case .dataWorkspace:
            SelfUIDataWorkspace(title: "工作区文档", subtitle: "共享规范与发布说明示例") {
                VStack(alignment: .leading, spacing: 10) {
                    SelfUIBadge("2 项记录", tone: .info)
                    list
                }
            }
        case .formGrid: SelfUIFormGrid(fields: [.init(name: "name", label: "名称"), .init(name: "note", label: "说明")], values: $values)
        case .inlineNote: SelfUIInlineNote(message: "草稿只保存在本次演示中。")
        case .metadataSummary: SelfUIMetadataSummary(items: [.init("版本", "2.4"), .init("状态", "就绪")])
        case .recordList: list
        case .recordRow: SelfUIRecordRow(record: docs[0], isSelected: active) { _ in active.toggle() }
        case .resourceBrowserLayout:
            SelfUIResourceBrowserLayout(sidebar: { list }, content: {
                SelfUIResourcePreview(title: text.isEmpty ? "设计令牌规范" : text, meta: "版本 2.4 · 14 KB") {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("版本 2.4 · 含字体、间距与组件边界约定。").font(.caption).foregroundStyle(.secondary)
                        SelfUIMetadataSummary(items: [.init("路径", "docs/tokens.md"), .init("状态", "已发布"), .init("大小", "14 KB")])
                    }
                }
            })
        case .resourceIcon: SelfUIResourceIcon(systemImage: "doc")
        case .resourcePreview: SelfUIResourcePreview(title: "发布清单", meta: "版本 2.4") { Text("文档就绪") }
        case .resourceWorkspace:
            SelfUIResourceWorkspace(resource: .init(id: "guide", title: "组件指南", description: "涵盖表单控件、对话框与多端原语边界。")) {
                VStack(alignment: .leading, spacing: 12) {
                    list
                    SelfUIMetadataSummary(items: [.init("文档", "components.md"), .init("版本", "2.4")])
                }
            }
        case .authLoadingScreen: SelfUIAuthLoadingScreen(title: "正在验证演示账户…").frame(height: 200)
        case .chatActivityIcon: SelfUIChatActivityIcon(active: true)
        case .chatComposerPlanButton: SelfUIChatComposerPlanButton(active: !active) { active = !$0 }
        case .chatComposerReferences: SelfUIChatComposerReferences(items: tags.map { .init(id: $0, title: $0) }) { id in tags.removeAll { $0 == id } }
        case .chatMarkdown: SelfUIChatMarkdown(markdown, onCopy: { _ in text = "已复制到本次预览" }); Text(text)
        case .chatPageNotice: SelfUIChatPageNotice("只使用本地示例。")
        case .chatRetryButton: SelfUIChatRetryButton { text = "已重新载入样例" }; Text(text)
        case .chatSidebarToggle: SelfUIChatSidebarToggle(isOpen: active) { active.toggle() }; if active { Text("工作区会话") }
        case .chatTurn: SelfUIChatTurn(label: "演示对话") { SelfUIChatContent("已收到工作区摘要。") }
        case .chatVoiceStartIcon: SelfUIChatVoiceStartIcon()
        default: EmptyView() // Other targets are routed to their own views by FixtureView.
        }
    }
    private var list: some View { SelfUIRecordList(records: docs, selectedID: selected) { selected = $0.id; text = $0.title } }
}
