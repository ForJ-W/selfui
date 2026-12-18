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
        .padding(24)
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
                field(.input, text: $state.input, label: "邮箱", description: "不会向外部服务发送数据")
                SelfUITextField(text: .constant("只读示例"), label: "禁用状态", isEnabled: false, isReadOnly: true)
            case .toggle:
                SelfUISwitch(isOn: $state.checked, label: "自动保存")
                    .modifier(TargetRegion(action: .switchValue))
                SelfUISwitch(isOn: .constant(true), label: "发送使用统计")
                SelfUISwitch(isOn: .constant(false), label: "保持登录", isEnabled: false)
                Text("状态：\(state.checked ? "已开启" : "已关闭")").font(.caption).foregroundStyle(theme.colors.muted)
            case .checkbox:
                SelfUICheckbox(isOn: $state.checked, label: "启用通知").modifier(TargetRegion(action: .switchValue))
                SelfUICheckbox(isOn: .constant(false), label: "全选部分项目", isIndeterminate: true)
                Text("checked：\(state.checked ? "true" : "false")").font(.caption).foregroundStyle(theme.colors.muted)
            case .checkboxField:
                SelfUICheckboxField(isOn: $state.checked, label: "启用发布前检查", description: "在生成正式产物前自动执行版本与依赖校验。")
                    .modifier(TargetRegion(action: .switchValue))
            case .badge:
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 8) {
                        SelfUIBadge("默认", tone: .neutral)
                        SelfUIBadge("信息", tone: .info)
                        SelfUIBadge("成功", tone: .success)
                        SelfUIBadge("警告", tone: .warning)
                        SelfUIBadge("失败", tone: .danger)
                    }
                    HStack(spacing: 8) {
                        SelfUIBadge("运行中", tone: .info, dot: true)
                        SelfUIBadge("已完成", tone: .success, dot: true)
                        SelfUIBadge("待处理", tone: .warning, dot: true)
                    }
                }
            case .tag:
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 8) {
                        SelfUITag("设计系统", tone: .info)
                        SelfUITag("前端", tone: .neutral)
                        SelfUITag("可用", tone: .success)
                    }
                    HStack(spacing: 8) {
                        SelfUITag("默认", tone: .neutral)
                        SelfUITag("信息", tone: .info)
                        SelfUITag("成功", tone: .success)
                        SelfUITag("警告", tone: .warning)
                        SelfUITag("危险", tone: .danger)
                    }
                }
            case .avatar:
                HStack(spacing: 12) {
                    SelfUIAvatar(name: "Ada Chen", size: .small)
                    SelfUIAvatar(name: "Lin Zhou")
                    SelfUIAvatar(name: "Example User", size: .large)
                }
            case .emptyState:
                SelfUIEmptyState(title: state.checked ? "已载入示例" : "暂无项目",
                    message: state.checked ? "这是当前会话的示例项目。" : "可以载入一条本地演示数据。")
                button(state.checked ? "清空" : "载入示例", .toggleEmpty)
            case .keyValue:
                SelfUIKeyValue(items: [.init("区域", "华东"), .init("环境", "预览")])
            case .statistic:
                SelfUIStatistic(item: .init("部署成功率", "99.8", detail: "最近 30 天", unit: "%", trend: "+0.4%", trendTone: .success))
            case .progress, .meter:
                if state.target == .progress {
                    VStack(alignment: .leading, spacing: 12) {
                        SelfUIProgress(value: 0.72, label: "上传进度", valueText: "72%", tone: .success)
                        SelfUIProgress(value: Double(state.progress) / 100, label: "数据迁移", valueText: "2 / 5 项")
                        SelfUIProgress(value: 0, label: "等待处理", valueText: "0%")
                    }
                } else {
                    SelfUIMeter(value: Double(state.progress) / 100, label: "容量 \(state.progress)%")
                    HStack(spacing: 8) { button("增加", .advance); button("重置", .resetProgress) }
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
                    subtitle: "组件只接收加载、保存和连接测试回调，不持有身份服务会话。"
                ) {
                    SelfUIBadge("OIDC 已启用", tone: .success)
                }

                SelfUIAuthenticationSettings(isEnabled: $state.policy) {
                    VStack(alignment: .leading, spacing: 16) {
                        #if os(macOS)
                        HStack(alignment: .top, spacing: 20) {
                            VStack(alignment: .leading, spacing: 14) {
                                Text("启用单点登录 (SSO)")
                                    .font(.caption)
                                    .foregroundStyle(theme.colors.muted)
                                SelfUISwitch(
                                    isOn: $state.ssoEnabled,
                                    label: "在登录页展示外部身份源入口",
                                    description: "仅演示策略切换，不请求真实身份服务。"
                                )
                                field(.issuer, text: $state.issuer, label: "Well-Known 发现地址", enabled: state.policy)
                                SelfUICopyValue(label: "回调地址 (Redirect URI)", value: "https://app.example.test/auth/callback")
                                SelfUIChatComposerSelect(
                                    label: "PKCE 方法",
                                    options: [
                                        .init("s256", label: "S256（推荐）"),
                                        .init("plain", label: "Plain"),
                                    ],
                                    selection: $state.pkceMethod
                                )
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)

                            VStack(alignment: .leading, spacing: 14) {
                                Text("应用凭据与映射")
                                    .font(.caption)
                                    .foregroundStyle(theme.colors.muted)
                                field(.client, text: $state.client, label: "客户端 ID", enabled: state.policy)
                                SelfUITextField(text: $state.authScopes, label: "Scopes", isEnabled: state.policy)
                                SelfUIKeyValue(items: [
                                    .init("会话超时", "7 天（604800 秒）"),
                                    .init("字段映射", "sub · preferred_username · email"),
                                ])
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        #else
                        VStack(alignment: .leading, spacing: 12) {
                            SelfUISwitch(
                                isOn: $state.ssoEnabled,
                                label: "启用单点登录 (SSO)",
                                description: "在登录页展示外部身份源入口。"
                            )
                            field(.issuer, text: $state.issuer, label: "Well-Known 发现地址", enabled: state.policy)
                            field(.client, text: $state.client, label: "客户端 ID", enabled: state.policy)
                            SelfUICopyValue(label: "回调地址 (Redirect URI)", value: "https://app.example.test/auth/callback")
                            SelfUIKeyValue(items: [
                                .init("PKCE 方法", "S256（推荐）"),
                                .init("会话超时", "7 天（604800 秒）"),
                            ])
                        }
                        #endif

                        HStack(spacing: 10) {
                            Spacer(minLength: 0)
                            button("模拟验证", .verify, enabled: state.policy)
                            button("保存设置", .savePolicy, variant: .primary)
                        }
                        if !state.report.isEmpty {
                            if state.invalidReport { SelfUIAuthError(message: state.report) }
                            else { SelfUIBadge(state.report, tone: .success) }
                        }
                    }
                }
            }
            .frame(maxWidth: 940, alignment: .leading)
            .padding(28)
            .frame(maxWidth: .infinity, alignment: .center)
        }
        .foregroundStyle(theme.colors.ink)
    }

}

