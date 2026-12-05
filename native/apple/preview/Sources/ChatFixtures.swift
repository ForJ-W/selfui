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
        return SelfUIChatComposer(text: $state.draft,
            attachments: standalone ? AnyView(SelfUIChatComposerReferences(items: state.composerReference
                ? [.init(id: "notes", title: "发布清单", description: "只附加到本次草稿")] : []) { id in
                    if id == "notes" { state.composerReference = false }
                }) : nil,
            leading: standalone ? AnyView(SelfUIChatComposerPlanButton(active: state.composerPlan) { state.composerPlan = $0 }) : nil,
            primaryAction: AnyView(button(blocked ? "加入队列" : "发送", .sendChat, variant: .primary,
                enabled: !(blocked && state.queued.count >= 2) && !state.draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)),
            onSend: { state.activate(.sendChat) }, onStop: {})
    }

    var chat: some View {
        let project = previewChatProjects.first { $0.id == state.chatProject }?.label ?? "未选择"
        return ZStack {
            SelfUIChatPage(title: "AI-Agent / Chat", subtitle: "本地演示 · 不请求模型", headerActions: AnyView(
                HStack(spacing: 8) {
                    NativeFixtureButton("项目", "chat:project") {
                        state.draftChatProject = state.chatProject
                        state.chatProjectOpen = true
                    }
                    button(state.demoActive ? "会话" : "任务", .toggleDemo)
                }
            ), composer: AnyView(
                VStack(spacing: 6) {
                    if !state.queued.isEmpty {
                        SelfUIChatMessageQueue(messages: state.queued) { message in state.queued.removeAll { $0.id == message.id } }
                        if state.chatPhase != .blocked { button("运行下一条", .nextQueued) }
                    }
                    composer
                }
            )) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("当前项目：\(project)").frame(maxWidth: .infinity, alignment: .leading)
                    if state.demoActive { samplePlan(state.chatPhase == .complete) } else { SelfUIChatThread(messages: state.messages) }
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
