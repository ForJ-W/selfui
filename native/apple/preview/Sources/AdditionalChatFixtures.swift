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
    @State private var editing = false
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
        if target == .chatPlanProposal && stateId == "approved" {
            _report = State(initialValue: "已在预览中批准计划。")
        } else if target == .chatInlineMessageEdit && stateId == "saved" {
            _report = State(initialValue: "已保存当前演示消息。")
        } else {
            _report = State(initialValue: "")
        }
    }

    private let choices: [SelfUIChatChoice] = [
        .init("alpha", label: "项目 Alpha"), .init("beta", label: "项目 Beta"),
    ]
    private let toolSteps: [SelfUIChatToolDetail] = [
        .init("查找条目", detail: "匹配到 3 条演示记录"), .init("汇总", detail: "返回一份固定摘要"),
    ]
    private let alternateSteps: [SelfUIChatToolDetail] = [.init("筛选结果", detail: "仅保留最近一条合成记录")]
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
            SelfUIChatCommandActivity(command: .init("检查演示发布清单", output: "本地样本 · 第 \(attempts + 1) 次检查\n3 项通过",
                exitCode: 0, status: .complete), initiallyExpanded: true, onRerun: {
                    attempts += 1
                    report = "已重跑合成样本，没有执行命令。"
                })
        case .chatImageActivity:
            Text("展开或收起内置图像。此示例无图片上传或下载。")
            SelfUIChatImageActivity(image: image, caption: "样例图像：山峰图标")
        case .chatPlanProposal:
            SelfUIChatPlanProposal(title: "整理演示发布记录", summary: "只处理固定示例。", items: [
                .init("读取示例", status: active ? .complete : .pending),
                .init("展示摘要", status: active ? .complete : .pending),
            ], onApprove: { active = true; report = "已在预览中批准计划。" },
                onReject: { active = false; report = "已拒绝计划，未开始任务。" })
        case .chatTaskRun:
            SelfUIChatTaskRun(title: "整理清单", detail: "点击标题查看详情", status: active ? .complete : .running, initiallyExpanded: stateId != "collapsed") {
                Text(active ? "已整理 3 条演示记录。" : "正在整理会话内的示例。")
            }
            NativeFixtureButton("切换任务状态", "task:status") { active.toggle() }
        case .chatExecutionGroup:
            SelfUIChatExecutionGroup(title: "演示执行过程", meta: "两个步骤", content: [
                AnyView(SelfUIChatContent("1. 载入固定样例")), AnyView(SelfUIChatCommandOutput("2. 输出合成清单")),
            ])
        case .chatToolCall:
            SelfUIChatToolCall(title: "查看发布摘要", detail: "展开查看合成返回值", status: .complete, details: toolSteps)
        case .chatExploration:
            SelfUIChatExploration(title: "探索演示工作区", summary: "2 项只读样本", steps: toolSteps)
        case .chatToolDetails:
            NativeFixtureButton("切换演示详情", "tool:sample") { active.toggle() }
            SelfUIChatToolDetails(items: active ? alternateSteps : toolSteps)
        default:
            EmptyView()
        }
    }

    private var projectFixture: some View {
        ZStack {
            NativeFixturePage(platform, "ChatProjectDialog") {
                Text("当前项目：\(previewChatProjects.first(where: { $0.id == project })?.label ?? "未选择")")
                NativeFixtureButton("选择项目", "project:open") { draftProject = project; active = true }
            }
            .allowsHitTesting(!active)
            .accessibilityHidden(active)
            SelfUIChatProjectDialog(isPresented: $active, projects: previewChatProjects, selectedValue: $draftProject) { project = $0 }
        }
    }

    @ViewBuilder private var composerFixture: some View {
        switch target {
        case .chatComposerSelect:
            SelfUIChatComposerSelect(label: "工作区", options: choices, selection: $selected)
            selectionResult(choices)
        case .chatAttachments:
            let remaining = files.filter { !missingFiles.contains($0.id) }
            if remaining.isEmpty { SelfUIEmptyState(title: "暂无附件") }
            SelfUIChatAttachments(files: remaining, isRemovable: true,
                onOpen: { report = "已查看样例：\($0.name)" },
                onRemove: { missingFiles.insert($0.id); report = "已从示例移除：\($0.name)" })
            if !missingFiles.isEmpty { NativeFixtureButton("恢复样例附件", "attachments:reset") { missingFiles.removeAll(); report = "" } }
        case .chatAttachmentPreview:
            if removed {
                SelfUIEmptyState(title: "已移除示例图像")
                NativeFixtureButton("恢复图像", "image:reset") { removed = false }
            } else {
                SelfUIChatAttachmentPreview(file: files[1]) { removed = true }
            }
        case .chatVoiceSession:
            Text("使用合成波形，不连接麦克风。")
            SelfUIChatVoiceSession(state: voice, onToggle: toggleVoice, onPause: pauseVoice,
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatVoiceButton:
            Text("点按切换合成录音状态。")
            SelfUIChatVoiceButton(state: voice, onToggle: toggleVoice)
        case .chatVoiceControls:
            NativeFixtureButton("开始合成录音", "voice:start") { active = true; filtered = false; report = "" }
            SelfUIChatVoiceControls(state: voice, onPause: pauseVoice,
                onStop: { finishVoice("已完成语音演示。") }, onCancel: { finishVoice("已取消语音演示。") })
        case .chatComposerDictationButton:
            SelfUIChatComposerDictationButton(isRecording: active) {
                active.toggle()
                report = active ? "正在播放合成听写状态。" : "示例转写：整理工作区摘要。"
            }
        case .chatComposerAttachmentsMenu:
            Text("选择固定样本，不会打开文件、照片或相机。")
            SelfUIChatComposerAttachmentsMenu(onFiles: { report = "已选择示例文件。" },
                onPhotos: { report = "已选择示例图片。" }, onCamera: { report = "已选择合成相机示例。" })
        case .chatComposerSpeedPicker:
            let speeds: [SelfUIChatChoice] = [.init("alpha", label: "标准"), .init("beta", label: "深入")]
            SelfUIChatComposerSpeedPicker(options: speeds, selection: $selected)
            selectionResult(speeds)
        case .chatComposerMenu:
            SelfUIChatComposerMenu(onClear: { report = "已清空本次演示。" },
                onSettings: { report = "演示设置：默认模式。" }, onShortcuts: { report = "演示快捷键：Enter。" })
        case .chatComposerModelPicker:
            let models: [SelfUIChatChoice] = [.init("alpha", label: "演示模型 A"), .init("beta", label: "演示模型 B")]
            SelfUIChatComposerModelPicker(options: models, selection: $selected)
            selectionResult(models)
        case .chatComposerRunActions:
            SelfUIChatComposerRunActions(isRunning: active, canRetry: !active && attempts > 0,
                onSend: { active = true; report = "已开始本地演示。" },
                onStop: { active = false; attempts += 1; report = "已停止。" },
                onRetry: { active = true; report = "已重新开始本地演示。" })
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
                }, onCancel: { editing = false; report = "已取消，原消息未修改。" })
                .frame(height: 180)
            } else {
                SelfUIChatUserMessage(message: committedText)
                NativeFixtureButton("编辑消息", "edit:open") { editingText = committedText; editing = true; report = "" }
            }
        case .chatLanding:
            SelfUIChatLanding(description: "选择一个起始问题，不调用模型。", prompts: [
                .init("打开示例") { report = "已选起始问题：打开示例。" },
                .init("查看摘要") { report = "已选起始问题：查看摘要。" },
            ])
            .frame(height: 190)
        case .chatMessageActions:
            if removed {
                SelfUIEmptyState(title: "已移除演示消息")
                NativeFixtureButton("恢复消息", "message:restore") { removed = false; report = "" }
            } else {
                SelfUIChatUserMessage(message: committedText)
                SelfUIChatMessageActions(message: .init(id: "demo", role: .user, content: committedText),
                    onCopy: { _ in report = "已标记复制，不访问系统剪贴板。" },
                    onEdit: { _ in report = "已触发编辑操作，可在独立的消息编辑示例输入。" },
                    onDelete: { _ in removed = true; report = "仅删除本次预览的消息。" })
            }
        case .chatArtifactPanel:
            SelfUIChatArtifactPanel(title: "发布摘要", meta: "checklist.txt · 演示内容",
                onOpen: { active.toggle(); report = active ? "已打开演示产物。" : "已收起产物。" },
                onDownload: { report = "已触发保存示例，不写入系统。" }) {
                    if active { SelfUIChatCommandOutput("发布清单\n* 设计审查\n* 原生预览验收") }
                    else { Text("打开可查看固定清单。") }
                }
        case .chatSessionNavigation:
            SelfUIChatSessionNavigation(sessions: sessions, onSelect: selectSession)
        case .chatHistorySidebar:
            SelfUIChatHistorySidebar(groups: sessionGroups, onSelect: selectSession, onNewChat: newSession)
        case .chatConversationSidebar:
            SelfUIChatConversationSidebar(groups: sessionGroups, onSelect: selectSession, onNewChat: newSession, onSearch: {
                filtered.toggle()
                report = filtered ? "仅显示有未读的演示会话。" : "已显示全部演示会话。"
            })
            .frame(height: 290)
        case .chatFileList:
            SelfUIChatFileList(files: files) { report = "正在查看固定样本：\($0.name)，未读取文件系统。" }
        default:
            EmptyView()
        }
    }

    private var sessions: [SelfUIChatSession] {
        [.init(id: "alpha", title: "发布摘要", subtitle: "工作区 Alpha", isActive: selected == "alpha"),
         .init(id: "beta", title: "设计规范", subtitle: "工作区 Beta", isActive: selected == "beta", unread: 2)]
    }

    private var sessionGroups: [SelfUIChatSessionGroup] {
        [.init(title: filtered ? "有未读" : "当前演示", sessions: filtered ? sessions.filter { $0.unread > 0 } : sessions)]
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
