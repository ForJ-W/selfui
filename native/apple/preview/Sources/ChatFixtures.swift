import SelfUI
import SwiftUI

@MainActor let previewChatProjects: [SelfUIChatChoice] = [
    .init("local", label: "本机"), .init("worktree", label: "示例工作树"),
]

let previewChatPrompt = "把聊天输入框改成换行后上下布局。单行时保持紧凑，同时保留草稿、附件和发送行为，最后运行相关测试。"
let previewChatAnswer = "演示工作区有三个项目。此内容只在预览内生成。"
@MainActor let previewChatHistory: [SelfUIChatMessageData] = [
    .init(id: "first", role: .user, content: "ChatThread 1"),
    .init(id: "second", role: .assistant, content: "ChatThread 2"),
]

@MainActor
extension FixtureView {
    private func samplePlan(_ complete: Bool) -> SelfUIChatPlan {
        SelfUIChatPlan(title: "ChatPlan", items: [
            .init("检查输入测量", status: .complete),
            .init("调整窄屏布局", description: complete ? "尺寸与焦点检查完成" : "只更新宿主提供的状态", status: complete ? .complete : .running),
            .init("运行回归测试", status: complete ? .complete : .pending),
        ])
    }

    private var approval: some View {
        SelfUIChatApproval(
            request: .init(
                title: "ChatApproval",
                description: "批准后继续执行该操作。",
                command: "example --apply"
            ),
            onApprove: { state.activate(.approveChat) },
            onReject: { state.activate(.denyChat) }
        )
    }

    private var composer: some View {
        let standalone = state.target == .chatComposer
        let attachmentBar: AnyView? = state.target == .chat ? AnyView(chatAttachmentBar) : nil
        let leadingView: AnyView? = state.target == .chat
            ? AnyView(HStack(spacing: 4) {
                SelfUIButton("添加", variant: .ghost, size: .small, leadingIcon: .plus, iconOnly: true) {}
                SelfUIChatComposerSelect(
                    label: "权限",
                    options: [
                        .init("ask", label: "请求批准"),
                        .init("approve", label: "替我审批"),
                        .init("full-access", label: "完全访问"),
                    ],
                    selection: .constant("ask"),
                    icon: .shieldCheck,
                    borderless: true,
                    showChevron: false
                )
                SelfUIChatComposerPlanButton(active: state.composerPlan) { state.composerPlan = $0 }
            })
            : standalone
                ? AnyView(SelfUIButton("添加", variant: .ghost, size: .small, leadingIcon: .plus, iconOnly: true) {})
                : nil
        let actionsView: AnyView? = state.target == .chat
            ? AnyView(SelfUIChatComposerModelPicker(
                options: [
                    .init("selfui-high", label: "SelfUI"),
                    .init("assistant", label: "Assistant"),
                ],
                selection: Binding(get: { Optional(state.chatModel) }, set: { if let v = $0 { state.chatModel = v } }),
                effortLabel: "High"
            ))
            : standalone
                ? AnyView(SelfUIChatComposerModelPicker(
                    options: [.init("std", label: "标准模型")],
                    selection: .constant("std"),
                    effortLabel: "均衡"
                ))
                : nil
        return SelfUIChatComposer(
            text: $state.draft,
            placeholder: state.target == .chat ? "和 SelfUI 一起工作" : "输入消息…",
            singleRowPill: standalone,
            attachments: attachmentBar,
            leading: leadingView,
            actions: actionsView,
            primaryAction: nil,
            onSend: { state.activate(.sendChat) },
            onStop: {}
        )
    }

    private var chatAttachmentBar: some View {
        SelfUIChatAttachments(
            files: [
                .init(name: "chat-composer-attachment-reference-desktop.png", mimeType: "image/png", sampleCover: "layout"),
                .init(name: "chat-composer-attachment-changes-desktop.png", mimeType: "image/png", sampleCover: "changes"),
            ],
            isRemovable: true,
            onRemove: { _ in }
        )
    }

