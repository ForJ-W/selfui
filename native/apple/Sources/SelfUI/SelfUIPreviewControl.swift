import SwiftUI
import CoreGraphics
import Foundation

// An opt-in bridge for the Lab's private capture surface. Regular applications
// never track these bounds; no global input or accessibility privileges are used.
@_spi(Preview) public enum SelfUIPreviewSurface {
    public static let space = "SelfUIPreviewContent"
}

@_spi(Preview) public struct SelfUIPreviewControlBounds: PreferenceKey {
    public static let defaultValue: [String: CGRect] = [:]

    public static func reduce(value: inout [String: CGRect], nextValue: () -> [String: CGRect]) {
        value.merge(nextValue(), uniquingKeysWith: { _, new in new })
    }
}

private struct SelfUIPreviewTrackingKey: EnvironmentKey {
    static let defaultValue = false
}

private struct SelfUIPreviewLayerKey: EnvironmentKey {
    static let defaultValue = false
}

private struct SelfUIPreviewFocusKey: EnvironmentKey {
    static let defaultValue: String? = nil
}

extension EnvironmentValues {
    @_spi(Preview) public var selfUITracksPreviewControls: Bool {
        get { self[SelfUIPreviewTrackingKey.self] }
        set { self[SelfUIPreviewTrackingKey.self] = newValue }
    }

    fileprivate var selfUIPreviewModalLayer: Bool {
        get { self[SelfUIPreviewLayerKey.self] }
        set { self[SelfUIPreviewLayerKey.self] = newValue }
    }

    @_spi(Preview) public var selfUIPreviewFocusedField: String? {
        get { self[SelfUIPreviewFocusKey.self] }
        set { self[SelfUIPreviewFocusKey.self] = newValue }
    }
}

private struct SelfUIPreviewControl: ViewModifier {
    @Environment(\.selfUITracksPreviewControls) private var tracksControls
    let id: String

    func body(content: Content) -> some View {
        content.background {
            if tracksControls {
                GeometryReader { geometry in
                    Color.clear.preference(
                        key: SelfUIPreviewControlBounds.self,
                        value: [id: geometry.frame(in: .named(SelfUIPreviewSurface.space))]
                    )
                }
                .allowsHitTesting(false)
            }
        }
    }
}

extension View {
    @_spi(Preview) @MainActor public func selfUIPreviewControl(_ id: String) -> some View {
        modifier(SelfUIPreviewControl(id: id))
    }
}

// These closures are supplied by the native controls on the captured surface.
// The bridge can only invoke their explicit actions, not synthesize OS input.
@_spi(Preview) public struct SelfUIPreviewInteraction {
    public let id: String
    public let bounds: CGRect
    public let isModal: Bool
    public let activate: (@MainActor () -> Void)?
    public let text: Binding<String>?
    public let allowsLineBreak: Bool
    public let submit: (@MainActor () -> Void)?
}

@_spi(Preview) public struct SelfUIPreviewInteractions: PreferenceKey {
    public static var defaultValue: [SelfUIPreviewInteraction] { [] }

    public static func reduce(value: inout [SelfUIPreviewInteraction], nextValue: () -> [SelfUIPreviewInteraction]) {
        value.append(contentsOf: nextValue())
    }
}

private struct SelfUIPreviewInteractionRegion: ViewModifier {
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.selfUITracksPreviewControls) private var tracksControls
    @Environment(\.selfUIPreviewModalLayer) private var isModal
    @Environment(\.selfUIPreviewFocusedField) private var focus
    @Environment(\.selfUITheme) private var theme
    let id: String
    var activate: (@MainActor () -> Void)? = nil
    var text: Binding<String>? = nil
    var allowsLineBreak = false
    var submit: (@MainActor () -> Void)? = nil

    func body(content: Content) -> some View {
        content.background {
            if tracksControls {
                GeometryReader { geometry in
                    Color.clear.preference(key: SelfUIPreviewInteractions.self, value: [
                        SelfUIPreviewInteraction(id: id, bounds: geometry.frame(in: .named(SelfUIPreviewSurface.space)),
                            isModal: isModal, activate: isEnabled ? activate : nil, text: isEnabled ? text : nil,
                            allowsLineBreak: allowsLineBreak, submit: isEnabled ? submit : nil),
                    ])
                }
                .allowsHitTesting(false)
            }
        }
        .overlay {
            if tracksControls && isEnabled && text != nil && focus == id {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(theme.colors.accent, lineWidth: 1)
                    .allowsHitTesting(false)
            }
        }
    }
}

