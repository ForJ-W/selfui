import SwiftUI
import Foundation

struct SelfUIChatStatusBadge: View {
    let status: SelfUIActivityStatus

    var body: some View {
        SelfUIBadge(selfUIActivityLabel(status), tone: selfUIActivityTone(status))
    }
}

/// Expandable borderless Codex chat activity disclosure with vertical guide rail.
public struct SelfUIChatActivity<Content: View>: View {
    public var title: String
    public var detail: String?
    public var status: SelfUIActivityStatus
    public var iconKind: SelfUIIconKind?
    public var framed: Bool
    @Binding public var isExpanded: Bool
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .pending,
        iconKind: SelfUIIconKind? = nil,
        framed: Bool = false,
        isExpanded: Binding<Bool>,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.detail = detail
        self.status = status
        self.iconKind = iconKind
        self.framed = framed
        _isExpanded = isExpanded
        self.content = content()
    }

    public var body: some View {
        let stack = VStack(alignment: .leading, spacing: 4) {
            Button {
                withAnimation(.easeInOut(duration: 0.15)) {
                    isExpanded.toggle()
                }
            } label: {
                HStack(spacing: 6) {
                    if let iconKind {
                        SelfUIIcon(kind: iconKind, label: "", color: theme.colors.muted, size: 14)
                    } else if status == .running {
                        ProgressView().controlSize(.small).tint(theme.colors.muted)
                    }
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                        .foregroundStyle(framed && status != .running ? theme.colors.muted : theme.colors.ink)
                    if let detail, !detail.isEmpty {
                        Text(detail)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                    if status == .failed || status == .blocked {
                        SelfUIChatStatusBadge(status: status)
                    }
                    if Content.self != EmptyView.self {
                        SelfUIIcon(
                            kind: isExpanded ? .chevronDown : .chevronRight,
                            label: "",
                            color: theme.colors.muted,
                            size: 13
                        )
                    }
                    Spacer(minLength: 0)
                }
                .padding(.vertical, 3)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .selfUIPreviewControl("chat-activity-header")
            .selfUIPreviewAction("activity:\(title)") { isExpanded.toggle() }

            if framed {
                Rectangle()
                    .fill(theme.colors.line)
                    .frame(height: SelfUITokens.Border.width)
                    .padding(.top, 4)
            }

            if isExpanded && Content.self != EmptyView.self {
                if framed {
                    content
                        .font(.system(size: SelfUITokens.Typography.body))
                        .foregroundStyle(theme.colors.muted)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.top, 4)
                } else {
                    content
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.leading, 20)
                        .overlay(alignment: .leading) {
                            Rectangle()
                                .fill(theme.colors.line)
                                .frame(width: SelfUITokens.Border.width)
                                .padding(.leading, 7)
                        }
                        .padding(.bottom, 4)
                }
            }
        }
        if framed {
            stack
                .padding(12)
                .frame(maxWidth: .infinity, minHeight: 100, alignment: .topLeading)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
        } else {
            stack
        }
    }
}

public extension SelfUIChatActivity where Content == EmptyView {
    init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .pending,
        iconKind: SelfUIIconKind? = nil,
        framed: Bool = false,
        isExpanded: Binding<Bool>
    ) {
        self.init(title: title, detail: detail, status: status, iconKind: iconKind, framed: framed, isExpanded: isExpanded) { EmptyView() }
    }
}

/// Complete native chat page layout scoped to Codex monochrome agent palette.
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
        SelfUIThemeProvider(theme: .forAgent(isDark: theme.isDark)) {
            SelfUIChatPageBody(
                title: title,
                subtitle: subtitle,
                sidebar: sidebar,
                headerActions: headerActions,
                composer: composer,
                content: content
            )
        }
    }
}

private struct SelfUIChatPageBody<Content: View>: View {
    let title: String
    let subtitle: String?
    let sidebar: AnyView?
    let headerActions: AnyView?
    let composer: AnyView?
    let content: Content

    @State private var isDrawerOpen = false
    @State private var isDesktopSidebarOpen = true
    @Environment(\.selfUITheme) private var theme

    var body: some View {
        GeometryReader { proxy in
            let isCompact = proxy.size.width < 760
            HStack(spacing: 0) {
                if !isCompact && isDesktopSidebarOpen, let sidebar {
                    sidebar
                        .frame(minWidth: 240, idealWidth: 264, maxWidth: 280)
                        .background(theme.colors.sidebarSurface)
                    Rectangle().fill(theme.colors.sidebarBorder).frame(width: 1)
                }
                VStack(spacing: 0) {
                    SelfUIChatHeader(
                        title: title,
                        subtitle: subtitle,
                        actions: headerActions,
                        sidebarOpen: isCompact ? isDrawerOpen : isDesktopSidebarOpen,
                        onSidebarToggle: sidebar != nil ? {
                            withAnimation(.easeInOut(duration: 0.2)) {
                                if isCompact {
                                    isDrawerOpen.toggle()
                                } else {
                                    isDesktopSidebarOpen.toggle()
                                }
                            }
                        } : nil
                    )
                    ScrollViewReader { scrollProxy in
                        let pad = isCompact ? SelfUITokens.Spacing.lg : SelfUITokens.Spacing.xl
                        let baseScroll = ScrollView {
                            VStack(alignment: .leading, spacing: 0) {
                                content
                                Color.clear.frame(height: 1).id("chat-bottom")
                            }
                            .frame(maxWidth: min(780, max(0, proxy.size.width - pad * 2)), alignment: .leading)
                            .padding(.horizontal, pad)
                            .padding(.top, SelfUITokens.Spacing.md)
                            .padding(.bottom, SelfUITokens.Spacing.sm)
                            .frame(maxWidth: .infinity)
                        }
                        .frame(maxWidth: .infinity, minHeight: 0, maxHeight: .infinity)
                        .onAppear {
                            scrollProxy.scrollTo("chat-bottom", anchor: .bottom)
                        }
                        if #available(iOS 17.0, macOS 14.0, *) {
                            baseScroll.defaultScrollAnchor(.bottom)
                        } else {
                            baseScroll
                        }
                    }
                    if let composer {
                        composer
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(maxWidth: 780)
                            .padding(.horizontal, isCompact ? SelfUITokens.Spacing.md : SelfUITokens.Spacing.lg)
                            .padding(.top, SelfUITokens.Spacing.xs)
                            .padding(.bottom, isCompact ? SelfUITokens.Spacing.md : SelfUITokens.Spacing.sm)
                            .frame(maxWidth: .infinity)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: proxy.size.height)
            }
            .overlay(alignment: .leading) {
                if isCompact && isDrawerOpen, let sidebar {
                    ZStack(alignment: .leading) {
                        Color.black.opacity(theme.isDark ? 0.45 : 0.24)
                            .ignoresSafeArea()
                            .onTapGesture {
                                withAnimation(.easeInOut(duration: 0.2)) { isDrawerOpen = false }
                            }
                        sidebar
                            .frame(width: min(272, max(220, proxy.size.width * 0.78)))
                            .frame(maxHeight: .infinity)
                            .background(theme.colors.sidebarSurface)
                            .overlay(alignment: .trailing) {
                                Rectangle().fill(theme.colors.sidebarBorder).frame(width: 1)
                            }
                    }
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
    public var onBack: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        status: String? = nil,
        actions: AnyView? = nil,
        sidebarOpen: Bool = false,
        onSidebarToggle: (() -> Void)? = nil,
        onBack: (() -> Void)? = nil
    ) {
        self.title = title
        self.subtitle = subtitle
        self.status = status
        self.actions = actions
        self.sidebarOpen = sidebarOpen
        self.onSidebarToggle = onSidebarToggle
        self.onBack = onBack
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            if let onBack {
                Button(action: onBack) {
                    SelfUIIcon(kind: .arrowLeft, label: "返回", color: theme.colors.ink, size: 15)
                        .frame(width: 28, height: 28)
                }
                .buttonStyle(.plain)
            } else if let onSidebarToggle {
                SelfUIChatSidebarToggle(isOpen: sidebarOpen, onToggle: onSidebarToggle)
            }
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Text(title)
                    .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    .foregroundStyle(theme.colors.ink)
                    .lineLimit(1)
                    .layoutPriority(1)
                if let subtitle {
                    Text(subtitle)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                        .lineLimit(1)
                }
                if let status { SelfUIBadge(status, tone: .success) }
            }
            Spacer(minLength: SelfUITokens.Spacing.sm)
            if let actions { actions }
        }
        .padding(.horizontal, SelfUITokens.Spacing.md)
        .frame(minHeight: 52)
        .background(theme.colors.surface)
        .overlay(alignment: .bottom) { Rectangle().fill(theme.colors.line).frame(height: 1) }
    }
}

/// Chat workspace with optional activity sidebar and conversation content.
public struct SelfUIChatWorkspace<Content: View>: View {
    public var title: String
    public var activity: AnyView?
    public var content: Content
    private var externalOpen: Binding<Bool>?
    @State private var localShowsActivity: Bool

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        activity: AnyView? = nil,
        initiallyOpen: Bool = false,
        isOpen: Binding<Bool>? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.activity = activity
        self.externalOpen = isOpen
        self.content = content()
        _localShowsActivity = State(initialValue: initiallyOpen)
    }

    private var showsActivity: Bool {
        externalOpen?.wrappedValue ?? localShowsActivity
    }

    private func toggleActivity() {
        if let externalOpen {
            externalOpen.wrappedValue.toggle()
        } else {
            localShowsActivity.toggle()
        }
    }

    public var body: some View {
        GeometryReader { proxy in
            let isCompact = proxy.size.width < 640
            HStack(spacing: 0) {
                VStack(spacing: 0) {
                    if !title.isEmpty {
                        HStack {
                            Text(title)
                                .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                                .lineLimit(1)
                            Spacer()
                            if activity != nil {
                                SelfUIChatActivityViewButton(isOpen: showsActivity) { toggleActivity() }
                            }
                        }
                        .padding(SelfUITokens.Spacing.md)
                    }
                    if isCompact && showsActivity, let activity {
                        ScrollView { activity.padding(SelfUITokens.Spacing.md) }
                            .frame(maxWidth: .infinity, maxHeight: .infinity)
                    } else {
                        content.frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                }
                if !isCompact && showsActivity, let activity {
                    Rectangle().fill(theme.colors.line).frame(width: 1)
                    ScrollView { activity.padding(SelfUITokens.Spacing.md) }
                        .frame(minWidth: 280, idealWidth: 340, maxWidth: 440)
                        .transition(.move(edge: .trailing))
                }
            }
        }
    }
}

/// Host-provided native chat header actions.
public struct SelfUIChatHeaderActions: View {
    public var items: [SelfUIActionItem]
    public var onFind: (() -> Void)?
    public var findOpen: Bool
    public var onReview: (() -> Void)?
    public var reviewOpen: Bool
    public var menuItems: [SelfUIActionItem]
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @State private var menuOpen = false

