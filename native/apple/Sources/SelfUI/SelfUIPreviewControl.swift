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
    func selfUIPreviewControl(_ id: String) -> some View {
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
    let content: Body
    let actions: Actions
    let tracksInput: Bool

    init(title: String, tracksInput: Bool = false, @ViewBuilder content: () -> Body, @ViewBuilder actions: () -> Actions) {
        self.title = title
        self.content = content()
        self.actions = actions()
        self.tracksInput = tracksInput
    }

    var body: some View {
        ZStack {
            Color.black.opacity(0.32).accessibilityHidden(true)
                .background {
                    if tracksInput {
                        Color.clear.modifier(SelfUIPreviewInteractionRegion(id: "modal-scrim"))
                    }
                }
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                Text(title).font(.title3.bold()).accessibilityAddTraits(.isHeader)
                content
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Spacer(minLength: 0)
                    actions
                }
            }
            .foregroundStyle(theme.colors.ink)
            .padding(SelfUITokens.Spacing.xl)
            .frame(maxWidth: 360, alignment: .leading)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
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
    @State private var isOpen = false
    let id: String
    let title: String
    let systemImage: String
    let options: (Binding<Bool>) -> Options

    init(id: String, title: String, systemImage: String = "chevron.up.chevron.down",
         @ViewBuilder options: @escaping (Binding<Bool>) -> Options) {
        self.id = id
        self.title = title
        self.systemImage = systemImage
        self.options = options
    }

    var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            Button(action: toggle) {
                Label(title, systemImage: systemImage)
                    .frame(minHeight: SelfUITokens.Size.touchTarget)
            }
            .buttonStyle(.bordered)
            .accessibilityValue(isOpen ? "已展开" : "已收起")
            .selfUIPreviewAction("options:\(id)", toggle)
            if isOpen {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) { options($isOpen) }
                    .padding(SelfUITokens.Spacing.sm)
                    .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            }
        }
    }

    private func toggle() { isOpen.toggle() }
}

struct SelfUIConfinedSelect: View {
    let label: String
    let options: [SelfUISelectOption]
    @Binding var selection: String?
    var placeholder = "请选择"

    var body: some View {
        let selectedLabel = options.first(where: { $0.id == selection })?.label ?? placeholder
        SelfUIConfinedOptions(id: "select:\(label)", title: "\(label)：\(selectedLabel)") { isOpen in
            ForEach(options) { option in
                Button {
                    selection = option.id
                    isOpen.wrappedValue = false
                } label: {
                    if option.id == selection { Label(option.label, systemImage: "checkmark") }
                    else { Text(option.label) }
                }
                .buttonStyle(.bordered)
                .frame(minHeight: SelfUITokens.Size.touchTarget, alignment: .leading)
                .disabled(option.isDisabled)
                .selfUIPreviewAction("option:\(label):\(option.id)", enabled: !option.isDisabled) {
                    selection = option.id
                    isOpen.wrappedValue = false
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
    let label: String
    @Binding var value: Date

    private var start: Date { calendar.dateInterval(of: .month, for: shownMonth ?? value)?.start ?? value }
    private var offset: Int { (calendar.component(.weekday, from: start) - calendar.firstWeekday + 7) % 7 }
    private var dayCount: Int { calendar.range(of: .day, in: .month, for: start)?.count ?? 1 }

    var body: some View {
        SelfUIConfinedOptions(id: "date:\(label)", title: "\(label)：\(value.formatted(date: .abbreviated, time: .omitted))",
            systemImage: "calendar") { open in
                HStack {
                    Button("上个月") { shift(by: -1) }.buttonStyle(.bordered)
                        .selfUIPreviewAction("date:previous-month") { shift(by: -1) }
                    Spacer(minLength: 0)
                    Text(start.formatted(.dateTime.year().month(.wide))).accessibilityAddTraits(.isHeader)
                    Spacer(minLength: 0)
                    Button("下个月") { shift(by: 1) }.buttonStyle(.bordered)
                        .selfUIPreviewAction("date:next-month") { shift(by: 1) }
                }
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 2), count: 7), spacing: 2) {
                    ForEach(0..<7) { index in
                        Text(calendar.veryShortStandaloneWeekdaySymbols[(calendar.firstWeekday - 1 + index) % 7])
                            .font(.caption).foregroundStyle(theme.colors.muted)
                    }
                    ForEach(0..<(offset + dayCount)) { cell in
                        if cell < offset {
                            Color.clear.frame(height: SelfUITokens.Size.touchTarget).accessibilityHidden(true)
                        } else if let day = calendar.date(byAdding: .day, value: cell - offset, to: start) {
                            let selected = calendar.isDate(day, inSameDayAs: value)
                            SelfUIButton(String(calendar.component(.day, from: day)), variant: selected ? .primary : .ghost) {
                                value = day
                                shownMonth = nil
                                open.wrappedValue = false
                            }
                                .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.touchTarget)
                                .accessibilityLabel(day.formatted(date: .complete, time: .omitted))
                                .accessibilityAddTraits(selected ? .isSelected : [])
                                .selfUIPreviewAction("date:day:\(cell)") {
                                    value = day
                                    shownMonth = nil
                                    open.wrappedValue = false
                                }
                        }
                    }
                }
            }
    }

    private func shift(by months: Int) {
        shownMonth = calendar.date(byAdding: .month, value: months, to: start)
    }
}
