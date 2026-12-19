import Foundation
@_spi(Preview) import SelfUI
import SwiftUI

@MainActor
struct AdditionalChatFixture: View {
    let target: PreviewTarget
    let platform: String
    let stateId: String

    @State private var report: String
    @State private var active: Bool
    @State private var editing: Bool
    @State private var removed = false
    @State private var filtered = false
    @State private var attempts = 0
    @State private var feedback: String?
    @State private var selected: String? = "alpha"
    @State private var project: String? = previewChatProjects.first?.id
    @State private var draftProject: String?
    @State private var editingText = previewChatPrompt
    @State private var committedText = previewChatPrompt
    @State private var missingFiles: Set<String> = []

    init(target: PreviewTarget, platform: String, stateId: String = "default") {
        self.target = target
        self.platform = platform
        self.stateId = stateId
        let initialActive = (target == .chatPlanProposal && stateId == "approved")
            || (target == .chatVoiceSession && stateId == "recording")
            || (target == .chatComposerRunActions && stateId == "running")
            || (target == .chatProjectDialog && stateId == "open")
        _active = State(initialValue: initialActive)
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
    private let image = Image(systemName: "mountain.2.fill")
    private var files: [SelfUIChatAttachment] {
        [.init(name: "checklist.txt", sizeBytes: 2048, mimeType: "text/plain"),
         .init(name: "preview.png", sizeBytes: 14_336, mimeType: "image/png", image: image)]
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
            SelfUIChatWorkspace(title: "演示工作区", activity: AnyView(SelfUIChatToolDetails(items: toolSteps)), initiallyOpen: stateId == "artifact-open") {
                VStack(alignment: .leading, spacing: 12) {
                    SelfUIChatHeader(title: "发布说明评审", subtitle: "docs · main")
                    SelfUIChatContent(previewChatAnswer).padding(10)
                }
            }
            .frame(height: 290)
        case .chatHeaderActions:
            SelfUIChatHeaderActions(items: [
                .init(label: "新对话", action: { report = "已打开新的演示对话。" }),
                .init(label: "会话信息", action: { report = "演示对话 · 2 条消息" }),
                .init(label: "归档", isDisabled: true),
            ])
        case .chatReplyActions:
            SelfUIChatContent(previewChatAnswer)
            SelfUIChatReplyActions(timestamp: "10:42", feedback: feedback,
                onCopy: { report = "已标记复制，只保留在当前演示。" }, onRetry: { report = "已返回相同的本地样本。" },
                onFeedback: { value in feedback = value; report = value == "up" ? "已标记有帮助。" : "已标记需改进。" })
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
                        AnyView(SelfUIChatToolCall(title: "已读取 AGENTS.md", detail: "已读取项目约定，继续检查相关文件。", status: .complete, initiallyExpanded: true)),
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
            SelfUIChatToolDetails(items: [
                .init("ChatToolDetails", detail: "{\"limit\": 2}"),
                .init("结果", detail: "找到 2 项"),
                .init("工具", detail: "search"),
            ])
        default:
            EmptyView()
        }
    }

    private var projectFixture: some View {
        ZStack {
            NativeFixturePage(platform, "ChatProjectDialog") {
                NativeFixtureButton("添加示例项目", "project:open") { draftProject = project; active = true }
            }
            .allowsHitTesting(!active)
            .accessibilityHidden(active)
            SelfUIChatProjectDialog(isPresented: $active, projects: previewChatProjects, selectedValue: $draftProject, onSelect: { project = $0 })
        }
    }

