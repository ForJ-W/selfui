import Foundation
@_spi(Preview) import SelfUI
import SwiftUI

struct NativeFixturePage<Content: View>: View {
    @Environment(\.selfUITheme) private var theme
    let platform: String
    let title: String
    let content: Content

    init(_ platform: String, _ title: String, @ViewBuilder content: () -> Content) {
        self.platform = platform
        self.title = title
        self.content = content()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            content
        }
        .foregroundStyle(theme.colors.ink)
        .padding(28)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct NativeFixtureButton: View {
    let title: String
    let id: String
    let fullWidth: Bool
    let action: @MainActor () -> Void

    init(_ title: String, _ id: String, fullWidth: Bool = false, action: @escaping @MainActor () -> Void) {
        self.title = title
        self.id = id
        self.fullWidth = fullWidth
        self.action = action
    }

    var body: some View {
        SelfUIButton(title, fullWidth: fullWidth) { action() }
            .selfUIPreviewAction("fixture:\(id)", action)
    }
}

struct InteractiveControlFixture: View {
    let target: PreviewTarget
    let platform: String
    let stateId: String
    @Environment(\.selfUITheme) private var theme

    @State private var selected: String? = "balanced"
    @State private var date = ISO8601DateFormatter().date(from: "2026-10-15T12:00:00Z") ?? Date()
    @State private var isPinned = false
    @State private var isOpen: Bool
    @State private var values: [String: String] = [:]
    @State private var report = ""
    @State private var error: String?

    init(target: PreviewTarget, platform: String, stateId: String = "default") {
        self.target = target
        self.platform = platform
        self.stateId = stateId
        _isOpen = State(initialValue: stateId == "open")
    }

    private let options: [SelfUISelectOption] = [
        .init("fast", label: "优先速度"),
        .init("balanced", label: "均衡"),
        .init("safe", label: "优先安全"),
    ]
    private let fields: [SelfUIFormField] = [
        .init(name: "name", label: "名称", isRequired: true),
        .init(name: "strategy", label: "策略", kind: .select, value: "balanced", options: [
            .init("balanced", label: "均衡"), .init("fast", label: "快速"),
        ]),
        .init(name: "replicas", label: "副本数", kind: .number, value: "2", minimum: 1, maximum: 10),
        .init(name: "confirm", label: "确认创建", kind: .checkbox, isRequired: true),
    ]

    private var title: String {
        switch target {
        case .select: "Select"
        case .dateField: "DateField"
        case .actionMenu: "ActionMenu"
        case .formDialog: "FormDialog"
        case .secretDialog: "SecretDialog"
        default: target.rawValue
        }
    }

    var body: some View {
        ZStack {
            NativeFixturePage(platform, title) {
                switch target {
                case .select:
                    VStack(alignment: .leading, spacing: 10) {
                        SelfUISelect(label: "运行策略", options: options, selection: $selected, initialOpen: stateId == "open")
                        Text("当前值：\(selected ?? "balanced")")
                            .font(.caption)
                            .foregroundStyle(theme.colors.muted)
                    }
                    .frame(width: 260, alignment: .leading)
                case .dateField:
                    VStack(alignment: .leading, spacing: 10) {
                        SelfUIDateField(label: "开始日期", value: $date, initialOpen: stateId == "open")
                        Text("点日历图标或直接键入")
                            .font(.caption)
                            .foregroundStyle(theme.colors.muted)
                        let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
                        Text(verbatim: "已选择 \(c.year ?? 2026) 年 \(c.month ?? 10) 月 \(c.day ?? 15) 日")
                            .font(.caption)
                            .foregroundStyle(theme.colors.muted)
                    }
                    .frame(maxWidth: 320, alignment: .leading)
                case .actionMenu:
                    HStack(spacing: 12) {
                        Text("成员列表行")
                            .font(.system(size: SelfUITokens.Typography.ui))
                            .foregroundStyle(theme.colors.ink)
                        Spacer(minLength: 0)
                        SelfUIActionMenu(label: "更多操作", items: [
                            .init(label: "刷新", action: {}),
                            .init(label: "停用", isDisabled: true),
                            .init(label: "删除", isDanger: true, action: {}),
                        ], initialOpen: stateId == "open")
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .frame(maxWidth: 320)
                    .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 9))
                    .overlay {
                        RoundedRectangle(cornerRadius: 9)
                            .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                    }
                case .formDialog:
                    SelfUIButton("打开结构化表单", variant: .primary) { open() }
                    Text("包含必填、选择、数值和确认字段。")
                case .secretDialog:
                    SelfUIButton("显示一次性密钥", variant: .primary) { open() }
                default:
                    EmptyView()
                }
                if !report.isEmpty { Text(report) }
            }
            .allowsHitTesting(!isOpen)
            .accessibilityHidden(isOpen)
            if target == .formDialog {
                SelfUIFormDialog(isPresented: $isOpen, title: "创建示例资源", fields: fields, values: $values, error: error) { form in
                    let name = (form["name"] ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !name.isEmpty else { error = "请输入名称。"; return }
                    report = "已创建 \(name)"
                    isOpen = false
                }
            } else if target == .secretDialog {
                SelfUISecretDialog(
                    isPresented: $isOpen,
                    title: "新访问密钥",
                    label: "一次性密钥",
                    hint: "此密钥仅展示一次，请妥善保存。",
                    value: "DEMO_ONLY_7J5H3K2M9Q",
                    error: error
                ) { _ in
                    report = "一次性值已从页面移除"
                    isOpen = false
                }
            }
        }
    }

