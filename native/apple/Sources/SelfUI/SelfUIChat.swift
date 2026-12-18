import SwiftUI
import Foundation

struct SelfUIChatStatusBadge: View {
    let status: SelfUIActivityStatus

    var body: some View {
        SelfUIBadge(selfUIActivityLabel(status), tone: selfUIActivityTone(status))
    }
}

/// Expandable native chat activity.
public struct SelfUIChatActivity<Content: View>: View {
    public var title: String
    public var detail: String?
    public var status: SelfUIActivityStatus
    @Binding public var isExpanded: Bool
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .pending,
        isExpanded: Binding<Bool>,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.detail = detail
        self.status = status
        _isExpanded = isExpanded
        self.content = content()
    }

    public var body: some View {
        DisclosureGroup(isExpanded: $isExpanded) {
            content.padding(.top, SelfUITokens.Spacing.sm)
        } label: {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Circle()
                    .fill(selfUIToneColor(selfUIActivityTone(status), theme: theme))
                    .frame(width: 9, height: 9)
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                    if let detail {
                        Text(detail).font(.caption).foregroundStyle(theme.colors.muted)
                    }
                }
                Spacer(minLength: SelfUITokens.Spacing.sm)
                SelfUIChatStatusBadge(status: status)
            }
            .frame(minHeight: SelfUITokens.Size.touchTarget)
            .selfUIPreviewControl("chat-activity-header")
            .selfUIPreviewAction("activity:\(title)") { isExpanded.toggle() }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

public extension SelfUIChatActivity where Content == EmptyView {
    init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .pending,
        isExpanded: Binding<Bool>
    ) {
        self.init(title: title, detail: detail, status: status, isExpanded: isExpanded) { EmptyView() }
    }
}

/// Complete native chat page layout.
public struct SelfUIChatPage<Content: View>: View {
    public var title: String
    public var subtitle: String?
    public var sidebar: AnyView?
    public var headerActions: AnyView?
    public var composer: AnyView?
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        sidebar: AnyView? = nil,
        headerActions: AnyView? = nil,
        composer: AnyView? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.sidebar = sidebar
        self.headerActions = headerActions
        self.composer = composer
        self.content = content()
    }

    public var body: some View {
        HStack(spacing: 0) {
            if let sidebar {
                sidebar
                    .frame(minWidth: 240, idealWidth: 264, maxWidth: 280)
                    .background(theme.colors.surfaceSoft)
                Rectangle().fill(theme.colors.line).frame(width: 1)
            }
            VStack(spacing: 0) {
                SelfUIChatHeader(title: title, subtitle: subtitle, actions: headerActions)
                ScrollView {
                    content
                        .frame(maxWidth: 780, alignment: .leading)
                        .padding(SelfUITokens.Spacing.xl)
                        .frame(maxWidth: .infinity)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                if let composer {
                    composer
                        .frame(maxWidth: 780)
                        .padding(.horizontal, SelfUITokens.Spacing.lg)
                        .padding(.top, SelfUITokens.Spacing.xs)
                        .padding(.bottom, SelfUITokens.Spacing.md)
                        .frame(maxWidth: .infinity)
                }
            }
        }
        .background(theme.colors.canvas)
    }
}

/// Native chat header.
public struct SelfUIChatHeader: View {
    public var title: String
    public var subtitle: String?
    public var status: String?
    public var actions: AnyView?
    public var sidebarOpen: Bool
    public var onSidebarToggle: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        status: String? = nil,
        actions: AnyView? = nil,
        sidebarOpen: Bool = false,
        onSidebarToggle: (() -> Void)? = nil
    ) {
        self.title = title
        self.subtitle = subtitle
        self.status = status
        self.actions = actions
        self.sidebarOpen = sidebarOpen
        self.onSidebarToggle = onSidebarToggle
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            if let onSidebarToggle {
                SelfUIChatSidebarToggle(isOpen: sidebarOpen, onToggle: onSidebarToggle)
            }
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                        .foregroundStyle(theme.colors.ink)
                    if let status { SelfUIBadge(status, tone: .success) }
                }
                if let subtitle {
                    Text(subtitle).font(.caption).foregroundStyle(theme.colors.muted)
                }
            }
            Spacer(minLength: SelfUITokens.Spacing.sm)
            if let actions { actions }
        }
        .padding(.horizontal, SelfUITokens.Spacing.md)
        .frame(minHeight: 56)
        .background(theme.colors.surface)
        .overlay(alignment: .bottom) { Rectangle().fill(theme.colors.line).frame(height: 1) }
    }
}

/// Chat workspace with optional activity sidebar and conversation content.
public struct SelfUIChatWorkspace<Content: View>: View {
    public var title: String
    public var activity: AnyView?
    public var content: Content
    @State private var showsActivity: Bool

    @Environment(\.selfUITheme) private var theme

    public init(title: String, activity: AnyView? = nil, initiallyOpen: Bool = false, @ViewBuilder content: () -> Content) {
        self.title = title
        self.activity = activity
        self.content = content()
        _showsActivity = State(initialValue: initiallyOpen)
    }

    public var body: some View {
        HStack(spacing: 0) {
            VStack(spacing: 0) {
                HStack {
                    Text(title).font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    Spacer()
                    if activity != nil {
                        SelfUIChatActivityViewButton(isOpen: showsActivity) { showsActivity.toggle() }
                    }
                }
                .padding(SelfUITokens.Spacing.md)
                content.frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            if showsActivity, let activity {
                Rectangle().fill(theme.colors.line).frame(width: 1)
                ScrollView { activity.padding(SelfUITokens.Spacing.md) }
                    .frame(minWidth: 280, idealWidth: 340, maxWidth: 440)
                    .transition(.move(edge: .trailing))
            }
        }
    }
}

/// Host-provided native chat header actions.
public struct SelfUIChatHeaderActions: View {
    public var items: [SelfUIActionItem]

    public init(items: [SelfUIActionItem]) {
        self.items = items
    }

    public var body: some View {
        SelfUIToolbar(items: items)
    }
}

/// User-authored message bubble.
public struct SelfUIChatUserMessage: View {
    public var message: String
    public var author: String?
    public var timestamp: String?

    @Environment(\.selfUITheme) private var theme

    public init(message: String, author: String? = nil, timestamp: String? = nil) {
        self.message = message
        self.author = author
        self.timestamp = timestamp
    }

    public var body: some View {
        VStack(alignment: .trailing, spacing: SelfUITokens.Spacing.xs) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                if let author { Text(author).font(.caption).foregroundStyle(theme.colors.muted) }
                if let timestamp { Text(timestamp).font(.caption2).foregroundStyle(theme.colors.muted) }
            }
            Text(message)
                .foregroundStyle(theme.colors.ink)
                .textSelection(.enabled)
                .padding(SelfUITokens.Spacing.md)
                .background(theme.colors.accentSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
                .frame(maxWidth: 680, alignment: .trailing)
        }
        .frame(maxWidth: .infinity, alignment: .trailing)
    }
}

