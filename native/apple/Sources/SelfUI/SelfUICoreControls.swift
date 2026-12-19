import SwiftUI
import Foundation
import UniformTypeIdentifiers
#if os(macOS)
import AppKit
#endif

/// Native disclosure section.
public struct SelfUIDisclosure: View {
    @Binding public var isExpanded: Bool
    public var title: String
    public var content: AnyView

    @Environment(\.selfUITheme) private var theme

    public init<Content: View>(title: String, isExpanded: Binding<Bool>, @ViewBuilder content: () -> Content) {
        self.title = title
        _isExpanded = isExpanded
        self.content = AnyView(content())
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                isExpanded.toggle()
            } label: {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                        .foregroundStyle(theme.colors.ink)
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    SelfUIIcon(
                        kind: isExpanded ? .chevronUp : .chevronDown,
                        label: isExpanded ? "收起" : "展开",
                        color: theme.colors.muted,
                        size: 14
                    )
                }
                .contentShape(Rectangle())
                .padding(.vertical, SelfUITokens.Spacing.xs)
            }
            .buttonStyle(.plain)
            if isExpanded {
                content.padding(.top, SelfUITokens.Spacing.xs)
            }
        }
    }
}

/// Native empty state with an optional recovery action.
public struct SelfUIEmptyState: View {
    public var title: String
    public var message: String?
    public var systemImage: String
    public var actionLabel: String?
    public var actionVariant: SelfUIButtonVariant
    public var actionIcon: SelfUIIconKind?
    public var action: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        message: String? = nil,
        systemImage: String = "tray",
        actionLabel: String? = nil,
        actionVariant: SelfUIButtonVariant = .secondary,
        actionIcon: SelfUIIconKind? = nil,
        action: (() -> Void)? = nil
    ) {
        self.title = title
        self.message = message
        self.systemImage = systemImage
        self.actionLabel = actionLabel
        self.actionVariant = actionVariant
        self.actionIcon = actionIcon
        self.action = action
    }

    public var body: some View {
        VStack(spacing: SelfUITokens.Spacing.md) {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                .fill(theme.colors.surfaceSoft)
                .frame(width: 48, height: 48)
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
                .overlay {
                    SelfUIIcon(systemImage: systemImage, label: title, color: theme.colors.muted, size: 20)
                }
            Text(title)
                .font(.system(size: SelfUITokens.Typography.heading, weight: selfUIFontWeight(SelfUITokens.Weight.heading)))
                .foregroundStyle(theme.colors.ink)
            if let message {
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.body))
                    .foregroundStyle(theme.colors.muted)
                    .multilineTextAlignment(.center)
            }
            if let actionLabel, let action {
                SelfUIButton(actionLabel, variant: actionVariant, leadingIcon: actionIcon, action: action)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(SelfUITokens.Spacing.xl)
    }
}

/// Native error notice.
public struct SelfUIErrorNotice: View {
    public var message: String
    public var retryLabel: String?
    public var retry: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(message: String, retryLabel: String = "重试", retry: (() -> Void)? = nil) {
        self.message = message
        self.retryLabel = retryLabel
        self.retry = retry
    }

    public var body: some View {
        SelfUIInlineAlert(title: "暂时无法加载", message: message, tone: .danger) {
            if let retry, let retryLabel {
                Button(retryLabel, action: retry)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                    .selfUIPreviewControl("core-retry")
            }
        }
    }
}

/// Native labelled content field.
public struct SelfUIField<Content: View>: View {
    public var label: String
    public var hint: String?
    public var error: String?
    public var isRequired: Bool
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(
        label: String,
        hint: String? = nil,
        error: String? = nil,
        isRequired: Bool = false,
        @ViewBuilder content: () -> Content
    ) {
        self.label = label
        self.hint = hint
        self.error = error
        self.isRequired = isRequired
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            Text(isRequired ? "\(label) *" : label)
                .font(.system(size: SelfUITokens.Typography.label, weight: .medium))
                .foregroundStyle(theme.colors.ink)
            content
            if let helper = error ?? hint {
                Text(helper)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(error == nil ? theme.colors.muted : theme.colors.danger)
            }
        }
    }
}

/// Native file picker and drag destination.
public struct SelfUIFileDropzone: View {
    public var title: String
    public var description: String
    public var actionLabel: String?
    public var allowsMultipleSelection: Bool
    public var allowedContentTypes: [UTType]
    public var onFiles: ([URL]) -> Void

    @Environment(\.selfUITheme) private var theme
    @State private var isTargeted = false
    @State private var isImporterPresented = false

    public init(
        title: String = "选择或拖入文件",
        description: String = "PDF、图片、文本或其他文档",
        actionLabel: String? = nil,
        allowsMultipleSelection: Bool = true,
        allowedContentTypes: [UTType] = [.item],
        onFiles: @escaping ([URL]) -> Void
    ) {
        self.title = title
        self.description = description
        self.actionLabel = actionLabel
        self.allowsMultipleSelection = allowsMultipleSelection
        self.allowedContentTypes = allowedContentTypes
        self.onFiles = onFiles
    }

    public var body: some View {
        Button {
            isImporterPresented = true
        } label: {
            VStack(spacing: SelfUITokens.Spacing.sm) {
                if actionLabel != nil || description.isEmpty {
                    let buttonTitle = actionLabel ?? title
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .upload, label: buttonTitle, color: theme.colors.ink, size: 14)
                        Text(buttonTitle)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .overlay {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                            .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                    }
                } else {
                    Circle()
                        .fill(theme.colors.surface)
                        .frame(width: 40, height: 40)
                        .overlay { Circle().stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width) }
                        .overlay { SelfUIIcon(kind: .upload, label: title, color: theme.colors.ink, size: 18) }
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.ui, weight: selfUIFontWeight(SelfUITokens.Weight.label)))
                        .foregroundStyle(theme.colors.ink)
                    Text(description)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            .frame(maxWidth: .infinity, minHeight: actionLabel == nil ? 132 : 84)
            .padding(actionLabel == nil ? SelfUITokens.Spacing.lg : SelfUITokens.Spacing.md)
            .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                    .stroke(
                        isTargeted ? theme.colors.accent : theme.colors.lineStrong,
                        style: StrokeStyle(lineWidth: 1.5, dash: [5, 4])
                    )
            }
        }
        .buttonStyle(.plain)
        .fileImporter(
            isPresented: $isImporterPresented,
            allowedContentTypes: allowedContentTypes,
            allowsMultipleSelection: allowsMultipleSelection
        ) { result in
            if case let .success(urls) = result { onFiles(urls) }
        }
        .dropDestination(for: URL.self) { urls, _ in
            onFiles(urls)
            return true
        } isTargeted: {
            isTargeted = $0
        }
    }
}

/// Native labelled file picker.
public struct SelfUIFilePicker: View {
    public var label: String
    public var allowsMultipleSelection: Bool
    public var allowedContentTypes: [UTType]
    public var onFiles: ([URL]) -> Void

    @State private var isPresented = false
    @Environment(\.selfUITheme) private var theme

    public init(
        label: String = "选择文件",
        allowsMultipleSelection: Bool = false,
        allowedContentTypes: [UTType] = [.item],
        onFiles: @escaping ([URL]) -> Void
    ) {
        self.label = label
        self.allowsMultipleSelection = allowsMultipleSelection
        self.allowedContentTypes = allowedContentTypes
        self.onFiles = onFiles
    }

    public var body: some View {
        SelfUIButton(label, variant: .secondary, leadingIcon: .upload) { isPresented = true }
            .fileImporter(
                isPresented: $isPresented,
                allowedContentTypes: allowedContentTypes,
                allowsMultipleSelection: allowsMultipleSelection
            ) { result in
                if case let .success(urls) = result { onFiles(urls) }
            }
    }
}

