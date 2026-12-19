import SwiftUI
import Foundation

/// Native application shell with a persistent sidebar and host content.
public struct SelfUIAppShell<Content: View>: View {
    public var title: String
    public var subtitle: String?
    public var navigation: [SelfUINavigationItem]
    public var account: SelfUIShellAccount?
    public var toolbar: AnyView?
    public var content: Content

    @Environment(\.selfUITheme) private var theme
    @State private var isMobileMenuOpen = false

    public init(
        title: String,
        subtitle: String? = nil,
        navigation: [SelfUINavigationItem] = [],
        account: SelfUIShellAccount? = nil,
        toolbar: AnyView? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.navigation = navigation
        self.account = account
        self.toolbar = toolbar
        self.content = content()
    }

    public init<Toolbar: View>(
        title: String,
        subtitle: String? = nil,
        navigation: [SelfUINavigationItem] = [],
        account: SelfUIShellAccount? = nil,
        @ViewBuilder toolbar: () -> Toolbar,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.navigation = navigation
        self.account = account
        self.toolbar = AnyView(toolbar())
        self.content = content()
    }

    public var body: some View {
        GeometryReader { proxy in
            let isCompact = proxy.size.width < 720
            ZStack(alignment: .leading) {
                HStack(spacing: 0) {
                    if !isCompact {
                        sidebarPanel
                            .frame(width: 240)
                            .overlay(alignment: .trailing) { Rectangle().fill(theme.colors.line).frame(width: 1) }
                    }

                    VStack(spacing: 0) {
                        if isCompact || toolbar != nil {
                            HStack(spacing: SelfUITokens.Spacing.sm) {
                                if isCompact {
                                    Button {
                                        isMobileMenuOpen.toggle()
                                    } label: {
                                        SelfUIIcon(kind: .menu, label: "菜单", color: theme.colors.ink, size: 17)
                                            .frame(width: 32, height: 32)
                                    }
                                    .buttonStyle(.plain)
                                    .selfUIPreviewControl("shell-nav-toggle")
                                    SelfUIBrandMark(size: 22)
                                    Text(title)
                                        .font(.system(size: SelfUITokens.Typography.large, weight: selfUIFontWeight(SelfUITokens.Weight.strong)))
                                        .foregroundStyle(theme.colors.ink)
                                        .lineLimit(1)
                                }
                                Spacer(minLength: 0)
                                if let toolbar { toolbar }
                            }
                            .frame(minHeight: SelfUITokens.Size.touchTarget)
                            .padding(.horizontal, SelfUITokens.Spacing.lg)
                            .background(theme.colors.surface)
                            .overlay(alignment: .bottom) { Rectangle().fill(theme.colors.line).frame(height: 1) }
                        }
                        content.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                        if isCompact, !isMobileMenuOpen, let account {
                            SelfUIAppShellAccountPanel(account: account, onSettings: {})
                                .padding(.horizontal, SelfUITokens.Spacing.sm)
                                .padding(.vertical, 4)
                                .background(theme.colors.surfaceSoft)
                                .overlay(alignment: .top) { Rectangle().fill(theme.colors.line).frame(height: 1) }
                        }
                    }
                }

                if isCompact && isMobileMenuOpen {
                    theme.colors.ink.opacity(0.28)
                        .ignoresSafeArea()
                        .onTapGesture { isMobileMenuOpen = false }
                    sidebarPanel
                        .frame(width: min(260, proxy.size.width * 0.8))
                        .overlay(alignment: .trailing) { Rectangle().fill(theme.colors.line).frame(width: 1) }
                        .selfUIShadow(.panel, theme: theme)
                }
            }
            .background(theme.colors.canvas)
        }
    }

