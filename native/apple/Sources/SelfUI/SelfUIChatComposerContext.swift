import SwiftUI

public struct SelfUIChatComposerReference: Identifiable {
    public let id: String
    public var title: String
    public var description: String?
    public init(id: String, title: String, description: String? = nil) {
        self.id = id; self.title = title; self.description = description
    }
}

/// Context attached to a draft. Removing a reference does not navigate or delete its source.
public struct SelfUIChatComposerReferences: View {
    public let items: [SelfUIChatComposerReference]
    public let label: String
    public let onRemove: ((String) -> Void)?
    @Environment(\.selfUITheme) private var theme
    public init(items: [SelfUIChatComposerReference], label: String = "引用的会话", onRemove: ((String) -> Void)? = nil) {
        self.items = items; self.label = label; self.onRemove = onRemove
    }
    public var body: some View {
        if !items.isEmpty {
            HStack(spacing: 6) {
                ForEach(items) { item in
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .fileText, label: "", color: theme.colors.muted, size: 12)
                            .accessibilityHidden(true)
                        Text(item.title)
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.ink)
                        if let onRemove {
                            Button { onRemove(item.id) } label: {
                                SelfUIIcon(kind: .x, label: "", color: theme.colors.muted, size: 11)
                                    .frame(width: 20, height: 20)
                            }
                            .buttonStyle(.plain)
                            .accessibilityLabel("移除引用 \(item.title)")
                            .selfUIPreviewAction("reference:remove:\(item.id)") { onRemove(item.id) }
                        }
                    }
                    .padding(.leading, 10)
                    .padding(.trailing, onRemove == nil ? 10 : 4)
                    .padding(.vertical, 4)
                    .background(theme.colors.surfaceSoft, in: Capsule())
                    .overlay { Capsule().stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width) }
                }
            }
            .accessibilityElement(children: .contain).accessibilityLabel(label)
        }
    }
}

/// Active-mode chip; the host's menu enables plan mode, this action only exits it.
public struct SelfUIChatComposerPlanButton: View {
    public var active: Bool
    public var onActiveChange: (Bool) -> Void
    @Environment(\.selfUITheme) private var theme
    public init(active: Bool, onActiveChange: @escaping (Bool) -> Void) { self.active = active; self.onActiveChange = onActiveChange }
    public var body: some View {
        if active {
            Button { onActiveChange(false) } label: {
                SelfUIIcon(kind: .listChecks, label: "", color: theme.colors.accentInk, size: 15)
                    .frame(width: 30, height: 30)
                    .background(theme.colors.accentSoft, in: Circle())
                    .overlay { Circle().stroke(theme.colors.line, lineWidth: SelfUITokens.Border.width) }
            }
            .buttonStyle(.plain)
            .accessibilityAddTraits(.isSelected).accessibilityHint("关闭计划模式")
            .selfUIPreviewAction("composer:exit-plan") { onActiveChange(false) }
        }
    }
}
