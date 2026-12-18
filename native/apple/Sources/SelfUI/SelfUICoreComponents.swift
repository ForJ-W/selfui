import SwiftUI
import Foundation
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

@MainActor
func selfUICopyToPasteboard(_ value: String) {
    #if canImport(UIKit)
    UIPasteboard.general.string = value
    #elseif canImport(AppKit)
    NSPasteboard.general.clearContents()
    NSPasteboard.general.setString(value, forType: .string)
    #endif
}

/// Native menu for a collection of semantic actions.
public struct SelfUIActionMenu: View {
    public var label: String
    public var systemImage: String
    public var items: [SelfUIActionItem]
    public var initialOpen: Bool
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(label: String = "更多", systemImage: String = "ellipsis.circle", items: [SelfUIActionItem], initialOpen: Bool = false) {
        self.label = label
        self.systemImage = systemImage
        self.items = items
        self.initialOpen = initialOpen
    }

    public var body: some View {
        if confinesPreview {
            SelfUIConfinedOptions(id: "menu:\(label)", title: label, systemImage: systemImage, initialOpen: initialOpen) { isOpen in
                ForEach(items) { item in
                    switch item.kind {
                    case .separator: Divider()
                    case .label: Text(item.label).font(.caption).foregroundStyle(.secondary)
                    case .item, .checkbox:
                        Button(role: item.isDanger ? .destructive : nil) {
                            isOpen.wrappedValue = false
                            if item.kind == .checkbox { item.checkedChanged?(!item.isChecked) }
                            else { item.action?() }
                        } label: {
                            if item.kind == .checkbox && item.isChecked { Label(item.label, systemImage: "checkmark") }
                            else if let description = item.description { Text("\(item.label) — \(description)") }
                            else { Text(item.label) }
                        }
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: item.isDanger ? .danger : .ghost, compact: true, theme: theme))
                        .disabled(item.isDisabled)
                        .selfUIPreviewAction("menu:\(label):\(item.id)", enabled: !item.isDisabled) {
                            isOpen.wrappedValue = false
                            if item.kind == .checkbox { item.checkedChanged?(!item.isChecked) }
                            else { item.action?() }
                        }
                    }
                }
            }
        } else {
            systemMenu
        }
    }

    private var systemMenu: some View {
        Menu {
            ForEach(items) { item in
                switch item.kind {
                case .separator:
                    Divider()
                case .label:
                    Text(item.label)
                case .checkbox:
                    Button {
                        item.checkedChanged?(!item.isChecked)
                    } label: {
                        Label(item.label, systemImage: item.isChecked ? "checkmark" : "")
                    }
                    .disabled(item.isDisabled)
                case .item:
                    Button(role: item.isDanger ? .destructive : nil) {
                        item.action?()
                    } label: {
                        if let description = item.description {
                            Text("\(item.label) — \(description)")
                        } else {
                            Text(item.label)
                        }
                    }
                    .disabled(item.isDisabled)
                }
            }
        } label: {
            Label(label, systemImage: systemImage)
        }
        .accessibilityLabel(label)
    }
}

/// Pins arbitrary native content while preserving the host scroll behaviour.
public struct SelfUIAffix: View {
    public var top: CGFloat
    public var content: AnyView

    public init<Content: View>(top: CGFloat = 0, @ViewBuilder content: () -> Content) {
        self.top = top
        self.content = AnyView(content())
    }

    public var body: some View {
        content.padding(.top, top)
    }
}

/// Native searchable picker with typed results.
public struct SelfUIAutocomplete: View {
    public var label: String
    public var placeholder: String
    public var options: [SelfUIAutocompleteOption]
    public var onSelect: (SelfUIAutocompleteOption) -> Void
    @State private var query: String

    @Environment(\.selfUITheme) private var theme

    public init(
        label: String,
        placeholder: String = "搜索",
        options: [SelfUIAutocompleteOption],
        initialQuery: String = "",
        onSelect: @escaping (SelfUIAutocompleteOption) -> Void
    ) {
        self.label = label
        self.placeholder = placeholder
        self.options = options
        self.onSelect = onSelect
        _query = State(initialValue: initialQuery)
    }