/// Native gradient heading.
public struct SelfUIGradientText: View {
    public var text: String

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String) {
        self.text = text
    }

    public var body: some View {
        Text(text)
            .font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
            .foregroundStyle(LinearGradient(
                colors: [theme.colors.ink, theme.colors.success],
                startPoint: .leading,
                endPoint: .trailing
            ))
            .accessibilityAddTraits(.isHeader)
    }
}

/// Native SF Symbol with an accessibility label.
public struct SelfUIIcon: View {
    public var systemImage: String
    public var label: String
    public var color: Color?
    public var size: CGFloat
    public var weight: Font.Weight

    @Environment(\.selfUITheme) private var theme

    public init(
        systemImage: String,
        label: String,
        color: Color? = nil,
        size: CGFloat = SelfUITokens.Size.icon,
        weight: Font.Weight = .medium
    ) {
        self.systemImage = systemImage
        self.label = label
        self.color = color
        self.size = size
        self.weight = weight
    }

    public init(
        kind: SelfUIIconKind,
        label: String = "",
        color: Color? = nil,
        size: CGFloat = SelfUITokens.Size.icon,
        weight: Font.Weight = .medium
    ) {
        self.systemImage = kind.systemName
        self.label = label
        self.color = color
        self.size = size
        self.weight = weight
    }

    public var body: some View {
        Image(systemName: systemImage)
            .font(.system(size: size, weight: weight))
            .foregroundStyle(color ?? theme.colors.ink)
            .accessibilityLabel(label)
    }
}

/// Native image viewer presented as a sheet.
public struct SelfUIImageViewer: View {
    public var image: Image
    public var label: String
    public var triggerLabel: String?
    public var modalTitle: String?
    private var customContent: AnyView?

    @State private var isPresented: Bool
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        image: Image,
        label: String = "图像",
        initialPresented: Bool = false,
        triggerLabel: String? = nil,
        modalTitle: String? = nil
    ) {
        self.image = image
        self.label = label
        self.triggerLabel = triggerLabel
        self.modalTitle = modalTitle
        self.customContent = nil
        _isPresented = State(initialValue: initialPresented)
    }

    public init<Content: View>(
        label: String = "图像",
        initialPresented: Bool = false,
        triggerLabel: String? = nil,
        modalTitle: String? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.image = Image(systemName: "photo")
        self.label = label
        self.triggerLabel = triggerLabel
        self.modalTitle = modalTitle
        self.customContent = AnyView(content())
        _isPresented = State(initialValue: initialPresented)
    }

    public var body: some View {
        let resolvedTitle = modalTitle ?? label
        ZStack {
            if let triggerLabel, !triggerLabel.isEmpty {
                SelfUIButton(triggerLabel, variant: .secondary) {
                    isPresented = true
                }
            } else {
                Button {
                    isPresented = true
                } label: {
                    Group {
                        if let customContent {
                            customContent
                        } else {
                            image
                                .resizable()
                                .scaledToFit()
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: 360)
                    .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                }
                .buttonStyle(.plain)
                .accessibilityLabel(label)
            }
            if confinesPreview && isPresented {
                SelfUIConfinedModal(title: resolvedTitle) {
                    if let customContent {
                        customContent
                    } else {
                        image
                            .resizable()
                            .scaledToFit()
                            .frame(maxWidth: .infinity, maxHeight: 240)
                    }
                } actions: {
                    SelfUIButton("关闭", variant: .secondary) { isPresented = false }
                }
            }
        }
        .sheet(isPresented: Binding(get: { !confinesPreview && isPresented }, set: { isPresented = $0 })) {
            NavigationStack {
                ScrollView([.horizontal, .vertical]) {
                    Group {
                        if let customContent {
                            customContent
                        } else {
                            image.resizable().scaledToFit()
                        }
                    }
                    .padding(SelfUITokens.Spacing.xl)
                }
                .navigationTitle(resolvedTitle)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("关闭") { isPresented = false }
                    }
                }
            }
        }
    }
}

/// Lazily rendered host-provided rows with an explicit load-more callback.
public struct SelfUIInfiniteList<Item: Identifiable, Row: View>: View {
    public var items: [Item]
    public var isLoading: Bool
    public var loadMore: (() -> Void)?
    public var row: (Item) -> Row

    public init(
        items: [Item],
        isLoading: Bool = false,
        loadMore: (() -> Void)? = nil,
        @ViewBuilder row: @escaping (Item) -> Row
    ) {
        self.items = items
        self.isLoading = isLoading
        self.loadMore = loadMore
        self.row = row
    }

    public var body: some View {
        LazyVStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            ForEach(items) { item in
                row(item)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .onAppear {
                        if item.id == items.last?.id { loadMore?() }
                    }
            }
            if isLoading {
                ProgressView().frame(maxWidth: .infinity).padding(SelfUITokens.Spacing.md)
            }
        }
    }
}

/// Native inline alert with a semantic tone.
public struct SelfUIInlineAlert<ActionContent: View>: View {
    public var title: String?
    public var message: String
    public var tone: SelfUITone
    public var action: ActionContent

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String? = nil,
        message: String,
        tone: SelfUITone = .info,
        @ViewBuilder action: () -> ActionContent
    ) {
        self.title = title
        self.message = message
        self.tone = tone
        self.action = action()
    }

    private var toneIconKind: SelfUIIconKind {
        switch tone {
        case .danger: return .circleAlert
        case .warning: return .triangleAlert
        case .success: return .circleCheckBig
        default: return .info
        }
    }

    public var body: some View {
        HStack(alignment: .top, spacing: SelfUITokens.Spacing.sm) {
            SelfUIIcon(kind: toneIconKind, label: title ?? message, color: selfUIToneColor(tone, theme: theme), size: 16)
                .padding(.top, 2)
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xxs) {
                if let title {
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                        .foregroundStyle(selfUIToneColor(tone, theme: theme))
                }
                Text(message)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.ink)
            }
            Spacer(minLength: SelfUITokens.Spacing.sm)
            action
        }
        .padding(SelfUITokens.Spacing.md)
        .background(selfUIToneSurface(tone, theme: theme), in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }
}

public extension SelfUIInlineAlert where ActionContent == EmptyView {
    init(title: String? = nil, message: String, tone: SelfUITone = .info) {
        self.init(title: title, message: message, tone: tone) { EmptyView() }
    }
}

/// Bare native text input for custom compositions.
public struct SelfUIInput: View {
    @Binding public var text: String
    public var placeholder: String
    public var isSecure: Bool
    public var isEnabled: Bool

    @Environment(\.selfUITheme) private var theme

    public init(text: Binding<String>, placeholder: String = "", isSecure: Bool = false, isEnabled: Bool = true) {
        _text = text
        self.placeholder = placeholder
        self.isSecure = isSecure
        self.isEnabled = isEnabled
    }

    public var body: some View {
        Group {
            if isSecure {
                SecureField(placeholder, text: $text)
            } else {
                TextField(placeholder, text: $text)
            }
        }
        .textFieldStyle(.plain)
        .selfUIFieldChrome(theme: theme, isEnabled: isEnabled)
        .disabled(!isEnabled)
    }
}
/// Native key/value rows.
public struct SelfUIKeyValue: View {
    public var items: [SelfUIKeyValueItem]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIKeyValueItem]) {
        self.items = items
    }

    public var body: some View {
        VStack(spacing: 0) {
            ForEach(items) { item in
                HStack(alignment: .center, spacing: SelfUITokens.Spacing.md) {
                    Text(item.label)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.muted)
                        .frame(width: 104, alignment: .leading)
                    if let badgeTone = item.badgeTone {
                        SelfUIBadge(item.value, tone: badgeTone, dot: item.badgeDot)
                        Spacer(minLength: 0)
                    } else {
                        Text(item.value)
                            .foregroundStyle(theme.colors.ink)
                            .textSelection(.enabled)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
                .padding(.vertical, SelfUITokens.Spacing.sm)
                Divider().overlay(theme.colors.line)
            }
        }
    }
}

