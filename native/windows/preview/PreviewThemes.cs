namespace SelfUI.WinUI.Preview;

internal static class PreviewThemes
{
    internal static SelfUIColorTokens DarkColors => SelfUIColorTokens.Dark;

    internal static SelfUITheme Dark => SelfUITheme.Dark;

    internal static void Apply(bool dark)
    {
        SelfUITheme.Current = dark ? SelfUITheme.Dark : SelfUITheme.Light;
    }
}
