@_spi(Preview) import SelfUI
import SwiftUI

@MainActor
extension FixtureView {
    private func section<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            PreviewFixtureHeading(platform: platform, title: title)
            VStack(alignment: .leading, spacing: 14, content: content)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .foregroundStyle(theme.colors.ink)
        .padding(28)
    }

    private var coreTitle: String {
        switch state.target {
        case .checkboxField: "CheckboxField"
        case .keyValue: "KeyValue"
        case .emptyState: "EmptyState"
        default: state.target.rawValue.split(separator: "-").map(\.capitalized).joined()
        }
    }

    var coreComponent: some View {
        section(coreTitle) {
            switch state.target {
            case .input:
                VStack(alignment: .leading, spacing: 14) {
                    field(.input, text: $state.input, label: "邮箱", placeholder: "name@example.com", description: "不会向外部服务发送数据")
                    SelfUITextField(text: .constant("只读示例"), label: "禁用状态", isEnabled: false, isReadOnly: true)
                }
                .frame(maxWidth: 280, alignment: .leading)
            case .toggle:
                VStack(alignment: .leading, spacing: 10) {
                    SelfUISwitch(isOn: $state.checked, label: "自动保存")
                        .modifier(TargetRegion(action: .switchValue))
                    SelfUISwitch(isOn: .constant(true), label: "发送使用统计")
                    SelfUISwitch(isOn: .constant(false), label: "保持登录", isEnabled: false)
                    Text("状态：\(state.checked ? "已开启" : "已关闭")").font(.caption).foregroundStyle(theme.colors.muted)
                }
                .frame(maxWidth: 360, alignment: .leading)
            case .checkbox:
                SelfUICheckbox(isOn: $state.checked, label: "启用通知").modifier(TargetRegion(action: .switchValue))
                SelfUICheckbox(isOn: .constant(false), label: "全选部分项目", isIndeterminate: true)
                Text("checked：\(state.checked ? "true" : "false")").font(.caption).foregroundStyle(theme.colors.muted)
            case .checkboxField:
                SelfUICheckboxField(isOn: $state.checked, label: "启用通知", description: "只在安全事件发生时发送邮件。")
                    .modifier(TargetRegion(action: .switchValue))
            case .badge:
                VStack(alignment: .leading, spacing: 8) {
                    SelfUIBadge("在线", tone: .success, dot: true)
                    HStack(spacing: 8) {
                        SelfUIBadge("默认", tone: .neutral, dot: true)
                        SelfUIBadge("信息", tone: .info, dot: true)
                        SelfUIBadge("成功", tone: .success, dot: true)
                        SelfUIBadge("警告", tone: .warning, dot: true)
                        SelfUIBadge("失败", tone: .danger, dot: true)
                    }
                }
            case .tag:
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 8) {
                        SelfUITag("设计系统", tone: .info, leadingIcon: .tag, onRemove: {})
                        SelfUITag("前端", tone: .neutral, onRemove: {})
                        SelfUITag("可用", tone: .success)
                    }
                    HStack(spacing: 8) {
                        SelfUITag("默认", tone: .neutral)
                        SelfUITag("信息", tone: .info)
                        SelfUITag("成功", tone: .success)
                        SelfUITag("警告", tone: .warning)
                        SelfUITag("危险", tone: .danger)
                    }
                    Text("切换样式、尺寸或执行移除操作。")
                        .font(.caption)
                        .foregroundStyle(theme.colors.muted)
                }
            case .avatar:
                HStack(spacing: 12) {
                    SelfUIAvatar(name: "Example User")
                    SelfUIAvatar(name: "Example User")
                    SelfUIAvatar(name: "SelfUI", useBrandMark: true)
                }
            case .emptyState:
                SelfUIEmptyState(
                    title: state.checked ? "已邀请 Example User" : "还没有成员",
                    message: state.checked ? "已加入本地演示列表。" : "邀请第一位成员后，他们会出现在这里。",
                    actionLabel: state.checked ? "清空" : "邀请成员",
                    actionVariant: state.checked ? .secondary : .primary,
                    actionIcon: state.checked ? nil : .plus
                ) {
                    state.activate(.toggleEmpty)
                }
            case .keyValue:
                SelfUIKeyValue(items: [
                    .init("名称", "Example workspace"),
                    .init("状态", "正常", badgeTone: .success, badgeDot: true),
                    .init("区域", "Asia / Shanghai"),
                    .init("更新时间", "刚刚"),
                ])
            case .statistic:
                let statColumns = platform == "macOS"
                    ? Array(repeating: GridItem(.flexible(), spacing: SelfUITokens.Spacing.md, alignment: .top), count: 3)
                    : [GridItem(.adaptive(minimum: 180), spacing: SelfUITokens.Spacing.md, alignment: .top)]
                LazyVGrid(
                    columns: statColumns,
                    spacing: SelfUITokens.Spacing.md
                ) {
                    SelfUIStatistic(item: .init("活跃成员", "24", detail: "较上周", unit: "人", trend: "+3", trendTone: .success))
                        .frame(maxWidth: .infinity, alignment: .leading)
                    SelfUIStatistic(item: .init("部署成功率", "99.8", detail: "最近 30 天", unit: "%", trend: "+0.4%", trendTone: .success))
                        .frame(maxWidth: .infinity, alignment: .leading)
                    SelfUIStatistic(item: .init("待处理告警", "2", detail: "过去 24 小时", trend: "需关注", trendTone: .warning))
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            case .progress, .meter:
                if state.target == .progress {
                    VStack(alignment: .leading, spacing: 12) {
                        SelfUIProgress(value: 0.72, label: "上传进度", valueText: "72%", tone: .success)
                        SelfUIProgress(value: Double(state.progress) / 100, label: "数据迁移", valueText: "2 / 5 项", tone: .info)
                        SelfUIProgress(value: 0, label: "等待处理", valueText: "0%")
                    }
                } else {
                    VStack(alignment: .leading, spacing: 12) {
                        SelfUIMeter(value: 0.40, label: "内存", valueText: "6.4 GB / 16.0 GB", tone: .warning)
                        SelfUIMeter(value: 0.38, label: "CPU", valueText: "38% / 100%", tone: .success)
                        SelfUIMeter(value: 0.36, label: "存储", valueText: "1.8 TB / 5.0 TB", tone: .info)
                    }
                }
            default:
                if state.target.rawValue.hasPrefix("chat-") { chatComponent } else { extendedCore }
            }
        }
    }

    var authSettings: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                SelfUIPageHeader(
                    title: "统一认证配置",
                    subtitle: "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
                    eyebrow: "AUTH SETTINGS"
                )

                SelfUICard {
                    VStack(alignment: .leading, spacing: 16) {
                        HStack(alignment: .top, spacing: 12) {
                            SelfUIIcon(kind: .shieldCheck, color: theme.colors.ink, size: 16)
                                .padding(.top, 2)
                            VStack(alignment: .leading, spacing: 2) {
                                Text("统一认证")
                                    .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                                    .foregroundStyle(theme.colors.ink)
                                Text("保存后生效，无需重启。")
                                    .font(.system(size: SelfUITokens.Typography.small))
                                    .foregroundStyle(theme.colors.muted)
                            }
                            Spacer(minLength: 8)
                            SelfUIBadge(state.policy ? "已启用" : "未启用", tone: state.policy ? .success : .neutral)
                        }
                        SelfUIInlineAlert(message: "当前使用内存存储，重启会丢失配置。生产环境请使用持久化存储。", tone: .warning)
                        SelfUICheckbox(isOn: $state.policy, label: "启用统一认证")
                            .selfUIPreviewControl("auth-policy")

                        #if os(macOS)
                        Group {
                            field(.issuer, text: $state.issuer, label: "发现地址", enabled: state.policy)
                            HStack(alignment: .top, spacing: 20) {
                                field(.client, text: $state.client, label: "客户端 ID", enabled: state.policy)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                SelfUIPasswordInput(text: $state.demoText, label: "客户端密钥", placeholder: "输入以替换密钥", hint: "已保存；留空保留原密钥。")
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }
                            SelfUITextField(text: .constant("https://app.example.test/auth/callback"), label: "回调地址", description: "指向本应用 API，在身份服务登记相同地址；路径可自定义。", isEnabled: state.policy)
                            HStack(alignment: .top, spacing: 20) {
                                SelfUISelect(
                                    label: "客户端认证方式",
                                    options: [
                                        .init("post", label: "POST（默认）"),
                                        .init("basic", label: "HTTP Basic"),
                                    ],
                                    selection: $state.authClientMethod,
                                    isEnabled: state.policy
                                )
                                .frame(maxWidth: .infinity, alignment: .leading)
                                SelfUITextField(text: .constant("168"), label: "登录有效期（小时）", description: "1–720 小时，仅影响新会话。", isEnabled: state.policy)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }
                            HStack(alignment: .top, spacing: 20) {
                                SelfUITextField(text: $state.authScopes, label: "授权范围", description: "空格分隔，按所填范围申请，不自动追加。", isEnabled: state.policy)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                SelfUISelect(
                                    label: "PKCE",
                                    options: [
                                        .init("s256", label: "S256（推荐）"),
                                        .init("none", label: "关闭 PKCE"),
                                    ],
                                    selection: $state.pkceMethod,
                                    description: "推荐 S256；不支持时不会自动降级。",
                                    isEnabled: state.policy
                                )
                                .frame(maxWidth: .infinity, alignment: .leading)
                            }
                        }
                        #else
                        VStack(alignment: .leading, spacing: 12) {
                            field(.issuer, text: $state.issuer, label: "发现地址", enabled: state.policy)
                            field(.client, text: $state.client, label: "客户端 ID", enabled: state.policy)
                            SelfUIPasswordInput(text: $state.demoText, label: "客户端密钥", placeholder: "输入以替换密钥", hint: "已保存；留空保留原密钥。")
                            SelfUITextField(text: .constant("https://app.example.test/auth/callback"), label: "回调地址", description: "指向本应用 API，在身份服务登记相同地址；路径可自定义。", isEnabled: state.policy)
                            SelfUISelect(
                                label: "客户端认证方式",
                                options: [
                                    .init("post", label: "POST（默认）"),
                                    .init("basic", label: "HTTP Basic"),
                                ],
                                selection: $state.authClientMethod,
                                isEnabled: state.policy
                            )
                            SelfUITextField(text: .constant("168"), label: "登录有效期（小时）", description: "1–720 小时，仅影响新会话。", isEnabled: state.policy)
                            SelfUITextField(text: $state.authScopes, label: "授权范围", description: "空格分隔，按所填范围申请，不自动追加。", isEnabled: state.policy)
                            SelfUISelect(
                                label: "PKCE",
                                options: [
                                    .init("s256", label: "S256（推荐）"),
                                    .init("none", label: "关闭 PKCE"),
                                ],
                                selection: $state.pkceMethod,
                                description: "推荐 S256；不支持时不会自动降级。",
                                isEnabled: state.policy
                            )
                        }
                        #endif

                        SelfUIDisclosure(title: "高级配置", isExpanded: $state.demoNavExpanded) {
                            VStack(alignment: .leading, spacing: 10) {
                                Text("UserInfo 字段映射，支持 user.id 等点分路径；不会改写本地管理员登录名。")
                                    .font(.caption)
                                    .foregroundStyle(theme.colors.muted)
                                SelfUITextField(text: .constant("sub"), label: "用户 ID 字段")
                                SelfUITextField(text: .constant("preferred_username"), label: "用户名字段")
                                SelfUITextField(text: .constant("name"), label: "显示名称字段")
                                SelfUITextField(text: .constant("email"), label: "邮箱字段")
                            }
                        }
                        SelfUICheckboxField(
                            isOn: $state.ssoEnabled,
                            label: "单点登录与退出",
                            description: "统一认证启用时，登录与退出同步身份提供方会话。"
                        )
                        SelfUITag("Authorization Code")
                        SelfUICopyValue(label: "复制回调地址", value: "https://app.example.test/auth/callback")

                        if !state.report.isEmpty {
                            if state.invalidReport { SelfUIAuthError(message: state.report) }
                            else {
                                SelfUIInlineAlert(
                                    title: "发现文档可用",
                                    message: "https://identity.example.test · 头像可用 · 单点登录可用 · \(state.report)",
                                    tone: .success
                                )
                            }
                        }
                        HStack(spacing: 10) {
                            button("重新加载", .reset)
                            button("测试连接", .verify, enabled: state.policy)
                            button("保存", .savePolicy, variant: .primary)
                        }
                    }
                }
            }
            .frame(maxWidth: 720, alignment: .leading)
            .padding(28)
            .frame(maxWidth: .infinity, alignment: .center)
        }
        .foregroundStyle(theme.colors.ink)
    }

}