    private var filtered: [SelfUIAutocompleteOption] {
        let normalized = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !normalized.isEmpty else { return options.filter { !$0.isDisabled } }
        return options.filter {
            !$0.isDisabled && $0.label.localizedCaseInsensitiveContains(normalized)
        }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if !label.isEmpty {
                Text(label)
                    .font(.system(size: SelfUITokens.Typography.label, weight: .medium))
                    .foregroundStyle(theme.colors.ink)
            }
            TextField(placeholder, text: $query)
                .textFieldStyle(.plain)
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(theme.colors.ink)
                .padding(.horizontal, SelfUITokens.Spacing.md)
                .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.controlDefault, alignment: .leading)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                }
                .accessibilityLabel(label)
            ForEach(filtered) { option in
                Button {
                    query = option.label
                    onSelect(option)
                } label: {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(option.label)
                            .foregroundStyle(theme.colors.ink)
                        if let description = option.description {
                            Text(description)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, SelfUITokens.Spacing.xs)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// Native avatar with initials or a host-provided image.
public struct SelfUIAvatar: View {
    public var name: String
    public var image: Image?
    public var size: SelfUIControlSize

    @Environment(\.selfUITheme) private var theme

    public init(name: String, image: Image? = nil, size: SelfUIControlSize = .standard) {
        self.name = name
        self.image = image
        self.size = size
    }

    private var dimension: CGFloat {
        switch size {
        case .small: return 24
        case .standard: return 30
        case .large: return 42
        }
    }

    private var cornerRadius: CGFloat {
        switch size {
        case .small: return 7
        case .standard: return 8
        case .large: return 10
        }
    }

    private var initials: String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return "?" }
        let parts = trimmed.split(whereSeparator: { $0.isWhitespace })
        if parts.count >= 2, let first = parts.first?.first, let last = parts.last?.first {
            return "\(first)\(last)".uppercased()
        }
        return String(trimmed.prefix(1)).uppercased()
    }

    public var body: some View {
        Group {
            if let image {
                image.resizable().scaledToFill()
            } else {
                Text(initials)
                    .font(.system(size: size == .small ? 10 : size == .large ? 15 : CGFloat(SelfUITokens.Typography.small), weight: .semibold))
                    .foregroundStyle(theme.colors.ink)
            }
        }
        .frame(width: dimension, height: dimension)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: cornerRadius))
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius))
        .accessibilityLabel(name.isEmpty ? "未命名用户" : name)
    }
}

/// Compact semantic status badge.
public struct SelfUIBadge: View {
    public var text: String
    public var tone: SelfUITone
    public var dot: Bool

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String, tone: SelfUITone = .neutral, dot: Bool = false) {
        self.text = text
        self.tone = tone
        self.dot = dot
    }

    public var body: some View {
        HStack(spacing: 6) {
            if dot {
                Circle()
                    .fill(selfUIToneColor(tone, theme: theme))
                    .frame(width: 6, height: 6)
            }
            Text(text)
                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                .foregroundStyle(selfUIToneColor(tone, theme: theme))
        }
        .padding(.horizontal, 7)
        .padding(.vertical, 2)
        .background(selfUIToneSurface(tone, theme: theme), in: RoundedRectangle(cornerRadius: 6))
    }
}

/// Native breadcrumb path.
public struct SelfUIBreadcrumbs: View {
    public var items: [SelfUIBreadcrumbItem]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIBreadcrumbItem]) {
        self.items = items
    }

    public var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                    if let action = item.action {
                        Button(item.label, action: action)
                            .buttonStyle(.plain)
                            .selfUIPreviewControl("crumb:\(item.id)")
                            .foregroundStyle(theme.colors.accentInk)
                    } else {
                        Text(item.label)
                            .foregroundStyle(theme.colors.ink)
                    }
                    if index < items.count - 1 {
                        Image(systemName: "chevron.right")
                            .font(.caption2)
                            .foregroundStyle(theme.colors.muted)
                    }
                }
            }
            .frame(minHeight: SelfUITokens.Size.touchTarget)
        }
    }
}

