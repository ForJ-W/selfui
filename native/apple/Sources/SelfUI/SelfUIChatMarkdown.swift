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
        case let .code(text, language): SelfUICodeBlock(text, language: language, lightSnippet: lightCodeSnippet, snippet: true, onCopy: copy)
        case let .group(label, children):
            if label == "☑" || label == "☐" {
                let checked = label == "☑"
                HStack(alignment: .top, spacing: 6) {
                    ZStack {
                        RoundedRectangle(cornerRadius: 3)
                            .fill(checked ? theme.colors.muted : theme.colors.surface)
                            .overlay {
                                RoundedRectangle(cornerRadius: 3)
                                    .stroke(theme.colors.lineStrong, lineWidth: 1)
                            }
                        if checked {
                            SelfUIIcon(kind: .check, label: "", color: theme.colors.surface, size: 9, weight: .bold)
                        }
                    }
                    .frame(width: 13, height: 13)
                    .padding(.leading, 12)
                    .padding(.top, 3)
                    MarkdownStack(blocks: children, lightCodeSnippet: lightCodeSnippet, links: links, copy: copy)
                }
            } else {
                HStack(alignment: .top) {
                    Text(verbatim: label).foregroundStyle(theme.colors.muted)
                    MarkdownStack(blocks: children, lightCodeSnippet: lightCodeSnippet, links: links, copy: copy)
                }
            }
        case .rule: Divider()
        case let .table(rows):
            ScrollView(.horizontal, showsIndicators: false) {
                Grid(alignment: .leading, horizontalSpacing: 0, verticalSpacing: 0) {
                    ForEach(rows.indices, id: \.self) { row in
                        GridRow {
                            ForEach(rows[row].indices, id: \.self) { col in
                                Text(rich(rows[row][col]))
                                    .font(.system(size: SelfUITokens.Typography.small, weight: row == 0 ? .semibold : .regular))
                                    .foregroundStyle(theme.colors.ink)
                                    .padding(.vertical, 6)
                                    .padding(.trailing, 24)
                                    .frame(maxWidth: 240, alignment: .leading)
                            }
                        }
                        if row == 0 || row < rows.count - 1 {
                            Rectangle()
                                .fill(row == 0 ? theme.colors.lineStrong : theme.colors.line)
                                .frame(height: SelfUITokens.Border.width)
                                .gridCellUnsizedAxes(.horizontal)
                        }
                    }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityLabel("回复表格")
        }
    }
}
