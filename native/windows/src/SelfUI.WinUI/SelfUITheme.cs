using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;
using Windows.UI;

namespace SelfUI.WinUI;

public sealed record SelfUIColorTokens(
    Color Canvas,
    Color Surface,
    Color SurfaceSoft,
    Color Ink,
    Color Muted,
    Color Line,
    Color LineStrong,
    Color Accent,
    Color AccentHover,
    Color AccentSoft,
    Color AccentInk,
    Color OnAccent,
    Color Success,
    Color SuccessSoft,
    Color Danger,
    Color DangerSoft,
    Color Warning,
    Color WarningSoft,
    Color? Bubble = null,
    Color? Subtle = null,
    Color? ComposerSurface = null,
    Color? SidebarSurface = null,
    Color? SidebarBorder = null,
    Color? SidebarText = null,
    Color? SidebarLabel = null,
    Color? ActivityBadge = null)
{
    public SolidColorBrush CanvasBrush => SelfUITheme.Brush(Canvas);
    public SolidColorBrush SurfaceBrush => SelfUITheme.Brush(Surface);
    public SolidColorBrush SurfaceSoftBrush => SelfUITheme.Brush(SurfaceSoft);
    public SolidColorBrush InkBrush => SelfUITheme.Brush(Ink);
    public SolidColorBrush MutedBrush => SelfUITheme.Brush(Muted);
    public SolidColorBrush LineBrush => SelfUITheme.Brush(Line);
    public SolidColorBrush LineStrongBrush => SelfUITheme.Brush(LineStrong);
    public SolidColorBrush AccentBrush => SelfUITheme.Brush(Accent);
    public SolidColorBrush AccentHoverBrush => SelfUITheme.Brush(AccentHover);
    public SolidColorBrush AccentSoftBrush => SelfUITheme.Brush(AccentSoft);
    public SolidColorBrush AccentInkBrush => SelfUITheme.Brush(AccentInk);
    public SolidColorBrush OnAccentBrush => SelfUITheme.Brush(OnAccent);
    public SolidColorBrush SuccessBrush => SelfUITheme.Brush(Success);
    public SolidColorBrush SuccessSoftBrush => SelfUITheme.Brush(SuccessSoft);
    public SolidColorBrush DangerBrush => SelfUITheme.Brush(Danger);
    public SolidColorBrush DangerSoftBrush => SelfUITheme.Brush(DangerSoft);
    public SolidColorBrush WarningBrush => SelfUITheme.Brush(Warning);
    public SolidColorBrush WarningSoftBrush => SelfUITheme.Brush(WarningSoft);

    public Color EffectiveBubble => Bubble ?? SurfaceSoft;
    public Color EffectiveSubtle => Subtle ?? SurfaceSoft;
    public Color EffectiveComposerSurface => ComposerSurface ?? Surface;
    public Color EffectiveSidebarSurface => SidebarSurface ?? SurfaceSoft;
    public Color EffectiveSidebarBorder => SidebarBorder ?? Line;
    public Color EffectiveSidebarText => SidebarText ?? Ink;
    public Color EffectiveSidebarLabel => SidebarLabel ?? Muted;
    public Color EffectiveActivityBadge => ActivityBadge ?? Accent;

    public SolidColorBrush BubbleBrush => SelfUITheme.Brush(EffectiveBubble);
    public SolidColorBrush SubtleBrush => SelfUITheme.Brush(EffectiveSubtle);
    public SolidColorBrush ComposerSurfaceBrush => SelfUITheme.Brush(EffectiveComposerSurface);
    public SolidColorBrush SidebarSurfaceBrush => SelfUITheme.Brush(EffectiveSidebarSurface);
    public SolidColorBrush SidebarBorderBrush => SelfUITheme.Brush(EffectiveSidebarBorder);
    public SolidColorBrush SidebarTextBrush => SelfUITheme.Brush(EffectiveSidebarText);
    public SolidColorBrush SidebarLabelBrush => SelfUITheme.Brush(EffectiveSidebarLabel);
    public SolidColorBrush ActivityBadgeBrush => SelfUITheme.Brush(EffectiveActivityBadge);

    public static SelfUIColorTokens Standard { get; } = new(
        Canvas: SelfUITokens.Canvas,
        Surface: SelfUITokens.Surface,
        SurfaceSoft: SelfUITokens.SurfaceSoft,
        Ink: SelfUITokens.Ink,
        Muted: SelfUITokens.Muted,
        Line: SelfUITokens.Line,
        LineStrong: SelfUITokens.LineStrong,
        Accent: SelfUITokens.Accent,
        AccentHover: SelfUITokens.AccentHover,
        AccentSoft: SelfUITokens.AccentSoft,
        AccentInk: SelfUITokens.AccentInk,
        OnAccent: SelfUITokens.OnAccent,
        Success: SelfUITokens.Success,
        SuccessSoft: SelfUITokens.SuccessSoft,
        Danger: SelfUITokens.Danger,
        DangerSoft: SelfUITokens.DangerSoft,
        Warning: SelfUITokens.Warning,
        WarningSoft: SelfUITokens.WarningSoft);

    public static SelfUIColorTokens Dark { get; } = new(
        Canvas: SelfUITokens.DarkCanvas,
        Surface: SelfUITokens.DarkSurface,
        SurfaceSoft: SelfUITokens.DarkSurfaceSoft,
        Ink: SelfUITokens.DarkInk,
        Muted: SelfUITokens.DarkMuted,
        Line: SelfUITokens.DarkLine,
        LineStrong: SelfUITokens.DarkLineStrong,
        Accent: SelfUITokens.DarkAccent,
        AccentHover: SelfUITokens.DarkAccentHover,
        AccentSoft: SelfUITokens.DarkAccentSoft,
        AccentInk: SelfUITokens.DarkAccentInk,
        OnAccent: SelfUITokens.DarkOnAccent,
        Success: SelfUITokens.DarkSuccess,
        SuccessSoft: SelfUITokens.DarkSuccessSoft,
        Danger: SelfUITokens.DarkDanger,
        DangerSoft: SelfUITokens.DarkDangerSoft,
        Warning: SelfUITokens.DarkWarning,
        WarningSoft: SelfUITokens.DarkWarningSoft);

    public static SelfUIColorTokens AgentLight { get; } = new(
        Canvas: SelfUITokens.AgentLightCanvas,
        Surface: SelfUITokens.AgentLightSurface,
        SurfaceSoft: SelfUITokens.AgentLightSurfaceSoft,
        Ink: SelfUITokens.AgentLightInk,
        Muted: SelfUITokens.AgentLightMuted,
        Line: SelfUITokens.AgentLightLine,
        LineStrong: SelfUITokens.AgentLightLineStrong,
        Accent: SelfUITokens.AgentLightAccent,
        AccentHover: SelfUITokens.AgentLightAccentHover,
        AccentSoft: SelfUITokens.AgentLightAccentSoft,
        AccentInk: SelfUITokens.AgentLightAccentInk,
        OnAccent: SelfUITokens.AgentLightOnAccent,
        Success: SelfUITokens.AgentLightSuccess,
        SuccessSoft: SelfUITokens.AgentLightSuccessSoft,
        Danger: SelfUITokens.AgentLightDanger,
        DangerSoft: SelfUITokens.AgentLightDangerSoft,
        Warning: SelfUITokens.AgentLightWarning,
        WarningSoft: SelfUITokens.AgentLightWarningSoft,
        Bubble: SelfUITokens.AgentLightBubble,
        Subtle: SelfUITokens.AgentLightSubtle,
        ComposerSurface: SelfUITokens.AgentLightComposerSurface,
        SidebarSurface: SelfUITokens.AgentLightSidebarSurface,
        SidebarBorder: SelfUITokens.AgentLightSidebarBorder,
        SidebarText: SelfUITokens.AgentLightSidebarText,
        SidebarLabel: SelfUITokens.AgentLightSidebarLabel,
        ActivityBadge: SelfUITokens.AgentLightActivityBadge);

    public static SelfUIColorTokens AgentDark { get; } = new(
        Canvas: SelfUITokens.AgentDarkCanvas,
        Surface: SelfUITokens.AgentDarkSurface,
        SurfaceSoft: SelfUITokens.AgentDarkSurfaceSoft,
        Ink: SelfUITokens.AgentDarkInk,
        Muted: SelfUITokens.AgentDarkMuted,
        Line: SelfUITokens.AgentDarkLine,
        LineStrong: SelfUITokens.AgentDarkLineStrong,
        Accent: SelfUITokens.AgentDarkAccent,
        AccentHover: SelfUITokens.AgentDarkAccentHover,
        AccentSoft: SelfUITokens.AgentDarkAccentSoft,
        AccentInk: SelfUITokens.AgentDarkAccentInk,
        OnAccent: SelfUITokens.AgentDarkOnAccent,
        Success: SelfUITokens.AgentDarkSuccess,
        SuccessSoft: SelfUITokens.AgentDarkSuccessSoft,
        Danger: SelfUITokens.AgentDarkDanger,
        DangerSoft: SelfUITokens.AgentDarkDangerSoft,
        Warning: SelfUITokens.AgentDarkWarning,
        WarningSoft: SelfUITokens.AgentDarkWarningSoft,
        Bubble: SelfUITokens.AgentDarkBubble,
        Subtle: SelfUITokens.AgentDarkSubtle,
        ComposerSurface: SelfUITokens.AgentDarkComposerSurface,
        SidebarSurface: SelfUITokens.AgentDarkSidebarSurface,
        SidebarBorder: SelfUITokens.AgentDarkSidebarBorder,
        SidebarText: SelfUITokens.AgentDarkSidebarText,
        SidebarLabel: SelfUITokens.AgentDarkSidebarLabel,
        ActivityBadge: SelfUITokens.AgentDarkActivityBadge);
}