/// Native assistant response actions.
public struct SelfUIChatReplyActions: View {
    public var timestamp: String?
    public var feedback: String?
    public var onCopy: (() -> Void)?
    public var onRetry: (() -> Void)?
    public var onFeedback: ((String) -> Void)?

    public init(
        timestamp: String? = nil,
        feedback: String? = nil,
        onCopy: (() -> Void)? = nil,
        onRetry: (() -> Void)? = nil,
        onFeedback: ((String) -> Void)? = nil
    ) {
        self.timestamp = timestamp
        self.feedback = feedback
        self.onCopy = onCopy
        self.onRetry = onRetry
        self.onFeedback = onFeedback
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            if let timestamp { Text(timestamp).font(.caption2).foregroundStyle(.secondary) }
            if let onCopy {
                Button("复制", action: onCopy).buttonStyle(.borderless)
                    .selfUIPreviewAction("reply:copy") { onCopy() }
            }
            if let onRetry {
                Button("重试", action: onRetry).buttonStyle(.borderless)
                    .selfUIPreviewAction("reply:retry") { onRetry() }
            }
            if let onFeedback {
                Button(feedback == "up" ? "已赞" : "赞") { onFeedback("up") }.buttonStyle(.borderless)
                    .selfUIPreviewAction("reply:up") { onFeedback("up") }
                Button(feedback == "down" ? "已踩" : "踩") { onFeedback("down") }.buttonStyle(.borderless)
                    .selfUIPreviewAction("reply:down") { onFeedback("down") }
            }
        }
        .frame(minHeight: 32)
    }
}

/// Native chat message thread.
public struct SelfUIChatThread: View {
    public var messages: [SelfUIChatMessageData]
    public var onCopy: ((SelfUIChatMessageData) -> Void)?
    public var onRetry: ((SelfUIChatMessageData) -> Void)?
    public var onFeedback: ((SelfUIChatMessageData, String) -> Void)?

    public init(
        messages: [SelfUIChatMessageData],
        onCopy: ((SelfUIChatMessageData) -> Void)? = nil,
        onRetry: ((SelfUIChatMessageData) -> Void)? = nil,
        onFeedback: ((SelfUIChatMessageData, String) -> Void)? = nil
    ) {
        self.messages = messages
        self.onCopy = onCopy
        self.onRetry = onRetry
        self.onFeedback = onFeedback
    }

    public var body: some View {
        LazyVStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
            ForEach(messages) { message in
                SelfUIChatMessage(
                    message: message,
                    onCopy: onCopy,
                    onRetry: onRetry,
                    onFeedback: onFeedback
                )
            }
        }
    }
}

/// One chat message selected by semantic role.
public struct SelfUIChatMessage: View {
    public var message: SelfUIChatMessageData
    public var onCopy: ((SelfUIChatMessageData) -> Void)?
    public var onRetry: ((SelfUIChatMessageData) -> Void)?
    public var onFeedback: ((SelfUIChatMessageData, String) -> Void)?

    public init(
        message: SelfUIChatMessageData,
        onCopy: ((SelfUIChatMessageData) -> Void)? = nil,
        onRetry: ((SelfUIChatMessageData) -> Void)? = nil,
        onFeedback: ((SelfUIChatMessageData, String) -> Void)? = nil
    ) {
        self.message = message
        self.onCopy = onCopy
        self.onRetry = onRetry
        self.onFeedback = onFeedback
    }

    public var body: some View {
        switch message.role {
        case .user:
            SelfUIChatUserMessage(message: message.content, author: message.author, timestamp: message.timestamp)
        case .system:
            SelfUIChatRunNotice(message: message.content, status: message.status)
        case .assistant:
            SelfUIChatResponse(
                content: message.content,
                status: message.status,
                timestamp: message.timestamp,
                onCopy: onCopy.map { callback in { callback(message) } },
                onRetry: onRetry.map { callback in { callback(message) } },
                onFeedback: onFeedback.map { callback in { value in callback(message, value) } }
            )
        }
    }
}

/// Native selectable chat content.
public struct SelfUIChatContent: View {
    public var content: String

    @Environment(\.selfUITheme) private var theme

    public init(_ content: String) {
        self.content = content
    }

    public var body: some View {
        Text(content)
            .font(.system(size: SelfUITokens.Typography.body))
            .foregroundStyle(theme.colors.ink)
            .textSelection(.enabled)
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Native assistant response.
public struct SelfUIChatResponse: View {
    public var content: String
    public var status: SelfUIActivityStatus
    public var timestamp: String?
    public var onCopy: (() -> Void)?
    public var onRetry: (() -> Void)?
    public var onFeedback: ((String) -> Void)?

    public init(
        content: String,
        status: SelfUIActivityStatus = .complete,
        timestamp: String? = nil,
        onCopy: (() -> Void)? = nil,
        onRetry: (() -> Void)? = nil,
        onFeedback: ((String) -> Void)? = nil
    ) {
        self.content = content
        self.status = status
        self.timestamp = timestamp
        self.onCopy = onCopy
        self.onRetry = onRetry
        self.onFeedback = onFeedback
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            SelfUIChatContent(content)
            HStack(spacing: SelfUITokens.Spacing.sm) {
                SelfUIChatStatusBadge(status: status)
                SelfUIChatReplyActions(
                    timestamp: timestamp,
                    onCopy: onCopy,
                    onRetry: onRetry,
                    onFeedback: onFeedback
                )
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Native suggested follow-up prompts.
public struct SelfUIChatFollowUps: View {
    public var items: [SelfUIChatFollowUp]
    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIChatFollowUp]) {
        self.items = items
    }

    public var body: some View {
        FlowLayout(spacing: SelfUITokens.Spacing.xs) {
            ForEach(items) { item in
                Button(item.label, action: item.action)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewControl("follow-up:\(item.id)")
                    .selfUIPreviewAction("followup:\(item.id)") { item.action() }
            }
        }
    }
}

/// Native thinking indicator.
public struct SelfUIChatThinking: View {
    public var label: String
    public var detail: String?

    public init(label: String = "正在思考", detail: String? = nil) {
        self.label = label
        self.detail = detail
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            ProgressView().controlSize(.small)
            VStack(alignment: .leading, spacing: 1) {
                Text(label).foregroundStyle(.secondary)
                if let detail { Text(detail).font(.caption).foregroundStyle(.secondary) }
            }
        }
        .padding(SelfUITokens.Spacing.sm)
        .accessibilityLabel(label)
    }
}

/// Native project selection sheet.
public struct SelfUIChatProjectDialog: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var projects: [SelfUIChatChoice]
    @Binding public var selectedValue: String?
    public var onSelect: (String) -> Void
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        title: String = "选择项目",
        projects: [SelfUIChatChoice],
        selectedValue: Binding<String?>,
        onSelect: @escaping (String) -> Void
    ) {
        _isPresented = isPresented
        self.title = title
        self.projects = projects
        _selectedValue = selectedValue
        self.onSelect = onSelect
    }

