import SwiftUI
import Foundation

/// One row in a native key/value presentation.
public struct SelfUIKeyValueItem: Identifiable {
    public let id: String
    public var label: String
    public var value: String
    public var badgeTone: SelfUITone?
    public var badgeDot: Bool
    public init(_ label: String, _ value: String, badgeTone: SelfUITone? = nil, badgeDot: Bool = false) {
        self.id = "\(label)\u{1f}\(value)"
        self.label = label
        self.value = value
        self.badgeTone = badgeTone
        self.badgeDot = badgeDot
    }
}

public struct SelfUIStatisticItem: Identifiable {
    public let id: String
    public var label: String
    public var value: String
    public var detail: String?
    public var unit: String?
    public var trend: String?
    public var trendTone: SelfUITone
    public init(
        _ label: String,
        _ value: String,
        detail: String? = nil,
        unit: String? = nil,
        trend: String? = nil,
        trendTone: SelfUITone = .neutral
    ) {
        self.id = label
        self.label = label
        self.value = value
        self.detail = detail
        self.unit = unit
        self.trend = trend
        self.trendTone = trendTone
    }
}

public struct SelfUITimelineItem: Identifiable {
    public let id: String
    public var title: String
    public var description: String?
    public var meta: String?
    public var tone: SelfUITone
    public var actionLabel: String?
    public var onAction: (() -> Void)?
    public init(
        _ title: String,
        description: String? = nil,
        meta: String? = nil,
        tone: SelfUITone = .neutral,
        actionLabel: String? = nil,
        onAction: (() -> Void)? = nil
    ) {
        self.id = title
        self.title = title
        self.description = description
        self.meta = meta
        self.tone = tone
        self.actionLabel = actionLabel
        self.onAction = onAction
    }
}

public struct SelfUIResourceItem: Identifiable {
    public let id: String
    public var title: String
    public var description: String?
    public var meta: String?
    public var systemImage: String
    public var coverKind: String?
    public var badgeTone: SelfUITone
    public var tagText: String?
    public var tagTone: SelfUITone
    public var statusDot: Bool
    public var actionLabel: String?
    public var hideAvatar: Bool
    public init(
        id: String,
        title: String,
        description: String? = nil,
        meta: String? = nil,
        systemImage: String = "doc",
        coverKind: String? = nil,
        badgeTone: SelfUITone = .neutral,
        tagText: String? = nil,
        tagTone: SelfUITone = .neutral,
        statusDot: Bool = false,
        actionLabel: String? = nil,
        hideAvatar: Bool = false
    ) {
        self.id = id
        self.title = title
        self.description = description
        self.meta = meta
        self.systemImage = systemImage
        self.coverKind = coverKind
        self.badgeTone = badgeTone
        self.tagText = tagText
        self.tagTone = tagTone
        self.statusDot = statusDot
        self.actionLabel = actionLabel
        self.hideAvatar = hideAvatar
    }
}

public struct SelfUICapabilityStatus: Identifiable {
    public let id: String
    public var label: String
    public var status: String
    public var detail: String?
    public var tone: SelfUITone
    public init(_ label: String, _ status: String, tone: SelfUITone = .neutral, detail: String? = nil) {
        self.id = label
        self.label = label
        self.status = status
        self.detail = detail
        self.tone = tone
    }
}

public struct SelfUIRadioOption: Identifiable {
    public let id: String
    public var label: String
    public var description: String?
    public var isDisabled: Bool
    public init(
        _ value: String,
        label: String,
        description: String? = nil,
        isDisabled: Bool = false
    ) {
        self.id = value
        self.label = label
        self.description = description
        self.isDisabled = isDisabled
    }
}

public struct SelfUICheckboxOption: Identifiable {
    public let id: String
    public var label: String
    public var description: String?
    public var isDisabled: Bool
    public init(
        _ value: String,
        label: String,
        description: String? = nil,
        isDisabled: Bool = false
    ) {
        self.id = value
        self.label = label
        self.description = description
        self.isDisabled = isDisabled
    }
}

public struct SelfUIAutocompleteOption: Identifiable {
    public let id: String
    public var label: String
    public var description: String?
    public var isDisabled: Bool
    public init(
        _ value: String,
        label: String,
        description: String? = nil,
        isDisabled: Bool = false
    ) {
        self.id = value
        self.label = label
        self.description = description
        self.isDisabled = isDisabled
    }
}

public struct SelfUIColorOption: Identifiable {
    public let id: String
    public var label: String
    public var color: Color
    public var isDisabled: Bool
    public init(_ value: String, label: String, color: Color, isDisabled: Bool = false) {
        self.id = value
        self.label = label
        self.color = color
        self.isDisabled = isDisabled
    }
}