extension View {
    @_spi(Preview) @MainActor public func selfUIPreviewAction(_ id: String, enabled: Bool = true,
                                                               _ action: @escaping @MainActor () -> Void) -> some View {
        modifier(SelfUIPreviewInteractionRegion(id: id, activate: enabled ? action : nil))
    }

    @_spi(Preview) @MainActor public func selfUIPreviewEditor(_ id: String, text: Binding<String>?,
                                                               allowsLineBreak: Bool = false,
                                                               submit: (@MainActor () -> Void)? = nil) -> some View {
        modifier(SelfUIPreviewInteractionRegion(id: id, text: text, allowsLineBreak: allowsLineBreak, submit: submit))
    }
}

/// SwiftUI overlay scoped to the captured preview view. System presentations
/// (.sheet/.alert) may be outside the bitmap host on either Apple platform.
struct SelfUIConfinedModal<Body: View, Actions: View>: View {
    @Environment(\.selfUITheme) private var theme
    let title: String
    let description: String?
    let content: Body
    let actions: Actions
    let tracksInput: Bool

    init(title: String, description: String? = nil, tracksInput: Bool = false, @ViewBuilder content: () -> Body, @ViewBuilder actions: () -> Actions) {
        self.title = title
        self.description = description
        self.content = content()
        self.actions = actions()
        self.tracksInput = tracksInput
    }

    var body: some View {
        ZStack {
            Color.black.opacity(0.42).accessibilityHidden(true)
                .background {
                    if tracksInput {
                        Color.clear.modifier(SelfUIPreviewInteractionRegion(id: "modal-scrim"))
                    }
                }
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.title3.bold())
                        .accessibilityAddTraits(.isHeader)
                    if let description, !description.isEmpty {
                        Text(description)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                }
                .padding(.horizontal, SelfUITokens.Spacing.xl)
                .padding(.vertical, SelfUITokens.Spacing.md)
                Divider().overlay(theme.colors.line)
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    content
                }
                .padding(SelfUITokens.Spacing.xl)
                Divider().overlay(theme.colors.line)
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Spacer(minLength: 0)
                    actions
                }
                .padding(.horizontal, SelfUITokens.Spacing.xl)
                .padding(.vertical, SelfUITokens.Spacing.md)
            }
            .foregroundStyle(theme.colors.ink)
            .frame(maxWidth: 380, alignment: .leading)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 16))
            .overlay {
                RoundedRectangle(cornerRadius: 16)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
            .padding(SelfUITokens.Spacing.md)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .environment(\.selfUIPreviewModalLayer, tracksInput)
    }
}

/// The preview host cannot capture detached system menus. Keep the same
/// bound choices and native buttons on its surface, without changing Picker
/// or Menu presentation in regular applications.
struct SelfUIConfinedOptions<Options: View>: View {
    @Environment(\.selfUITheme) private var theme
    @State private var isOpen: Bool
    let id: String
    let title: String
    let systemImage: String
    let showsLabel: Bool
    let options: (Binding<Bool>) -> Options

    init(id: String, title: String, systemImage: String = "chevron.up.chevron.down",
         showsLabel: Bool = true,
         initialOpen: Bool = false,
         @ViewBuilder options: @escaping (Binding<Bool>) -> Options) {
        self.id = id
        self.title = title
        self.systemImage = systemImage
        self.showsLabel = showsLabel
        self.options = options
        _isOpen = State(initialValue: initialOpen)
    }

