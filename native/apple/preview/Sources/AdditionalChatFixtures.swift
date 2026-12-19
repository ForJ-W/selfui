import Foundation
@_spi(Preview) import SelfUI
import SwiftUI

@MainActor
struct AdditionalChatFixture: View {
    let target: PreviewTarget
    let platform: String
    let stateId: String

    @Environment(\.selfUITheme) private var theme
    @State private var report: String
    @State private var active: Bool
    @State private var editing: Bool
    @State private var removed = false
    @State private var filtered = false
    @State private var attempts = 0
    @State private var feedback: String?
    @State private var selected: String?
    @State private var project: String? = previewChatProjects.first?.id
    @State private var draftProject: String?
    @State private var editingText = "等待编辑的示例消息。"
    @State private var committedText = "等待编辑的示例消息。"
    @State private var composerDraft = ""
    @State private var missingFiles: Set<String> = []

    init(target: PreviewTarget, platform: String, stateId: String = "default") {
        self.target = target
        self.platform = platform
        self.stateId = stateId
        let initialActive = (target == .chatPlanProposal && stateId == "approved")
            || (target == .chatVoiceSession && stateId == "recording")
            || (target == .chatVoiceControls)
            || (target == .chatWorkspace && stateId == "artifact-open")
            || (target == .chatComposerRunActions && stateId == "running")
            || (target == .chatProjectDialog && stateId == "open")
        _active = State(initialValue: initialActive)
        let initialSelected: String?
        switch target {
        case .chatComposerSelect: initialSelected = "local"
        case .chatComposerSpeedPicker: initialSelected = "Standard"
        case .chatComposerModelPicker: initialSelected = "standard"
        case .chatSessionNavigation: initialSelected = "1"
        case .chatHistorySidebar: initialSelected = "build"
        case .chatConversationSidebar: initialSelected = "pending"
        default: initialSelected = "alpha"
        }
        _selected = State(initialValue: initialSelected)
        _editing = State(initialValue: target == .chatInlineMessageEdit ? stateId != "saved" : false)
        if target == .chatPlanProposal && stateId == "approved" {
            _report = State(initialValue: "已在预览中批准计划。")
        } else if target == .chatInlineMessageEdit && stateId == "saved" {
            _report = State(initialValue: "已保存当前演示消息。")
        } else {
            _report = State(initialValue: "")
        }
    }

    private let choices: [SelfUIChatChoice] = [
        .init("local", label: "本机"), .init("worktree", label: "示例工作树"),
    ]
    private let toolSteps: [SelfUIChatToolDetail] = [
        .init("example --check", detail: "Synthetic output only"),
    ]
    private let alternateSteps: [SelfUIChatToolDetail] = [
        .init("搜索", detail: "ChatExploration"),
        .init("读取", detail: "src/example.ts"),
    ]
    private var files: [SelfUIChatAttachment] {
        [.init(name: "chat-composer-attachment-reference-desktop.png", mimeType: "image/png", sampleCover: "layout"),
         .init(name: "chat-composer-attachment-changes-desktop.png", mimeType: "image/png", sampleCover: "changes")]
    }

    var body: some View {
        if target == .chatProjectDialog {
            projectFixture
        } else {
            NativeFixturePage(platform, title) {
                switch target {
                case .chatWorkspace, .chatHeaderActions, .chatReplyActions, .chatCommandActivity, .chatImageActivity,
                    .chatPlanProposal, .chatTaskRun, .chatExecutionGroup, .chatToolCall, .chatExploration, .chatToolDetails:
                    activityFixture
                case .chatComposerSelect, .chatAttachments, .chatAttachmentPreview, .chatVoiceSession, .chatVoiceButton,
                    .chatVoiceControls, .chatComposerDictationButton, .chatComposerAttachmentsMenu,
                    .chatComposerSpeedPicker, .chatComposerMenu, .chatComposerModelPicker, .chatComposerRunActions:
                    composerFixture
                default:
                    conversationFixture
                }
                if !report.isEmpty { Text(report).font(.body) }
            }
        }
    }

    private var title: String {
        target.rawValue.split(separator: "-").map(\.capitalized).joined()
    }