@MainActor
extension FixtureView {
    var authLayoutDemo: some View {
        SelfUIAuthLayout(title: "登录 Example", subtitle: "SelfUI · \(platform) 原生认证", content: {
            VStack(alignment: .leading, spacing: 12) {
                SelfUITextField(text: $state.input, label: "用户名", placeholder: "demo")
                SelfUIPasswordInput(text: $state.demoText, label: "密码")
                button("登录", .toggleDemo, variant: .primary)
                if state.demoActive {
                    Text("已提交演示账号：\(state.input.isEmpty ? "demo" : state.input)")
                        .font(.caption)
                        .foregroundStyle(theme.colors.muted)
                }
            }
        }, footer: {
            Text("支持密码登录与统一 OIDC 身份源跳转")
                .font(.caption)
                .foregroundStyle(theme.colors.muted)
        })
    }

    @ViewBuilder
    var extendedCore: some View {
        switch state.target {
        case .textarea:
            Text("发布说明")
            SelfUITextarea(text: $state.demoText, placeholder: "输入说明")
                .frame(height: 140)
                .modifier(TargetRegion(action: .demoEdit))
            Text("\(state.demoText.utf16.count)/128")
        case .field:
            SelfUIField(label: "工作区名称", hint: "支持英文和中文", isRequired: true) {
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
        case .searchField:
            SelfUISearchField(text: $state.demoText, placeholder: "搜索组件或工具")
            let names = ["Alpha", "Beta", "Gamma"].filter { state.demoText.isEmpty || $0.localizedCaseInsensitiveContains(state.demoText) }
            Text(names.isEmpty ? "没有匹配结果" : names.joined(separator: " · "))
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
                actions: { button("查看", .toggleDemo) },
                footer: {
                    Text("过去 24 小时可用性 99.99%")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            )
        case .pageHeader:
            SelfUIPageHeader(
                title: state.demoActive ? "工作区概览" : "团队与权限",
                subtitle: "管理团队访问权限与发布配置",
                eyebrow: "WORKSPACE",
                onBack: { state.activate(.toggleDemo) }
            ) {
                button("邀请成员", .toggleDemo, variant: .primary)
            }
        case .toolbar:
            SelfUIToolbar(items: [.init(label: "切换筛选", action: { state.activate(.toggleDemo) })])
            Text(state.demoActive ? "仅显示已启用" : "显示全部项目")
        case .loadingRows:
            button(state.demoActive ? "显示加载骨架" : "完成加载", .toggleDemo)
            if state.demoActive { SelfUIBadge("示例数据已加载", tone: .success) }
            else { SelfUILoadingRows(rows: 3) }
        case .errorNotice:
            if state.demoActive {
                SelfUIBadge("已恢复", tone: .success)
                button("重现错误", .toggleDemo)
            } else { SelfUIErrorNotice(message: "示例请求暂不可用。", retry: { state.activate(.toggleDemo) }) }
        case .timeline:
            SelfUITimeline(items: [
                .init("校验输入", description: "已通过", meta: "10:20", tone: .success),
                .init("生成报告", description: "正在处理", meta: "10:24", tone: .info),
                .init("人工确认", description: "等待检查"),
            ])
        case .capabilityStatusList:
            SelfUICapabilityStatusList(items: [
                .init("本地存储", "就绪", tone: .success, detail: "配置已持久化"),
                .init("演示队列", "待确认", tone: .warning, detail: "当前有 2 项等待执行"),
                .init("外部服务", "不可用", tone: .danger, detail: "离线预览不连接远端"),
            ])
        case .table:
            SelfUITable(
                columns: [.init("name", label: "名称"), .init("region", label: "说明"), .init("status", label: "状态")],
                rows: [
                    .init("alpha", values: ["name": "主节点", "region": "ap-southeast-1", "status": "正常"]),
                    .init("beta", values: ["name": "副本节点", "region": "ap-northeast-1", "status": "同步中"]),
                ],
                caption: "资源状态示例"
            )
        case .authDivider:
            button("演示密码登录", .loadStart)
            SelfUIAuthDivider(label: "或")
            button("演示身份源", .loadSuccess)
            Text(state.demoLoad == .success ? "选择：身份源" : "选择：密码")
        case .passwordInput:
            SelfUIPasswordInput(text: $state.demoText, label: "演示密码", error: state.demoActive && state.demoText.count < 8 ? "至少 8 个字符" : nil, visibility: $state.demoPasswordVisible)
            Text("仅使用测试数据，不要输入真实密码。")
            button("本地校验", .toggleDemo)
            if state.demoActive && state.demoText.count >= 8 { SelfUIBadge("示例格式正确", tone: .success) }
        case .authProgress:
            SelfUIAuthProgress(current: state.demoStep, total: 3, label: "验证步骤")
            button(state.demoStep == 3 ? "重新开始" : "下一步", .nextStep)
        case .authError:
            if state.demoActive { SelfUIBadge("可以重新登录", tone: .success) }
            else { SelfUIAuthError(message: "演示凭据不匹配。") }
            button(state.demoActive ? "重现错误" : "重试", .toggleDemo)
        case .loadState:
            HStack(spacing: 8) { button("加载", .loadStart); button("成功", .loadSuccess); button("失败", .loadError) }
            SelfUILoadState(state: state.demoLoad, message: state.demoLoad == .error ? "演示任务未完成。" : nil, retry: { state.activate(.loadSuccess) }) {
                Text("已加载示例项目 Alpha。")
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
        let title = state.demoChoice == "alpha" ? "概览" : "详情"
        let segmentedTitle = state.demoChoice == "beta" ? "代码" : state.demoChoice == "gamma" ? "属性" : "概览"
        let segmentedItems: [SelfUITabItem] = [.init("alpha", label: "概览"), .init("beta", label: "代码"), .init("gamma", label: "属性")]
        let tabs: [SelfUITabItem] = [.init("alpha", label: "概览"), .init("beta", label: "详情")]
        switch state.target {
        case .checkboxGroup:
            SelfUICheckboxGroup(label: "同步范围", description: "只更改本次演示的选项。", options: [
                .init("alpha", label: "项目说明"), .init("beta", label: "变更历史"), .init("locked", label: "系统日志", isDisabled: true),
            ], selectedValues: $state.demoChecks)
            Text("已选择 \(state.demoChecks.count) 项")
        case .breadcrumbs:
            SelfUIBreadcrumbs(items: state.demoActive
                ? [.init("工作区")]
                : [.init("工作区", action: { state.activate(.toggleDemo) }), .init("设计系统", action: { state.activate(.toggleDemo) }), .init("基础组件")])
        case .pagination:
            SelfUIPagination(page: state.demoPage, pageCount: 12, summary: "共 118 条 · 第 \(state.demoPage) / 12 页", onPrevious: { state.activate(.previousPage) }, onNext: { state.activate(.nextPage) })
        case .navGroup:
            SelfUINavGroup(title: "工作区", items: [
                .init(id: "alpha", label: "概览", systemImage: "house", isSelected: state.demoChoice == "alpha"),
                .init(id: "beta", label: "详情", systemImage: "doc", isSelected: state.demoChoice == "beta"),
            ], expansion: $state.demoNavExpanded, onSelect: { state.demoChoice = $0.id })
            Text("当前：\(title)")
        case .segmentedControl:
            SelfUISegmentedControl(items: segmentedItems, selection: $state.demoChoice)
            Text("当前：\(segmentedTitle)").font(.caption).foregroundStyle(theme.colors.muted)
        case .tabs:
            SelfUITabs(items: tabs + [.init("locked", label: "不可选", isDisabled: true)], selection: $state.demoChoice) { id in
                AnyView(Text("\(id == "alpha" ? "概览" : "详情") · 演示数据"))
            }
        case .resourceList:
            SelfUIResourceList(items: [
                .init(id: "alpha", title: "设计规范", description: "公共组件资料", meta: "12 KB"),
                .init(id: "beta", title: "部署记录", description: "只读演示报告", meta: "8 KB"),
            ], onSelect: { state.demoChoice = $0.id })
            Text("已选择：\(state.demoChoice == "alpha" ? "设计规范" : "部署记录")")
        case .pageTransition:
            button(state.demoActive ? "显示页面" : "隐藏页面", .toggleDemo)
            SelfUIPageTransition(isVisible: !state.demoActive) { Text("概览 · 演示页面") }
        case .errorBoundary:
            button("模拟失败", .failDemo)
            if state.demoActive {
                SelfUIErrorBoundary(error: "页面暂时无法显示。", retry: { state.activate(.recoverDemo) })
            } else {
                SelfUIErrorBoundary(error: nil)
                SelfUIBadge("工作区正常", tone: .success)
            }
        default:
            EmptyView()
        }
    }
}
