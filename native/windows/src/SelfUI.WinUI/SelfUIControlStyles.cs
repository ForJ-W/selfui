using Microsoft.UI;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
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
    internal static void StyleButton(
        Button button,
        SelfUITheme theme,
        SelfUIButtonVariant variant = SelfUIButtonVariant.Secondary,
        SelfUIControlSize size = SelfUIControlSize.Default,
        bool iconOnly = false)
    {
        var colors = theme.Colors;
        var (height, hp, vp, fontSize) = size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, iconOnly ? 0d : 10d, iconOnly ? 0d : 5d, SelfUITokens.FontSmall),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, iconOnly ? 0d : 18d, iconOnly ? 0d : 11d, SelfUITokens.FontLarge),
            _ => (SelfUITokens.SizeControlDefault, iconOnly ? 0d : 14d, iconOnly ? 0d : 9d, SelfUITokens.FontUi),
        };

        var softDangerBorder = Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B);
        var dangerHover = Color.FromArgb(0x28, colors.Danger.R, colors.Danger.G, colors.Danger.B);
        var (background, foreground, border, hover) = variant switch
        {
            SelfUIButtonVariant.Primary => (colors.Accent, colors.OnAccent, colors.Accent, colors.AccentHover),
            SelfUIButtonVariant.Ghost => (Colors.Transparent, colors.Muted, Colors.Transparent, colors.SurfaceSoft),
            SelfUIButtonVariant.Danger => (colors.DangerSoft, colors.Danger, softDangerBorder, dangerHover),
            _ => (colors.Surface, colors.Ink, colors.LineStrong, colors.SurfaceSoft),
        };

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
        button.Background = SelfUITheme.Brush(background);
        button.Foreground = SelfUITheme.Brush(foreground);
        button.BorderBrush = SelfUITheme.Brush(border);

        var pointerForeground = variant == SelfUIButtonVariant.Ghost ? colors.Ink : foreground;
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackground", background);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForeground", foreground);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrush", border);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPointerOver", hover);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPressed", hover);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundPointerOver", pointerForeground);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundPressed", pointerForeground);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushPointerOver", variant == SelfUIButtonVariant.Secondary ? colors.LineStrong : border);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushPressed", variant == SelfUIButtonVariant.Secondary ? colors.LineStrong : border);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundDisabled", variant == SelfUIButtonVariant.Ghost ? Colors.Transparent : variant == SelfUIButtonVariant.Primary ? colors.Accent : colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonForegroundDisabled", variant == SelfUIButtonVariant.Primary ? colors.OnAccent : colors.Muted);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBorderBrushDisabled", variant == SelfUIButtonVariant.Ghost ? Colors.Transparent : colors.Line);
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
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackground", surface);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundUnfocused", surface);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundPointerOver", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundPressed", colors.SurfaceSoft);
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
        SelfUITheme.SetResourceBrush(r, "ComboBoxBorderBrushPointerOver", focusBorder);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBorderBrushDisabled", colors.Line);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushUnfocused", border);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushFocused", focusBorder);
        SelfUITheme.SetResourceBrush(r, "ComboBoxBackgroundBorderBrushPointerOver", focusBorder);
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
            box.IsEnabledChanged += (s, _) => { if (s is CheckBox cb && CheckBoxThemes.TryGetValue(cb, out var st)) UpdateCheckBoxVisualState(cb, st.Theme); };
        }
        UpdateCheckBoxVisualState(box, theme);
    }

    private static void UpdateCheckBoxVisualState(CheckBox box, SelfUITheme theme)
    {
        var colors = theme.Colors;
        var enabled = box.IsEnabled;
        var isChecked = box.IsChecked == true;
        var isIndeterminate = box.IsChecked is null;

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
            bg = enabled ? colors.Accent : colors.AccentSoft;
            stroke = enabled ? colors.Accent : colors.Line;
        }
        else
        {
            bg = enabled ? colors.Surface : colors.SurfaceSoft;
            stroke = enabled ? colors.LineStrong : colors.Line;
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