    private var sidebarPanel: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    SelfUIBrandMark(size: 22)
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.large, weight: .bold))
                        .foregroundStyle(theme.colors.ink)
                }
                if let subtitle {
                    Text(subtitle)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            .padding(SelfUITokens.Spacing.md)
            VStack(spacing: 2) {
                ForEach(navigation) { item in
                    Button {
                        isMobileMenuOpen = false
                        item.action?()
                    } label: {
                        HStack(spacing: SelfUITokens.Spacing.sm) {
                            Image(systemName: item.systemImage)
                                .font(.system(size: SelfUITokens.Size.icon, weight: .medium))
                                .foregroundStyle(item.isSelected ? theme.colors.accentInk : theme.colors.muted)
                                .frame(width: 20)
                            Text(item.label)
                                .font(.system(size: SelfUITokens.Typography.ui, weight: item.isSelected ? .medium : .regular))
                            Spacer(minLength: SelfUITokens.Spacing.sm)
                            if let badge = item.badge { SelfUIBadge(badge) }
                        }
                        .foregroundStyle(item.isDisabled ? theme.colors.muted : theme.colors.ink)
                        .padding(.horizontal, SelfUITokens.Spacing.sm)
                        .frame(minHeight: SelfUITokens.Size.touchTarget)
                        .background(item.isSelected ? theme.colors.surface : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                        .overlay {
                            if item.isSelected {
                                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                    .disabled(item.isDisabled)
                    .selfUIPreviewControl("shell-nav:\(item.id)")
                }
            }
            Spacer(minLength: 0)
            if let account { SelfUIAppShellAccountPanel(account: account, onSettings: {}) }
        }
        .padding(SelfUITokens.Spacing.sm)
        .frame(maxHeight: .infinity)
        .background(theme.colors.surfaceSoft)
    }
}

/// Native account footer for an application shell.
public struct SelfUIAppShellAccountPanel: View {
    public var account: SelfUIShellAccount
    public var onSettings: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(account: SelfUIShellAccount, onSettings: (() -> Void)? = nil) {
        self.account = account
        self.onSettings = onSettings
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.xs) {
            Button {
                account.action?()
            } label: {
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    SelfUIAvatar(name: account.name, size: .small)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(account.name)
                            .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                        if let detail = account.role ?? account.description ?? account.authMethod {
                            Text(detail)
                                .font(.system(size: SelfUITokens.Typography.small))
                                .foregroundStyle(theme.colors.muted)
                                .lineLimit(1)
                        }
                    }
                    Spacer(minLength: 0)
                }
                .padding(SelfUITokens.Spacing.sm)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .selfUIPreviewControl("shell-account")

            if let onSettings {
                Button(action: onSettings) {
                    SelfUIIcon(kind: .settings, label: "设置", color: theme.colors.muted, size: 15)
                        .frame(width: 32, height: 32)
                }
                .buttonStyle(.plain)
            }

            if let onSignOut = account.onSignOut {
                Button(action: onSignOut) {
                    SelfUIIcon(kind: .logOut, label: "退出登录", color: theme.colors.muted, size: 15)
                        .frame(width: 32, height: 32)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

/// Native data workspace with an optional inspector.
public struct SelfUIDataWorkspace<Content: View>: View {
    public var title: String
    public var subtitle: String?
    public var actions: [SelfUIActionItem]
    public var inspector: AnyView?
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        actions: [SelfUIActionItem] = [],
        inspector: AnyView? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.actions = actions
        self.inspector = inspector
        self.content = content()
    }

    public init<Inspector: View>(
        title: String,
        subtitle: String? = nil,
        actions: [SelfUIActionItem] = [],
        @ViewBuilder inspector: () -> Inspector,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.actions = actions
        self.inspector = AnyView(inspector())
        self.content = content()
    }

    public var body: some View {
        let header = HStack(alignment: .center, spacing: SelfUITokens.Spacing.md) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                if !title.isEmpty {
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.h3, weight: selfUIFontWeight(SelfUITokens.Weight.heading)))
                        .foregroundStyle(theme.colors.ink)
                }
                if let subtitle, !subtitle.isEmpty {
                    Text(subtitle)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            Spacer(minLength: SelfUITokens.Spacing.sm)
            if !actions.isEmpty {
                SelfUIToolbar(items: actions)
            }
        }

        if let inspector {
            let mainPane = VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                header
                ScrollView {
                    content.frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .padding(SelfUITokens.Spacing.lg)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)

            ViewThatFits(in: .horizontal) {
                HStack(spacing: 0) {
                    mainPane.frame(minWidth: 320, maxWidth: .infinity, alignment: .topLeading)
                    ScrollView {
                        inspector.padding(SelfUITokens.Spacing.lg)
                    }
                    .frame(minWidth: 260, idealWidth: 320, maxWidth: 420)
                    .background(theme.colors.surface)
                    .overlay(alignment: .leading) { Rectangle().fill(theme.colors.line).frame(width: 1) }
                }
                VStack(alignment: .leading, spacing: 0) {
                    mainPane
                    inspector
                        .padding(SelfUITokens.Spacing.lg)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(theme.colors.surface)
                        .overlay(alignment: .top) { Rectangle().fill(theme.colors.line).frame(height: 1) }
                }
            }
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
            .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
        } else {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                header
                content.frame(maxWidth: .infinity, alignment: .leading)
            }
            .padding(SelfUITokens.Spacing.lg)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
            .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
        }
    }
}

/// Native explicit error boundary state; host operations produce the error.
public struct SelfUIErrorBoundary: View {
    public var error: String?
    public var retry: (() -> Void)?
    @Environment(\.selfUITheme) private var theme

    public init(error: String?, retry: (() -> Void)? = nil) {
        self.error = error
        self.retry = retry
    }

    public var body: some View {
        if let error {
            SelfUIResultState(title: "页面暂时不可用", description: error, tone: .danger) {
                if let retry {
                    Button("重试", action: retry)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .selfUIPreviewControl("boundary-retry")
                }
            }
        } else {
            EmptyView()
        }
    }
}

/// Native form modal with text, password, number, URL, select, checkbox and textarea fields.
public struct SelfUIFormDialog: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var fields: [SelfUIFormField]
    @Binding public var values: [String: String]
    public var isSubmitting: Bool
    public var error: String?
    public var onSubmit: ([String: String]) -> Void

    @State private var draft: [String: String]?
    @State private var attemptedSubmit = false
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        title: String,
        fields: [SelfUIFormField],
        values: Binding<[String: String]>,
        isSubmitting: Bool = false,
        error: String? = nil,
        onSubmit: @escaping ([String: String]) -> Void
    ) {
        _isPresented = isPresented
        self.title = title
        self.fields = fields
        _values = values
        self.isSubmitting = isSubmitting
        self.error = error
        self.onSubmit = onSubmit
    }

    public var body: some View {
        presentation
            .onAppear { if isPresented && draft == nil { draft = values } }
            .onChange(of: isPresented) { open in
                draft = open ? values : nil
                attemptedSubmit = false
            }
            .onDisappear { draft = nil; attemptedSubmit = false }
    }

    private var editing: Binding<[String: String]> {
        Binding(get: { draft ?? values }, set: { draft = $0 })
    }

    @ViewBuilder private var presentation: some View {
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: title, tracksInput: true) {
                    formFields
                } actions: {
                    Button("取消", action: cancel)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .disabled(isSubmitting)
                        .selfUIPreviewAction("form:cancel", enabled: !isSubmitting, cancel)
                    Button(isSubmitting ? "提交中" : "提交", action: submit)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                        .disabled(isSubmitting)
                        .selfUIPreviewAction("form:submit", enabled: !isSubmitting, submit)
                }
            }
        } else {
            Color.clear.sheet(isPresented: $isPresented) {
                NavigationStack {
                    ScrollView {
                        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                            formFields
                        }
                        .padding(SelfUITokens.Spacing.lg)
                    }
                    .background(theme.colors.surface)
                    .interactiveDismissDisabled(isSubmitting)
                    .navigationTitle(title)
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button("取消", action: cancel)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, compact: true, theme: theme))
                                .disabled(isSubmitting)
                        }
                        ToolbarItem(placement: .confirmationAction) {
                            Button(isSubmitting ? "提交中" : "提交", action: submit)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, compact: true, theme: theme))
                                .disabled(isSubmitting)
                        }
                    }
                }
            }
        }
    }

    @ViewBuilder private var formFields: some View {
        ForEach(fields) { field in
            SelfUIFormEditor(field: field, values: editing,
                error: attemptedSubmit ? field.validationError(for: field.resolvedValue(editing.wrappedValue[field.name])) : nil,
                busy: isSubmitting, onSubmit: submit)
        }
        if let error { Text(error).foregroundStyle(theme.colors.danger) }
    }

    private func cancel() { if !isSubmitting { isPresented = false } }
    private func submit() {
        guard isPresented, !isSubmitting else { return }
        attemptedSubmit = true
        var result: [String: String] = [:]
        for field in fields {
            let value = field.resolvedValue(editing.wrappedValue[field.name])
            guard field.validationError(for: value) == nil else { return }
            result[field.name] = value
        }
        values = result
        onSubmit(result)
    }
}

