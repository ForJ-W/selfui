import SwiftUI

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
    public var bubble: Color
    public var subtle: Color
    public var composerSurface: Color
    public var sidebarSurface: Color
    public var sidebarBorder: Color
    public var sidebarText: Color
    public var sidebarLabel: Color
    public var activityBadge: Color

    public init(
        canvas: Color,
        surface: Color,
        surfaceSoft: Color,
        ink: Color,
        muted: Color,
        line: Color,
        lineStrong: Color,
        accent: Color,
        accentHover: Color,
        accentSoft: Color,
        accentInk: Color,
        onAccent: Color,
        success: Color,
        successSoft: Color,
        danger: Color,
        dangerSoft: Color,
        warning: Color,
        warningSoft: Color,
        bubble: Color? = nil,
        subtle: Color? = nil,
        composerSurface: Color? = nil,
        sidebarSurface: Color? = nil,
        sidebarBorder: Color? = nil,
        sidebarText: Color? = nil,
        sidebarLabel: Color? = nil,
        activityBadge: Color? = nil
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
        self.bubble = bubble ?? surfaceSoft
        self.subtle = subtle ?? surfaceSoft
        self.composerSurface = composerSurface ?? surface
        self.sidebarSurface = sidebarSurface ?? surfaceSoft
        self.sidebarBorder = sidebarBorder ?? line
        self.sidebarText = sidebarText ?? ink
        self.sidebarLabel = sidebarLabel ?? muted
        self.activityBadge = activityBadge ?? accent
    }

    public static let standard = SelfUIColorTokens(
        canvas: SelfUITokens.Colors.canvas,
        surface: SelfUITokens.Colors.surface,
        surfaceSoft: SelfUITokens.Colors.surfaceSoft,
        ink: SelfUITokens.Colors.ink,
        muted: SelfUITokens.Colors.muted,
        line: SelfUITokens.Colors.line,
        lineStrong: SelfUITokens.Colors.lineStrong,
        accent: SelfUITokens.Colors.accent,
        accentHover: SelfUITokens.Colors.accentHover,
        accentSoft: SelfUITokens.Colors.accentSoft,
        accentInk: SelfUITokens.Colors.accentInk,
        onAccent: SelfUITokens.Colors.onAccent,
        success: SelfUITokens.Colors.success,
        successSoft: SelfUITokens.Colors.successSoft,
        danger: SelfUITokens.Colors.danger,
        dangerSoft: SelfUITokens.Colors.dangerSoft,
        warning: SelfUITokens.Colors.warning,
        warningSoft: SelfUITokens.Colors.warningSoft
    )

    public static let dark = SelfUIColorTokens(
        canvas: SelfUITokens.DarkColors.canvas,
        surface: SelfUITokens.DarkColors.surface,
        surfaceSoft: SelfUITokens.DarkColors.surfaceSoft,
        ink: SelfUITokens.DarkColors.ink,
        muted: SelfUITokens.DarkColors.muted,
        line: SelfUITokens.DarkColors.line,
        lineStrong: SelfUITokens.DarkColors.lineStrong,
        accent: SelfUITokens.DarkColors.accent,
        accentHover: SelfUITokens.DarkColors.accentHover,
        accentSoft: SelfUITokens.DarkColors.accentSoft,
        accentInk: SelfUITokens.DarkColors.accentInk,
        onAccent: SelfUITokens.DarkColors.onAccent,
        success: SelfUITokens.DarkColors.success,
        successSoft: SelfUITokens.DarkColors.successSoft,
        danger: SelfUITokens.DarkColors.danger,
        dangerSoft: SelfUITokens.DarkColors.dangerSoft,
        warning: SelfUITokens.DarkColors.warning,
        warningSoft: SelfUITokens.DarkColors.warningSoft
    )

    public static let agentLight = SelfUIColorTokens(
        canvas: SelfUITokens.AgentLightColors.canvas,
        surface: SelfUITokens.AgentLightColors.surface,
        surfaceSoft: SelfUITokens.AgentLightColors.surfaceSoft,
        ink: SelfUITokens.AgentLightColors.ink,
        muted: SelfUITokens.AgentLightColors.muted,
        line: SelfUITokens.AgentLightColors.line,
        lineStrong: SelfUITokens.AgentLightColors.lineStrong,
        accent: SelfUITokens.AgentLightColors.accent,
        accentHover: SelfUITokens.AgentLightColors.accentHover,
        accentSoft: SelfUITokens.AgentLightColors.accentSoft,
        accentInk: SelfUITokens.AgentLightColors.accentInk,
        onAccent: SelfUITokens.AgentLightColors.onAccent,
        success: SelfUITokens.AgentLightColors.success,
        successSoft: SelfUITokens.AgentLightColors.successSoft,
        danger: SelfUITokens.AgentLightColors.danger,
        dangerSoft: SelfUITokens.AgentLightColors.dangerSoft,
        warning: SelfUITokens.AgentLightColors.warning,
        warningSoft: SelfUITokens.AgentLightColors.warningSoft,
        bubble: SelfUITokens.AgentLightColors.bubble,
        subtle: SelfUITokens.AgentLightColors.subtle,
        composerSurface: SelfUITokens.AgentLightColors.composerSurface,
        sidebarSurface: SelfUITokens.AgentLightColors.sidebarSurface,
        sidebarBorder: SelfUITokens.AgentLightColors.sidebarBorder,
        sidebarText: SelfUITokens.AgentLightColors.sidebarText,
        sidebarLabel: SelfUITokens.AgentLightColors.sidebarLabel,
        activityBadge: SelfUITokens.AgentLightColors.activityBadge
    )

    public static let agentDark = SelfUIColorTokens(
        canvas: SelfUITokens.AgentDarkColors.canvas,
        surface: SelfUITokens.AgentDarkColors.surface,
        surfaceSoft: SelfUITokens.AgentDarkColors.surfaceSoft,
        ink: SelfUITokens.AgentDarkColors.ink,
        muted: SelfUITokens.AgentDarkColors.muted,
        line: SelfUITokens.AgentDarkColors.line,
        lineStrong: SelfUITokens.AgentDarkColors.lineStrong,
        accent: SelfUITokens.AgentDarkColors.accent,
        accentHover: SelfUITokens.AgentDarkColors.accentHover,
        accentSoft: SelfUITokens.AgentDarkColors.accentSoft,
        accentInk: SelfUITokens.AgentDarkColors.accentInk,
        onAccent: SelfUITokens.AgentDarkColors.onAccent,
        success: SelfUITokens.AgentDarkColors.success,
        successSoft: SelfUITokens.AgentDarkColors.successSoft,
        danger: SelfUITokens.AgentDarkColors.danger,
        dangerSoft: SelfUITokens.AgentDarkColors.dangerSoft,
        warning: SelfUITokens.AgentDarkColors.warning,
        warningSoft: SelfUITokens.AgentDarkColors.warningSoft,
        bubble: SelfUITokens.AgentDarkColors.bubble,
        subtle: SelfUITokens.AgentDarkColors.subtle,
        composerSurface: SelfUITokens.AgentDarkColors.composerSurface,
        sidebarSurface: SelfUITokens.AgentDarkColors.sidebarSurface,
        sidebarBorder: SelfUITokens.AgentDarkColors.sidebarBorder,
        sidebarText: SelfUITokens.AgentDarkColors.sidebarText,
        sidebarLabel: SelfUITokens.AgentDarkColors.sidebarLabel,
        activityBadge: SelfUITokens.AgentDarkColors.activityBadge
    )
}