    public init(
        items: [SelfUIActionItem] = [],
        onFind: (() -> Void)? = nil,
        findOpen: Bool = false,
        onReview: (() -> Void)? = nil,
        reviewOpen: Bool = false,
        menuItems: [SelfUIActionItem] = []
    ) {
        self.items = items
        self.onFind = onFind
        self.findOpen = findOpen
        self.onReview = onReview
        self.reviewOpen = reviewOpen
        self.menuItems = menuItems
    }

    public var body: some View {
        HStack(spacing: 2) {
            if let onFind {
                Button(action: onFind) {
                    SelfUIIcon(kind: .search, label: "", color: findOpen ? theme.colors.ink : theme.colors.muted, size: 15)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: findOpen ? .secondary : .ghost, compact: true, theme: theme))
                .accessibilityLabel("查找")
                .selfUIPreviewAction("header:find") { onFind() }
            }
            if let onReview {
                Button(action: onReview) {
                    SelfUIIcon(kind: .fileDiff, label: "", color: reviewOpen ? theme.colors.ink : theme.colors.muted, size: 15)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: reviewOpen ? .secondary : .ghost, compact: true, theme: theme))
                .accessibilityLabel("文件变更")
                .selfUIPreviewAction("header:review") { onReview() }
            }
            if !menuItems.isEmpty {
                if confinesPreview {
                    Button { menuOpen.toggle() } label: {
                        SelfUIIcon(kind: .ellipsis, label: "", color: theme.colors.muted, size: 15)
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                    .accessibilityLabel("更多操作")
                    .selfUIPreviewAction("header:more") { menuOpen.toggle() }
                    .overlay(alignment: .topTrailing) {
                        if menuOpen {
                            VStack(alignment: .leading, spacing: 2) {
                                ForEach(menuItems) { item in
                                    Button {
                                        item.action?()
                                        menuOpen = false
                                    } label: {
                                        Text(item.label)
                                            .font(.system(size: SelfUITokens.Typography.small))
                                            .foregroundStyle(theme.colors.ink)
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                            .padding(.horizontal, 10)
                                            .padding(.vertical, 6)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                            .padding(4)
                            .frame(minWidth: 120)
                            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                            .overlay { RoundedRectangle(cornerRadius: SelfUITokens.Radius.control).stroke(theme.colors.line, lineWidth: 1) }
                            .offset(y: 34)
                        }
                    }
                } else {
                    Menu {
                        ForEach(menuItems) { item in
                            Button(item.label) { item.action?() }
                        }
                    } label: {
                        SelfUIIcon(kind: .ellipsis, label: "", color: theme.colors.muted, size: 15)
                            .padding(6)
                    }
                    .accessibilityLabel("更多操作")
                }
            }
            if onFind == nil && onReview == nil && menuItems.isEmpty {
                ForEach(items) { item in
                    Button(item.label) { item.action?() }
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                        .disabled(item.isDisabled)
                }
            }
        }
    }
}

/// User-authored message bubble.
public struct SelfUIChatUserMessage: View {
    public var message: String
    public var author: String?
    public var timestamp: String?
    public var attachments: [SelfUIChatAttachment]

    @Environment(\.selfUITheme) private var theme

    public init(message: String, author: String? = nil, timestamp: String? = nil, attachments: [SelfUIChatAttachment] = []) {
        self.message = message
        self.author = author
        self.timestamp = timestamp
        self.attachments = attachments
    }

    public var body: some View {
        VStack(alignment: .trailing, spacing: SelfUITokens.Spacing.xs) {
            if author != nil || timestamp != nil {
                HStack(spacing: SelfUITokens.Spacing.xs) {
                    if let author {
                        Text(author)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                    if let timestamp {
                        Text(timestamp)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                }
            }
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.body))
                    .foregroundStyle(theme.colors.ink)
                    .textSelection(.enabled)
                if !attachments.isEmpty {
                    SelfUIChatAttachments(files: attachments)
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(theme.colors.bubble, in: RoundedRectangle(cornerRadius: 18))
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
    @Environment(\.selfUITheme) private var theme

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
        HStack(spacing: 2) {
            if let onCopy {
                Button(action: onCopy) {
                    SelfUIIcon(kind: .copy, label: "", color: theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                .accessibilityLabel("复制")
                .selfUIPreviewAction("reply:copy") { onCopy() }
            }
            if let onFeedback {
                Button { onFeedback("up") } label: {
                    SelfUIIcon(kind: .thumbsUp, label: "", color: feedback == "up" ? theme.colors.ink : theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: feedback == "up" ? .secondary : .ghost, compact: true, theme: theme))
                .accessibilityLabel(feedback == "up" ? "已赞" : "赞")
                .selfUIPreviewAction("reply:up") { onFeedback("up") }
                Button { onFeedback("down") } label: {
                    SelfUIIcon(kind: .thumbsDown, label: "", color: feedback == "down" ? theme.colors.ink : theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: feedback == "down" ? .secondary : .ghost, compact: true, theme: theme))
                .accessibilityLabel(feedback == "down" ? "已踩" : "踩")
                .selfUIPreviewAction("reply:down") { onFeedback("down") }
            }
            if let onRetry {
                Button(action: onRetry) {
                    SelfUIIcon(kind: .rotateCcw, label: "", color: theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                .accessibilityLabel("重试")
                .selfUIPreviewAction("reply:retry") { onRetry() }
            }
            if let timestamp {
                Text(timestamp)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
                    .padding(.leading, 4)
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
            SelfUIChatUserMessage(message: message.content, author: message.author, timestamp: message.timestamp, attachments: message.attachments)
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

    public init(_ content: String) {
        self.content = content
    }

    public var body: some View {
        SelfUIChatMarkdown(content, lightCodeSnippet: true)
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
            if status == .failed || status == .blocked || timestamp != nil || onCopy != nil || onRetry != nil || onFeedback != nil {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    if status == .failed || status == .blocked {
                        SelfUIChatStatusBadge(status: status)
                    }
                    SelfUIChatReplyActions(
                        timestamp: timestamp,
                        onCopy: onCopy,
                        onRetry: onRetry,
                        onFeedback: onFeedback
                    )
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Native suggested follow-up prompts.
public struct SelfUIChatFollowUps: View {
    public var items: [SelfUIChatFollowUp]
    public var title: String?
    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIChatFollowUp], title: String? = "继续追问") {
        self.items = items
        self.title = title
    }

    public var body: some View {
        let hasCards = title != nil || items.contains { !($0.description?.isEmpty ?? true) }
        if !hasCards {
            FlowLayout(spacing: SelfUITokens.Spacing.xs) {
                ForEach(items) { item in
                    Button(item.label, action: item.action)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                        .selfUIPreviewControl("follow-up:\(item.id)")
                        .selfUIPreviewAction("followup:\(item.id)") { item.action() }
                }
            }
        } else {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                if let title, !title.isEmpty {
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.muted)
                }
                AutoFitEqualHeightGrid(minItemWidth: 230, spacing: SelfUITokens.Spacing.sm) {
                    ForEach(items) { item in
                        Button(action: item.action) {
                            HStack(alignment: .center, spacing: SelfUITokens.Spacing.sm) {
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(item.label)
                                        .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                                        .foregroundStyle(theme.colors.ink)
                                    if let desc = item.description, !desc.isEmpty {
                                        Text(desc)
                                            .font(.system(size: SelfUITokens.Typography.small))
                                            .foregroundStyle(theme.colors.muted)
                                    }
                                }
                                Spacer(minLength: 4)
                                SelfUIIcon(kind: .arrowUpRight, label: "", color: theme.colors.muted, size: 14)
                            }
                            .padding(SelfUITokens.Spacing.md)
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                            .overlay {
                                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                            }
                        }
                        .buttonStyle(.plain)
                        .selfUIPreviewControl("follow-up:\(item.id)")
                        .selfUIPreviewAction("followup:\(item.id)") { item.action() }
                    }
                }
            }
        }
    }
}

private struct AutoFitEqualHeightGrid: Layout, Sendable {
    var minItemWidth: CGFloat = 230
    var spacing: CGFloat = 8

    private func columnCount(for width: CGFloat, count: Int) -> Int {
        guard count > 0, width.isFinite, width > 0 else { return 1 }
        let maxCols = max(1, Int(floor((width + spacing) / (minItemWidth + spacing))))
        return min(count, maxCols)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard !subviews.isEmpty else { return .zero }
        let rawWidth = proposal.width ?? 600
        let width = rawWidth.isFinite && rawWidth > 0 ? rawWidth : 600
        let cols = columnCount(for: width, count: subviews.count)
        let colWidth = max(0, (width - spacing * CGFloat(cols - 1)) / CGFloat(cols))
        var totalHeight: CGFloat = 0
        var rowIndex = 0
        while rowIndex * cols < subviews.count {
            if rowIndex > 0 { totalHeight += spacing }
            var rowHeight: CGFloat = 0
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                let s = subviews[idx].sizeThatFits(ProposedViewSize(width: colWidth, height: nil))
                rowHeight = max(rowHeight, s.height)
            }
            totalHeight += rowHeight
            rowIndex += 1
        }
        return CGSize(width: width, height: totalHeight)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        guard !subviews.isEmpty else { return }
        let cols = columnCount(for: bounds.width, count: subviews.count)
        let colWidth = max(0, (bounds.width - spacing * CGFloat(cols - 1)) / CGFloat(cols))
        var y = bounds.minY
        var rowIndex = 0
        while rowIndex * cols < subviews.count {
            if rowIndex > 0 { y += spacing }
            var rowHeight: CGFloat = 0
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                let s = subviews[idx].sizeThatFits(ProposedViewSize(width: colWidth, height: nil))
                rowHeight = max(rowHeight, s.height)
            }
            var x = bounds.minX
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                subviews[idx].place(
                    at: CGPoint(x: x, y: y),
                    anchor: .topLeading,
                    proposal: ProposedViewSize(width: colWidth, height: rowHeight)
                )
                x += colWidth + spacing
            }
            y += rowHeight
            rowIndex += 1
        }
    }
}

/// Bare Codex thinking indicator.
public struct SelfUIChatThinking: View {
    public var label: String
    public var detail: String?
    @Environment(\.selfUITheme) private var theme

    public init(label: String = "正在思考", detail: String? = nil) {
        self.label = label
        self.detail = detail
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            Text(label)
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(theme.colors.muted)
            if let detail {
                Text(detail)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
            }
        }
        .accessibilityLabel(label)
    }
}

/// Native project selection and creation sheet.
public struct SelfUIChatProjectDialog: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var projects: [SelfUIChatChoice]
    @Binding public var selectedValue: String?
    public var createMode: Bool
    public var onCreate: ((String, String) -> Void)?
    public var onSelect: (String) -> Void
    @State private var isCreate: Bool = false
    @State private var projectName: String = ""
    @State private var projectPath: String = ""
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        title: String = "选择项目",
        projects: [SelfUIChatChoice],
        selectedValue: Binding<String?>,
        createMode: Bool = false,
        onCreate: ((String, String) -> Void)? = nil,
        onSelect: @escaping (String) -> Void
    ) {
        _isPresented = isPresented
        self.title = title
        self.projects = projects
        _selectedValue = selectedValue
        self.createMode = createMode
        self.onCreate = onCreate
        self.onSelect = onSelect
    }

    private var activeCreateMode: Bool { isCreate || projects.isEmpty }
    private var canSubmit: Bool {
        activeCreateMode
            ? !projectName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            : selectedValue != nil
    }

    public var body: some View {
        let content = Group {
            if confinesPreview {
                if isPresented {
                    SelfUIConfinedModal(title: activeCreateMode ? "添加项目" : title, tracksInput: true) {
                        modalFields
                    } actions: {
                        Button("取消", action: cancel)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                            .selfUIPreviewAction("project:cancel", cancel)
                        selectButton
                            .selfUIPreviewAction("project:submit", enabled: canSubmit, submit)
                    }
                }
            } else {
                Color.clear.sheet(isPresented: $isPresented) {
                    VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                        Text(activeCreateMode ? "添加项目" : title)
                            .font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                            .foregroundStyle(theme.colors.ink)
                        modalFields
                        HStack {
                            Spacer()
                            Button("取消", action: cancel)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                            selectButton
                        }
                    }
                    .padding(SelfUITokens.Spacing.xl)
                    .frame(minWidth: 340)
                }
            }
        }
        content
            .onAppear { isCreate = createMode || projects.isEmpty }
            .onChange(of: isPresented) { presented in
                if presented { isCreate = createMode || projects.isEmpty }
            }
    }

    @ViewBuilder private var modalFields: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if activeCreateMode {
                TextField("项目名称", text: $projectName)
                    .textFieldStyle(.plain)
                    .selfUIFieldChrome(theme: theme)
                TextField("工作目录（可选）", text: $projectPath)
                    .textFieldStyle(.plain)
                    .selfUIFieldChrome(theme: theme)
            } else if confinesPreview {
                SelfUIConfinedSelect(
                    label: "项目",
                    options: projects.map { .init($0.id, label: $0.label) },
                    selection: $selectedValue
                )
            } else {
                Picker("项目", selection: $selectedValue) {
                    Text("请选择").tag(Optional<String>.none)
                    ForEach(projects) { project in
                        Text(project.label).tag(Optional(project.id))
                    }
                }
                .pickerStyle(.menu)
            }
            if !projects.isEmpty {
                Button {
                    isCreate.toggle()
                } label: {
                    HStack(spacing: 4) {
                        SelfUIIcon(kind: activeCreateMode ? .folder : .plus, label: "", color: theme.colors.muted, size: 13)
                        Text(activeCreateMode ? "选择已有项目" : "添加项目")
                    }
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
            }
        }
    }

    private var selectButton: some View {
        Button(activeCreateMode ? "创建" : "选择", action: submit)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
            .disabled(!canSubmit)
    }

    private func cancel() { isPresented = false }
    private func submit() {
        if activeCreateMode {
            let trimmed = projectName.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !trimmed.isEmpty else { return }
            onCreate?(trimmed, projectPath.trimmingCharacters(in: .whitespacesAndNewlines))
            selectedValue = trimmed
            onSelect(trimmed)
            isPresented = false
            return
        }
        guard let selectedValue else { return }
        onSelect(selectedValue)
        isPresented = false
    }
}

/// Native command activity with transcript output.
public struct SelfUIChatCommandActivity: View {
    public var command: SelfUIChatCommand
    public var showFooter: Bool
    public var onRerun: (() -> Void)?
    @State private var isExpanded: Bool