    public var body: some View {
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: title, tracksInput: true) {
                    SelfUIConfinedSelect(label: "项目", options: projects.map { .init($0.id, label: $0.label) },
                        selection: $selectedValue)
                } actions: {
                    Button("取消", action: cancel)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .selfUIPreviewAction("project:cancel", cancel)
                    selectButton.selfUIPreviewAction("project:submit", enabled: selectedValue != nil, submit)
                }
            }
        } else {
            Color.clear.sheet(isPresented: $isPresented) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text(title).font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    Picker("项目", selection: $selectedValue) {
                        Text("请选择").tag(Optional<String>.none)
                        ForEach(projects) { project in
                            Text(project.label).tag(Optional(project.id))
                        }
                    }
                    .pickerStyle(.menu)
                    HStack { Spacer(); Button("取消", action: cancel); selectButton }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 320)
            }
        }
    }

    private var selectButton: some View {
        Button("选择", action: submit)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
            .disabled(selectedValue == nil)
    }

    private func cancel() { isPresented = false }
    private func submit() {
        guard let selectedValue else { return }
        onSelect(selectedValue)
        isPresented = false
    }
}

/// Native command activity with transcript output.
public struct SelfUIChatCommandActivity: View {
    public var command: SelfUIChatCommand
    public var onRerun: (() -> Void)?
    @State private var isExpanded: Bool

    @Environment(\.selfUITheme) private var theme

    public init(command: SelfUIChatCommand, initiallyExpanded: Bool = false, onRerun: (() -> Void)? = nil) {
        self.command = command
        self.onRerun = onRerun
        _isExpanded = State(initialValue: initiallyExpanded)
    }

    public var body: some View {
        SelfUIChatActivity(
            title: command.command.isEmpty ? "命令" : command.command,
            status: command.status,
            isExpanded: $isExpanded
        ) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                if let output = command.output {
                    SelfUIChatCommandOutput(output, isError: command.status == .failed)
                }
                if let exitCode = command.exitCode {
                    Text("退出码 \(exitCode)").font(.caption).foregroundStyle(theme.colors.muted)
                }
                if let onRerun {
                    Button("重新运行", action: onRerun)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                        .selfUIPreviewAction("command:rerun") { onRerun() }
                }
            }
        }
    }
}

/// Native image activity.
public struct SelfUIChatImageActivity: View {
    public var image: Image
    public var caption: String?
    public var status: SelfUIActivityStatus
    @State private var isExpanded = true

    @Environment(\.selfUITheme) private var theme

    public init(image: Image, caption: String? = nil, status: SelfUIActivityStatus = .complete) {
        self.image = image
        self.caption = caption
        self.status = status
    }

    public var body: some View {
        SelfUIChatActivity(
            title: caption ?? "图像",
            status: status,
            isExpanded: $isExpanded
        ) {
            image
                .resizable()
                .scaledToFit()
                .frame(maxWidth: 136, maxHeight: 88)
                .padding(8)
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 10))
        }
    }
}
/// Native semantic select used by the composer.
public struct SelfUIChatComposerSelect: View {
    public var label: String?
    public var options: [SelfUIChatChoice]
    @Binding public var selection: String?
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(label: String? = nil, options: [SelfUIChatChoice], selection: Binding<String?>) {
        self.label = label
        self.options = options
        _selection = selection
    }

    public var body: some View {
        if confinesPreview {
            SelfUIConfinedSelect(label: label ?? "选项", options: options.map { .init($0.id, label: $0.label) }, selection: $selection, compact: true)
        } else {
            Picker(label ?? "选项", selection: $selection) {
                ForEach(options) { option in
                    Text(option.label).tag(Optional(option.id))
                }
            }
            .pickerStyle(.menu)
            .frame(minHeight: 36)
        }
    }
}

/// Native plan proposal with explicit approval.
public struct SelfUIChatPlanProposal: View {
    public var title: String
    public var summary: String?
    public var items: [SelfUIChatPlanItem]
    public var onApprove: () -> Void
    public var onReject: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "执行计划",
        summary: String? = nil,
        items: [SelfUIChatPlanItem],
        onApprove: @escaping () -> Void,
        onReject: @escaping () -> Void
    ) {
        self.title = title
        self.summary = summary
        self.items = items
        self.onApprove = onApprove
        self.onReject = onReject
    }

    public var body: some View {
        SelfUICard(title: title, description: summary) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                ForEach(items) { item in
                    HStack(alignment: .top, spacing: SelfUITokens.Spacing.sm) {
                        SelfUIChatStatusBadge(status: item.status)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(item.title).foregroundStyle(theme.colors.ink)
                            if let description = item.description {
                                Text(description).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                        }
                    }
                }
                HStack {
                    Button("批准计划", action: onApprove)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                        .selfUIPreviewAction("plan:approve") { onApprove() }
                    Button("拒绝", role: .destructive, action: onReject)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, theme: theme))
                        .selfUIPreviewAction("plan:reject") { onReject() }
                }
            }
        }
    }
}

/// One native task run and its live state.
public struct SelfUIChatTaskRun<Content: View>: View {
    public var title: String
    public var detail: String?
    public var status: SelfUIActivityStatus
    public var content: Content
    @State private var isExpanded: Bool

    public init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .running,
        initiallyExpanded: Bool = true,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.detail = detail
        self.status = status
        self.content = content()
        _isExpanded = State(initialValue: initiallyExpanded)
    }

    public var body: some View {
        SelfUIChatActivity(title: title, detail: detail, status: status, isExpanded: $isExpanded) {
            content
        }
    }
}

public extension SelfUIChatTaskRun where Content == EmptyView {
    init(title: String, detail: String? = nil, status: SelfUIActivityStatus = .running) {
        self.init(title: title, detail: detail, status: status) { EmptyView() }
    }
}

/// Native group of related execution activities.
public struct SelfUIChatExecutionGroup: View {
    public var title: String
    public var meta: String?
    public var status: SelfUIActivityStatus
    public var content: [AnyView]
    @State private var isExpanded = true

    public init(title: String = "执行过程", meta: String? = nil, status: SelfUIActivityStatus = .complete, content: [AnyView]) {
        self.title = title
        self.meta = meta
        self.status = status
        self.content = content
    }