/// Native loading placeholder rows.
public struct SelfUILoadingRows: View {
    public var rows: Int

    @Environment(\.selfUITheme) private var theme

    public init(rows: Int = 3) {
        self.rows = rows
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(0..<max(1, rows), id: \.self) { _ in
                HStack(alignment: .center, spacing: 14) {
                    RoundedRectangle(cornerRadius: 4)
                        .fill(theme.colors.line.opacity(0.6))
                        .frame(width: 34, height: 34)
                    VStack(alignment: .leading, spacing: 9) {
                        RoundedRectangle(cornerRadius: 4)
                            .fill(theme.colors.line.opacity(0.65))
                            .frame(maxWidth: .infinity)
                            .frame(height: 11)
                        GeometryReader { proxy in
                            RoundedRectangle(cornerRadius: 4)
                                .fill(theme.colors.line.opacity(0.45))
                                .frame(width: proxy.size.width * 0.55, height: 11)
                        }
                        .frame(height: 11)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.vertical, 18)
                .padding(.horizontal, 14)
                Divider().overlay(theme.colors.line)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityLabel("正在加载")
    }
}

/// Native bounded meter.
public struct SelfUIMeter: View {
    public var value: Double
    public var total: Double
    public var label: String?
    public var valueText: String?
    public var tone: SelfUITone

    @Environment(\.selfUITheme) private var theme

    public init(value: Double, total: Double = 1, label: String? = nil, valueText: String? = nil, tone: SelfUITone = .info) {
        self.value = value
        self.total = total
        self.label = label
        self.valueText = valueText
        self.tone = tone
    }

    private var fraction: Double {
        guard total > 0 else { return 0 }
        return min(max(value / total, 0), 1)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if label != nil || valueText != nil {
                HStack {
                    if let label {
                        Text(label)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                    }
                    Spacer()
                    Text(valueText ?? "\(Int(fraction * 100))%")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            GeometryReader { proxy in
                ZStack(alignment: .leading) {
                    Capsule().fill(theme.colors.line)
                    Capsule()
                        .fill(selfUIToneColor(tone, theme: theme))
                        .frame(width: proxy.size.width * CGFloat(fraction))
                }
            }
            .frame(height: 8)
        }
        .accessibilityValue("\(Int(fraction * 100))%")
    }
}

/// Native navigation group.
public struct SelfUINavGroup: View {
    public var title: String
    public var meta: String?
    public var count: Int?
    public var overviewLabel: String?
    public var items: [SelfUINavigationItem]
    public var onSelect: (SelfUINavigationItem) -> Void

    @Environment(\.selfUITheme) private var theme
    @State private var localExpansion = true
    private var expansion: Binding<Bool>?

    public init(title: String, meta: String? = nil, count: Int? = nil, overviewLabel: String? = nil, items: [SelfUINavigationItem], onSelect: @escaping (SelfUINavigationItem) -> Void) {
        self.title = title
        self.meta = meta
        self.count = count
        self.overviewLabel = overviewLabel
        self.items = items
        self.onSelect = onSelect
    }

    @_spi(Preview) public init(title: String, meta: String? = nil, count: Int? = nil, overviewLabel: String? = nil, items: [SelfUINavigationItem], expansion: Binding<Bool>, onSelect: @escaping (SelfUINavigationItem) -> Void) {
        self.init(title: title, meta: meta, count: count, overviewLabel: overviewLabel, items: items, onSelect: onSelect)
        self.expansion = expansion
    }

    private var expandedBinding: Binding<Bool> { expansion ?? $localExpansion }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                expandedBinding.wrappedValue.toggle()
            } label: {
                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 1) {
                        Text(title)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                            .foregroundStyle(theme.colors.ink)
                        if let meta {
                            Text(meta)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                    Spacer(minLength: SelfUITokens.Spacing.xs)
                    if let count {
                        Text("\(count)")
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                    SelfUIIcon(
                        kind: expandedBinding.wrappedValue ? .chevronUp : .chevronDown,
                        label: expandedBinding.wrappedValue ? "收起 \(title)" : "展开 \(title)",
                        color: theme.colors.muted,
                        size: 13
                    )
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .contentShape(Rectangle())
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
            }
            .buttonStyle(.plain)
            .selfUIPreviewControl("nav-title")

            if expandedBinding.wrappedValue {
                VStack(alignment: .leading, spacing: 4) {
                    if let overviewLabel {
                        HStack {
                            Text(overviewLabel)
                                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                .foregroundStyle(theme.colors.ink)
                            Spacer(minLength: 0)
                            SelfUIIcon(kind: .arrowRight, label: overviewLabel, color: theme.colors.muted, size: 13)
                        }
                        .padding(.horizontal, 10)
                        .padding(.vertical, 7)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 8))
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        ForEach(items) { item in
                            Button {
                                onSelect(item)
                                item.action?()
                            } label: {
                                HStack(spacing: SelfUITokens.Spacing.sm) {
                                    Text(item.label)
                                        .font(.system(size: SelfUITokens.Typography.ui, weight: item.isSelected ? .medium : .regular))
                                    Spacer(minLength: SelfUITokens.Spacing.sm)
                                    if let badge = item.badge { SelfUIBadge(badge) }
                                }
                                .foregroundStyle(item.isDisabled ? theme.colors.muted : (item.isSelected ? theme.colors.ink : theme.colors.muted))
                                .padding(.horizontal, SelfUITokens.Spacing.sm)
                                .frame(minHeight: 32)
                            }
                            .buttonStyle(.plain)
                            .disabled(item.isDisabled)
                            .selfUIPreviewControl("nav:\(item.id)")
                        }
                    }
                    .padding(.leading, 8)
                }
                .padding(.horizontal, 12)
                .padding(.bottom, 12)
            }
        }
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native numeric input.
public struct SelfUINumberField: View {
    public var label: String?
    @Binding public var value: Double
    public var range: ClosedRange<Double>?
    public var isEnabled: Bool

    @Environment(\.selfUITheme) private var theme

    public init(label: String? = nil, value: Binding<Double>, range: ClosedRange<Double>? = nil, isEnabled: Bool = true) {
        self.label = label
        _value = value
        self.range = range
        self.isEnabled = isEnabled
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if let label { SelfUISectionLabel(text: label) }
            TextField("数值", value: $value, format: .number)
                .textFieldStyle(.plain)
                .selfUIFieldChrome(theme: theme, isEnabled: isEnabled)
                .disabled(!isEnabled)
                .onChange(of: value) { newValue in
                    if let range { value = min(max(newValue, range.lowerBound), range.upperBound) }
                }
        }
    }
}
/// Native page heading.
public struct SelfUIPageHeader<Actions: View>: View {
    public var eyebrow: String?
    public var title: String
    public var subtitle: String?
    public var onBack: (() -> Void)?
    public var actions: Actions

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        eyebrow: String? = nil,
        onBack: (() -> Void)? = nil,
        @ViewBuilder actions: () -> Actions
    ) {
        self.eyebrow = eyebrow
        self.title = title
        self.subtitle = subtitle
        self.onBack = onBack
        self.actions = actions()
    }

