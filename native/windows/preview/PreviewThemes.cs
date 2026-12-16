using Windows.UI;

namespace SelfUI.WinUI.Preview;

internal static class PreviewThemes
{
    private static Color Hex(byte r, byte g, byte b) => Color.FromArgb(0xFF, r, g, b);

    internal static SelfUIColorTokens DarkColors { get; } = new(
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

    internal static SelfUITheme Dark { get; } = new(DarkColors);

    internal static void Apply(bool dark)
    {
        SelfUITheme.Current = dark ? Dark : SelfUITheme.Light;
    }
}