    @ViewBuilder private var composerFixture: some View {
        switch target {
        case .chatComposerSelect:
            SelfUIChatComposerSelect(label: "选择工作环境", options: choices, selection: $selected)
        case .chatAttachments:
            let remaining = files.filter { !missingFiles.contains($0.id) }
            SelfUIChatAttachments(files: remaining, isRemovable: true,
                onRemove: { missingFiles.insert($0.id) })
            NativeFixtureButton("添加示例图片", "attachments:reset") { missingFiles.removeAll() }
        case .chatAttachmentPreview:
            if removed {
                NativeFixtureButton("打开图片预览", "image:reset") { removed = false }
            } else {
                NativeFixtureButton("打开图片预览", "image:reset") { removed = true }
            }
        case .chatVoiceSession:
            SelfUIChatVoiceSession(state: voice, onToggle: { toggleVoice() }, onPause: { pauseVoice() },
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatVoiceButton:
            SelfUIChatVoiceButton(state: voice, onToggle: { toggleVoice() })
        case .chatVoiceControls:
            SelfUIChatVoiceControls(state: voice, onPause: { pauseVoice() },
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatComposerDictationButton:
            SelfUIChatComposerDictationButton(isRecording: active) {
                active.toggle()
                report = active ? "示例转写：整理工作区摘要。" : "idle · 示例转写：尚未开始"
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
            SelfUIChatComposerMenu(onClear: { report = "已选：本机" },
                onSettings: { report = "已选：示例工作树" }, onShortcuts: { report = "快捷键：Enter" })
        case .chatComposerModelPicker:
            let models: [SelfUIChatChoice] = [.init("SelfUI", label: "SelfUI"), .init("Assistant", label: "Assistant")]
            SelfUIChatComposerModelPicker(options: models, selection: $selected)
        case .chatComposerRunActions:
            SelfUIChatComposerRunActions(isRunning: active, canRetry: !active && attempts > 0,
                onSend: { active = true; report = "已启动。" },
                onStop: { active = false; attempts += 1; report = "已停止。" },
                onRetry: { active = true; report = "已重启。" })
        default:
            EmptyView()
        }
    }

    private func selectionResult(_ options: [SelfUIChatChoice]) -> some View {
        Text("当前选择：\(options.first(where: { $0.id == selected })?.label ?? "无")")
    }

    private var voice: SelfUIChatVoiceState {
        .init(isRecording: active, isPaused: filtered, durationMs: active ? (filtered ? 9_000 : 13_000) : 0,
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
                SelfUIChatInlineMessageEdit(text: $editingText, onSave: { newText in
                    committedText = newText; editing = false; report = "已保存当前演示消息。"
                }, onCancel: { editing = false })
                .frame(height: 180)
            } else {
                SelfUIChatUserMessage(message: committedText)
            }
        case .chatLanding:
            SelfUIChatLanding(title: "ChatLanding", description: "聊天记录在第一条消息之后创建。", prompts: [
                .init("开始聊天") { report = "已开始聊天" },
            ])
            .frame(height: 190)
        case .chatMessageActions:
            Text("ChatMessageActions")
            SelfUIChatMessageActions(message: .init(id: "demo", role: .user, content: "ChatMessageActions"),
                onCopy: { _ in report = "已复制" },
                onEdit: { _ in report = "已编辑" },
                onDelete: { _ in removed = true })
        case .chatArtifactPanel:
            SelfUIChatArtifactPanel(title: "ChatArtifactPanel",
                onOpen: { active.toggle() },
                onDownload: {}) {
                    Text("独立的产物展示，不加载外部资源。")
                }
        case .chatSessionNavigation:
            SelfUIChatSessionNavigation(sessions: [
                .init(id: "1", title: "ChatSessionNavigation 1", isActive: selected == "1"),
                .init(id: "2", title: "ChatSessionNavigation 2", isActive: selected == "2"),
            ], onSelect: { selectSession($0) })
        case .chatHistorySidebar:
            SelfUIChatHistorySidebar(groups: historyGroups, onSelect: { selectSession($0) }, onNewChat: { newSession() })
                .frame(width: 280, alignment: .leading)
        case .chatConversationSidebar:
            SelfUIChatConversationSidebar(groups: sessionGroups, onSelect: { selectSession($0) }, onNewChat: { newSession() }, onSearch: {})
                .frame(width: 280, height: 290, alignment: .leading)
        case .chatFileList:
            SelfUIChatFileList(files: [
                .init(name: "ChatFileList.tsx", sizeBytes: 2048, mimeType: "text/tsx"),
                .init(name: "example.test.tsx", sizeBytes: 1024, mimeType: "text/tsx"),
            ]) { report = "已选择：\($0.name)" }
        default:
            EmptyView()
        }
    }

    private var historyGroups: [SelfUIChatSessionGroup] {
        [
            .init(title: "优先事项", sessions: [
                .init(id: "build", title: "构建流水线排查示例", subtitle: "web", isActive: selected == "build"),
                .init(id: "current", title: "多行输入布局示例", subtitle: "web", isActive: selected == "current"),
            ]),
            .init(title: "web", sessions: [
                .init(id: "focus", title: "键盘焦点顺序检查", isActive: selected == "focus", unread: 1),
                .init(id: "drawer", title: "窄屏会话抽屉适配", isActive: selected == "drawer"),
                .init(id: "release", title: "版本变更说明草稿", isActive: selected == "release"),
            ]),
            .init(title: "docs", sessions: [
                .init(id: "docs-assets", title: "文档站资源清单核对", isActive: selected == "docs-assets"),
            ]),
        ]
    }

    private var sessionGroups: [SelfUIChatSessionGroup] {
        [
            .init(title: "已置顶", sessions: [.init(id: "pinned", title: "已置顶的聊天", subtitle: "项目示例", isActive: selected == "pinned")]),
            .init(title: "项目 · 项目示例", sessions: [.init(id: "pending", title: "待查看的聊天", subtitle: "项目示例", isActive: selected == "pending", unread: 1)]),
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