    public var body: some View {
        SelfUIChatActivity(
            title: title,
            detail: meta,
            status: status,
            isExpanded: $isExpanded
        ) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                ForEach(Array(content.enumerated()), id: \.offset) { _, view in
                    view
                }
            }
        }
    }
}

/// Native plan checklist.
public struct SelfUIChatPlan: View {
    public var title: String
    public var items: [SelfUIChatPlanItem]

    @Environment(\.selfUITheme) private var theme

    public init(title: String = "计划", items: [SelfUIChatPlanItem]) {
        self.title = title
        self.items = items
    }

    public var body: some View {
        SelfUICard(title: title) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                ForEach(items) { item in
                    HStack(alignment: .top, spacing: SelfUITokens.Spacing.sm) {
                        SelfUIChatStatusBadge(status: item.status)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(item.title).foregroundStyle(theme.colors.ink)
                            if let description = item.description {
                                Text(description).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                        }
                    }
                    .frame(minHeight: 36)
                }
            }
        }
    }
}

/// Native tool-call activity with structured details.
public struct SelfUIChatToolCall: View {
    public var title: String
    public var detail: String?
    public var status: SelfUIActivityStatus
    public var details: [SelfUIChatToolDetail]
    @State private var isExpanded: Bool

    public init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .running,
        details: [SelfUIChatToolDetail] = [],
        initiallyExpanded: Bool = false
    ) {
        self.title = title
        self.detail = detail
        self.status = status
        self.details = details
        _isExpanded = State(initialValue: initiallyExpanded)
    }

    public var body: some View {
        SelfUIChatActivity(title: title, detail: detail, status: status, isExpanded: $isExpanded) {
            SelfUIChatToolDetails(items: details)
        }
    }
}

/// Native tool exploration summary.
public struct SelfUIChatExploration: View {
    public var title: String
    public var summary: String?
    public var steps: [SelfUIChatToolDetail]
    @State private var isExpanded = false

    public init(title: String = "探索", summary: String? = nil, steps: [SelfUIChatToolDetail]) {
        self.title = title
        self.summary = summary
        self.steps = steps
    }

    public var body: some View {
        SelfUIChatActivity(title: title, detail: summary, status: .complete, isExpanded: $isExpanded) {
            SelfUIChatToolDetails(items: steps)
        }
    }
}

/// Native structured tool detail list.
public struct SelfUIChatToolDetails: View {
    public var items: [SelfUIChatToolDetail]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIChatToolDetail]) {
        self.items = items
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            ForEach(items) { item in
                Text(item.title).font(.caption).fontWeight(.medium).foregroundStyle(theme.colors.muted)
                SelfUIChatCommandOutput(item.detail)
            }
        }
    }
}

/// Native monospace command output.
public struct SelfUIChatCommandOutput: View {
    public var text: String
    public var isError: Bool

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String, isError: Bool = false) {
        self.text = text
        self.isError = isError
    }

    public var body: some View {
        ScrollView(.horizontal, showsIndicators: true) {
            Text(text)
                .font(.system(.caption, design: .monospaced))
                .foregroundStyle(isError ? theme.colors.danger : theme.colors.ink)
                .textSelection(.enabled)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(SelfUITokens.Spacing.sm)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.small))
    }
}

/// Native unified patch view.
public struct SelfUIChatFileDiff: View {
    public var change: SelfUIChatFileChange
    @Environment(\.selfUITheme) private var theme

    public init(change: SelfUIChatFileChange) {
        self.change = change
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Text(change.path)
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium, design: .monospaced))
                    .foregroundStyle(theme.colors.ink)
                Spacer(minLength: SelfUITokens.Spacing.sm)
                HStack(spacing: 6) {
                    Text("+\(change.additions)")
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.success)
                    Text("-\(change.deletions)")
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.danger)
                }
            }
            if let patch = change.patch {
                let lines = patch.components(separatedBy: "\n")
                VStack(alignment: .leading, spacing: 2) {
                    ForEach(Array(lines.enumerated()), id: \.offset) { _, rawLine in
                        let isAdd = rawLine.hasPrefix("+") && !rawLine.hasPrefix("+++")
                        let isDel = rawLine.hasPrefix("-") && !rawLine.hasPrefix("---")
                        Text(rawLine.isEmpty ? " " : rawLine)
                            .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                            .foregroundStyle(isAdd ? theme.colors.success : isDel ? theme.colors.danger : theme.colors.ink)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(
                                isAdd ? theme.colors.successSoft : isDel ? theme.colors.dangerSoft : Color.clear,
                                in: RoundedRectangle(cornerRadius: 4)
                            )
                    }
                }
                .padding(SelfUITokens.Spacing.xs)
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
            }
        }
    }
}

/// Native summary of changed files.
public struct SelfUIChatChangeSummary: View {
    public var changes: [SelfUIChatFileChange]

    @Environment(\.selfUITheme) private var theme

    public init(changes: [SelfUIChatFileChange]) {
        self.changes = changes
    }

    public var body: some View {
        SelfUICard(title: "文件变更") {
            if changes.isEmpty {
                Text("没有文件变更").font(.caption).foregroundStyle(theme.colors.muted)
            } else {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                    ForEach(changes) { change in
                        HStack(spacing: SelfUITokens.Spacing.sm) {
                            Text(change.path).font(.caption).foregroundStyle(theme.colors.ink)
                            Spacer(minLength: SelfUITokens.Spacing.sm)
                            Text("+\(change.additions)  -\(change.deletions)")
                                .font(.caption)
                                .foregroundStyle(theme.colors.muted)
                        }
                        .frame(minHeight: 32)
                    }
                }
            }
        }
    }
}

/// Native file review with explicit accept and revert actions.
public struct SelfUIChatFileReview: View {
    public var changes: [SelfUIChatFileChange]
    public var onAccept: () -> Void
    public var onRevert: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(changes: [SelfUIChatFileChange], onAccept: @escaping () -> Void, onRevert: @escaping () -> Void) {
        self.changes = changes
        self.onAccept = onAccept
        self.onRevert = onRevert
    }

    public var body: some View {
        SelfUICard(title: "审查变更") {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                ForEach(changes) { change in
                    SelfUIChatFileDiff(change: change)
                }
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Button("保留变更", action: onAccept)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                        .selfUIPreviewControl("review-files-accept")
                    Button("撤销变更", role: .destructive, action: onRevert)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, compact: true, theme: theme))
                        .selfUIPreviewControl("review-files-revert")
                }
            }
        }
    }
}