    public var body: some View {
        HStack(alignment: .center, spacing: SelfUITokens.Spacing.md) {
            if let onBack {
                Button("←", action: onBack)
                    .accessibilityLabel("返回")
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
            }
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xxs) {
                if let eyebrow {
                    Text(eyebrow)
                        .font(.system(size: SelfUITokens.Typography.small, weight: .semibold))
                        .foregroundStyle(theme.colors.muted)
                }
                Text(title)
                    .font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    .foregroundStyle(theme.colors.ink)
                if let subtitle {
                    Text(subtitle)
                        .font(.system(size: SelfUITokens.Typography.ui))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            Spacer(minLength: SelfUITokens.Spacing.md)
            actions
        }
        .accessibilityAddTraits(.isHeader)
    }
}

public extension SelfUIPageHeader where Actions == EmptyView {
    init(title: String, subtitle: String? = nil, eyebrow: String? = nil, onBack: (() -> Void)? = nil) {
        self.init(title: title, subtitle: subtitle, eyebrow: eyebrow, onBack: onBack) { EmptyView() }
    }
}

/// Full-page native loading state.
public struct SelfUIPageLoading: View {
    public var label: String

    public init(label: String = "正在加载") {
        self.label = label
    }

    public var body: some View {
        VStack(spacing: SelfUITokens.Spacing.md) {
            ProgressView()
            Text(label).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(SelfUITokens.Spacing.xl)
        .accessibilityLabel(label)
    }
}

/// Native content transition container.
public struct SelfUIPageTransition: View {
    public var isVisible: Bool
    public var content: AnyView

    public init<Content: View>(isVisible: Bool = true, @ViewBuilder content: () -> Content) {
        self.isVisible = isVisible
        self.content = AnyView(content())
    }

    public var body: some View {
        content
            .opacity(isVisible ? 1 : 0)
            .animation(.easeInOut(duration: Double(SelfUITokens.Motion.baseMs) / 1000), value: isVisible)
            .allowsHitTesting(isVisible)
    }
}

/// Native pagination controls.
public struct SelfUIPagination: View {
    public var page: Int
    public var pageCount: Int
    public var summary: String?
    public var pageSize: Int
    public var totalItems: Int
    public var onPrevious: () -> Void
    public var onNext: () -> Void
    public var onSelectPage: ((Int) -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        page: Int,
        pageCount: Int,
        summary: String? = nil,
        pageSize: Int = 0,
        totalItems: Int = 0,
        onPrevious: @escaping () -> Void,
        onNext: @escaping () -> Void,
        onSelectPage: ((Int) -> Void)? = nil
    ) {
        self.page = page
        self.pageCount = pageCount
        self.summary = summary
        self.pageSize = pageSize
        self.totalItems = totalItems
        self.onPrevious = onPrevious
        self.onNext = onNext
        self.onSelectPage = onSelectPage
    }

    private var visiblePages: [Int?] {
        let total = max(1, pageCount)
        if total <= 5 { return (1...total).map { Optional($0) } }
        let current = min(max(1, page), total)
        if current <= 3 { return [1, 2, 3, 4, nil, total] }
        if current >= total - 2 { return [1, nil, total - 2, total - 1, total] }
        return [1, nil, current - 1, current, current + 1, nil, total]
    }

    public var body: some View {
        let total = max(1, pageCount)
        let current = min(max(1, page), total)
        let resolvedSummary: String? = summary ?? { () -> String? in
            guard totalItems > 0 && pageSize > 0 else { return nil }
            let start = (current - 1) * pageSize + 1
            let end = min(totalItems, current * pageSize)
            return "第 \(start)–\(end) 项，共 \(totalItems) 项"
        }()
        let controls = HStack(spacing: 2) {
            if pageSize > 0 {
                HStack(spacing: 4) {
                    Text("每页")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                        .lineLimit(1)
                        .fixedSize(horizontal: true, vertical: false)
                    HStack(spacing: 4) {
                        Text("\(pageSize) 项")
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.ink)
                            .lineLimit(1)
                            .fixedSize(horizontal: true, vertical: false)
                        SelfUIIcon(kind: .chevronDown, label: "每页数量", color: theme.colors.muted, size: 12)
                    }
                    .padding(.horizontal, 8)
                    .padding(.vertical, 5)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .overlay {
                        RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                            .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                    }
                }
                .padding(.trailing, 4)
            }
            Button(action: onPrevious) {
                SelfUIIcon(kind: .chevronLeft, label: "上一页", color: current > 1 ? theme.colors.ink : theme.colors.muted.opacity(0.45), size: 13)
                    .frame(width: 28, height: 28)
            }
            .buttonStyle(.plain)
            .disabled(current <= 1)
            .selfUIPreviewControl("page-previous")

            ForEach(Array(visiblePages.enumerated()), id: \.offset) { idx, target in
                if let number = target {
                    let active = number == current
                    Button("\(number)") {
                        if let onSelectPage { onSelectPage(number) }
                        else if number < current { onPrevious() }
                        else if number > current { onNext() }
                    }
                    .font(.system(size: SelfUITokens.Typography.small, weight: active ? .semibold : .regular))
                    .foregroundStyle(active ? theme.colors.onAccent : theme.colors.ink)
                    .frame(width: 28, height: 28)
                    .background(active ? theme.colors.accent : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .buttonStyle(.plain)
                } else {
                    let jumpLeft = idx == 1
                    Button("…") {
                        let jumped = jumpLeft ? max(1, current - 3) : min(total, current + 3)
                        if let onSelectPage { onSelectPage(jumped) }
                    }
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
                    .frame(width: 24, height: 28)
                    .buttonStyle(.plain)
                    .accessibilityLabel(jumpLeft ? "向前翻页" : "向后翻页")
                }
            }

            Button(action: onNext) {
                SelfUIIcon(kind: .chevronRight, label: "下一页", color: current < total ? theme.colors.ink : theme.colors.muted.opacity(0.45), size: 13)
                    .frame(width: 28, height: 28)
            }
            .buttonStyle(.plain)
            .disabled(current >= total)
            .selfUIPreviewControl("page-next")
        }

        ViewThatFits(in: .horizontal) {
            HStack(spacing: SelfUITokens.Spacing.md) {
                if let resolvedSummary {
                    Text(resolvedSummary)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                        .fixedSize(horizontal: true, vertical: false)
                }
                Spacer(minLength: SelfUITokens.Spacing.sm)
                controls.fixedSize(horizontal: true, vertical: false)
            }
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                if let resolvedSummary {
                    Text(resolvedSummary)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
                controls.frame(maxWidth: .infinity, alignment: .trailing)
            }
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 10)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native popover container.
public struct SelfUIPopover<PopoverContent: View>: View {
    @Binding public var isPresented: Bool
    public var content: PopoverContent
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(isPresented: Binding<Bool>, @ViewBuilder content: () -> PopoverContent) {
        _isPresented = isPresented
        self.content = content()
    }

    @ViewBuilder
    public var body: some View {
        if confinesPreview {
            if isPresented {
                content
                    .padding(14)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 10))
                    .overlay {
                        RoundedRectangle(cornerRadius: 10)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
            }
        } else {
            Color.clear
                .popover(isPresented: $isPresented, arrowEdge: .bottom) {
                    content.padding(SelfUITokens.Spacing.lg)
                }
        }
    }
}

/// Native progress bar with an explicit value.
public struct SelfUIProgress: View {
    public var value: Double?
    public var label: String?
    public var valueText: String?
    public var tone: SelfUITone

    @Environment(\.selfUITheme) private var theme

    public init(value: Double? = nil, label: String? = nil, valueText: String? = nil, tone: SelfUITone = .neutral) {
        self.value = value
        self.label = label
        self.valueText = valueText
        self.tone = tone
    }