    @Environment(\.selfUITheme) private var theme

    public init(command: SelfUIChatCommand, initiallyExpanded: Bool = false, showFooter: Bool = false, onRerun: (() -> Void)? = nil) {
        self.command = command
        self.showFooter = showFooter
        self.onRerun = onRerun
        _isExpanded = State(initialValue: initiallyExpanded)
    }

    public var body: some View {
        SelfUIChatActivity(
            title: command.command.isEmpty ? "命令" : command.command,
            status: command.status,
            iconKind: .squareTerminal,
            isExpanded: $isExpanded
        ) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                SelfUIChatCommandOutput(
                    command.output ?? "",
                    isError: command.status == .failed,
                    commandText: command.command,
                    exitCode: command.exitCode
                )
                if showFooter, let onRerun {
                    Button(action: onRerun) {
                        HStack(spacing: 4) {
                            SelfUIIcon(kind: .rotateCw, label: "", color: theme.colors.ink, size: 13)
                            Text("重新运行")
                        }
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                    .selfUIPreviewAction("command:rerun") { onRerun() }
                }
            }
        }
    }
}

/// Native image activity.
public struct SelfUIChatImageActivity: View {
    public var images: [Image]
    public var sampleCovers: [String]
    public var caption: String?
    public var status: SelfUIActivityStatus
    @State private var isExpanded = true

    @Environment(\.selfUITheme) private var theme

    public init(image: Image, caption: String? = nil, status: SelfUIActivityStatus = .complete) {
        self.images = [image]
        self.sampleCovers = []
        self.caption = caption
        self.status = status
    }

    public init(images: [Image] = [], sampleCovers: [String] = [], caption: String? = nil, status: SelfUIActivityStatus = .complete) {
        self.images = images
        self.sampleCovers = sampleCovers
        self.caption = caption
        self.status = status
    }

    public var body: some View {
        SelfUIChatActivity(
            title: caption ?? "图像",
            status: status,
            iconKind: .image,
            isExpanded: $isExpanded
        ) {
            HStack(spacing: 8) {
                ForEach(Array(images.enumerated()), id: \.offset) { _, image in
                    image
                        .resizable()
                        .scaledToFill()
                        .frame(width: 92, height: 64)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                        .padding(3)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 10))
                        .overlay { RoundedRectangle(cornerRadius: 10).stroke(theme.colors.line, lineWidth: 1) }
                }
                ForEach(Array(sampleCovers.enumerated()), id: \.offset) { _, kind in
                    SelfUISampleCover(kind: kind)
                        .frame(width: 92, height: 64)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                        .padding(3)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 10))
                        .overlay { RoundedRectangle(cornerRadius: 10).stroke(theme.colors.line, lineWidth: 1) }
                }
            }
        }
    }
}
/// Native semantic select used by the composer.
public struct SelfUIChatComposerSelect: View {
    public var label: String?
    public var options: [SelfUIChatChoice]
    @Binding public var selection: String?
    public var icon: SelfUIIconKind?
    public var borderless: Bool
    public var showChevron: Bool
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(
        label: String? = nil,
        options: [SelfUIChatChoice],
        selection: Binding<String?>,
        icon: SelfUIIconKind? = nil,
        borderless: Bool = true,
        showChevron: Bool = true
    ) {
        self.label = label
        self.options = options
        _selection = selection
        self.icon = icon
        self.borderless = borderless
        self.showChevron = showChevron
    }

    public var body: some View {
        let placeholder = options.first?.label ?? "请选择"
        if confinesPreview {
            SelfUIConfinedSelect(
                label: label ?? "选项",
                options: options.map { .init($0.id, label: $0.label) },
                selection: $selection,
                placeholder: placeholder,
                compact: true,
                icon: icon,
                borderless: borderless,
                showChevron: showChevron
            )
        } else {
            Picker(label ?? "选项", selection: $selection) {
                ForEach(options) { option in
                    Text(option.label).tag(Optional(option.id))
                }
            }
            .pickerStyle(.menu)
            .frame(minHeight: borderless ? 30 : 36)
        }
    }
}

/// Native plan proposal with explicit approval.
public struct SelfUIChatPlanProposal: View {
    public var title: String
    public var summary: String?
    public var items: [SelfUIChatPlanItem]
    public var showReject: Bool
    public var onApprove: () -> Void
    public var onReject: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "建议计划",
        summary: String? = nil,
        items: [SelfUIChatPlanItem],
        showReject: Bool = false,
        onApprove: @escaping () -> Void,
        onReject: @escaping () -> Void = {}
    ) {
        self.title = title
        self.summary = summary
        self.items = items
        self.showReject = showReject
        self.onApprove = onApprove
        self.onReject = onReject
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            SelfUIChatPlanHeader(title: title, items: items)
            if let summary, !summary.isEmpty {
                Text(summary)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
            }
            Divider().overlay(theme.colors.line)
            SelfUIChatPlanRows(items: items)
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Button("实施此计划", action: onApprove)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                    .selfUIPreviewAction("plan:approve") { onApprove() }
                if showReject {
                    Button("拒绝", role: .destructive, action: onReject)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                        .selfUIPreviewAction("plan:reject") { onReject() }
                }
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

private struct SelfUIChatPlanHeader: View {
    let title: String
    let items: [SelfUIChatPlanItem]
    @Environment(\.selfUITheme) private var theme

    var body: some View {
        let doneCount = items.filter { $0.status == .complete }.count
        let total = max(1, items.count)
        HStack(spacing: SelfUITokens.Spacing.sm) {
            SelfUIIcon(kind: .listChecks, label: "", color: theme.colors.muted, size: 15)
            Text(title.isEmpty ? "执行计划" : title)
                .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                .foregroundStyle(theme.colors.ink)
            Spacer(minLength: SelfUITokens.Spacing.sm)
            Text("\(doneCount)/\(items.count)")
                .font(.system(size: SelfUITokens.Typography.small))
                .foregroundStyle(theme.colors.muted)
            ZStack(alignment: .leading) {
                Capsule().fill(theme.colors.line).frame(width: 56, height: 5)
                Capsule().fill(theme.colors.accent).frame(width: 56 * CGFloat(doneCount) / CGFloat(total), height: 5)
            }
            SelfUIIcon(kind: .chevronDown, label: "", color: theme.colors.muted, size: 14)
        }
    }
}

private struct SelfUIChatPlanRows: View {
    let items: [SelfUIChatPlanItem]
    @Environment(\.selfUITheme) private var theme

    var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            ForEach(items) { item in
                HStack(alignment: .center, spacing: SelfUITokens.Spacing.sm) {
                    if item.status == .complete {
                        SelfUIIcon(kind: .check, label: "", color: theme.colors.success, size: 14)
                    } else if item.status == .running {
                        Circle().fill(theme.colors.accent).frame(width: 10, height: 10).padding(.horizontal, 2)
                    } else {
                        Circle().stroke(theme.colors.lineStrong, lineWidth: 1.5).frame(width: 12, height: 12).padding(.horizontal, 1)
                    }
                    VStack(alignment: .leading, spacing: 1) {
                        Text(item.title)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: item.status == .running ? .medium : .regular))
                            .foregroundStyle(item.status == .complete ? theme.colors.muted : theme.colors.ink)
                        if let description = item.description {
                            Text(description)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                }
                .frame(minHeight: 28)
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
    @State private var isExpanded: Bool

    public init(
        title: String = "执行过程",
        meta: String? = nil,
        status: SelfUIActivityStatus = .complete,
        initiallyExpanded: Bool = true,
        content: [AnyView]
    ) {
        self.title = title
        self.meta = meta
        self.status = status
        self.content = content
        _isExpanded = State(initialValue: initiallyExpanded)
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
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            SelfUIChatPlanHeader(title: title, items: items)
            Divider().overlay(theme.colors.line)
            SelfUIChatPlanRows(items: items)
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native tool-call activity with structured details.
public struct SelfUIChatToolCall: View {
    public var title: String
    public var detail: String?
    public var status: SelfUIActivityStatus
    public var details: [SelfUIChatToolDetail]
    public var iconKind: SelfUIIconKind
    @State private var isExpanded: Bool

    public init(
        title: String,
        detail: String? = nil,
        status: SelfUIActivityStatus = .running,
        details: [SelfUIChatToolDetail] = [],
        initiallyExpanded: Bool = false,
        iconKind: SelfUIIconKind = .squareTerminal
    ) {
        self.title = title
        self.detail = detail
        self.status = status
        self.details = details
        self.iconKind = iconKind
        _isExpanded = State(initialValue: initiallyExpanded)
    }

    @ViewBuilder
    public var body: some View {
        if details.isEmpty {
            SelfUIChatActivity(title: title, detail: detail, status: status, iconKind: iconKind, isExpanded: $isExpanded)
        } else {
            SelfUIChatActivity(title: title, detail: detail, status: status, iconKind: iconKind, isExpanded: $isExpanded) {
                SelfUIChatToolDetails(items: details)
            }
        }
    }
}

/// Native tool exploration summary.
public struct SelfUIChatExploration: View {
    public var title: String
    public var summary: String?
    public var steps: [SelfUIChatToolDetail]
    @Environment(\.selfUITheme) private var theme

    public init(title: String = "探索", summary: String? = nil, steps: [SelfUIChatToolDetail]) {
        self.title = title
        self.summary = summary
        self.steps = steps
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let summary, !summary.isEmpty {
                Text(summary).font(.system(size: SelfUITokens.Typography.small)).foregroundStyle(theme.colors.muted)
            }
            ForEach(steps) { step in
                let isRead = step.title.contains("读") || step.title.localizedCaseInsensitiveContains("read")
                HStack(spacing: 8) {
                    SelfUIIcon(kind: isRead ? .fileText : .search, label: "", color: theme.colors.muted, size: 14)
                    Text(isRead ? "Read" : "Searched for")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                    Text(step.detail)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.ink)
                        .underline(isRead)
                }
            }
        }
    }
}

/// Native structured tool detail list.
public struct SelfUIChatToolDetails: View {
    public var items: [SelfUIChatToolDetail]
    public var metadata: [SelfUIChatToolDetail]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIChatToolDetail], metadata: [SelfUIChatToolDetail] = []) {
        self.items = items
        self.metadata = metadata
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if !items.isEmpty {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                        if index > 0 { Divider().overlay(theme.colors.line) }
                        VStack(alignment: .leading, spacing: 3) {
                            Text(item.title)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .semibold))
                                .foregroundStyle(theme.colors.muted)
                            Text(item.detail)
                                .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                                .foregroundStyle(theme.colors.ink)
                                .textSelection(.enabled)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 10)
                    }
                }
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
            }
            if !metadata.isEmpty {
                HStack(spacing: 12) {
                    ForEach(metadata) { item in
                        HStack(spacing: 6) {
                            Text(item.title)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.muted)
                            Text(item.detail)
                                .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                                .foregroundStyle(theme.colors.ink)
                        }
                    }
                }
                .padding(.top, 2)
            }
        }
    }
}

