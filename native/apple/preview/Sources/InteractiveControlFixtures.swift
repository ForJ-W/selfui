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
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

struct NativeFixtureButton: View {
    let title: String
    let id: String
    let action: @MainActor () -> Void

    init(_ title: String, _ id: String, action: @escaping @MainActor () -> Void) {
        self.title = title
        self.id = id
        self.action = action
    }

    var body: some View {
        SelfUIButton(title) { action() }
            .selfUIPreviewAction("fixture:\(id)", action)
    }
}

struct InteractiveControlFixture: View {
    let target: PreviewTarget
    let platform: String
    let stateId: String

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
        .init(name: "name", label: "项目名称", isRequired: true, placeholder: "例如：演示项目"),
        .init(name: "team", label: "团队", kind: .select, value: "design", options: [
            .init("design", label: "设计"), .init("build", label: "研发"), .init("archived", label: "已归档", isDisabled: true),
        ]),
        .init(name: "note", label: "说明", kind: .textarea, placeholder: "可选"),
        .init(name: "notify", label: "发送演示通知", kind: .checkbox, value: "true"),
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
                    SelfUISelect(label: "运行策略", options: options, selection: $selected, initialOpen: stateId == "open")
                    Text("当前值：\(selected ?? "balanced")")
                case .dateField:
                    SelfUIDateField(label: "开始日期", value: $date, initialOpen: stateId == "open")
                    let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
                    Text("已选择 \(c.year ?? 2026) 年 \(c.month ?? 10) 月 \(c.day ?? 15) 日")
                case .actionMenu:
                    SelfUIActionMenu(label: "项目操作", items: [
                        .init(label: "常用操作", kind: .label),
                        .init(label: "复制名称", action: { report = "已在当前会话标记复制：项目 Alpha。" }),
                        .init(label: "置顶", kind: .checkbox, isChecked: isPinned, checkedChanged: { isPinned = $0 }),
                        .init(label: "分隔", kind: .separator),
                        .init(label: "删除", isDanger: true, isDisabled: true),
                    ], initialOpen: stateId == "open")
                    Text(isPinned ? "项目已置顶" : "项目未置顶")
                case .formDialog:
                    Text("填写名称、备注与通知选项，只影响当前会话。")
                    NativeFixtureButton("新建演示项目", "form:open", action: open)
                case .secretDialog:
                    Text("请使用演示密钥 demo-secret，不要输入真实密钥。")
                    NativeFixtureButton("输入演示密钥", "secret:open", action: open)
                default:
                    EmptyView()
                }
                if !report.isEmpty { Text(report) }
            }
            .allowsHitTesting(!isOpen)
            .accessibilityHidden(isOpen)
            if target == .formDialog {
                SelfUIFormDialog(isPresented: $isOpen, title: "新建项目", fields: fields, values: $values, error: error) { form in
                    let name = (form["name"] ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
                    guard !name.isEmpty else { error = "请输入项目名称。"; return }
                    let notifications = form["notify"] == "true" ? "已启用" : "未启用"
                    let team = form["team"] ?? ""
                    report = "已创建演示项目：\(name) · 团队 \(team) · 通知\(notifications)。"
                    isOpen = false
                }
            } else if target == .secretDialog {
                SelfUISecretDialog(
                    isPresented: $isOpen,
                    title: "新访问密钥",
                    label: "一次性密钥",
                    hint: "此密钥仅展示一次，请妥善保存。",
                    value: "sk_demo_9f8a_selfui_2M9Q",
                    error: error
                ) { _ in
                    report = "已保存一次性演示密钥。"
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
                    ScrollView {
                        VStack(alignment: .leading, spacing: 16) {
                            SelfUIAccountSettings(
                                identity: .init(
                                    name: "Example User",
                                    role: "成员",
                                    username: "example",
                                    email: "user@example.test",
                                    authMethod: "本地密码登录"
                                )
                            ) {
                                accountCards
                                if !report.isEmpty { SelfUIBadge(report, tone: .success) }
                            }
                        }
                        .frame(maxWidth: 900, alignment: .leading)
                        .padding(28)
                        .frame(maxWidth: .infinity, alignment: .center)
                    }
                } else {
                    NativeFixturePage(platform, target == .accountPasswordDialog ? "AccountPasswordDialog" : "AccountOAuthDialog") {
                        status
                        if target == .accountPasswordDialog {
                            NativeFixtureButton("更改演示密码", "account-password:open") { open(.password) }
                        } else {
                            NativeFixtureButton("演示身份源", "account-oauth:open") { open(.oauth) }
                        }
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
                report = "本地密码流程已完成；未保存输入。"
                modal = nil
            }
            SelfUIAccountOAuthDialog(isPresented: presented(.oauth), provider: "演示身份源",
                message: linked ? "继续后解除演示关联，不会连接外部服务。" : "继续后添加演示关联，不会打开外部授权页面。") {
                    linked.toggle()
                    report = linked ? "已在本地关联。" : "已解除本地关联。"
                    modal = nil
                }
        }
    }

    @ViewBuilder
    private var accountCards: some View {
        #if os(macOS)
        HStack(alignment: .top, spacing: 16) {
            passwordSecurityCard.frame(maxWidth: .infinity, alignment: .leading)
            oauthSecurityCard.frame(maxWidth: .infinity, alignment: .leading)
        }
        #else
        VStack(alignment: .leading, spacing: 12) {
            passwordSecurityCard
            oauthSecurityCard
        }
        #endif
    }

    private var passwordSecurityCard: some View {
        SelfUICard(title: "密码安全", description: "建议定期更换登录密码，新密码至少需要 8 位字符。") {
            SelfUIBadge("已设置密码", tone: .success)
        } actions: {
            SelfUIButton("更改密码", variant: .secondary, size: .small) { open(.password) }
                .selfUIPreviewAction("account:password") { open(.password) }
        }
    }

    private var oauthSecurityCard: some View {
        SelfUICard(title: "第三方身份关联", description: "绑定外部 OIDC 身份源后，可快捷完成单点登录。") {
            SelfUIBadge(linked ? "已关联示例身份源" : "未关联", tone: linked ? .success : .neutral)
        } actions: {
            SelfUIButton("关联账户", variant: .secondary, size: .small) { open(.oauth) }
                .selfUIPreviewAction("account:oauth") { open(.oauth) }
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
