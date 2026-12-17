import SelfUI
import SwiftUI

@MainActor let previewChatProjects: [SelfUIChatChoice] = [
    .init("docs", label: "组件文档"), .init("release", label: "发布工作区"),
]

let previewChatPrompt = "请给我一份工作区摘要。"
let previewChatAnswer = "演示工作区有三个项目。此内容只在预览内生成。"
@MainActor let previewChatHistory: [SelfUIChatMessageData] = [
    .init(id: "prompt", role: .user, content: previewChatPrompt),
    .init(id: "answer", role: .assistant, content: previewChatAnswer),
]

@MainActor
extension FixtureView {
    private func samplePlan(_ complete: Bool) -> SelfUIChatPlan {
        SelfUIChatPlan(title: "执行计划", items: [
            .init("准备本地样例", description: "使用固定演示数据", status: .complete),
            .init("生成示例摘要", description: "不请求模型", status: complete ? .complete : .pending),
        ])
    }

    private var approval: some View {
        SelfUIChatApproval(request: .init(title: "生成演示摘要？", description: "选择只影响当前预览，不会访问文件或运行命令。"), onApprove: { state.activate(.approveChat) }, onReject: { state.activate(.denyChat) })
    }

    private var composer: some View {
        let blocked = state.target == .chat && state.chatPhase == .blocked
        let standalone = state.target == .chatComposer
        let attachmentBar: AnyView? = standalone
            ? AnyView(SelfUIChatComposerReferences(items: state.composerReference
                ? [.init(id: "notes", title: "发布清单", description: "只附加到本次草稿")] : []) { id in
                    if id == "notes" { state.composerReference = false }
                })
            : (state.target == .chat ? AnyView(chatAttachmentBar) : nil)
        let leadingView: AnyView? = standalone || state.target == .chat
            ? AnyView(SelfUIChatComposerPlanButton(active: state.composerPlan) { state.composerPlan = $0 })
            : nil
        let actionsView: AnyView? = state.target == .chat
            ? AnyView(SelfUIChatComposerModelPicker(
                options: [
                    .init("selfui-high", label: "SelfUI High"),
                    .init("selfui-std", label: "SelfUI Standard"),
                    .init("assistant", label: "Assistant"),
                ],
                selection: Binding(get: { Optional(state.chatModel) }, set: { if let v = $0 { state.chatModel = v } })
            ))
            : nil
        return SelfUIChatComposer(
            text: $state.draft,
            placeholder: state.target == .chat ? "和 SelfUI 一起工作" : "输入消息",
            attachments: attachmentBar,
            leading: leadingView,
            actions: actionsView,
            primaryAction: AnyView(button(blocked ? "加入队列" : "发送", .sendChat, variant: .primary,
                enabled: !(blocked && state.queued.count >= 2) && !state.draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)),
            onSend: { state.activate(.sendChat) },
            onStop: {}
        )
    }

