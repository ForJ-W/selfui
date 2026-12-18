import SwiftUI

/// Semantic colors that products may override without replacing SelfUI controls.
public struct SelfUIColorTokens: @unchecked Sendable {
    public var canvas: Color
    public var surface: Color
    public var surfaceSoft: Color
    public var ink: Color
    public var muted: Color
    public var line: Color
    public var lineStrong: Color
    public var accent: Color
    public var accentHover: Color
    public var accentSoft: Color
    public var accentInk: Color
    public var onAccent: Color
    public var success: Color
    public var successSoft: Color
    public var danger: Color
    public var dangerSoft: Color
    public var warning: Color
    public var warningSoft: Color

    public init(
        canvas: Color = SelfUITokens.Colors.canvas,
        surface: Color = SelfUITokens.Colors.surface,
        surfaceSoft: Color = SelfUITokens.Colors.surfaceSoft,
        ink: Color = SelfUITokens.Colors.ink,
        muted: Color = SelfUITokens.Colors.muted,
        line: Color = SelfUITokens.Colors.line,
        lineStrong: Color = SelfUITokens.Colors.lineStrong,
        accent: Color = SelfUITokens.Colors.accent,
        accentHover: Color = SelfUITokens.Colors.accentHover,
        accentSoft: Color = SelfUITokens.Colors.accentSoft,
        accentInk: Color = SelfUITokens.Colors.accentInk,
        onAccent: Color = SelfUITokens.Colors.onAccent,
        success: Color = SelfUITokens.Colors.success,
        successSoft: Color = SelfUITokens.Colors.successSoft,
        danger: Color = SelfUITokens.Colors.danger,
        dangerSoft: Color = SelfUITokens.Colors.dangerSoft,
        warning: Color = SelfUITokens.Colors.warning,
        warningSoft: Color = SelfUITokens.Colors.warningSoft
    ) {
        self.canvas = canvas
        self.surface = surface
        self.surfaceSoft = surfaceSoft
        self.ink = ink
        self.muted = muted
        self.line = line
        self.lineStrong = lineStrong
        self.accent = accent
        self.accentHover = accentHover
        self.accentSoft = accentSoft
        self.accentInk = accentInk
        self.onAccent = onAccent
        self.success = success
        self.successSoft = successSoft
        self.danger = danger
        self.dangerSoft = dangerSoft
        self.warning = warning
        self.warningSoft = warningSoft
    }

    public static let standard = SelfUIColorTokens()

    public static let dark = SelfUIColorTokens(
        canvas: Color(.sRGB, red: 0x11 / 255.0, green: 0x16 / 255.0, blue: 0x1E / 255.0, opacity: 1.0),
        surface: Color(.sRGB, red: 0x1B / 255.0, green: 0x22 / 255.0, blue: 0x2D / 255.0, opacity: 1.0),
        surfaceSoft: Color(.sRGB, red: 0x23 / 255.0, green: 0x2D / 255.0, blue: 0x3B / 255.0, opacity: 1.0),
        ink: Color(.sRGB, red: 0xED / 255.0, green: 0xF1 / 255.0, blue: 0xF7 / 255.0, opacity: 1.0),
        muted: Color(.sRGB, red: 0xAD / 255.0, green: 0xB8 / 255.0, blue: 0xC8 / 255.0, opacity: 1.0),
        line: Color(.sRGB, red: 0x34 / 255.0, green: 0x41 / 255.0, blue: 0x53 / 255.0, opacity: 1.0),
        lineStrong: Color(.sRGB, red: 0x58 / 255.0, green: 0x69 / 255.0, blue: 0x7F / 255.0, opacity: 1.0),
        accent: Color(.sRGB, red: 0xC9 / 255.0, green: 0xD8 / 255.0, blue: 0xEB / 255.0, opacity: 1.0),
        accentHover: Color(.sRGB, red: 0xE8 / 255.0, green: 0xF0 / 255.0, blue: 0xFB / 255.0, opacity: 1.0),
        accentSoft: Color(.sRGB, red: 0x2A / 255.0, green: 0x3A / 255.0, blue: 0x50 / 255.0, opacity: 1.0),
        accentInk: Color(.sRGB, red: 0xD7 / 255.0, green: 0xE6 / 255.0, blue: 0xFA / 255.0, opacity: 1.0),
        onAccent: Color(.sRGB, red: 0x15 / 255.0, green: 0x21 / 255.0, blue: 0x35 / 255.0, opacity: 1.0),
        success: Color(.sRGB, red: 0x79 / 255.0, green: 0xD4 / 255.0, blue: 0xAC / 255.0, opacity: 1.0),
        successSoft: Color(.sRGB, red: 0x18 / 255.0, green: 0x3D / 255.0, blue: 0x30 / 255.0, opacity: 1.0),
        danger: Color(.sRGB, red: 0xFF / 255.0, green: 0x9D / 255.0, blue: 0xA8 / 255.0, opacity: 1.0),
        dangerSoft: Color(.sRGB, red: 0x48 / 255.0, green: 0x26 / 255.0, blue: 0x2D / 255.0, opacity: 1.0),
        warning: Color(.sRGB, red: 0xEC / 255.0, green: 0xC4 / 255.0, blue: 0x7E / 255.0, opacity: 1.0),
        warningSoft: Color(.sRGB, red: 0x42 / 255.0, green: 0x35 / 255.0, blue: 0x1F / 255.0, opacity: 1.0)
    )
}

/// Design values shared by every Apple SelfUI control.
public struct SelfUITheme: @unchecked Sendable {
    public var colors: SelfUIColorTokens

    public init(colors: SelfUIColorTokens = .standard) {
        self.colors = colors
    }

    public static let standard = SelfUITheme()
    public static let dark = SelfUITheme(colors: .dark)
}

private struct SelfUIThemeKey: EnvironmentKey {
    static let defaultValue = SelfUITheme.standard
}

public extension EnvironmentValues {
    var selfUITheme: SelfUITheme {
        get { self[SelfUIThemeKey.self] }
        set { self[SelfUIThemeKey.self] = newValue }
    }
}

/// Applies a host-brand theme to a SwiftUI subtree.
public struct SelfUIThemeProvider<Content: View>: View {
    private let theme: SelfUITheme
    private let content: Content

    public init(theme: SelfUITheme = .standard, @ViewBuilder content: () -> Content) {
        self.theme = theme
        self.content = content()
    }

    public var body: some View {
        content.environment(\.selfUITheme, theme)
    }
}
