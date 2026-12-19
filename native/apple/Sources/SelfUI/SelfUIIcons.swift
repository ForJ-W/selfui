import SwiftUI

public enum SelfUIIconKind: String, CaseIterable, Sendable {
    case plus = "plus"
    case x = "x"
    case check = "check"
    case chevronDown = "chevron-down"
    case chevronRight = "chevron-right"
    case chevronLeft = "chevron-left"
    case chevronUp = "chevron-up"
    case arrowLeft = "arrow-left"
    case arrowRight = "arrow-right"
    case arrowUp = "arrow-up"
    case arrowUpRight = "arrow-up-right"
    case search = "search"
    case ellipsis = "ellipsis"
    case eye = "eye"
    case eyeOff = "eye-off"
    case copy = "copy"
    case download = "download"
    case textWrap = "text-wrap"
    case upload = "upload"
    case fileText = "file-text"
    case fileCode = "file-code"
    case fileDiff = "file-diff"
    case folder = "folder"
    case archive = "archive"
    case image = "image"
    case sun = "sun"
    case moon = "moon"
    case bell = "bell"
    case shieldCheck = "shield-check"
    case shield = "shield"
    case shieldAlert = "shield-alert"
    case keyRound = "key-round"
    case link2 = "link-2"
    case logOut = "log-out"
    case settings = "settings"
    case users = "users"
    case layoutDashboard = "layout-dashboard"
    case menu = "menu"
    case panelLeft = "panel-left"
    case inbox = "inbox"
    case circleAlert = "circle-alert"
    case triangleAlert = "triangle-alert"
    case circleCheckBig = "circle-check-big"
    case info = "info"
    case rotateCw = "rotate-cw"
    case refreshCw = "refresh-cw"
    case save = "save"
    case trash = "trash"
    case pencil = "pencil"
    case squarePen = "square-pen"
    case mic = "mic"
    case audioLines = "audio-lines"
    case volume2 = "volume-2"
    case volumeX = "volume-x"
    case zap = "zap"
    case listChecks = "list-checks"
    case listEnd = "list-end"
    case messageCircle = "message-circle"
    case squareTerminal = "square-terminal"
    case wrench = "wrench"
    case globe = "globe"
    case sparkles = "sparkles"
    case calendar = "calendar"
    case tag = "tag"
    case slidersHorizontal = "sliders-horizontal"
    case eraser = "eraser"
    case gitFork = "git-fork"
    case send = "send"
    case square = "square"
    case thumbsUp = "thumbs-up"
    case thumbsDown = "thumbs-down"
    case rotateCcw = "rotate-ccw"
    case star = "star"
    case checkCheck = "check-check"
    case circle = "circle"
    case laptop = "laptop"

    public var systemName: String {
        switch self {
        case .plus: return "plus"
        case .x: return "xmark"
        case .check: return "checkmark"
        case .chevronDown: return "chevron.down"
        case .chevronRight: return "chevron.right"
        case .chevronLeft: return "chevron.left"
        case .chevronUp: return "chevron.up"
        case .arrowLeft: return "arrow.left"
        case .arrowRight: return "arrow.right"
        case .arrowUp: return "arrow.up"
        case .arrowUpRight: return "arrow.up.right"
        case .search: return "magnifyingglass"
        case .ellipsis: return "ellipsis"
        case .eye: return "eye"
        case .eyeOff: return "eye.slash"
        case .copy: return "doc.on.doc"
        case .download: return "arrow.down.circle"
        case .textWrap: return "text.alignleft"
        case .upload: return "arrow.up.circle"
        case .fileText: return "doc.text"
        case .fileCode: return "chevron.left.forwardslash.chevron.right"
        case .fileDiff: return "doc.badge.plus"
        case .folder: return "folder"
        case .archive: return "archivebox"
        case .image: return "photo"
        case .sun: return "sun.max"
        case .moon: return "moon"
        case .bell: return "bell"
        case .shieldCheck: return "checkmark.shield"
        case .shield: return "shield"
        case .shieldAlert: return "exclamationmark.shield"
        case .keyRound: return "key"
        case .link2: return "link"
        case .logOut: return "rectangle.portrait.and.arrow.right"
        case .settings: return "gearshape"
        case .users: return "person.2"
        case .layoutDashboard: return "square.grid.2x2"
        case .menu: return "line.3.horizontal"
        case .panelLeft: return "sidebar.left"
        case .inbox: return "tray"
        case .circleAlert: return "exclamationmark.circle"
        case .triangleAlert: return "exclamationmark.triangle"
        case .circleCheckBig: return "checkmark.circle"
        case .info: return "info.circle"
        case .rotateCw: return "arrow.clockwise"
        case .refreshCw: return "arrow.clockwise"
        case .save: return "square.and.arrow.down"
        case .trash: return "trash"
        case .pencil: return "pencil"
        case .squarePen: return "square.and.pencil"
        case .mic: return "mic"
        case .audioLines: return "waveform"
        case .volume2: return "speaker.wave.2"
        case .volumeX: return "speaker.slash"
        case .zap: return "bolt"
        case .listChecks: return "checklist"
        case .listEnd: return "text.line.last.and.arrowtriangle.forward"
        case .messageCircle: return "bubble.left"
        case .squareTerminal: return "terminal"
        case .wrench: return "wrench.and.screwdriver"
        case .globe: return "globe"
        case .sparkles: return "sparkles"
        case .calendar: return "calendar"
        case .tag: return "tag"
        case .slidersHorizontal: return "slider.horizontal.3"
        case .eraser: return "eraser"
        case .gitFork: return "arrow.triangle.branch"
        case .send: return "paperplane"
        case .square: return "stop.fill"
        case .thumbsUp: return "hand.thumbsup"
        case .thumbsDown: return "hand.thumbsdown"
        case .rotateCcw: return "arrow.counterclockwise"
        case .star: return "star"
        case .checkCheck: return "checkmark.circle.fill"
        case .circle: return "circle"
        case .laptop: return "laptopcomputer"
        }
    }
}

