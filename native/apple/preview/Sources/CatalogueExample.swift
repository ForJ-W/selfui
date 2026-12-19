@_spi(Preview) import SelfUI
import SwiftUI

extension FixtureView {
    var additionalCatalogueExample: some View {
        VStack(alignment: .leading, spacing: 14) {
            PreviewFixtureHeading(platform: platform, title: state.target.rawValue.split(separator: "-").map(\.capitalized).joined())
            CatalogueExample(target: state.target, stateId: state.stateId)
        }.frame(maxWidth: .infinity, alignment: .leading).padding(28)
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
    @State private var files = [SelfUISelectedFile(url: URL(fileURLWithPath: "/example/notes.txt"), name: "发布清单.txt", sizeBytes: 6)]
    @StateObject private var feedback: SelfUIFeedbackState
    @StateObject private var toast: SelfUIToastState
    private let docs: [SelfUIRecord] = [.init(id: "notes", title: "发布清单", meta: "本地示例记录"), .init(id: "guide", title: "组件指南", meta: "本地示例记录")]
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
            initialSelected = stateId == "auth" ? "auth" : "notes"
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
        case .affix:
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 8, pinnedViews: [.sectionHeaders]) {
                    Section(header: SelfUIAffix { SelfUIBadge("工作区") }.frame(maxWidth: .infinity, alignment: .leading)) {
                        ForEach(1...9, id: \.self) { Text("记录 \($0)") }
                    }
                }
            }
            .frame(maxHeight: 120)
        case .autocomplete:
            SelfUIAutocomplete(label: "团队", options: [.init("design", label: "设计"), .init("build", label: "研发")], initialQuery: stateId == "filtered" ? "设" : "", initialOpen: stateId == "filtered") { text = $0.label }
        case .carousel: SelfUICarousel(items: [
            .init("notes", label: "基础组件") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUIBadge("@selfui/core", tone: .info)
                    Text("设计系统原语").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("统一交互语义、可访问属性与 Web/原生契约。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
            .init("auth", label: "身份认证") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUIBadge("@selfui/auth", tone: .success)
                    Text("OIDC 与登录界面").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("展示与配置托管认证流，不内置业务会话状态。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
            .init("guide", label: "账户管理") {
                VStack(alignment: .leading, spacing: 6) {
                    SelfUIBadge("@selfui/account", tone: .warning)
                    Text("安全与账户设置").font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Text("密码更新、OAuth 绑定解绑与安全退出流程。").font(.system(size: SelfUITokens.Typography.ui)).opacity(0.72)
                }
            },
        ], activeID: Binding(get: { selected ?? "notes" }, set: { selected = $0 }))
        case .codeEditor: SelfUICodeEditor(text: $code).frame(height: 160)
        case .collapse: SelfUICollapse(items: docs.map { item in .init(item.id, title: item.title) { Text(item.id == "notes" ? "发布前核对清单与版本状态已就绪。" : "包含核心控件语义与主题规范。") } }, expanded: stateId == "expanded" ? ["notes"] : [])
        case .colorSwatchGroup: SelfUIColorSwatchGroup(options: [.init("design", label: "设计", color: Color(red: 56/255, green: 89/255, blue: 112/255)), .init("build", label: "研发", color: Color(red: 120/255, green: 99/255, blue: 67/255))], selectedValue: $selected)
        case .dataTable:
            VStack(alignment: .leading, spacing: 8) {
                Text("工作区文档").font(.system(size: SelfUITokens.Typography.small)).opacity(0.68)
                SelfUIDataTable(
                    columns: [.init("name", label: "文档")],
                    rows: [
                        .init("notes", values: ["name": "发布清单"]),
                        .init("guide", values: ["name": "组件指南"]),
                    ]
                )
            }
        case .disclosure: SelfUIDisclosure(title: "发布说明", isExpanded: $active) { Text("这次更新保留了草稿。") }
        case .fileDropzone:
            VStack(alignment: .leading, spacing: 8) {
                SelfUIFileDropzone(title: "拖入本地文档", description: "", actionLabel: "拖入本地文档") { _ in }.allowsHitTesting(false)
                Text("发布清单.txt").font(.caption).opacity(0.72)
            }
        case .filePicker:
            HStack(spacing: 10) {
                SelfUIFilePicker(label: "选择文档") { _ in }.allowsHitTesting(false)
                Text("发布清单.txt")
            }
        case .gradientText: SelfUIGradientText("工作区指南")
        case .icon: SelfUIIcon(systemImage: "star.fill", label: "收藏")
        case .imageViewer:
            if stateId == "open" {
                SelfUIImageViewer(label: "蓝色圆形封面", initialPresented: true, triggerLabel: "查看封面", modalTitle: "图片预览") {
                    SelfUISampleCover(kind: "cover")
                        .frame(width: 160, height: 80)
                        .clipShape(RoundedRectangle(cornerRadius: 6))
                }
                .frame(minHeight: 360)
            } else {
                SelfUIImageViewer(label: "蓝色圆形封面", triggerLabel: "查看封面", modalTitle: "图片预览") {
                    SelfUISampleCover(kind: "cover")
                        .frame(width: 160, height: 80)
                        .clipShape(RoundedRectangle(cornerRadius: 6))
                }
            }
        case .infiniteList:
            ScrollView {
                SelfUIInfiniteList(items: (1...batch).map { SelfUIRecord(id: String($0), title: "记录 \($0)") }, loadMore: batch < 60 ? { batch += 4 } : nil) {
                    Text($0.title).frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .frame(height: 150)
            .clipped()
        case .inlineAlert: SelfUIInlineAlert(title: "待核对", message: "发布前请检查清单。", tone: .warning) { EmptyView() }
        case .numberField: SelfUINumberField(label: nil, value: $number, range: 0...100)
        case .pageLoading: SelfUIPageLoading(label: "正在整理工作区…").frame(height: 180)
        case .popover:
            NativeFixtureButton("查看详情", "example:open") { active.toggle() }
            SelfUIPopover(isPresented: $active) { NativeFixtureButton("文档已就绪 · 关闭", "example:close") { active = false } }
        case .radioGroup: SelfUIRadioGroup(label: "团队", options: [.init("design", label: "设计"), .init("build", label: "研发")], selection: $selected)
        case .resultState: SelfUIResultState(title: "核对完成", description: "所有示例记录已就绪。", tone: .success) { EmptyView() }
        case .selectedFiles: SelfUISelectedFiles(files: files) { file in files.removeAll { $0.id == file.id } }
        case .skeleton:
            SelfUISkeleton(width: 180, height: 18)
        case .slider: SelfUISlider(label: "不透明度", value: $number, range: 0...100)
        case .spinner: SelfUISpinner(label: "正在同步")
        case .surface: SelfUISurface(tone: .muted) { Text("预览区 · 工作区指南") }
        case .tagInput: SelfUITagInput(tags: $tags, label: "标签")
        case .textField: SelfUITextField(text: $text, label: "文档标题", placeholder: "输入标题")
        case .themeModeButton:
            HStack(spacing: 8) {
                SelfUIThemeModeButton(isDark: $active)
                Text(active ? "深色" : "浅色")
                    .font(.system(size: SelfUITokens.Typography.ui))
            }
        case .toastProvider:
            SelfUIToastProvider(state: toast) {
                NativeFixtureButton("显示提示", "example:toast") { toast.show("已保存清单") }
                    .frame(
                        maxWidth: stateId == "visible" ? .infinity : nil,
                        minHeight: stateId == "visible" ? 110 : nil,
                        alignment: .topLeading
                    )
            }
        case .tooltip: SelfUITooltip("保存到当前演示", isOpen: stateId == "open") { SelfUIButton("保存说明", variant: .secondary) {} }
        case .feedbackProvider:
            SelfUIFeedbackProvider(state: feedback) {
                VStack(alignment: .leading, spacing: 8) {
                    NativeFixtureButton("添加消息", "example:message") { feedback.message("已保存清单", tone: .success) }
                    NativeFixtureButton("添加通知", "example:notice") { feedback.notify("发布清单", text: "文档已更新。") }
                    NativeFixtureButton("排队两个确认", "example:confirm") {
                        for title in ["检查清单？", "完成核对？"] { feedback.confirm(title, message: "只影响本次演示。", onConfirm: { _ = feedback.message("已确认：\(title)") }) }
                    }
                }
            }
            .frame(minHeight: stateId == "confirm" ? 260 : nil)
        case .appShellAccountPanel: SelfUIAppShellAccountPanel(account: .init(name: "演示访客", onSignOut: { text = "未连接真实账户" }))
        case .dataWorkspace:
            SelfUIDataWorkspace(title: "工作区文档") {
                list
            }
        case .formGrid: SelfUIFormGrid(fields: [.init(name: "name", label: "名称"), .init(name: "note", label: "说明")], values: $values)
        case .inlineNote: SelfUIInlineNote(message: "草稿只保存在本次演示中。")
        case .metadataSummary: SelfUIMetadataSummary(items: [.init("版本", "2.4")])
        case .recordList: list
        case .recordRow: SelfUIRecordRow(record: docs[0], isSelected: active) { _ in active.toggle() }
        case .resourceBrowserLayout:
            SelfUIResourceBrowserLayout(sidebar: { list }, content: {
                SelfUIResourcePreview(title: text.isEmpty ? "选择文档以查看详情" : text) {
                    EmptyView()
                }
            })
        case .resourceIcon: SelfUIResourceIcon(systemImage: "doc")
        case .resourcePreview: SelfUIResourcePreview(title: "发布清单 · 版本 2.4") { EmptyView() }
        case .resourceWorkspace:
            SelfUIResourceWorkspace {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    list
                    SelfUIResourcePreview(title: text.isEmpty ? "组件指南" : text) { EmptyView() }
                }
            }
        case .authLoadingScreen: SelfUIAuthLoadingScreen(title: "正在验证演示账户…", compactDots: true).frame(height: 180)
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
