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

    public static readonly DependencyProperty LeadingIconProperty = DependencyProperty.Register(
        nameof(LeadingIcon),
        typeof(SelfUIIconKind?),
        typeof(SelfUIButton),
        new PropertyMetadata(null, OnVisualPropertyChanged));

    public static readonly DependencyProperty IconOnlyProperty = DependencyProperty.Register(
        nameof(IconOnly),
        typeof(bool),
        typeof(SelfUIButton),
        new PropertyMetadata(false, OnVisualPropertyChanged));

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

    public SelfUIIconKind? LeadingIcon
    {
        get => (SelfUIIconKind?)GetValue(LeadingIconProperty);
        set => SetValue(LeadingIconProperty, value);
    }

    public bool IconOnly
    {
        get => (bool)GetValue(IconOnlyProperty);
        set => SetValue(IconOnlyProperty, value);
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

        var theme = SelfUIBaseControl.FindAgentAncestor(this) ? SelfUITheme.CurrentAgent : SelfUITheme.Current;
        var colors = theme.Colors;
        var fontSize = Size switch
        {
            SelfUIControlSize.Small => SelfUITokens.FontSmall,
            SelfUIControlSize.Large => SelfUITokens.FontLarge,
            _ => SelfUITokens.FontUi,
        };

        InputButton.IsEnabled = IsEnabled && !IsBusy;
        SelfUIControlStyles.StyleButton(InputButton, theme, Variant, Size, IconOnly);
        InputButton.HorizontalContentAlignment = HorizontalAlignment.Center;
        InputButton.VerticalContentAlignment = VerticalAlignment.Center;

        var baseForeground = Variant switch
        {
            SelfUIButtonVariant.Primary => colors.OnAccent,
            SelfUIButtonVariant.Ghost => colors.Muted,
            SelfUIButtonVariant.Danger => colors.Danger,
            _ => colors.Ink,
        };
        var effectiveForeground = (IsEnabled && !IsBusy) || Variant == SelfUIButtonVariant.Primary ? baseForeground : colors.Muted;
        var fgBrush = SelfUITheme.Brush(effectiveForeground);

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
                Foreground = fgBrush,
            });
        }
        else if (LeadingIcon is { } iconKind)
        {
            panel.Children.Add(SelfUIIcons.Create(iconKind, SelfUITokens.SizeIcon, fgBrush));
        }

        if (!IconOnly || !string.IsNullOrEmpty(Text) && LeadingIcon is null)
        {
            panel.Children.Add(new TextBlock
            {
                Text = Text,
                FontSize = fontSize,
                FontWeight = Microsoft.UI.Text.FontWeights.Medium,
                Foreground = fgBrush,
                VerticalAlignment = VerticalAlignment.Center,
            });
        }
        InputButton.Content = panel;

        AutomationProperties.SetName(InputButton, Text);
        AutomationProperties.SetHelpText(InputButton, IsBusy ? BusyText : string.Empty);
        AutomationProperties.SetItemStatus(InputButton, IsBusy ? "Busy" : string.Empty);
    }
}