/// Native monospace command output.
public struct SelfUIChatCommandOutput: View {
    public var text: String
    public var isError: Bool
    public var commandText: String?
    public var exitCode: Int?

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String, isError: Bool = false, commandText: String? = nil, exitCode: Int? = nil) {
        self.text = text
        self.isError = isError
        self.commandText = commandText
        self.exitCode = exitCode
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            if let commandText, !commandText.isEmpty {
                Text("Shell")
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                    .foregroundStyle(theme.colors.muted)
                Text("$ \(commandText)")
                    .font(.system(size: SelfUITokens.Typography.small, weight: .semibold, design: .monospaced))
                    .foregroundStyle(theme.colors.ink)
                    .textSelection(.enabled)
            }
            if !text.isEmpty || exitCode != nil {
                HStack(alignment: .bottom, spacing: 12) {
                    if !text.isEmpty {
                        Text(text)
                            .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                            .foregroundStyle(isError ? theme.colors.danger : theme.colors.muted)
                            .textSelection(.enabled)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    } else {
                        Spacer(minLength: 0)
                    }
                    if let exitCode {
                        Text(exitCode == 0 ? "✓ 成功" : "退出码 \(exitCode)")
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(exitCode == 0 ? theme.colors.success : theme.colors.muted)
                            .fixedSize(horizontal: true, vertical: false)
                    }
                }
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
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
                SelfUIIcon(kind: .fileDiff, label: "", color: theme.colors.muted, size: 14)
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
                    ForEach(Array(lines.enumerated()), id: \.offset) { idx, rawLine in
                        let isAdd = rawLine.hasPrefix("+") && !rawLine.hasPrefix("+++")
                        let isDel = (rawLine.hasPrefix("-") || rawLine.hasPrefix("\u{2212}")) && !rawLine.hasPrefix("---")
                        HStack(spacing: 8) {
                            Text(verbatim: "\(idx + 1)")
                                .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                                .foregroundStyle(theme.colors.muted)
                                .frame(width: 22, alignment: .trailing)
                            Text(rawLine.isEmpty ? " " : rawLine)
                                .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                                .foregroundStyle(isAdd ? theme.colors.success : isDel ? theme.colors.danger : theme.colors.ink)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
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
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native summary of changed files.
public struct SelfUIChatChangeSummary: View {
    public var changes: [SelfUIChatFileChange]
    public var title: String?
    public var actionLabel: String?
    public var onAction: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(changes: [SelfUIChatFileChange], title: String? = nil, actionLabel: String? = "查看更改", onAction: (() -> Void)? = nil) {
        self.changes = changes
        self.title = title
        self.actionLabel = actionLabel
        self.onAction = onAction
    }

    public var body: some View {
        let resolvedTitle = title ?? "\(changes.count) 个文件已更改"
        let rows = VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            ForEach(Array(changes.enumerated()), id: \.element.id) { idx, change in
                let parts = change.path.split(separator: "/")
                let baseName = parts.last.map(String.init) ?? change.path
                let dirName = parts.dropLast().joined(separator: "/")
                if idx > 0 {
                    Divider().overlay(theme.colors.line)
                }
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    SelfUIIcon(kind: .fileText, label: "", color: theme.colors.muted, size: 14)
                    ViewThatFits(in: .horizontal) {
                        HStack(spacing: 6) {
                            Text(baseName)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.ink)
                                .fixedSize(horizontal: true, vertical: false)
                            if !dirName.isEmpty {
                                Text(dirName)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                                    .fixedSize(horizontal: true, vertical: false)
                            }
                        }
                        VStack(alignment: .leading, spacing: 1) {
                            Text(baseName)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.ink)
                                .lineLimit(1)
                                .truncationMode(.middle)
                            if !dirName.isEmpty {
                                Text(dirName)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                                    .lineLimit(1)
                                    .truncationMode(.head)
                            }
                        }
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    HStack(spacing: 6) {
                        Text("+\(change.additions)")
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.success)
                        Text("-\(change.deletions)")
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.danger)
                    }
                    .fixedSize()
                }
                .frame(minHeight: 28)
            }
        }
        return VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            HStack {
                Text(resolvedTitle)
                    .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                    .foregroundStyle(theme.colors.ink)
                Spacer()
                if let actionLabel, !actionLabel.isEmpty {
                    SelfUIButton(actionLabel, variant: .ghost, size: .small, action: { onAction?() })
                }
            }
            Divider().overlay(theme.colors.line)
            if changes.isEmpty {
                Text("没有文件变更")
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
            } else if changes.count > 6 {
                ScrollView {
                    rows
                }
                .frame(maxHeight: 256)
            } else {
                rows
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native file review with file switcher, diff/file tabs, and optional accept/revert actions.
public struct SelfUIChatFileReview: View {
    public var changes: [SelfUIChatFileChange]
    public var onAccept: (() -> Void)?
    public var onRevert: (() -> Void)?
    @State private var selectedIndex: Int = 0
    @State private var showFileContent: Bool = false
    @Environment(\.selfUITheme) private var theme

    public init(changes: [SelfUIChatFileChange], onAccept: (() -> Void)? = nil, onRevert: (() -> Void)? = nil) {
        self.changes = changes
        self.onAccept = onAccept
        self.onRevert = onRevert
    }

    public var body: some View {
        SelfUICard(title: "审查变更") {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                if !changes.isEmpty {
                    let safeIndex = min(max(0, selectedIndex), changes.count - 1)
                    HStack(spacing: SelfUITokens.Spacing.xs) {
                        if changes.count > 1 {
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: SelfUITokens.Spacing.xs) {
                                    ForEach(changes.indices, id: \.self) { index in
                                        let shortName = changes[index].path.split(separator: "/").last.map(String.init) ?? changes[index].path
                                        Button(shortName) { selectedIndex = index }
                                            .buttonStyle(SelfUISurfaceButtonStyle(variant: index == safeIndex ? .secondary : .ghost, compact: true, theme: theme))
                                    }
                                }
                            }
                        }
                        Spacer(minLength: 0)
                        HStack(spacing: 2) {
                            Button("差异") { showFileContent = false }
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: !showFileContent ? .secondary : .ghost, compact: true, theme: theme))
                            Button("文件") { showFileContent = true }
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: showFileContent ? .secondary : .ghost, compact: true, theme: theme))
                        }
                    }
                    let current = changes[safeIndex]
                    if showFileContent {
                        let sourceLines = (current.patch ?? "")
                            .components(separatedBy: "\n")
                            .filter { line in
                                !line.hasPrefix("@@") && !line.hasPrefix("---") && !line.hasPrefix("+++") && !line.hasPrefix("-") && !line.hasPrefix("\u{2212}")
                            }
                            .map { line in
                                (line.hasPrefix("+") || line.hasPrefix(" ")) ? String(line.dropFirst()) : line
                            }
                            .joined(separator: "\n")
                        SelfUIChatCommandOutput(sourceLines)
                    } else {
                        SelfUIChatFileDiff(change: current)
                    }
                } else {
                    Text("没有待审查的文件变更")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
                if onAccept != nil || onRevert != nil {
                    HStack(spacing: SelfUITokens.Spacing.sm) {
                        if let onAccept {
                            Button("保留变更", action: onAccept)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                                .selfUIPreviewControl("review-files-accept")
                        }
                        if let onRevert {
                            Button("撤销变更", role: .destructive, action: onRevert)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, compact: true, theme: theme))
                                .selfUIPreviewControl("review-files-revert")
                        }
                    }
                }
            }
        }
    }
}

