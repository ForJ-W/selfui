import SwiftUI
import Foundation

/// Native divider with an authentication label.
public struct SelfUIAuthDivider: View {
    public var label: String

    @Environment(\.selfUITheme) private var theme

    public init(label: String = "或") {
        self.label = label
    }

    public var body: some View {
        HStack(spacing: SelfUITokens.Spacing.sm) {
            Rectangle().fill(theme.colors.line).frame(height: 1)
            Text(label).font(.caption).foregroundStyle(theme.colors.muted)
            Rectangle().fill(theme.colors.line).frame(height: 1)
        }
        .accessibilityHidden(true)
    }
}

/// Native authentication error display.
public struct SelfUIAuthError: View {
    public var title: String
    public var message: String
    public var onRetry: (() -> Void)?
    public var onPasswordLogin: (() -> Void)?

    public init(
        message: String,
        title: String = "暂时无法加载",
        onRetry: (() -> Void)? = nil,
        onPasswordLogin: (() -> Void)? = nil
    ) {
        self.title = title
        self.message = message
        self.onRetry = onRetry
        self.onPasswordLogin = onPasswordLogin
    }

    public var body: some View {
        VStack(alignment: .center, spacing: SelfUITokens.Spacing.sm) {
            SelfUIInlineAlert(title: title, message: message, tone: .danger)
            if let onPasswordLogin {
                SelfUIButton("密码登录", variant: .primary, fullWidth: true, trailingIcon: .arrowRight, action: onPasswordLogin)
            }
            if let onRetry {
                SelfUIButton("重试", variant: onPasswordLogin != nil ? .ghost : .secondary, leadingIcon: .refreshCw, action: onRetry)
            }
        }
    }
}

/// Native authentication page frame.
public struct SelfUIAuthLayout<Content: View>: View {
    public var title: String
    public var subtitle: String?
    public var showBrandMark: Bool
    public var brandName: String?
    public var content: Content
    public var footer: AnyView?

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        showBrandMark: Bool = true,
        brandName: String? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.showBrandMark = showBrandMark
        self.brandName = brandName
        self.content = content()
        self.footer = nil
    }

    public init<Footer: View>(
        title: String,
        subtitle: String? = nil,
        showBrandMark: Bool = true,
        brandName: String? = nil,
        @ViewBuilder content: () -> Content,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.subtitle = subtitle
        self.showBrandMark = showBrandMark
        self.brandName = brandName
        self.content = content()
        self.footer = AnyView(footer())
    }

    public var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let accent = theme.colors.accent
            let step: CGFloat = 48
            let w1 = min(size.width * 0.44, 560)
            let h1 = min(size.width * 0.32, 320)
            let w3 = min(size.width * 0.24, 300)
            let shapes: [(CGRect, Double)] = [
                (CGRect(x: size.width / 2 - 150 - w1, y: size.height * 0.12, width: w1, height: h1), -12),
                (CGRect(x: size.width / 2 + 170, y: size.height - size.height * 0.10 - h1, width: w1, height: h1), 14),
                (CGRect(x: size.width / 2 + 230, y: size.height - size.height * 0.16 - h1, width: w3, height: h1), 28),
            ]
            ZStack {
                ZStack(alignment: .topLeading) {
                    Path { path in
                        var x = step
                        while x < size.width {
                            path.move(to: CGPoint(x: x, y: 0))
                            path.addLine(to: CGPoint(x: x, y: size.height))
                            x += step
                        }
                        var y = step
                        while y < size.height {
                            path.move(to: CGPoint(x: 0, y: y))
                            path.addLine(to: CGPoint(x: size.width, y: y))
                            y += step
                        }
                    }
                    .stroke(accent.opacity(0.05), lineWidth: 1)

                    ForEach(0..<shapes.count, id: \.self) { idx in
                        let (rect, deg) = shapes[idx]
                        RoundedRectangle(cornerRadius: 24)
                            .fill(accent.opacity(0.03))
                            .overlay(
                                RoundedRectangle(cornerRadius: 24)
                                    .stroke(accent.opacity(0.18), lineWidth: 1)
                            )
                            .frame(width: max(0, rect.width), height: max(0, rect.height))
                            .rotationEffect(.degrees(deg))
                            .position(x: rect.midX, y: rect.midY)
                    }
                }
                .frame(width: size.width, height: size.height)
                .clipped()
                .allowsHitTesting(false)
                .accessibilityHidden(true)
                ScrollView {
                    VStack(alignment: .leading, spacing: 20) {
                        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                            if showBrandMark {
                                if let brandName, !brandName.isEmpty {
                                    HStack(spacing: 12) {
                                        SelfUIBrandMark(size: 40)
                                        Text(brandName)
                                            .font(.system(size: 24, weight: selfUIFontWeight(SelfUITokens.Weight.heading)))
                                            .foregroundStyle(theme.colors.ink)
                                    }
                                    .padding(.bottom, 12)
                                } else {
                                    SelfUIBrandMark(size: 40)
                                        .padding(.bottom, 12)
                                }
                            }
                            Text(title)
                                .font(.system(size: 25, weight: .bold))
                                .foregroundStyle(theme.colors.ink)
                                .multilineTextAlignment(.leading)
                            if let subtitle {
                                Text(subtitle)
                                    .font(.system(size: SelfUITokens.Typography.ui))
                                    .foregroundStyle(theme.colors.muted)
                                    .multilineTextAlignment(.leading)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        content
                        if let footer {
                            footer
                                .frame(maxWidth: .infinity, alignment: .center)
                        }
                    }
                    #if os(iOS)
                    .padding(16)
                    #else
                    .padding(36)
                    #endif
                    .frame(maxWidth: 432, alignment: .leading)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 20))
                    .overlay {
                        RoundedRectangle(cornerRadius: 20)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
                    .selfUIShadow(.panel, theme: theme)
                    #if os(iOS)
                    .frame(maxWidth: .infinity, minHeight: max(0, proxy.size.height - 32), alignment: .center)
                    .padding(16)
                    #else
                    .frame(maxWidth: .infinity, minHeight: max(0, proxy.size.height - SelfUITokens.Spacing.xl * 2), alignment: .center)
                    .padding(SelfUITokens.Spacing.xl)
                    #endif
                }
            }
        }
        .background(theme.colors.canvas)
    }
}

