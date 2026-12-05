using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>
/// A native WinUI CheckBox with SelfUI typography, helper text, validation and
/// programmatic indeterminate presentation.
/// </summary>
public sealed partial class SelfUICheckboxField : UserControl
{
    public static readonly DependencyProperty IsCheckedProperty = DependencyProperty.Register(
        nameof(IsChecked),
        typeof(bool),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(false, OnStateChanged));

    public static readonly DependencyProperty IsIndeterminateProperty = DependencyProperty.Register(
        nameof(IsIndeterminate),
        typeof(bool),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(false, OnStateChanged));

    public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
        nameof(Label),
        typeof(string),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty DescriptionProperty = DependencyProperty.Register(
        nameof(Description),
        typeof(string),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty ErrorProperty = DependencyProperty.Register(
        nameof(Error),
        typeof(string),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size),
        typeof(SelfUIControlSize),
        typeof(SelfUICheckboxField),
        new PropertyMetadata(SelfUIControlSize.Default, OnVisualPropertyChanged));

    private bool isSynchronizing;

    private static void OnStateChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        var control = (SelfUICheckboxField)dependencyObject;
        control.SynchronizeState();
        control.ApplyPresentation();
    }

    private static void OnVisualPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        ((SelfUICheckboxField)dependencyObject).ApplyPresentation();
    }

    public SelfUICheckboxField()
    {
        InitializeComponent();
        ApplyPresentation();
    }

    public event EventHandler? CheckedChanged;

    public bool IsChecked
    {
        get => (bool)GetValue(IsCheckedProperty);
        set => SetValue(IsCheckedProperty, value);
    }

    public bool IsIndeterminate
    {
        get => (bool)GetValue(IsIndeterminateProperty);
        set => SetValue(IsIndeterminateProperty, value);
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

    private void OnIsEnabledChanged(object sender, DependencyPropertyChangedEventArgs args)
    {
        ApplyPresentation();
    }

    private void OnInputClick(object sender, RoutedEventArgs args)
    {
        if (isSynchronizing) return;

        var next = IsIndeterminate || !IsChecked;
        isSynchronizing = true;
        SetValue(IsIndeterminateProperty, false);
        SetValue(IsCheckedProperty, next);
        isSynchronizing = false;
        SynchronizeState();
        ApplyPresentation();
        CheckedChanged?.Invoke(this, EventArgs.Empty);
    }

    private void SynchronizeState()
    {
        if (InputCheck is null || isSynchronizing) return;

        var desired = IsIndeterminate ? (bool?)null : IsChecked;
        InputCheck.IsThreeState = false;
        if (InputCheck.IsChecked != desired)
        {
            InputCheck.IsChecked = desired;
        }
    }

    private void ApplyPresentation()
    {
        if (InputCheck is null) return;

        var colors = SelfUITheme.Current.Colors;
        var fontSize = Size switch
        {
            SelfUIControlSize.Small => SelfUITokens.FontSmall,
            SelfUIControlSize.Large => SelfUITokens.FontLarge,
            _ => SelfUITokens.FontUi,
        };

        InputCheck.MinHeight = SelfUITokens.SizeTouchTarget;
        InputCheck.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);
        LabelText.Text = Label;
        LabelText.FontSize = fontSize;
        LabelText.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);

        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillChecked", colors.Accent);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillCheckedPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillCheckedPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillCheckedDisabled", colors.AccentSoft);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeChecked", colors.Accent);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeCheckedPointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeCheckedPressed", colors.AccentHover);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeUnchecked", colors.LineStrong);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeUncheckedPointerOver", colors.Accent);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillIndeterminate", colors.Accent);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundFillIndeterminatePointerOver", colors.AccentHover);
        SelfUITheme.SetResourceBrush(InputCheck.Resources, "CheckBoxCheckBackgroundStrokeIndeterminate", colors.Accent);

        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Description;
        HelperText.Text = helper ?? string.Empty;
        HelperText.Visibility = string.IsNullOrWhiteSpace(helper) ? Visibility.Collapsed : Visibility.Visible;
        HelperText.FontSize = SelfUITokens.FontSmall;
        HelperText.Foreground = SelfUITheme.Brush(string.IsNullOrWhiteSpace(Error) ? colors.Muted : colors.Danger);
        AutomationProperties.SetLiveSetting(HelperText, AutomationLiveSetting.Polite);
        AutomationProperties.SetName(InputCheck, Label);
        AutomationProperties.SetHelpText(InputCheck, helper ?? string.Empty);
        AutomationProperties.SetItemStatus(
            InputCheck,
            !string.IsNullOrWhiteSpace(Error)
                ? "Invalid"
                : IsIndeterminate
                    ? "Indeterminate"
                    : IsChecked
                        ? "Checked"
                        : "Unchecked");
        SynchronizeState();
    }
}
