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
    private bool? lastThemeIsDark;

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
        Loaded += (_, _) => ApplyPresentation();
        IsEnabledChanged += (_, _) => ApplyPresentation();
        ApplyPresentation();
    }

    public event EventHandler? Toggled;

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
        Toggled?.Invoke(this, EventArgs.Empty);
    }

    private void SynchronizeIsOn()
    {
        if (InputSwitch is null || InputSwitch.IsOn == IsOn) return;
        isSynchronizing = true;
        InputSwitch.IsOn = IsOn;
        isSynchronizing = false;
    }

    public void RefreshTheme() => ApplyPresentation();

    private void ApplyPresentation()
    {
        if (InputSwitch is null) return;

        var theme = SelfUIBaseControl.FindAgentAncestor(this) ? SelfUITheme.CurrentAgent : SelfUITheme.Current;
        var colors = theme.Colors;
        var themeChanged = lastThemeIsDark != theme.IsDark;
        lastThemeIsDark = theme.IsDark;
        var fontSize = Size switch
        {
            SelfUIControlSize.Small => SelfUITokens.FontSmall,
            SelfUIControlSize.Large => SelfUITokens.FontLarge,
            _ => SelfUITokens.FontUi,
        };

        LabelText.Text = Label;
        LabelText.FontSize = fontSize;
        LabelText.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);
        LabelText.Visibility = string.IsNullOrWhiteSpace(Label) ? Visibility.Collapsed : Visibility.Visible;
        InputSwitch.MinHeight = 32;
        InputSwitch.OnContent = string.Empty;
        InputSwitch.OffContent = string.Empty;
        var onHover = theme.IsDark
            ? global::Windows.UI.Color.FromArgb(0xFF, 0xD9, 0xDD, 0xE3)
            : global::Windows.UI.Color.FromArgb(0xFF, 0x36, 0x3E, 0x48);
        var onPressed = theme.IsDark
            ? global::Windows.UI.Color.FromArgb(0xFF, 0xC4, 0xC9, 0xD1)
            : global::Windows.UI.Color.FromArgb(0xFF, 0x11, 0x14, 0x18);
        var offHover = theme.IsDark
            ? global::Windows.UI.Color.FromArgb(0xFF, 0x2B, 0x2B, 0x2B)
            : global::Windows.UI.Color.FromArgb(0xFF, 0xE8, 0xED, 0xF2);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOn", colors.Accent);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOnPointerOver", onHover);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOnPressed", onPressed);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOnDisabled", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOn", colors.Accent);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOnPointerOver", onHover);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOnDisabled", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOn", colors.OnAccent);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOnPointerOver", colors.OnAccent);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOnPressed", colors.OnAccent);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOnDisabled", colors.Surface);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOff", colors.Surface);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOffPointerOver", offHover);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchFillOffDisabled", colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOff", colors.LineStrong);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOffPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchStrokeOffDisabled", colors.LineStrong);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOff", colors.Muted);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOffPointerOver", colors.Ink);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchKnobFillOffDisabled", colors.Surface);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchOuterBorderStrokeDisabled", colors.LineStrong);
        SelfUITheme.SetResourceBrush(InputSwitch.Resources, "ToggleSwitchContainerBackground", Microsoft.UI.Colors.Transparent);

        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Description;
        HelperText.Text = helper ?? string.Empty;
        HelperText.Visibility = string.IsNullOrWhiteSpace(helper) ? Visibility.Collapsed : Visibility.Visible;
        HelperText.FontSize = SelfUITokens.FontSmall;
        HelperText.Foreground = SelfUITheme.Brush(string.IsNullOrWhiteSpace(Error) ? colors.Muted : colors.Danger);
        AutomationProperties.SetLiveSetting(HelperText, AutomationLiveSetting.Polite);
        AutomationProperties.SetName(InputSwitch, Label);
        AutomationProperties.SetHelpText(InputSwitch, helper ?? string.Empty);
        SynchronizeIsOn();
        if (IsEnabled || themeChanged)
        {
            ClearDisabledTrackRecursive(InputSwitch);
        }
        if (themeChanged)
        {
            var targetTheme = theme.IsDark ? ElementTheme.Dark : ElementTheme.Light;
            InputSwitch.RequestedTheme = ElementTheme.Default;
            InputSwitch.RequestedTheme = targetTheme;
        }
        if (InputSwitch.IsLoaded)
        {
            VisualStateManager.GoToState(InputSwitch, IsEnabled ? "Normal" : "Disabled", false);
            VisualStateManager.GoToState(InputSwitch, IsOn ? "On" : "Off", false);
        }
        EnsureDisabledTrackVisible();
    }

    private void ClearDisabledTrackRecursive(DependencyObject parent)
    {
        var count = VisualTreeHelper.GetChildrenCount(parent);
        for (var i = 0; i < count; i++)
        {
            var child = VisualTreeHelper.GetChild(parent, i);
            if (child is Microsoft.UI.Xaml.Shapes.Rectangle rect && (rect.Name == "OuterBorder" || rect.Width >= 32))
            {
                rect.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.FillProperty);
                rect.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.StrokeProperty);
                rect.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.StrokeThicknessProperty);
            }
            else if (child is Border border && border.Name == "SwitchKnobBounds")
            {
                border.ClearValue(Border.BackgroundProperty);
                border.ClearValue(Border.BorderBrushProperty);
                border.ClearValue(Border.BorderThicknessProperty);
            }
            else if (child is Microsoft.UI.Xaml.Shapes.Ellipse ellipse)
            {
                ellipse.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.FillProperty);
                ellipse.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.StrokeProperty);
                ellipse.ClearValue(Microsoft.UI.Xaml.Shapes.Shape.StrokeThicknessProperty);
            }
            ClearDisabledTrackRecursive(child);
        }
    }

    private void EnsureDisabledTrackVisible()
    {
        if (IsEnabled || !IsLoaded) return;
        ApplyDisabledTrackRecursive(InputSwitch);
    }

    private void ApplyDisabledTrackRecursive(DependencyObject parent)
    {
        var colors = SelfUITheme.Current.Colors;
        var count = VisualTreeHelper.GetChildrenCount(parent);
        for (var i = 0; i < count; i++)
        {
            var child = VisualTreeHelper.GetChild(parent, i);
            if (child is Microsoft.UI.Xaml.Shapes.Rectangle rect && (rect.Name == "OuterBorder" || rect.Width >= 32))
            {
                rect.Fill = SelfUITheme.Brush(IsOn ? colors.AccentSoft : colors.SurfaceSoft);
                rect.Stroke = SelfUITheme.Brush(IsOn ? colors.AccentSoft : colors.LineStrong);
                rect.StrokeThickness = 1;
            }
            else if (child is Border border && border.Name == "SwitchKnobBounds")
            {
                border.Background = SelfUITheme.Brush(IsOn ? colors.AccentSoft : colors.SurfaceSoft);
                border.BorderBrush = SelfUITheme.Brush(IsOn ? colors.AccentSoft : colors.LineStrong);
                border.BorderThickness = new Thickness(1);
            }
            else if (child is Microsoft.UI.Xaml.Shapes.Ellipse ellipse)
            {
                ellipse.Fill = SelfUITheme.Brush(colors.Surface);
                ellipse.Stroke = SelfUITheme.Brush(colors.LineStrong);
                ellipse.StrokeThickness = 1;
            }
            ApplyDisabledTrackRecursive(child);
        }
    }
}