/// Native approval gate.
public struct SelfUIChatApproval: View {
    public var request: SelfUIChatApprovalRequest
    public var onApprove: () -> Void
    public var onReject: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(request: SelfUIChatApprovalRequest, onApprove: @escaping () -> Void, onReject: @escaping () -> Void) {
        self.request = request
        self.onApprove = onApprove
        self.onReject = onReject
    }

    public var body: some View {
        SelfUICard(title: request.title) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                Text(request.description)
                    .font(.system(size: SelfUITokens.Typography.ui))
                    .foregroundStyle(theme.colors.muted)
                if let command = request.command, !command.isEmpty {
                    Text(command)
                        .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                        .foregroundStyle(theme.colors.ink)
                        .padding(SelfUITokens.Spacing.sm)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                        .overlay {
                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                        }
                }
                SelfUIChatStatusBadge(status: request.status)
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Button("批准", action: onApprove)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                        .selfUIPreviewControl("chat-approve")
                    Button("拒绝", role: .destructive, action: onReject)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, compact: true, theme: theme))
                        .selfUIPreviewControl("chat-deny")
                }
            }
        }
    }
}

/// Native chat attachments.
public struct SelfUIChatAttachments: View {
    public var files: [SelfUIChatAttachment]
    public var isRemovable: Bool
    public var onOpen: ((SelfUIChatAttachment) -> Void)?
    public var onRemove: ((SelfUIChatAttachment) -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        files: [SelfUIChatAttachment],
        isRemovable: Bool = false,
        onOpen: ((SelfUIChatAttachment) -> Void)? = nil,
        onRemove: ((SelfUIChatAttachment) -> Void)? = nil
    ) {
        self.files = files
        self.isRemovable = isRemovable
        self.onOpen = onOpen
        self.onRemove = onRemove
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            ForEach(files) { file in
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    if let image = file.image {
                        image.resizable().scaledToFill().frame(width: 36, height: 36).clipShape(RoundedRectangle(cornerRadius: 6))
                    } else {
                        Image(systemName: "doc")
                    }
                    VStack(alignment: .leading, spacing: 1) {
                        Text(file.name).lineLimit(1)
                        Text("\(max(1, file.sizeBytes / 1024)) KB").font(.caption2).foregroundStyle(theme.colors.muted)
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    if let onOpen {
                        Button("打开") { onOpen(file) }.buttonStyle(.borderless)
                            .selfUIPreviewAction("attachment:open:\(file.id)") { onOpen(file) }
                    }
                    if isRemovable, let onRemove {
                        Button {
                            onRemove(file)
                        } label: {
                            Image(systemName: "xmark")
                        }
                        .buttonStyle(.borderless)
                        .accessibilityLabel("移除 \(file.name)")
                        .selfUIPreviewAction("attachment:remove:\(file.id)") { onRemove(file) }
                    }
                }
                .frame(minHeight: SelfUITokens.Size.touchTarget)
            }
        }
    }
}
/// Large native attachment preview before sending.
public struct SelfUIChatAttachmentPreview: View {
    public var file: SelfUIChatAttachment
    public var onRemove: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(file: SelfUIChatAttachment, onRemove: (() -> Void)? = nil) {
        self.file = file
        self.onRemove = onRemove
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if let image = file.image {
                image.resizable().scaledToFit().frame(maxHeight: 240)
            }
            Text(file.name).font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
            Text(file.mimeType ?? "文件").font(.caption).foregroundStyle(theme.colors.muted)
            if let onRemove {
                Button("移除", action: onRemove)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("preview:remove:\(file.id)") { onRemove() }
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }
}

/// Native microphone level waveform.
public struct SelfUIChatVoiceWaveform: View {
    public var levels: [Float]
    public var height: CGFloat
    public var barWidth: CGFloat

    @Environment(\.selfUITheme) private var theme

    public init(levels: [Float] = [], height: CGFloat = 44, barWidth: CGFloat = 4) {
        self.levels = levels
        self.height = height
        self.barWidth = barWidth
    }

    public var body: some View {
        HStack(alignment: .center, spacing: 3) {
            let displayed = levels.isEmpty ? Array(repeating: Float(0.08), count: 16) : Array(levels.suffix(64))
            ForEach(Array(displayed.enumerated()), id: \.offset) { _, level in
                Capsule()
                    .fill(levels.isEmpty ? theme.colors.line : theme.colors.accent)
                    .frame(width: barWidth, height: max(3, height * CGFloat(min(max(level, 0), 1))))
            }
        }
        .frame(height: height)
        .accessibilityLabel("语音波形")
    }
}

/// Primary native voice recording action.
public struct SelfUIChatVoiceButton: View {
    public var state: SelfUIChatVoiceState
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(state: SelfUIChatVoiceState = SelfUIChatVoiceState(), onToggle: @escaping () -> Void) {
        self.state = state
        self.onToggle = onToggle
    }

    private var label: String {
        if !state.isAvailable { return "语音不可用" }
        if state.isRecording { return state.isPaused ? "继续录音" : "停止录音" }
        return "开始语音"
    }

    public var body: some View {
        Button(action: onToggle) {
            HStack(spacing: SelfUITokens.Spacing.xs) { if !state.isRecording { SelfUIChatVoiceStartIcon() }; Text(label) }
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
        .disabled(!state.isAvailable)
        .selfUIPreviewAction("voice:toggle", enabled: state.isAvailable) { onToggle() }
    }
}

/// Native voice session controls and elapsed time.
public struct SelfUIChatVoiceControls: View {
    public var state: SelfUIChatVoiceState
    public var onPause: (() -> Void)?
    public var onStop: (() -> Void)?
    public var onCancel: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        state: SelfUIChatVoiceState,
        onPause: (() -> Void)? = nil,
        onStop: (() -> Void)? = nil,
        onCancel: (() -> Void)? = nil
    ) {
        self.state = state
        self.onPause = onPause
        self.onStop = onStop
        self.onCancel = onCancel
    }

    private var durationLabel: String {
        let totalSeconds = max(0, state.durationMs / 1000)
        return String(format: "%02d:%02d", totalSeconds / 60, totalSeconds % 60)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            Text(durationLabel)
                .font(.system(size: SelfUITokens.Typography.large, weight: .semibold).monospacedDigit())
                .foregroundStyle(theme.colors.ink)
            SelfUIChatVoiceWaveform(levels: state.levels)
            HStack(spacing: SelfUITokens.Spacing.sm) {
                if let onPause {
                    Button(state.isPaused ? "继续" : "暂停", action: onPause)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                        .disabled(!state.isRecording)
                        .selfUIPreviewAction("voice:pause", enabled: state.isRecording) { onPause() }
                }
                if let onStop {
                    Button("完成", action: onStop)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                        .disabled(!state.isRecording)
                        .selfUIPreviewAction("voice:stop", enabled: state.isRecording) { onStop() }
                }
                if let onCancel {
                    Button("取消", role: .destructive, action: onCancel)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, compact: true, theme: theme))
                        .disabled(!state.isRecording)
                        .selfUIPreviewAction("voice:cancel", enabled: state.isRecording) { onCancel() }
                }
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }
}