    private var fillColor: Color {
        tone == .neutral ? theme.colors.accent : selfUIToneColor(tone, theme: theme)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if label != nil || valueText != nil {
                HStack {
                    if let label {
                        Text(label)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    if let rightText = valueText ?? value.map({ "\(Int(min(max($0, 0), 1) * 100))%" }) {
                        Text(rightText)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                }
            }
            if let value {
                let fraction = min(max(value, 0), 1)
                GeometryReader { proxy in
                    ZStack(alignment: .leading) {
                        Capsule().fill(theme.colors.line)
                        if fraction > 0 {
                            Capsule()
                                .fill(fillColor)
                                .frame(width: max(8, proxy.size.width * CGFloat(fraction)))
                        }
                    }
                }
                .frame(height: 8)
            } else {
                ProgressView().tint(theme.colors.accent)
            }
        }
    }
}

/// Native radio button group.
public struct SelfUIRadioGroup: View {
    public var label: String
    public var options: [SelfUIRadioOption]
    @Binding public var selection: String?

    @Environment(\.selfUITheme) private var theme

    public init(label: String, options: [SelfUIRadioOption], selection: Binding<String?>) {
        self.label = label
        self.options = options
        _selection = selection
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            SelfUISectionLabel(text: label)
            ForEach(options) { option in
                Button {
                    selection = option.id
                } label: {
                    HStack(spacing: SelfUITokens.Spacing.sm) {
                        Image(systemName: selection == option.id ? "largecircle.fill.circle" : "circle")
                            .foregroundStyle(selection == option.id ? theme.colors.accent : theme.colors.muted)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(option.label).foregroundStyle(theme.colors.ink)
                            if let description = option.description {
                                Text(description).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                        }
                        Spacer(minLength: 0)
                    }
                    .frame(minHeight: SelfUITokens.Size.touchTarget)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .disabled(option.isDisabled)
            }
        }
    }
}
/// Native resource list with rows.
public struct SelfUIResourceList: View {
    public var items: [SelfUIResourceItem]
    public var columns: Int?
    public var onSelect: (SelfUIResourceItem) -> Void

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIResourceItem], columns: Int? = nil, onSelect: @escaping (SelfUIResourceItem) -> Void) {
        self.items = items
        self.columns = columns
        self.onSelect = onSelect
    }

    public var body: some View {
        let gridColumns: [GridItem] = if let columns {
            Array(repeating: GridItem(.flexible(), spacing: SelfUITokens.Spacing.md, alignment: .top), count: max(1, columns))
        } else {
            [GridItem(.adaptive(minimum: 220, maximum: 420), spacing: SelfUITokens.Spacing.md, alignment: .top)]
        }

        if items.isEmpty {
            SelfUIEmptyState(title: "暂无资源")
        } else {
            LazyVGrid(columns: gridColumns, spacing: SelfUITokens.Spacing.md) {
                ForEach(items) { item in
                    Button {
                        onSelect(item)
                    } label: {
                        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                            if let coverKind = item.coverKind {
                                SelfUISampleCover(kind: coverKind)
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 84)
                                    .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                            }
                            HStack(alignment: .top, spacing: SelfUITokens.Spacing.sm) {
                                if !item.hideAvatar {
                                    Image(systemName: item.systemImage)
                                        .font(.system(size: SelfUITokens.Size.icon, weight: .medium))
                                        .foregroundStyle(theme.colors.accentInk)
                                        .frame(width: 24, height: 24)
                                        .background(theme.colors.accentSoft, in: RoundedRectangle(cornerRadius: 6))
                                }
                                VStack(alignment: .leading, spacing: 2) {
                                    HStack(spacing: 6) {
                                        Text(item.title)
                                            .font(.system(size: SelfUITokens.Typography.large, weight: selfUIFontWeight(SelfUITokens.Weight.strong)))
                                            .foregroundStyle(theme.colors.ink)
                                            .lineLimit(1)
                                        if let meta = item.meta {
                                            SelfUIBadge(meta, tone: item.badgeTone, dot: item.statusDot)
                                        }
                                    }
                                    if let description = item.description {
                                        Text(description)
                                            .font(.system(size: SelfUITokens.Typography.small))
                                            .foregroundStyle(theme.colors.muted)
                                            .multilineTextAlignment(.leading)
                                    }
                                }
                                Spacer(minLength: SelfUITokens.Spacing.xs)
                                if let actionLabel = item.actionLabel {
                                    Text(actionLabel)
                                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                                        .foregroundStyle(theme.colors.ink)
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 4)
                                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                                        .overlay {
                                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                                        }
                                }
                            }
                            if let tagText = item.tagText {
                                SelfUITag(tagText, tone: item.tagTone, variant: .soft)
                            }
                        }
                        .padding(SelfUITokens.Spacing.md)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
                        .overlay {
                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                        }
                        .selfUIShadow(.card, theme: theme)
                    }
                    .buttonStyle(.plain)
                    .selfUIPreviewControl("resource:\(item.id)")
                }
            }
        }
    }
}

/// Native empty, loading, error and ready result states.
public struct SelfUIResultState<ActionContent: View>: View {
    public var title: String
    public var description: String?
    public var tone: SelfUITone
    public var action: ActionContent

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        description: String? = nil,
        tone: SelfUITone = .info,
        @ViewBuilder action: () -> ActionContent
    ) {
        self.title = title
        self.description = description
        self.tone = tone
        self.action = action()
    }

    private var toneIconKind: SelfUIIconKind {
        switch tone {
        case .success: return .circleCheckBig
        case .warning: return .triangleAlert
        case .danger: return .circleAlert
        case .info, .neutral: return .info
        }
    }

    public var body: some View {
        VStack(spacing: SelfUITokens.Spacing.sm) {
            if tone == .success {
                SelfUIIcon(kind: toneIconKind, label: title, color: selfUIToneColor(tone, theme: theme), size: 20)
            } else {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .fill(selfUIToneSurface(tone, theme: theme))
                    .frame(width: 44, height: 44)
                    .overlay {
                        SelfUIIcon(kind: toneIconKind, label: title, color: selfUIToneColor(tone, theme: theme), size: 20)
                    }
            }
            Text(title)
                .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                .foregroundStyle(theme.colors.ink)
            if let description {
                Text(description).foregroundStyle(theme.colors.muted).multilineTextAlignment(.center)
            }
            action
        }
        .frame(maxWidth: .infinity)
        .padding(SelfUITokens.Spacing.xl)
    }
}

public extension SelfUIResultState where ActionContent == EmptyView {
    init(title: String, description: String? = nil, tone: SelfUITone = .info) {
        self.init(title: title, description: description, tone: tone) { EmptyView() }
    }
}

#if os(macOS)
private struct SelfUIMacScrollIndicatorHider: NSViewRepresentable {
    final class ScrollerHiderView: NSView {
        func hideScrollers() {
            var node: NSView? = enclosingScrollView ?? superview
            while let current = node {
                if let scrollView = current as? NSScrollView {
                    scrollView.hasVerticalScroller = false
                    scrollView.hasHorizontalScroller = false
                    scrollView.autohidesScrollers = true
                    scrollView.verticalScroller?.isHidden = true
                    scrollView.horizontalScroller?.isHidden = true
                    break
                }
                node = current.superview
            }
        }

        override func viewDidMoveToSuperview() {
            super.viewDidMoveToSuperview()
            hideScrollers()
        }

        override func viewDidMoveToWindow() {
            super.viewDidMoveToWindow()
            hideScrollers()
        }

        override func layout() {
            super.layout()
            hideScrollers()
        }
    }

    func makeNSView(context: Context) -> ScrollerHiderView { ScrollerHiderView() }
    func updateNSView(_ view: ScrollerHiderView, context: Context) { view.hideScrollers() }
}
#endif