public struct SelfUIBreadcrumbItem: Identifiable {
    public let id: String
    public var label: String
    public var action: (() -> Void)?
    public init(_ label: String, action: (() -> Void)? = nil) {
        self.id = label
        self.label = label
        self.action = action
    }
}

public struct SelfUITabItem: Identifiable {
    public let id: String
    public var label: String
    public var systemImage: String?
    public var isDisabled: Bool
    public init(_ value: String, label: String, systemImage: String? = nil, isDisabled: Bool = false) {
        self.id = value
        self.label = label
        self.systemImage = systemImage
        self.isDisabled = isDisabled
    }
}

public struct SelfUICarouselItem: Identifiable {
    public let id: String
    public var label: String
    public var isDisabled: Bool
    public var content: AnyView
    public init<Content: View>(
        _ id: String,
        label: String,
        isDisabled: Bool = false,
        @ViewBuilder content: () -> Content
    ) {
        self.id = id
        self.label = label
        self.isDisabled = isDisabled
        self.content = AnyView(content())
    }
}

public struct SelfUICollapseItem: Identifiable {
    public let id: String
    public var title: String
    public var meta: String?
    public var content: AnyView
    public var isDisabled: Bool
    public init<Content: View>(
        _ value: String,
        title: String,
        meta: String? = nil,
        isDisabled: Bool = false,
        @ViewBuilder content: () -> Content
    ) {
        self.id = value
        self.title = title
        self.meta = meta
        self.isDisabled = isDisabled
        self.content = AnyView(content())
    }
}

public struct SelfUITableColumn: Identifiable {
    public let id: String
    public var label: String
    public var width: CGFloat?
    public init(_ key: String, label: String, width: CGFloat? = nil) {
        self.id = key
        self.label = label
        self.width = width
    }
}

public struct SelfUITableRow: Identifiable {
    public let id: String
    public var values: [String: String]
    public var badges: [String: SelfUITone]?
    public init(_ id: String, values: [String: String], badges: [String: SelfUITone]? = nil) {
        self.id = id
        self.values = values
        self.badges = badges
    }
}

public struct SelfUISelectedFile: Identifiable {
    public let id: String
    public var url: URL
    public var name: String
    public var sizeBytes: Int64?
    public init(url: URL, name: String? = nil, sizeBytes: Int64? = nil) {
        self.url = url
        self.name = name ?? url.lastPathComponent
        self.id = url.absoluteString
        self.sizeBytes = sizeBytes
    }
}

public enum SelfUIActionKind: String, Sendable {
    case item
    case label
    case separator
    case checkbox
}

public struct SelfUIActionItem: Identifiable {
    public let id: String
    public var label: String
    public var description: String?
    public var trailing: String?
    public var kind: SelfUIActionKind
    public var isDanger: Bool
    public var isDisabled: Bool
    public var isChecked: Bool
    public var action: (() -> Void)?
    public var checkedChanged: ((Bool) -> Void)?
    public init(
        label: String,
        description: String? = nil,
        trailing: String? = nil,
        kind: SelfUIActionKind = .item,
        isDanger: Bool = false,
        isDisabled: Bool = false,
        isChecked: Bool = false,
        action: (() -> Void)? = nil,
        checkedChanged: ((Bool) -> Void)? = nil
    ) {
        self.id = label + (description ?? "")
        self.label = label
        self.description = description
        self.trailing = trailing
        self.kind = kind
        self.isDanger = isDanger
        self.isDisabled = isDisabled
        self.isChecked = isChecked
        self.action = action
        self.checkedChanged = checkedChanged
    }
}

public struct SelfUINavigationItem: Identifiable {
    public let id: String
    public var label: String
    public var systemImage: String
    public var badge: String?
    public var isSelected: Bool
    public var isDisabled: Bool
    public var action: (() -> Void)?
    public init(
        id: String,
        label: String,
        systemImage: String = "circle",
        badge: String? = nil,
        isSelected: Bool = false,
        isDisabled: Bool = false,
        action: (() -> Void)? = nil
    ) {
        self.id = id
        self.label = label
        self.systemImage = systemImage
        self.badge = badge
        self.isSelected = isSelected
        self.isDisabled = isDisabled
        self.action = action
    }
}

public struct SelfUIShellAccount {
    public var name: String
    public var description: String?
    public var role: String?
    public var authMethod: String?
    public var action: (() -> Void)?
    public var onSignOut: (() -> Void)?
    public init(
        name: String,
        description: String? = nil,
        role: String? = nil,
        authMethod: String? = nil,
        action: (() -> Void)? = nil,
        onSignOut: (() -> Void)? = nil
    ) {
        self.name = name
        self.description = description
        self.role = role
        self.authMethod = authMethod
        self.action = action
        self.onSignOut = onSignOut
    }
}