/// Full-screen native authentication loading state.
public struct SelfUIAuthLoadingScreen: View {
    public var title: String
    public var message: String?
    public var compactDots: Bool

    @Environment(\.selfUITheme) private var theme

    public init(title: String = "正在验证", message: String? = nil, compactDots: Bool = true) {
        self.title = title
        self.message = message
        self.compactDots = compactDots
    }

    public var body: some View {
        Group {
            if compactDots {
                HStack(spacing: 6) {
                    ForEach(0..<3, id: \.self) { idx in
                        Circle()
                            .fill(idx == 0 ? theme.colors.accent : theme.colors.lineStrong)
                            .frame(width: 8, height: 8)
                    }
                }
            } else {
                VStack(spacing: SelfUITokens.Spacing.md) {
                    ProgressView().controlSize(.large)
                    Text(title)
                        .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                        .foregroundStyle(theme.colors.ink)
                    if let message {
                        Text(message).foregroundStyle(theme.colors.muted)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(theme.colors.canvas)
        .accessibilityLabel(title)
    }
}

/// Native multi-step authentication progress.
public struct SelfUIAuthProgress: View {
    public var current: Int
    public var total: Int
    public var label: String?
    public var onLocal: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(current: Int, total: Int, label: String? = nil, onLocal: (() -> Void)? = nil) {
        self.current = current
        self.total = total
        self.label = label
        self.onLocal = onLocal
    }

    private var fraction: Double {
        guard total > 0 else { return 0 }
        return min(max(Double(current) / Double(total), 0), 1)
    }

    public var body: some View {
        let count = max(1, total)
        let activeCount = min(max(0, current), count)
        VStack(alignment: .center, spacing: SelfUITokens.Spacing.sm) {
            HStack(spacing: 6) {
                ForEach(0..<count, id: \.self) { idx in
                    let active = idx < activeCount
                    Capsule()
                        .fill(active ? theme.colors.accent : theme.colors.lineStrong)
                        .frame(width: active ? 8 : 6, height: active ? 8 : 6)
                }
            }
            let text = label ?? "步骤 \(activeCount) / \(count)"
            if !text.isEmpty {
                Text(text)
                    .font(.system(size: SelfUITokens.Typography.small, weight: selfUIFontWeight(SelfUITokens.Weight.label)))
                    .foregroundStyle(theme.colors.muted)
            }
            if let onLocal {
                SelfUIButton("密码登录", variant: .ghost, size: .small, action: onLocal)
            }
        }
    }
}

/// Native authentication settings surface.
public struct SelfUIAuthenticationSettings<Content: View>: View {
    @Binding public var isEnabled: Bool
    public var isAvailable: Bool
    public var content: Content

    public init(isEnabled: Binding<Bool>, isAvailable: Bool = true, @ViewBuilder content: () -> Content) {
        _isEnabled = isEnabled
        self.isAvailable = isAvailable
        self.content = content()
    }

    public var body: some View {
        SelfUICard(
            title: "认证设置",
            description: isAvailable ? "管理当前账户的登录方式、OIDC 身份源与安全验证。" : "认证设置当前不可用。",
            status: isAvailable ? (isEnabled ? "已启用" : "已停用") : "不可用",
            statusTone: isAvailable ? (isEnabled ? .success : .neutral) : .warning
        ) {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                SelfUISwitch(isOn: $isEnabled, label: "启用统一认证策略", description: "允许成员通过已配置的密码或单点登录方式访问工作区。", isEnabled: isAvailable)
                    .selfUIPreviewControl("auth-policy")
                content
            }
        }
        .frame(maxWidth: 900, alignment: .leading)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Native password field with reveal state.
public struct SelfUIPasswordInput: View {
    @Binding public var text: String
    public var label: String
    public var placeholder: String
    public var hint: String?
    public var error: String?

    @State private var localVisibility: Bool
    private var visibility: Binding<Bool>?
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview
    private var isVisible: Bool { visibility?.wrappedValue ?? localVisibility }

    public init(text: Binding<String>, label: String, placeholder: String = "", hint: String? = nil, error: String? = nil, initialVisible: Bool = false) {
        _text = text
        self.label = label
        self.placeholder = placeholder
        self.hint = hint
        self.error = error
        _localVisibility = State(initialValue: initialVisible)
    }

    @_spi(Preview) public init(text: Binding<String>, label: String, placeholder: String = "", hint: String? = nil, error: String? = nil, visibility: Binding<Bool>) {
        self.init(text: text, label: label, placeholder: placeholder, hint: hint, error: error)
        self.visibility = visibility
    }

    public var body: some View {
        SelfUIField(label: label, hint: hint, error: error) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                Group {
                    if isVisible {
                        TextField(placeholder, text: $text)
                    } else if confinesPreview {
                        Text(text.isEmpty ? placeholder : String(repeating: "•", count: text.count))
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .foregroundStyle(text.isEmpty ? theme.colors.muted : theme.colors.ink)
                    } else {
                        SecureField(placeholder, text: $text)
                    }
                }
                .textFieldStyle(.plain)
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(theme.colors.ink)
                .selfUIPreviewControl("password-text")
                .selfUIPreviewEditor("password:\(label)", text: $text)
                Button(action: toggleVisibility) {
                    SelfUIIcon(kind: isVisible ? .eyeOff : .eye, label: isVisible ? "隐藏密码" : "显示密码", color: theme.colors.muted, size: 15)
                }
                .buttonStyle(.plain)
                .frame(width: SelfUITokens.Size.controlSmall, height: SelfUITokens.Size.controlSmall)
                .accessibilityLabel(isVisible ? "隐藏密码" : "显示密码")
                .selfUIPreviewControl("password-visibility")
                .selfUIPreviewAction("password-eye:\(label)", toggleVisibility)
            }
            .padding(.leading, SelfUITokens.Spacing.md)
            .padding(.trailing, SelfUITokens.Spacing.xs)
            .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.controlDefault, alignment: .leading)
            .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
            .overlay {
                RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                    .stroke(error == nil ? theme.colors.lineStrong : theme.colors.danger, lineWidth: SelfUITokens.Border.width)
            }
        }
    }

    private func toggleVisibility() {
        if let visibility { visibility.wrappedValue.toggle() }
        else { localVisibility.toggle() }
    }
}

/// Native OAuth account-link and unlink sheet.
public struct SelfUIAccountOAuthDialog: View {
    @Binding public var isPresented: Bool
    public var provider: String
    public var message: String?
    public var isSubmitting: Bool
    public var isLinked: Bool
    public var requirePasswordOnUnlink: Bool
    public var onContinue: () -> Void
    public var onUnlink: ((String?) -> Void)?
    @State private var password = ""
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        provider: String,
        message: String? = nil,
        isSubmitting: Bool = false,
        isLinked: Bool = false,
        requirePasswordOnUnlink: Bool = false,
        onContinue: @escaping () -> Void,
        onUnlink: ((String?) -> Void)? = nil
    ) {
        _isPresented = isPresented
        self.provider = provider
        self.message = message
        self.isSubmitting = isSubmitting
        self.isLinked = isLinked
        self.requirePasswordOnUnlink = requirePasswordOnUnlink
        self.onContinue = onContinue
        self.onUnlink = onUnlink
    }

    public var body: some View {
        let dialogTitle = isLinked ? "解除绑定" : "绑定账户"
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: dialogTitle, tracksInput: true) {
                    explanation
                    if isLinked && requirePasswordOnUnlink {
                        SelfUIPasswordInput(text: $password, label: "本地密码", hint: "使用 OAuth 登录的设备将退出，请使用本地密码重新登录。")
                    }
                } actions: {
                    Button("取消", action: cancel)
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        .selfUIPreviewAction("oauth:cancel", cancel)
                    continueButton.selfUIPreviewAction("oauth:continue", enabled: !isSubmitting && !(isLinked && requirePasswordOnUnlink && password.isEmpty), proceed)
                }
            }
        } else {
            Color.clear.sheet(isPresented: $isPresented) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text(dialogTitle).font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    explanation
                    if isLinked && requirePasswordOnUnlink {
                        SelfUIPasswordInput(text: $password, label: "本地密码", hint: "使用 OAuth 登录的设备将退出，请使用本地密码重新登录。")
                    }
                    HStack {
                        Spacer()
                        Button("取消", action: cancel)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                        continueButton
                    }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 320)
                .background(theme.colors.surface)
            }
        }
    }

    private var explanation: some View {
        Text(message ?? (isLinked ? "仅解除当前应用的绑定并撤销其 OAuth 会话，不影响本地账户、数据和其他应用。" : "将使用身份服务中当前登录的账户。如需更换，请先在身份服务中切换账号，再继续。"))
            .font(.system(size: SelfUITokens.Typography.body))
            .foregroundStyle(theme.colors.muted)
    }

    private var continueButton: some View {
        Button(isSubmitting ? "处理中" : (isLinked ? "确认解除" : "继续绑定"), action: proceed)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: isLinked ? .danger : .primary, theme: theme))
            .disabled(isSubmitting || (isLinked && requirePasswordOnUnlink && password.isEmpty))
    }

    private func cancel() { password = ""; isPresented = false }
    private func proceed() {
        guard !isSubmitting else { return }
        if isLinked, let onUnlink { onUnlink(requirePasswordOnUnlink ? password : nil) }
        else { onContinue() }
    }
}

