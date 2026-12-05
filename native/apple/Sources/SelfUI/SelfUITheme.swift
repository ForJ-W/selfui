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
}

/// Design values shared by every Apple SelfUI control.
public struct SelfUITheme: @unchecked Sendable {
    public var colors: SelfUIColorTokens

    public init(colors: SelfUIColorTokens = .standard) {
        self.colors = colors
    }

    public static let standard = SelfUITheme()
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
