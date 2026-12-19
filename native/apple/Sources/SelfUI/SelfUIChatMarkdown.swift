import SwiftUI

/// Safe native block and inline presentation of cumulative CommonMark/GFM text.
public struct SelfUIChatMarkdown: View {
    private let blocks: [SelfUIMarkdownBlock]
    public var lightCodeSnippet: Bool
    public var onLink: ((URL) -> Void)?
    public var onCopy: ((String) -> Void)?
    public init(_ text: String, lightCodeSnippet: Bool = false, onLink: ((URL) -> Void)? = nil, onCopy: ((String) -> Void)? = nil) {
        blocks = SelfUIMarkdownDocument.parse(text); self.lightCodeSnippet = lightCodeSnippet; self.onLink = onLink; self.onCopy = onCopy
    }
    public var body: some View {
        MarkdownStack(blocks: blocks, lightCodeSnippet: lightCodeSnippet, links: onLink != nil, copy: onCopy)
            .environment(\.openURL, OpenURLAction { url in onLink?(url); return .handled })
    }
}

private struct MarkdownStack: View {
    let blocks: [SelfUIMarkdownBlock]
    let lightCodeSnippet: Bool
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
            if run.style.contains(.code) {
                intents.insert(.code)
                part.font = .system(size: SelfUITokens.Typography.small, design: .monospaced)
                part.foregroundColor = theme.colors.accentInk
                part.backgroundColor = theme.colors.surfaceSoft
            }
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
            if level > 0 {
                let font: Font = level == 1 ? .system(size: 18, weight: .semibold) : level == 2 ? .system(size: 16, weight: .semibold) : .system(size: 15, weight: .semibold)
                text.font(font).accessibilityAddTraits(.isHeader)
            } else {
                text
            }
        case let .code(text, language): SelfUICodeBlock(text, language: language, lightSnippet: lightCodeSnippet, onCopy: copy)
        case let .group(label, children):
            HStack(alignment: .top) { Text(verbatim: label).foregroundStyle(theme.colors.muted); MarkdownStack(blocks: children, lightCodeSnippet: lightCodeSnippet, links: links, copy: copy) }
        case .rule: Divider()
        case let .table(rows):
            ScrollView(.horizontal) {
                Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
                    ForEach(rows.indices, id: \.self) { row in
                        GridRow {
                            ForEach(rows[row].indices, id: \.self) { col in
                                Text(rich(rows[row][col]))
                                    .font(.system(size: SelfUITokens.Typography.small, weight: row == 0 ? .semibold : .regular))
                                    .foregroundStyle(theme.colors.ink)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 7)
                                    .frame(minWidth: 96, maxWidth: 220, alignment: .leading)
                                    .background(row == 0 ? theme.colors.surfaceSoft : Color.clear)
                                    .overlay(alignment: .trailing) {
                                        if col < rows[row].count - 1 {
                                            Rectangle().fill(theme.colors.line).frame(width: SelfUITokens.Border.width)
                                        }
                                    }
                            }
                        }
                        if row < rows.count - 1 {
                            Rectangle().fill(theme.colors.line).frame(height: SelfUITokens.Border.width)
                        }
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                .overlay {
                    RoundedRectangle(cornerRadius: SelfUITokens.Radius.control)
                        .stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width)
                }
            }.accessibilityLabel("回复表格")
        }
    }
}