/// Native password-change sheet with mismatch check.
public struct SelfUIAccountPasswordDialog: View {
    @Binding public var isPresented: Bool
    public var isSubmitting: Bool
    public var error: String?
    public var onSubmit: (String, String) -> Void

    @State private var currentPassword = ""
    @State private var newPassword = ""
    @State private var confirmPassword = ""
    @State private var mismatchError: String?
    @Environment(\.selfUITheme) private var theme
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        isSubmitting: Bool = false,
        error: String? = nil,
        onSubmit: @escaping (String, String) -> Void
    ) {
        _isPresented = isPresented
        self.isSubmitting = isSubmitting
        self.error = error
        self.onSubmit = onSubmit
    }

    public var body: some View {
        if confinesPreview {
            ZStack {
                if isPresented {
                    SelfUIConfinedModal(title: "修改密码", tracksInput: true) {
                        fields
                    } actions: {
                        Button("取消", action: cancel)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                            .disabled(isSubmitting)
                            .selfUIPreviewAction("account-password:cancel", cancel)
                        saveButton.selfUIPreviewAction("account-password:submit", enabled: canSubmit, submit)
                    }
                }
            }
            .onChange(of: isPresented) { if !$0 { currentPassword = ""; newPassword = ""; confirmPassword = ""; mismatchError = nil } }
        } else {
            Color.clear.sheet(isPresented: $isPresented, onDismiss: { currentPassword = ""; newPassword = ""; confirmPassword = ""; mismatchError = nil }) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text("修改密码").font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    fields
                    HStack {
                        Spacer()
                        Button("取消", action: cancel)
                            .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                            .disabled(isSubmitting)
                        saveButton
                    }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 340)
                .background(theme.colors.surface)
                .interactiveDismissDisabled(isSubmitting)
            }
        }
    }

    @ViewBuilder private var fields: some View {
        Text("修改后，其他设备需重新登录。")
            .font(.system(size: SelfUITokens.Typography.ui))
            .foregroundStyle(theme.colors.muted)
        SelfUIPasswordInput(text: $currentPassword, label: "当前密码").disabled(isSubmitting)
        SelfUIPasswordInput(text: $newPassword, label: "新密码", hint: "至少 8 位字符").disabled(isSubmitting)
        SelfUIPasswordInput(text: $confirmPassword, label: "确认新密码", error: error ?? mismatchError).disabled(isSubmitting)
    }

    private var canSubmit: Bool { !currentPassword.isEmpty && !newPassword.isEmpty && !confirmPassword.isEmpty && !isSubmitting }
    private var saveButton: some View {
        Button(isSubmitting ? "保存中" : "保存", action: submit)
            .buttonStyle(SelfUISurfaceButtonStyle(variant: .primary, theme: theme))
            .disabled(!canSubmit)
    }

    private func cancel() { if !isSubmitting { isPresented = false } }
    private func submit() {
        guard canSubmit else { return }
        if newPassword != confirmPassword {
            mismatchError = "两次密码不一致"
            return
        }
        mismatchError = nil
        onSubmit(currentPassword, newPassword)
    }
}