@MainActor
extension FixtureView {
    var authLayoutDemo: some View {
        SelfUIAuthLayout(title: "登录 Example", brandName: "Example", content: {
            VStack(alignment: .leading, spacing: 12) {
                SelfUITextField(text: $state.input, label: "用户名")
                SelfUIPasswordInput(text: $state.demoText, label: "密码")
                button("登录", .toggleDemo, variant: .primary, fullWidth: true)
                if state.demoActive {
                    Text("已提交演示账号：\(state.input.isEmpty ? "demo" : state.input)")
                        .font(.caption)
                        .foregroundStyle(theme.colors.muted)
                }
            }
        })
    }

    @ViewBuilder
    var extendedCore: some View {
        switch state.target {
        case .textarea:
            SelfUITextarea(text: $state.demoText)
                .frame(height: 112)
                .modifier(TargetRegion(action: .demoEdit))
        case .field:
            VStack(alignment: .leading, spacing: 14) {
                SelfUIField(label: "工作区名称", hint: "支持英文和中文") {
                    TextField("工作区名称", text: $state.demoText)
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
                        .modifier(TargetRegion(action: .demoEdit))
                }
                SelfUIInlineAlert(message: "错误态示例：下方值故意无效，用于展示 HTTPS 路径校验提示。", tone: .warning)
                SelfUIField(label: "回调地址", error: "请输入独立的 HTTPS 回调路径") {
                    TextField("回调地址", text: .constant("not-a-url"))
                        .textFieldStyle(.plain)
                        .font(.system(size: SelfUITokens.Typography.ui))
                        .foregroundStyle(theme.colors.ink)
                        .padding(.horizontal, SelfUITokens.Spacing.md)
                        .frame(maxWidth: .infinity, minHeight: SelfUITokens.Size.controlDefault, alignment: .leading)
                        .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                        .overlay {
                            RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                                .stroke(theme.colors.danger, lineWidth: SelfUITokens.Border.width)
                        }
                }
            }
            .frame(maxWidth: 280, alignment: .leading)
        case .searchField:
            SelfUISearchField(text: $state.demoText, placeholder: "搜索成员")
                .frame(width: 260, alignment: .leading)
            let names = ["Ada Chen", "Lin Zhou", "Example User"].filter { $0.localizedCaseInsensitiveContains(state.demoText) }
            Text(state.demoText.isEmpty ? "输入关键词开始搜索" : (names.isEmpty ? "没有匹配结果" : names.joined(separator: " · ")))
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
        case .card:
            SelfUICard(
                title: "生产环境",
                description: "Asia / Shanghai · 最近更新于 2 分钟前",
                status: "运行中",
                statusTone: .success,
                tags: ["API", "v2"],
                content: {
                    Text(state.demoActive ? "已展开部署摘要与运行状态。" : "卡片正文可组合任意 SelfUI 内容，状态、标签和操作分别保持独立语义。")
                },
                actions: { button("查看", .toggleDemo, size: .small) },
                footer: {
                    Text("过去 24 小时可用性 99.99%")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            )
        case .pageHeader:
            SelfUIPageHeader(
                title: "工作区成员",
                subtitle: "管理团队成员、角色和访问状态。",
                eyebrow: "WORKSPACE",
                actions: {
                    button("邀请成员", .toggleDemo, variant: .primary)
                }
            )
        case .toolbar:
            HStack(spacing: 8) {
                SelfUISearchField(text: $state.demoText, placeholder: "搜索成员")
                    .frame(minWidth: 120, maxWidth: 240)
                SelfUIButton("筛选", variant: .secondary) {}
                    .fixedSize()
                SelfUIButton("添加", variant: .primary, leadingIcon: .plus) {}
                    .fixedSize()
            }
            .frame(maxWidth: 780, alignment: .leading)
        case .loadingRows:
            SelfUILoadingRows(rows: 4)
            Text("aria-label：正在加载示例成员")
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
        case .errorNotice:
            if state.demoActive {
                SelfUIBadge("已恢复", tone: .success)
            } else {
                SelfUIErrorNotice(message: "示例请求失败，重试不会连接真实服务。", retry: { state.activate(.toggleDemo) })
            }
            button("切换错误状态", .toggleDemo)
        case .timeline:
            SelfUITimeline(items: [
                .init("构建镜像", description: "commit 82ad37c · linux/amd64", meta: "10:20", tone: .success),
                .init("推送镜像", description: "镜像已推送到私有注册表。", meta: "10:22", tone: .success),
                .init("切换生产流量", description: "正在验证健康检查和真实请求。", meta: "10:24", tone: .info, actionLabel: "查看日志", onAction: {}),
                .init("完成验收"),
            ])
        case .capabilityStatusList:
            SelfUICapabilityStatusList(items: [
                .init("runtime:docker", "OK", tone: .success),
                .init("network:bridge", "DEGRADED", tone: .warning, detail: "桥接网络不可用，已回退到默认网络。"),
                .init("transport:secure-tunnel", "UNAVAILABLE", tone: .danger, detail: "未安装传输组件。"),
            ])
        case .table:
            SelfUITable(
                columns: [.init("name", label: "名称"), .init("status", label: "状态")],
                rows: [
                    .init("alpha", values: ["name": "主节点", "status": "正常"], badges: ["status": .success]),
                ],
                caption: "资源状态示例"
            )
        case .authDivider:
            VStack(alignment: .leading, spacing: 10) {
                SelfUIButton("使用密码登录", variant: .primary, fullWidth: true) { state.activate(.loadStart) }
                SelfUIAuthDivider(label: "或")
                SelfUIButton("使用单点登录", fullWidth: true) { state.activate(.loadSuccess) }
            }
            .frame(maxWidth: 320, alignment: .leading)
        case .passwordInput:
            SelfUIPasswordInput(text: $state.demoText, label: "密码", placeholder: "输入密码", hint: "点击右侧按钮显示或隐藏输入内容", visibility: $state.demoPasswordVisible)
                .frame(maxWidth: 320, alignment: .leading)
        case .authProgress:
            VStack(spacing: 12) {
                SelfUIAuthProgress(current: state.demoStep, total: 3, label: "正在连接身份服务", onLocal: { state.activate(.nextStep) })
                SelfUIButton(state.demoActive ? "正在连接…" : "重新展示进度", size: .small, fullWidth: true) { state.activate(.toggleDemo) }
            }
            .frame(maxWidth: 320)
        case .authError:
            VStack(alignment: .leading, spacing: 10) {
                SelfUIAuthError(
                    message: "身份服务暂不可用，请重试。",
                    onRetry: { state.activate(.toggleDemo) },
                    onPasswordLogin: { state.activate(.toggleDemo) }
                )
                button("切换错误状态", .toggleDemo, size: .small)
            }
            .frame(maxWidth: 360, alignment: .leading)
        case .loadState:
            SelfUILoadState(state: state.demoLoad, message: state.demoLoad == .error ? "示例查询失败" : nil, retry: { state.activate(.loadSuccess) }) {
                SelfUIKeyValue(items: [.init("查询状态", "成功"), .init("示例数据", "3 条记录")])
            }
        default:
            navigationDemo
        }
    }
}

@MainActor
extension FixtureView {
    @ViewBuilder
    var navigationDemo: some View {
        let segmentedItems: [SelfUITabItem] = [.init("details", label: "全部"), .init("active", label: "有效"), .init("disabled", label: "不可用", isDisabled: true)]
        let tabs: [SelfUITabItem] = [.init("details", label: "详情"), .init("access", label: "访问")]
        switch state.target {
        case .checkboxGroup:
            SelfUICheckboxGroup(label: "通知方式", description: "可以选择多种渠道。", isRequired: true, options: [
                .init("email", label: "邮件", description: "发送到账户当前邮箱。"),
                .init("webhook", label: "Webhook", description: "推送到自定义 HTTPS 地址。"),
                .init("sms", label: "短信", isDisabled: true),
            ], selectedValues: $state.demoChecks)
        case .breadcrumbs:
            SelfUIBreadcrumbs(items: state.demoActive
                ? [.init("资源")]
                : [.init("资源", action: { state.activate(.toggleDemo) }), .init("当前目录")])
            Text(state.demoActive ? "已返回根目录" : "当前目录")
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
        case .pagination:
            SelfUIPagination(page: state.demoPage, pageCount: 12, pageSize: 10, totalItems: 118, onPrevious: { state.activate(.previousPage) }, onNext: { state.activate(.nextPage) })
        case .navGroup:
            SelfUINavGroup(title: "基础组件", meta: "@selfui/core", count: 3, overviewLabel: "查看全部分类", items: [
                .init(id: "sum", label: "概览", isSelected: state.demoChoice == "sum"),
                .init(id: "members", label: "成员", isSelected: state.demoChoice == "members"),
                .init(id: "settings", label: "设置", isSelected: state.demoChoice == "settings"),
            ], expansion: $state.demoNavExpanded, onSelect: { state.demoChoice = $0.id })
            Text("整行都能展开收起；进入「基础组件」这一层的是面板第一行。")
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
        case .segmentedControl:
            SelfUISegmentedControl(items: segmentedItems, selection: $state.demoChoice)
        case .tabs:
            SelfUITabs(items: tabs, selection: $state.demoChoice) { id in
                if id == "access" {
                    AnyView(SelfUICopyValue(label: "复制链接", value: "https://example.com/resource-01"))
                } else {
                    AnyView(SelfUIKeyValue(items: [.init("标识", "resource-01"), .init("状态", "正常", badgeTone: .success, badgeDot: true)]))
                }
            }
        case .resourceList:
            SelfUIResourceList(items: [
                .init(id: "gateway", title: "API 网关", description: "ap-southeast-1", meta: "运行中", badgeTone: .success, tagText: "公开入口", tagTone: .info, statusDot: true, actionLabel: "管理", hideAvatar: true),
                .init(id: "db", title: "主数据库", description: "8 vCPU · 32 GB", meta: "维护中", badgeTone: .warning, tagText: "内部", tagTone: .neutral, statusDot: true, actionLabel: "查看", hideAvatar: true),
                .init(id: "storage", title: "对象存储", description: "1.8 TB / 5 TB", meta: "同步中", badgeTone: .info, tagText: "归档", tagTone: .neutral, statusDot: true, actionLabel: "详情", hideAvatar: true),
            ], onSelect: { state.demoChoice = $0.id })
        case .pageTransition:
            button("播放切换动画", .toggleDemo, variant: .primary)
            SelfUIPageTransition(isVisible: true) {
                VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
                    SelfUIBadge(state.demoActive ? "第 2 次进入" : "第 1 次进入", tone: .info)
                    Text("页面内容已切换")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(theme.colors.ink)
                    Text("transitionKey 变化时只重放视觉过渡，不接管路由状态。")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
                .padding(22)
                .frame(maxWidth: platform == "macOS" ? 600 : 330, minHeight: 132, alignment: .leading)
                .background {
                    ZStack {
                        theme.colors.surface
                        RadialGradient(
                            colors: [theme.colors.accentSoft, .clear],
                            center: .topTrailing,
                            startRadius: 0,
                            endRadius: 260
                        )
                    }
                    .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.card))
                }
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.card)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
                .shadow(
                    color: Color(red: 20 / 255, green: 33 / 255, blue: 61 / 255).opacity(theme.isDark ? 0.32 : 0.08),
                    radius: 15,
                    x: 0,
                    y: 10
                )
            }
            .id(state.demoActive ? "step-2" : "step-1")
        case .errorBoundary:
            Text("点击后子组件会抛出渲染错误，由 ErrorBoundary 显示恢复界面。")
                .font(.system(size: SelfUITokens.Typography.ui))
                .foregroundStyle(theme.colors.muted)
            if state.demoActive {
                SelfUIErrorBoundary(error: "页面暂时无法显示。", retry: { state.activate(.recoverDemo) })
            } else {
                SelfUIErrorBoundary(error: nil)
                SelfUITextField(text: .constant("子组件渲染正常"), label: "安全内容", isEnabled: false)
                button("触发渲染错误", .failDemo, variant: .danger)
            }
        default:
            EmptyView()
        }
    }
}
