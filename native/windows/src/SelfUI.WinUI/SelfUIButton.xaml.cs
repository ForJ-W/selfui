using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>
/// A native WinUI Button with SelfUI tone, density and busy semantics.
/// </summary>
public sealed partial class SelfUIButton : UserControl
{
    public static readonly DependencyProperty TextProperty = DependencyProperty.Register(
        nameof(Text),
        typeof(string),
        typeof(SelfUIButton),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty VariantProperty = DependencyProperty.Register(
        nameof(Variant),
        typeof(SelfUIButtonVariant),
        typeof(SelfUIButton),
        new PropertyMetadata(SelfUIButtonVariant.Secondary, OnVisualPropertyChanged));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size),
        typeof(SelfUIControlSize),
        typeof(SelfUIButton),
        new PropertyMetadata(SelfUIControlSize.Default, OnVisualPropertyChanged));

    public static readonly DependencyProperty IsBusyProperty = DependencyProperty.Register(
        nameof(IsBusy),
        typeof(bool),
        typeof(SelfUIButton),
        new PropertyMetadata(false, OnVisualPropertyChanged));

    public static readonly DependencyProperty BusyTextProperty = DependencyProperty.Register(
        nameof(BusyText),
        typeof(string),
        typeof(SelfUIButton),
        new PropertyMetadata("正在加载", OnVisualPropertyChanged));

    private static void OnVisualPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        ((SelfUIButton)dependencyObject).ApplyPresentation();
    }

    public SelfUIButton()
    {
        InitializeComponent();
        VerticalAlignment = VerticalAlignment.Center;
        Loaded += (_, _) => ApplyPresentation();
        IsEnabledChanged += (_, _) => ApplyPresentation();
        ApplyPresentation();
    }

    public event EventHandler? Clicked;

    public string Text
    {
        get => (string)GetValue(TextProperty);
        set => SetValue(TextProperty, value);
    }

    public SelfUIButtonVariant Variant
    {
        get => (SelfUIButtonVariant)GetValue(VariantProperty);
        set => SetValue(VariantProperty, value);
    }

    public SelfUIControlSize Size
    {
        get => (SelfUIControlSize)GetValue(SizeProperty);
        set => SetValue(SizeProperty, value);
    }

    public bool IsBusy
    {
        get => (bool)GetValue(IsBusyProperty);
        set => SetValue(IsBusyProperty, value);
    }

    public string BusyText
    {
        get => (string)GetValue(BusyTextProperty);
        set => SetValue(BusyTextProperty, value);
    }

    private void OnInputClick(object sender, RoutedEventArgs args)
    {
        if (!IsBusy && IsEnabled)
        {
            Clicked?.Invoke(this, EventArgs.Empty);
        }
    }

    private void ApplyPresentation()
    {
        if (InputButton is null) return;

        var colors = SelfUITheme.Current.Colors;
        var (height, horizontalPadding, verticalPadding, fontSize) = Size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, 10d, 5d, SelfUITokens.FontSmall),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, 18d, 11d, SelfUITokens.FontLarge),
            _ => (SelfUITokens.SizeControlDefault, 14d, 9d, SelfUITokens.FontUi),
        };

        InputButton.IsEnabled = IsEnabled && !IsBusy;
        InputButton.MinHeight = height;
        InputButton.Padding = new Thickness(horizontalPadding, verticalPadding, horizontalPadding, verticalPadding);
        InputButton.FontSize = fontSize;
        InputButton.FontWeight = Microsoft.UI.Text.FontWeights.Medium;
        InputButton.HorizontalContentAlignment = HorizontalAlignment.Center;
        InputButton.VerticalContentAlignment = VerticalAlignment.Center;
        InputButton.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        InputButton.BorderThickness = new Thickness(SelfUITokens.BorderWidth);

        var softDangerBorder = Windows.UI.Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B);
        var (background, foreground, border, hover) = Variant switch
        {
            SelfUIButtonVariant.Primary => (colors.Accent, colors.OnAccent, colors.Accent, colors.AccentHover),
            SelfUIButtonVariant.Ghost => (Colors.Transparent, colors.Muted, Colors.Transparent, colors.SurfaceSoft),
            SelfUIButtonVariant.Danger => (colors.DangerSoft, colors.Danger, softDangerBorder, colors.DangerSoft),
            _ => (colors.Surface, colors.Ink, colors.LineStrong, colors.SurfaceSoft),
        };

        InputButton.Background = SelfUITheme.Brush(background);
        InputButton.Foreground = SelfUITheme.Brush(foreground);
        InputButton.BorderBrush = SelfUITheme.Brush(border);
        InputButton.Resources["ButtonBackgroundPointerOver"] = SelfUITheme.Brush(hover);
        InputButton.Resources["ButtonBackgroundPressed"] = SelfUITheme.Brush(hover);
        InputButton.Resources["ButtonForegroundPointerOver"] = SelfUITheme.Brush(foreground);
        InputButton.Resources["ButtonForegroundPressed"] = SelfUITheme.Brush(foreground);
        InputButton.Resources["ButtonBorderBrushPointerOver"] = SelfUITheme.Brush(border);
        InputButton.Resources["ButtonBorderBrushPressed"] = SelfUITheme.Brush(border);
        InputButton.Resources["ButtonBackgroundDisabled"] = SelfUITheme.Brush(Variant == SelfUIButtonVariant.Ghost ? Colors.Transparent : colors.SurfaceSoft);
        InputButton.Resources["ButtonForegroundDisabled"] = SelfUITheme.Brush(colors.Muted);
        InputButton.Resources["ButtonBorderBrushDisabled"] = SelfUITheme.Brush(Variant == SelfUIButtonVariant.Ghost ? Colors.Transparent : colors.Line);

        var effectiveForeground = (IsEnabled && !IsBusy) || Variant == SelfUIButtonVariant.Primary ? foreground : colors.Muted;
        var label = new TextBlock
        {
            Text = Text,
            FontSize = fontSize,
            FontWeight = Microsoft.UI.Text.FontWeights.Medium,
            Foreground = SelfUITheme.Brush(Variant == SelfUIButtonVariant.Ghost && IsHovering() ? colors.Ink : effectiveForeground),
            VerticalAlignment = VerticalAlignment.Center,
        };
        static bool IsHovering() => false;
        var panel = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            Spacing = SelfUITokens.SpaceSm,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
        };
        if (IsBusy)
        {
            panel.Children.Add(new ProgressRing
            {
                IsActive = true,
                Width = SelfUITokens.SizeIcon,
                Height = SelfUITokens.SizeIcon,
                Foreground = SelfUITheme.Brush(foreground),
            });
        }
        panel.Children.Add(label);
        InputButton.Content = panel;

        AutomationProperties.SetName(InputButton, Text);
        AutomationProperties.SetHelpText(InputButton, IsBusy ? BusyText : string.Empty);
        AutomationProperties.SetItemStatus(InputButton, IsBusy ? "Busy" : string.Empty);
    }
}
