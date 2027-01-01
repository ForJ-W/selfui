using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

// ComboBox can recycle item containers; reset both enabled and disabled cases.
public sealed partial class SelfUIOptionComboBox : ComboBox
{
    protected override void PrepareContainerForItemOverride(DependencyObject element, object item)
    {
        base.PrepareContainerForItemOverride(element, item);
        if (element is ComboBoxItem container)
        {
            var option = container.Tag as SelfUISelectOption ?? item as SelfUISelectOption;
            if (option is not null) container.IsEnabled = !option.Disabled;
        }
    }
}

/// <summary>
/// A native WinUI ComboBox with a SelfUI label, placeholder, state and helper
/// presentation. The dropdown is owned by the platform control.
/// </summary>
public sealed partial class SelfUISelect : UserControl
{
    public static readonly DependencyProperty OptionsProperty = DependencyProperty.Register(
        nameof(Options),
        typeof(IList<SelfUISelectOption>),
        typeof(SelfUISelect),
        new PropertyMetadata(null, OnVisualPropertyChanged));

    public static readonly DependencyProperty SelectedValueProperty = DependencyProperty.Register(
        nameof(SelectedValue),
        typeof(string),
        typeof(SelfUISelect),
        new PropertyMetadata(string.Empty, OnSelectedValueChanged));

    public static readonly DependencyProperty LabelProperty = DependencyProperty.Register(
        nameof(Label),
        typeof(string),
        typeof(SelfUISelect),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty PlaceholderTextProperty = DependencyProperty.Register(
        nameof(PlaceholderText),
        typeof(string),
        typeof(SelfUISelect),
        new PropertyMetadata("请选择", OnVisualPropertyChanged));

    public static readonly DependencyProperty DescriptionProperty = DependencyProperty.Register(
        nameof(Description),
        typeof(string),
        typeof(SelfUISelect),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty ErrorProperty = DependencyProperty.Register(
        nameof(Error),
        typeof(string),
        typeof(SelfUISelect),
        new PropertyMetadata(string.Empty, OnVisualPropertyChanged));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size),
        typeof(SelfUIControlSize),
        typeof(SelfUISelect),
        new PropertyMetadata(SelfUIControlSize.Default, OnVisualPropertyChanged));

    private bool isSynchronizingSelection;
    private bool? lastThemeIsDark;
    private IList<SelfUISelectOption>? lastOptionsRef;
    private List<(string Value, string Label, bool Disabled)>? lastOptionsSnapshot;

