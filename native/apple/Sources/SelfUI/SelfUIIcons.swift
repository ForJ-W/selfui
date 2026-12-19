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
        case .copy: return "square.on.square"
        case .download: return "arrow.down.to.line"
        case .textWrap: return "text.alignleft"
        case .upload: return "arrow.up.circle"
        case .fileText: return "doc.text"
        case .fileCode: return "doc.text"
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

/// Lucide WrapText icon rendered with pure SwiftUI Path (zero Canvas).
public struct SelfUIWrapTextIcon: View {
    public var size: CGFloat
    public var color: Color

    public init(size: CGFloat = 13, color: Color = .primary) {
        self.size = size
        self.color = color
    }

    public var body: some View {
        GeometryReader { proxy in
            let s = min(proxy.size.width, proxy.size.height) / 24
            Path { p in
                p.move(to: CGPoint(x: 3 * s, y: 6 * s))
                p.addLine(to: CGPoint(x: 21 * s, y: 6 * s))
                p.move(to: CGPoint(x: 3 * s, y: 12 * s))
                p.addLine(to: CGPoint(x: 18 * s, y: 12 * s))
                p.addArc(
                    center: CGPoint(x: 18 * s, y: 15 * s),
                    radius: 3 * s,
                    startAngle: .degrees(-90),
                    endAngle: .degrees(90),
                    clockwise: false
                )
                p.addLine(to: CGPoint(x: 14 * s, y: 18 * s))
                p.move(to: CGPoint(x: 16 * s, y: 16 * s))
                p.addLine(to: CGPoint(x: 14 * s, y: 18 * s))
                p.addLine(to: CGPoint(x: 16 * s, y: 20 * s))
                p.move(to: CGPoint(x: 3 * s, y: 18 * s))
                p.addLine(to: CGPoint(x: 10 * s, y: 18 * s))
            }
            .stroke(color, style: StrokeStyle(lineWidth: max(1.2, 2 * s), lineCap: .round, lineJoin: .round))
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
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
        GeometryReader { proxy in
            let s = min(proxy.size.width, proxy.size.height) / 24
            let bars: [(CGFloat, CGFloat, CGFloat)] = [(3, 10, 14), (7.5, 6, 18), (12, 3, 21), (16.5, 8, 16), (21, 10, 14)]
            Path { path in
                for (x, y1, y2) in bars {
                    path.move(to: CGPoint(x: x * s, y: y1 * s))
                    path.addLine(to: CGPoint(x: x * s, y: y2 * s))
                }
            }
            .stroke(color, style: StrokeStyle(lineWidth: 2.1 * s, lineCap: .round))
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
        GeometryReader { proxy in
            let s = min(proxy.size.width, proxy.size.height) / 48
            let dotColor = Color(red: 0.718, green: 0.761, blue: 0.800)
            ZStack(alignment: .topLeading) {
                RoundedRectangle(cornerRadius: 13 * s)
                    .fill(Color(red: 0.118, green: 0.149, blue: 0.200))
                    .frame(width: 48 * s, height: 48 * s)
                Path { path in
                    path.move(to: CGPoint(x: 33.5 * s, y: 15 * s))
                    path.addLine(to: CGPoint(x: 20.5 * s, y: 15 * s))
                    path.addCurve(to: CGPoint(x: 15 * s, y: 20.5 * s), control1: CGPoint(x: 17.46 * s, y: 15 * s), control2: CGPoint(x: 15 * s, y: 17.46 * s))
                    path.addCurve(to: CGPoint(x: 20.5 * s, y: 26 * s), control1: CGPoint(x: 15 * s, y: 23.54 * s), control2: CGPoint(x: 17.46 * s, y: 26 * s))
                    path.addLine(to: CGPoint(x: 27.5 * s, y: 26 * s))
                    path.addCurve(to: CGPoint(x: 33 * s, y: 31.5 * s), control1: CGPoint(x: 30.54 * s, y: 26 * s), control2: CGPoint(x: 33 * s, y: 28.46 * s))
                    path.addCurve(to: CGPoint(x: 27.5 * s, y: 37 * s), control1: CGPoint(x: 33 * s, y: 34.54 * s), control2: CGPoint(x: 30.54 * s, y: 37 * s))
                    path.addLine(to: CGPoint(x: 14.5 * s, y: 37 * s))
                }
                .stroke(Color(red: 0.973, green: 0.976, blue: 1.0), style: StrokeStyle(lineWidth: 5 * s, lineCap: .round, lineJoin: .round))
                RoundedRectangle(cornerRadius: 1.5 * s)
                    .fill(dotColor)
                    .frame(width: 5 * s, height: 5 * s)
                    .offset(x: 31 * s, y: 12.5 * s)
                RoundedRectangle(cornerRadius: 1.5 * s)
                    .fill(dotColor)
                    .frame(width: 5 * s, height: 5 * s)
                    .offset(x: 12 * s, y: 34.5 * s)
            }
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

    private struct RectSpec {
        let x: CGFloat
        let y: CGFloat
        let w: CGFloat
        let h: CGFloat
        let rad: CGFloat
        let color: Color
        let isStroke: Bool
    }

    private struct LineSpec {
        let x1: CGFloat
        let y1: CGFloat
        let x2: CGFloat
        let y2: CGFloat
        let color: Color
    }

    private static func rgb(_ r: Double, _ g: Double, _ b: Double) -> Color {
        Color(red: r / 255, green: g / 255, blue: b / 255)
    }

    private static let layoutRects: [RectSpec] = [
        RectSpec(x: 0, y: 0, w: 80, h: 80, rad: 5, color: .white, isStroke: false),
        RectSpec(x: 5, y: 6, w: 70, h: 8, rad: 2, color: rgb(237, 240, 245), isStroke: false),
        RectSpec(x: 5, y: 19, w: 16, h: 55, rad: 2, color: rgb(244, 245, 248), isStroke: false),
        RectSpec(x: 27, y: 21, w: 45, h: 9, rad: 3, color: rgb(230, 235, 249), isStroke: false),
        RectSpec(x: 26, y: 58, w: 48, h: 16, rad: 5, color: rgb(245, 246, 248), isStroke: false),
        RectSpec(x: 26, y: 58, w: 48, h: 16, rad: 5, color: rgb(217, 221, 229), isStroke: true),
    ]

    private static let layoutLines: [LineSpec] = [
        LineSpec(x1: 9, y1: 10, x2: 27, y2: 10, color: rgb(166, 175, 192)),
        LineSpec(x1: 55, y1: 10, x2: 70, y2: 10, color: rgb(166, 175, 192)),
        LineSpec(x1: 9, y1: 25, x2: 17, y2: 25, color: rgb(183, 189, 202)),
        LineSpec(x1: 9, y1: 32, x2: 16, y2: 32, color: rgb(183, 189, 202)),
        LineSpec(x1: 9, y1: 39, x2: 17, y2: 39, color: rgb(183, 189, 202)),
        LineSpec(x1: 28, y1: 38, x2: 69, y2: 38, color: rgb(174, 182, 198)),
        LineSpec(x1: 28, y1: 44, x2: 63, y2: 44, color: rgb(174, 182, 198)),
        LineSpec(x1: 28, y1: 50, x2: 66, y2: 50, color: rgb(174, 182, 198)),
        LineSpec(x1: 31, y1: 63, x2: 53, y2: 63, color: rgb(185, 193, 208)),
        LineSpec(x1: 31, y1: 68, x2: 48, y2: 68, color: rgb(185, 193, 208)),
    ]

    private static let changesRects: [RectSpec] = [
        RectSpec(x: 0, y: 0, w: 80, h: 80, rad: 5, color: .white, isStroke: false),
        RectSpec(x: 5, y: 6, w: 70, h: 9, rad: 2, color: rgb(237, 240, 245), isStroke: false),
        RectSpec(x: 6, y: 21, w: 68, h: 25, rad: 3, color: rgb(247, 248, 251), isStroke: false),
        RectSpec(x: 52, y: 53, w: 21, h: 18, rad: 4, color: rgb(238, 241, 247), isStroke: false),
        RectSpec(x: 52, y: 53, w: 21, h: 18, rad: 4, color: rgb(217, 221, 229), isStroke: true),
    ]

    private static let changesLines: [LineSpec] = [
        LineSpec(x1: 9, y1: 10, x2: 28, y2: 10, color: rgb(166, 175, 192)),
        LineSpec(x1: 55, y1: 10, x2: 70, y2: 10, color: rgb(166, 175, 192)),
        LineSpec(x1: 11, y1: 27, x2: 51, y2: 27, color: rgb(183, 189, 202)),
        LineSpec(x1: 11, y1: 33, x2: 58, y2: 33, color: rgb(183, 189, 202)),
        LineSpec(x1: 11, y1: 39, x2: 44, y2: 39, color: rgb(183, 189, 202)),
        LineSpec(x1: 11, y1: 54, x2: 36, y2: 54, color: rgb(140, 169, 155)),
        LineSpec(x1: 11, y1: 61, x2: 44, y2: 61, color: rgb(140, 169, 155)),
        LineSpec(x1: 11, y1: 68, x2: 32, y2: 68, color: rgb(140, 169, 155)),
        LineSpec(x1: 57, y1: 59, x2: 68, y2: 59, color: rgb(166, 175, 192)),
        LineSpec(x1: 57, y1: 65, x2: 66, y2: 65, color: rgb(166, 175, 192)),
    ]

    public var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            if kind == "layout" || kind == "changes" {
                let sx = size.width / 80
                let sy = size.height / 80
                let s = min(sx, sy)
                let rects = kind == "layout" ? Self.layoutRects : Self.changesRects
                let lines = kind == "layout" ? Self.layoutLines : Self.changesLines
                ZStack(alignment: .topLeading) {
                    ForEach(0..<rects.count, id: \.self) { idx in
                        let r = rects[idx]
                        if r.isStroke {
                            RoundedRectangle(cornerRadius: r.rad * s)
                                .stroke(r.color, lineWidth: 1 * s)
                                .frame(width: r.w * sx, height: r.h * sy)
                                .offset(x: r.x * sx, y: r.y * sy)
                        } else {
                            RoundedRectangle(cornerRadius: r.rad * s)
                                .fill(r.color)
                                .frame(width: r.w * sx, height: r.h * sy)
                                .offset(x: r.x * sx, y: r.y * sy)
                        }
                    }
                    ForEach(0..<lines.count, id: \.self) { idx in
                        let l = lines[idx]
                        Path { p in
                            p.move(to: CGPoint(x: l.x1 * sx, y: l.y1 * sy))
                            p.addLine(to: CGPoint(x: l.x2 * sx, y: l.y2 * sy))
                        }
                        .stroke(l.color, lineWidth: 2 * s)
                    }
                }
            } else {
                let d = min(size.width, size.height) * 0.6
                ZStack {
                    Rectangle().fill(Self.rgb(217, 231, 241))
                    Circle()
                        .fill(Self.rgb(56, 89, 112))
                        .frame(width: d, height: d)
                }
            }
        }
    }
}