public struct SelfUIRecord: Identifiable {
    public let id: String
    public var title: String
    public var description: String?
    public var meta: String?
    public var badge: String?
    public init(id: String, title: String, description: String? = nil, meta: String? = nil, badge: String? = nil) {
        self.id = id
        self.title = title
        self.description = description
        self.meta = meta
        self.badge = badge
    }
}

public struct SelfUIAccountIdentity {
    public var name: String
    public var role: String
    public var username: String?
    public var email: String?
    public var authMethod: String?
    public init(
        name: String,
        role: String,
        username: String? = nil,
        email: String? = nil,
        authMethod: String? = nil
    ) {
        self.name = name
        self.role = role
        self.username = username
        self.email = email
        self.authMethod = authMethod
    }
}

func selfUIToneColor(_ tone: SelfUITone, theme: SelfUITheme) -> Color {
    switch tone {
    case .neutral: return theme.colors.muted
    case .info: return theme.colors.accentInk
    case .success: return theme.colors.success
    case .warning: return theme.colors.warning
    case .danger: return theme.colors.danger
    }
}

func selfUIToneSurface(_ tone: SelfUITone, theme: SelfUITheme) -> Color {
    switch tone {
    case .neutral: return theme.colors.surfaceSoft
    case .info: return theme.colors.accentSoft
    case .success: return theme.colors.successSoft
    case .warning: return theme.colors.warningSoft
    case .danger: return theme.colors.dangerSoft
    }
}

func selfUIActivityTone(_ status: SelfUIActivityStatus) -> SelfUITone {
    switch status {
    case .pending: return .neutral
    case .running: return .info
    case .complete: return .success
    case .failed: return .danger
    case .blocked: return .warning
    }
}

func selfUIActivityLabel(_ status: SelfUIActivityStatus) -> String {
    switch status {
    case .pending: return "等待中"
    case .running: return "进行中"
    case .complete: return "已完成"
    case .failed: return "失败"
    case .blocked: return "待批准"
    }
}

func selfUIFontWeight(_ value: Int) -> Font.Weight {
    if value >= 650 { return .bold }
    if value >= 580 { return .semibold }
    if value >= 500 { return .medium }
    return .regular
}

struct SelfUIPanelModifier: ViewModifier {
    @Environment(\.selfUITheme) private var theme
    let tone: SelfUISurfaceTone
    let padding: SelfUISurfacePadding

    private var inset: CGFloat {
        switch padding {
        case .none: return 0
        case .small: return 8
        case .standard: return 12
        case .large: return 18
        }
    }

    private var background: Color {
        switch tone {
        case .neutral, .raised: return theme.colors.surface
        case .muted: return theme.colors.surfaceSoft
        }
    }

    func body(content: Content) -> some View {
        content
            .padding(inset)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 12)
                    .fill(background)
            )
            .overlay {
                RoundedRectangle(cornerRadius: 12)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
    }
}

extension View {
    func selfUIPanel(
        tone: SelfUISurfaceTone = .neutral,
        padding: SelfUISurfacePadding = .standard
    ) -> some View {
        modifier(SelfUIPanelModifier(tone: tone, padding: padding))
    }
}

struct SelfUISectionLabel: View {
    @Environment(\.selfUITheme) private var theme
    let text: String

    var body: some View {
        Text(text)
            .font(.system(size: SelfUITokens.Typography.label, weight: selfUIFontWeight(SelfUITokens.Weight.label)))
            .foregroundStyle(theme.colors.ink)
    }
}

struct SelfUICheckboxToggleStyle: ToggleStyle {
    @Environment(\.selfUITheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    var indeterminate: Bool = false

    func makeBody(configuration: Configuration) -> some View {
        let active = indeterminate || configuration.isOn
        Button {
            configuration.isOn.toggle()
        } label: {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                ZStack {
                    RoundedRectangle(cornerRadius: 5)
                        .fill(active ? theme.colors.accent : theme.colors.surface)
                        .frame(width: 18, height: 18)
                    RoundedRectangle(cornerRadius: 5)
                        .stroke(active ? theme.colors.accent : theme.colors.lineStrong, lineWidth: 1)
                        .frame(width: 18, height: 18)
                    if indeterminate {
                        Image(systemName: "minus")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundStyle(theme.colors.onAccent)
                    } else if configuration.isOn {
                        Image(systemName: "checkmark")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundStyle(theme.colors.onAccent)
                    }
                }
                .opacity(isEnabled ? 1 : 0.55)
                configuration.label
                    .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

extension View {
    @ViewBuilder
    func selfUISelectionStyle(indeterminate: Bool = false) -> some View {
        self.toggleStyle(SelfUICheckboxToggleStyle(indeterminate: indeterminate))
    }
}
