using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using Windows.UI;
using SelfUI.WinUI.Generated;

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
    Color WarningSoft)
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
    public static SelfUIColorTokens Standard { get; } = new(
        SelfUITokens.Canvas,
        SelfUITokens.Surface,
        SelfUITokens.SurfaceSoft,
        SelfUITokens.Ink,
        SelfUITokens.Muted,
        SelfUITokens.Line,
        SelfUITokens.LineStrong,
        SelfUITokens.Accent,
        SelfUITokens.AccentHover,
        SelfUITokens.AccentSoft,
        SelfUITokens.AccentInk,
        SelfUITokens.OnAccent,
        SelfUITokens.Success,
        SelfUITokens.SuccessSoft,
        SelfUITokens.Danger,
        SelfUITokens.DangerSoft,
        SelfUITokens.Warning,
        SelfUITokens.WarningSoft);

    private static Color Hex(byte r, byte g, byte b) => Color.FromArgb(0xFF, r, g, b);

    public static SelfUIColorTokens Dark { get; } = new(
        Canvas: Hex(0x11, 0x16, 0x1E),
        Surface: Hex(0x1B, 0x22, 0x2D),
        SurfaceSoft: Hex(0x23, 0x2D, 0x3B),
        Ink: Hex(0xED, 0xF1, 0xF7),
        Muted: Hex(0xAD, 0xB8, 0xC8),
        Line: Hex(0x34, 0x41, 0x53),
        LineStrong: Hex(0x58, 0x69, 0x7F),
        Accent: Hex(0xC9, 0xD8, 0xEB),
        AccentHover: Hex(0xE8, 0xF0, 0xFB),
        AccentSoft: Hex(0x2A, 0x3A, 0x50),
        AccentInk: Hex(0xD7, 0xE6, 0xFA),
        OnAccent: Hex(0x15, 0x21, 0x35),
        Success: Hex(0x79, 0xD4, 0xAC),
        SuccessSoft: Hex(0x18, 0x3D, 0x30),
        Danger: Hex(0xFF, 0x9D, 0xA8),
        DangerSoft: Hex(0x48, 0x26, 0x2D),
        Warning: Hex(0xEC, 0xC4, 0x7E),
        WarningSoft: Hex(0x42, 0x35, 0x1F));
}

/// <summary>
/// Application-scoped SelfUI theme. A host may replace Current before creating
/// the first window to map product brand colors without replacing controls.
/// </summary>
public sealed class SelfUITheme
{
    public SelfUITheme(SelfUIColorTokens? colors = null)
    {
        Colors = colors ?? SelfUIColorTokens.Standard;
    }

    public SelfUIColorTokens Colors { get; }

    public static SelfUITheme Light { get; } = new();

    public static SelfUITheme Dark { get; } = new(SelfUIColorTokens.Dark);

    public static SelfUITheme Current { get; set; } = Light;

    internal static SolidColorBrush Brush(Color color) => new(color);

    internal static void SetResourceBrush(ResourceDictionary resources, string key, Color color)
    {
        resources[key] = Brush(color);
    }
}