/// Native capability matrix.
public struct SelfUICapabilityStatusList: View {
    public var items: [SelfUICapabilityStatus]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUICapabilityStatus]) {
        self.items = items
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(item.label)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                        if let detail = item.detail {
                            Text(detail)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    SelfUIBadge(item.status, tone: item.tone)
                }
                .padding(.vertical, 6)
                .frame(minHeight: SelfUITokens.Size.touchTarget)
                if index < items.count - 1 {
                    Divider().overlay(theme.colors.line)
                }
            }
        }
    }
}

/// Native card with optional actions and arbitrary body.
public struct SelfUICard: View {
    public var title: String?
    public var description: String?
    public var status: String?
    public var statusTone: SelfUITone
    public var tags: [String]
    public var content: AnyView
    public var actions: AnyView?
    public var footer: AnyView?

    @Environment(\.selfUITheme) private var theme

    public init<Content: View, Actions: View, Footer: View>(
        title: String? = nil,
        description: String? = nil,
        status: String? = nil,
        statusTone: SelfUITone = .neutral,
        tags: [String] = [],
        @ViewBuilder content: () -> Content,
        @ViewBuilder actions: () -> Actions,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.description = description
        self.status = status
        self.statusTone = statusTone
        self.tags = tags
        self.content = AnyView(content())
        self.actions = AnyView(actions())
        self.footer = AnyView(footer())
    }

    public init<Content: View, Actions: View>(
        title: String? = nil,
        description: String? = nil,
        status: String? = nil,
        statusTone: SelfUITone = .neutral,
        tags: [String] = [],
        @ViewBuilder content: () -> Content,
        @ViewBuilder actions: () -> Actions
    ) {
        self.title = title
        self.description = description
        self.status = status
        self.statusTone = statusTone
        self.tags = tags
        self.content = AnyView(content())
        self.actions = AnyView(actions())
        self.footer = nil
    }

    public init<Content: View>(
        title: String? = nil,
        description: String? = nil,
        status: String? = nil,
        statusTone: SelfUITone = .neutral,
        tags: [String] = [],
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.description = description
        self.status = status
        self.statusTone = statusTone
        self.tags = tags
        self.content = AnyView(content())
        self.actions = nil
        self.footer = nil
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
            if title != nil || description != nil || status != nil || !tags.isEmpty || actions != nil {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                    HStack(alignment: .top, spacing: SelfUITokens.Spacing.sm) {
                        VStack(alignment: .leading, spacing: 2) {
                            if let title {
                                Text(title)
                                    .font(.system(size: SelfUITokens.Typography.large, weight: selfUIFontWeight(SelfUITokens.Weight.strong)))
                                    .foregroundStyle(theme.colors.ink)
                            }
                            if let description {
                                Text(description)
                                    .font(.system(size: SelfUITokens.Typography.ui))
                                    .foregroundStyle(theme.colors.muted)
                            }
                        }
                        if status != nil || actions != nil {
                            Spacer(minLength: SelfUITokens.Spacing.sm)
                            HStack(spacing: SelfUITokens.Spacing.sm) {
                                if let status {
                                    SelfUIBadge(status, tone: statusTone, dot: true)
                                }
                                if let actions {
                                    actions
                                }
                            }
                        }
                    }
                    if !tags.isEmpty {
                        HStack(spacing: SelfUITokens.Spacing.xs) {
                            ForEach(Array(tags.enumerated()), id: \.offset) { index, tag in
                                SelfUITag(tag, variant: index == 0 ? .soft : .outline)
                            }
                        }
                    }
                }
            }
            content
            if let footer {
                Divider().overlay(theme.colors.line)
                footer
            }
        }
        .selfUIPanel()
    }
}

/// Bare native checkbox.
public struct SelfUICheckbox: View {
    @Binding public var isOn: Bool
    public var label: String
    public var isEnabled: Bool
    public var isIndeterminate: Bool

    public init(isOn: Binding<Bool>, label: String, isEnabled: Bool = true, isIndeterminate: Bool = false) {
        _isOn = isOn
        self.label = label
        self.isEnabled = isEnabled
        self.isIndeterminate = isIndeterminate
    }