    private static void OnSelectedValueChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        var control = (SelfUISelect)dependencyObject;
        control.SynchronizeSelection();
        control.ApplyPresentation();
    }

    private static void OnVisualPropertyChanged(DependencyObject dependencyObject, DependencyPropertyChangedEventArgs args)
    {
        ((SelfUISelect)dependencyObject).ApplyPresentation();
    }

    public SelfUISelect()
    {
        InitializeComponent();
        Loaded += (_, _) => ApplyPresentation();
        ApplyPresentation();
    }

    public event EventHandler? ValueChanged;

    public IList<SelfUISelectOption>? Options
    {
        get => (IList<SelfUISelectOption>?)GetValue(OptionsProperty);
        set => SetValue(OptionsProperty, value);
    }

    public string SelectedValue
    {
        get => (string)GetValue(SelectedValueProperty);
        set => SetValue(SelectedValueProperty, value);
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

    private void OnIsEnabledChanged(object sender, DependencyPropertyChangedEventArgs args)
    {
        ApplyPresentation();
    }

    private void OnSelectionChanged(object sender, SelectionChangedEventArgs args)
    {
        if (isSynchronizingSelection) return;

        var selectedOption = (InputSelect.SelectedItem as ComboBoxItem)?.Tag as SelfUISelectOption
            ?? InputSelect.SelectedItem as SelfUISelectOption;
        if (selectedOption is { Disabled: true }) { SynchronizeSelection(); return; }
        var next = selectedOption?.Value ?? string.Empty;
        if (SelectedValue == next) return;

        SetValue(SelectedValueProperty, next);
        ValueChanged?.Invoke(this, EventArgs.Empty);
    }

    private void SyncItems()
    {
        var current = Options;
        var count = current?.Count ?? 0;
        if (ReferenceEquals(lastOptionsRef, current) && lastOptionsSnapshot is not null && lastOptionsSnapshot.Count == count)
        {
            var unchanged = true;
            for (var i = 0; i < count; i++)
            {
                var opt = current![i];
                var prev = lastOptionsSnapshot[i];
                if (prev.Value != opt.Value || prev.Label != opt.Label || prev.Disabled != opt.Disabled)
                {
                    unchanged = false;
                    break;
                }
            }
            if (unchanged) return;
        }

        var snapshot = new List<(string Value, string Label, bool Disabled)>(count);
        isSynchronizingSelection = true;
        InputSelect.Items.Clear();
        if (current is not null)
        {
            foreach (var option in current)
            {
                snapshot.Add((option.Value, option.Label, option.Disabled));
                InputSelect.Items.Add(new ComboBoxItem
                {
                    Content = option.Label,
                    Tag = option,
                    IsEnabled = !option.Disabled,
                });
            }
        }
        lastOptionsRef = current;
        lastOptionsSnapshot = snapshot;
        isSynchronizingSelection = false;
    }

    private void SynchronizeSelection()
    {
        if (InputSelect is null || isSynchronizingSelection) return;

        ComboBoxItem? match = null;
        foreach (var item in InputSelect.Items)
        {
            if (item is ComboBoxItem ci && ci.Tag is SelfUISelectOption opt && opt.Value == SelectedValue)
            {
                match = ci;
                break;
            }
        }
        if (ReferenceEquals(InputSelect.SelectedItem, match)) return;

        isSynchronizingSelection = true;
        InputSelect.SelectedItem = match;
        isSynchronizingSelection = false;
    }

    public void RefreshTheme() => ApplyPresentation();

    private void ApplyPresentation()
    {
        if (InputSelect is null) return;

        var theme = SelfUITheme.Current;
        var colors = theme.Colors;
        var themeChanged = lastThemeIsDark != theme.IsDark;
        lastThemeIsDark = theme.IsDark;
        var (height, fontSize, horizontalPadding, verticalPadding) = Size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d, 4d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d, 10d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d, 8d),
        };

        SyncItems();

        LabelText.Text = Label;
        LabelText.Visibility = string.IsNullOrWhiteSpace(Label) ? Visibility.Collapsed : Visibility.Visible;
        LabelText.FontSize = SelfUITokens.FontLabel;
        LabelText.Foreground = SelfUITheme.Brush(IsEnabled ? colors.Ink : colors.Muted);
        InputSelect.PlaceholderText = PlaceholderText;
        HorizontalAlignment = HorizontalAlignment.Stretch;
        InputSelect.HorizontalAlignment = HorizontalAlignment.Stretch;
        var invalid = !string.IsNullOrWhiteSpace(Error);
        SelfUIControlStyles.StyleComboBox(InputSelect, theme, Size, invalid);
        if (themeChanged)
        {
            var targetTheme = theme.IsDark ? ElementTheme.Dark : ElementTheme.Light;
            InputSelect.RequestedTheme = ElementTheme.Default;
            InputSelect.RequestedTheme = targetTheme;
        }

        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Description;
        HelperText.Text = helper ?? string.Empty;
        HelperText.Visibility = string.IsNullOrWhiteSpace(helper) ? Visibility.Collapsed : Visibility.Visible;
        HelperText.FontSize = SelfUITokens.FontSmall;
        HelperText.Foreground = SelfUITheme.Brush(string.IsNullOrWhiteSpace(Error) ? colors.Muted : colors.Danger);
        AutomationProperties.SetLiveSetting(HelperText, AutomationLiveSetting.Polite);
        AutomationProperties.SetName(InputSelect, Label);
        AutomationProperties.SetHelpText(InputSelect, helper ?? string.Empty);
        AutomationProperties.SetItemStatus(InputSelect, string.IsNullOrWhiteSpace(Error) ? string.Empty : "Invalid");
        SynchronizeSelection();
    }
}
