import CoreGraphics
import Foundation
import Network

struct PreviewBootstrap {
    let target: PreviewTarget
    let port: NWEndpoint.Port?
    let token: String?

    init?(_ env: [String: String] = ProcessInfo.processInfo.environment) {
        guard let target = PreviewTarget(rawValue: env["SELFUI_NATIVE_PREVIEW_FIXTURE"] ?? "button") else { return nil }
        self.target = target
        if let raw = env["SELFUI_NATIVE_PREVIEW_PORT"] {
            guard let number = UInt16(raw), number != 0, let port = NWEndpoint.Port(rawValue: number),
                  let token = env["SELFUI_NATIVE_PREVIEW_TOKEN"], token.utf8.count == 64,
                  token.utf8.allSatisfy({ (48...57).contains($0) || (97...102).contains($0) }) else { return nil }
            self.port = port
            self.token = token
        } else {
            port = nil
            token = nil
        }
    }
}

enum PreviewCapture {
    static let width = 480
    static let height = 848
    static let bounds = CGRect(x: 0, y: 0, width: CGFloat(width), height: CGFloat(height))

    static func bgra(_ image: CGImage) -> Data? {
        var pixels = Data(count: width * height * 4)
        let valid = pixels.withUnsafeMutableBytes { (bytes: UnsafeMutableRawBufferPointer) in
            guard let context = CGContext(data: bytes.baseAddress, width: width, height: height, bitsPerComponent: 8,
                                          bytesPerRow: width * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                          bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue)
            else { return false }
            context.draw(image, in: bounds)
            return true
        }
        return valid ? pixels : nil
    }
}

/// Private loopback transport of this app's own live pixels and fixture events.
@MainActor
final class PreviewTransport {
    private let connection: NWConnection
    private let token: String
    private let capture: () -> Data?
    private let receiveInput: (PreviewInput) -> Void
    private let endSession: () -> Void
    private var frames: Task<Void, Never>?
    private var incoming = Data()
    private var writing = false
    private var stopped = false
    private var started = false
    private let decoder = JSONDecoder()

    init(port: NWEndpoint.Port, token: String, capture: @escaping () -> Data?, receive: @escaping (PreviewInput) -> Void, end: @escaping () -> Void) {
        connection = NWConnection(host: "127.0.0.1", port: port, using: .tcp)
        self.token = token
        self.capture = capture
        receiveInput = receive
        endSession = end
    }

    func start() {
        connection.stateUpdateHandler = { [weak self] state in
            Task { @MainActor in
                switch state {
                case .ready: self?.beginFrames()
                case .failed, .cancelled, .waiting: self?.finish()
                default: break
                }
            }
        }
        connection.start(queue: .main)
    }

    private func beginFrames() {
        guard !started, !stopped else { return }
        started = true
        writing = true
        send(Data("\(token)\n".utf8))
        readInput()
        frames = Task { @MainActor [weak self] in
            while !Task.isCancelled {
                guard self?.captureFrame() == true else { return }
                try? await Task.sleep(for: .milliseconds(50))
            }
        }
    }

    private func captureFrame() -> Bool {
        guard !stopped else { return false }
        if !writing, let frame = capture() { writing = true; send(frame) }
        return true
    }

    private func send(_ bytes: Data) {
        connection.send(content: bytes, isComplete: false, completion: .contentProcessed { [weak self] error in
            Task { @MainActor in
                if error != nil { self?.finish() }
                self?.writing = false
            }
        })
    }

    private func readInput() {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 4096) { [weak self] data, _, ended, error in
            Task { @MainActor in
                guard let self, !self.stopped else { return }
                if ended || error != nil { self.finish(); return }
                if let data { self.incoming.append(data) }
                while let newline = self.incoming.firstIndex(of: 10) {
                    let line = self.incoming[..<newline]
                    if line.count > 1024 { self.finish(); return }
                    if let command = try? self.decoder.decode(PreviewInput.self, from: Data(line)) { self.receiveInput(command) }
                    self.incoming.removeSubrange(...newline)
                }
                if self.incoming.count > 1024 { self.finish(); return }
                self.readInput()
            }
        }
    }

    func finish() {
        guard !stopped else { return }
        stopped = true
        frames?.cancel()
        connection.stateUpdateHandler = nil
        connection.cancel()
        endSession()
    }
}
