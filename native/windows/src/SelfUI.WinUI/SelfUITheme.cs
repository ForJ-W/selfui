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

    public static SelfUITheme Current { get; set; } = Light;

    internal static SolidColorBrush Brush(Color color) => new(color);

    internal static void SetResourceBrush(ResourceDictionary resources, string key, Color color)
    {
        resources[key] = Brush(color);
    }
}
