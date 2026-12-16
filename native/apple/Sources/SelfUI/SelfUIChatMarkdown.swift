import SwiftUI

/// Safe native block and inline presentation of cumulative CommonMark/GFM text.
public struct SelfUIChatMarkdown: View {
    private let blocks: [SelfUIMarkdownBlock]
    public var onLink: ((URL) -> Void)?
    public var onCopy: ((String) -> Void)?
    public init(_ text: String, onLink: ((URL) -> Void)? = nil, onCopy: ((String) -> Void)? = nil) {
        blocks = SelfUIMarkdownDocument.parse(text); self.onLink = onLink; self.onCopy = onCopy
    }
    public var body: some View {
        MarkdownStack(blocks: blocks, links: onLink != nil, copy: onCopy)
            .environment(\.openURL, OpenURLAction { url in onLink?(url); return .handled })
    }
}

private struct MarkdownStack: View {
    let blocks: [SelfUIMarkdownBlock]
    let links: Bool
    let copy: ((String) -> Void)?
    @Environment(\.selfUITheme) private var theme
    var body: some View {
        VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            ForEach(blocks.indices, id: \.self) { index in block(blocks[index]) }
        }.frame(maxWidth: .infinity, alignment: .leading)
    }
    private func rich(_ runs: [SelfUIMarkdownRun]) -> AttributedString {
        var result = AttributedString()
        for run in runs {
            var part = AttributedString(run.text)
            var intents: InlinePresentationIntent = []
            if run.style.contains(.strong) { intents.insert(.stronglyEmphasized) }
            if run.style.contains(.emphasis) { intents.insert(.emphasized) }
            if run.style.contains(.strike) { intents.insert(.strikethrough) }
            if run.style.contains(.code) { intents.insert(.code); part.font = .body.monospaced() }
            part.inlinePresentationIntent = intents
            if links { part.link = run.link }
            result.append(part)
        }
        return result
    }
    @ViewBuilder private func block(_ block: SelfUIMarkdownBlock) -> some View {
        switch block {
        case let .prose(runs, level):
            let text = Text(rich(runs)).textSelection(.enabled)
            if level > 0 { text.font(level <= 2 ? .title2.bold() : .headline).accessibilityAddTraits(.isHeader) } else { text }
        case let .code(text, language): SelfUICodeBlock(text, language: language, onCopy: copy)
        case let .group(label, children):
            HStack(alignment: .top) { Text(verbatim: label).foregroundStyle(theme.colors.muted); MarkdownStack(blocks: children, links: links, copy: copy) }
        case .rule: Divider()
        case let .table(rows):
            ScrollView(.horizontal) {
                Grid(alignment: .leading, horizontalSpacing: 16, verticalSpacing: 6) {
                    ForEach(rows.indices, id: \.self) { row in
                        GridRow { ForEach(rows[row].indices, id: \.self) { col in
                            Text(rich(rows[row][col])).fontWeight(row == 0 ? .bold : .regular).frame(maxWidth: 200, alignment: .leading)
                        } }
                    }
                }
            }.accessibilityLabel("回复表格")
        }
    }
}