    public var body: some View {
        Toggle(label, isOn: $isOn)
            .selfUISelectionStyle(indeterminate: isIndeterminate)
            .disabled(!isEnabled)
            .frame(minHeight: SelfUITokens.Size.touchTarget, alignment: .leading)
    }
}

/// Labelled native checkbox with supporting text.
public struct SelfUICheckboxField: View {
    @Binding public var isOn: Bool
    public var label: String
    public var description: String?
    public var error: String?
    public var isEnabled: Bool
    public var isIndeterminate: Bool
    public var size: SelfUIControlSize

    @Environment(\.selfUITheme) private var theme

    public init(
        isOn: Binding<Bool>,
        label: String,
        description: String? = nil,
        error: String? = nil,
        isEnabled: Bool = true,
        isIndeterminate: Bool = false,
        size: SelfUIControlSize = .standard
    ) {
        _isOn = isOn
        self.label = label
        self.description = description
        self.error = error
        self.isEnabled = isEnabled
        self.isIndeterminate = isIndeterminate
        self.size = size
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xxs) {
            Toggle(sources: sources, isOn: \.self) {
                Text(label)
            }
            .selfUISelectionStyle(indeterminate: isIndeterminate)
            .controlSize(size == .small ? .small : size == .large ? .large : .regular)
            .disabled(!isEnabled)
            .frame(minHeight: SelfUITokens.Size.touchTarget)
            .accessibilityValue(isIndeterminate ? "部分选中" : (isOn ? "已选中" : "未选中"))
            .accessibilityHint(error ?? description ?? "")
            if let message = error ?? description {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(error == nil ? theme.colors.muted : theme.colors.danger)
            }
        }
        .onChange(of: error) { if let message = $0 { selfUIAnnounce(message, isError: true) } }
    }

    // The system Toggle owns the mixed presentation and resolves the next value.
    // Only one source writes through to the host, even for a mixed selection.
    private var sources: [Binding<Bool>] {
        guard isIndeterminate else { return [$isOn] }
        return [Binding(get: { false }, set: { isOn = $0 }), .constant(true)]
    }
}

/// Multi-select checkbox group.
public struct SelfUICheckboxGroup: View {
    public var label: String
    public var description: String?
    public var error: String?
    public var options: [SelfUICheckboxOption]
    @Binding public var selectedValues: Set<String>

    @Environment(\.selfUITheme) private var theme

    public init(
        label: String,
        description: String? = nil,
        error: String? = nil,
        options: [SelfUICheckboxOption],
        selectedValues: Binding<Set<String>>
    ) {
        self.label = label
        self.description = description
        self.error = error
        self.options = options
        _selectedValues = selectedValues
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            SelfUISectionLabel(text: label)
            if let description {
                Text(description)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
            }
            ForEach(options) { option in
                Toggle(option.label, isOn: Binding(
                    get: { selectedValues.contains(option.id) },
                    set: { selected in
                        if selected { selectedValues.insert(option.id) } else { selectedValues.remove(option.id) }
                    }
                ))
                .selfUISelectionStyle()
                .disabled(option.isDisabled)
                .frame(minHeight: SelfUITokens.Size.touchTarget)
                .selfUIPreviewControl("checkbox:\(option.id)")
            }
            if let error {
                Text(error)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.danger)
            }
        }
    }
}