/// Native responsive form grid.
public struct SelfUIFormGrid: View {
    public var fields: [SelfUIFormField]
    @Binding public var values: [String: String]
    public var columns: Int

    public init(fields: [SelfUIFormField], values: Binding<[String: String]>, columns: Int = 2) {
        self.fields = fields
        _values = values
        self.columns = max(1, columns)
    }

    public var body: some View {
        SelfUIFormGridLayout(columns: columns, spacing: 14) {
            ForEach(fields) { field in
                SelfUIFormEditor(field: field, values: $values)
            }
        }
    }
}

private struct SelfUIFormGridLayout: Layout, Sendable {
    var columns: Int
    var spacing: CGFloat = 14
    var compactBreakpoint: CGFloat = 520

    private func columnWidths(for width: CGFloat, count: Int) -> [CGFloat] {
        let cols = (width < compactBreakpoint) ? 1 : max(1, min(columns, max(1, count)))
        if cols == 1 { return [max(0, width)] }
        let usable = max(0, width - spacing * CGFloat(cols - 1))
        if cols == 2 {
            let rightWidth = min(usable, max(120, usable * (0.6 / 1.6)))
            let leftWidth = max(0, usable - rightWidth)
            return [leftWidth, rightWidth]
        }
        let w = usable / CGFloat(cols)
        return Array(repeating: w, count: cols)
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        guard !subviews.isEmpty else { return .zero }
        let width = proposal.width ?? 600
        let widths = columnWidths(for: width, count: subviews.count)
        let cols = widths.count
        var totalHeight: CGFloat = 0
        var rowIndex = 0
        while rowIndex * cols < subviews.count {
            if rowIndex > 0 { totalHeight += spacing }
            var rowHeight: CGFloat = 0
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                let size = subviews[idx].sizeThatFits(ProposedViewSize(width: widths[c], height: nil))
                rowHeight = max(rowHeight, size.height)
            }
            totalHeight += rowHeight
            rowIndex += 1
        }
        return CGSize(width: width, height: totalHeight)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        guard !subviews.isEmpty else { return }
        let widths = columnWidths(for: bounds.width, count: subviews.count)
        let cols = widths.count
        var y = bounds.minY
        var rowIndex = 0
        while rowIndex * cols < subviews.count {
            if rowIndex > 0 { y += spacing }
            var rowHeight: CGFloat = 0
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                let size = subviews[idx].sizeThatFits(ProposedViewSize(width: widths[c], height: nil))
                rowHeight = max(rowHeight, size.height)
            }
            var x = bounds.minX
            for c in 0..<cols {
                let idx = rowIndex * cols + c
                guard idx < subviews.count else { break }
                subviews[idx].place(
                    at: CGPoint(x: x, y: y),
                    anchor: .topLeading,
                    proposal: ProposedViewSize(width: widths[c], height: rowHeight)
                )
                x += widths[c] + spacing
            }
            y += rowHeight
            rowIndex += 1
        }
    }
}

