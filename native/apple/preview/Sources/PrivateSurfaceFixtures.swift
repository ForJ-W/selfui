import SwiftUI
@_spi(Preview) import SelfUI

let previewCopyValue = "selfui-demo:release-024"
let previewCodeValue = "export const message = \"完整原文不会被换行或下载改变\";"

extension FixtureView {
    var clipboardFixture: some View {
        VStack(alignment: .leading, spacing: 14) {
            if state.target == .copyValue {
                VStack(alignment: .leading, spacing: 12) {
                    SelfUICopyValue(label: "复制链接", value: "https://example.com/docs")
                    SelfUICopyValue(label: "复制", value: "ONE_TIME_TOKEN_DEMO_7J5H3K2M", secret: true)
                }
                .frame(maxWidth: 700, alignment: .leading)
            } else {
                SelfUICodeBlock(previewCodeValue, language: "tsx", filename: "src/Example.tsx", customActionLabel: "在编辑器中打开")
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .foregroundStyle(theme.colors.ink)
        .padding(28)
    }

    var appShellFixture: some View {
        let currentLabel = state.demoChoice == "beta" ? "成员" : "概览"
        return SelfUIAppShell(title: "Example", navigation: [
            .init(id: "overview", label: "概览", systemImage: "square.grid.2x2", isSelected: state.demoChoice != "beta", action: { state.activate(.firstChoice) }),
            .init(id: "members", label: "成员", systemImage: "person.2", isSelected: state.demoChoice == "beta", action: { state.activate(.secondChoice) }),
            .init(id: "settings", label: "设置", systemImage: "gearshape", action: {}),
        ], account: .init(name: "Example User", action: { state.activate(.shellAccount) }, onSignOut: { state.activate(.shellToolbar) })) {
            let appContentCard = SelfUICard {
                VStack(alignment: .leading, spacing: 8) {
                    SelfUIBadge("运行正常", tone: .success, dot: true)
                    Text("应用内容")
                        .font(.system(size: SelfUITokens.Typography.large, weight: .semibold))
                        .foregroundStyle(theme.colors.ink)
                    Text("主体 children 仍由宿主页面提供。")
                        .font(.system(size: SelfUITokens.Typography.small))
                        .foregroundStyle(theme.colors.muted)
                }
            }
            let appMetaCard = SelfUIKeyValue(items: [
                .init("当前用户", "Example User"),
                .init("导航状态", state.demoChoice == "account" ? "\(currentLabel) · 本地演示" : currentLabel),
            ])
            VStack(alignment: .leading, spacing: 16) {
                SelfUIPageHeader(title: "工作区概览", subtitle: "AppShell 只接收导航、账户和退出回调。")
                ViewThatFits(in: .horizontal) {
                    HStack(alignment: .top, spacing: 16) {
                        appContentCard.frame(minWidth: 260, maxWidth: .infinity, alignment: .leading)
                        appMetaCard.frame(width: 280)
                    }
                    VStack(alignment: .leading, spacing: 16) {
                        appContentCard
                        appMetaCard
                    }
                }
            }
            .foregroundStyle(theme.colors.ink)
            .padding(24)
        }
    }

    var overlayFixture: some View {
        let confirming = state.target == .confirmDialog
        let presented = Binding(get: { state.demoActive }, set: { value in
            if !value && state.demoActive { state.activate(.dismissPreviewOverlay) }
        })
        return ZStack(alignment: .topLeading) {
            VStack(alignment: .leading, spacing: 14) {
                button(confirming ? "打开危险确认" : "打开 Dialog", .openPreviewOverlay, variant: confirming ? .danger : .primary)
                if !state.report.isEmpty { Text(state.report) }
            }
            .foregroundStyle(theme.colors.ink)
            .padding(28)
            .allowsHitTesting(!state.demoActive)
            if state.demoActive {
                if confirming {
                    SelfUIConfirmDialog(isPresented: presented, title: "删除示例成员？",
                        message: "这个动作只会修改实验台中的本地状态。", confirmLabel: "确认删除") {
                            state.activate(.confirmPreviewOverlay)
                        }
                } else {
                    SelfUIDialog(
                        isPresented: presented,
                        title: "编辑成员",
                        description: "焦点会进入弹层，关闭后返回触发按钮。",
                        cancelLabel: "取消",
                        primaryLabel: "保存",
                        content: {
                            Text("Dialog 负责焦点陷阱、Escape、遮罩和 aria 标题，内容与行为由宿主提供。")
                        }
                    )
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

@MainActor private let previewFileChanges = [
    SelfUIChatFileChange(path: "release-notes.md", additions: 2, deletions: 1, patch: "- 等待预检\n+ 预检通过\n+ 等待人工验收"),
    SelfUIChatFileChange(path: "checklist.txt", status: "added", additions: 1, patch: "+ 核对本机演示结果"),
]

extension FixtureView {
    var scrollAreaFixture: some View {
        VStack(alignment: .leading, spacing: 14) {
            ScrollViewReader { proxy in
                SelfUIScrollArea(showsIndicators: false) {
                    LazyVStack(spacing: 8) {
                        ForEach(1..<9) { index in
                            HStack {
                                Text("区块 \(index)")
                                    .font(.system(size: SelfUITokens.Typography.ui))
                                    .foregroundStyle(theme.colors.ink)
                                Spacer()
                                Text("原生滚动内容")
                                    .font(.caption)
                                    .foregroundStyle(theme.colors.muted)
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 9)
                            .background(theme.colors.surfaceSoft, in: RoundedRectangle(cornerRadius: 8))
                            .overlay {
                                RoundedRectangle(cornerRadius: 8)
                                    .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                            }
                            .id(index - 1)
                        }
                    }
                    .padding(10)
                }
                .frame(height: 188)
                .frame(maxWidth: .infinity)
                .background(theme.colors.surface, in: RoundedRectangle(cornerRadius: 12))
                .overlay {
                    RoundedRectangle(cornerRadius: 12)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
                .modifier(TargetRegion(action: .scrollViewport))
                .onChange(of: state.previewScrollItem) { item in proxy.scrollTo(item, anchor: .top) }
            }
            Text("颜色从右边或底边往内容侧泛开，两端也自然淡去。滚动、指针移入或键盘聚焦时显示。")
                .font(.footnote)
                .foregroundStyle(theme.colors.muted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .foregroundStyle(theme.colors.ink)
        .padding(28)
    }

    @ViewBuilder
    var localChatWidgetFixture: some View {
        VStack(alignment: .leading, spacing: 14) {
            switch state.target {
            case .sandboxPreview:
                SelfUISandboxPreview(minimal: true) {
                    Text("静态隔离预览")
                }
            case .chatFollowUps:
                SelfUIChatFollowUps(
                    items: [
                        .init("补充回归测试", description: "覆盖输入法状态与窄屏触控") { state.activate(.pickPreviewSummary) },
                        .init("解释修改差异", description: "按文件说明布局调整") { state.activate(.pickPreviewExample) },
                    ],
                    title: "ChatFollowUps"
                )
            case .chatFileDiff:
                SelfUIChatFileDiff(change: .init(path: "ChatFileDiff", additions: 1, deletions: 1, patch: "- const ready = false;\n+ const ready = true;"))
            case .chatChangeSummary:
                let items: [SelfUIChatFileChange] = state.demoActive
                    ? (1...32).map { index in
                        SelfUIChatFileChange(
                            path: "src/features/example-\(index).ts",
                            status: index % 5 == 0 ? "added" : "modified",
                            additions: (index % 4) + 1,
                            deletions: index % 5 == 0 ? 0 : (index % 3)
                        )
                    }
                    : [
                        .init(path: "src/example.ts", additions: 1, deletions: 1),
                        .init(path: "src/useComposerLayout.ts", additions: 1, deletions: 1),
                        .init(path: "src/features/chat/attachments/useChatAttachmentImagePreviewLifecycle.ts", additions: 1, deletions: 1),
                        .init(path: "tests/example.ts", status: "added", additions: 1, deletions: 1),
                    ]
                VStack(alignment: .leading, spacing: 10) {
                    SelfUIButton("大量文件（32）", variant: state.demoActive ? .primary : .secondary, size: .small, fullWidth: true) {
                        state.activate(.toggleDemo)
                    }
                    SelfUIChatChangeSummary(changes: items, title: "ChatChangeSummary")
                }
            case .chatFileReview:
                if state.demoActive {
                    SelfUIChatFileReview(changes: previewFileChanges, onAccept: { state.activate(.toggleDemo) },
                        onRevert: { state.activate(.toggleDemo) })
                } else {
                    button("打开只读文件审阅", .toggleDemo, fullWidth: true)
                }
            default:
                VStack(alignment: .leading, spacing: 12) {
                    SelfUIChatActivityViewButton(isOpen: state.demoActive, hasUnread: state.checked) { state.activate(.toggleDemo) }
                    SelfUIButton("有待处理聊天", variant: .ghost, fullWidth: true) { state.activate(.switchValue) }
                }
            }
            if !state.report.isEmpty { Text(state.report) }
        }
        .foregroundStyle(theme.colors.ink)
        .padding(24)
    }
}
