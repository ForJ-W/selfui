import Foundation
import SwiftUI

@MainActor public final class SelfUIToastState: ObservableObject {
    struct Entry: Identifiable { let id = UUID(); let text: String }
    @Published private(set) var current: Entry?
    public init(initialMessage: String? = nil) {
        if let initialMessage, !initialMessage.isEmpty {
            current = Entry(text: initialMessage)
        }
    }
    public func show(_ message: String) { current = message.isEmpty ? nil : Entry(text: message) }
    public func dismiss() { current = nil }
    func expire(_ id: UUID) { if current?.id == id { dismiss() } }
}

/// Own the state in the host, or read it from the content's environment object.
public struct SelfUIToastProvider<Content: View>: View {
    @ObservedObject private var state: SelfUIToastState
    @Environment(\.selfUITheme) private var theme
    private let position: SelfUIToastPosition
    private let content: Content
    public init(state: SelfUIToastState, position: SelfUIToastPosition = .bottom, @ViewBuilder content: () -> Content) {
        self.state = state; self.position = position; self.content = content()
    }
    public var body: some View {
        content.environmentObject(state)
            .overlay(alignment: position == .top ? .top : .bottom) {
                if let entry = state.current {
                    HStack(spacing: 6) {
                        SelfUIIcon(kind: .check, label: "", color: theme.colors.surface, size: 13)
                        Text(entry.text)
                            .font(.system(size: SelfUITokens.Typography.small, weight: .medium))
                            .foregroundStyle(theme.colors.surface)
                    }
                    .fixedSize()
                    .padding(.horizontal, 12)
                    .padding(.vertical, 8)
                    .background(theme.colors.ink, in: RoundedRectangle(cornerRadius: SelfUITokens.Radius.control))
                    .padding(SelfUITokens.Spacing.md)
                    .allowsHitTesting(false)
                    .onAppear { selfUIAnnounce(entry.text) }
                    .id(entry.id)
                }
            }
            .task(id: state.current?.id) {
                guard let id = state.current?.id else { return }
                do { try await Task.sleep(for: .milliseconds(3800)); state.expire(id) } catch { /* Message replaced or host removed. */ }
            }
            .onDisappear { state.dismiss() }
    }
}