/// Native scroll container.
public struct SelfUIScrollArea<Content: View>: View {
    public var axes: Axis.Set
    public var showsIndicators: Bool
    public var content: Content

    public init(axes: Axis.Set = .vertical, showsIndicators: Bool = true, @ViewBuilder content: () -> Content) {
        self.axes = axes
        self.showsIndicators = showsIndicators
        self.content = content()
    }

    public var body: some View {
        ScrollView(axes, showsIndicators: showsIndicators) {
            #if os(macOS)
            if !showsIndicators {
                content.background(SelfUIMacScrollIndicatorHider().allowsHitTesting(false))
            } else {
                content
            }
            #else
            content
            #endif
        }
        .scrollIndicators(showsIndicators ? .automatic : .hidden)
    }
}

/// Native search input.
public struct SelfUISearchField: View {
    @Binding public var text: String
    public var placeholder: String
    public var onSubmit: (() -> Void)?

    public init(text: Binding<String>, placeholder: String = "搜索", onSubmit: (() -> Void)? = nil) {
        _text = text
        self.placeholder = placeholder
        self.onSubmit = onSubmit
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
            TextField(placeholder, text: $text)
                .textFieldStyle(.plain)
                .onSubmit { onSubmit?() }
                .selfUIPreviewControl("search-text")
            if !text.isEmpty {
                Button {
                    text = ""
                } label: {
                    Image(systemName: "xmark.circle.fill")
                }
                .buttonStyle(.plain)
                .selfUIPreviewControl("search-clear")
                .accessibilityLabel("清除搜索")
            }
        }
        .padding(.horizontal, SelfUITokens.Spacing.sm)
        .frame(minHeight: SelfUITokens.Size.controlDefault)
        .background(Color.secondary.opacity(0.1), in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
    }
}

/// Native segmented selector.
public struct SelfUISegmentedControl: View {
    public var items: [SelfUITabItem]
    @Binding public var selection: String
    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUITabItem], selection: Binding<String>) {
        self.items = items
        _selection = selection
    }

    public var body: some View {
        HStack(spacing: 2) {
            ForEach(items) { item in
                let selected = item.id == selection
                Button {
                    selection = item.id
                } label: {
                    Text(item.label)
                        .font(.system(size: SelfUITokens.Typography.small, weight: selected ? .medium : .regular))
                        .foregroundStyle(selected ? theme.colors.ink : theme.colors.muted)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 5)
                        .background(
                            selected ? theme.colors.surface : Color.clear,
                            in: RoundedRectangle(cornerRadius: 6)
                        )
                        .overlay {
                            if selected {
                                RoundedRectangle(cornerRadius: 6)
                                    .stroke(theme.colors.line, lineWidth: 1)
                            }
                        }
                }
                .buttonStyle(.plain)
                .disabled(item.isDisabled)
            }
        }
        .padding(3)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 9))
        .overlay {
            RoundedRectangle(cornerRadius: 9)
                .stroke(theme.colors.line, lineWidth: 1)
        }
        .selfUIPreviewControl("segments")
        .disabled(items.allSatisfy(\.isDisabled))
    }
}

/// Native select control.
public struct SelfUISelect: View {
    public var label: String
    public var options: [SelfUISelectOption]
    @Binding public var selection: String?
    public var placeholder: String
    public var description: String?
    public var error: String?
    public var size: SelfUIControlSize
    public var isEnabled: Bool
    public var initialOpen: Bool
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    @Environment(\.selfUITheme) private var theme

    public init(label: String, options: [SelfUISelectOption], selection: Binding<String?>,
                placeholder: String = "请选择", description: String? = nil, error: String? = nil,
                size: SelfUIControlSize = .standard, isEnabled: Bool = true, initialOpen: Bool = false) {
        self.label = label
        self.options = options
        _selection = selection
        self.placeholder = placeholder
        self.description = description
        self.error = error
        self.size = size
        self.isEnabled = isEnabled
        self.initialOpen = initialOpen
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            Group {
                if confinesPreview {
                    SelfUIConfinedSelect(label: label, options: options, selection: $selection, placeholder: placeholder, initialOpen: initialOpen)
                } else {
                    Picker(label, selection: $selection) {
                        Text(placeholder).tag(nil as String?).disabled(true)
                        ForEach(options) { option in
                            Text(option.label).tag(Optional(option.id)).disabled(option.isDisabled)
                        }
                    }
                    .pickerStyle(.menu)
                }
            }
            .controlSize(size == .small ? .small : size == .large ? .large : .regular)
            .frame(minHeight: SelfUITokens.Size.touchTarget)
            .disabled(!isEnabled || options.allSatisfy(\.isDisabled))
            .accessibilityHint(error ?? description ?? "")
            if let message = error ?? description {
                Text(message).font(.caption).foregroundStyle(error == nil ? theme.colors.muted : theme.colors.danger)
            }
        }
        .onChange(of: error) { if let message = $0 { selfUIAnnounce(message, isError: true) } }
    }
}

/// Native selected-file chips with removal actions.
public struct SelfUISelectedFiles: View {
    public var files: [SelfUISelectedFile]
    public var onRemove: (SelfUISelectedFile) -> Void

    @Environment(\.selfUITheme) private var theme

    public init(files: [SelfUISelectedFile], onRemove: @escaping (SelfUISelectedFile) -> Void) {
        self.files = files
        self.onRemove = onRemove
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            ForEach(files) { file in
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    SelfUIIcon(kind: .fileText, label: file.name, color: theme.colors.muted, size: 15)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(file.name)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                            .lineLimit(1)
                        if let bytes = file.sizeBytes {
                            let label = bytes < 1024 ? "\(bytes) B" : "\(max(1, bytes / 1024)) KB"
                            Text(label)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    Button {
                        onRemove(file)
                    } label: {
                        SelfUIIcon(kind: .x, label: "移除 \(file.name)", color: theme.colors.muted, size: 13)
                    }
                    .buttonStyle(.plain)
                    .frame(width: 28, height: 28)
                    .accessibilityLabel("移除 \(file.name)")
                }
                .padding(.horizontal, SelfUITokens.Spacing.md)
                .padding(.vertical, 6)
                .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
            }
        }
    }
}

/// Native skeleton placeholder.
public struct SelfUISkeleton: View {
    public var width: CGFloat?
    public var height: CGFloat

    @Environment(\.selfUITheme) private var theme

    public init(width: CGFloat? = nil, height: CGFloat = 12) {
        self.width = width
        self.height = height
    }

    public var body: some View {
        RoundedRectangle(cornerRadius: 6)
            .fill(theme.colors.accentSoft)
            .frame(width: width, height: height)
            .frame(maxWidth: width == nil ? .infinity : nil, alignment: .leading)
            .accessibilityHidden(true)
    }
}

/// Native slider matching Web thin neutral track & thumb.
public struct SelfUISlider: View {
    public var label: String?
    @Binding public var value: Double
    public var range: ClosedRange<Double>
    public var step: Double?

    @Environment(\.selfUITheme) private var theme

    public init(label: String? = nil, value: Binding<Double>, range: ClosedRange<Double> = 0...1, step: Double? = nil) {
        self.label = label
        _value = value
        self.range = range
        self.step = step
    }

    private var normalizedRatio: CGFloat {
        let span = max(0.0001, range.upperBound - range.lowerBound)
        return CGFloat(min(1, max(0, (value - range.lowerBound) / span)))
    }