/// Native approval gate.
public struct SelfUIChatApproval: View {
    public var request: SelfUIChatApprovalRequest
    public var onApprove: () -> Void
    public var onApproveSession: (() -> Void)?
    public var onReject: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(
        request: SelfUIChatApprovalRequest,
        onApprove: @escaping () -> Void,
        onApproveSession: (() -> Void)? = nil,
        onReject: @escaping () -> Void
    ) {
        self.request = request
        self.onApprove = onApprove
        self.onApproveSession = onApproveSession
        self.onReject = onReject
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            HStack(spacing: 8) {
                SelfUIIcon(kind: .shieldCheck, label: "", color: theme.colors.ink, size: 16)
                Text(request.title)
                    .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                    .foregroundStyle(theme.colors.ink)
            }
            Text(request.description)
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(theme.colors.muted)
            if let command = request.command, !command.isEmpty {
                Text(command)
                    .font(.system(size: SelfUITokens.Typography.small, design: .monospaced))
                    .foregroundStyle(theme.colors.ink)
                    .padding(SelfUITokens.Spacing.sm)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .overlay {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
            }
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Button(action: onApprove) {
                    Text("允许一次").frame(maxWidth: .infinity)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                .selfUIPreviewControl("chat-approve")

                Button(action: onApproveSession ?? onApprove) {
                    Text("本次会话允许").frame(maxWidth: .infinity)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                .selfUIPreviewControl("chat-approve-session")

                Button(role: .destructive, action: onReject) {
                    Text("拒绝").frame(maxWidth: .infinity)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                .selfUIPreviewControl("chat-deny")
            }
        }
        .padding(SelfUITokens.Spacing.md)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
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
        let hasVisualOnly = !files.isEmpty && files.allSatisfy { $0.image != nil || $0.sampleCover != nil }
        if hasVisualOnly {
            let strip = HStack(spacing: 8) {
                ForEach(files) { file in
                    ZStack(alignment: .topTrailing) {
                        Group {
                            if let cover = file.sampleCover {
                                SelfUISampleCover(kind: cover)
                            } else if let image = file.image {
                                image.resizable().scaledToFill()
                            }
                        }
                        .frame(width: 72, height: 72)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .overlay {
                            RoundedRectangle(cornerRadius: 12)
                                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                        }
                        .onTapGesture { onOpen?(file) }
                        if isRemovable, let onRemove {
                            Button {
                                onRemove(file)
                            } label: {
                                SelfUIIcon(kind: .x, label: "", color: .white, size: 10, weight: .semibold)
                                    .frame(width: 20, height: 20)
                                    .background(Color(red: 0x17 / 255.0, green: 0x17 / 255.0, blue: 0x17 / 255.0), in: Circle())
                                    .overlay { Circle().stroke(Color.white.opacity(0.4), lineWidth: 1) }
                                    .shadow(color: .black.opacity(0.35), radius: 2.5, x: 0, y: 1)
                            }
                            .buttonStyle(.plain)
                            .offset(x: 4, y: -4)
                            .accessibilityLabel("移除 \(file.name)")
                            .selfUIPreviewAction("attachment:remove:\(file.id)") { onRemove(file) }
                        }
                    }
                    .padding(.top, isRemovable ? 4 : 0)
                    .padding(.trailing, isRemovable ? 4 : 0)
                }
            }
            ViewThatFits(in: .horizontal) {
                strip
                ScrollView(.horizontal, showsIndicators: false) {
                    strip
                }
            }
        } else {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                ForEach(files) { file in
                    HStack(spacing: SelfUITokens.Spacing.sm) {
                        if let cover = file.sampleCover {
                            SelfUISampleCover(kind: cover).frame(width: 36, height: 36).clipShape(RoundedRectangle(cornerRadius: 6))
                        } else if let image = file.image {
                            image.resizable().scaledToFill().frame(width: 36, height: 36).clipShape(RoundedRectangle(cornerRadius: 6))
                        } else {
                            SelfUIIcon(kind: .fileText, label: "", color: theme.colors.muted, size: 15)
                        }
                        VStack(alignment: .leading, spacing: 1) {
                            Text(file.name)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.ink)
                                .lineLimit(1)
                            if let detail = file.detail, !detail.isEmpty {
                                Text(detail)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                            } else if file.sizeBytes > 0 {
                                Text("\(max(1, file.sizeBytes / 1024)) KB")
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                            }
                        }
                        Spacer(minLength: SelfUITokens.Spacing.sm)
                        if let onOpen {
                            Button("打开") { onOpen(file) }
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                                .selfUIPreviewAction("attachment:open:\(file.id)") { onOpen(file) }
                        }
                        if isRemovable, let onRemove {
                            Button {
                                onRemove(file)
                            } label: {
                                SelfUIIcon(kind: .x, label: "", color: theme.colors.muted, size: 13)
                            }
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                            .accessibilityLabel("移除 \(file.name)")
                            .selfUIPreviewAction("attachment:remove:\(file.id)") { onRemove(file) }
                        }
                    }
                    .frame(minHeight: SelfUITokens.Size.touchTarget)
                }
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
            Text(file.mimeType ?? "文件")
                .font(.system(size: SelfUITokens.Typography.small))
                .foregroundStyle(theme.colors.muted)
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

    public init(levels: [Float] = [], height: CGFloat = 24, barWidth: CGFloat = 3) {
        self.levels = levels
        self.height = height
        self.barWidth = barWidth
    }

    public var body: some View {
        HStack(alignment: .center, spacing: 3) {
            let displayed = levels.isEmpty ? [Float(0.35), 0.65, 0.45, 0.85, 0.55, 0.9, 0.4, 0.7, 0.5, 0.3] : Array(levels.suffix(32))
            ForEach(Array(displayed.enumerated()), id: \.offset) { _, level in
                Capsule()
                    .fill(theme.colors.ink)
                    .frame(width: barWidth, height: max(4, height * CGFloat(min(max(level, 0), 1))))
            }
        }
        .frame(height: height)
        .accessibilityLabel("语音波形")
    }
}

/// Primary native voice recording action.
public struct SelfUIChatVoiceButton: View {
    public var state: SelfUIChatVoiceState
    public var isStarting: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(state: SelfUIChatVoiceState = SelfUIChatVoiceState(), isStarting: Bool = false, onToggle: @escaping () -> Void) {
        self.state = state
        self.isStarting = isStarting
        self.onToggle = onToggle
    }

    private var label: String {
        if !state.isAvailable { return "语音不可用" }
        if isStarting { return "取消" }
        if state.isRecording { return "结束" }
        return "语音"
    }

    public var body: some View {
        Button(action: onToggle) {
            HStack(spacing: 6) {
                if state.isRecording {
                    SelfUIIcon(kind: .square, label: "", color: theme.colors.onAccent, size: 12)
                } else if isStarting {
                    SelfUIIcon(kind: .x, label: "", color: theme.colors.ink, size: 14)
                } else {
                    SelfUIChatVoiceStartIcon(size: 14, color: theme.colors.ink)
                }
                Text(label)
            }
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: state.isRecording ? .primary : .ghost, compact: true, theme: theme))
        .disabled(!state.isAvailable)
        .selfUIPreviewAction("voice:toggle", enabled: state.isAvailable) { onToggle() }
    }
}

/// Native voice session controls and elapsed time.
public struct SelfUIChatVoiceControls: View {
    public var state: SelfUIChatVoiceState
    public var speakersMuted: Bool
    public var onPause: (() -> Void)?
    public var onStop: (() -> Void)?
    public var onCancel: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        state: SelfUIChatVoiceState,
        speakersMuted: Bool = false,
        onPause: (() -> Void)? = nil,
        onStop: (() -> Void)? = nil,
        onCancel: (() -> Void)? = nil
    ) {
        self.state = state
        self.speakersMuted = speakersMuted
        self.onPause = onPause
        self.onStop = onStop
        self.onCancel = onCancel
    }

    private var durationLabel: String {
        let totalSeconds = max(0, state.durationMs / 1000)
        return String(format: "%d:%02d", totalSeconds / 60, totalSeconds % 60)
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            if state.isRecording {
                if let onPause {
                    Button(action: onPause) {
                        if state.isPaused {
                            Image(systemName: "mic.slash")
                                .font(.system(size: 14, weight: .medium))
                                .foregroundStyle(theme.colors.ink)
                                .accessibilityLabel("取消静音")
                        } else {
                            SelfUIIcon(kind: .mic, label: "静音", color: theme.colors.ink, size: 14)
                        }
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                    .selfUIPreviewAction("voice:pause", enabled: state.isRecording) { onPause() }
                }
                Button(action: { onCancel?() }) {
                    SelfUIIcon(kind: speakersMuted ? .volumeX : .volume2, label: speakersMuted ? "打开扬声器" : "扬声器", color: theme.colors.ink, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                Text(durationLabel)
                    .font(.system(size: SelfUITokens.Typography.ui, weight: .medium).monospacedDigit())
                    .foregroundStyle(theme.colors.muted)
                if let onStop {
                    Button(action: onStop) {
                        HStack(spacing: 6) {
                            Text("结束")
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.onAccent)
                            HStack(spacing: 2) {
                                ForEach(Array(state.levels.prefix(5).enumerated()), id: \.offset) { _, lvl in
                                    Capsule()
                                        .fill(theme.colors.onAccent)
                                        .frame(width: 2, height: max(4, 14 * CGFloat(min(max(lvl, 0), 1))))
                                }
                            }
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 5)
                        .background(theme.colors.accent, in: Capsule())
                    }
                    .buttonStyle(.plain)
                    .selfUIPreviewAction("voice:stop", enabled: state.isRecording) { onStop() }
                }
            } else {
                Button("开始通话", action: { onPause?() })
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
            }
        }
        .frame(maxWidth: .infinity, alignment: .center)
    }
}

/// Complete native voice session surface.
public struct SelfUIChatVoiceSession: View {
    public var state: SelfUIChatVoiceState
    public var onToggle: () -> Void
    public var onPause: (() -> Void)?
    public var onStop: (() -> Void)?
    public var onCancel: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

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
        VStack(spacing: SelfUITokens.Spacing.md) {
            HStack {
                HStack(spacing: 10) {
                    ZStack {
                        Circle()
                            .fill(theme.colors.surfaceSoft)
                            .frame(width: 34, height: 34)
                            .overlay { Circle().stroke(theme.colors.line, lineWidth: 1) }
                        SelfUIIcon(kind: .audioLines, label: "", color: theme.colors.ink, size: 16)
                    }
                    VStack(alignment: .leading, spacing: 0) {
                        Text("VOICE")
                            .font(.system(size: 10, weight: .medium))
                            .foregroundStyle(theme.colors.muted)
                        Text("独立语音预览")
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                            .foregroundStyle(theme.colors.ink)
                    }
                }
                Spacer()
                Button(action: { onCancel?() }) {
                    SelfUIIcon(kind: .x, label: "关闭", color: theme.colors.muted, size: 14)
                }
                .buttonStyle(.plain)
            }
            Divider().overlay(theme.colors.line)
            ZStack {
                Circle().fill(theme.colors.ink.opacity(0.05)).frame(width: 100, height: 100)
                Circle()
                    .fill(theme.colors.surface)
                    .frame(width: 68, height: 68)
                    .overlay { Circle().stroke(theme.colors.line, lineWidth: 1) }
                SelfUIChatVoiceWaveform(levels: state.levels, height: 22, barWidth: 3)
            }
            .padding(.vertical, 8)
            Text("开始说话吧")
                .font(.system(size: 20, weight: .semibold))
                .foregroundStyle(theme.colors.ink)
            Text(state.isRecording ? "语音对话进行中；实时音频仅在当前会话使用。" : "你的语音会实时转写到这里；需要时也可以改用文字。")
                .font(.system(size: SelfUITokens.Typography.small))
                .foregroundStyle(theme.colors.muted)
                .multilineTextAlignment(.center)
            if state.isRecording {
                SelfUIChatVoiceControls(state: state, onPause: onPause, onStop: onStop, onCancel: onCancel)
            }
            HStack(alignment: .bottom, spacing: 8) {
                Text("在语音聊天中发送文字…")
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
                    .frame(maxWidth: .infinity, minHeight: 72, alignment: .topLeading)
                ZStack {
                    Circle()
                        .fill(theme.colors.surfaceSoft)
                        .frame(width: 32, height: 32)
                        .overlay {
                            Circle().stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                        }
                    SelfUIIcon(kind: .arrowUp, label: "发送", color: theme.colors.muted.opacity(0.65), size: 14)
                }
            }
            .padding(.leading, 14)
            .padding(.trailing, 8)
            .padding(.vertical, 10)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 18))
            .overlay { RoundedRectangle(cornerRadius: 18).stroke(theme.colors.line, lineWidth: 1) }
            HStack(spacing: 6) {
                SelfUIIcon(kind: .check, label: "", color: theme.colors.muted, size: 12)
                Text("语音内容仅作为当前会话的输入；传输与保存由宿主管理。")
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
            }
        }
        .padding(SelfUITokens.Spacing.lg)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native dictation action for the chat composer.
public struct SelfUIChatComposerDictationButton: View {
    public var isRecording: Bool
    public var isAvailable: Bool
    public var showLabel: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(isRecording: Bool = false, isAvailable: Bool = true, showLabel: Bool = false, onToggle: @escaping () -> Void) {
        self.isRecording = isRecording
        self.isAvailable = isAvailable
        self.showLabel = showLabel
        self.onToggle = onToggle
    }

