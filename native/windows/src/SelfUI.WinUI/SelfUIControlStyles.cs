using Microsoft.UI;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Input;
using Microsoft.UI.Xaml.Markup;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using SelfUI.WinUI.Generated;
using System.Runtime.CompilerServices;
using Windows.UI;

namespace SelfUI.WinUI;

/// <summary>Shared WinUI resource and visual styling helpers aligned with SelfUI Web tokens.</summary>
internal static class SelfUIControlStyles
{
    private sealed class ButtonVisualState(SelfUITheme theme, SelfUIButtonVariant variant)
    {
        public SelfUITheme Theme { get; set; } = theme;
        public SelfUIButtonVariant Variant { get; set; } = variant;
        public bool IsPointerOver { get; set; }
        public bool IsPressed { get; set; }
        public SolidColorBrush BgBrush { get; } = new();
        public SolidColorBrush BorderBrush { get; } = new();
        public SolidColorBrush FgBrush { get; } = new();
    }

    private readonly record struct ButtonPalette(
        Color Bg,
        Color BgHover,
        Color BgPressed,
        Color BgDisabled,
        Color Border,
        Color BorderHover,
        Color BorderPressed,
        Color BorderDisabled,
        Color Fg,
        Color FgHover,
        Color FgPressed,
        Color FgDisabled,
        double DisabledOpacity);

    private static readonly ConditionalWeakTable<Button, ButtonVisualState> ButtonStates = new();
    private static ControlTemplate? _staticButtonTemplate;