/// Native inline note for business context and guidance.
public struct SelfUIInlineNote: View {
    public var title: String?
    public var message: String
    public var tone: SelfUITone
    @Environment(\.selfUITheme) private var theme

    public init(title: String? = nil, message: String, tone: SelfUITone = .info) {
        self.title = title
        self.message = message
        self.tone = tone
    }

    public var body: some View {
        Text(message)
            .font(.system(size: SelfUITokens.Typography.small))
            .foregroundStyle(theme.colors.muted)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, SelfUITokens.Spacing.md)
            .padding(.vertical, SelfUITokens.Spacing.sm)
            .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
            }
    }
}

/// Native load state with ready content and a retry action.
public struct SelfUILoadState<Content: View>: View {
    public var state: SelfUILoadingState
    public var message: String?
    public var retry: (() -> Void)?
    public var content: Content
    @Environment(\.selfUITheme) private var theme

    public init(
        state: SelfUILoadingState,
        message: String? = nil,
        retry: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.state = state
        self.message = message
        self.retry = retry
        self.content = content()
    }

    public var body: some View {
        switch state {
        case .idle:
            content
        case .loading:
            SelfUIPageLoading(label: message ?? "正在加载")
        case .success:
            content
        case .error:
            SelfUIResultState(title: "加载失败", description: message, tone: .danger) {
                if let retry {
                    Button("重试", action: retry)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .selfUIPreviewControl("load-retry")
                }
            }
        }
    }
}