/// Native read-only code block.
public struct SelfUICodeBlock: View {
    public var code: String
    public var languageLabel: String?
    public var onCopy: ((String) -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(_ code: String, language: String? = nil, onCopy: ((String) -> Void)? = nil) {
        self.code = code
        self.languageLabel = language
        self.onCopy = onCopy
    }

    public var body: some View {
        let darkSurface = Color(.sRGB, red: 0x17 / 255.0, green: 0x1B / 255.0, blue: 0x21 / 255.0, opacity: 1.0)
        let darkHeader = Color(.sRGB, red: 0x1D / 255.0, green: 0x22 / 255.0, blue: 0x29 / 255.0, opacity: 1.0)
        let darkBorder = Color(.sRGB, red: 0x2D / 255.0, green: 0x36 / 255.0, blue: 0x44 / 255.0, opacity: 1.0)
        let darkText = Color(.sRGB, red: 0xED / 255.0, green: 0xF1 / 255.0, blue: 0xF7 / 255.0, opacity: 1.0)
        let darkLabel = Color(.sRGB, red: 0x9A / 255.0, green: 0xA6 / 255.0, blue: 0xB8 / 255.0, opacity: 1.0)
        let darkButtonBg = Color(.sRGB, red: 0x23 / 255.0, green: 0x2A / 255.0, blue: 0x34 / 255.0, opacity: 1.0)

        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text(languageLabel ?? "代码")
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                    .foregroundStyle(darkLabel)
                Spacer(minLength: SelfUITokens.Spacing.sm)
                Button("复制") {
                    if let onCopy { onCopy(code) } else { selfUICopyToPasteboard(code) }
                }
                .buttonStyle(.plain)
                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                .foregroundStyle(darkText)
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(darkButtonBg, in: RoundedRectangle(cornerRadius: 6))
                .overlay {
                    RoundedRectangle(cornerRadius: 6)
                        .stroke(darkBorder, lineWidth: 1)
                }
                .selfUIPreviewControl("copy-code")
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(darkHeader)
            .overlay(alignment: .bottom) {
                Rectangle().fill(darkBorder).frame(height: 1)
            }
            ScrollView(.horizontal, showsIndicators: true) {
                let text = Text(code).font(.system(.footnote, design: .monospaced)).foregroundStyle(darkText)
                if onCopy == nil { text.textSelection(.enabled) } else { text }
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(darkSurface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(darkBorder, lineWidth: SelfUITokens.Border.width)
        }
        .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }
}

/// Native multiline code editor.
public struct SelfUICodeEditor: View {
    @Binding public var text: String
    public var placeholder: String
    public var isEnabled: Bool

    @Environment(\.selfUITheme) private var theme

    public init(text: Binding<String>, placeholder: String = "输入代码", isEnabled: Bool = true) {
        _text = text
        self.placeholder = placeholder
        self.isEnabled = isEnabled
    }

    public var body: some View {
        ZStack(alignment: .topLeading) {
            TextEditor(text: $text)
                .font(.system(.body, design: .monospaced))
                .scrollContentBackground(.hidden)
                .disabled(!isEnabled)
            if text.isEmpty {
                Text(placeholder)
                    .font(.system(.body, design: .monospaced))
                    .foregroundStyle(theme.colors.muted)
                    .padding(.horizontal, 5)
                    .padding(.vertical, 8)
                    .allowsHitTesting(false)
            }
        }
        .frame(minHeight: 160)
        .padding(SelfUITokens.Spacing.sm)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native carousel with tab switcher, step controls, and crossfading stage.
public struct SelfUICarousel: View {
    public var items: [SelfUICarouselItem]
    @Binding public var activeID: String
    public var showArrows: Bool

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUICarouselItem], activeID: Binding<String>, showArrows: Bool = true) {
        self.items = items
        _activeID = activeID
        self.showArrows = showArrows
    }

    private var activeIndex: Int {
        items.firstIndex(where: { $0.id == activeID }) ?? 0
    }

    public var body: some View {
        let current = items.indices.contains(activeIndex) ? items[activeIndex] : items.first
        VStack(alignment: .leading, spacing: 0) {
            if !items.isEmpty {
                HStack(spacing: SelfUITokens.Spacing.xs) {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: SelfUITokens.Spacing.xs) {
                            ForEach(items) { item in
                                let selected = item.id == current?.id
                                Button {
                                    withAnimation(.easeInOut(duration: 0.25)) {
                                        activeID = item.id
                                    }
                                } label: {
                                    Text(item.label)
                                        .font(.system(size: SelfUITokens.Typography.small, weight: selected ? .semibold : .regular))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                        .background(
                                            selected ? theme.colors.surface : Color.clear,
                                            in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.small)
                                        )
                                }
                                .buttonStyle(.plain)
                                .foregroundStyle(selected ? theme.colors.ink : theme.colors.muted)
                                .disabled(item.isDisabled)
                            }
                        }
                    }
                    if showArrows && items.count > 1 {
                        Button("‹") {
                            step(-1)
                        }
                        .accessibilityLabel("上一项")
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                        Button("›") {
                            step(1)
                        }
                        .accessibilityLabel("下一项")
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    }
                }
                .padding(.horizontal, SelfUITokens.Spacing.md)
                .padding(.vertical, SelfUITokens.Spacing.sm)
                .background(theme.colors.surfaceSoft)
                Divider().overlay(theme.colors.line)
            }
            if let current {
                current.content
                    .id(current.id)
                    .transition(.opacity)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(SelfUITokens.Spacing.lg)
            }
        }
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
        .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
    }

    private func step(_ delta: Int) {
        guard items.count > 1 else { return }
        let nextIndex = (activeIndex + delta + items.count) % items.count
        guard !items[nextIndex].isDisabled else { return }
        withAnimation(.easeInOut(duration: 0.25)) {
            activeID = items[nextIndex].id
        }
    }
}

