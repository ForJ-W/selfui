import CoreGraphics
import Foundation
import ImageIO
import SelfUI
import SwiftUI
import UniformTypeIdentifiers

#if os(macOS)
private let previewCaptureWidth = 840
#else
private let previewCaptureWidth = 430
#endif

enum PreviewCapture {
    static let width = previewCaptureWidth
    static let height = 848
    static let desktopWidth = 1160
    static let desktopHeight = 720
    static let bounds = CGRect(x: 0, y: 0, width: CGFloat(width), height: CGFloat(height))

    private static let desktopWideFixtures: Set<String> = [
        "chat", "sign-in", "auth-settings", "account-settings", "app-shell",
    ]

    static func size(for target: PreviewTarget) -> CGSize {
        if target == .authLayout {
            return CGSize(width: width, height: 460)
        }
        #if os(macOS)
        if desktopWideFixtures.contains(target.rawValue) {
            return CGSize(width: desktopWidth, height: desktopHeight)
        }
        #endif
        return CGSize(width: width, height: height)
    }
}

private let previewDarkTheme = SelfUITheme.dark

private func isAgentFixture(_ id: String) -> Bool {
    id == "chat" || id.hasPrefix("chat-") || id == "sandbox-preview"
}

private func resolvedTheme(for fixture: String, dark: Bool) -> SelfUITheme {
    if isAgentFixture(fixture) { return SelfUITheme.forAgent(isDark: dark) }
    return dark ? previewDarkTheme : SelfUITheme.standard
}

private let fullHeightFixtures: Set<String> = [
    "sign-in", "auth-settings", "account-settings", "chat", "app-shell", "auth-layout",
]

@MainActor
private struct ShowcaseDetailView: View {
    let target: PreviewTarget
    let darkTheme: Bool
    @StateObject private var state: PreviewState

    init(target: PreviewTarget, darkTheme: Bool) {
        self.target = target
        self.darkTheme = darkTheme
        _state = StateObject(wrappedValue: PreviewState(target))
    }

    var body: some View {
        let theme = resolvedTheme(for: target.rawValue, dark: darkTheme)
        let captureSize = PreviewCapture.size(for: target)
        SelfUIThemeProvider(theme: theme) {
            ScrollView([.vertical, .horizontal]) {
                FixtureView(state: state)
                    .frame(minWidth: captureSize.width, minHeight: captureSize.height, alignment: .topLeading)
                    .background(theme.colors.canvas)
            }
            .background(theme.colors.canvas)
        }
    }
}

@MainActor
private struct ShowcaseRootView: View {
    @State private var selection: PreviewTarget?
    @State private var query = ""
    @State private var darkTheme = false

    init(initialTarget: PreviewTarget? = nil) {
        _selection = State(initialValue: initialTarget ?? .button)
    }

    private var filtered: [PreviewTarget] {
        let needle = query.trimmingCharacters(in: .whitespacesAndNewlines)
        if needle.isEmpty { return PreviewTarget.allCases }
        return PreviewTarget.allCases.filter { $0.rawValue.localizedCaseInsensitiveContains(needle) }
    }

    var body: some View {
        NavigationSplitView {
            List(filtered, selection: $selection) { item in
                Text(item.rawValue).tag(item)
            }
            .searchable(text: $query, prompt: "搜索组件或场景 (\(PreviewTarget.allCases.count))")
            .navigationTitle("SelfUI Showcase")
            .toolbar {
                ToolbarItem {
                    Toggle(isOn: $darkTheme) {
                        Text(darkTheme ? "深色" : "浅色")
                    }
                }
            }
        } detail: {
            if let target = selection {
                ShowcaseDetailView(target: target, darkTheme: darkTheme)
                    .id("\(target.rawValue):\(darkTheme)")
                    .navigationTitle(target.rawValue)
            } else {
                Text("从左侧选择一个 SelfUI 组件或应用示例")
                    .foregroundStyle(darkTheme ? SelfUITheme.dark.colors.muted : SelfUITheme.standard.colors.muted)
            }
        }
    }
}