/// Native metadata summary.
public struct SelfUIMetadataSummary: View {
    public var items: [SelfUIKeyValueItem]
    public var title: String?

    public init(title: String? = nil, items: [SelfUIKeyValueItem]) {
        self.title = title
        self.items = items
    }

    public var body: some View {
        if let title {
            SelfUICard(title: title) { SelfUIKeyValue(items: items) }
        } else {
            SelfUIKeyValue(items: items)
        }
    }
}

/// Native record row.
public struct SelfUIRecordRow: View {
    public var record: SelfUIRecord
    public var isSelected: Bool
    public var onSelect: (SelfUIRecord) -> Void

    @Environment(\.selfUITheme) private var theme

    public init(record: SelfUIRecord, isSelected: Bool = false, onSelect: @escaping (SelfUIRecord) -> Void) {
        self.record = record
        self.isSelected = isSelected
        self.onSelect = onSelect
    }

    public var body: some View {
        Button {
            onSelect(record)
        } label: {
            HStack(spacing: SelfUITokens.Spacing.sm) {
                VStack(alignment: .leading, spacing: 1) {
                    Text(record.title).foregroundStyle(theme.colors.ink)
                    if let description = record.description {
                        Text(description).font(.caption).foregroundStyle(theme.colors.muted)
                    }
                    if let meta = record.meta {
                        Text(meta).font(.caption2).foregroundStyle(theme.colors.muted)
                    }
                }
                Spacer(minLength: SelfUITokens.Spacing.sm)
                if let badge = record.badge { SelfUIBadge(badge) }
            }
            .padding(SelfUITokens.Spacing.sm)
            .frame(minHeight: SelfUITokens.Size.touchTarget)
            .background(isSelected ? theme.colors.accentSoft : Color.clear, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// Native record collection.
public struct SelfUIRecordList: View {
    public var records: [SelfUIRecord]
    public var selectedID: String?
    public var onSelect: (SelfUIRecord) -> Void
    public var emptyTitle: String
    @Environment(\.selfUITheme) private var theme

    public init(
        records: [SelfUIRecord],
        selectedID: String? = nil,
        emptyTitle: String = "暂无记录",
        onSelect: @escaping (SelfUIRecord) -> Void
    ) {
        self.records = records
        self.selectedID = selectedID
        self.emptyTitle = emptyTitle
        self.onSelect = onSelect
    }

    public var body: some View {
        if records.isEmpty {
            SelfUIEmptyState(title: emptyTitle)
        } else {
            VStack(spacing: 0) {
                ForEach(records) { record in
                    SelfUIRecordRow(record: record, isSelected: record.id == selectedID, onSelect: onSelect)
                    if record.id != records.last?.id {
                        Divider().overlay(theme.colors.line)
                    }
                }
            }
        }
    }
}

/// Native resource browser with sidebar, content and optional inspector.
public struct SelfUIResourceBrowserLayout: View {
    public var sidebar: AnyView
    public var content: AnyView
    public var inspector: AnyView?

    @Environment(\.selfUITheme) private var theme

    public init<Sidebar: View, Content: View>(
        @ViewBuilder sidebar: () -> Sidebar,
        @ViewBuilder content: () -> Content
    ) {
        self.sidebar = AnyView(sidebar())
        self.content = AnyView(content())
        self.inspector = nil
    }

    public init<Sidebar: View, Content: View, Inspector: View>(
        @ViewBuilder sidebar: () -> Sidebar,
        @ViewBuilder content: () -> Content,
        @ViewBuilder inspector: () -> Inspector
    ) {
        self.sidebar = AnyView(sidebar())
        self.content = AnyView(content())
        self.inspector = AnyView(inspector())
    }

    public var body: some View {
        if let inspector {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 0) {
                    ScrollView { sidebar.padding(SelfUITokens.Spacing.md) }
                        .frame(minWidth: 220, idealWidth: 260, maxWidth: 320)
                        .background(theme.colors.surfaceSoft)
                        .overlay(alignment: .trailing) { Rectangle().fill(theme.colors.line).frame(width: 1) }
                    content.frame(minWidth: 300, maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    ScrollView { inspector.padding(SelfUITokens.Spacing.md) }
                        .frame(minWidth: 240, idealWidth: 280, maxWidth: 360)
                        .background(theme.colors.surfaceSoft)
                        .overlay(alignment: .leading) { Rectangle().fill(theme.colors.line).frame(width: 1) }
                }
                ScrollView {
                    VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                        sidebar
                            .padding(SelfUITokens.Spacing.md)
                            .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
                        content.frame(maxWidth: .infinity, alignment: .topLeading)
                        inspector
                            .padding(SelfUITokens.Spacing.md)
                            .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
                    }
                    .padding(SelfUITokens.Spacing.md)
                }
            }
        } else {
            VStack(alignment: .leading, spacing: 20) {
                sidebar
                    .padding(SelfUITokens.Spacing.md)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
                content.frame(maxWidth: .infinity, alignment: .topLeading)
            }
        }
    }
}

/// Native resource type icon.
public struct SelfUIResourceIcon: View {
    public var systemImage: String
    public var iconKind: SelfUIIconKind?
    public var size: CGFloat

    @Environment(\.selfUITheme) private var theme

    public init(systemImage: String = "doc", iconKind: SelfUIIconKind? = nil, size: CGFloat = 28) {
        self.systemImage = systemImage
        self.iconKind = iconKind
        self.size = size
    }

    public var body: some View {
        Group {
            if let iconKind {
                SelfUIIcon(kind: iconKind, label: "", color: theme.colors.warning, size: size * 0.52)
            } else {
                Image(systemName: systemImage)
                    .font(.system(size: size * 0.52, weight: .medium))
                    .foregroundStyle(theme.colors.warning)
            }
        }
        .frame(width: size, height: size)
        .background(theme.colors.warningSoft, in: RoundedRectangle(cornerRadius: 8))
        .overlay {
            RoundedRectangle(cornerRadius: 8)
                .stroke(theme.colors.warning.opacity(0.25), lineWidth: SelfUITokens.Border.width)
        }
        .accessibilityHidden(true)
    }
}

/// Native resource preview with host-provided visual content.
public struct SelfUIResourcePreview<Content: View>: View {
    public var title: String
    public var meta: String?
    public var content: Content

    @Environment(\.selfUITheme) private var theme

    public init(title: String = "", meta: String? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.meta = meta
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
            if !title.isEmpty {
                Text(title)
                    .font(.system(size: SelfUITokens.Typography.ui, weight: .medium))
                    .foregroundStyle(theme.colors.muted)
            }
            content.frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(SelfUITokens.Spacing.lg)
        .frame(maxWidth: .infinity, minHeight: 160, alignment: .topLeading)
        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel))
        .overlay {
            RoundedRectangle(cornerRadius: SelfUITokens.Radius.panel)
                .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
        }
    }
}