    private func updateValue(ratio: CGFloat) {
        let clamped = min(1, max(0, Double(ratio)))
        var next = range.lowerBound + clamped * (range.upperBound - range.lowerBound)
        if let step, step > 0 {
            next = (next / step).rounded() * step
        }
        value = min(range.upperBound, max(range.lowerBound, next))
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if let label { SelfUISectionLabel(text: label) }
            GeometryReader { geo in
                let width = max(24, geo.size.width)
                let thumbSize: CGFloat = 16
                let usable = max(1, width - thumbSize)
                let thumbX = normalizedRatio * usable
                ZStack(alignment: .leading) {
                    Capsule()
                        .fill(theme.colors.line)
                        .frame(height: 4)
                    Capsule()
                        .fill(theme.colors.accent)
                        .frame(width: thumbX + thumbSize / 2, height: 4)
                    Circle()
                        .fill(theme.colors.accent)
                        .frame(width: thumbSize, height: thumbSize)
                        .offset(x: thumbX)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .contentShape(Rectangle())
                .gesture(
                    DragGesture(minimumDistance: 0)
                        .onChanged { gesture in
                            updateValue(ratio: (gesture.location.x - thumbSize / 2) / usable)
                        }
                )
            }
            .frame(height: 28)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(label ?? "滑块")
            .accessibilityValue("\(Int((normalizedRatio * 100).rounded()))%")
        }
    }
}

/// Native indeterminate spinner.
public struct SelfUISpinner: View {
    public var label: String?

    @Environment(\.selfUITheme) private var theme

    public init(label: String? = nil) {
        self.label = label
    }

    public var body: some View {
        Circle()
            .trim(from: 0, to: 0.75)
            .stroke(theme.colors.ink, style: StrokeStyle(lineWidth: 2, lineCap: .round))
            .frame(width: 20, height: 20)
            .rotationEffect(.degrees(-90))
            .accessibilityLabel(label ?? "正在加载")
    }
}

/// Native statistic.
public struct SelfUIStatistic: View {
    public var item: SelfUIStatisticItem

    @Environment(\.selfUITheme) private var theme

    public init(item: SelfUIStatisticItem) {
        self.item = item
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            Text(item.label)
                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                .foregroundStyle(theme.colors.muted)
            HStack(alignment: .firstTextBaseline, spacing: 4) {
                Text(item.value)
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(theme.colors.ink)
                if let unit = item.unit {
                    Text(unit)
                        .font(.system(size: SelfUITokens.Typography.ui))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            if item.trend != nil || item.detail != nil {
                HStack(spacing: 6) {
                    if let trend = item.trend {
                        Text(trend)
                            .font(.system(size: SelfUITokens.Typography.small, weight: .semibold))
                            .foregroundStyle(selfUIToneColor(item.trendTone, theme: theme))
                    }
                    if let detail = item.detail {
                        Text(detail)
                            .font(.system(size: SelfUITokens.Typography.small))
                            .foregroundStyle(theme.colors.muted)
                    }
                }
            }
        }
        .selfUIPanel()
    }
}

/// Native surface container.
public struct SelfUISurface<Content: View>: View {
    public var tone: SelfUISurfaceTone
    public var padding: SelfUISurfacePadding
    public var content: Content

    public init(tone: SelfUISurfaceTone = .neutral, padding: SelfUISurfacePadding = .standard, @ViewBuilder content: () -> Content) {
        self.tone = tone
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        content.selfUIPanel(tone: tone, padding: padding)
    }
}

/// Native table facade with the same data model as SelfUI DataTable.
public struct SelfUITable: View {
    public var columns: [SelfUITableColumn]
    public var rows: [SelfUITableRow]

    public var caption: String?
    @Environment(\.selfUITheme) private var theme

    public init(columns: [SelfUITableColumn], rows: [SelfUITableRow], caption: String? = nil) {
        self.caption = caption
        self.columns = columns
        self.rows = rows
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if let caption {
                Text(caption)
                    .font(.system(size: SelfUITokens.Typography.small))
                    .foregroundStyle(theme.colors.muted)
                    .accessibilityAddTraits(.isHeader)
            }
            SelfUIDataTable(columns: columns, rows: rows)
        }
    }
}