    public var body: some View {
        Button {
            onToggle()
        } label: {
            HStack(spacing: 6) {
                SelfUIIcon(kind: isRecording ? .audioLines : .mic, label: "", color: isRecording ? theme.colors.onAccent : theme.colors.ink, size: 14)
                if showLabel {
                    Text(isRecording ? "停止听写" : "听写")
                }
            }
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: isRecording ? .primary : .ghost, compact: true, theme: theme))
        .disabled(!isAvailable)
        .accessibilityLabel(isRecording ? "停止听写" : "听写")
        .selfUIPreviewAction("dictation:toggle", enabled: isAvailable) { onToggle() }
    }
}

/// Native attachment source menu for the composer.
public struct SelfUIChatComposerAttachmentsMenu: View {
    public var onFiles: (() -> Void)?
    public var onPhotos: (() -> Void)?
    public var onCamera: (() -> Void)?
    @State private var isOpen = false
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(onFiles: (() -> Void)? = nil, onPhotos: (() -> Void)? = nil, onCamera: (() -> Void)? = nil) {
        self.onFiles = onFiles
        self.onPhotos = onPhotos
        self.onCamera = onCamera
    }

    private var menuItems: [SelfUIActionItem] {
        [
            onFiles.map { .init(label: "文件", action: $0) },
            onPhotos.map { .init(label: "照片", action: $0) },
            onCamera.map { .init(label: "相机", action: $0) },
        ].compactMap { $0 }
    }