    private var chatSidebarGroups: [SelfUIChatSessionGroup] {
        [
            .init(
                title: "已置顶",
                sessions: [
                    .init(id: "current", title: "多行输入布局示例", meta: "web", isActive: state.activeChatSession == "current"),
                ],
                trailingIcons: [.slidersHorizontal],
                collapsible: true
            ),
            .init(
                title: "项目",
                sessions: [],
                trailingIcons: [.slidersHorizontal, .plus],
                collapsible: true,
                subgroups: [
                    .init(
                        title: "web",
                        sessions: [
                            .init(id: "build-pipeline", title: "构建流水线排查示例", meta: "web", isActive: state.activeChatSession == "build-pipeline", unread: 1),
                            .init(id: "focus-order", title: "键盘焦点顺序检查", meta: "web", isActive: state.activeChatSession == "focus-order"),
                            .init(id: "narrow-drawer", title: "窄屏会话抽屉适配", meta: "web", isActive: state.activeChatSession == "narrow-drawer"),
                            .init(id: "release-draft", title: "版本变更说明草稿", meta: "web", isActive: state.activeChatSession == "release-draft"),
                        ],
                        icon: .folder,
                        trailingIcons: [.slidersHorizontal],
                        collapsible: true
                    ),
                    .init(
                        title: "docs",
                        sessions: [
                            .init(id: "docs-assets", title: "文档站资源清单核对", meta: "docs", isActive: state.activeChatSession == "docs-assets"),
                            .init(id: "form-validation", title: "表单校验状态演示", meta: "docs", isActive: state.activeChatSession == "form-validation"),
                        ],
                        icon: .folder,
                        trailingIcons: [.slidersHorizontal],
                        collapsible: true
                    ),
                ]
            ),
            .init(
                title: "昨天",
                sessions: [
                    .init(id: "thursday-log", title: "日常会话记录示例", isActive: state.activeChatSession == "thursday-log"),
                ],
                trailingIcons: [.slidersHorizontal, .squarePen],
                collapsible: true
            ),
            .init(
                title: "已归档",
                sessions: [
                    .init(id: "archived-sample", title: "已归档会话示例", meta: "docs", isActive: state.activeChatSession == "archived-sample"),
                ],
                collapsible: true
            ),
        ]
    }

    private var chatActiveHeader: (title: String, subtitle: String) {
        switch state.activeChatSession {
        case "build-pipeline": ("构建流水线排查示例", "web · main")
        case "focus-order": ("键盘焦点顺序检查", "web · main")
        case "narrow-drawer": ("窄屏会话抽屉适配", "web · main")
        case "release-draft": ("版本变更说明草稿", "web · main")
        case "docs-assets": ("文档站资源清单核对", "docs · main")
        case "form-validation": ("表单校验状态演示", "docs · main")
        case "thursday-log": ("日常会话记录示例", "notes · local")
        case "archived-sample": ("已归档会话示例", "docs · archived")
        default: ("多行输入布局示例", "web · main")
        }
    }

