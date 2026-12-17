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
    public var message: String

    public init(message: String) {
        self.message = message
    }

    public var body: some View {
        SelfUIInlineAlert(title: "认证失败", message: message, tone: .danger)
    }
}

/// Native authentication page frame.
public struct SelfUIAuthLayout<Content: View>: View {
    public var title: String
    public var subtitle: String?
    public var content: Content
    public var footer: AnyView?

    @Environment(\.selfUITheme) private var theme

    public init(
        title: String,
        subtitle: String? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.title = title
        self.subtitle = subtitle
        self.content = content()
        self.footer = nil
    }

    public init<Footer: View>(
        title: String,
        subtitle: String? = nil,
        @ViewBuilder content: () -> Content,
        @ViewBuilder footer: () -> Footer
    ) {
        self.title = title
        self.subtitle = subtitle
        self.content = content()
        self.footer = AnyView(footer())
    }

    public var body: some View {
        GeometryReader { proxy in
            ScrollView {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                    VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                        Text(title)
                            .font(.system(size: 28, weight: .bold))
                            .foregroundStyle(theme.colors.ink)
                        if let subtitle {
                            Text(subtitle)
                                .font(.system(size: SelfUITokens.Typography.body))
                                .foregroundStyle(theme.colors.muted)
                        }
                    }
                    content
                    if let footer {
                        footer
                    }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(maxWidth: 440, alignment: .leading)
                .selfUIPanel()
                .frame(maxWidth: .infinity, minHeight: max(0, proxy.size.height - SelfUITokens.Spacing.xl * 2), alignment: .center)
                .padding(SelfUITokens.Spacing.xl)
            }
        }
        .background(theme.colors.canvas)
    }
}

/// Full-screen native authentication loading state.
public struct SelfUIAuthLoadingScreen: View {
    public var title: String
    public var message: String?

    @Environment(\.selfUITheme) private var theme

    public init(title: String = "正在验证", message: String? = nil) {
        self.title = title
        self.message = message
    }

    public var body: some View {
        VStack(spacing: SelfUITokens.Spacing.md) {
            ProgressView().controlSize(.large)
            Text(title)
                .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                .foregroundStyle(theme.colors.ink)
            if let message {
                Text(message).foregroundStyle(theme.colors.muted)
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

    @Environment(\.selfUITheme) private var theme

    public init(current: Int, total: Int, label: String? = nil) {
        self.current = current
        self.total = total
        self.label = label
    }

    private var fraction: Double {
        guard total > 0 else { return 0 }
        return min(max(Double(current) / Double(total), 0), 1)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
            if let label {
                HStack {
                    Text(label).font(.caption).foregroundStyle(theme.colors.muted)
                    Spacer()
                    Text("\(min(current, total)) / \(total)").font(.caption).foregroundStyle(theme.colors.muted)
                }
            }
            ProgressView(value: fraction).tint(theme.colors.accent)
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
        SelfUICard(title: "认证设置", description: isAvailable ? "控制账户的安全验证方式。" : "认证设置当前不可用。") {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                Toggle("启用认证策略", isOn: $isEnabled)
                    .disabled(!isAvailable)
                    .frame(minHeight: SelfUITokens.Size.touchTarget)
                    .selfUIPreviewControl("auth-policy")
                content
            }
        }
    }
}

/// Native password field with reveal state.
public struct SelfUIPasswordInput: View {
    @Binding public var text: String
    public var label: String
    public var hint: String?
    public var error: String?

    @State private var localVisibility = false
    private var visibility: Binding<Bool>?
    private var isVisible: Bool { visibility?.wrappedValue ?? localVisibility }

    public init(text: Binding<String>, label: String, hint: String? = nil, error: String? = nil) {
        _text = text
        self.label = label
        self.hint = hint
        self.error = error
    }

    @_spi(Preview) public init(text: Binding<String>, label: String, error: String? = nil, visibility: Binding<Bool>) {
        self.init(text: text, label: label, error: error)
        self.visibility = visibility
    }

    public var body: some View {
        SelfUIField(label: label, hint: hint, error: error) {
            HStack(spacing: SelfUITokens.Spacing.xs) {
                Group {
                    if isVisible {
                        TextField(label, text: $text)
                    } else {
                        SecureField(label, text: $text)
                    }
                }
                .textFieldStyle(.roundedBorder)
                .selfUIPreviewControl("password-text")
                .selfUIPreviewEditor("password:\(label)", text: $text)
                Button(action: toggleVisibility) {
                    Image(systemName: isVisible ? "eye.slash" : "eye")
                }
                .buttonStyle(.plain)
                .frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
                .accessibilityLabel(isVisible ? "隐藏密码" : "显示密码")
                .selfUIPreviewControl("password-visibility")
                .selfUIPreviewAction("password-eye:\(label)", toggleVisibility)
            }
        }
    }

    private func toggleVisibility() {
        if let visibility { visibility.wrappedValue.toggle() }
        else { localVisibility.toggle() }
    }
}

/// Native OAuth account-link sheet.
public struct SelfUIAccountOAuthDialog: View {
    @Binding public var isPresented: Bool
    public var provider: String
    public var message: String?
    public var isSubmitting: Bool
    public var onContinue: () -> Void
    @Environment(\.selfUITracksPreviewControls) private var confinesPreview

    public init(
        isPresented: Binding<Bool>,
        provider: String,
        message: String? = nil,
        isSubmitting: Bool = false,
        onContinue: @escaping () -> Void
    ) {
        _isPresented = isPresented
        self.provider = provider
        self.message = message
        self.isSubmitting = isSubmitting
        self.onContinue = onContinue
    }

    public var body: some View {
        if confinesPreview {
            if isPresented {
                SelfUIConfinedModal(title: "关联 \(provider)", tracksInput: true) {
                    explanation
                } actions: {
                    Button("取消", action: cancel).buttonStyle(.bordered)
                        .selfUIPreviewAction("oauth:cancel", cancel)
                    continueButton.selfUIPreviewAction("oauth:continue", enabled: !isSubmitting, proceed)
                }
            }
        } else {
            Color.clear.sheet(isPresented: $isPresented) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text("关联 \(provider)").font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    explanation
                    HStack { Spacer(); Button("取消", action: cancel); continueButton }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 320)
            }
        }
    }