/// Native resource workspace.
public struct SelfUIResourceWorkspace<Content: View>: View {
    public var resource: SelfUIResourceItem?
    public var content: Content

    public init(resource: SelfUIResourceItem? = nil, @ViewBuilder content: () -> Content) {
        self.resource = resource
        self.content = content()
    }

    public var body: some View {
        if let resource {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                SelfUIPageHeader(title: resource.title, subtitle: resource.description)
                content
            }
            .padding(SelfUITokens.Spacing.xl)
        } else {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                content
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

/// Native secret-entry modal.
public struct SelfUISecretDialog: View {
    @Binding public var isPresented: Bool
    public var title: String
    public var label: String
    public var hint: String?
    public var value: String?
    public var isSubmitting: Bool
    public var error: String?
    public var onSubmit: (String) -> Void

    @State private var secret = ""
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        title: String = "输入密钥",
        label: String = "密钥",
        hint: String? = nil,
        value: String? = nil,
        isSubmitting: Bool = false,
        error: String? = nil,
        onSubmit: @escaping (String) -> Void
    ) {
        _isPresented = isPresented
        self.title = title
        self.label = label
        self.hint = hint
        self.value = value
        self.isSubmitting = isSubmitting
        self.error = error
        self.onSubmit = onSubmit
    }

    public var body: some View {
        if confinesPreview {
            ZStack {
                if isPresented {
                    SelfUIConfinedModal(title: title, tracksInput: true) {
                        secretContent
                    } actions: {
                        if let value {
                            Button("我已保存") {
                                isPresented = false
                                onSubmit(value)
                            }
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                            .selfUIPreviewAction("secret:submit", {
                                isPresented = false
                                onSubmit(value)
                            })
                        } else {
                            Button("取消", action: cancel)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                                .disabled(isSubmitting)
                                .selfUIPreviewAction("secret:cancel", cancel)
                            saveButton.selfUIPreviewAction("secret:submit", enabled: canSubmit, submit)
                        }
                    }
                }
            }
            .onChange(of: isPresented) { if !$0 { secret = "" } }
        } else {
            Color.clear.sheet(isPresented: $isPresented, onDismiss: { secret = "" }) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text(title).font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    secretContent
                    HStack {
                        Spacer()
                        if let value {
                            Button("我已保存") {
                                isPresented = false
                                onSubmit(value)
                            }
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
                        } else {
                            Button("取消", action: cancel)
                                .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                                .disabled(isSubmitting)
                            saveButton
                        }
                    }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 320)
                .interactiveDismissDisabled(isSubmitting)
                .background(theme.colors.surface)
            }
        }
    }

    @ViewBuilder private var secretContent: some View {
        if let value {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                if let hint {
                    Text(hint)
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
                SelfUICopyValue(label: label, value: value, secret: true)
            }
        } else {
            secretField
        }
    }

    private var secretField: some View {
        SelfUIField(label: label, hint: hint, error: error) {
            SecureField(label, text: $secret)
                .textFieldStyle(.plain)
                .selfUIFieldChrome(theme: theme, isEnabled: !isSubmitting)
                .disabled(isSubmitting)
                .selfUIPreviewEditor("secret:field", text: isSubmitting ? nil : $secret, submit: submit)
        }
    }

    private var canSubmit: Bool { !secret.isEmpty && !isSubmitting }
    private var saveButton: some View {
        Button(isSubmitting ? "保存中" : "保存", action: submit)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
            .disabled(!canSubmit)
    }

    private func cancel() { if !isSubmitting { isPresented = false } }
    private func submit() { if canSubmit { onSubmit(secret) } }
}
