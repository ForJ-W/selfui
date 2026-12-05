import SwiftUI
@_spi(Preview) import SelfUI

let previewCopyValue = "selfui-demo:release-024"
let previewCodeValue = "const release = {\n  version: \"2.4\", ready: true\n};"

extension FixtureView {
    var clipboardFixture: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("SELFUI / \(platform.uppercased())").font(.caption).foregroundStyle(theme.colors.muted)
            if state.target == .copyValue {
                Text("CopyValue").font(.system(size: 28, weight: .semibold))
                SelfUICopyValue(label: "发布编号", value: previewCopyValue, onCopy: { _ in state.activate(.copyPreview) })
            } else {
                Text("CodeBlock").font(.system(size: 28, weight: .semibold))
                SelfUICodeBlock(previewCodeValue, language: "JavaScript", onCopy: { _ in state.activate(.copyPreview) })
            }
            Text(state.report.isEmpty ? "尚未复制。内容只会复制到当前演示，不会写入系统剪贴板。" : state.report)
        }
        .foregroundStyle(theme.colors.ink)
        .padding(24)
    }

    var appShellFixture: some View {
        SelfUIAppShell(title: "发布工作区", subtitle: "SelfUI / \(platform) · AppShell", navigation: [
            .init(id: "overview", label: "项目", systemImage: "square.grid.2x2", isSelected: state.demoChoice == "alpha", action: { state.activate(.firstChoice) }),
            .init(id: "releases", label: "发布", systemImage: "shippingbox", isSelected: state.demoChoice == "beta", action: { state.activate(.secondChoice) }),
            .init(id: "settings", label: "设置", systemImage: "gearshape", isDisabled: true),
        ], account: .init(name: "Ada", role: "本地演示 · 维护者", action: { state.activate(.shellAccount) })) {
            button("演示账号", .shellToolbar, variant: .ghost)
        } content: {
            VStack(alignment: .leading, spacing: 10) {
                if state.demoChoice == "account" {
                    Text("演示账号").font(.title3.bold())
                    Text("Ada · 维护者 · 本地演示")
                } else if state.demoChoice == "beta" {
                    Text("发布记录").font(.title3.bold())
                    Text("版本 2.4 · 审核通过 · 演示数据")
                } else {
                    Text("项目概览").font(.title3.bold())
                    Text("当前工作区有 3 条演示记录。")
                }
            }
            .foregroundStyle(theme.colors.ink)
            .padding(16)
        }
    }

    var overlayFixture: some View {
        let confirming = state.target == .confirmDialog
        let presented = Binding(get: { state.demoActive }, set: { value in
            if !value && state.demoActive { state.activate(.dismissPreviewOverlay) }
        })
        return ZStack(alignment: .topLeading) {
            VStack(alignment: .leading, spacing: 14) {
                Text("SELFUI / \(platform.uppercased())").font(.caption).foregroundStyle(theme.colors.muted)
                Text(confirming ? "ConfirmDialog" : "Dialog").font(.system(size: 28, weight: .semibold))
                button(confirming ? "移除示例" : "打开详情", .openPreviewOverlay, variant: confirming ? .danger : .secondary)
                if !state.report.isEmpty { Text(state.report) }
            }
            .foregroundStyle(theme.colors.ink)
            .padding(24)
            .allowsHitTesting(!state.demoActive)
            if state.demoActive {
                if confirming {
                    SelfUIConfirmDialog(isPresented: presented, title: "移除这条记录？",
                        message: "仅影响当前预览，不会删除任何真实数据。", confirmLabel: "移除") {
                            state.activate(.confirmPreviewOverlay)
                        }
                } else {
                    SelfUIDialog(isPresented: presented, title: "发布详情") {
                        Text("版本 2.4 · 只读演示记录")
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

private let previewFileChanges = [
    SelfUIChatFileChange(path: "release-notes.md", additions: 2, deletions: 1, patch: "− 等待预检\n+ 预检通过\n+ 等待人工验收"),
    SelfUIChatFileChange(path: "checklist.txt", status: "added", additions: 1, patch: "+ 核对本机演示结果"),
]

extension FixtureView {
    var scrollAreaFixture: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("SELFUI / \(platform.uppercased())").font(.caption).foregroundStyle(theme.colors.muted)
            Text("ScrollArea").font(.system(size: 28, weight: .semibold))
            Text("拖动列表可查看后面的项目。")
            ScrollViewReader { proxy in
                SelfUIScrollArea {
                    LazyVStack(spacing: 0) {
                        ForEach(0..<24) { index in
                            HStack {
                                Text("演示记录 \(index + 1)")
                                Spacer()
                            }
                            .padding(.horizontal, 12)
                            .frame(height: 36)
                            .background(index.isMultiple(of: 2) ? theme.colors.surfaceSoft : theme.colors.surface)
                            .id(index)
                        }
                    }
                }
                .frame(height: 216)
                .modifier(TargetRegion(action: .scrollViewport))
                .onChange(of: state.previewScrollItem) { item in proxy.scrollTo(item, anchor: .top) }
            }
            Text("列表外的说明不会随列表移动。").font(.footnote).foregroundStyle(theme.colors.muted)
        }
        .foregroundStyle(theme.colors.ink)
        .padding(24)
    }

    @ViewBuilder
    var localChatWidgetFixture: some View {
        let title: String = switch state.target {
        case .sandboxPreview: "SandboxPreview"
        case .chatFollowUps: "ChatFollowUps"
        case .chatFileDiff: "ChatFileDiff"
        case .chatChangeSummary: "ChatChangeSummary"
        case .chatFileReview: "ChatFileReview"
        default: "ChatActivityViewButton"
        }
        VStack(alignment: .leading, spacing: 14) {
            Text("SELFUI / \(platform.uppercased())").font(.caption).foregroundStyle(theme.colors.muted)
            Text(title).font(.system(size: 28, weight: .semibold))
            switch state.target {
            case .sandboxPreview:
                SelfUISandboxPreview(status: state.sandboxReloads == 0 ? "已就绪" : "已重载 \(state.sandboxReloads) 次",
                    onReload: { state.activate(.sandboxReload) }) {
                        Text("发布计数卡")
                        button("点按演示", .sandboxCount)
                        Text("已点击 \(state.sandboxCount) 次")
                    }
            case .chatFollowUps:
                SelfUIChatFollowUps(items: [
                    .init("查看摘要") { state.activate(.pickPreviewSummary) },
                    .init("补充示例") { state.activate(.pickPreviewExample) },
                ])
            case .chatFileDiff:
                button("切换示例文件", .toggleDemo)
                SelfUIChatFileDiff(change: previewFileChanges[state.demoActive ? 1 : 0])
            case .chatChangeSummary:
                button("切换更改范围", .toggleDemo)
                SelfUIChatChangeSummary(changes: state.demoActive ? [previewFileChanges[0]] : previewFileChanges)
            case .chatFileReview:
                SelfUIChatFileReview(changes: previewFileChanges, onAccept: { state.activate(.retainPreviewFiles) },
                    onRevert: { state.activate(.revertPreviewFiles) })
            default:
                SelfUIChatActivityViewButton(isOpen: state.demoActive) { state.activate(.toggleDemo) }
                Text(state.demoActive ? "活动：已核对 3 项演示清单。" : "对话：请查看演示清单。")
            }
            if !state.report.isEmpty { Text(state.report) }
        }
        .foregroundStyle(theme.colors.ink)
        .padding(24)
    }
}