/// Native expandable content group.
public struct SelfUICollapse: View {
    public var items: [SelfUICollapseItem]
    @State private var expanded: Set<String>

    public init(items: [SelfUICollapseItem], expanded: Set<String> = []) {
        self.items = items
        _expanded = State(initialValue: expanded)
    }

    public var body: some View {
        VStack(spacing: SelfUITokens.Spacing.xs) {
            ForEach(items) { item in
                DisclosureGroup(
                    isExpanded: Binding(
                        get: { expanded.contains(item.id) },
                        set: { isOpen in
                            if isOpen { expanded.insert(item.id) } else { expanded.remove(item.id) }
                        }
                    )
                ) {
                    item.content.padding(.top, SelfUITokens.Spacing.xs)
                } label: {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(item.title)
                        if let meta = item.meta {
                            Text(meta).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
                .disabled(item.isDisabled)
            }
        }
    }
}

/// Native color swatches with an explicit selection value.
public struct SelfUIColorSwatchGroup: View {
    public var label: String
    public var options: [SelfUIColorOption]
    @Binding public var selectedValue: String?

    @Environment(\.selfUITheme) private var theme

    public init(label: String = "颜色选择", options: [SelfUIColorOption], selectedValue: Binding<String?>) {
        self.label = label
        self.options = options
        _selectedValue = selectedValue
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            Text(label)
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
            HStack(spacing: SelfUITokens.Spacing.sm) {
                ForEach(options) { option in
                    Button {
                        selectedValue = option.id
                    } label: {
                        Circle()
                            .fill(option.color)
                            .frame(width: 28, height: 28)
                            .overlay {
                                Circle().stroke(
                                    selectedValue == option.id ? theme.colors.ink : theme.colors.line,
                                    lineWidth: selectedValue == option.id ? 3 : 1
                                )
                            }
                    }
                    .buttonStyle(.plain)
                    .disabled(option.isDisabled)
                    .accessibilityLabel(option.label)
                }
            }
        }
    }
}

/// Native destructive confirmation alert.
public struct SelfUIConfirmDialog: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var message: String
    public var confirmLabel: String
    public var cancelLabel: String
    public var onConfirm: () -> Void
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(
        isPresented: Binding<Bool>,
        title: String,
        message: String,
        confirmLabel: String = "确认",
        cancelLabel: String = "取消",
        onConfirm: @escaping () -> Void
    ) {
        _isPresented = isPresented
        self.title = title
        self.message = message
        self.confirmLabel = confirmLabel
        self.cancelLabel = cancelLabel
        self.onConfirm = onConfirm
    }

    public var body: some View {
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: title) {
                    Text(message)
                } actions: {
                    SelfUIButton(cancelLabel, variant: .secondary) { isPresented = false }
                        .selfUIPreviewControl("modal-cancel")
                    SelfUIButton(confirmLabel, variant: .danger) { onConfirm(); isPresented = false }
                        .selfUIPreviewControl("modal-confirm")
                }
            }
        } else {
            Color.clear.alert(title, isPresented: $isPresented) {
                Button(confirmLabel, role: .destructive, action: onConfirm)
                Button(cancelLabel, role: .cancel) {}
            } message: {
                Text(message)
            }
        }
    }
}