    private var chatAgentTurn: some View {
        VStack(alignment: .leading, spacing: 8) {
            SelfUIChatUserMessage(message: previewChatPrompt)
            SelfUIChatTaskRun(title: "用时 23 分钟 15 秒", status: .complete, initiallyExpanded: true) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。")
                        .font(.body)
                        .foregroundStyle(theme.colors.ink)
                    SelfUIChatImageActivity(
                        sampleCovers: ["layout", "changes"],
                        caption: "已查看 2 张图像",
                        status: .complete
                    )
                    SelfUIChatExecutionGroup(
                        title: "已读取文件运行了命令",
                        status: .complete,
                        initiallyExpanded: true,
                        content: [
                            AnyView(SelfUIChatToolCall(title: "已读取 composer.tsx", status: .complete)),
                            AnyView(SelfUIChatToolCall(title: "已读取 useComposerLayout.ts", status: .complete)),
                            AnyView(SelfUIChatToolCall(title: "已读取 composer.test.tsx", status: .complete)),
                            AnyView(SelfUIChatCommandActivity(
                                command: .init(
                                    "pnpm test -- composer",
                                    output: "RUN composer.test.tsx\n✓ single-line layout\n✓ multiline layout\n✓ stable editor identity\n✓ attachments retained\n\n4 passed",
                                    exitCode: 0,
                                    status: .complete
                                ),
                                initiallyExpanded: true
                            )),
                        ]
                    )
                    SelfUIChatExecutionGroup(
                        title: "已编辑文件运行了验证",
                        status: .complete,
                        initiallyExpanded: true,
                        content: [
                            AnyView(SelfUIChatCommandActivity(
                                command: .init(
                                    "pnpm test -- composer",
                                    output: "RUN composer.test.tsx\n✓ single-line layout\n✓ multiline layout\n✓ stable editor identity\n✓ attachments retained\n\n4 passed",
                                    exitCode: 0,
                                    status: .complete
                                ),
                                initiallyExpanded: true
                            )),
                        ]
                    )
                }
            }
            SelfUIChatResponse(content: "已修复。**单行输入保持紧凑，换行后才把操作栏放到编辑区下方。**\n\n## 改动\n\n- 根据实际行数切换布局，显式换行和自然换行都适用。\n- 保留同一个编辑器节点，不丢失草稿、光标和附件。\n- 清空内容后恢复紧凑状态，不改变发送与停止行为。\n\n文件为 `composer.tsx`，关键布局如下：\n\n```tsx\n<ComposerLayout expanded={hasMultipleLines}>\n  <StableEditor value={draft} onChange={setDraft} />\n  <ComposerActions onSend={sendMessage} />\n</ComposerLayout>\n```\n\n## 验证\n\n`pnpm test -- composer`：**4 项测试通过**。")
            SelfUIChatChangeSummary(changes: [
                .init(path: "src/chat/composer.tsx", status: "modified", additions: 4, deletions: 2),
                .init(path: "src/chat/useComposerLayout.ts", status: "modified", additions: 1, deletions: 1),
                .init(path: "src/chat/composer.css", status: "modified", additions: 2, deletions: 1),
                .init(path: "src/chat/composer.test.tsx", status: "added", additions: 1),
            ], title: "4 个文件已更改")
            SelfUIChatFollowUps(items: [
                .init("补充回归测试", description: "覆盖输入法状态与窄屏触控"),
                .init("解释修改差异", description: "按文件说明布局调整"),
                .init("检查移动端预览", description: "核对窄屏输入框与操作栏"),
            ], title: "继续追问")
            SelfUIChatReplyActions(timestamp: "16:31", onCopy: {}, onRetry: {}, onFeedback: { _ in })
        }
    }

    var chat: some View {
        let info = chatActiveHeader
        let sidebarView: AnyView? = AnyView(SelfUIChatConversationSidebar(
            groups: chatSidebarGroups,
            showBrandChevron: true,
            hasUnreadActivity: true,
            onActivityToggle: {},
            onSelect: { state.activeChatSession = $0.id },
            onNewChat: { state.demoActive = false; state.messages = previewChatHistory },
            onSearch: {}
        ))
        return ZStack {
            SelfUIChatPage(
                title: info.title,
                subtitle: info.subtitle,
                sidebar: sidebarView,
                headerActions: AnyView(
                    SelfUIChatHeaderActions(
                        onFind: {},
                        onReview: { state.demoActive.toggle() },
                        reviewOpen: state.demoActive,
                        menuItems: [.init(label: "重命名聊天", action: {})]
                    )
                ),
                composer: AnyView(
                    VStack(spacing: 6) {
                        if state.chatPhase == .blocked { approval }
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
                        SelfUIChatPlan(title: "执行计划", items: [
                            .init("确认现状和验收条件", status: .complete),
                            .init("确定最小改动与回归范围", status: state.chatPhase == .complete ? .complete : .running),
                            .init("实施后检查结果与未覆盖范围", status: state.chatPhase == .complete ? .complete : .pending),
                        ])
                    } else if state.messages.count > 2 || state.chatPhase != .pending {
                        chatAgentTurn
                        SelfUIChatThread(messages: Array(state.messages.suffix(2)))
                    } else {
                        chatAgentTurn
                    }
                }
            }
            .allowsHitTesting(!state.chatProjectOpen)
            .accessibilityHidden(state.chatProjectOpen)
            SelfUIChatProjectDialog(isPresented: $state.chatProjectOpen, projects: previewChatProjects,
                                    selectedValue: $state.draftChatProject, onSelect: { state.chatProject = $0 })
        }
    }

    @ViewBuilder
    var chatComponent: some View {
        switch state.target {
        case .chatHeader:
            SelfUIChatHeader(title: "ChatHeader", subtitle: "project · main", actions: AnyView(
                SelfUIButton("更多", variant: .ghost, size: .small, leadingIcon: .ellipsis, iconOnly: true) {}
            ), onBack: {})
        case .chatUserMessage:
            SelfUIChatUserMessage(
                message: "ChatUserMessage",
                attachments: [.init(name: "chat-composer-attachment-reference-desktop.png", mimeType: "image/png", sampleCover: "layout")]
            )
        case .chatThread:
            VStack(alignment: .leading, spacing: 10) {
                if state.demoActive {
                    SelfUISearchField(text: $state.demoText, placeholder: "在此聊天中查找")
                }
                SelfUIChatTurn(label: "演示对话") {
                    SelfUIChatThread(messages: state.messages)
                }
                VStack(spacing: 4) {
                    button("在此聊天中查找", .toggleDemo, fullWidth: true)
                    button("追加示例消息", .count, fullWidth: true)
                }
            }
        case .chatMessage:
            SelfUIChatMessage(message: .init(id: "single", role: state.demoActive ? .assistant : .user, content: "ChatMessage"))
            button("切换消息角色", .toggleDemo, fullWidth: true)
        case .chatContent:
            SelfUIChatContent("ChatContent\n\n```tsx\nconst safe = true;\n```")
        case .chatResponse:
            SelfUIChatResponse(content: "## ChatResponse\n\n- 安全的 React 内容\n- 不解释原始 HTML\n\n> 组件不包含模型运行时。", status: .complete)
        case .chatThinking:
            SelfUIChatThinking(label: "正在思考")
        case .chatPlan:
            samplePlan(state.demoActive)
            button(state.demoActive ? "重置示例进度" : "标记当前步骤完成", .toggleDemo, fullWidth: true)
        case .chatActivity:
            SelfUIChatActivity(title: "ChatActivity", status: .complete, framed: true, isExpanded: $state.demoActive) {
                Text("这一段内容可以独立折叠。\n实际状态由宿主提供。")
            }
        case .chatCommandOutput:
            SelfUIChatCommandOutput("检查完成（静态展示，不执行命令）", isError: false, commandText: "ChatCommandOutput", exitCode: 1)
        case .chatRunNotice:
            SelfUIChatRunNotice(message: "ChatRunNotice", status: .failed, actionLabel: "重试回调") {
                state.activate(.toggleDemo)
            }
        case .chatVoiceWaveform:
            SelfUIChatVoiceWaveform(
                levels: state.demoActive ? [0.75, 0.92, 0.65, 1.0, 0.8, 0.88, 0.68] : Array(repeating: 0.25, count: 7),
                height: 18,
                barWidth: 2
            )
            .frame(maxWidth: .infinity, alignment: .center)
            button("切换音量等级", .toggleDemo, fullWidth: true)
        case .chatApproval:
            if state.chatPhase == .pending { approval }
            else {
                SelfUIBadge(state.chatPhase == .complete ? "已批准" : "已拒绝", tone: state.chatPhase == .complete ? .success : .warning)
            }
        case .chatMessageQueue:
            SelfUIChatMessageQueue(messages: [
                .init(id: "q1", role: .user, content: "检查这两处布局改动。"),
                .init(id: "q2", role: .user, content: "补充相关的回归测试。"),
            ]) { _ in }
        case .chatComposer:
            VStack(alignment: .leading, spacing: 8) {
                composer
                Text("输入与草稿").font(.caption).foregroundStyle(theme.colors.muted)
            }
        default:
            EmptyView()
        }
    }
}