    var body: some View {
        VStack(alignment: showsLabel ? .leading : .trailing, spacing: SelfUITokens.Spacing.xs) {
            if showsLabel {
                Button(action: toggle) {
                    Label(title, systemImage: systemImage)
                }
                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                .accessibilityValue(isOpen ? "已展开" : "已收起")
                .selfUIPreviewAction("options:\(id)", toggle)
            } else {
                Button(action: toggle) {
                    Image(systemName: systemImage)
                        .font(.system(size: 15, weight: .medium))
                        .foregroundStyle(theme.colors.muted)
                        .frame(width: 32, height: 32)
                        .contentShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(title)
                .accessibilityValue(isOpen ? "已展开" : "已收起")
                .selfUIPreviewAction("options:\(id)", toggle)
            }
            if isOpen {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) { options($isOpen) }
                    .padding(SelfUITokens.Spacing.sm)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .overlay {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
            }
        }
    }

    private func toggle() { isOpen.toggle() }
}

struct SelfUIConfinedSelect: View {
    @Environment(\.selfUITheme) private var theme
    @State private var isOpen: Bool
    let label: String
    let options: [SelfUISelectOption]
    @Binding var selection: String?
    let placeholder: String
    let compact: Bool
    let icon: SelfUIIconKind?
    let borderless: Bool
    let showChevron: Bool
    let secondaryLabel: String?

    init(
        label: String,
        options: [SelfUISelectOption],
        selection: Binding<String?>,
        placeholder: String = "请选择",
        compact: Bool = false,
        initialOpen: Bool = false,
        icon: SelfUIIconKind? = nil,
        borderless: Bool = false,
        showChevron: Bool = true,
        secondaryLabel: String? = nil
    ) {
        self.label = label
        self.options = options
        _selection = selection
        self.placeholder = placeholder
        self.compact = compact
        _isOpen = State(initialValue: initialOpen)
        self.icon = icon
        self.borderless = borderless
        self.showChevron = showChevron
        self.secondaryLabel = secondaryLabel
    }

    var body: some View {
        let selectedLabel = options.first(where: { $0.id == selection })?.label ?? placeholder
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if !compact && !label.isEmpty {
                Text(label)
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                    .foregroundStyle(theme.colors.ink)
            }
            Button(action: { isOpen.toggle() }) {
                HStack(spacing: borderless ? 4 : SelfUITokens.Spacing.sm) {
                    if let icon {
                        SelfUIIcon(kind: icon, color: theme.colors.muted, size: 14)
                    }
                    Text(selectedLabel)
                        .font(.system(size: SelfUITokens.Typography.ui, weight: secondaryLabel != nil ? .medium : .regular))
                        .foregroundStyle(selection == nil ? theme.colors.muted : theme.colors.ink)
                        .lineLimit(1)
                    if let secondaryLabel, !secondaryLabel.isEmpty {
                        Text(secondaryLabel)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                            .lineLimit(1)
                    }
                    if !compact { Spacer(minLength: SelfUITokens.Spacing.sm) }
                    if showChevron {
                        Image(systemName: "chevron.down")
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(theme.colors.muted)
                    }
                }
                .padding(.horizontal, borderless ? 6 : 12)
                .frame(maxWidth: compact ? nil : .infinity, minHeight: borderless ? 30 : (compact ? 36 : SelfUITokens.Size.controlDefault), alignment: .leading)
                .background(borderless ? (isOpen ? theme.colors.surfaceSoft : Color.clear) : theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    if !borderless {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                            .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                    }
                }
            }
            .buttonStyle(.plain)
            .accessibilityLabel(label.isEmpty ? selectedLabel : label)
            .accessibilityValue(isOpen ? "已展开" : "已收起")
            .selfUIPreviewAction("options:select:\(label)") { isOpen.toggle() }
            if isOpen {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                    ForEach(options) { option in
                        let isSelected = option.id == selection
                        Button {
                            selection = option.id
                            isOpen = false
                        } label: {
                            HStack(spacing: SelfUITokens.Spacing.sm) {
                                Text(option.label)
                                    .font(.system(size: SelfUITokens.Typography.ui, weight: isSelected ? .semibold : .regular))
                                    .foregroundStyle(option.isDisabled ? theme.colors.muted : theme.colors.ink)
                                Spacer(minLength: SelfUITokens.Spacing.sm)
                                if isSelected {
                                    Image(systemName: "checkmark")
                                        .font(.system(size: 12, weight: .semibold))
                                        .foregroundStyle(theme.colors.accent)
                                }
                            }
                            .padding(.horizontal, SelfUITokens.Spacing.sm)
                            .padding(.vertical, 6)
                            .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.controlDefault, alignment: .leading)
                            .background(isSelected ? theme.colors.accentSoft : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.small))
                        }
                        .buttonStyle(.plain)
                        .disabled(option.isDisabled)
                        .selfUIPreviewAction("option:\(label):\(option.id)", enabled: !option.isDisabled) {
                            selection = option.id
                            isOpen = false
                        }
                    }
                }
                .padding(SelfUITokens.Spacing.xs)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
            }
        }
    }
}