/// Complete native voice session surface.
public struct SelfUIChatVoiceSession: View {
    public var state: SelfUIChatVoiceState
    public var onToggle: () -> Void
    public var onPause: (() -> Void)?
    public var onStop: (() -> Void)?
    public var onCancel: (() -> Void)?

    public init(
        state: SelfUIChatVoiceState,
        onToggle: @escaping () -> Void,
        onPause: (() -> Void)? = nil,
        onStop: (() -> Void)? = nil,
        onCancel: (() -> Void)? = nil
    ) {
        self.state = state
        self.onToggle = onToggle
        self.onPause = onPause
        self.onStop = onStop
        self.onCancel = onCancel
    }

    public var body: some View {
        SelfUICard(
            title: "语音对话",
            description: state.isRecording ? "正在录音；音频仅由宿主处理。" : "准备好后开始录音。"
        ) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                SelfUIChatVoiceControls(
                    state: state,
                    onPause: onPause,
                    onStop: onStop,
                    onCancel: onCancel
                )
                SelfUIChatVoiceButton(state: state, onToggle: onToggle)
            }
        }
    }
}

/// Native dictation action for the chat composer.
public struct SelfUIChatComposerDictationButton: View {
    public var isRecording: Bool
    public var isAvailable: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(isRecording: Bool = false, isAvailable: Bool = true, onToggle: @escaping () -> Void) {
        self.isRecording = isRecording
        self.isAvailable = isAvailable
        self.onToggle = onToggle
    }

    public var body: some View {
        Button {
            onToggle()
        } label: {
            Image(systemName: isRecording ? "stop.circle.fill" : "mic")
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
        .disabled(!isAvailable)
        .accessibilityLabel(isRecording ? "停止听写" : "语音输入")
        .selfUIPreviewAction("dictation:toggle", enabled: isAvailable) { onToggle() }
    }
}

/// Native attachment source menu for the composer.
public struct SelfUIChatComposerAttachmentsMenu: View {
    public var onFiles: (() -> Void)?
    public var onPhotos: (() -> Void)?
    public var onCamera: (() -> Void)?
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(onFiles: (() -> Void)? = nil, onPhotos: (() -> Void)? = nil, onCamera: (() -> Void)? = nil) {
        self.onFiles = onFiles
        self.onPhotos = onPhotos
        self.onCamera = onCamera
    }

    public var body: some View {
        if confinesPreview {
            SelfUIActionMenu(label: "添加附件", systemImage: "paperclip", items: [
                onFiles.map { .init(label: "文件", action: $0) },
                onPhotos.map { .init(label: "照片", action: $0) },
                onCamera.map { .init(label: "相机", action: $0) },
            ].compactMap { $0 })
        } else {
            Menu {
                if let onFiles { Button("文件", action: onFiles) }
                if let onPhotos { Button("照片", action: onPhotos) }
                if let onCamera { Button("相机", action: onCamera) }
            } label: {
                Image(systemName: "paperclip")
            }
            .frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
            .accessibilityLabel("添加附件")
        }
    }
}

/// Native composer overflow menu.
public struct SelfUIChatComposerMenu: View {
    public var onClear: (() -> Void)?
    public var onSettings: (() -> Void)?
    public var onShortcuts: (() -> Void)?
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(onClear: (() -> Void)? = nil, onSettings: (() -> Void)? = nil, onShortcuts: (() -> Void)? = nil) {
        self.onClear = onClear
        self.onSettings = onSettings
        self.onShortcuts = onShortcuts
    }

    public var body: some View {
        if confinesPreview {
            SelfUIActionMenu(label: "更多", items: [
                onClear.map { .init(label: "清空", action: $0) },
                onSettings.map { .init(label: "设置", action: $0) },
                onShortcuts.map { .init(label: "快捷键", action: $0) },
            ].compactMap { $0 })
        } else {
            Menu {
                if let onClear { Button("清空", action: onClear) }
                if let onSettings { Button("设置", action: onSettings) }
                if let onShortcuts { Button("快捷键", action: onShortcuts) }
            } label: {
                Image(systemName: "ellipsis.circle")
            }
            .frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
            .accessibilityLabel("更多")
        }
    }
}

/// Native model selector.
public struct SelfUIChatComposerModelPicker: View {
    public var options: [SelfUIChatChoice]
    @Binding public var selection: String?

    public init(options: [SelfUIChatChoice], selection: Binding<String?>) {
        self.options = options
        _selection = selection
    }

    public var body: some View {
        SelfUIChatComposerSelect(label: "模型", options: options, selection: $selection)
            .frame(minWidth: 120)
    }
}

/// Native reasoning/speed selector.
public struct SelfUIChatComposerSpeedPicker: View {
    public var options: [SelfUIChatChoice]
    @Binding public var selection: String?

    public init(options: [SelfUIChatChoice], selection: Binding<String?>) {
        self.options = options
        _selection = selection
    }