    private var explanation: some View {
        Text(message ?? "系统浏览器或平台授权界面将接管登录流程。").foregroundStyle(.secondary)
    }

    private var continueButton: some View {
        Button(isSubmitting ? "继续中" : "继续", action: proceed).buttonStyle(.borderedProminent).disabled(isSubmitting)
    }

    private func cancel() { isPresented = false }
    private func proceed() { if !isSubmitting { onContinue() } }
}

/// Native password-change sheet.
public struct SelfUIAccountPasswordDialog: View {
    @Binding public var isPresented: Bool
    public var isSubmitting: Bool
    public var error: String?
    public var onSubmit: (String, String) -> Void

    @State private var currentPassword = ""
    @State private var newPassword = ""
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
                    SelfUIConfinedModal(title: "更改密码", tracksInput: true) {
                        fields
                    } actions: {
                        Button("取消", action: cancel).buttonStyle(.bordered).disabled(isSubmitting)
                            .selfUIPreviewAction("account-password:cancel", cancel)
                        saveButton.selfUIPreviewAction("account-password:submit", enabled: canSubmit, submit)
                    }
                }
            }
            .onChange(of: isPresented) { if !$0 { currentPassword = ""; newPassword = "" } }
        } else {
            Color.clear.sheet(isPresented: $isPresented, onDismiss: { currentPassword = ""; newPassword = "" }) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.md) {
                    Text("更改密码").font(.system(size: SelfUITokens.Typography.heading, weight: .bold))
                    fields
                    HStack { Spacer(); Button("取消", action: cancel).disabled(isSubmitting); saveButton }
                }
                .padding(SelfUITokens.Spacing.xl)
                .frame(minWidth: 340)
                .interactiveDismissDisabled(isSubmitting)
            }
        }
    }

    @ViewBuilder private var fields: some View {
        SelfUIPasswordInput(text: $currentPassword, label: "当前密码").disabled(isSubmitting)
        SelfUIPasswordInput(text: $newPassword, label: "新密码", error: error).disabled(isSubmitting)
    }

    private var canSubmit: Bool { !currentPassword.isEmpty && !newPassword.isEmpty && !isSubmitting }
    private var saveButton: some View {
        Button(isSubmitting ? "保存中" : "保存", action: submit).buttonStyle(.borderedProminent).disabled(!canSubmit)
    }

    private func cancel() { if !isSubmitting { isPresented = false } }
    private func submit() { if canSubmit { onSubmit(currentPassword, newPassword) } }
}

/// Native account settings and security surface.
public struct SelfUIAccountSettings: View {
    public var identity: SelfUIAccountIdentity
    public var content: AnyView?
    public var onPassword: (() -> Void)?
    public var onOAuth: (() -> Void)?

    @Environment(\.selfUITheme) private var theme

    public init(
        identity: SelfUIAccountIdentity,
        onPassword: (() -> Void)? = nil,
        onOAuth: (() -> Void)? = nil
    ) {
        self.identity = identity
        self.onPassword = onPassword
        self.onOAuth = onOAuth
        self.content = nil
    }

    public init<Content: View>(
        identity: SelfUIAccountIdentity,
        onPassword: (() -> Void)? = nil,
        onOAuth: (() -> Void)? = nil,
        @ViewBuilder content: () -> Content
    ) {
        self.identity = identity
        self.onPassword = onPassword
        self.onOAuth = onOAuth
        self.content = AnyView(content())
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.lg) {
                SelfUIPageHeader(title: "账户设置", subtitle: identity.role)
                SelfUICard {
                    HStack(spacing: SelfUITokens.Spacing.md) {
                        SelfUIAvatar(name: identity.name, size: .large)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(identity.name)
                                .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                                .foregroundStyle(theme.colors.ink)
                            let meta = [identity.username, identity.email].compactMap { $0 }.joined(separator: " · ")
                            if !meta.isEmpty {
                                Text(meta).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                            if let authMethod = identity.authMethod {
                                Text(authMethod).font(.caption).foregroundStyle(theme.colors.muted)
                            }
                        }
                    }
                }
                if let content { content }
                HStack(spacing: SelfUITokens.Spacing.sm) {
                    if let onPassword {
                        Button("更改密码", action: onPassword).buttonStyle(.bordered)
                            .selfUIPreviewAction("account:password") { onPassword() }
                    }
                    if let onOAuth {
                        Button("关联账户", action: onOAuth).buttonStyle(.bordered)
                            .selfUIPreviewAction("account:oauth") { onOAuth() }
                    }
                }
            }
            .padding(SelfUITokens.Spacing.xl)
        }
        .background(theme.colors.canvas)
    }
}
