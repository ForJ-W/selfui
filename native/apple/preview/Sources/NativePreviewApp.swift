import Foundation
import SwiftUI

#if os(macOS)
import AppKit

@MainActor
private final class PreviewDelegate: NSObject, NSApplicationDelegate {
    private var window: NSWindow?
    private var transport: PreviewTransport?

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let bootstrap = PreviewBootstrap() else { NSApplication.shared.terminate(nil); return }
        let state = PreviewState(bootstrap.target)
        let host = NSHostingView(rootView: FixtureView(state: state))
        let rect = PreviewCapture.bounds
        host.sizingOptions = []
        host.frame = rect
        let window = NSWindow(contentRect: rect,
                              styleMask: bootstrap.port == nil ? [.titled, .closable] : [.borderless],
                              backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.title = "SelfUI · macOS Preview"
        window.appearance = NSAppearance(named: .aqua)
        window.contentView = host
        self.window = window
        if let port = bootstrap.port, let token = bootstrap.token {
            window.setFrameOrigin(NSPoint(x: -5000, y: -5000))
            window.orderBack(nil)
            let transport = PreviewTransport(port: port, token: token, capture: { [weak host] in
                guard let host else { return nil }
                host.layoutSubtreeIfNeeded()
                guard host.bounds.size == rect.size else { return nil }
                guard let surface = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { return nil }
                host.cacheDisplay(in: host.bounds, to: surface)
                return surface.cgImage.flatMap(PreviewCapture.bgra)
            }, receive: state.handle, end: { NSApplication.shared.terminate(nil) })
            self.transport = transport
            transport.start()
        } else {
            window.center()
            window.makeKeyAndOrderFront(nil)
            NSApplication.shared.activate(ignoringOtherApps: true)
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

@main @MainActor
struct PreviewMacApp {
    static func main() {
        let app = NSApplication.shared
        let delegate = PreviewDelegate()
        if ProcessInfo.processInfo.environment["SELFUI_NATIVE_PREVIEW_PORT"] != nil {
            app.setActivationPolicy(.accessory)
        } else { app.setActivationPolicy(.regular) }
        app.delegate = delegate
        withExtendedLifetime(delegate) { app.run() }
    }
}
#elseif os(iOS)
import UIKit

@main @MainActor
final class PreviewApplicationDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let scene = UISceneConfiguration(name: "Preview", sessionRole: connectingSceneSession.role)
        scene.delegateClass = PreviewSceneDelegate.self
        return scene
    }
}

@MainActor
final class PreviewSceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var transport: PreviewTransport?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene, let bootstrap = PreviewBootstrap() else { return }
        let state = PreviewState(bootstrap.target)
        let surface = PreviewViewController(state: state)
        let window = UIWindow(windowScene: scene)
        window.rootViewController = surface
        window.overrideUserInterfaceStyle = .light
        self.window = window
        window.makeKeyAndVisible()
        #if targetEnvironment(simulator)
        if let port = bootstrap.port, let token = bootstrap.token {
            let format = UIGraphicsImageRendererFormat()
            format.scale = 1
            format.opaque = true
            let renderer = UIGraphicsImageRenderer(bounds: PreviewCapture.bounds, format: format)
            let transport = PreviewTransport(port: port, token: token, capture: { [weak surface] in
                guard let view = surface?.fixtureView, view.window != nil,
                      view.bounds == PreviewCapture.bounds else { return nil }
                view.layoutIfNeeded()
                var drew = false
                let image = renderer.image { _ in
                    drew = view.drawHierarchy(in: PreviewCapture.bounds, afterScreenUpdates: false)
                }
                return drew ? image.cgImage.flatMap(PreviewCapture.bgra) : nil
            }, receive: state.handle, end: { [weak window] in window?.isHidden = true })
            self.transport = transport
            transport.start()
        }
        #endif
    }

    func sceneDidDisconnect(_ scene: UIScene) { transport?.finish() }
}

@MainActor
private final class PreviewViewController: UIViewController {
    private let host: UIHostingController<FixtureView>
    private let container = UIView(frame: PreviewCapture.bounds)
    var fixtureView: UIView? { host.viewIfLoaded }

    init(state: PreviewState) {
        host = UIHostingController(rootView: FixtureView(state: state))
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .systemBackground
        if #available(iOS 16.4, *) { host.safeAreaRegions = [] }
        addChild(host)
        host.view.frame = PreviewCapture.bounds
        container.addSubview(host.view)
        view.addSubview(container)
        host.didMove(toParent: self)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let scale = min(view.bounds.width / PreviewCapture.bounds.width, view.bounds.height / PreviewCapture.bounds.height)
        guard scale > 0 else { return }
        // Fit the onscreen simulator view without changing the captured host's
        // local bounds (the same coordinates SwiftUI uses for input regions).
        container.transform = CGAffineTransform(scaleX: scale, y: scale)
        container.center = CGPoint(x: view.bounds.midX, y: view.bounds.midY)
    }
}
#endif