    public var body: some View {
        SelfUIChatComposerSelect(label: "速度", options: options, selection: $selection)
            .frame(minWidth: 100)
    }
}

/// Native send, stop and retry controls for a run.
public struct SelfUIChatComposerRunActions: View {
    public var isRunning: Bool
    public var canRetry: Bool
    public var onSend: () -> Void
    public var onStop: () -> Void
    public var onRetry: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        isRunning: Bool,
        canRetry: Bool = false,
        onSend: @escaping () -> Void,
        onStop: @escaping () -> Void,
        onRetry: (() -> Void)? = nil
    ) {
        self.isRunning = isRunning
        self.canRetry = canRetry
        self.onSend = onSend
        self.onStop = onStop
        self.onRetry = onRetry
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            if isRunning {
                Button("停止", action: onStop)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("run:stop") { onStop() }
            } else {
                Button("发送", action: onSend)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                    .selfUIPreviewAction("run:send") { onSend() }
            }
            if canRetry, let onRetry {
                Button("重试", action: onRetry)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("run:retry") { onRetry() }
            }
        }
        .frame(minHeight: SelfUITokens.Size.touchTarget)
    }
}
/// Native chat composer. Transport, persistence and permissions remain host-owned.
public struct SelfUIChatComposer: View {
    @Binding public var text: String
    public var placeholder: String
    public var isBusy: Bool
    public var isEnabled: Bool
    public var attachments: AnyView?
    public var leading: AnyView?
    public var actions: AnyView?
    public var primaryAction: AnyView?
    public var onSend: () -> Void
    public var onStop: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(
        text: Binding<String>,
        placeholder: String = "输入消息",
        isBusy: Bool = false,
        isEnabled: Bool = true,
        attachments: AnyView? = nil,
        leading: AnyView? = nil,
        actions: AnyView? = nil,
        primaryAction: AnyView? = nil,
        onSend: @escaping () -> Void,
        onStop: @escaping () -> Void
    ) {
        _text = text
        self.placeholder = placeholder
        self.isBusy = isBusy
        self.isEnabled = isEnabled
        self.attachments = attachments
        self.leading = leading
        self.actions = actions
        self.primaryAction = primaryAction
        self.onSend = onSend
        self.onStop = onStop
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if let attachments { attachments }
            ZStack(alignment: .topLeading) {
                TextEditor(text: $text)
                    .scrollContentBackground(.hidden)
                    .frame(minHeight: 48, maxHeight: 180)
                    .disabled(!isEnabled || isBusy)
                    .selfUIPreviewEditor("chat-composer-text", text: isEnabled && !isBusy ? $text : nil,
                                         submit: { onSend() })
                if text.isEmpty {
                    Text(placeholder)
                        .foregroundStyle(theme.colors.muted)
                        .padding(.horizontal, 5)
                        .padding(.vertical, 8)
                        .allowsHitTesting(false)
                }
            }
            HStack(spacing: SelfUITokens.Spacing.sm) {
                if let leading { leading }
                if let actions { actions }
                Spacer(minLength: SelfUITokens.Spacing.sm)
                if let primaryAction {
                    primaryAction
                } else {
                    Button(isBusy ? "停止" : "发送") {
                        if isBusy { onStop() } else { onSend() }
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                    .disabled(!isEnabled || (!isBusy && text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty))
                }
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 16))
        .overlay {
            RoundedRectangle(cornerRadius: 16)
                .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native queued messages.
public struct SelfUIChatMessageQueue: View {
    public var messages: [SelfUIChatMessageData]
    public var onRemove: ((SelfUIChatMessageData) -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(messages: [SelfUIChatMessageData], onRemove: ((SelfUIChatMessageData) -> Void)? = nil) {
        self.messages = messages
        self.onRemove = onRemove
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if messages.isEmpty {
                Text("没有排队消息").font(.caption).foregroundStyle(theme.colors.muted)
            }
            ForEach(messages) { message in
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Text(message.content).font(.caption).lineLimit(2)
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    if let onRemove {
                        Button("移除") { onRemove(message) }.buttonStyle(.borderless)
                            .selfUIPreviewControl("chat-remove:\(message.id)")
                    }
                }
                .frame(minHeight: 36)
            }
        }
    }
}

/// Native inline message editor.
public struct SelfUIChatInlineMessageEdit: View {
    @Binding public var text: String
    public var onSave: (String) -> Void
    public var onCancel: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(text: Binding<String>, onSave: @escaping (String) -> Void, onCancel: @escaping () -> Void) {
        _text = text
        self.onSave = onSave
        self.onCancel = onCancel
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            TextEditor(text: $text)
                .frame(minHeight: 80)
                .padding(SelfUITokens.Spacing.xs)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .selfUIPreviewEditor("edit:message", text: $text, allowsLineBreak: true)
            HStack {
                Button("取消", action: onCancel)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("edit:cancel") { onCancel() }
                Button("保存") { onSave(text) }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                    .disabled(!canSave)
                    .selfUIPreviewAction("edit:save", enabled: canSave) { if canSave { onSave(text) } }
            }
        }
        .padding(SelfUITokens.Spacing.sm)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }

    private var canSave: Bool { !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
}

/// Native empty conversation landing state.
public struct SelfUIChatLanding<Composer: View>: View {
    public var title: String
    public var description: String?
    public var prompts: [SelfUIChatFollowUp]
    public var composer: Composer

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "开始新对话",
        description: String? = nil,
        prompts: [SelfUIChatFollowUp] = [],
        @ViewBuilder composer: () -> Composer
    ) {
        self.title = title
        self.description = description
        self.prompts = prompts
        self.composer = composer()
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                Text(title)
                    .font(.system(size: 28, weight: .bold))
                    .foregroundStyle(theme.colors.ink)
                if let description {
                    Text(description).foregroundStyle(theme.colors.muted)
                }
                if !prompts.isEmpty { SelfUIChatFollowUps(items: prompts) }
                composer
            }
            .frame(maxWidth: 760, alignment: .leading)
            .frame(maxWidth: .infinity)
            .padding(SelfUITokens.Spacing.xl)
        }
    }
}

public extension SelfUIChatLanding where Composer == EmptyView {
    init(title: String = "开始新对话", description: String? = nil, prompts: [SelfUIChatFollowUp] = []) {
        self.init(title: title, description: description, prompts: prompts) { EmptyView() }
    }
}

/// Native message-level actions.
public struct SelfUIChatMessageActions: View {
    public var message: SelfUIChatMessageData
    public var onCopy: ((SelfUIChatMessageData) -> Void)?
    public var onEdit: ((SelfUIChatMessageData) -> Void)?
    public var onDelete: ((SelfUIChatMessageData) -> Void)?

    public init(
        message: SelfUIChatMessageData,
        onCopy: ((SelfUIChatMessageData) -> Void)? = nil,
        onEdit: ((SelfUIChatMessageData) -> Void)? = nil,
        onDelete: ((SelfUIChatMessageData) -> Void)? = nil
    ) {
        self.message = message
        self.onCopy = onCopy
        self.onEdit = onEdit
        self.onDelete = onDelete
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            if let onCopy {
                Button("复制") { onCopy(message) }.buttonStyle(.borderless)
                    .selfUIPreviewAction("message:copy:\(message.id)") { onCopy(message) }
            }
            if let onEdit {
                Button("编辑") { onEdit(message) }.buttonStyle(.borderless)
                    .selfUIPreviewAction("message:edit:\(message.id)") { onEdit(message) }
            }
            if let onDelete {
                Button("删除", role: .destructive) { onDelete(message) }.buttonStyle(.borderless)
                    .selfUIPreviewAction("message:delete:\(message.id)") { onDelete(message) }
            }
        }
        .frame(minHeight: 32)
    }
}

/// Native artifact side panel; the host owns artifact materialization.
public struct SelfUIChatArtifactPanel<Preview: View>: View {
    public var title: String
    public var meta: String?
    public var preview: Preview
    public var onOpen: (() -> Void)?
    public var onDownload: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "产物",
        meta: String? = nil,
        onOpen: (() -> Void)? = nil,
        onDownload: (() -> Void)? = nil,
        @ViewBuilder preview: () -> Preview
    ) {
        self.title = title
        self.meta = meta
        self.onOpen = onOpen
        self.onDownload = onDownload
        self.preview = preview()
    }

    public var body: some View {
        SelfUICard(title: title, description: meta) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                preview
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    if let onOpen {
                        Button("打开", action: onOpen)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .selfUIPreviewAction("artifact:open") { onOpen() }
                    }
                    if let onDownload {
                        Button("保存副本", action: onDownload)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .selfUIPreviewAction("artifact:save") { onDownload() }
                    }
                }
            }
        }
    }
}

