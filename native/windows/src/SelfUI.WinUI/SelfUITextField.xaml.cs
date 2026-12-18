using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>
/// A native WinUI TextBox with a visible label, description and validation
/// presentation. Accessibility metadata is kept in sync with the visual state.
/// </summary>
public sealed partial class SelfUITextField : UserControl
{
    public static readonly DependencyProperty TextProperty = DependencyProperty.Register(
        nameof(Text),
        typeof(string),
        typeof(SelfUITextField),
        new PropertyMetadata(string.Empty, OnTextPropertyChanged));

    public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
        nameof(Label),
        typeof(string),
        typeof(SelfUITextField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty PlaceholderTextProperty = DependencyProperty.Register(
        nameof(PlaceholderText),
        typeof(string),
        typeof(SelfUITextField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty DescriptionProperty = DependencyProperty.Register(
        nameof(Description),
        typeof(string),
        typeof(SelfUITextField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty ErrorProperty = DependencyProperty.Register(
        nameof(Error),
        typeof(string),
        typeof(SelfUITextField),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size),
        typeof(SelfUIControlSize),
        typeof(SelfUITextField),
        new PropertyMetadata(SelfUIControlSize.Default, OnVisualPropertyChanged));

    public static readonly DependencyProperty IsReadOnlyProperty = DependencyProperty.Register(
        nameof(IsReadOnly),
        typeof(bool),
        typeof(SelfUITextField),
        new PropertyMetadata(false, OnVisualPropertyChanged));

    public static readonly DependencyProperty IsRequiredProperty = DependencyProperty.Register(
        nameof(IsRequired),
        typeof(bool),
        typeof(SelfUITextField),
        new PropertyMetadata(false, OnVisualPropertyChanged));

    private bool isSynchronizingText;
    private bool isFocused;

    private static void OnTextPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        var field = (SelfUITextField)dependencyObject;
        field.SynchronizeText();
        field.ApplyPresentation();
    }

    private static void OnVisualPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        ((SelfUITextField)dependencyObject).ApplyPresentation();
    }

    public SelfUITextField()
    {
        InitializeComponent();
        Loaded += (_, _) => ApplyPresentation();
        IsEnabledChanged += (_, _) => ApplyPresentation();
        ApplyPresentation();
    }

    public string Text
    {
        get => (string)GetValue(TextProperty);
        set => SetValue(TextProperty, value);
    }

    public string Label
    {
        get => (string)GetValue(LabelProperty);
        set => SetValue(LabelProperty, value);
    }

    public string PlaceholderText
    {
        get => (string)GetValue(PlaceholderTextProperty);
        set => SetValue(PlaceholderTextProperty, value);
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

    public bool IsReadOnly
    {
        get => (bool)GetValue(IsReadOnlyProperty);
        set => SetValue(IsReadOnlyProperty, value);
    }

    public bool IsRequired
    {
        get => (bool)GetValue(IsRequiredProperty);
        set => SetValue(IsRequiredProperty, value);
    }

    private void OnInputTextChanged(object sender, TextChangedEventArgs args)
    {
        if (isSynchronizingText) return;
        isSynchronizingText = true;
        SetValue(TextProperty, InputBox.Text);
        isSynchronizingText = false;
    }

    private void OnInputFocusChanged(object sender, RoutedEventArgs args)
    {
        isFocused = InputBox.FocusState != FocusState.Unfocused;
        ApplyPresentation();
    }

    private void SynchronizeText()
    {
        if (InputBox is null || InputBox.Text == Text) return;
        isSynchronizingText = true;
        InputBox.Text = Text;
        isSynchronizingText = false;
    }

    private void ApplyPresentation()
    {
        if (InputBox is null) return;

        var colors = SelfUITheme.Current.Colors;
        var (height, fontSize, horizontalPadding, verticalPadding) = Size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d, 4d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d, 10d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d, 8d),
        };

        var invalid = !string.IsNullOrWhiteSpace(Error);
        LabelText.Text = IsRequired ? $"{Label} *" : Label;
        LabelText.Visibility = string.IsNullOrWhiteSpace(Label) ? Visibility.Collapsed : Visibility.Visible;
        LabelText.FontSize = SelfUITokens.FontLabel;
        LabelText.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);
        InputBox.PlaceholderText = PlaceholderText;
        InputBox.IsReadOnly = IsReadOnly;
        InputBox.MinHeight = height;
        InputBox.FontSize = fontSize;
        InputBox.Padding = new Thickness(horizontalPadding, verticalPadding, horizontalPadding, verticalPadding);
        InputBox.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        InputBox.Background = SelfUITheme.Brush(!IsEnabled || IsReadOnly ? colors.SurfaceSoft : colors.Surface);
        InputBox.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);
        SelfUIControlStyles.ApplyTextControlResources(InputBox.Resources, SelfUITheme.Current, !IsEnabled || IsReadOnly, invalid);
        InputBox.BorderThickness = new Thickness(SelfUITokens.BorderWidth);
        InputBox.BorderBrush = SelfUITheme.Brush(
            invalid
                ? colors.Danger
                : !IsEnabled
                    ? colors.Line
                    : isFocused
                        ? colors.Accent
                        : colors.LineStrong);

        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Description;
        HelperText.Text = helper ?? string.Empty;
        HelperText.Visibility = string.IsNullOrWhiteSpace(helper) ? Visibility.Collapsed : Visibility.Visible;
        HelperText.FontSize = SelfUITokens.FontSmall;
        HelperText.Foreground = SelfUITheme.Brush(string.IsNullOrWhiteSpace(Error) ? colors.Muted : colors.Danger);
        AutomationProperties.SetLiveSetting(HelperText, AutomationLiveSetting.Polite);
        AutomationProperties.SetName(InputBox, Label);
        AutomationProperties.SetHelpText(InputBox, helper ?? string.Empty);
        AutomationProperties.SetItemStatus(InputBox, string.IsNullOrWhiteSpace(Error) ? string.Empty : "Invalid");
        SynchronizeText();
    }
}