    private var chatAttachmentBar: some View {
        HStack(spacing: 10) {
            ForEach(["layout-audit.png", "composer-spec.png"], id: \.self) { name in
                HStack(spacing: 8) {
                    Image(systemName: "photo")
                        .font(.system(size: 16))
                        .frame(width: 32, height: 32)
                        .background(theme.colors.canvas, in: RoundedRectangle(cornerRadius: 6))
                    VStack(alignment: .leading, spacing: 1) {
                        Text(name).font(.caption).fontWeight(.medium)
                        Text("PNG · 样图").font(.caption2).foregroundStyle(theme.colors.muted)
                    }
                }
                .padding(6)
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 10))
                .overlay {
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(theme.colors.line, lineWidth: 1)
                }
            }
        }
    }

    private var chatSidebarGroups: [SelfUIChatSessionGroup] {
        [
            .init(title: "已置顶", sessions: [
                .init(id: "narrow-drawer", title: "窄屏会话抽屉适配", meta: "web", isActive: state.activeChatSession == "narrow-drawer"),
            ]),
            .init(title: "项目 · web", sessions: [
                .init(id: "build-pipeline", title: "构建流水线排查示例", meta: "web", isActive: state.activeChatSession == "build-pipeline"),
                .init(id: "focus-order", title: "键盘焦点顺序检查", meta: "web", isActive: state.activeChatSession == "focus-order"),
                .init(id: "release-draft", title: "版本变更说明草稿", meta: "web", isActive: state.activeChatSession == "release-draft"),
            ]),
            .init(title: "项目 · docs", sessions: [
                .init(id: "docs-assets", title: "文档站资源清单核对", meta: "docs", isActive: state.activeChatSession == "docs-assets"),
                .init(id: "form-validation", title: "表单校验状态演示", meta: "docs", isActive: state.activeChatSession == "form-validation"),
            ]),
            .init(title: "星期四", sessions: [
                .init(id: "thursday-log", title: "日常会话记录示例", isActive: state.activeChatSession == "thursday-log"),
            ]),
            .init(title: "已归档", sessions: [
                .init(id: "archived-sample", title: "已归档会话示例", meta: "docs", isActive: state.activeChatSession == "archived-sample"),
            ]),
        ]
    }

    private var chatActiveHeader: (title: String, subtitle: String) {
        switch state.activeChatSession {
        case "build-pipeline": ("构建流水线排查示例", "web · main")
        case "focus-order": ("键盘焦点顺序检查", "web · main")
        case "release-draft": ("版本变更说明草稿", "web · main")
        case "docs-assets": ("文档站资源清单核对", "docs · main")
        case "form-validation": ("表单校验状态演示", "docs · main")
        case "thursday-log": ("日常会话记录示例", "notes · local")
        case "archived-sample": ("已归档会话示例", "docs · archived")
        default: ("窄屏会话抽屉适配", "web · main")
        }
    }

    private var chatAgentTurn: some View {
        VStack(alignment: .leading, spacing: 12) {
            SelfUIChatTaskRun(title: "用时 23 分钟 15 秒", detail: "已完成 1 个图像查看与 2 项工具调用", status: .complete) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。")
                        .font(.body)
                        .foregroundStyle(theme.colors.ink)
                    SelfUIChatImageActivity(
                        image: Image(systemName: "mountain.2.fill"),
                        caption: "已查看 1 张图像",
                        status: .complete
                    )
                    SelfUIChatExecutionGroup(
                        title: "已读取文件运行了命令",
                        meta: "2 项记录",
                        status: .complete,
                        content: [
                            AnyView(SelfUIChatToolCall(
                                title: "已读取 AGENTS.md",
                                detail: "已核对组件边界与多端渲染约定",
                                status: .complete
                            )),
                            AnyView(SelfUIChatCommandActivity(
                                command: .init(
                                    "pnpm test -- composer",
                                    output: "$ pnpm test -- composer\nRUN composer.test.tsx\n✓ single-line layout\n✓ multiline layout",
                                    exitCode: 0,
                                    status: .complete
                                ),
                                initiallyExpanded: true
                            )),
                        ]
                    )
                }
            }
            SelfUIChatChangeSummary(changes: [
                .init(path: "packages/chat/src/Composer.tsx", status: "modified", additions: 2, deletions: 1),
                .init(path: "packages/chat/src/Composer.css", status: "modified", additions: 1, deletions: 0),
            ])
        }
    }

    var chat: some View {
        let info = chatActiveHeader
        #if os(macOS)
        let sidebarView: AnyView? = AnyView(SelfUIChatConversationSidebar(
            groups: chatSidebarGroups,
            onSelect: { state.activeChatSession = $0.id },
            onNewChat: { state.demoActive = false; state.messages = previewChatHistory }
        ))
        #else
        let sidebarView: AnyView? = nil
        #endif
        return ZStack {
            SelfUIChatPage(
                title: info.title,
                subtitle: info.subtitle,
                sidebar: sidebarView,
                headerActions: AnyView(
                    HStack(spacing: 8) {
                        NativeFixtureButton("项目", "chat:project") {
                            state.draftChatProject = state.chatProject
                            state.chatProjectOpen = true
                        }
                        button(state.demoActive ? "会话" : "任务", .toggleDemo)
                        SelfUIChatHeaderActions(items: [
                            .init(label: "查找", action: {}),
                            .init(label: "审阅", action: { state.demoActive.toggle() }),
                        ])
                    }
                ),
                composer: AnyView(
                    VStack(spacing: 6) {
                        if !state.queued.isEmpty {
                            SelfUIChatMessageQueue(messages: state.queued) { message in state.queued.removeAll { $0.id == message.id } }
                            if state.chatPhase != .blocked { button("运行下一条", .nextQueued) }
                        }
                        composer
                    }
                )
            ) {
                VStack(alignment: .leading, spacing: 12) {
                    if state.demoActive {
                        samplePlan(state.chatPhase == .complete)
                    } else if state.messages.count > 2 || state.chatPhase != .pending {
                        chatAgentTurn
                        SelfUIChatThread(messages: Array(state.messages.suffix(2)))
                    } else {
                        chatAgentTurn
                    }
                    if state.chatPhase == .blocked { approval }
                }
            }
            .allowsHitTesting(!state.chatProjectOpen)
            .accessibilityHidden(state.chatProjectOpen)
            SelfUIChatProjectDialog(isPresented: $state.chatProjectOpen, projects: previewChatProjects,
                                    selectedValue: $state.draftChatProject) { state.chatProject = $0 }
        }
    }

    @ViewBuilder
    var chatComponent: some View {
        let status: SelfUIActivityStatus = state.demoActive ? .complete : .running
        switch state.target {
        case .chatHeader:
            if state.checked { Text("会话导航：演示工作区") }
            SelfUIChatHeader(title: "演示会话", subtitle: "本地工作区", status: state.demoActive ? "已归档" : "活跃", actions: AnyView(button(state.demoActive ? "恢复" : "归档", .toggleDemo)), sidebarOpen: state.checked, onSidebarToggle: { state.checked.toggle() })
        case .chatUserMessage:
            SelfUIChatUserMessage(message: previewChatPrompt, author: "演示访客", timestamp: "10:42")
        case .chatThread:
            SelfUIChatTurn(label: "示例对话轮次") {
                SelfUIChatThread(messages: state.demoActive ? Array(previewChatHistory.reversed()) : previewChatHistory)
            }
            button("切换消息顺序", .toggleDemo)
        case .chatMessage:
            SelfUIChatMessage(message: previewChatHistory[state.demoActive ? 0 : 1])
            button("切换消息角色", .toggleDemo)
        case .chatContent:
            SelfUIChatContent("工作区摘要\n• 设计系统：更新了组件文档\n• 发布流程：等待验收")
        case .chatResponse:
            SelfUIChatResponse(content: state.demoActive ? previewChatAnswer : "正在生成演示摘要…", status: status, timestamp: "10:43")
            button("切换回复状态", .toggleDemo)
        case .chatThinking:
            SelfUIChatThinking(label: state.demoActive ? "已暂停思考" : "正在思考")
            button(state.demoActive ? "继续" : "暂停", .toggleDemo)
        case .chatPlan:
            samplePlan(state.demoActive)
            button("切换计划状态", .toggleDemo)
        case .chatActivity:
            SelfUIChatActivity(title: "生成演示摘要", detail: "点按查看执行详情", status: .complete, isExpanded: $state.demoActive) {
                Text("已读取固定演示数据，没有访问文件系统。")
            }
        case .chatCommandOutput:
            HStack { SelfUIChatActivityIcon(kind: .command); Text("本地命令输出") }
            SelfUIChatCommandOutput(state.demoActive ? "样例 2：校验未通过" : "样例 1：校验通过\n已生成 report.txt（演示）", isError: state.demoActive)
            button("切换退出状态", .toggleDemo)
        case .chatRunNotice:
            SelfUIChatRunNotice(message: "这是一条本地运行状态。", status: status)
            SelfUIChatPageNotice(state.demoActive ? "重试已完成。" : "上次演示未完成。", isError: !state.demoActive)
            if state.demoActive { button("切换运行状态", .toggleDemo) }
            else { SelfUIChatRetryButton { state.activate(.toggleDemo) } }
        case .chatVoiceWaveform:
            Text("使用合成幅度，不读取麦克风。")
            SelfUIChatVoiceWaveform(levels: state.demoActive ? Array(repeating: 0.06, count: 15) : [0.2, 0.45, 0.32, 0.64, 0.88, 0.4, 0.52, 0.91, 0.42, 0.3, 0.62, 0.25, 0.4, 0.68, 0.2])
            button(state.demoActive ? "恢复" : "暂停", .toggleDemo)
        case .chatApproval:
            if state.chatPhase == .pending { approval }
            else {
                SelfUIBadge(state.chatPhase == .complete ? "已批准" : "已拒绝", tone: state.chatPhase == .complete ? .success : .warning)
                button("重新演示", .resetApproval)
            }
        case .chatMessageQueue:
            SelfUIChatMessageQueue(messages: state.queued) { message in state.queued.removeAll { $0.id == message.id } }
            button("追加演示消息", .enqueueSample, enabled: state.queued.count < 3)
        case .chatComposer:
            composer
            if !state.composerReference || !state.composerPlan {
                NativeFixtureButton("恢复示例上下文", "composer:restore") { state.composerReference = true; state.composerPlan = true }
            }
            if !state.sentText.isEmpty { Text("刚刚发送：\(state.sentText)") }
        default:
            EmptyView()
        }
    }
}