    public var body: some View {
        if confinesPreview {
            Button { isOpen.toggle() } label: {
                SelfUIIcon(kind: .plus, label: "", color: theme.colors.ink, size: 16)
                    .frame(width: 32, height: 32)
                    .background(isOpen ? theme.colors.surfaceSoft : Color.clear, in: Circle())
                    .overlay { Circle().stroke(theme.colors.line, lineWidth: isOpen ? 1 : 0) }
            }
            .buttonStyle(.plain)
            .accessibilityLabel("添加上下文和附件")
            .overlay(alignment: .topLeading) {
                if isOpen {
                    VStack(alignment: .leading, spacing: 2) {
                        ForEach(menuItems) { item in
                            Button {
                                item.action?()
                                isOpen = false
                            } label: {
                                Text(item.label)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.ink)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(4)
                    .frame(minWidth: 112)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .overlay { RoundedRectangle(cornerRadius: SelfUITokens.Radius.control).stroke(theme.colors.line, lineWidth: 1) }
                    .offset(y: 36)
                }
            }
        } else {
            Menu {
                if let onFiles { Button("文件", action: onFiles) }
                if let onPhotos { Button("照片", action: onPhotos) }
                if let onCamera { Button("相机", action: onCamera) }
            } label: {
                SelfUIIcon(kind: .plus, label: "", color: theme.colors.ink, size: 16)
                    .frame(width: 32, height: 32)
            }
            .accessibilityLabel("添加上下文和附件")
        }
    }
}

/// Native composer overflow menu.
public struct SelfUIChatComposerMenu: View {
    public var label: String
    public var summary: String?
    public var icon: SelfUIIconKind?
    public var items: [SelfUIActionItem]?
    public var onClear: (() -> Void)?
    public var onSettings: (() -> Void)?
    public var onShortcuts: (() -> Void)?
    @State private var isOpen = false
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(
        label: String = "更多",
        summary: String? = nil,
        icon: SelfUIIconKind? = nil,
        items: [SelfUIActionItem]? = nil,
        onClear: (() -> Void)? = nil,
        onSettings: (() -> Void)? = nil,
        onShortcuts: (() -> Void)? = nil
    ) {
        self.label = label
        self.summary = summary
        self.icon = icon
        self.items = items
        self.onClear = onClear
        self.onSettings = onSettings
        self.onShortcuts = onShortcuts
    }

    private var resolvedItems: [SelfUIActionItem] {
        if let items { return items }
        return [
            onClear.map { .init(label: "清空", action: $0) },
            onSettings.map { .init(label: "设置", action: $0) },
            onShortcuts.map { .init(label: "快捷键", action: $0) },
        ].compactMap { $0 }
    }

    public var body: some View {
        if let summary {
            if confinesPreview {
                Button { isOpen.toggle() } label: {
                    HStack(spacing: 6) {
                        if let icon {
                            SelfUIIcon(kind: icon, label: "", color: theme.colors.muted, size: 14)
                        }
                        Text(summary)
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                        SelfUIIcon(kind: .chevronDown, label: "", color: theme.colors.muted, size: 11)
                    }
                    .padding(.horizontal, 10)
                    .frame(minHeight: 32)
                    .background(isOpen ? theme.colors.surfaceSoft : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(label)
                .overlay(alignment: .topLeading) {
                    if isOpen {
                        VStack(alignment: .leading, spacing: 2) {
                            ForEach(resolvedItems) { item in
                                Button {
                                    item.action?()
                                    isOpen = false
                                } label: {
                                    Text(item.label)
                                        .font(.system(size: SelfUITokens.Typography.small))
                                        .foregroundStyle(theme.colors.ink)
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(4)
                        .frame(minWidth: 132)
                        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                        .overlay { RoundedRectangle(cornerRadius: SelfUITokens.Radius.control).stroke(theme.colors.line, lineWidth: 1) }
                        .offset(y: 36)
                    }
                }
            } else {
                Menu {
                    ForEach(resolvedItems) { item in
                        Button(item.label) { item.action?() }
                    }
                } label: {
                    HStack(spacing: 6) {
                        if let icon {
                            SelfUIIcon(kind: icon, label: "", color: theme.colors.muted, size: 14)
                        }
                        Text(summary)
                        SelfUIIcon(kind: .chevronDown, label: "", color: theme.colors.muted, size: 11)
                    }
                }
                .accessibilityLabel(label)
            }
        } else if confinesPreview {
            SelfUIActionMenu(label: label, items: resolvedItems)
        } else {
            Menu {
                ForEach(resolvedItems) { item in
                    Button(item.label) { item.action?() }
                }
            } label: {
                Image(systemName: "ellipsis.circle")
            }
            .frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
            .accessibilityLabel(label)
        }
    }
}

/// Native model selector.
public struct SelfUIChatComposerModelPicker: View {
    public var options: [SelfUIChatChoice]
    @Binding public var selection: String?
    public var effortLabel: String?
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(options: [SelfUIChatChoice], selection: Binding<String?>, effortLabel: String? = nil) {
        self.options = options
        _selection = selection
        self.effortLabel = effortLabel
    }

    public var body: some View {
        let placeholder = options.first?.label ?? "请选择"
        if confinesPreview {
            SelfUIConfinedSelect(
                label: "模型",
                options: options.map { .init($0.id, label: $0.label) },
                selection: $selection,
                placeholder: placeholder,
                compact: true,
                borderless: true,
                secondaryLabel: effortLabel
            )
        } else {
            SelfUIChatComposerSelect(label: "模型", options: options, selection: $selection, borderless: true)
        }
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
        SelfUIChatComposerSelect(label: "速度", options: options, selection: $selection, icon: .zap)
            .frame(minWidth: 100, alignment: .leading)
    }
}

/// Native send, stop and retry controls for a run.
public struct SelfUIChatComposerRunActions: View {
    public var isRunning: Bool
    public var canRetry: Bool
    public var canSubmit: Bool
    public var onSend: () -> Void
    public var onStop: () -> Void
    public var onRetry: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        isRunning: Bool,
        canRetry: Bool = false,
        canSubmit: Bool = true,
        onSend: @escaping () -> Void,
        onStop: @escaping () -> Void,
        onRetry: (() -> Void)? = nil
    ) {
        self.isRunning = isRunning
        self.canRetry = canRetry
        self.canSubmit = canSubmit
        self.onSend = onSend
        self.onStop = onStop
        self.onRetry = onRetry
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            if isRunning {
                Button(action: onStop) {
                    SelfUIIcon(kind: .square, label: "", color: theme.colors.onAccent, size: 12)
                        .frame(width: 32, height: 32)
                        .background(theme.colors.accent, in: Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("停止")
                .selfUIPreviewAction("run:stop") { onStop() }
            } else {
                Button {
                    if canSubmit { onSend() }
                } label: {
                    SelfUIIcon(kind: .arrowUp, label: "", color: theme.colors.onAccent, size: 15)
                        .frame(width: 32, height: 32)
                        .background(theme.colors.accent, in: Circle())
                }
                .buttonStyle(.plain)
                .allowsHitTesting(canSubmit)
                .accessibilityLabel("发送")
                .selfUIPreviewAction("run:send", enabled: canSubmit) { onSend() }
            }
            if canRetry, let onRetry {
                Button("重试", action: onRetry)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("run:retry") { onRetry() }
            }
        }
        .frame(minHeight: 32)
    }
}
/// Native chat composer. Transport, persistence and permissions remain host-owned.
public struct SelfUIChatComposer: View {
    @Binding public var text: String
    public var placeholder: String
    public var isBusy: Bool
    public var isEnabled: Bool
    public var singleRowPill: Bool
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
        singleRowPill: Bool = false,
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
        self.singleRowPill = singleRowPill
        self.attachments = attachments
        self.leading = leading
        self.actions = actions
        self.primaryAction = primaryAction
        self.onSend = onSend
        self.onStop = onStop
    }

    @ViewBuilder
    private var defaultSendButton: some View {
        let canAct = isEnabled && (isBusy || !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
        Button {
            guard canAct else { return }
            if isBusy { onStop() } else { onSend() }
        } label: {
            SelfUIIcon(
                kind: isBusy ? .square : .arrowUp,
                label: "",
                color: theme.colors.onAccent,
                size: 15
            )
            .frame(width: singleRowPill ? 30 : 34, height: singleRowPill ? 30 : 34)
            .background(
                theme.colors.accent,
                in: Circle()
            )
        }
        .buttonStyle(.plain)
        .allowsHitTesting(canAct)
        .accessibilityLabel(isBusy ? "停止" : "发送")
    }

    public var body: some View {
        Group {
            if singleRowPill {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    if let leading { leading }
                    TextField(placeholder, text: $text)
                        .textFieldStyle(.plain)
                        .disabled(!isEnabled || isBusy)
                        .frame(minHeight: 32)
                    if let actions { actions }
                    if let primaryAction { primaryAction } else { defaultSendButton }
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(theme.colors.composerSurface, in: RoundedRectangle(cornerRadius: 24))
                .overlay {
                    RoundedRectangle(cornerRadius: 24)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
                .selfUIShadow(.card, theme: theme)
            } else {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                    if let attachments { attachments }
                    TextField(placeholder, text: $text, axis: .vertical)
                        .textFieldStyle(.plain)
                        .font(.system(size: SelfUITokens.Typography.body))
                        .foregroundStyle(theme.colors.ink)
                        .lineLimit(1...6)
                        .frame(minHeight: 36, alignment: .topLeading)
                        .disabled(!isEnabled || isBusy)
                        .onSubmit { onSend() }
                        .selfUIPreviewEditor("chat-composer-text", text: isEnabled && !isBusy ? $text : nil,
                                             submit: { onSend() })
                    HStack(spacing: SelfUITokens.Spacing.sm) {
                        if let leading { leading }
                        Spacer(minLength: SelfUITokens.Spacing.sm)
                        if let actions { actions }
                        if let primaryAction { primaryAction } else { defaultSendButton }
                    }
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
                .background(theme.colors.composerSurface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.composer))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.composer)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
                .selfUIShadow(.card, theme: theme)
            }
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
        VStack(alignment: .leading, spacing: 0) {
            if messages.isEmpty {
                Text("没有排队消息")
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
                    .padding(12)
            } else {
                HStack {
                    Text("队列因回复中断而暂停")
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.muted)
                    Spacer()
                    Text("继续发送")
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.ink)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                Divider().overlay(theme.colors.line)
            }
            ForEach(Array(messages.enumerated()), id: \.element.id) { idx, message in
                if idx > 0 { Divider().overlay(theme.colors.line) }
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    SelfUIIcon(kind: .listEnd, label: "", color: theme.colors.muted, size: 14)
                    Text(message.content)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.ink)
                        .lineLimit(2)
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    if let onRemove {
                        Button { onRemove(message) } label: {
                            SelfUIIcon(kind: .ellipsis, label: "移除", color: theme.colors.muted, size: 14)
                        }
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                        .selfUIPreviewControl("chat-remove:\(message.id)")
                    }
                }
                .padding(.horizontal, 12)
                .frame(minHeight: 40)
            }
        }
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay { RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel).stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width) }
    }
}

/// Native inline message editor.
public struct SelfUIChatInlineMessageEdit: View {
    @Binding public var text: String
    public var initialValue: String?
    public var onSave: (String) -> Void
    public var onCancel: () -> Void

    @Environment(\.selfUITheme) private var theme

    public init(text: Binding<String>, initialValue: String? = nil, onSave: @escaping (String) -> Void, onCancel: @escaping () -> Void) {
        _text = text
        self.initialValue = initialValue
        self.onSave = onSave
        self.onCancel = onCancel
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            TextField("编辑消息", text: $text, axis: .vertical)
                .textFieldStyle(.plain)
                .font(.system(size: SelfUITokens.Typography.body))
                .foregroundStyle(theme.colors.ink)
                .lineLimit(2...8)
                .frame(maxWidth: .infinity, minHeight: 56, alignment: .topLeading)
                .selfUIPreviewEditor("edit:message", text: $text, allowsLineBreak: true)
            HStack(spacing: SelfUITokens.Spacing.sm) {
                Spacer()
                Button("取消", action: onCancel)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewAction("edit:cancel") { onCancel() }
                Button("发送") { onSave(text) }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                    .disabled(!canSave)
                    .selfUIPreviewAction("edit:save", enabled: canSave) { if canSave { onSave(text) } }
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .background(theme.colors.ink.opacity(0.05), in: RoundedRectangle(cornerRadius: 24))
    }

    private var canSave: Bool {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return false }
        if let initialValue {
            return trimmed != initialValue.trimmingCharacters(in: .whitespacesAndNewlines)
        }
        return true
    }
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
            VStack(alignment: .center, spacing: SelfUITokens.Spacing.md) {
                Text(title)
                    .font(.system(size: 28, weight: .bold))
                    .foregroundStyle(theme.colors.ink)
                    .multilineTextAlignment(.center)
                if let description {
                    Text(description)
                        .foregroundStyle(theme.colors.muted)
                        .multilineTextAlignment(.center)
                }
                if !prompts.isEmpty { SelfUIChatFollowUps(items: prompts) }
                composer
            }
            .frame(maxWidth: 760, alignment: .center)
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
    public var isLiked: Bool
    public var onLike: ((SelfUIChatMessageData) -> Void)?
    public var onCopy: ((SelfUIChatMessageData) -> Void)?
    public var onEdit: ((SelfUIChatMessageData) -> Void)?
    public var onDelete: ((SelfUIChatMessageData) -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(
        message: SelfUIChatMessageData,
        isLiked: Bool = false,
        onLike: ((SelfUIChatMessageData) -> Void)? = nil,
        onCopy: ((SelfUIChatMessageData) -> Void)? = nil,
        onEdit: ((SelfUIChatMessageData) -> Void)? = nil,
        onDelete: ((SelfUIChatMessageData) -> Void)? = nil
    ) {
        self.message = message
        self.isLiked = isLiked
        self.onLike = onLike
        self.onCopy = onCopy
        self.onEdit = onEdit
        self.onDelete = onDelete
    }

    public var body: some View {
        HStack(spacing: 2) {
            if let onLike {
                Button { onLike(message) } label: {
                    SelfUIIcon(kind: .thumbsUp, label: "", color: isLiked ? theme.colors.ink : theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: isLiked ? .secondary : .ghost, compact: true, theme: theme))
                .accessibilityLabel(isLiked ? "已赞" : "赞")
                .selfUIPreviewAction("message:like:\(message.id)") { onLike(message) }
            }
            if let onCopy {
                Button { onCopy(message) } label: {
                    SelfUIIcon(kind: .copy, label: "", color: theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                .accessibilityLabel("复制")
                .selfUIPreviewAction("message:copy:\(message.id)") { onCopy(message) }
            }
            if let onEdit {
                Button { onEdit(message) } label: {
                    SelfUIIcon(kind: .pencil, label: "", color: theme.colors.muted, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                .accessibilityLabel("编辑")
                .selfUIPreviewAction("message:edit:\(message.id)") { onEdit(message) }
            }
            if let onDelete {
                Button(role: .destructive) { onDelete(message) } label: {
                    SelfUIIcon(kind: .trash, label: "", color: theme.colors.danger, size: 14)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .danger, compact: true, theme: theme))
                .accessibilityLabel("删除")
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
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if !title.isEmpty {
                Text(title)
                    .font(.system(size: SelfUITokens.Typography.large, weight: selfUIFontWeight(SelfUITokens.Weight.strong)))
                    .foregroundStyle(theme.colors.ink)
            }
            if let meta, !meta.isEmpty {
                Text(meta)
                    .font(.system(size: SelfUITokens.Typography.ui))
                    .foregroundStyle(theme.colors.muted)
            }
            preview
                .frame(maxWidth: .infinity, alignment: .topLeading)
            if onOpen != nil || onDownload != nil {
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
            Spacer(minLength: 0)
        }
        .padding(SelfUITokens.Spacing.md)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native host-rendered sandbox surface.
public struct SelfUISandboxPreview<Preview: View>: View {
    public var title: String
    public var status: String
    public var minimal: Bool
    public var onReload: (() -> Void)?
    public var preview: Preview
    @Environment(\.selfUITheme) private var theme

    public init(
        title: String = "沙箱预览",
        status: String = "已就绪",
        minimal: Bool = true,
        onReload: (() -> Void)? = nil,
        @ViewBuilder preview: () -> Preview
    ) {
        self.title = title
        self.status = status
        self.minimal = minimal
        self.onReload = onReload
        self.preview = preview()
    }

    public var body: some View {
        Group {
            if minimal && onReload == nil {
                preview
                    .padding(SelfUITokens.Spacing.md)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
                    .overlay {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
            } else {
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
    }
}
/// Native session navigation list.
public struct SelfUIChatSessionNavigation: View {
    public var sessions: [SelfUIChatSession]
    public var createLabel: String
    public var onCreate: (() -> Void)?
    public var onSelect: (SelfUIChatSession) -> Void

    @Environment(\.selfUITheme) private var theme

    public init(
        sessions: [SelfUIChatSession],
        createLabel: String = "新建会话",
        onCreate: (() -> Void)? = nil,
        onSelect: @escaping (SelfUIChatSession) -> Void
    ) {
        self.sessions = sessions
        self.createLabel = createLabel
        self.onCreate = onCreate
        self.onSelect = onSelect
    }

    public var body: some View {
        VStack(spacing: 2) {
            if let onCreate {
                Button(action: onCreate) {
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .squarePen, label: "", color: theme.colors.sidebarText, size: 14)
                        Text(createLabel)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, fullWidth: true, theme: theme))
                .selfUIPreviewAction("session:create") { onCreate() }
            }
            ForEach(sessions) { session in
                Button {
                    onSelect(session)
                } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: 6) {
                            Text(session.title)
                                .font(.system(size: SelfUITokens.Typography.ui, weight: session.isActive ? .medium : .regular))
                                .foregroundStyle(theme.colors.sidebarText)
                                .lineLimit(1)
                            Spacer(minLength: 4)
                            if let meta = session.meta, !meta.isEmpty {
                                Text(meta)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.sidebarLabel)
                                    .fixedSize(horizontal: true, vertical: false)
                            }
                            if session.unread > 0 {
                                Circle()
                                    .fill(theme.colors.sidebarText)
                                    .frame(width: 6, height: 6)
                            }
                        }
                        if let subtitle = session.subtitle, !subtitle.isEmpty {
                            Text(subtitle)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.sidebarLabel)
                                .lineLimit(1)
                        }
                    }
                    .padding(.horizontal, SelfUITokens.Spacing.sm)
                    .padding(.vertical, 6)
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
    public var brand: String?
    public var showBrandChevron: Bool
    public var headerActions: AnyView?
    public var onSelect: (SelfUIChatSession) -> Void
    public var onNewChat: (() -> Void)?

    @State private var collapsedGroupIds: Set<String> = []
    @Environment(\.selfUITheme) private var theme

    public init(
        groups: [SelfUIChatSessionGroup],
        brand: String? = nil,
        showBrandChevron: Bool = false,
        headerActions: AnyView? = nil,
        onSelect: @escaping (SelfUIChatSession) -> Void,
        onNewChat: (() -> Void)? = nil
    ) {
        self.groups = groups
        self.brand = brand
        self.showBrandChevron = showBrandChevron
        self.headerActions = headerActions
        self.onSelect = onSelect
        self.onNewChat = onNewChat
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            if brand != nil || headerActions != nil {
                HStack(spacing: 6) {
                    if let brand, !brand.isEmpty {
                        Text(brand)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                            .foregroundStyle(theme.colors.sidebarText)
                        if showBrandChevron {
                            SelfUIIcon(kind: .chevronDown, label: "", color: theme.colors.sidebarLabel, size: 12)
                        }
                    }
                    Spacer()
                    if let headerActions {
                        headerActions
                    }
                }
                .padding(.horizontal, SelfUITokens.Spacing.xs)
                .padding(.bottom, 2)
            }
            if let onNewChat {
                Button(action: onNewChat) {
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .squarePen, label: "", color: theme.colors.sidebarText, size: 14)
                        Text("新对话")
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, fullWidth: true, theme: theme))
                .selfUIPreviewAction("history:new") { onNewChat() }
            }
            ForEach(groups) { group in
                SelfUIChatSessionGroupView(group: group, depth: 0, collapsedIds: $collapsedGroupIds, onSelect: onSelect)
            }
        }
        .padding(SelfUITokens.Spacing.sm)
        .background(brand != nil ? theme.colors.sidebarSurface : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            if brand != nil {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
        }
    }
}

private struct SelfUIChatSessionGroupView: View {
    let group: SelfUIChatSessionGroup
    let depth: Int
    @Binding var collapsedIds: Set<String>
    let onSelect: (SelfUIChatSession) -> Void
    @Environment(\.selfUITheme) private var theme

    var body: some View {
        let isCollapsed = group.collapsible && collapsedIds.contains(group.id)
        VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 6) {
                if group.collapsible {
                    Button {
                        if isCollapsed { collapsedIds.remove(group.id) } else { collapsedIds.insert(group.id) }
                    } label: {
                        HStack(spacing: 5) {
                            if let icon = group.icon {
                                SelfUIIcon(kind: icon, label: "", color: theme.colors.sidebarLabel, size: 13)
                            }
                            Text(group.title)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.sidebarLabel)
                            SelfUIIcon(kind: isCollapsed ? .chevronRight : .chevronDown, label: "", color: theme.colors.sidebarLabel, size: 11)
                        }
                    }
                    .buttonStyle(.plain)
                } else {
                    if let icon = group.icon {
                        SelfUIIcon(kind: icon, label: "", color: theme.colors.sidebarLabel, size: 13)
                    }
                    Text(group.title)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.sidebarLabel)
                }
                Spacer()
                ForEach(Array(group.trailingIcons.enumerated()), id: \.offset) { _, kind in
                    SelfUIIcon(kind: kind, label: "", color: theme.colors.sidebarLabel, size: 13)
                }
            }
            .padding(.horizontal, SelfUITokens.Spacing.xs)
            .padding(.top, 4)

            if !isCollapsed {
                if !group.sessions.isEmpty {
                    SelfUIChatSessionNavigation(sessions: group.sessions, onSelect: onSelect)
                }
                ForEach(group.subgroups) { sub in
                    AnyView(
                        SelfUIChatSessionGroupView(group: sub, depth: depth + 1, collapsedIds: $collapsedIds, onSelect: onSelect)
                            .padding(.leading, 4)
                    )
                }
                if group.sessions.isEmpty && group.subgroups.isEmpty, let emptyLabel = group.emptyLabel, !emptyLabel.isEmpty {
                    Text(emptyLabel)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.sidebarLabel)
                        .padding(.horizontal, SelfUITokens.Spacing.sm)
                        .padding(.vertical, 6)
                }
            }
        }
    }
}

/// Toggle conversation and execution activity views.
public struct SelfUIChatActivityViewButton: View {
    public var isOpen: Bool
    public var hasUnread: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme

    public init(isOpen: Bool, hasUnread: Bool = false, onToggle: @escaping () -> Void) {
        self.isOpen = isOpen
        self.hasUnread = hasUnread
        self.onToggle = onToggle
    }

    public var body: some View {
        Button(action: onToggle) {
            ZStack(alignment: .topTrailing) {
                SelfUIIcon(kind: .bell, label: "", color: isOpen ? theme.colors.ink : theme.colors.muted, size: 15)
                if hasUnread {
                    Circle().fill(theme.colors.activityBadge).frame(width: 6, height: 6).offset(x: 2, y: -2)
                }
            }
            .frame(width: 30, height: 30)
            .background(isOpen ? theme.colors.ink.opacity(0.09) : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .contentShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(isOpen ? "关闭活动视图" : (hasUnread ? "查看活动，有聊天需要处理" : "查看活动"))
        .accessibilityAddTraits(isOpen ? .isSelected : [])
        .selfUIPreviewControl("activity-view")
        .selfUIPreviewAction("activity:view") { onToggle() }
    }
}

/// Full-height native conversation sidebar.
public struct SelfUIChatConversationSidebar: View {
    public var groups: [SelfUIChatSessionGroup]
    public var brand: String
    public var showBrandChevron: Bool
    public var hasUnreadActivity: Bool
    public var onActivityToggle: (() -> Void)?
    public var onSelect: (SelfUIChatSession) -> Void
    public var onNewChat: (() -> Void)?
    public var onSearch: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        groups: [SelfUIChatSessionGroup],
        brand: String = "SelfUI",
        showBrandChevron: Bool = false,
        hasUnreadActivity: Bool = false,
        onActivityToggle: (() -> Void)? = nil,
        onSelect: @escaping (SelfUIChatSession) -> Void,
        onNewChat: (() -> Void)? = nil,
        onSearch: (() -> Void)? = nil
    ) {
        self.groups = groups
        self.brand = brand
        self.showBrandChevron = showBrandChevron
        self.hasUnreadActivity = hasUnreadActivity
        self.onActivityToggle = onActivityToggle
        self.onSelect = onSelect
        self.onNewChat = onNewChat
        self.onSearch = onSearch
    }

    public var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 6) {
                Text(brand)
                    .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                    .foregroundStyle(theme.colors.sidebarText)
                if showBrandChevron {
                    SelfUIIcon(kind: .chevronDown, label: "", color: theme.colors.sidebarLabel, size: 12)
                }
                Spacer()
                if let onActivityToggle {
                    Button(action: onActivityToggle) {
                        ZStack(alignment: .topTrailing) {
                            SelfUIIcon(kind: .bell, label: "", color: theme.colors.sidebarText, size: 14)
                            if hasUnreadActivity {
                                Circle()
                                    .fill(theme.colors.activityBadge)
                                    .frame(width: 6, height: 6)
                                    .offset(x: 2, y: -2)
                            }
                        }
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                    .accessibilityLabel("活动")
                } else if hasUnreadActivity {
                    ZStack(alignment: .topTrailing) {
                        SelfUIIcon(kind: .bell, label: "", color: theme.colors.sidebarText, size: 14)
                            .padding(6)
                        Circle()
                            .fill(theme.colors.activityBadge)
                            .frame(width: 6, height: 6)
                            .offset(x: -4, y: 4)
                    }
                }
                if let onSearch {
                    Button(action: onSearch) {
                        SelfUIIcon(kind: .search, label: "", color: theme.colors.sidebarText, size: 14)
                    }
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                    .accessibilityLabel("搜索对话")
                    .selfUIPreviewAction("sidebar:search") { onSearch() }
                }
            }
            .padding(.horizontal, SelfUITokens.Spacing.md)
            .padding(.top, SelfUITokens.Spacing.sm)
            .padding(.bottom, 4)
            if let onNewChat {
                Button(action: onNewChat) {
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .squarePen, label: "", color: theme.colors.sidebarText, size: 14)
                        Text("新聊天")
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, fullWidth: true, theme: theme))
                .padding(.horizontal, SelfUITokens.Spacing.sm)
                .selfUIPreviewAction("sidebar:new") { onNewChat() }
            }
            ScrollView {
                SelfUIChatHistorySidebar(groups: groups, onSelect: onSelect)
            }
        }
        .background(theme.colors.sidebarSurface)
    }
}

