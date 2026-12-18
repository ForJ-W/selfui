import SwiftUI

@MainActor
public final class SelfUIFeedbackState: ObservableObject {
    struct Notice: Identifiable {
        let id = UUID()
        let title: String?
        let text: String
        let tone: SelfUITone
        let milliseconds: Int
        let closable: Bool
    }
    struct Request: Identifiable {
        let id = UUID()
        let title: String
        let message: String
        let accept: @MainActor () async throws -> Void
        let cancel: @MainActor () async throws -> Void
    }
    @Published private(set) var notices: [Notice] = []
    @Published private(set) var requests: [Request] = []
    @Published private(set) var busy = false
    @Published private(set) var failed = false
    public init(
        initialNoticeTitle: String? = nil,
        initialNoticeText: String? = nil,
        initialConfirmTitle: String? = nil,
        initialConfirmMessage: String? = nil
    ) {
        if let noticeText = initialNoticeText {
            notices = [Notice(title: initialNoticeTitle, text: noticeText, tone: .info, milliseconds: 0, closable: true)]
        }
        if let confirmTitle = initialConfirmTitle, let confirmMessage = initialConfirmMessage {
            requests = [Request(title: confirmTitle, message: confirmMessage, accept: {}, cancel: {})]
        }
    }
    @discardableResult public func message(_ text: String, tone: SelfUITone = .info, durationMs: Int = 3200, closable: Bool = true) -> UUID {
        add(.init(title: nil, text: text, tone: tone, milliseconds: durationMs, closable: closable))
    }
    @discardableResult public func notify(_ title: String, text: String, durationMs: Int = 0, closable: Bool = true) -> UUID {
        add(.init(title: title, text: text, tone: .info, milliseconds: durationMs, closable: closable))
    }
    private func add(_ notice: Notice) -> UUID { notices.append(notice); return notice.id }
    @discardableResult public func confirm(_ title: String, message: String, onCancel: @escaping @MainActor () async throws -> Void = {}, onConfirm: @escaping @MainActor () async throws -> Void) -> UUID {
        let req = Request(title: title, message: message, accept: onConfirm, cancel: onCancel)
        requests.append(req); return req.id
    }
    public func dismiss(_ id: UUID) {
        notices.removeAll { $0.id == id }
        if requests.first?.id == id { busy = false; failed = false }
        requests.removeAll { $0.id == id }
    }
    func choose(_ id: UUID, accept: Bool) async {
        guard !busy, let req = requests.first, req.id == id else { return }
        busy = true; failed = false
        do {
            if accept { try await req.accept() } else { try await req.cancel() }
            if requests.first?.id == id { dismiss(id) }
        } catch { if requests.first?.id == id { busy = false; failed = true } }
    }
    func clear() { notices.removeAll(); requests.removeAll(); busy = false; failed = false }
}

public struct SelfUIFeedbackProvider<Content: View>: View {
    @ObservedObject private var state: SelfUIFeedbackState
    @Environment(\.selfUITracksPreviewControls) private var preview
    @Environment(\.selfUITheme) private var theme
    private let content: Content
    public init(state: SelfUIFeedbackState, @ViewBuilder content: () -> Content) { self.state = state; self.content = content() }
    public var body: some View {
        let current = state.requests.first
        let main = VStack(alignment: .leading, spacing: SelfUITokens.Spacing.sm) {
            content.environmentObject(state)
            if !state.notices.isEmpty {
                ViewThatFits(in: .vertical) { noticeStack; ScrollView { noticeStack } }.frame(maxHeight: 240, alignment: .top)
            }
        }
        Group {
            if preview {
                ZStack {
                    main.allowsHitTesting(current == nil).accessibilityHidden(current != nil)
                    if let req = current {
                        SelfUIConfinedModal(title: req.title, tracksInput: true) { details(req) } actions: { actions(req) }
                    }
                }
            } else {
                main.sheet(isPresented: Binding(get: { !state.requests.isEmpty }, set: { _ in })) {
                    if let req = state.requests.first {
                        VStack(alignment: .leading, spacing: 16) {
                            Text(req.title).font(.title2).accessibilityAddTraits(.isHeader); details(req); actions(req)
                        }.padding().interactiveDismissDisabled()
                    }
                }
            }
        }.onDisappear { state.clear() }
    }
    private var noticeStack: some View {
        VStack { ForEach(state.notices) { notice in
            SelfUIInlineAlert(title: notice.title, message: notice.text, tone: notice.tone) {
                if notice.closable {
                    Button("关闭") { state.dismiss(notice.id) }
                        .buttonStyle(SelfUISurfaceButtonStyle(variant: .ghost, compact: true, theme: theme))
                        .selfUIPreviewAction("feedback:\(notice.id)") { state.dismiss(notice.id) }
                }
            }.task(id: notice.id) {
                guard notice.milliseconds > 0 else { return }
                do { try await Task.sleep(for: .milliseconds(notice.milliseconds)); state.dismiss(notice.id) } catch { }
            }
        } }
    }
    @ViewBuilder private func details(_ req: SelfUIFeedbackState.Request) -> some View {
        Text(req.message).font(.system(size: SelfUITokens.Typography.body)).foregroundStyle(theme.colors.muted)
        if state.failed { Text("操作未完成，请重试。").font(.system(size: SelfUITokens.Typography.small)).foregroundStyle(theme.colors.danger) }
    }
    private func actions(_ req: SelfUIFeedbackState.Request) -> some View {
        HStack { choice("取消", false, req); choice("确定", true, req) }.disabled(state.busy)
    }
    private func choice(_ title: String, _ accept: Bool, _ req: SelfUIFeedbackState.Request) -> some View {
        Button(title) {
            Task { await state.choose(req.id, accept: accept) }
        }
        .buttonStyle(SelfUISurfaceButtonStyle(variant: accept ? .primary : .secondary, theme: theme))
        .selfUIPreviewAction("feedback:\(req.id):\(accept)", enabled: !state.busy) {
            Task { await state.choose(req.id, accept: accept) }
        }
    }
}
