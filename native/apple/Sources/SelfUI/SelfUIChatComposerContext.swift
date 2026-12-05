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
            VStack(alignment: .leading, spacing: SelfUITokens.Spacing.xs) {
                ForEach(items) { item in
                    HStack {
                        Image(systemName: "bubble.left").accessibilityHidden(true)
                        VStack(alignment: .leading) {
                            Text(item.title).font(.body.weight(.medium))
                            if let description = item.description { Text(description).font(.caption).foregroundStyle(theme.colors.muted) }
                        }
                        Spacer(minLength: 0)
                        if let onRemove {
                            Button { onRemove(item.id) } label: {
                                Image(systemName: "xmark").frame(width: SelfUITokens.Size.touchTarget, height: SelfUITokens.Size.touchTarget)
                            }
                            .buttonStyle(.borderless).accessibilityLabel("移除引用 \(item.title)")
                            .selfUIPreviewAction("reference:remove:\(item.id)") { onRemove(item.id) }
                        }
                    }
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
    public init(active: Bool, onActiveChange: @escaping (Bool) -> Void) { self.active = active; self.onActiveChange = onActiveChange }
    public var body: some View {
        if active {
            Button { onActiveChange(false) } label: { Label("计划", systemImage: "checklist").frame(minHeight: SelfUITokens.Size.touchTarget) }
                .buttonStyle(.bordered).accessibilityAddTraits(.isSelected).accessibilityHint("关闭计划模式")
                .selfUIPreviewAction("composer:exit-plan") { onActiveChange(false) }
        }
    }
}