/// Native account settings and security surface.
public struct SelfUIAccountSettings: View {
    public var identity: SelfUIAccountIdentity
    public var content: AnyView?
    public var linkedProvider: String?
    public var onPassword: (() -> Void)?
    public var onOAuth: (() -> Void)?
    public var onSignOut: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        identity: SelfUIAccountIdentity,
        linkedProvider: String? = "Enterprise OIDC",
        onPassword: (() -> Void)? = nil,
        onOAuth: (() -> Void)? = nil,
        onSignOut: (() -> Void)? = nil
    ) {
        self.identity = identity
        self.linkedProvider = linkedProvider
        self.onPassword = onPassword
        self.onOAuth = onOAuth
        self.onSignOut = onSignOut
        self.content = nil
    }

    public init<Content: View>(
        identity: SelfUIAccountIdentity,
        linkedProvider: String? = "Enterprise OIDC",
        onPassword: (() -> Void)? = nil,
        onOAuth: (() -> Void)? = nil,
        onSignOut: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.identity = identity
        self.linkedProvider = linkedProvider
        self.onPassword = onPassword
        self.onOAuth = onOAuth
        self.onSignOut = onSignOut
        self.content = AnyView(content())
    }

    public var body: some View {
        let isBound = !(linkedProvider?.isEmpty ?? true)
        ScrollView {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                SelfUIPageHeader(title: "账户")
                HStack(spacing: 16) {
                    let initial = String(identity.name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(1)).uppercased()
                    Text(initial.isEmpty ? "?" : initial)
                        .font(.system(size: 24, weight: .semibold))
                        .foregroundStyle(theme.colors.ink)
                        .frame(width: 60, height: 60)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 16))
                        .overlay { RoundedRectangle(cornerRadius: 16).stroke(theme.colors.line, lineWidth: 1) }
                    VStack(alignment: .leading, spacing: 4) {
                        Text(identity.name)
                            .font(.system(size: 21, weight: .bold))
                            .foregroundStyle(theme.colors.ink)
                        if let username = identity.username, !username.isEmpty {
                            let handle = username.hasPrefix("@") ? username : "@\(username)"
                            Text(handle)
                                .font(.system(size: 13))
                                .foregroundStyle(theme.colors.muted)
                        }
                        ViewThatFits(in: .horizontal) {
                            HStack(spacing: 24) {
                                if let email = identity.email, !email.isEmpty {
                                    Text(email)
                                        .font(.system(size: 13))
                                        .foregroundStyle(theme.colors.muted)
                                        .fixedSize(horizontal: true, vertical: false)
                                }
                                if let authMethod = identity.authMethod, !authMethod.isEmpty {
                                    Text(authMethod)
                                        .font(.system(size: 13))
                                        .foregroundStyle(theme.colors.muted)
                                        .fixedSize(horizontal: true, vertical: false)
                                }
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                if let email = identity.email, !email.isEmpty {
                                    Text(email)
                                        .font(.system(size: 13))
                                        .foregroundStyle(theme.colors.muted)
                                        .lineLimit(1)
                                        .minimumScaleFactor(0.85)
                                }
                                if let authMethod = identity.authMethod, !authMethod.isEmpty {
                                    Text(authMethod)
                                        .font(.system(size: 13))
                                        .foregroundStyle(theme.colors.muted)
                                }
                            }
                        }
                    }
                    Spacer(minLength: SelfUITokens.Spacing.sm)
                    if !identity.role.isEmpty {
                        HStack(spacing: 6) {
                            SelfUIIcon(kind: .shield, color: theme.colors.muted, size: 14)
                            Text(identity.role)
                                .font(.system(size: 12, weight: .medium))
                                .foregroundStyle(theme.colors.muted)
                        }
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 6))
                        .overlay { RoundedRectangle(cornerRadius: 6).stroke(theme.colors.line, lineWidth: 1) }
                        .fixedSize()
                        .frame(maxHeight: .infinity, alignment: .top)
                    }
                }
                #if os(iOS)
                .padding(16)
                #else
                .padding(28)
                #endif
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 16))
                .overlay { RoundedRectangle(cornerRadius: 16).stroke(theme.colors.line, lineWidth: 1) }
                if let content { content }
                if onPassword != nil || onOAuth != nil {
                    VStack(alignment: .leading, spacing: 0) {
                        Text("登录与安全")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundStyle(theme.colors.ink)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 24)
                            .padding(.vertical, 20)
                        Divider().overlay(theme.colors.line)
                        if let onPassword {
                            HStack(spacing: 18) {
                                SelfUIIcon(kind: .keyRound, label: "本地密码", color: theme.colors.muted, size: 20)
                                    .frame(width: 44, height: 44)
                                    .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 12))
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("本地密码")
                                        .font(.system(size: 14, weight: .medium))
                                        .foregroundStyle(theme.colors.ink)
                                    Text("已设置")
                                        .font(.system(size: 13))
                                        .foregroundStyle(theme.colors.muted)
                                }
                                Spacer(minLength: SelfUITokens.Spacing.sm)
                                Button("修改密码", action: onPassword)
                                    .frame(minWidth: 104, minHeight: 44)
                                    .buttonStyle(SelfUISurfaceButtonStyle(variant: .secondary, theme: theme))
                                    .selfUIPreviewAction("account:password") { onPassword() }
                            }
                            .padding(24)
                        }
                        if onPassword != nil && onOAuth != nil {
                            Divider().overlay(theme.colors.line)
                        }
                        if let onOAuth {
                            HStack(spacing: 18) {
                                SelfUIIcon(kind: .link2, label: "统一登录", color: theme.colors.muted, size: 20)
                                    .frame(width: 44, height: 44)
                                    .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 12))
                                VStack(alignment: .leading, spacing: 4) {
                                    HStack(spacing: 10) {
                                        Text("统一登录")
                                            .font(.system(size: 14, weight: .medium))
                                            .foregroundStyle(theme.colors.ink)
                                        SelfUIBadge(isBound ? "已绑定" : "未绑定", tone: isBound ? .success : .neutral)
                                    }
                                    if isBound, let linkedProvider {
                                        Text(linkedProvider)
                                            .font(.system(size: 13))
                                            .foregroundStyle(theme.colors.muted)
                                    }
                                }
                                Spacer(minLength: SelfUITokens.Spacing.sm)
                                Button(isBound ? "解除绑定" : "绑定账户", action: onOAuth)
                                    .frame(minWidth: 104, minHeight: 44)
                                    .buttonStyle(SelfUISurfaceButtonStyle(variant: isBound ? .danger : .secondary, theme: theme))
                                    .selfUIPreviewAction("account:oauth") { onOAuth() }
                            }
                            .padding(24)
                        }
                    }
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 16))
                    .overlay { RoundedRectangle(cornerRadius: 16).stroke(theme.colors.line, lineWidth: 1) }
                }
                if let onSignOut {
                    SelfUIButton("退出登录", variant: .secondary, leadingIcon: .logOut, action: onSignOut)
                }
            }
            .frame(maxWidth: 920, alignment: .leading)
            #if os(iOS)
            .padding(16)
            #else
            .padding(28)
            #endif
            .frame(maxWidth: .infinity)
        }
        .background(theme.colors.canvas)
    }
}