private func cliOption(_ flag: String, in args: [String] = CommandLine.arguments) -> String? {
    for index in args.indices {
        if args[index] == flag, index + 1 < args.count { return args[index + 1] }
        if args[index].hasPrefix("\(flag)=") {
            return String(args[index].dropFirst(flag.count + 1))
        }
    }
    return nil
}

@discardableResult
private func writePNG(_ image: CGImage, to url: URL) -> Bool {
    guard let destination = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else {
        return false
    }
    CGImageDestinationAddImage(destination, image, nil)
    return CGImageDestinationFinalize(destination)
}

private func cropVertical(_ image: CGImage, fixture: String, fullHeight: Bool = false, scale: Int = 2) -> CGImage {
    if fullHeight || fullHeightFixtures.contains(fixture) { return image }
    let width = image.width
    let height = image.height
    var bytes = [UInt8](repeating: 0, count: width * height * 4)
    guard let context = CGContext(
        data: &bytes,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: width * 4,
        space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
    ) else { return image }
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))

    let bgB = Int(bytes[0])
    let bgG = Int(bytes[1])
    let bgR = Int(bytes[2])
    var lastRow = 48
    for y in stride(from: height - 1, through: 0, by: -1) {
        let rowOffset = y * width * 4
        var hasInk = false
        for x in 0..<width {
            let idx = rowOffset + x * 4
            if abs(Int(bytes[idx]) - bgB) > 4 ||
                abs(Int(bytes[idx + 1]) - bgG) > 4 ||
                abs(Int(bytes[idx + 2]) - bgR) > 4 {
                hasInk = true
                break
            }
        }
        if hasInk { lastRow = y; break }
    }
    let effectiveScale = max(1, scale)
    let cropHeight = min(height, max(88 * effectiveScale, lastRow + 28 * effectiveScale))
    return image.cropping(to: CGRect(x: 0, y: 0, width: width, height: cropHeight)) ?? image
}

private func isCapturedFrameReady(_ image: CGImage, dark: Bool, isOverlay: Bool = false) -> Bool {
    let width = image.width
    let height = image.height
    guard width > 4, height > 4 else { return false }
    var bytes = [UInt8](repeating: 0, count: width * height * 4)
    guard let context = CGContext(
        data: &bytes,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: width * 4,
        space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
    ) else { return false }
    context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))

    let cornerIdx = (2 * width + 2) * 4
    let cornerB = Int(bytes[cornerIdx])
    let cornerG = Int(bytes[cornerIdx + 1])
    let cornerR = Int(bytes[cornerIdx + 2])
    if !isOverlay {
        let validCorners: [(Int, Int, Int)] = dark
            ? [(0x12, 0x12, 0x12), (0x1A, 0x1A, 0x1A), (0x23, 0x23, 0x23), (0x18, 0x18, 0x18), (0x20, 0x22, 0x25)]
            : [(0xF7, 0xF9, 0xFB), (0xFF, 0xFF, 0xFF), (0xF3, 0xF5, 0xF7), (0xF7, 0xF7, 0xF8)]
        let matchesBackdrop = validCorners.contains { er, eg, eb in
            abs(cornerR - er) <= 16 && abs(cornerG - eg) <= 16 && abs(cornerB - eb) <= 16
        }
        guard matchesBackdrop else {
            return false
        }
    }

    var inkPixels = 0
    for y in 0..<height {
        let rowOffset = y * width * 4
        for x in 0..<width {
            let idx = rowOffset + x * 4
            if abs(Int(bytes[idx]) - cornerB) > 4 ||
                abs(Int(bytes[idx + 1]) - cornerG) > 4 ||
                abs(Int(bytes[idx + 2]) - cornerR) > 4 {
                inkPixels += 1
                if inkPixels >= 12 {
                    return true
                }
            }
        }
    }
    return false
}