/// Native host-rendered sandbox surface.
public struct SelfUISandboxPreview<Preview: View>: View {
    public var title: String
    public var status: String
    public var onReload: (() -> Void)?
    public var preview: Preview
    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "沙箱预览",
        status: String = "已就绪",
        onReload: (() -> Void)? = nil,
        @ViewBuilder preview: () -> Preview
    ) {
        self.title = title
        self.status = status
        self.onReload = onReload
        self.preview = preview()
    }

    public var body: some View {
        SelfUICard(title: title) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                HStack {
                    SelfUIBadge(status, tone: .success)
                    Spacer()
                    if let onReload {
                        Button("重新加载", action: onReload)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .selfUIPreviewControl("sandbox-reload")
                    }
                }
                preview
            }
        }
    }
}
/// Native session navigation list.
public struct SelfUIChatSessionNavigation: View {
    public var sessions: [SelfUIChatSession]
    public var onSelect: (SelfUIChatSession) -> Void

    @Environment(\.selfUITheme) private var theme

    public init(sessions: [SelfUIChatSession], onSelect: @escaping (SelfUIChatSession) -> Void) {
        self.sessions = sessions
        self.onSelect = onSelect
    }

    public var body: some View {
        VStack(spacing: 2) {
            ForEach(sessions) { session in
                Button {
                    onSelect(session)
                } label: {
                    HStack(spacing: SelfUITokens.Spacing.sm) {
                        VStack(alignment: .leading, spacing: 1) {
                            Text(session.title).foregroundStyle(theme.colors.ink)
                            if let subtitle = session.subtitle {
                                Text(subtitle).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                        }
                        Spacer(minLength: SelfUITokens.Spacing.sm)
                        if session.unread > 0 { SelfUIBadge(String(session.unread), tone: .info) }
                        else if let meta = session.meta {
                            Text(meta).font(.caption).foregroundStyle(theme.colors.muted)
                        }
                    }
                    .padding(.horizontal, SelfUITokens.Spacing.sm)
                    .frame(minHeight: SelfUITokens.Size.touchTarget)
                    .background(session.isActive ? theme.colors.accentSoft : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .selfUIPreviewAction("session:\(session.id)") { onSelect(session) }
            }
        }
    }
}

/// Grouped native chat history sidebar.
public struct SelfUIChatHistorySidebar: View {
    public var groups: [SelfUIChatSessionGroup]
    public var onSelect: (SelfUIChatSession) -> Void
    public var onNewChat: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        groups: [SelfUIChatSessionGroup],
        onSelect: @escaping (SelfUIChatSession) -> Void,
        onNewChat: (() -> Void)? = nil
    ) {
        self.groups = groups
        self.onSelect = onSelect
        self.onNewChat = onNewChat
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if let onNewChat {
                Button("新对话", action: onNewChat)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                    .frame(maxWidth: .infinity)
                    .selfUIPreviewAction("history:new") { onNewChat() }
            }
            ForEach(groups) { group in
                Text(group.title)
                    .font(.caption)
                    .fontWeight(.medium)
                    .foregroundStyle(theme.colors.muted)
                SelfUIChatSessionNavigation(sessions: group.sessions, onSelect: onSelect)
            }
        }
        .padding(SelfUITokens.Spacing.sm)
    }
}

/// Toggle conversation and execution activity views.
public struct SelfUIChatActivityViewButton: View {
    public var isOpen: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(isOpen: Bool, onToggle: @escaping () -> Void) {
        self.isOpen = isOpen
        self.onToggle = onToggle
    }

    public var body: some View {
        Button(isOpen ? "返回对话" : "查看活动", action: onToggle)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
            .selfUIPreviewControl("activity-view")
            .selfUIPreviewAction("activity:view") { onToggle() }
    }
}

/// Full-height native conversation sidebar.
public struct SelfUIChatConversationSidebar: View {
    public var groups: [SelfUIChatSessionGroup]
    public var onSelect: (SelfUIChatSession) -> Void
    public var onNewChat: (() -> Void)?
    public var onSearch: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        groups: [SelfUIChatSessionGroup],
        onSelect: @escaping (SelfUIChatSession) -> Void,
        onNewChat: (() -> Void)? = nil,
        onSearch: (() -> Void)? = nil
    ) {
        self.groups = groups
        self.onSelect = onSelect
        self.onNewChat = onNewChat
        self.onSearch = onSearch
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                if let onNewChat {
                    Button("新对话", action: onNewChat)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                        .frame(maxWidth: .infinity)
                        .selfUIPreviewAction("sidebar:new") { onNewChat() }
                }
                if let onSearch {
                    Button {
                        onSearch()
                    } label: {
                        Image(systemName: "magnifyingglass")
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .accessibilityLabel("搜索对话")
                    .selfUIPreviewAction("sidebar:search") { onSearch() }
                }
            }
            .padding(SelfUITokens.Spacing.sm)
            ScrollView {
                SelfUIChatHistorySidebar(groups: groups, onSelect: onSelect)
            }
        }
        .background(theme.colors.surfaceSoft)
    }
}

/// Native run notice rendered inline in a conversation.
public struct SelfUIChatRunNotice: View {
    public var message: String
    public var status: SelfUIActivityStatus
    public var onAction: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(message: String, status: SelfUIActivityStatus = .running, onAction: (() -> Void)? = nil) {
        self.message = message
        self.status = status
        self.onAction = onAction
    }

    private var title: String {
        switch status {
        case .complete: return "运行完成"
        case .failed: return "运行失败"
        case .blocked: return "等待处理"
        case .pending: return "等待运行"
        case .running: return "正在运行"
        }
    }

    public var body: some View {
        SelfUIInlineAlert(title: title, message: message, tone: selfUIActivityTone(status)) {
            if let onAction {
                Button("查看", action: onAction)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
            }
        }
    }
}

/// Native chat file list.
public struct SelfUIChatFileList: View {
    public var files: [SelfUIChatAttachment]
    public var onOpen: ((SelfUIChatAttachment) -> Void)?

    public init(files: [SelfUIChatAttachment], onOpen: ((SelfUIChatAttachment) -> Void)? = nil) {
        self.files = files
        self.onOpen = onOpen
    }

    public var body: some View {
        SelfUIChatAttachments(files: files, onOpen: onOpen)
    }
}