    @ViewBuilder private var activityFixture: some View {
        switch target {
        case .chatWorkspace:
            VStack(alignment: .leading, spacing: 10) {
                SelfUIButton(active ? "关闭产物面板" : "打开产物面板", variant: .secondary, fullWidth: true) {
                    active.toggle()
                }
                SelfUIChatWorkspace(
                    title: "",
                    activity: AnyView(SelfUIChatArtifactPanel(title: "") { Text("产物内容") }),
                    isOpen: $active
                ) {
                    Text("ChatWorkspace")
                        .padding(12)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                }
                .frame(height: 150)
            }
        case .chatHeaderActions:
            SelfUIChatHeader(
                title: "ChatHeaderActions",
                actions: AnyView(
                    SelfUIChatHeaderActions(
                        onFind: { report = "已打开查找。" },
                        onReview: { report = "已打开变更审阅。" },
                        menuItems: [.init(label: "重命名聊天", action: { report = "已重命名演示对话。" })]
                    )
                )
            )
        case .chatReplyActions:
            SelfUIChatReplyActions(
                feedback: feedback,
                onCopy: { report = "已标记复制，只保留在当前演示。" },
                onRetry: { report = "已返回相同的本地样本。" },
                onFeedback: { value in feedback = value; report = value == "up" ? "已标记有帮助。" : "已标记需改进。" }
            )
        case .chatCommandActivity:
            SelfUIChatCommandActivity(command: .init("test --example", output: "检查完成（静态输出）",
                exitCode: 0, status: .complete), initiallyExpanded: false)
        case .chatImageActivity:
            SelfUIChatImageActivity(sampleCovers: ["layout", "changes"], caption: "已查看 2 张图像", status: .complete)
        case .chatPlanProposal:
            SelfUIChatPlanProposal(title: "建议计划", items: [
                .init("检查现状", status: active ? .complete : .pending),
                .init("验证结果", status: active ? .complete : .pending),
            ], onApprove: { active = true; report = "选择了实施，不执行命令" },
                onReject: { active = false; report = "已拒绝" })
        case .chatTaskRun:
            SelfUIChatTaskRun(title: "用时 23 分钟 15 秒", status: .complete, initiallyExpanded: stateId != "collapsed") {
                VStack(alignment: .leading, spacing: 6) {
                    Text("宿主负责执行任务；组件只展示耗时、状态和可折叠内容。")
                    SelfUIChatExecutionGroup(title: "已读取文件", status: .complete, initiallyExpanded: true, content: [
                        AnyView(SelfUIChatToolCall(title: "已读取 AGENTS.md", status: .complete, iconKind: .fileText)),
                    ])
                    SelfUIChatExecutionGroup(title: "运行了命令", status: .complete, initiallyExpanded: true, content: [
                        AnyView(SelfUIChatCommandActivity(command: .init("pnpm test -- chat", output: "4 passed (synthetic)", exitCode: 0, status: .complete), initiallyExpanded: true)),
                    ])
                }
            }
        case .chatExecutionGroup:
            SelfUIChatExecutionGroup(title: "ChatExecutionGroup", status: .complete, initiallyExpanded: true, content: [
                AnyView(SelfUIChatCommandActivity(command: .init("pnpm test -- chat", output: "4 passed (synthetic)", exitCode: 0, status: .complete), initiallyExpanded: true)),
            ])
        case .chatToolCall:
            SelfUIChatToolCall(title: "ChatToolCall npm test", detail: "in 0.2s", status: .complete, details: toolSteps)
        case .chatExploration:
            SelfUIChatExploration(title: "ChatExploration", steps: alternateSteps)
        case .chatToolDetails:
            SelfUIChatToolDetails(
                items: [
                    .init("ChatToolDetails", detail: "{\"limit\": 2}"),
                    .init("结果", detail: "找到 2 项"),
                ],
                metadata: [
                    .init("工具", detail: "search"),
                ]
            )
        default:
            EmptyView()
        }
    }

    private var projectFixture: some View {
        ZStack {
            NativeFixturePage(platform, "ChatProjectDialog") {
                NativeFixtureButton("添加示例项目", "project:open", fullWidth: true) { draftProject = project; active = true }
            }
            .allowsHitTesting(!active)
            .accessibilityHidden(active)
            SelfUIChatProjectDialog(isPresented: $active, projects: previewChatProjects, selectedValue: $draftProject, onSelect: { project = $0 })
        }
    }