#if os(macOS)
import AppKit

@MainActor
private final class PreviewDelegate: NSObject, NSApplicationDelegate {
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        let env = ProcessInfo.processInfo.environment
        if let exportDir = cliOption("--export-snapshots") ?? env["SELFUI_EXPORT_SNAPSHOTS_DIR"] {
            let version = cliOption("--version") ?? env["SELFUI_EXPORT_SNAPSHOTS_VERSION"] ?? "1.1.45"
            let filter = cliOption("--fixtures").map { Set($0.split(separator: ",").map(String.init)) }
            Task { @MainActor in
                await exportSnapshots(outputDir: exportDir, version: version, filter: filter)
                NSApplication.shared.terminate(nil)
            }
            return
        }

        let initial = (cliOption("--fixture") ?? env["SELFUI_NATIVE_PREVIEW_FIXTURE"]).flatMap(PreviewTarget.init(rawValue:))
        let host = NSHostingView(rootView: ShowcaseRootView(initialTarget: initial))
        let window = NSWindow(
            contentRect: CGRect(x: 0, y: 0, width: 1020, height: 760),
            styleMask: [.titled, .closable, .resizable, .miniaturizable],
            backing: .buffered,
            defer: false
        )
        window.title = "SelfUI · macOS Showcase"
        window.contentView = host
        window.center()
        window.makeKeyAndOrderFront(nil)
        self.window = window
        NSApplication.shared.activate(ignoringOtherApps: true)
    }

    private func exportSnapshots(outputDir: String, version: String, filter: Set<String>?) async {
        let dirURL = URL(fileURLWithPath: outputDir, isDirectory: true)
        try? FileManager.default.createDirectory(at: dirURL, withIntermediateDirectories: true)
        let targets = PreviewTarget.allCases.filter { filter == nil || filter!.contains($0.rawValue) }
        var fragmentFixtures: [String: [[String: Any]]] = [:]

        let window = NSWindow(
            contentRect: PreviewCapture.bounds,
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        window.isReleasedWhenClosed = false
        window.setFrameOrigin(NSPoint(x: -5000, y: -5000))
        window.orderBack(nil)

        for (index, target) in targets.enumerated() {
            if index == 0 || index % 20 == 0 || index == targets.count - 1 {
                fputs("macos \(index + 1)/\(targets.count) \(target.rawValue)\n", stderr)
                fflush(stderr)
            }
            let baseSize = PreviewCapture.size(for: target)
            let states = SnapshotStates.states(for: target.rawValue)
            let multiState = states.count > 1
            var variants: [[String: Any]] = []
            for dark in [false, true] {
                let themeName = dark ? "dark" : "light"
                for stateSpec in states {
                    let isModalOverlay = !fullHeightFixtures.contains(target.rawValue) && stateSpec.isOverlay
                    let captureSize = isModalOverlay ? CGSize(width: baseSize.width, height: 580) : baseSize
                    let captureRect = CGRect(origin: .zero, size: captureSize)
                    window.setFrame(CGRect(origin: NSPoint(x: -5000, y: -5000), size: captureSize), display: false)
                    let state = PreviewState(target, stateId: stateSpec.id)
                    let theme = resolvedTheme(for: target.rawValue, dark: dark)
                    let root = SelfUIThemeProvider(theme: theme) {
                        FixtureView(state: state, captureSize: captureSize)
                            .frame(width: captureSize.width, height: captureSize.height, alignment: .topLeading)
                            .background(theme.colors.canvas)
                    }
                    let host = NSHostingView(rootView: root)
                    host.sizingOptions = []
                    host.frame = captureRect
                    window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
                    window.contentView = host
                    let pixelScale = 2
                    var capturedCG: CGImage?
                    for _ in 0..<12 {
                        host.needsLayout = true
                        host.layoutSubtreeIfNeeded()
                        try? await Task.sleep(for: .milliseconds(50))
                        if let rep = NSBitmapImageRep(
                            bitmapDataPlanes: nil,
                            pixelsWide: Int(captureSize.width) * pixelScale,
                            pixelsHigh: Int(captureSize.height) * pixelScale,
                            bitsPerSample: 8,
                            samplesPerPixel: 4,
                            hasAlpha: true,
                            isPlanar: false,
                            colorSpaceName: .deviceRGB,
                            bytesPerRow: 0,
                            bitsPerPixel: 0
                        ) {
                            rep.size = captureSize
                            host.cacheDisplay(in: host.bounds, to: rep)
                            if let cgImage = rep.cgImage {
                                capturedCG = cgImage
                                if isCapturedFrameReady(cgImage, dark: dark, isOverlay: stateSpec.isOverlay) {
                                    break
                                }
                            }
                        }
                    }
                    if let cgImage = capturedCG {
                        let cropped = cropVertical(cgImage, fixture: target.rawValue, fullHeight: stateSpec.fullHeight, scale: pixelScale)
                        let filename = stateSpec.id == "default"
                            ? "\(target.rawValue)-\(themeName).png"
                            : "\(target.rawValue)--\(stateSpec.id)-\(themeName).png"
                        writePNG(cropped, to: dirURL.appendingPathComponent(filename))
                        let variantId = stateSpec.id == "default"
                            ? (dark ? "dark-default" : "default")
                            : (dark ? "dark-\(stateSpec.id)" : stateSpec.id)
                        let variantLabel = stateSpec.id == "default"
                            ? (multiState ? "默认" : (dark ? "深色默认" : "浅色默认"))
                            : stateSpec.label
                        variants.append([
                            "id": variantId,
                            "label": variantLabel,
                            "theme": themeName,
                            "src": "macos/\(filename)",
                            "width": cropped.width / pixelScale,
                            "height": cropped.height / pixelScale,
                        ])
                    }
                }
            }
            if !variants.isEmpty { fragmentFixtures[target.rawValue] = variants }
        }
        window.close()

        let manifest: [String: Any] = [
            "platform": "macos",
            "version": version,
            "toolkit": "SwiftUI",
            "capturedAt": ISO8601DateFormatter().string(from: Date()),
            "status": "verified",
            "download": [
                "label": "SelfUI macOS Showcase",
                "format": "macOS Universal App",
                "requirements": "macOS 13+",
                "note": "包含全部 \(PreviewTarget.allCases.count) 个可交互 SwiftUI 原生场景与深浅主题切换",
            ],
            "fixtures": fragmentFixtures,
        ]
        if let data = try? JSONSerialization.data(withJSONObject: manifest, options: [.prettyPrinted, .sortedKeys]) {
            try? data.write(to: dirURL.appendingPathComponent("manifest-fragment.json"))
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

@main @MainActor
struct PreviewMacApp {
    static func main() {
        let app = NSApplication.shared
        let delegate = PreviewDelegate()
        let env = ProcessInfo.processInfo.environment
        if cliOption("--export-snapshots") != nil || env["SELFUI_EXPORT_SNAPSHOTS_DIR"] != nil {
            app.setActivationPolicy(.accessory)
        } else {
            app.setActivationPolicy(.regular)
        }
        app.delegate = delegate
        withExtendedLifetime(delegate) { app.run() }
    }
}
#elseif os(iOS)
import QuartzCore
import UIKit

@main @MainActor
final class PreviewApplicationDelegate: UIResponder, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        configurationForConnecting connectingSceneSession: UISceneSession,
        options: UIScene.ConnectionOptions
    ) -> UISceneConfiguration {
        let scene = UISceneConfiguration(name: "Showcase", sessionRole: connectingSceneSession.role)
        scene.delegateClass = PreviewSceneDelegate.self
        return scene
    }
}

@MainActor
final class PreviewSceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let env = ProcessInfo.processInfo.environment
        let window = UIWindow(windowScene: windowScene)

        if let exportDir = cliOption("--export-snapshots") ?? env["SELFUI_EXPORT_SNAPSHOTS_DIR"] {
            let version = cliOption("--version") ?? env["SELFUI_EXPORT_SNAPSHOTS_VERSION"] ?? "1.1.45"
            let filter = cliOption("--fixtures").map { Set($0.split(separator: ",").map(String.init)) }
            let vc = UIViewController()
            window.rootViewController = vc
            self.window = window
            window.makeKeyAndVisible()
            Task { @MainActor in
                await exportIOSSnapshots(hostVC: vc, outputDir: exportDir, version: version, filter: filter)
            }
            return
        }

        let initial = (cliOption("--fixture") ?? env["SELFUI_NATIVE_PREVIEW_FIXTURE"]).flatMap(PreviewTarget.init(rawValue:))
        window.rootViewController = UIHostingController(rootView: ShowcaseRootView(initialTarget: initial))
        self.window = window
        window.makeKeyAndVisible()
    }

    private func exportIOSSnapshots(hostVC: UIViewController, outputDir: String, version: String, filter: Set<String>?) async {
        let dirURL = URL(fileURLWithPath: outputDir, isDirectory: true)
        try? FileManager.default.createDirectory(at: dirURL, withIntermediateDirectories: true)
        let targets = PreviewTarget.allCases.filter { filter == nil || filter!.contains($0.rawValue) }
        var fragmentFixtures: [String: [[String: Any]]] = [:]
        var unready: [String] = []
        var totalVariants = 0

        hostVC.view.clipsToBounds = false
        hostVC.view.window?.clipsToBounds = false

        let format = UIGraphicsImageRendererFormat()
        format.scale = 2
        format.opaque = true
        let renderer = UIGraphicsImageRenderer(bounds: PreviewCapture.bounds, format: format)

        for (index, target) in targets.enumerated() {
            if index == 0 || index % 20 == 0 || index == targets.count - 1 {
                try? Data("ios \(index + 1)/\(targets.count) \(target.rawValue)\n".utf8)
                    .write(to: dirURL.appendingPathComponent("progress.txt"))
            }
            let states = SnapshotStates.states(for: target.rawValue)
            let multiState = states.count > 1
            var variants: [[String: Any]] = []
            for dark in [false, true] {
                let themeName = dark ? "dark" : "light"
                for stateSpec in states {
                    totalVariants += 1
                    let state = PreviewState(target, stateId: stateSpec.id)
                    let theme = resolvedTheme(for: target.rawValue, dark: dark)
                    let agentCanvas = isAgentFixture(target.rawValue)
                    let canvasUI = dark
                        ? (agentCanvas
                            ? UIColor(red: 0x18 / 255.0, green: 0x18 / 255.0, blue: 0x18 / 255.0, alpha: 1.0)
                            : UIColor(red: 0x12 / 255.0, green: 0x12 / 255.0, blue: 0x12 / 255.0, alpha: 1.0))
                        : (agentCanvas
                            ? UIColor.white
                            : UIColor(red: 0xF7 / 255.0, green: 0xF9 / 255.0, blue: 0xFB / 255.0, alpha: 1.0))
                    let root = SelfUIThemeProvider(theme: theme) {
                        FixtureView(state: state)
                            .frame(width: PreviewCapture.bounds.width, height: PreviewCapture.bounds.height, alignment: .topLeading)
                            .background(theme.colors.canvas)
                    }
                    let hosting = UIHostingController(rootView: root)
                    if #available(iOS 16.4, *) { hosting.safeAreaRegions = [] }
                    hostVC.view.backgroundColor = canvasUI
                    hosting.view.backgroundColor = canvasUI
                    hosting.view.clipsToBounds = false
                    hostVC.view.window?.overrideUserInterfaceStyle = dark ? .dark : .light
                    hosting.overrideUserInterfaceStyle = dark ? .dark : .light
                    hosting.view.frame = PreviewCapture.bounds
                    hostVC.addChild(hosting)
                    hostVC.view.addSubview(hosting.view)
                    hosting.didMove(toParent: hostVC)

                    var capturedCG: CGImage?
                    var ready = false
                    for attempt in 0..<24 {
                        hosting.view.setNeedsLayout()
                        hosting.view.layoutIfNeeded()
                        CATransaction.flush()
                        try? await Task.sleep(for: .milliseconds(50))
                        let image = renderer.image { ctx in
                            if attempt < 18 {
                                if !hosting.view.drawHierarchy(in: PreviewCapture.bounds, afterScreenUpdates: false) {
                                    hosting.view.layer.render(in: ctx.cgContext)
                                }
                            } else {
                                hosting.view.layer.render(in: ctx.cgContext)
                            }
                        }
                        if let cg = image.cgImage {
                            capturedCG = cg
                            if isCapturedFrameReady(cg, dark: dark, isOverlay: stateSpec.isOverlay) {
                                ready = true
                                break
                            }
                        }
                    }
                    if !ready {
                        let key = stateSpec.id == "default"
                            ? "\(target.rawValue)-\(themeName)"
                            : "\(target.rawValue)--\(stateSpec.id)-\(themeName)"
                        unready.append(key)
                    }

                    if let cgImage = capturedCG {
                        let iosScale = 2
                        let cropped = cropVertical(cgImage, fixture: target.rawValue, fullHeight: stateSpec.fullHeight, scale: iosScale)
                        let filename = stateSpec.id == "default"
                            ? "\(target.rawValue)-\(themeName).png"
                            : "\(target.rawValue)--\(stateSpec.id)-\(themeName).png"
                        writePNG(cropped, to: dirURL.appendingPathComponent(filename))
                        let variantId = stateSpec.id == "default"
                            ? (dark ? "dark-default" : "default")
                            : (dark ? "dark-\(stateSpec.id)" : stateSpec.id)
                        let variantLabel = stateSpec.id == "default"
                            ? (multiState ? "默认" : (dark ? "深色默认" : "浅色默认"))
                            : stateSpec.label
                        variants.append([
                            "id": variantId,
                            "label": variantLabel,
                            "theme": themeName,
                            "src": "ios/\(filename)",
                            "width": cropped.width / iosScale,
                            "height": cropped.height / iosScale,
                        ])
                    }
                    hosting.willMove(toParent: nil)
                    hosting.view.removeFromSuperview()
                    hosting.removeFromParent()
                }
            }
            if !variants.isEmpty { fragmentFixtures[target.rawValue] = variants }
        }

        let manifest: [String: Any] = [
            "platform": "ios",
            "version": version,
            "toolkit": "SwiftUI",
            "capturedAt": ISO8601DateFormatter().string(from: Date()),
            "status": "verified",
            "download": [
                "label": "SelfUI iOS Showcase",
                "format": "Xcode / iOS App",
                "requirements": "iOS 16+ (Xcode 16+ 本地编译或 TestFlight 分发)",
                "note": "包含全部 \(PreviewTarget.allCases.count) 个可交互 SwiftUI 原生场景与深浅主题切换",
            ],
            "fixtures": fragmentFixtures,
        ]
        if let data = try? JSONSerialization.data(withJSONObject: manifest, options: [.prettyPrinted, .sortedKeys]) {
            try? data.write(to: dirURL.appendingPathComponent("manifest-fragment.json"))
        }
        let report: [String: Any] = [
            "unready": unready,
            "totalVariants": totalVariants,
        ]
        if let reportData = try? JSONSerialization.data(withJSONObject: report, options: [.prettyPrinted, .sortedKeys]) {
            try? reportData.write(to: dirURL.appendingPathComponent("export-report.json"))
        }
        try? Data("done\n".utf8).write(to: dirURL.appendingPathComponent("export-done.txt"))
    }
}
#endif
