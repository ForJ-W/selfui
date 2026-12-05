import XCTest
import SwiftUI
@_spi(Preview) @testable import SelfUI
#if os(macOS)
import AppKit
#elseif os(iOS)
import UIKit
#endif

@MainActor private final class ProbeState: ObservableObject {
    @Published var open = true
    @Published var draft = ["version": "不可提交的改写"]
    @Published var reference = true
    @Published var plan = true
    @Published var message = "保留草稿"
    var submitted: [String: String]?
    var controls: [SelfUIPreviewInteraction] = []
    func control(_ id: String) -> SelfUIPreviewInteraction? { controls.first { $0.id == id } }
}

@MainActor private struct InteractionProbe: View {
    @ObservedObject var model: ProbeState
    let fields: [SelfUIFormField] = [
        .init(name: "key", label: "演示密码", kind: .password, isRequired: true),
        .init(name: "team", label: "团队", kind: .select, options: [.init("build", label: "研发"), .init("old", label: "归档", isDisabled: true)]),
        .init(name: "confirm", label: "确认", kind: .checkbox, isRequired: true),
        .init(name: "version", label: "版本", value: "固定", isDisabled: true),
    ]
    var body: some View {
        Group {
            if model.open {
                SelfUIFormDialog(isPresented: $model.open, title: "测试", fields: fields, values: $model.draft) {
                    model.submitted = $0; model.open = false
                }
            } else {
                SelfUIChatComposer(text: $model.message, attachments: AnyView(SelfUIChatComposerReferences(
                    items: model.reference ? [.init(id: "notes", title: "清单")] : []) { if $0 == "notes" { model.reference = false } }),
                    leading: AnyView(SelfUIChatComposerPlanButton(active: model.plan) { model.plan = $0 }), onSend: {}, onStop: {})
            }
        }
        .coordinateSpace(name: SelfUIPreviewSurface.space)
        .environment(\.selfUITracksPreviewControls, true)
        .overlayPreferenceValue(SelfUIPreviewInteractions.self) { entries in
            Registry(entries: entries, model: model).frame(width: 0, height: 0).allowsHitTesting(false)
        }
    }
}

@MainActor private struct Registry {
    let entries: [SelfUIPreviewInteraction]
    let model: ProbeState
}
#if os(macOS)
extension Registry: NSViewRepresentable {
    func makeNSView(context: Context) -> NSView { NSView() }
    func updateNSView(_ view: NSView, context: Context) { model.controls = entries }
}
#elseif os(iOS)
extension Registry: UIViewRepresentable {
    func makeUIView(context: Context) -> UIView { UIView() }
    func updateUIView(_ view: UIView, context: Context) { model.controls = entries }
}
#endif

final class ControlInteractionTests: XCTestCase {
    @MainActor func testReplacingIdenticalToastInvalidatesPreviousExpiry() throws {
        let toast = SelfUIToastState()
        toast.show("保存成功")
        let old = try XCTUnwrap(toast.current?.id)
        toast.show("保存成功")
        let next = try XCTUnwrap(toast.current?.id)
        XCTAssertNotEqual(old, next)
        toast.expire(old); XCTAssertEqual(toast.current?.id, next)
        toast.expire(next); XCTAssertNil(toast.current)
    }

    @MainActor func testNativeFieldRoutingAndComposerActions() async throws {
        let model = ProbeState(), rect = CGRect(x: 0, y: 0, width: 480, height: 848)
        let probe = InteractionProbe(model: model)
        #if os(macOS)
        _ = NSApplication.shared
        let window = NSWindow(contentRect: rect, styleMask: .borderless, backing: .buffered, defer: false)
        let host = NSHostingView(rootView: probe)
        window.contentView = host
        window.setFrameOrigin(CGPoint(x: -5000, y: -5000)); window.orderBack(nil)
        defer { window.orderOut(nil) }
        #else
        let window = UIWindow(frame: rect)
        let host = UIHostingController(rootView: probe)
        window.rootViewController = host; window.isHidden = false; host.view.layoutIfNeeded()
        defer { window.isHidden = true }
        #endif
        func wait(_ ready: () -> Bool) async throws {
            for _ in 0..<120 {
                if ready() { return }
                try await Task.sleep(for: .milliseconds(25))
            }
            throw NSError(domain: "SelfUIControlInteraction", code: 1, userInfo: [NSLocalizedDescriptionKey: "SwiftUI did not present the expected controls"])
        }
        try await wait { model.control("form:submit")?.activate != nil }
        try XCTUnwrap(model.control("form:submit")?.activate)()
        XCTAssertNil(model.submitted)
        XCTAssertNil(model.control("form:version")?.text)
        let secure = try XCTUnwrap(model.control("form:key")?.text)
        secure.wrappedValue = "临时值"
        XCTAssertNil(model.draft["key"], "An unsubmitted password must not escape to the host")
        try XCTUnwrap(model.control("form:cancel")?.activate)()
        try await wait { model.control("form:key") == nil }
        model.open = true
        try await wait { model.control("form:key")?.text != nil }
        let reopened = try XCTUnwrap(model.control("form:key")?.text)
        XCTAssertEqual(reopened.wrappedValue, "")
        reopened.wrappedValue = " demo "
        try XCTUnwrap(model.control("form:confirm")?.activate)()
        try XCTUnwrap(model.control("options:select:团队")?.activate)()
        try await wait { model.control("option:团队:build")?.activate != nil }
        XCTAssertNil(model.control("option:团队:old")?.activate)
        try XCTUnwrap(model.control("option:团队:build")?.activate)()
        try XCTUnwrap(model.control("form:submit")?.activate)()
        XCTAssertEqual(model.submitted, ["key": " demo ", "confirm": "true", "team": "build", "version": "固定"])
        try await wait { model.control("reference:remove:notes")?.activate != nil }
        try XCTUnwrap(model.control("reference:remove:notes")?.activate)()
        try XCTUnwrap(model.control("composer:exit-plan")?.activate)()
        try await wait { model.control("reference:remove:notes") == nil && model.control("composer:exit-plan") == nil }
        XCTAssertFalse(model.reference); XCTAssertFalse(model.plan); XCTAssertEqual(model.message, "保留草稿")
    }
}