/// Native copy-to-pasteboard value control.
public struct SelfUICopyValue: View {
    public var label: String
    public var value: String
    public var secret: Bool
    public var onCopy: ((String) -> Void)?

    @Environment(\.selfUITheme) private var theme
    @State private var copied = false

    public init(label: String, value: String, secret: Bool = false, onCopy: ((String) -> Void)? = nil) {
        self.label = label
        self.value = value
        self.secret = secret
        self.onCopy = onCopy
    }

    private var displayedValue: String {
        guard secret else { return value }
        if value.count <= 4 { return String(repeating: "•", count: max(4, value.count)) }
        return String(repeating: "•", count: 14) + value.suffix(4)
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            VStack(alignment: .leading, spacing: 2) {
                if !label.isEmpty {
                    Text(label)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
                let text = Text(displayedValue)
                    .font(.system(size: SelfUITokens.Typography.ui, design: .monospaced))
                    .foregroundStyle(theme.colors.ink)
                if onCopy == nil && !secret { text.textSelection(.enabled) } else { text }
            }
            Spacer(minLength: SelfUITokens.Spacing.sm)
            Button(copied ? "已复制" : "复制") {
                if let onCopy { onCopy(value) } else { selfUICopyToPasteboard(value) }
                copied = true
            }
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
            .selfUIPreviewControl("copy-value")
        }
        .padding(.horizontal, SelfUITokens.Spacing.md)
        .padding(.vertical, SelfUITokens.Spacing.sm)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native table driven by column and row data.
public struct SelfUIDataTable: View {
    public var columns: [SelfUITableColumn]
    public var rows: [SelfUITableRow]

    @Environment(\.selfUITheme) private var theme

    public init(columns: [SelfUITableColumn], rows: [SelfUITableRow]) {
        self.columns = columns
        self.rows = rows
    }

    public var body: some View {
        Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
            GridRow {
                ForEach(columns) { column in
                    Text(column.label)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .semibold))
                        .foregroundStyle(theme.colors.muted)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.horizontal, SelfUITokens.Spacing.md)
                        .padding(.vertical, 10)
                }
            }
            .background(theme.colors.surfaceSoft)
            ForEach(Array(rows.enumerated()), id: \.element.id) { index, row in
                Divider().overlay(theme.colors.line)
                GridRow {
                    ForEach(columns) { column in
                        Text(row.values[column.id] ?? "")
                            .font(.system(size: SelfUITokens.Typography.ui))
                            .foregroundStyle(theme.colors.ink)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, SelfUITokens.Spacing.md)
                            .padding(.vertical, 10)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity)
        .background(theme.colors.surface)
        .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native calendar date picker.
public struct SelfUIDateField: View {
    public var label: String?
    @Binding public var value: Date
    public var initialOpen: Bool
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(label: String? = nil, value: Binding<Date>, initialOpen: Bool = false) {
        self.label = label
        _value = value
        self.initialOpen = initialOpen
    }

    public var body: some View {
        if confinesPreview {
            SelfUIConfinedDatePicker(label: label ?? "日期", value: $value, initialOpen: initialOpen)
        } else if let label {
            DatePicker(label, selection: $value, displayedComponents: .date)
                .frame(minHeight: SelfUITokens.Size.touchTarget)
        } else {
            DatePicker("日期", selection: $value, displayedComponents: .date)
                .labelsHidden()
                .frame(minHeight: SelfUITokens.Size.touchTarget)
        }
    }
}

/// Native modal content container.
public struct SelfUIDialog<DialogContent: View>: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var content: DialogContent
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(isPresented: Binding<Bool>, title: String, @ViewBuilder content: () -> DialogContent) {
        _isPresented = isPresented
        self.title = title
        self.content = content()
    }

    public var body: some View {
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: title) {
                    content
                } actions: {
                    Button("关闭") { isPresented = false }
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .selfUIPreviewControl("modal-close")
                }
            }
        } else {
            Color.clear.sheet(isPresented: $isPresented) {
                NavigationStack {
                    ScrollView {
                        content.padding(SelfUITokens.Spacing.xl)
                    }
                    .navigationTitle(title)
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button("关闭") { isPresented = false }
                        }
                    }
                }
            }
        }
    }
}
