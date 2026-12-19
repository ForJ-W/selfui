import SwiftUI

/// A labelled message group that preserves its children's individual actions.
public struct SelfUIChatTurn<Content: View>: View {
    private let label: String
    private let content: Content
    public init(label: String = "", @ViewBuilder content: () -> Content) { self.label = label; self.content = content() }
    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) { content }
            .accessibilityElement(children: .contain).accessibilityLabel(label)
    }
}

public struct SelfUIChatPageNotice: View {
    public var message: String
    public var isError: Bool
    @Environment(\.selfUITheme) private var theme
    public init(_ message: String, isError: Bool = false) { self.message = message; self.isError = isError }
    public var body: some View {
        Text(message).foregroundStyle(isError ? theme.colors.danger : theme.colors.muted)
            .onAppear { selfUIAnnounce(message, isError: isError) }.onChange(of: message) { selfUIAnnounce($0, isError: isError) }
    }
}

public struct SelfUIChatRetryButton: View {
    public var label: String
    public var iconOnly: Bool
    public var onRetry: () -> Void
    @Environment(\.selfUITheme) private var theme
    public init(label: String = "重试", iconOnly: Bool = false, onRetry: @escaping () -> Void) {
        self.label = label; self.iconOnly = iconOnly; self.onRetry = onRetry
    }
    public var body: some View {
        Button(action: onRetry) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                SelfUIIcon(kind: .rotateCw, label: "", color: theme.colors.ink, size: 13)
                if !iconOnly { Text(label) }
            }
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
        .accessibilityLabel(label)
        .selfUIPreviewAction("retry:\(label)") { onRetry() }
    }
}

public struct SelfUIChatSidebarToggle: View {
    public var isOpen: Bool
    public var onToggle: () -> Void
    @Environment(\.selfUITheme) private var theme
    public init(isOpen: Bool, onToggle: @escaping () -> Void) { self.isOpen = isOpen; self.onToggle = onToggle }
    public var body: some View {
        Button(action: onToggle) {
            SelfUIIcon(kind: .panelLeft, label: "", color: theme.colors.ink, size: 16)
                .frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
                .background(isOpen ? theme.colors.accentSoft : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(isOpen ? "关闭会话导航" : "打开会话导航")
        .accessibilityValue(isOpen ? "已展开" : "已收起")
        .selfUIPreviewAction("chat:sidebar") { onToggle() }
    }
}

public struct SelfUIChatActivityIcon: View {
    public var kind: SelfUIChatToolKind
    public var active: Bool
    @Environment(\.selfUITheme) private var theme
    public init(kind: SelfUIChatToolKind = .tool, active: Bool = false) { self.kind = kind; self.active = active }
    private var iconKind: SelfUIIconKind {
        switch kind {
        case .command: return .squareTerminal
        case .file: return .fileText
        case .search: return .search
        case .edit: return .pencil
        case .tool: return .wrench
        case .image: return .image
        case .network: return .globe
        case .approval: return .shieldCheck
        }
    }
    public var body: some View {
        SelfUIIcon(kind: iconKind, label: "", color: active ? theme.colors.accentInk : theme.colors.muted, size: SelfUITokens.Size.icon)
            .accessibilityHidden(true)
    }
}