public sealed class SelfUITheme
{
    public SelfUITheme(SelfUIColorTokens? colors = null, bool? isDark = null, bool isAgent = false)
    {
        Colors = colors ?? SelfUIColorTokens.Standard;
        IsDark = isDark ?? (ReferenceEquals(Colors, SelfUIColorTokens.Dark) || ReferenceEquals(Colors, SelfUIColorTokens.AgentDark));
        IsAgent = isAgent || ReferenceEquals(Colors, SelfUIColorTokens.AgentLight) || ReferenceEquals(Colors, SelfUIColorTokens.AgentDark);
    }

    public SelfUIColorTokens Colors { get; }
    public bool IsDark { get; }
    public bool IsAgent { get; }

    public static SelfUITheme Light { get; } = new(SelfUIColorTokens.Standard, isDark: false);
    public static SelfUITheme Dark { get; } = new(SelfUIColorTokens.Dark, isDark: true);
    public static SelfUITheme AgentLight { get; } = new(SelfUIColorTokens.AgentLight, isDark: false, isAgent: true);
    public static SelfUITheme AgentDark { get; } = new(SelfUIColorTokens.AgentDark, isDark: true, isAgent: true);
    public static SelfUITheme Current { get; set; } = Light;

    public static SelfUITheme ForAgent(bool dark) => dark ? AgentDark : AgentLight;

    public static SelfUITheme CurrentAgent => Current.IsDark ? AgentDark : AgentLight;

    public static IDisposable UseTheme(SelfUITheme theme)
    {
        var previous = Current;
        Current = theme;
        return new ThemeScope(previous);
    }

    public static void StyleMenuFlyout(Microsoft.UI.Xaml.Controls.MenuFlyout menu, SelfUITheme? theme = null)
        => SelfUIControlStyles.StyleMenuFlyout(menu, theme ?? Current);

    public static void ApplyScrollbarResources(FrameworkElement target, SelfUITheme? theme = null)
        => SelfUIControlStyles.ApplyScrollbarResources(target, theme ?? Current);

    internal static SolidColorBrush Brush(Color color) => new(color);

    internal static void SetResourceBrush(ResourceDictionary resources, string key, Color color)
    {
        resources[key] = new SolidColorBrush(color);
    }

    private sealed class ThemeScope(SelfUITheme previous) : IDisposable
    {
        public void Dispose() => Current = previous;
    }
}