/// Native tab selector with host-provided content.
public struct SelfUITabs: View {
    public var items: [SelfUITabItem]
    @Binding public var selection: String
    public var content: (String) -> AnyView

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUITabItem], selection: Binding<String>, content: @escaping (String) -> AnyView) {
        self.items = items
        _selection = selection
        self.content = content
    }

    private var selectedTab: SelfUITabItem? {
        items.first { $0.id == selection }
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 16) {
                    ForEach(items) { item in
                        let selected = selection == item.id
                        Button {
                            selection = item.id
                        } label: {
                            VStack(spacing: 8) {
                                HStack(spacing: SelfUITokens.Spacing.xs) {
                                    if let image = item.systemImage { Image(systemName: image) }
                                    Text(item.label)
                                }
                                .font(.system(size: SelfUITokens.Typography.ui, weight: selected ? .semibold : .regular))
                                .foregroundStyle(selected ? theme.colors.ink : theme.colors.muted)
                                .padding(.top, 8)
                                Rectangle()
                                    .fill(selected ? theme.colors.accent : Color.clear)
                                    .frame(height: 2)
                            }
                        }
                        .buttonStyle(.plain)
                        .opacity(item.isDisabled ? 0.45 : 1.0)
                        .disabled(item.isDisabled)
                        .selfUIPreviewControl("tab:\(item.id)")
                    }
                }
            }
            .overlay(alignment: .bottom) {
                Rectangle().fill(theme.colors.line).frame(height: 1)
            }
            if selectedTab != nil {
                content(selection)
            }
        }
    }
}
/// Native compact tag.
public struct SelfUITag: View {
    public var text: String
    public var tone: SelfUITone
    public var variant: SelfUITagVariant
    public var leadingIcon: SelfUIIconKind?
    public var onRemove: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String, tone: SelfUITone = .neutral, variant: SelfUITagVariant = .soft, leadingIcon: SelfUIIconKind? = nil, onRemove: (() -> Void)? = nil) {
        self.text = text
        self.tone = tone
        self.variant = variant
        self.leadingIcon = leadingIcon
        self.onRemove = onRemove
    }

    public var body: some View {
        HStack(spacing: 4) {
            if let leadingIcon {
                SelfUIIcon(kind: leadingIcon, label: text, color: selfUIToneColor(tone, theme: theme), size: 12)
            }
            Text(text)
                .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                .foregroundStyle(selfUIToneColor(tone, theme: theme))
            if let onRemove {
                Button(action: onRemove) {
                    SelfUIIcon(kind: .x, label: "移除 \(text)", color: selfUIToneColor(tone, theme: theme), size: 11)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 3)
        .background(
            variant == .soft ? selfUIToneSurface(tone, theme: theme) : Color.clear,
            in: RoundedRectangle(cornerRadius: 7)
        )
        .overlay {
            if variant == .outline {
                RoundedRectangle(cornerRadius: 7).stroke(selfUIToneColor(tone, theme: theme).opacity(0.35), lineWidth: 1)
            }
        }
    }
}

/// Native token/tag editor.
public struct SelfUITagInput: View {
    @Binding public var tags: [String]
    public var label: String?
    public var placeholder: String
    @State private var draft = ""
    @Environment(\.selfUITheme) private var theme

    public init(tags: Binding<[String]>, label: String? = nil, placeholder: String = "") {
        _tags = tags
        self.label = label
        self.placeholder = placeholder
    }

    private func commit() {
        let value = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty, !tags.contains(value) else { return }
        tags.append(value)
        draft = ""
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if let label, !label.isEmpty {
                SelfUISectionLabel(text: label)
            }
            HStack(spacing: SelfUITokens.Spacing.xs) {
                TextField(placeholder, text: $draft)
                    .textFieldStyle(.plain)
                    .selfUIFieldChrome(theme: theme)
                    .onSubmit(commit)
                Button("添加", action: commit)
                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                    .disabled(draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            if !tags.isEmpty {
                FlowLayout(spacing: SelfUITokens.Spacing.xs) {
                    ForEach(tags, id: \.self) { tag in
                        HStack(spacing: SelfUITokens.Spacing.xs) {
                            Text(tag)
                            Button {
                                tags.removeAll { $0 == tag }
                            } label: {
                                Image(systemName: "xmark")
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("移除 \(tag)")
                        }
                        .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                        .foregroundStyle(theme.colors.ink)
                        .padding(.horizontal, SelfUITokens.Spacing.sm)
                        .padding(.vertical, SelfUITokens.Spacing.xs)
                        .background(theme.colors.surfaceSoft, in: Capsule())
                        .overlay { Capsule().stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width) }
                    }
                }
            }
        }
    }
}

/// Native multiline text area.
public struct SelfUITextarea: View {
    @Binding public var text: String
    public var placeholder: String
    public var isEnabled: Bool

    @Environment(\.selfUITheme) private var theme

    public init(text: Binding<String>, placeholder: String = "", isEnabled: Bool = true) {
        _text = text
        self.placeholder = placeholder
        self.isEnabled = isEnabled
    }

    public var body: some View {
        ZStack(alignment: .topLeading) {
            TextEditor(text: $text)
                .scrollContentBackground(.hidden)
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(isEnabled ? theme.colors.ink : theme.colors.muted)
                .disabled(!isEnabled)
            if text.isEmpty {
                Text(placeholder)
                    .font(.system(size: SelfUITokens.Typography.ui))
                    .foregroundStyle(theme.colors.muted)
                    .padding(.horizontal, 5)
                    .padding(.vertical, 8)
                    .allowsHitTesting(false)
            }
        }
        .frame(minHeight: 120)
        .padding(SelfUITokens.Spacing.sm)
        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native light/dark mode action.
/// Native theme toggle button.
public struct SelfUIThemeModeButton: View {
    @Binding public var isDark: Bool
    @Environment(\.selfUITheme) private var theme

    public init(isDark: Binding<Bool>) {
        _isDark = isDark
    }

    public var body: some View {
        Button {
            isDark.toggle()
        } label: {
            SelfUIIcon(kind: isDark ? .sun : .moon, label: "", color: theme.colors.ink, size: 15)
                .frame(width: SelfUITokens.Size.controlSmall, height: SelfUITokens.Size.controlSmall)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.lineStrong, lineWidth: SelfUITokens.Border.width)
                }
                .contentShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
        }
        .buttonStyle(.plain)
        .accessibilityLabel("深色模式")
        .accessibilityValue(isDark ? "深色" : "浅色")
        .accessibilityAddTraits(.isButton)
    }
}

/// Native timeline.
public struct SelfUITimeline: View {
    public var items: [SelfUITimelineItem]

    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUITimelineItem]) {
        self.items = items
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(items.enumerated()), id: \.element.id) { index, item in
                HStack(alignment: .top, spacing: SelfUITokens.Spacing.md) {
                    VStack(spacing: 0) {
                        ZStack {
                            let isNeutral = item.tone == .neutral
                            Circle()
                                .fill(isNeutral ? theme.colors.surface : selfUIToneSurface(item.tone, theme: theme))
                                .frame(width: 16, height: 16)
                                .overlay {
                                    Circle().stroke(isNeutral ? theme.colors.lineStrong : selfUIToneColor(item.tone, theme: theme), lineWidth: isNeutral ? 1 : 1.5)
                                }
                            Circle()
                                .fill(isNeutral ? theme.colors.lineStrong : selfUIToneColor(item.tone, theme: theme))
                                .frame(width: 6, height: 6)
                        }
                        .padding(.top, 2)
                        if index < items.count - 1 {
                            Rectangle()
                                .fill(theme.colors.line)
                                .frame(width: 1)
                                .frame(maxHeight: .infinity)
                        }
                    }
                    .frame(width: 16)
                    VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xxs) {
                        HStack {
                            Text(item.title)
                                .font(.system(size: SelfUITokens.Typography.ui, weight: .semibold))
                                .foregroundStyle(theme.colors.ink)
                            Spacer(minLength: SelfUITokens.Spacing.sm)
                            if let meta = item.meta {
                                Text(meta)
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                            }
                        }
                        if let description = item.description {
                            Text(description)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                        }
                        if let actionLabel = item.actionLabel {
                            SelfUIButton(actionLabel, variant: .ghost, size: .small) {
                                item.onAction?()
                            }
                        }
                    }
                    .padding(.bottom, index < items.count - 1 ? SelfUITokens.Spacing.md : 0)
                }
                .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}

/// Native toolbar action row.
public struct SelfUIToolbar: View {
    public var items: [SelfUIActionItem]
    @Environment(\.selfUITheme) private var theme

    public init(items: [SelfUIActionItem]) {
        self.items = items
    }

    public var body: some View {
        if !items.isEmpty {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                ForEach(items) { item in
                    if item.kind == .separator {
                        Rectangle().fill(theme.colors.line).frame(width: 1, height: 20).padding(.horizontal, 4)
                    } else if item.kind == .item || item.kind == .checkbox {
                        Button(item.label, action: { item.action?() })
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                            .disabled(item.isDisabled)
                            .selfUIPreviewControl("toolbar:\(item.id)")
                            .selfUIPreviewAction("toolbar:\(item.id)", enabled: !item.isDisabled) { item.action?() }
                    }
                }
            }
            .padding(.horizontal, SelfUITokens.Spacing.sm)
            .padding(.vertical, 6)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
        }
    }
}

/// Native help/tooltip affordance.
public struct SelfUITooltip<Content: View>: View {
    public var text: String
    public var isOpen: Bool
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(_ text: String, isOpen: Bool = false, @ViewBuilder content: () -> Content) {
        self.text = text
        self.isOpen = isOpen
        self.content = content()
    }

    @ViewBuilder
    public var body: some View {
        if isOpen {
            VStack(alignment: .leading, spacing: 6) {
                content
                Text(text)
                    .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                    .foregroundStyle(theme.colors.onAccent)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 5)
                    .background(theme.colors.accent, in: RoundedRectangle(cornerRadius: 7))
            }
        } else {
            #if os(macOS)
            content.help(text)
            #else
            content.accessibilityHint(text)
            #endif
        }
    }
}

/// Small cross-platform flow layout used by token editors.
struct FlowLayout: Layout {
    var spacing: CGFloat

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let maxWidth = proposal.width ?? .infinity
        var x: CGFloat = 0
        var y: CGFloat = 0
        var rowHeight: CGFloat = 0
        for subview in subviews {
            let size = subview.sizeThatFits(.unspecified)
            if x > 0 && x + size.width > maxWidth {
                x = 0
                y += rowHeight + spacing
                rowHeight = 0
            }
            x += size.width + spacing
            rowHeight = max(rowHeight, size.height)
        }
        return CGSize(width: proposal.width ?? x, height: y + rowHeight)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var x = bounds.minX
        var y = bounds.minY
        var rowHeight: CGFloat = 0
        for subview in subviews {
            let size = subview.sizeThatFits(.unspecified)
            if x > bounds.minX && x + size.width > bounds.maxX {
                x = bounds.minX
                y += rowHeight + spacing
                rowHeight = 0
            }
            subview.place(at: CGPoint(x: x, y: y), proposal: ProposedViewSize(width: size.width, height: size.height))
            x += size.width + spacing
            rowHeight = max(rowHeight, size.height)
        }
    }
}
