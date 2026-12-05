using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>
/// A native WinUI ToggleSwitch with SelfUI typography, helper text and state
/// synchronization.
/// </summary>
public sealed partial class SelfUISwitch : UserControl
{
    public static readonly DependencyProperty IsOnProperty = DependencyProperty.Register(
        nameof(IsOn),
        typeof(bool),
        typeof(SelfUISwitch),
        new PropertyMetadata(false, OnIsOnChanged));

    public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
        nameof(Label),
        typeof(string),
        typeof(SelfUISwitch),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty DescriptionProperty = DependencyProperty.Register(
        nameof(Description),
        typeof(string),
        typeof(SelfUISwitch),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty ErrorProperty = DependencyProperty.Register(
        nameof(Error),
        typeof(string),
        typeof(SelfUISwitch),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size),
        typeof(SelfUIControlSize),
        typeof(SelfUISwitch),
        new PropertyMetadata(SelfUIControlSize.Default, OnVisualPropertyChanged));

    private bool isSynchronizing;

    private static void OnIsOnChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        var control = (SelfUISwitch)dependencyObject;
        control.SynchronizeIsOn();
        control.ApplyPresentation();
    }

    private static void OnVisualPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        ((SelfUISwitch)dependencyObject).ApplyPresentation();
    }

    public SelfUISwitch()
    {
        InitializeComponent();
        ApplyPresentation();
    }

    public bool IsOn
    {
        get => (bool)GetValue(IsOnProperty);
        set => SetValue(IsOnProperty, value);
    }

    public string Label
    {
        get => (string)GetValue(LabelProperty);
        set => SetValue(LabelProperty, value);
    }

    public string Description
    {
        get => (string)GetValue(DescriptionProperty);
        set => SetValue(DescriptionProperty, value);
    }

    public string Error
    {
        get => (string)GetValue(ErrorProperty);
        set => SetValue(ErrorProperty, value);
    }

    public SelfUIControlSize Size
    {
        get => (SelfUIControlSize)GetValue(SizeProperty);
        set => SetValue(SizeProperty, value);
    }

    private void OnInputToggled(object sender, RoutedEventArgs args)
    {
        if (isSynchronizing) return;
        isSynchronizing = true;
        SetValue(IsOnProperty, InputSwitch.IsOn);
        isSynchronizing = false;
    }

    private void SynchronizeIsOn()
    {
        if (InputSwitch is null || InputSwitch.IsOn == IsOn) return;
        isSynchronizing = true;
        InputSwitch.IsOn = IsOn;
        isSynchronizing = false;
    }

    private void ApplyPresentation()
    {
        if (InputSwitch is null) return;

        var colors = SelfUITheme.Current.Colors;
        var fontSize = Size switch
        {
            SelfUIControlSize.Small => SelfUITokens.FontSmall,
            SelfUIControlSize.Large => SelfUITokens.FontLarge,
            _ => SelfUITokens.FontUi,
        };

        LabelText.Text = Label;
        LabelText.FontSize = fontSize;
        LabelText.Foreground = SelfUITheme.Brush(colors.Ink);
        InputSwitch.MinHeight = SelfUITokens.SizeTouchTarget;

        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Description;
        HelperText.Text = helper ?? string.Empty;
        HelperText.Visibility = string.IsNullOrWhiteSpace(helper) ? Visibility.Collapsed : Visibility.Visible;
        HelperText.FontSize = SelfUITokens.FontSmall;
        HelperText.Foreground = SelfUITheme.Brush(string.IsNullOrWhiteSpace(Error) ? colors.Muted : colors.Danger);
        AutomationProperties.SetLiveSetting(HelperText, AutomationLiveSetting.Polite);
        AutomationProperties.SetName(InputSwitch, Label);
        AutomationProperties.SetHelpText(InputSwitch, helper ?? string.Empty);
        SynchronizeIsOn();
    }
}