public enum SelfUIElevation: Sendable {
    case card
    case panel
    case dialog
}

public struct SelfUITheme: @unchecked Sendable {
    public var colors: SelfUIColorTokens
    public var isDark: Bool
    public var isAgent: Bool

    public init(colors: SelfUIColorTokens = .standard, isDark: Bool? = nil, isAgent: Bool = false) {
        self.colors = colors
        self.isDark = isDark ?? (colors.canvas == SelfUIColorTokens.dark.canvas || colors.canvas == SelfUIColorTokens.agentDark.canvas)
        self.isAgent = isAgent || colors.bubble != colors.surfaceSoft || colors.canvas == SelfUIColorTokens.agentLight.canvas || colors.canvas == SelfUIColorTokens.agentDark.canvas
    }

    public static let standard = SelfUITheme(colors: .standard, isDark: false)
    public static let dark = SelfUITheme(colors: .dark, isDark: true)
    public static let agentLight = SelfUITheme(colors: .agentLight, isDark: false, isAgent: true)
    public static let agentDark = SelfUITheme(colors: .agentDark, isDark: true, isAgent: true)

    public static func forAgent(isDark: Bool) -> SelfUITheme {
        isDark ? .agentDark : .agentLight
    }
}

private struct SelfUIThemeKey: EnvironmentKey {
    static let defaultValue: SelfUITheme = .standard
}

public extension EnvironmentValues {
    var selfUITheme: SelfUITheme {
        get { self[SelfUIThemeKey.self] }
        set { self[SelfUIThemeKey.self] = newValue }
    }
}

public struct SelfUIThemeProvider<Content: View>: View {
    private let theme: SelfUITheme
    private let content: Content

    public init(theme: SelfUITheme = .standard, @ViewBuilder content: () -> Content) {
        self.theme = theme
        self.content = content()
    }

    public var body: some View {
        content
            .environment(\.selfUITheme, theme)
            .environment(\.colorScheme, theme.isDark ? .dark : .light)
            .foregroundStyle(theme.colors.ink)
            .font(.system(size: SelfUITokens.Typography.ui))
            .tint(theme.colors.accent)
    }
}

public extension View {
    func selfUIShadow(_ level: SelfUIElevation, theme: SelfUITheme) -> some View {
        let opacity = theme.isDark ? 0.36 : 0.08
        switch level {
        case .card:
            return shadow(color: .black.opacity(theme.isDark ? 0.24 : 0.05), radius: 6, x: 0, y: 2)
        case .panel:
            return shadow(color: .black.opacity(opacity), radius: 14, x: 0, y: 6)
        case .dialog:
            return shadow(color: .black.opacity(theme.isDark ? 0.45 : 0.14), radius: 28, x: 0, y: 12)
        }
    }
}