/// Native run notice rendered inline in a conversation.
public struct SelfUIChatRunNotice: View {
    public var message: String
    public var status: SelfUIActivityStatus
    public var actionLabel: String
    public var showHeader: Bool
    public var onAction: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(message: String, status: SelfUIActivityStatus = .running, actionLabel: String = "重试回调", showHeader: Bool = false, onAction: (() -> Void)? = nil) {
        self.message = message
        self.status = status
        self.actionLabel = actionLabel
        self.showHeader = showHeader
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
        if showHeader {
            SelfUIInlineAlert(title: title, message: message, tone: selfUIActivityTone(status)) {
                if let onAction {
                    Button(actionLabel, action: onAction)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                }
            }
        } else {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.ui))
                    .foregroundStyle(status == .failed ? theme.colors.danger : theme.colors.ink)
                if let onAction {
                    Button(actionLabel, action: onAction)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                }
            }
        }
    }
}

/// Native chat file list.
public struct SelfUIChatFileList: View {
    public var files: [SelfUIChatAttachment]
    public var onOpen: ((SelfUIChatAttachment) -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(files: [SelfUIChatAttachment], onOpen: ((SelfUIChatAttachment) -> Void)? = nil) {
        self.files = files
        self.onOpen = onOpen
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            ForEach(files) { file in
                Button {
                    onOpen?(file)
                } label: {
                    HStack(spacing: 8) {
                        SelfUIIcon(kind: .fileText, label: "", color: theme.colors.muted, size: 14)
                        Text(file.name)
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                            .lineLimit(1)
                        if let detail = file.detail, !detail.isEmpty {
                            Text(detail)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(.horizontal, 8)
                    .padding(.vertical, 6)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
    }
}
