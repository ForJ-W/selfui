import Foundation
import Markdown

// Parse to display-only values. No raw HTML, attachment source, image URL or
// automatically opened link crosses the boundary into the view layer.
struct SelfUIMarkdownRun: Equatable {
    struct Style: OptionSet {
        let rawValue: Int
        static let strong = Style(rawValue: 1), emphasis = Style(rawValue: 2)
        static let strike = Style(rawValue: 4), code = Style(rawValue: 8)
    }
    var text: String
    var style: Style = []
    var link: URL? = nil
}

enum SelfUIMarkdownBlock: Equatable {
    case prose([SelfUIMarkdownRun], level: Int)
    case code(String, language: String?)
    case table([[[SelfUIMarkdownRun]]])
    case rule
    indirect case group(String, [SelfUIMarkdownBlock])
}

enum SelfUIMarkdownDocument {
    static func allowedLink(_ raw: String?) -> URL? {
        guard let raw, !raw.isEmpty, !raw.unicodeScalars.contains(where: { $0.value <= 32 || $0.value == 127 || $0.value == 92 }),
              let parts = URLComponents(string: raw), let scheme = parts.scheme?.lowercased() else { return nil }
        switch scheme {
        case "https", "http":
            guard let host = parts.host, !host.isEmpty, parts.user == nil, parts.password == nil else { return nil }
        case "mailto":
            guard parts.host == nil, !parts.path.isEmpty, !parts.path.hasPrefix("/") else { return nil }
        default: return nil
        }
        return parts.url
    }

    static func parse(_ text: String) -> [SelfUIMarkdownBlock] {
        Document(parsing: text).children.flatMap(blocks)
    }

    private static func inlines(_ node: any Markup, _ style: SelfUIMarkdownRun.Style = [], _ url: URL? = nil) -> [SelfUIMarkdownRun] {
        func nested(_ s: SelfUIMarkdownRun.Style, _ u: URL?) -> [SelfUIMarkdownRun] { node.children.flatMap { inlines($0, s, u) } }
        switch node {
        case let t as Markdown.Text: return [.init(text: t.string, style: style, link: url)]
        case let c as InlineCode: return [.init(text: c.code, style: style.union(.code), link: url)]
        case is SoftBreak: return [.init(text: " ", style: style, link: url)]
        case is LineBreak: return [.init(text: "\n", style: style, link: url)]
        case is Strong: return nested(style.union(.strong), url)
        case is Emphasis: return nested(style.union(.emphasis), url)
        case is Strikethrough: return nested(style.union(.strike), url)
        case let l as Markdown.Link: return nested(style, allowedLink(l.destination))
        case is Markdown.Image:
            let alt = nested([], nil).map(\.text).joined()
            return [.init(text: alt.isEmpty ? "[图片]" : "[图片：\(alt)]", style: style)]
        case is InlineHTML, is HTMLBlock: return []
        default: return nested(style, url)
        }
    }

    private static func blocks(_ node: any Markup) -> [SelfUIMarkdownBlock] {
        switch node {
        case let h as Heading: return [.prose(inlines(h), level: h.level)]
        case is Paragraph: return [.prose(inlines(node), level: 0)]
        case let c as CodeBlock: return [.code(c.code.hasSuffix("\n") ? String(c.code.dropLast()) : c.code,
                                              language: c.language.map { String($0.prefix(30)) })]
        case let t as Markdown.Table:
            let rows = [t.head.children.map { inlines($0) }] + t.body.children.map { row in row.children.map { inlines($0) } }
            return [.table(rows)]
        case is ThematicBreak: return [.rule]
        case is BlockQuote: return [.group("│", node.children.flatMap(blocks))]
        case is OrderedList, is UnorderedList:
            let start = (node as? OrderedList)?.startIndex
            return node.children.enumerated().compactMap { index, child in
                guard let item = child as? ListItem else { return nil }
                let label = item.checkbox.map { $0 == .checked ? "☑" : "☐" } ?? start.map { "\($0 + UInt(index))." } ?? "•"
                return .group(label, item.children.flatMap(blocks))
            }
        default: return []
        }
    }
}