    private static ButtonPalette ResolveButtonPalette(SelfUITheme theme, SelfUIButtonVariant variant)
    {
        var colors = theme.Colors;
        var dark = theme.IsDark;
        return variant switch
        {
            SelfUIButtonVariant.Primary => new ButtonPalette(
                Bg: colors.Accent,
                BgHover: dark ? Color.FromArgb(0xFF, 0xD9, 0xDD, 0xE3) : Color.FromArgb(0xFF, 0x36, 0x3E, 0x48),
                BgPressed: dark ? Color.FromArgb(0xFF, 0xC4, 0xC9, 0xD1) : Color.FromArgb(0xFF, 0x11, 0x14, 0x18),
                BgDisabled: colors.Accent,
                Border: colors.Accent,
                BorderHover: dark ? Color.FromArgb(0xFF, 0xD9, 0xDD, 0xE3) : Color.FromArgb(0xFF, 0x36, 0x3E, 0x48),
                BorderPressed: dark ? Color.FromArgb(0xFF, 0xC4, 0xC9, 0xD1) : Color.FromArgb(0xFF, 0x11, 0x14, 0x18),
                BorderDisabled: colors.Accent,
                Fg: colors.OnAccent,
                FgHover: colors.OnAccent,
                FgPressed: colors.OnAccent,
                FgDisabled: colors.OnAccent,
                DisabledOpacity: 0.48),
            SelfUIButtonVariant.Ghost => new ButtonPalette(
                Bg: Colors.Transparent,
                BgHover: dark ? Color.FromArgb(0xFF, 0x2B, 0x2B, 0x2B) : Color.FromArgb(0xFF, 0xE8, 0xED, 0xF2),
                BgPressed: dark ? Color.FromArgb(0xFF, 0x36, 0x36, 0x36) : Color.FromArgb(0xFF, 0xDC, 0xE3, 0xEB),
                BgDisabled: Colors.Transparent,
                Border: Colors.Transparent,
                BorderHover: Colors.Transparent,
                BorderPressed: Colors.Transparent,
                BorderDisabled: Colors.Transparent,
                Fg: colors.Muted,
                FgHover: colors.Ink,
                FgPressed: colors.Ink,
                FgDisabled: colors.Muted,
                DisabledOpacity: 0.48),
            SelfUIButtonVariant.Danger => new ButtonPalette(
                Bg: colors.DangerSoft,
                BgHover: Color.FromArgb(0x28, colors.Danger.R, colors.Danger.G, colors.Danger.B),
                BgPressed: Color.FromArgb(0x3D, colors.Danger.R, colors.Danger.G, colors.Danger.B),
                BgDisabled: colors.DangerSoft,
                Border: Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B),
                BorderHover: Color.FromArgb(0x88, colors.Danger.R, colors.Danger.G, colors.Danger.B),
                BorderPressed: Color.FromArgb(0xB0, colors.Danger.R, colors.Danger.G, colors.Danger.B),
                BorderDisabled: colors.Line,
                Fg: colors.Danger,
                FgHover: colors.Danger,
                FgPressed: colors.Danger,
                FgDisabled: colors.Danger,
                DisabledOpacity: 0.48),
            _ => new ButtonPalette(
                Bg: colors.Surface,
                BgHover: dark ? Color.FromArgb(0xFF, 0x2A, 0x2A, 0x2A) : Color.FromArgb(0xFF, 0xEE, 0xF2, 0xF5),
                BgPressed: dark ? Color.FromArgb(0xFF, 0x33, 0x33, 0x33) : Color.FromArgb(0xFF, 0xE3, 0xE8, 0xEE),
                BgDisabled: colors.SurfaceSoft,
                Border: colors.LineStrong,
                BorderHover: dark ? Color.FromArgb(0xFF, 0x66, 0x66, 0x66) : Color.FromArgb(0xFF, 0xAA, 0xB3, 0xBF),
                BorderPressed: dark ? Color.FromArgb(0xFF, 0x78, 0x78, 0x78) : Color.FromArgb(0xFF, 0x95, 0xA0, 0xAE),
                BorderDisabled: colors.Line,
                Fg: colors.Ink,
                FgHover: colors.Ink,
                FgPressed: colors.Ink,
                FgDisabled: colors.Muted,
                DisabledOpacity: 0.62),
        };
    }

    private static void UpdateButtonVisualState(Button button, ButtonVisualState state)
    {
        var palette = ResolveButtonPalette(state.Theme, state.Variant);
        if (!button.IsEnabled)
        {
            state.BgBrush.Color = palette.BgDisabled;
            state.BorderBrush.Color = palette.BorderDisabled;
            state.FgBrush.Color = palette.FgDisabled;
            button.Opacity = palette.DisabledOpacity;
            return;
        }
        button.Opacity = 1.0;
        if (state.IsPressed)
        {
            state.BgBrush.Color = palette.BgPressed;
            state.BorderBrush.Color = palette.BorderPressed;
            state.FgBrush.Color = palette.FgPressed;
        }
        else if (state.IsPointerOver)
        {
            state.BgBrush.Color = palette.BgHover;
            state.BorderBrush.Color = palette.BorderHover;
            state.FgBrush.Color = palette.FgHover;
        }
        else
        {
            state.BgBrush.Color = palette.Bg;
            state.BorderBrush.Color = palette.Border;
            state.FgBrush.Color = palette.Fg;
        }
    }

    internal static void StyleButton(
        Button button,
        SelfUITheme theme,
        SelfUIButtonVariant variant = SelfUIButtonVariant.Secondary,
        SelfUIControlSize size = SelfUIControlSize.Default,
        bool iconOnly = false)
    {
        var (height, hp, vp, fontSize) = size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, iconOnly ? 0d : 10d, iconOnly ? 0d : 5d, SelfUITokens.FontSmall),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, iconOnly ? 0d : 18d, iconOnly ? 0d : 11d, SelfUITokens.FontLarge),
            _ => (SelfUITokens.SizeControlDefault, iconOnly ? 0d : 14d, iconOnly ? 0d : 9d, SelfUITokens.FontUi),
        };

        var palette = ResolveButtonPalette(theme, variant);

        button.MinHeight = height;
        if (iconOnly)
        {
            button.Width = height;
            button.Height = height;
        }
        else
        {
            button.Width = double.NaN;
            button.Height = double.NaN;
        }
        button.Padding = new Thickness(hp, vp, hp, vp);
        button.FontSize = fontSize;
        button.FontWeight = FontWeights.Medium;
        button.CornerRadius = new CornerRadius(iconOnly ? SelfUITokens.RadiusPill : SelfUITokens.RadiusControl);
        button.BorderThickness = new Thickness(variant == SelfUIButtonVariant.Ghost ? 0 : SelfUITokens.BorderWidth);
        button.UseSystemFocusVisuals = true;

        const string staticButtonTemplate = """
            <ControlTemplate xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
                             TargetType="Button">
                <Border x:Name="RootBorder"
                        Background="{TemplateBinding Background}"
                        BorderBrush="{TemplateBinding BorderBrush}"
                        BorderThickness="{TemplateBinding BorderThickness}"
                        CornerRadius="{TemplateBinding CornerRadius}"
                        Padding="{TemplateBinding Padding}">
                    <ContentPresenter x:Name="ContentPresenter"
                                      Content="{TemplateBinding Content}"
                                      ContentTemplate="{TemplateBinding ContentTemplate}"
                                      ContentTransitions="{TemplateBinding ContentTransitions}"
                                      Foreground="{TemplateBinding Foreground}"
                                      FontFamily="{TemplateBinding FontFamily}"
                                      FontSize="{TemplateBinding FontSize}"
                                      FontWeight="{TemplateBinding FontWeight}"
                                      HorizontalAlignment="{TemplateBinding HorizontalContentAlignment}"
                                      VerticalAlignment="{TemplateBinding VerticalContentAlignment}"
                                      AutomationProperties.AccessibilityView="Raw"/>
                </Border>
            </ControlTemplate>
            """;
        _staticButtonTemplate ??= (ControlTemplate)XamlReader.Load(staticButtonTemplate);
        if (!ReferenceEquals(button.Template, _staticButtonTemplate))
        {
            button.Template = _staticButtonTemplate;
        }

        if (ButtonStates.TryGetValue(button, out var state))
        {
            state.Theme = theme;
            state.Variant = variant;
        }
        else
        {
            state = new ButtonVisualState(theme, variant);
            ButtonStates.Add(button, state);
            button.PointerEntered += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPointerOver = true;
                    UpdateButtonVisualState(b, st);
                }
            };
            button.PointerExited += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPointerOver = false;
                    st.IsPressed = false;
                    UpdateButtonVisualState(b, st);
                }
            };
            button.PointerCanceled += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPointerOver = false;
                    st.IsPressed = false;
                    UpdateButtonVisualState(b, st);
                }
            };
            button.PointerCaptureLost += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPressed = false;
                    UpdateButtonVisualState(b, st);
                }
            };
            button.AddHandler(UIElement.PointerPressedEvent, new PointerEventHandler((s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st) && b.IsEnabled)
                {
                    st.IsPressed = true;
                    UpdateButtonVisualState(b, st);
                }
            }), handledEventsToo: true);
            button.AddHandler(UIElement.PointerReleasedEvent, new PointerEventHandler((s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPressed = false;
                    UpdateButtonVisualState(b, st);
                }
            }), handledEventsToo: true);
            button.IsEnabledChanged += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    if (!b.IsEnabled)
                    {
                        st.IsPointerOver = false;
                        st.IsPressed = false;
                    }
                    UpdateButtonVisualState(b, st);
                }
            };
            button.Unloaded += (s, _) =>
            {
                if (s is Button b && ButtonStates.TryGetValue(b, out var st))
                {
                    st.IsPointerOver = false;
                    st.IsPressed = false;
                    UpdateButtonVisualState(b, st);
                }
            };
        }

        button.Background = state.BgBrush;
        button.BorderBrush = state.BorderBrush;
        button.Foreground = state.FgBrush;

        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackground", palette.Bg);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForeground", palette.Fg);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrush", palette.Border);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPointerOver", palette.BgHover);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPressed", palette.BgPressed);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundPointerOver", palette.FgHover);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundPressed", palette.FgPressed);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushPointerOver", palette.BorderHover);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushPressed", palette.BorderPressed);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundDisabled", palette.BgDisabled);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundDisabled", palette.FgDisabled);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushDisabled", palette.BorderDisabled);

        UpdateButtonVisualState(button, state);
    }

    internal static void ApplyTextControlResources(ResourceDictionary resources, SelfUITheme theme, bool isReadOnly = false, bool invalid = false)
    {
        var colors = theme.Colors;
        var bg = isReadOnly ? colors.SurfaceSoft : colors.Surface;
        var border = invalid ? colors.Danger : colors.LineStrong;
        var focusBorder = invalid ? colors.Danger : colors.Accent;

        SelfUITheme.SetResourceBrush(resources, "TextControlBackground", bg);
        SelfUITheme.SetResourceBrush(resources, "TextControlBackgroundPointerOver", isReadOnly ? colors.SurfaceSoft : colors.Surface);
        SelfUITheme.SetResourceBrush(resources, "TextControlBackgroundFocused", bg);
        SelfUITheme.SetResourceBrush(resources, "TextControlBackgroundDisabled", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(resources, "TextControlForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(resources, "TextControlForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(resources, "TextControlForegroundFocused", colors.Ink);
        SelfUITheme.SetResourceBrush(resources, "TextControlForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlBorderBrush", border);
        SelfUITheme.SetResourceBrush(resources, "TextControlBorderBrushPointerOver", invalid ? colors.Danger : colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlBorderBrushFocused", focusBorder);
        SelfUITheme.SetResourceBrush(resources, "TextControlBorderBrushDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(resources, "TextControlPlaceholderForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlPlaceholderForegroundPointerOver", colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlPlaceholderForegroundFocused", colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlPlaceholderForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(resources, "TextControlSelectionHighlightColor", colors.Accent);
        resources["TextControlBorderThemeThicknessFocused"] = new Thickness(SelfUITokens.BorderWidth);
    }

    public static void ApplyScrollbarResources(FrameworkElement target, SelfUITheme theme)
    {
        var colors = theme.Colors;
        var thumb = theme.IsDark
            ? Color.FromArgb(0x8F, 0xB2, 0xB2, 0xB2)
            : Color.FromArgb(0x8F, 0x4E, 0x56, 0x61);
        var thumbHover = theme.IsDark
            ? Color.FromArgb(0xC7, 0xCF, 0xCF, 0xCF)
            : Color.FromArgb(0xC7, 0x34, 0x3B, 0x44);
        var thumbPressed = theme.IsDark
            ? Color.FromArgb(0xEB, 0xEB, 0xEB, 0xEB)
            : Color.FromArgb(0xEB, 0x1F, 0x24, 0x2B);
        var r = target.Resources;
        SelfUITheme.SetResourceBrush(r, "ScrollBarBackground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarTrackFill", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarTrackFillPointerOver", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarPanningThumbBackground", thumb);
        SelfUITheme.SetResourceBrush(r, "ScrollBarThumbFill", thumb);
        SelfUITheme.SetResourceBrush(r, "ScrollBarThumbFillPointerOver", thumbHover);
        SelfUITheme.SetResourceBrush(r, "ScrollBarThumbFillPressed", thumbPressed);
        SelfUITheme.SetResourceBrush(r, "ScrollBarThumbFillDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonBackground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonBackgroundPointerOver", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonBackgroundPressed", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonBorderBrush", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonArrowForeground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonArrowForegroundPointerOver", thumbHover);
        SelfUITheme.SetResourceBrush(r, "ScrollBarButtonArrowForegroundPressed", thumbPressed);
    }

    internal static void StyleTextBox(TextBox box, SelfUITheme theme, SelfUIControlSize size = SelfUIControlSize.Default, bool invalid = false, bool isReadOnly = false)
    {
        var colors = theme.Colors;
        var (height, fontSize, hp, vp) = size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d, 4d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d, 10d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d, 8d),
        };
        box.MinHeight = height;
        box.FontSize = fontSize;
        box.Padding = new Thickness(hp, vp, hp, vp);
        box.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        box.BorderThickness = new Thickness(SelfUITokens.BorderWidth);
        box.Background = SelfUITheme.Brush(isReadOnly ? colors.SurfaceSoft : colors.Surface);
        box.Foreground = SelfUITheme.Brush(box.IsEnabled ? colors.Ink : colors.Muted);
        box.BorderBrush = SelfUITheme.Brush(invalid ? colors.Danger : (box.IsEnabled ? colors.LineStrong : colors.Line));
        ApplyTextControlResources(box.Resources, theme, isReadOnly, invalid);
        ApplyScrollbarResources(box, theme);
    }

    internal static void StyleTransparentComposerTextBox(TextBox box, SelfUITheme theme)
    {
        var colors = theme.Colors;
        box.BorderThickness = new Thickness(0);
        box.Background = new SolidColorBrush(Colors.Transparent);
        box.Foreground = SelfUITheme.Brush(colors.Ink);
        box.FontSize = SelfUITokens.FontBody;
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBackground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBackgroundPointerOver", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBackgroundFocused", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBackgroundDisabled", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBorderBrush", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBorderBrushPointerOver", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBorderBrushFocused", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlBorderBrushDisabled", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlForegroundFocused", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlPlaceholderForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlPlaceholderForegroundPointerOver", colors.Muted);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlPlaceholderForegroundFocused", colors.Muted);
        box.Resources["TextControlBorderThemeThicknessFocused"] = new Thickness(0);
    }

    internal static void StylePasswordBox(PasswordBox box, SelfUITheme theme, SelfUIControlSize size = SelfUIControlSize.Default, bool invalid = false)
    {
        var colors = theme.Colors;
        var (height, fontSize, hp, vp) = size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d, 4d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d, 10d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d, 8d),
        };
        box.MinHeight = height;
        box.FontSize = fontSize;
        box.Padding = new Thickness(hp, vp, hp, vp);
        box.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        box.BorderThickness = new Thickness(SelfUITokens.BorderWidth);
        box.Background = SelfUITheme.Brush(box.IsEnabled ? colors.Surface : colors.SurfaceSoft);
        box.Foreground = SelfUITheme.Brush(box.IsEnabled ? colors.Ink : colors.Muted);
        box.BorderBrush = SelfUITheme.Brush(invalid ? colors.Danger : (box.IsEnabled ? colors.LineStrong : colors.Line));
        ApplyTextControlResources(box.Resources, theme, !box.IsEnabled, invalid);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonForegroundPressed", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonBackground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(box.Resources, "TextControlButtonBackgroundPressed", colors.SurfaceSoft);
    }

    internal static void StyleComboBox(ComboBox combo, SelfUITheme theme, SelfUIControlSize size = SelfUIControlSize.Default, bool invalid = false)
    {
        var colors = theme.Colors;
        var (height, fontSize, hp, vp) = size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d, 4d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d, 10d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d, 8d),
        };
        var surface = combo.IsEnabled ? colors.Surface : colors.SurfaceSoft;
        var border = invalid ? colors.Danger : (combo.IsEnabled ? colors.LineStrong : colors.Line);
        var focusBorder = invalid ? colors.Danger : colors.Accent;

        combo.HorizontalAlignment = HorizontalAlignment.Stretch;
        combo.MinHeight = height;
        combo.FontSize = fontSize;
        combo.Padding = new Thickness(hp, vp, hp, vp);
        combo.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        combo.BorderThickness = new Thickness(SelfUITokens.BorderWidth);
        combo.Background = SelfUITheme.Brush(surface);
        combo.Foreground = SelfUITheme.Brush(combo.IsEnabled ? colors.Ink : colors.Muted);
        combo.BorderBrush = SelfUITheme.Brush(border);

        var r = combo.Resources;
        var comboBorderHover = invalid ? colors.Danger : (theme.IsDark ? Color.FromArgb(0xFF, 0x6E, 0x78, 0x85) : Color.FromArgb(0xFF, 0x95, 0xA0, 0xAE));
        var comboPressed = theme.IsDark ? Color.FromArgb(0xFF, 0x33, 0x33, 0x33) : Color.FromArgb(0xFF, 0xE3, 0xE8, 0xEE);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackground", surface);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundUnfocused", surface);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundPointerOver", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundPressed", comboPressed);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundDisabled", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxForegroundFocused", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxPlaceHolderForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxPlaceHolderForegroundPointerOver", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxPlaceHolderForegroundFocused", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxPlaceHolderForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBorderBrush", border);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBorderBrushPointerOver", comboBorderHover);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBorderBrushDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushUnfocused", border);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushFocused", focusBorder);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushPointerOver", comboBorderHover);
        SelfUITheme.SetResourceBrush(r, "ComboBoxDropDownBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "ComboBoxDropDownBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ComboBoxDropDownGlyphForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxDropDownGlyphForegroundFocused", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxDropDownGlyphForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundPressed", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundSelected", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundSelectedPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundSelectedPressed", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundPressed", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundSelected", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundSelectedUnfocused", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundSelectedPointerOver", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemBackgroundSelectedPressed", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxItemPillFillBrush", Colors.Transparent);
    }

    private sealed class CheckBoxThemeBox(SelfUITheme theme)
    {
        public SelfUITheme Theme { get; set; } = theme;
        public bool IsPointerOver { get; set; }
        public bool IsPressed { get; set; }
    }

    private static readonly ConditionalWeakTable<CheckBox, CheckBoxThemeBox> CheckBoxThemes = new();
    private static ControlTemplate? _staticCheckBoxTemplate;

    internal static void StyleCheckBox(CheckBox box, SelfUITheme theme, SelfUIControlSize size = SelfUIControlSize.Default)
    {
        var colors = theme.Colors;
        box.FontSize = size switch
        {
            SelfUIControlSize.Small => SelfUITokens.FontSmall,
            SelfUIControlSize.Large => SelfUITokens.FontLarge,
            _ => SelfUITokens.FontUi,
        };
        box.MinHeight = 32;
        box.VerticalContentAlignment = VerticalAlignment.Center;
        box.Foreground = SelfUITheme.Brush(box.IsEnabled ? colors.Ink : colors.Muted);

        var r = box.Resources;
        SelfUITheme.SetResourceBrush(r, "CheckBoxForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CheckBoxForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CheckBoxForegroundPressed", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CheckBoxForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundChecked", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundCheckedPointerOver", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundCheckedPressed", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundCheckedDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundIndeterminate", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundIndeterminatePointerOver", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckGlyphForegroundIndeterminatePressed", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillChecked", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillCheckedPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillCheckedPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillCheckedDisabled", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeChecked", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeCheckedPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeCheckedPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeCheckedDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillUnchecked", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillUncheckedPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillUncheckedPressed", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillUncheckedDisabled", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeUnchecked", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeUncheckedPointerOver", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeUncheckedPressed", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeUncheckedDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillIndeterminate", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundFillIndeterminatePointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CheckBoxCheckBackgroundStrokeIndeterminate", colors.Accent);

        // Drive visual states in C# without VisualStateManager setters so WinUI 3 never
        // crashes on XamlReader-loaded ThemeResource setters (notably UncheckedDisabled).
        const string staticCheckBoxTemplate = """
            <ControlTemplate xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
                             TargetType="CheckBox">
                <Grid x:Name="RootGrid" Background="Transparent" ColumnSpacing="8">
                    <Grid.ColumnDefinitions>
                        <ColumnDefinition Width="Auto"/>
                        <ColumnDefinition Width="*"/>
                    </Grid.ColumnDefinitions>
                    <Border x:Name="CheckBorder"
                            Width="18" Height="18"
                            CornerRadius="4"
                            BorderThickness="1"
                            VerticalAlignment="Center">
                        <Grid>
                            <Path x:Name="CheckPath"
                                  Data="M 3.5,9 L 7,12.5 L 13.5,5.5"
                                  StrokeThickness="1.8"
                                  StrokeStartLineCap="Round"
                                  StrokeEndLineCap="Round"
                                  StrokeLineJoin="Round"
                                  Visibility="Collapsed"/>
                            <Rectangle x:Name="IndeterminateRect"
                                       Width="9" Height="2" RadiusX="1" RadiusY="1"
                                       HorizontalAlignment="Center" VerticalAlignment="Center"
                                       Visibility="Collapsed"/>
                        </Grid>
                    </Border>
                    <ContentPresenter x:Name="LabelPresenter"
                                      Grid.Column="1"
                                      Content="{TemplateBinding Content}"
                                      ContentTemplate="{TemplateBinding ContentTemplate}"
                                      Foreground="{TemplateBinding Foreground}"
                                      FontSize="{TemplateBinding FontSize}"
                                      VerticalAlignment="Center"/>
                </Grid>
            </ControlTemplate>
            """;
        _staticCheckBoxTemplate ??= (ControlTemplate)XamlReader.Load(staticCheckBoxTemplate);
        if (!ReferenceEquals(box.Template, _staticCheckBoxTemplate))
        {
            box.Template = _staticCheckBoxTemplate;
        }

        if (CheckBoxThemes.TryGetValue(box, out var state))
        {
            state.Theme = theme;
        }
        else
        {
            state = new CheckBoxThemeBox(theme);
            CheckBoxThemes.Add(box, state);
            box.Loaded += (s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st))
                {
                    cb.ApplyTemplate();
                    UpdateCheckBoxVisualState(cb, st.Theme);
                }
            };
            box.SizeChanged += (s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st))
                {
                    UpdateCheckBoxVisualState(cb, st.Theme);
                }
            };
            box.Checked += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) UpdateCheckBoxVisualState(cb, st.Theme); };
            box.Unchecked += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) UpdateCheckBoxVisualState(cb, st.Theme); };
            box.Indeterminate += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) UpdateCheckBoxVisualState(cb, st.Theme); };
            box.PointerEntered += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) { st.IsPointerOver = true; UpdateCheckBoxVisualState(cb, st.Theme); } };
            box.PointerExited += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) { st.IsPointerOver = false; st.IsPressed = false; UpdateCheckBoxVisualState(cb, st.Theme); } };
            box.PointerCanceled += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) { st.IsPointerOver = false; st.IsPressed = false; UpdateCheckBoxVisualState(cb, st.Theme); } };
            box.PointerCaptureLost += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) { st.IsPressed = false; UpdateCheckBoxVisualState(cb, st.Theme); } };
            box.AddHandler(UIElement.PointerPressedEvent, new PointerEventHandler((s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st) && cb.IsEnabled) { st.IsPressed = true; UpdateCheckBoxVisualState(cb, st.Theme); }
            }), handledEventsToo: true);
            box.AddHandler(UIElement.PointerReleasedEvent, new PointerEventHandler((s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) { st.IsPressed = false; UpdateCheckBoxVisualState(cb, st.Theme); }
            }), handledEventsToo: true);
            box.IsEnabledChanged += (s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st))
                {
                    if (!cb.IsEnabled) { st.IsPointerOver = false; st.IsPressed = false; }
                    UpdateCheckBoxVisualState(cb, st.Theme);
                }
            };
            box.Unloaded += (s, _) =>
            {
                if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st))
                {
                    st.IsPointerOver = false;
                    st.IsPressed = false;
                    UpdateCheckBoxVisualState(cb, st.Theme);
                }
            };
        }
        UpdateCheckBoxVisualState(box, theme);
    }

    private static void UpdateCheckBoxVisualState(CheckBox box, SelfUITheme theme)
    {
        var colors = theme.Colors;
        var dark = theme.IsDark;
        var enabled = box.IsEnabled;
        var isChecked = box.IsChecked == true;
        var isIndeterminate = box.IsChecked is null;
        CheckBoxThemes.TryGetValue(box, out var state);
        var hover = enabled && state?.IsPointerOver == true;
        var pressed = enabled && state?.IsPressed == true;

        var labelFg = enabled ? colors.Ink : colors.Muted;
        box.Foreground = SelfUITheme.Brush(labelFg);

        var border = FindVisualChild<Border>(box, "CheckBorder");
        if (border is null && box.IsLoaded)
        {
            box.ApplyTemplate();
            border = FindVisualChild<Border>(box, "CheckBorder");
        }
        if (border is null) return;

        Color bg;
        Color stroke;
        Color glyph = enabled ? colors.OnAccent : colors.Muted;
        if (isChecked || isIndeterminate)
        {
            if (!enabled)
            {
                bg = colors.AccentSoft;
                stroke = colors.Line;
            }
            else if (pressed)
            {
                bg = dark ? Color.FromArgb(0xFF, 0xC4, 0xC9, 0xD1) : Color.FromArgb(0xFF, 0x11, 0x14, 0x18);
                stroke = bg;
            }
            else if (hover)
            {
                bg = dark ? Color.FromArgb(0xFF, 0xD9, 0xDD, 0xE3) : Color.FromArgb(0xFF, 0x36, 0x3E, 0x48);
                stroke = bg;
            }
            else
            {
                bg = colors.Accent;
                stroke = colors.Accent;
            }
        }
        else
        {
            if (!enabled)
            {
                bg = colors.SurfaceSoft;
                stroke = colors.Line;
            }
            else if (pressed)
            {
                bg = dark ? Color.FromArgb(0xFF, 0x33, 0x33, 0x33) : Color.FromArgb(0xFF, 0xE3, 0xE8, 0xEE);
                stroke = colors.Accent;
            }
            else if (hover)
            {
                bg = colors.AccentSoft;
                stroke = colors.Accent;
            }
            else
            {
                bg = colors.Surface;
                stroke = colors.LineStrong;
            }
        }

        border.Background = SelfUITheme.Brush(bg);
        border.BorderBrush = SelfUITheme.Brush(stroke);

        if (FindVisualChild<Microsoft.UI.Xaml.Shapes.Path>(border, "CheckPath") is { } checkPath)
        {
            checkPath.Stroke = SelfUITheme.Brush(glyph);
            checkPath.Opacity = enabled ? 1.0 : 0.45;
            checkPath.Visibility = isChecked ? Visibility.Visible : Visibility.Collapsed;
        }
        if (FindVisualChild<Rectangle>(border, "IndeterminateRect") is { } rect)
        {
            rect.Fill = SelfUITheme.Brush(glyph);
            rect.Visibility = isIndeterminate ? Visibility.Visible : Visibility.Collapsed;
        }
        if (FindVisualChild<ContentPresenter>(box, "LabelPresenter") is { } label)
        {
            label.Foreground = SelfUITheme.Brush(labelFg);
        }
    }

    internal static void StyleRadioButton(RadioButton radio, SelfUITheme theme)
    {
        var colors = theme.Colors;
        radio.FontSize = SelfUITokens.FontUi;
        radio.MinHeight = 32;
        radio.VerticalContentAlignment = VerticalAlignment.Center;
        radio.Foreground = SelfUITheme.Brush(radio.IsEnabled ? colors.Ink : colors.Muted);

        var r = radio.Resources;
        SelfUITheme.SetResourceBrush(r, "RadioButtonForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "RadioButtonForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "RadioButtonForegroundPressed", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "RadioButtonForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseFill", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseFillPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseStroke", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseStrokePointerOver", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedFill", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedFillPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedFillPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedStroke", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedStrokePointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "RadioButtonOuterEllipseCheckedStrokePressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "RadioButtonCheckGlyphFill", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "RadioButtonCheckGlyphFillPointerOver", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "RadioButtonCheckGlyphFillPressed", colors.OnAccent);
    }

    internal static void StyleSlider(Slider slider, SelfUITheme theme)
    {
        var colors = theme.Colors;
        slider.Foreground = SelfUITheme.Brush(colors.Accent);
        var r = slider.Resources;
        SelfUITheme.SetResourceBrush(r, "SliderTrackFill", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "SliderTrackFillPointerOver", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "SliderTrackFillPressed", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "SliderTrackFillDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "SliderTrackValueFill", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "SliderTrackValueFillPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "SliderTrackValueFillPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "SliderTrackValueFillDisabled", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(r, "SliderThumbBackground", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "SliderThumbBackgroundPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "SliderThumbBackgroundPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "SliderThumbBackgroundDisabled", colors.Muted);
    }

    internal static void StyleAutoSuggestBox(AutoSuggestBox box, SelfUITheme theme)
    {
        var colors = theme.Colors;
        box.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        box.MinHeight = SelfUITokens.SizeControlDefault;
        box.FontSize = SelfUITokens.FontUi;
        box.Foreground = SelfUITheme.Brush(colors.Ink);
        ApplyTextControlResources(box.Resources, theme);
        SelfUITheme.SetResourceBrush(box.Resources, "AutoSuggestBoxSuggestionsListBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(box.Resources, "AutoSuggestBoxSuggestionsListBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemForegroundPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemForegroundSelected", colors.Ink);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemBackgroundSelected", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(box.Resources, "ListViewItemBackgroundSelectedPointerOver", colors.AccentSoft);
    }

    internal static void StyleCalendarDatePicker(CalendarDatePicker picker, SelfUITheme theme)
    {
        var colors = theme.Colors;
        picker.HorizontalAlignment = HorizontalAlignment.Stretch;
        picker.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        picker.MinHeight = SelfUITokens.SizeControlDefault;
        picker.FontSize = SelfUITokens.FontUi;
        picker.Background = SelfUITheme.Brush(colors.Surface);
        picker.Foreground = SelfUITheme.Brush(colors.Ink);
        picker.BorderBrush = SelfUITheme.Brush(colors.LineStrong);
        picker.BorderThickness = new Thickness(SelfUITokens.BorderWidth);

        var r = picker.Resources;
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerBackgroundPressed", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerBorderBrush", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerBorderBrushPointerOver", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerTextForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerTextForegroundSelected", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CalendarDatePickerCalendarGlyphForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CalendarViewBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "CalendarViewBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(r, "CalendarViewHeaderForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CalendarViewNavigationButtonForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CalendarViewNavigationButtonBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "CalendarViewWeekDayForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CalendarViewCalendarItemForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "CalendarViewHoverBorderBrush", colors.LineStrong);
        SelfUITheme.SetResourceBrush(r, "CalendarViewPressedBorderBrush", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CalendarViewSelectedBorderBrush", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CalendarViewSelectedHoverBorderBrush", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CalendarViewSelectedPressedBorderBrush", colors.AccentHover);
        SelfUITheme.SetResourceBrush(r, "CalendarViewSelectedForeground", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CalendarViewTodayBackground", colors.Accent);
        SelfUITheme.SetResourceBrush(r, "CalendarViewTodayForeground", colors.OnAccent);
        SelfUITheme.SetResourceBrush(r, "CalendarViewTodaySelectedInnerBorderBrush", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "CalendarViewBlackoutForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "CalendarViewOutOfScopeForeground", colors.Muted);
    }

    internal static void StyleExpander(Expander expander, SelfUITheme theme)
    {
        var colors = theme.Colors;
        expander.HorizontalAlignment = HorizontalAlignment.Stretch;
        expander.HorizontalContentAlignment = HorizontalAlignment.Stretch;
        expander.CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel);
        expander.Background = SelfUITheme.Brush(colors.Surface);
        expander.BorderBrush = SelfUITheme.Brush(colors.Line);
        expander.Foreground = SelfUITheme.Brush(colors.Ink);
        var r = expander.Resources;
        SelfUITheme.SetResourceBrush(r, "ExpanderHeaderBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "ExpanderHeaderBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ExpanderHeaderBackgroundPressed", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ExpanderHeaderBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ExpanderHeaderForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ExpanderChevronBackground", Colors.Transparent);
        SelfUITheme.SetResourceBrush(r, "ExpanderChevronForeground", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "ExpanderContentBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "ExpanderContentBorderBrush", colors.Line);
    }

    internal static void StyleMenuFlyout(MenuFlyout menu, SelfUITheme theme)
    {
        var colors = theme.Colors;
        var style = new Style(typeof(MenuFlyoutPresenter));
        style.Setters.Add(new Setter(Control.BackgroundProperty, SelfUITheme.Brush(colors.Surface)));
        style.Setters.Add(new Setter(Control.BorderBrushProperty, SelfUITheme.Brush(colors.Line)));
        style.Setters.Add(new Setter(Control.BorderThicknessProperty, new Thickness(1)));
        style.Setters.Add(new Setter(Control.CornerRadiusProperty, new CornerRadius(SelfUITokens.RadiusPanel)));
        style.Setters.Add(new Setter(Control.PaddingProperty, new Thickness(4)));
        style.Setters.Add(new Setter(Control.ForegroundProperty, SelfUITheme.Brush(colors.Ink)));
        menu.MenuFlyoutPresenterStyle = style;
    }

    internal static void StyleFlyout(Flyout flyout, SelfUITheme theme)
    {
        var colors = theme.Colors;
        var style = new Style(typeof(FlyoutPresenter));
        style.Setters.Add(new Setter(Control.BackgroundProperty, SelfUITheme.Brush(colors.Surface)));
        style.Setters.Add(new Setter(Control.BorderBrushProperty, SelfUITheme.Brush(colors.Line)));
        style.Setters.Add(new Setter(Control.BorderThicknessProperty, new Thickness(1)));
        style.Setters.Add(new Setter(Control.CornerRadiusProperty, new CornerRadius(SelfUITokens.RadiusPanel)));
        style.Setters.Add(new Setter(Control.PaddingProperty, new Thickness(12)));
        style.Setters.Add(new Setter(Control.ForegroundProperty, SelfUITheme.Brush(colors.Ink)));
        flyout.FlyoutPresenterStyle = style;
    }

    internal static void StyleContentDialog(ContentDialog dialog, SelfUITheme theme, bool dangerPrimary = false)
    {
        var colors = theme.Colors;
        dialog.Background = SelfUITheme.Brush(colors.Surface);
        dialog.Foreground = SelfUITheme.Brush(colors.Ink);
        dialog.BorderBrush = SelfUITheme.Brush(colors.Line);
        dialog.BorderThickness = new Thickness(1);
        dialog.CornerRadius = new CornerRadius(16);

        var softDangerBorder = Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B);
        var (pBg, pFg, pBorder, pHover) = dangerPrimary
            ? (colors.DangerSoft, colors.Danger, softDangerBorder, colors.DangerSoft)
            : (colors.Accent, colors.OnAccent, colors.Accent, colors.AccentHover);

        var r = dialog.Resources;
        SelfUITheme.SetResourceBrush(r, "ContentDialogBackground", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "ContentDialogTopOverlay", colors.Surface);
        SelfUITheme.SetResourceBrush(r, "ContentDialogBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ContentDialogSeparatorBorderBrush", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ContentDialogForeground", colors.Ink);
        SelfUITheme.SetResourceBrush(r, "ContentDialogSmokeFill", Color.FromArgb(0x70, 0x0B, 0x10, 0x17));
        SelfUITheme.SetResourceBrush(r, "AccentButtonBackground", pBg);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBackgroundPointerOver", pHover);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBackgroundPressed", pHover);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBackgroundDisabled", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "AccentButtonForeground", pFg);
        SelfUITheme.SetResourceBrush(r, "AccentButtonForegroundPointerOver", pFg);
        SelfUITheme.SetResourceBrush(r, "AccentButtonForegroundPressed", pFg);
        SelfUITheme.SetResourceBrush(r, "AccentButtonForegroundDisabled", colors.Muted);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBorderBrush", pBorder);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBorderBrushPointerOver", pBorder);
        SelfUITheme.SetResourceBrush(r, "AccentButtonBorderBrushPressed", pBorder);

        var primaryStyle = MakeDialogButtonStyle(theme, dangerPrimary ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Primary);
        r["AccentButtonStyle"] = primaryStyle;
        dialog.PrimaryButtonStyle = primaryStyle;
        dialog.SecondaryButtonStyle = MakeDialogButtonStyle(theme, SelfUIButtonVariant.Secondary);
        dialog.CloseButtonStyle = MakeDialogButtonStyle(theme, SelfUIButtonVariant.Secondary);
        dialog.Loaded += (_, _) => ArrangeDialogCommandBar(dialog);
    }

    private static void ArrangeDialogCommandBar(ContentDialog dialog)
    {
        var commandSpace = FindVisualChild<Grid>(dialog, "CommandSpace");
        if (commandSpace is null) return;
        var closeBtn = FindVisualChild<Button>(commandSpace, "CloseButton");
        var secondaryBtn = FindVisualChild<Button>(commandSpace, "SecondaryButton");
        var primaryBtn = FindVisualChild<Button>(commandSpace, "PrimaryButton");

        var ordered = new List<FrameworkElement>();
        if (closeBtn is { Visibility: Visibility.Visible } && !string.IsNullOrEmpty(dialog.CloseButtonText)) ordered.Add(closeBtn);
        if (secondaryBtn is { Visibility: Visibility.Visible } && !string.IsNullOrEmpty(dialog.SecondaryButtonText)) ordered.Add(secondaryBtn);
        if (primaryBtn is { Visibility: Visibility.Visible } && !string.IsNullOrEmpty(dialog.PrimaryButtonText)) ordered.Add(primaryBtn);
        if (ordered.Count == 0) return;

        commandSpace.HorizontalAlignment = HorizontalAlignment.Right;
        commandSpace.ColumnSpacing = 8;
        commandSpace.ColumnDefinitions.Clear();
        for (var i = 0; i < ordered.Count; i++)
        {
            commandSpace.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            ordered[i].HorizontalAlignment = HorizontalAlignment.Left;
            ordered[i].MinWidth = 0;
            Grid.SetColumn(ordered[i], i);
        }
    }

    private static T? FindVisualChild<T>(DependencyObject root, string name) where T : FrameworkElement
    {
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var child = VisualTreeHelper.GetChild(root, i);
            if (child is T match && match.Name == name) return match;
            if (FindVisualChild<T>(child, name) is { } nested) return nested;
        }
        return null;
    }

    private static Style MakeDialogButtonStyle(SelfUITheme theme, SelfUIButtonVariant variant)
    {
        var colors = theme.Colors;
        var softDangerBorder = Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B);
        var (bg, fg, border, hover) = variant switch
        {
            SelfUIButtonVariant.Primary => (colors.Accent, colors.OnAccent, colors.Accent, colors.AccentHover),
            SelfUIButtonVariant.Danger => (colors.DangerSoft, colors.Danger, softDangerBorder, colors.DangerSoft),
            _ => (colors.Surface, colors.Ink, colors.LineStrong, colors.SurfaceSoft),
        };
        var style = new Style(typeof(Button));
        style.Setters.Add(new Setter(Control.BackgroundProperty, SelfUITheme.Brush(bg)));
        style.Setters.Add(new Setter(Control.ForegroundProperty, SelfUITheme.Brush(fg)));
        style.Setters.Add(new Setter(Control.BorderBrushProperty, SelfUITheme.Brush(border)));
        style.Setters.Add(new Setter(Control.BorderThicknessProperty, new Thickness(1)));
        style.Setters.Add(new Setter(Control.CornerRadiusProperty, new CornerRadius(SelfUITokens.RadiusControl)));
        style.Setters.Add(new Setter(Control.PaddingProperty, new Thickness(14, 8, 14, 8)));
        style.Setters.Add(new Setter(FrameworkElement.MinHeightProperty, SelfUITokens.SizeControlDefault));
        style.Setters.Add(new Setter(Control.FontSizeProperty, SelfUITokens.FontUi));
        style.Setters.Add(new Setter(Control.FontWeightProperty, FontWeights.Medium));
        return style;
    }
}