/// Geometric equalizer bars matching Lucide audio-lines / Web voice start button.
public struct SelfUIChatVoiceStartIcon: View {
    public var size: CGFloat = 14
    public var color: Color = .primary

    public init(size: CGFloat = 14, color: Color = .primary) {
        self.size = size
        self.color = color
    }

    public var body: some View {
        Canvas { context, canvasSize in
            let s = min(canvasSize.width, canvasSize.height) / 24
            let bars: [(CGFloat, CGFloat, CGFloat)] = [(3, 10, 14), (7.5, 6, 18), (12, 3, 21), (16.5, 8, 16), (21, 10, 14)]
            for (x, y1, y2) in bars {
                var path = Path()
                path.move(to: CGPoint(x: x * s, y: y1 * s))
                path.addLine(to: CGPoint(x: x * s, y: y2 * s))
                context.stroke(path, with: .color(color), style: StrokeStyle(lineWidth: 2.1 * s, lineCap: .round))
            }
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

/// Neutral SelfUI brand mark matching Web apps/lab/src/components/BrandMark.tsx.
public struct SelfUIBrandMark: View {
    public var size: CGFloat = 48

    public init(size: CGFloat = 48) {
        self.size = size
    }

    public var body: some View {
        Canvas { context, canvasSize in
            let s = min(canvasSize.width, canvasSize.height) / 48
            let bg = Path(roundedRect: CGRect(x: 0, y: 0, width: 48 * s, height: 48 * s), cornerRadius: 13 * s)
            context.fill(bg, with: .color(Color(red: 0.118, green: 0.149, blue: 0.200)))
            var path = Path()
            path.move(to: CGPoint(x: 33.5 * s, y: 15 * s))
            path.addLine(to: CGPoint(x: 20.5 * s, y: 15 * s))
            path.addCurve(to: CGPoint(x: 15 * s, y: 20.5 * s), control1: CGPoint(x: 17.46 * s, y: 15 * s), control2: CGPoint(x: 15 * s, y: 17.46 * s))
            path.addCurve(to: CGPoint(x: 20.5 * s, y: 26 * s), control1: CGPoint(x: 15 * s, y: 23.54 * s), control2: CGPoint(x: 17.46 * s, y: 26 * s))
            path.addLine(to: CGPoint(x: 27.5 * s, y: 26 * s))
            path.addCurve(to: CGPoint(x: 33 * s, y: 31.5 * s), control1: CGPoint(x: 30.54 * s, y: 26 * s), control2: CGPoint(x: 33 * s, y: 28.46 * s))
            path.addCurve(to: CGPoint(x: 27.5 * s, y: 37 * s), control1: CGPoint(x: 33 * s, y: 34.54 * s), control2: CGPoint(x: 30.54 * s, y: 37 * s))
            path.addLine(to: CGPoint(x: 14.5 * s, y: 37 * s))
            context.stroke(path, with: .color(Color(red: 0.973, green: 0.976, blue: 1.0)), style: StrokeStyle(lineWidth: 5 * s, lineCap: .round, lineJoin: .round))
            let dotColor = Color(red: 0.718, green: 0.761, blue: 0.800)
            context.fill(Path(roundedRect: CGRect(x: 31 * s, y: 12.5 * s, width: 5 * s, height: 5 * s), cornerRadius: 1.5 * s), with: .color(dotColor))
            context.fill(Path(roundedRect: CGRect(x: 12 * s, y: 34.5 * s, width: 5 * s, height: 5 * s), cornerRadius: 1.5 * s), with: .color(dotColor))
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

/// Neutral sample cover / attachment SVG artwork matching Web lab fixtures.
public struct SelfUISampleCover: View {
    public var kind: String

    public init(kind: String) {
        self.kind = kind
    }

    private static func rgb(_ r: Double, _ g: Double, _ b: Double) -> Color {
        Color(red: r / 255, green: g / 255, blue: b / 255)
    }

    private static func fillRect(
        in context: GraphicsContext,
        _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ rad: CGFloat,
        _ sx: CGFloat, _ sy: CGFloat, _ s: CGFloat, _ c: Color
    ) {
        context.fill(Path(roundedRect: CGRect(x: x * sx, y: y * sy, width: w * sx, height: h * sy), cornerRadius: rad * s), with: .color(c))
    }

    private static func strokeRect(
        in context: GraphicsContext,
        _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat, _ rad: CGFloat,
        _ sx: CGFloat, _ sy: CGFloat, _ s: CGFloat, _ c: Color
    ) {
        context.stroke(Path(roundedRect: CGRect(x: x * sx, y: y * sy, width: w * sx, height: h * sy), cornerRadius: rad * s), with: .color(c), lineWidth: 1 * s)
    }

    private static func line(
        in context: GraphicsContext,
        _ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat,
        _ sx: CGFloat, _ sy: CGFloat, _ s: CGFloat, _ c: Color
    ) {
        var p = Path(); p.move(to: CGPoint(x: x1 * sx, y: y1 * sy)); p.addLine(to: CGPoint(x: x2 * sx, y: y2 * sy))
        context.stroke(p, with: .color(c), lineWidth: 2 * s)
    }

    public var body: some View {
        Canvas { context, size in
            if kind == "layout" || kind == "changes" {
                let sx = size.width / 80, sy = size.height / 80, s = min(sx, sy)
                Self.fillRect(in: context, 0, 0, 80, 80, 5, sx, sy, s, .white)
                if kind == "layout" {
                    Self.fillRect(in: context, 5, 6, 70, 8, 2, sx, sy, s, Self.rgb(237, 240, 245))
                    Self.line(in: context, 9, 10, 27, 10, sx, sy, s, Self.rgb(166, 175, 192))
                    Self.line(in: context, 55, 10, 70, 10, sx, sy, s, Self.rgb(166, 175, 192))
                    Self.fillRect(in: context, 5, 19, 16, 55, 2, sx, sy, s, Self.rgb(244, 245, 248))
                    Self.line(in: context, 9, 25, 17, 25, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.line(in: context, 9, 32, 16, 32, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.line(in: context, 9, 39, 17, 39, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.fillRect(in: context, 27, 21, 45, 9, 3, sx, sy, s, Self.rgb(230, 235, 249))
                    Self.line(in: context, 28, 38, 69, 38, sx, sy, s, Self.rgb(174, 182, 198))
                    Self.line(in: context, 28, 44, 63, 44, sx, sy, s, Self.rgb(174, 182, 198))
                    Self.line(in: context, 28, 50, 66, 50, sx, sy, s, Self.rgb(174, 182, 198))
                    Self.fillRect(in: context, 26, 58, 48, 16, 5, sx, sy, s, Self.rgb(245, 246, 248))
                    Self.strokeRect(in: context, 26, 58, 48, 16, 5, sx, sy, s, Self.rgb(217, 221, 229))
                    Self.line(in: context, 31, 63, 53, 63, sx, sy, s, Self.rgb(185, 193, 208))
                    Self.line(in: context, 31, 68, 48, 68, sx, sy, s, Self.rgb(185, 193, 208))
                } else {
                    Self.fillRect(in: context, 5, 6, 70, 9, 2, sx, sy, s, Self.rgb(237, 240, 245))
                    Self.line(in: context, 9, 10, 28, 10, sx, sy, s, Self.rgb(166, 175, 192))
                    Self.line(in: context, 55, 10, 70, 10, sx, sy, s, Self.rgb(166, 175, 192))
                    Self.fillRect(in: context, 6, 21, 68, 25, 3, sx, sy, s, Self.rgb(247, 248, 251))
                    Self.line(in: context, 11, 27, 51, 27, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.line(in: context, 11, 33, 58, 33, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.line(in: context, 11, 39, 44, 39, sx, sy, s, Self.rgb(183, 189, 202))
                    Self.line(in: context, 11, 54, 36, 54, sx, sy, s, Self.rgb(140, 169, 155))
                    Self.line(in: context, 11, 61, 44, 61, sx, sy, s, Self.rgb(140, 169, 155))
                    Self.line(in: context, 11, 68, 32, 68, sx, sy, s, Self.rgb(140, 169, 155))
                    Self.fillRect(in: context, 52, 53, 21, 18, 4, sx, sy, s, Self.rgb(238, 241, 247))
                    Self.strokeRect(in: context, 52, 53, 21, 18, 4, sx, sy, s, Self.rgb(217, 221, 229))
                    Self.line(in: context, 57, 59, 68, 59, sx, sy, s, Self.rgb(166, 175, 192))
                    Self.line(in: context, 57, 65, 66, 65, sx, sy, s, Self.rgb(166, 175, 192))
                }
            } else {
                context.fill(Path(CGRect(origin: .zero, size: size)), with: .color(Self.rgb(217, 231, 241)))
                let d = min(size.width, size.height) * 0.6
                let circleRect = CGRect(x: (size.width - d) / 2, y: (size.height - d) / 2, width: d, height: d)
                context.fill(Path(ellipseIn: circleRect), with: .color(Self.rgb(56, 89, 112)))
            }
        }
    }
}