/// Calendar using SwiftUI controls inside the capture surface. A regular
/// DateField still uses the platform DatePicker and its system presentation.
struct SelfUIConfinedDatePicker: View {
    @Environment(\.calendar) private var calendar
    @Environment(\.selfUITheme) private var theme
    @State private var shownMonth: Date?
    @State private var isOpen: Bool
    let label: String
    @Binding var value: Date

    init(label: String, value: Binding<Date>, initialOpen: Bool = false) {
        self.label = label
        _value = value
        _isOpen = State(initialValue: initialOpen)
    }

    private var start: Date { calendar.dateInterval(of: .month, for: shownMonth ?? value)?.start ?? value }
    private var offset: Int { (calendar.component(.weekday, from: start) - calendar.firstWeekday + 7) % 7 }
    private var dayCount: Int { calendar.range(of: .day, in: .month, for: start)?.count ?? 1 }
    private var formattedDate: String {
        let components = calendar.dateComponents([.year, .month, .day], from: value)
        return String(format: "%04d-%02d-%02d", components.year ?? 0, components.month ?? 0, components.day ?? 0)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if !label.isEmpty {
                Text(label)
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                    .foregroundStyle(theme.colors.ink)
            }
            Button(action: { isOpen.toggle() }) {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Text(formattedDate)
                        .font(.system(size: SelfUITokens.Typography.ui))
                        .foregroundStyle(theme.colors.ink)
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    Image(systemName: "calendar")
                        .font(.system(size: 13))
                        .foregroundStyle(theme.colors.muted)
                }
                .padding(.horizontal, 12)
                .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.controlDefault, alignment: .leading)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                }
            }
            .buttonStyle(.plain)
            .accessibilityValue(isOpen ? "已展开" : "已收起")
            .selfUIPreviewAction("options:date:\(label)") { isOpen.toggle() }
            if isOpen {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                    HStack {
                        Button("上个月") { shift(by: -1) }
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .selfUIPreviewAction("date:previous-month") { shift(by: -1) }
                        Spacer(minLength: 0)
                        Text(start.formatted(.dateTime.year().month(.wide)))
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                            .foregroundStyle(theme.colors.ink)
                            .accessibilityAddTraits(.isHeader)
                        Spacer(minLength: 0)
                        Button("下个月") { shift(by: 1) }
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .selfUIPreviewAction("date:next-month") { shift(by: 1) }
                    }
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 7), spacing: 2) {
                        ForEach(0..<7) { index in
                            Text(calendar.veryShortStandaloneWeekdaySymbols[(calendar.firstWeekday - 1 + index) % 7])
                                .font(.caption).foregroundStyle(theme.colors.muted)
                        }
                        ForEach(0..<(offset + dayCount), id: \.self) { cell in
                            if cell < offset {
                                Color.clear.frame(height: SelfUITokens.Size.touchTarget).accessibilityHidden(true)
                            } else if let day = calendar.date(byAdding: .day, value: cell - offset, to: start) {
                                let selected = calendar.isDate(day, inSameDayAs: value)
                                Button {
                                    value = day
                                    shownMonth = nil
                                    isOpen = false
                                } label: {
                                    Text(verbatim: "\(calendar.component(.day, from: day))")
                                        .font(.system(size: SelfUITokens.Typography.small, weight: selected ? .semibold : .regular))
                                        .foregroundStyle(selected ? theme.colors.onAccent : theme.colors.ink)
                                        .frame(maxWidth: .infinity, minHeight: 36)
                                        .background(selected ? theme.colors.accent : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                                }
                                .buttonStyle(.plain)
                                .accessibilityLabel(day.formatted(date: .complete, time: .omitted))
                                .accessibilityAddTraits(selected ? .isSelected : [])
                                .selfUIPreviewAction("date:day:\(cell)") {
                                    value = day
                                    shownMonth = nil
                                    isOpen = false
                                }
                            }
                        }
                    }
                }
                .padding(SelfUITokens.Spacing.sm)
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            }
        }
    }

    private func shift(by months: Int) {
        shownMonth = calendar.date(byAdding: .month, value: months, to: start)
    }
}