    private func open() {
        error = nil
        report = ""
        values = ["notify": "true"]
        isOpen = true
    }
}

struct AccountControlFixture: View {
    private enum Modal { case password, oauth }

    let target: PreviewTarget
    let platform: String
    let stateId: String
    @State private var modal: Modal?
    @State private var linked = false
    @State private var report = ""
    @State private var error: String?

    init(target: PreviewTarget, platform: String, stateId: String = "default") {
        self.target = target
        self.platform = platform
        self.stateId = stateId
        let initialModal: Modal?
        if (target == .accountPasswordDialog && stateId == "open")
            || (target == .accountSettings && stateId == "password-dialog") {
            initialModal = .password
        } else if target == .accountOAuthDialog && stateId == "open" {
            initialModal = .oauth
        } else {
            initialModal = nil
        }
        _modal = State(initialValue: initialModal)
    }

    var body: some View {
        ZStack {
            Group {
                if target == .accountSettings {
                    SelfUIAccountSettings(
                        identity: .init(
                            name: "Example User",
                            role: "成员",
                            username: "example",
                            email: "user@example.test",
                            authMethod: "本次登录：密码"
                        ),
                        linkedProvider: linked ? "Enterprise OIDC" : nil,
                        onPassword: { open(.password) },
                        onOAuth: { open(.oauth) },
                        onSignOut: { report = "已在本地清除演示会话。" }
                    ) {
                        if !report.isEmpty { SelfUIBadge(report, tone: .success) }
                    }
                } else {
                    NativeFixturePage(platform, target == .accountPasswordDialog ? "AccountPasswordDialog" : "AccountOAuthDialog") {
                        if target == .accountPasswordDialog {
                            SelfUIButton("打开修改密码", variant: .primary) { open(.password) }
                        } else {
                            SelfUIButton("打开绑定 OAuth", variant: .primary) { open(.oauth) }
                        }
                        if !report.isEmpty { SelfUIBadge(report, tone: .success) }
                    }
                }
            }
            .allowsHitTesting(modal == nil)
            .accessibilityHidden(modal != nil)
            SelfUIAccountPasswordDialog(isPresented: presented(.password), error: error) { current, replacement in
                guard current == "selfui", replacement.count >= 8, replacement != current else {
                    error = "演示当前密码为 selfui，新密码须至少 8 个字符。"
                    return
                }
                report = "示例密码已更新"
                modal = nil
            }
            SelfUIAccountOAuthDialog(isPresented: presented(.oauth), provider: "Enterprise OIDC") {
                linked.toggle()
                report = linked ? "示例绑定完成" : "已解除绑定"
                modal = nil
            }
        }
    }

    private var status: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("仅使用演示账户。当前密码示例：selfui。请勿输入真实凭据。")
            Text(linked ? "演示身份源：已关联" : "演示身份源：未关联")
            if !report.isEmpty { SelfUIBadge(report, tone: .success) }
        }
    }

    private func open(_ next: Modal) {
        error = nil
        report = ""
        modal = next
    }

    private func presented(_ expected: Modal) -> Binding<Bool> {
        Binding(get: { modal == expected }, set: { if !$0 && modal == expected { modal = nil } })
    }
}