    @ViewBuilder private var composerFixture: some View {
        switch target {
        case .chatComposerSelect:
            SelfUIChatComposerSelect(label: "选择工作环境", options: choices, selection: $selected, icon: selected == "worktree" ? .gitFork : .laptop)
        case .chatAttachments:
            let remaining = files.filter { !missingFiles.contains($0.id) }
            NativeFixtureButton("添加示例图片", "attachments:reset", fullWidth: true) { missingFiles.removeAll() }
            SelfUIChatAttachments(files: remaining, isRemovable: true,
                onRemove: { missingFiles.insert($0.id) })
        case .chatAttachmentPreview:
            VStack(alignment: .leading, spacing: 12) {
                NativeFixtureButton("打开图片预览", "image:reset", fullWidth: true) {
                    removed.toggle()
                }
            }
            .padding(12)
            .frame(maxWidth: .infinity, minHeight: 100, alignment: .topLeading)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
        case .chatVoiceSession:
            SelfUIChatVoiceSession(state: voice, onToggle: { toggleVoice() }, onPause: { pauseVoice() },
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatVoiceButton:
            HStack(spacing: 10) {
                SelfUIChatVoiceButton(state: voice, isStarting: filtered && !active, onToggle: { toggleVoice() })
                SelfUIButton("切换启动阶段", variant: .secondary) { filtered.toggle() }
            }
        case .chatVoiceControls:
            SelfUIChatVoiceControls(state: voice, onPause: { pauseVoice() },
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatComposerDictationButton:
            VStack(alignment: .leading, spacing: 8) {
                SelfUIChatComposerDictationButton(isRecording: active, showLabel: true) {
                    active.toggle()
                    report = active ? "listening · 示例转写：整理工作区摘要。" : "idle · 示例转写：尚未开始"
                }
                Text(active ? "listening · 示例转写：整理工作区摘要。" : "idle · 示例转写：尚未开始")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        case .chatComposerAttachmentsMenu:
            SelfUIChatComposerAttachmentsMenu(onFiles: { report = "已选择文件" },
                onPhotos: { report = "已选择图片" }, onCamera: { report = "已选择拍照" })
        case .chatComposerSpeedPicker:
            let speeds: [SelfUIChatChoice] = [
                .init("Standard", label: "Standard"),
                .init("Fast", label: "Fast"),
                .init("Ultrafast", label: "Ultrafast"),
            ]
            SelfUIChatComposerSpeedPicker(options: speeds, selection: $selected)
        case .chatComposerMenu:
            SelfUIChatComposerMenu(
                label: "选择工作环境",
                summary: active ? "示例工作树" : "本机",
                icon: .folder,
                items: [
                    .init(label: "本机", action: { active = false; report = "已选：本机" }),
                    .init(label: "示例工作树", action: { active = true; report = "已选：示例工作树" }),
                ]
            )
        case .chatComposerModelPicker:
            let models: [SelfUIChatChoice] = [.init("standard", label: "标准模型"), .init("fast", label: "快速模型")]
            SelfUIChatComposerModelPicker(options: models, selection: $selected, effortLabel: "均衡")
        case .chatComposerRunActions:
            SelfUIChatComposer(
                text: $composerDraft,
                placeholder: "",
                singleRowPill: true,
                primaryAction: AnyView(
                    SelfUIChatComposerRunActions(
                        isRunning: active,
                        canRetry: !active && attempts > 0,
                        canSubmit: !composerDraft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                        onSend: { active = true; report = "已启动。" },
                        onStop: { active = false; attempts += 1; report = "已停止。" },
                        onRetry: { active = true; report = "已重启。" }
                    )
                ),
                onSend: { active = true; report = "已启动。" },
                onStop: { active = false; attempts += 1; report = "已停止。" }
            )
        default:
            EmptyView()
        }
    }

    private func selectionResult(_ options: [SelfUIChatChoice]) -> some View {
        Text("当前选择：\(options.first(where: { $0.id == selected })?.label ?? "无")")
    }

    private var voice: SelfUIChatVoiceState {
        let elapsed: Int64 = target == .chatVoiceControls ? 65_200 : (active ? (filtered ? 9_000 : 13_000) : 0)
        return .init(isRecording: active, isPaused: filtered, durationMs: elapsed,
            levels: active && !filtered ? [0.24, 0.68, 0.42, 0.96, 0.32, 0.16, 0.53, 0.71, 0.26, 0.94] :
                Array(repeating: 0.05, count: 10))
    }

    private func toggleVoice() {
        if filtered { pauseVoice() }
        else if active { finishVoice("已停止合成录音。") }
        else { active = true; report = "已开始合成录音。" }
    }

    private func pauseVoice() {
        filtered.toggle()
        report = filtered ? "合成录音已暂停。" : "已继续合成录音。"
    }

    private func finishVoice(_ message: String) {
        active = false
        filtered = false
        report = message
    }

    @ViewBuilder private var conversationFixture: some View {
        switch target {
        case .chatInlineMessageEdit:
            if editing {
                SelfUIChatInlineMessageEdit(text: $editingText, initialValue: committedText, onSave: { newText in
                    committedText = newText; editing = false; report = "已保存当前演示消息。"
                }, onCancel: { editing = false })
            } else {
                SelfUIChatUserMessage(message: committedText)
            }
        case .chatLanding:
            SelfUIChatLanding(title: "ChatLanding", description: "聊天记录在第一条消息之后创建。") {
                SelfUIButton("开始聊天", variant: .secondary, fullWidth: true) { report = "已开始聊天" }
            }
        case .chatMessageActions:
            Text("ChatMessageActions")
            SelfUIChatMessageActions(
                message: .init(id: "demo", role: .user, content: "ChatMessageActions"),
                isLiked: active,
                onLike: { _ in active.toggle() }
            )
        case .chatArtifactPanel:
            SelfUIChatArtifactPanel(title: "ChatArtifactPanel") {
                Text("独立的产物展示，不加载外部资源。")
            }
        case .chatSessionNavigation:
            SelfUIChatSessionNavigation(sessions: [
                .init(id: "1", title: "ChatSessionNavigation 1", isActive: selected == "1"),
                .init(id: "2", title: "ChatSessionNavigation 2", isActive: selected == "2"),
            ], onCreate: { attempts += 1; report = "已创建演示会话 \(attempts)。" }, onSelect: { selectSession($0) })
        case .chatHistorySidebar:
            SelfUIChatHistorySidebar(
                groups: historyGroups,
                brand: "SelfUI",
                showBrandChevron: true,
                headerActions: AnyView(
                    HStack(spacing: 4) {
                        SelfUIChatActivityViewButton(isOpen: true, hasUnread: true) {}
                        SelfUIIcon(kind: .search, label: "", color: theme.colors.sidebarLabel, size: 14)
                            .frame(width: 28, height: 28)
                    }
                ),
                onSelect: { selectSession($0) },
                onNewChat: { newSession() }
            )
            .frame(width: 280, alignment: .leading)
        case .chatConversationSidebar:
            SelfUIChatConversationSidebar(groups: sessionGroups, hasUnreadActivity: true, onSelect: { selectSession($0) }, onSearch: {})
                .frame(width: 280, height: 320, alignment: .leading)
        case .chatFileList:
            SelfUIChatFileList(files: [
                .init(name: "ChatFileList.tsx", mimeType: "text/tsx", detail: "已检查"),
                .init(name: "example.test.tsx", mimeType: "text/tsx"),
            ]) { report = "已选择：\($0.name)" }
        default:
            EmptyView()
        }
    }

    private var historyGroups: [SelfUIChatSessionGroup] {
        [
            .init(title: "优先事项", sessions: [
                .init(id: "build", title: "构建流水线排查示例", subtitle: "演示如何排查构建环境与依赖校验失败的日志输出。", meta: "web", isActive: selected == "build"),
                .init(id: "current", title: "多行输入布局示例", subtitle: "单行保持紧凑，换行后切换上下布局，同时保留草稿和附件状态。", meta: "main", isActive: selected == "current"),
            ], trailingIcons: [.slidersHorizontal, .eraser], collapsible: true),
            .init(title: "web", sessions: [
                .init(id: "focus", title: "键盘焦点顺序检查", subtitle: "核对抽屉打开、Escape 关闭以及选中会话后的焦点恢复。", meta: "main", isActive: selected == "focus", unread: 1),
                .init(id: "drawer", title: "窄屏会话抽屉适配", subtitle: "窄屏下用左侧抽屉承载示例会话列表，并保留草稿与附件状态。", meta: "main", isActive: selected == "drawer"),
                .init(id: "release", title: "版本变更说明草稿", subtitle: "汇总示例组件的界面与交互调整，按影响范围整理变更说明。", meta: "main", isActive: selected == "release"),
            ], icon: .folder, collapsible: true),
            .init(title: "docs", sessions: [
                .init(id: "docs-assets", title: "文档站资源清单核对", subtitle: "核对示例文档站点的静态资源引用与未使用文件清单。", meta: "docs", isActive: selected == "docs-assets"),
            ], icon: .folder, collapsible: true),
        ]
    }

    private var sessionGroups: [SelfUIChatSessionGroup] {
        [
            .init(
                title: "已置顶",
                sessions: [.init(id: "pinned", title: "已置顶的聊天", meta: "项目示例", isActive: selected == "pinned")],
                trailingIcons: [.slidersHorizontal],
                collapsible: true
            ),
            .init(
                title: "项目",
                sessions: [],
                trailingIcons: [.slidersHorizontal],
                collapsible: true,
                subgroups: [
                    .init(
                        title: "项目示例",
                        sessions: [.init(id: "pending", title: "待查看的聊天", meta: "项目示例", isActive: selected == "pending")],
                        icon: .folder,
                        trailingIcons: [.slidersHorizontal],
                        collapsible: true
                    ),
                ]
            ),
            .init(title: "已归档", sessions: [], emptyLabel: "暂无已归档聊天", collapsible: true),
        ]
    }

    private func selectSession(_ session: SelfUIChatSession) {
        selected = session.id
        report = "当前会话：\(session.title)"
    }

    private func newSession() {
        selected = nil
        report = "已开始空白演示会话。"
    }
}
