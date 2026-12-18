using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.Storage;
using Windows.Storage.Pickers;
using Windows.UI;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native labelled field wrapper.</summary>
public sealed class SelfUIField : SelfUIBaseControl
{
    public SelfUIField() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string? Hint { get; set; }
    public string? Error { get; set; }
    public bool Required { get; set; }
    public FrameworkElement? Child { get; set; }

    protected override void Build()
    {
        Root.Children.Add(MakeText(Required ? $"{Label} *" : Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        if (Child is not null) Root.Children.Add(Child);
        var helper = Error ?? Hint;
        if (!string.IsNullOrWhiteSpace(helper))
        {
            Root.Children.Add(MakeText(helper, SelfUITokens.FontSmall, SelfUITokens.WeightUi, string.IsNullOrWhiteSpace(Error) ? Theme.Colors.MutedBrush : Theme.Colors.DangerBrush));
        }
    }
}

/// <summary>Bare native text input for custom field compositions.</summary>
public sealed class SelfUIInput : SelfUIBaseControl
{
    private readonly TextBox input = new() { MinHeight = SelfUITokens.SizeControlDefault };
    private bool synchronizing;
    public SelfUIInput()
    {
        input.TextChanged += (_, _) => { if (!synchronizing) ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }

    public event EventHandler? ValueChanged;
    public string Value { get => input.Text; set { synchronizing = true; input.Text = value; synchronizing = false; } }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    public bool IsReadOnly { get => input.IsReadOnly; set => input.IsReadOnly = value; }
    public bool IsEnabledValue { get => input.IsEnabled; set => input.IsEnabled = value; }

    protected override void Build()
    {
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native checkbox with optional visible label.</summary>
public sealed class SelfUICheckbox : SelfUIBaseControl
{
    private readonly CheckBox check = new() { MinHeight = SelfUITokens.SizeTouchTarget };
    public SelfUICheckbox()
    {
        check.Checked += (_, _) => CheckedChanged?.Invoke(this, EventArgs.Empty);
        check.Unchecked += (_, _) => CheckedChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? CheckedChanged;
    public bool Checked { get => check.IsChecked == true; set => check.IsChecked = value; }
    public bool IsIndeterminate { get => check.IsChecked is null; set { check.IsThreeState = value; if (value) check.IsChecked = null; } }
    public string Label { get => check.Content?.ToString() ?? string.Empty; set => check.Content = value; }
    public bool IsEnabledValue { get => check.IsEnabled; set => check.IsEnabled = value; }
    protected override void Build() { if (!Root.Children.Contains(check)) Root.Children.Add(check); }
}

/// <summary>Native multi-select checkbox group.</summary>
public sealed class SelfUICheckboxGroup : SelfUIBaseControl
{
    public SelfUICheckboxGroup() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Error { get; set; }
    public IList<SelfUICheckboxOption> Options { get; } = new List<SelfUICheckboxOption>();
    public ISet<string> SelectedValues { get; } = new HashSet<string>();
    public event EventHandler? SelectionChanged;

    protected override void Build()
    {
        Root.Children.Add(MakeText(Label, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Description)) Root.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var option in Options)
        {
            var row = new StackPanel { Spacing = 1 };
            var checkbox = new CheckBox
            {
                Content = option.Label,
                IsChecked = SelectedValues.Contains(option.Value),
                IsEnabled = !option.Disabled,
                MinHeight = SelfUITokens.SizeTouchTarget,
            };
            checkbox.Checked += (_, _) => Toggle(option.Value, true);
            checkbox.Unchecked += (_, _) => Toggle(option.Value, false);
            row.Children.Add(checkbox);
            if (!string.IsNullOrWhiteSpace(option.Description)) row.Children.Add(MakeText(option.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Root.Children.Add(row);
        }
        if (!string.IsNullOrWhiteSpace(Error)) Root.Children.Add(MakeText(Error, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush));
    }

    private void Toggle(string value, bool selected)
    {
        if (selected) SelectedValues.Add(value); else SelectedValues.Remove(value);
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }
}

/// <summary>Native radio group.</summary>
public sealed class SelfUIRadioGroup : SelfUIBaseControl
{
    private readonly string groupName = $"selfui-radio-{Guid.NewGuid():N}";
    public SelfUIRadioGroup() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Error { get; set; }
    public IList<SelfUIRadioOption> Options { get; } = new List<SelfUIRadioOption>();
    public string? SelectedValue { get; set; }
    public event EventHandler? SelectionChanged;

    protected override void Build()
    {
        Root.Children.Add(MakeText(Label, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Description)) Root.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var option in Options)
        {
            var radio = new RadioButton
            {
                Content = option.Label,
                GroupName = groupName,
                IsChecked = option.Value == SelectedValue,
                IsEnabled = !option.Disabled,
                MinHeight = SelfUITokens.SizeTouchTarget,
            };
            radio.Checked += (_, _) => { SelectedValue = option.Value; SelectionChanged?.Invoke(this, EventArgs.Empty); };
            Root.Children.Add(radio);
            if (!string.IsNullOrWhiteSpace(option.Description)) Root.Children.Add(MakeText(option.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }
        if (!string.IsNullOrWhiteSpace(Error)) Root.Children.Add(MakeText(Error, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush));
    }
}

/// <summary>Native range slider.</summary>
public sealed class SelfUISlider : SelfUIBaseControl
{
    private readonly Slider slider = new() { Minimum = 0, Maximum = 100, StepFrequency = 1 };
    public SelfUISlider()
    {
        slider.ValueChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public double Value { get => slider.Value; set => slider.Value = Math.Clamp(value, slider.Minimum, slider.Maximum); }
    public double Minimum { get => slider.Minimum; set => slider.Minimum = value; }
    public double Maximum { get => slider.Maximum; set => slider.Maximum = value; }
    public double Step { get => slider.StepFrequency; set => slider.StepFrequency = value; }
    public string? Label { get; set; }
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (!Root.Children.Contains(slider)) Root.Children.Add(slider);
    }
}

/// <summary>Native numeric text field.</summary>
public sealed class SelfUINumberField : SelfUIBaseControl
{
    private readonly TextBox input = new();
    public SelfUINumberField()
    {
        input.TextChanged += (_, _) =>
        {
            NumericValue = double.TryParse(input.Text, out var parsed) ? parsed : null;
            ValueChanged?.Invoke(this, EventArgs.Empty);
        };
        Build();
    }
    public event EventHandler? ValueChanged;
    public double? NumericValue { get; private set; }
    public string? Label { get; set; }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public double? Minimum { get; set; }
    public double? Maximum { get; set; }
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native search field.</summary>
public sealed class SelfUISearchField : SelfUIBaseControl
{
    private readonly AutoSuggestBox input = new() { QueryIcon = new SymbolIcon(Symbol.Find), MinHeight = SelfUITokens.SizeTouchTarget };
    public SelfUISearchField()
    {
        input.TextChanged += (_, args) => { if (args.Reason == AutoSuggestionBoxTextChangeReason.UserInput) ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Text; set => input.Text = value; }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    protected override void Build() { if (!Root.Children.Contains(input)) Root.Children.Add(input); }
}

/// <summary>Native multiline text area.</summary>
public sealed class SelfUITextarea : SelfUIBaseControl
{
    private readonly TextBox input = new() { AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MinHeight = 112 };
    public SelfUITextarea()
    {
        input.TextChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Text; set => input.Text = value; }
    public string? Label { get; set; }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public bool IsReadOnly { get => input.IsReadOnly; set => input.IsReadOnly = value; }
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native plain-text code editor.</summary>
public sealed class SelfUICodeEditor : SelfUIBaseControl
{
    private readonly TextBox input = new()
    {
        AcceptsReturn = true,
        TextWrapping = TextWrapping.NoWrap,
        FontFamily = new FontFamily("Consolas"),
        MinHeight = 260,
    };
    public SelfUICodeEditor()
    {
        input.TextChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Text; set => input.Text = value; }
    protected override void Build() { if (!Root.Children.Contains(input)) Root.Children.Add(input); }
}

/// <summary>Native token entry with removable chips.</summary>
public sealed class SelfUITagInput : SelfUIBaseControl
{
    public SelfUITagInput() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string PlaceholderText { get; set; } = "输入后按回车添加";
    public IList<string> Values { get; } = new List<string>();
    public int? Maximum { get; set; }
    public event EventHandler? ValuesChanged;

    protected override void Build()
    {
        Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        var tags = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        foreach (var value in Values.ToArray())
        {
            var tag = new SelfUITag { Text = value, CanRemove = true };
            tag.Removed += (_, _) => { Values.Remove(value); ValuesChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            tags.Children.Add(tag);
        }
        Root.Children.Add(tags);
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceXs };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var input = new TextBox { PlaceholderText = PlaceholderText, IsEnabled = Maximum is null || Values.Count < Maximum };
        var add = new Button { Content = "添加", MinHeight = SelfUITokens.SizeTouchTarget };
        void AddValue()
        {
            var value = input.Text.Trim();
            if (value.Length == 0 || Values.Contains(value) || Maximum is not null && Values.Count >= Maximum) return;
            Values.Add(value);
            ValuesChanged?.Invoke(this, EventArgs.Empty);
            Refresh();
        }
        input.KeyDown += (_, args) => { if (args.Key == Windows.System.VirtualKey.Enter) { AddValue(); args.Handled = true; } };
        add.Click += (_, _) => AddValue();
        row.Children.Add(input);
        Grid.SetColumn(add, 1);
        row.Children.Add(add);
        Root.Children.Add(row);
    }
}

/// <summary>Native autocomplete backed by AutoSuggestBox.</summary>
public sealed class SelfUIAutocomplete : SelfUIBaseControl
{
    private readonly AutoSuggestBox input = new() { MinHeight = SelfUITokens.SizeTouchTarget };
    public SelfUIAutocomplete()
    {
        input.TextChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        input.SuggestionChosen += (_, args) => { if (args.SelectedItem is string value) { input.Text = value; OptionSelected?.Invoke(this, value); } };
        Build();
    }
    public event EventHandler? ValueChanged;
    public event EventHandler<string>? OptionSelected;
    public string Value { get => input.Text; set => input.Text = value; }
    public string? Label { get; set; }
    public string? PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public IList<SelfUIAutocompleteOption> Options { get; } = new List<SelfUIAutocompleteOption>();
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        input.ItemsSource = Options.Where(option => !option.Disabled).Select(option => option.Value).ToList();
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native selected-file list.</summary>
public sealed class SelfUISelectedFiles : SelfUIBaseControl
{
    public SelfUISelectedFiles() => Refresh();
    public IList<SelfUISelectedFile> Files { get; } = new List<SelfUISelectedFile>();
    public event EventHandler<int>? RemoveRequested;
    protected override void Build()
    {
        foreach (var (file, index) in Files.Select((value, index) => (value, index)))
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 2 };
            copy.Children.Add(MakeText(file.Name, SelfUITokens.FontUi));
            copy.Children.Add(MakeText($"{Math.Max(1, file.SizeBytes / 1024)} KB", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            var remove = new Button { Content = "移除", MinHeight = 36 };
            remove.Click += (_, _) => RemoveRequested?.Invoke(this, index);
            Grid.SetColumn(remove, 1);
            row.Children.Add(copy);
            row.Children.Add(remove);
            Root.Children.Add(row);
        }
    }
}

/// <summary>Native file picker entry point and picker helper.</summary>
public sealed class SelfUIFilePicker : SelfUIBaseControl
{
    public SelfUIFilePicker() => Refresh();
    public string Label { get; set; } = "选择文件";
    public event EventHandler? PickerRequested;

    public static async Task<IReadOnlyList<StorageFile>> PickFilesAsync(Window window, bool multiple = true, IReadOnlyList<string>? fileTypeFilter = null)
    {
        var picker = new FileOpenPicker { SuggestedStartLocation = PickerLocationId.DocumentsLibrary };
        if (fileTypeFilter is null || fileTypeFilter.Count == 0) picker.FileTypeFilter.Add("*"); else foreach (var extension in fileTypeFilter) picker.FileTypeFilter.Add(extension);
        WinRT.Interop.InitializeWithWindow.Initialize(picker, WinRT.Interop.WindowNative.GetWindowHandle(window));
        return multiple ? await picker.PickMultipleFilesAsync() : new[] { await picker.PickSingleFileAsync() }.Where(file => file is not null).Cast<StorageFile>().ToArray();
    }

    protected override void Build()
    {
        var button = new Button { Content = Label, MinHeight = SelfUITokens.SizeTouchTarget };
        button.Click += (_, _) => PickerRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native drag-and-drop file target.</summary>
public sealed class SelfUIFileDropzone : SelfUIBaseControl
{
    public SelfUIFileDropzone() => Refresh();
    public string Title { get; set; } = "选择或拖入文件";
    public string Description { get; set; } = "PDF、图片、文本或其他文档";
    public event EventHandler<IReadOnlyList<StorageFile>>? FilesDropped;
    protected override void Build()
    {
        var border = new Border
        {
            MinHeight = 132,
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineStrongBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Padding = new Thickness(SelfUITokens.SpaceXl),
            Child = new StackPanel
            {
                Spacing = SelfUITokens.SpaceXs,
                Children = { MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel), MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush) },
            },
        };
        border.AllowDrop = true;
        border.DragOver += (_, args) => { args.AcceptedOperation = Windows.ApplicationModel.DataTransfer.DataPackageOperation.Copy; };
        border.Drop += async (_, args) =>
        {
            if (!args.DataView.Contains(Windows.ApplicationModel.DataTransfer.StandardDataFormats.StorageItems)) return;
            var items = await args.DataView.GetStorageItemsAsync();
            FilesDropped?.Invoke(this, items.OfType<StorageFile>().ToArray());
        };
        Root.Children.Add(border);
    }
}

/// <summary>Native color swatches.</summary>
public sealed class SelfUIColorSwatchGroup : SelfUIBaseControl
{
    public SelfUIColorSwatchGroup() => Refresh();
    public string Label { get; set; } = "颜色选择";
    public string? SelectedValue { get; set; }
    public IList<SelfUIColorOption> Options { get; } = new List<SelfUIColorOption>();
    public event EventHandler? SelectionChanged;
    protected override void Build()
    {
        Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        foreach (var option in Options)
        {
            var button = new Button
            {
                Width = SelfUITokens.SizeTouchTarget,
                Height = SelfUITokens.SizeTouchTarget,
                Padding = new Thickness(2),
                Background = null,
                BorderThickness = new Thickness(option.Value == SelectedValue ? 3 : 1),
                BorderBrush = option.Value == SelectedValue ? Theme.Colors.InkBrush : Theme.Colors.LineBrush,
                IsEnabled = !option.Disabled,
                Content = new Border { Width = 28, Height = 28, CornerRadius = new CornerRadius(14), Background = new SolidColorBrush(option.Color) },
            };
            AutomationProperties.SetName(button, option.Label);
            button.Click += (_, _) => { SelectedValue = option.Value; SelectionChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            row.Children.Add(button);
        }
        Root.Children.Add(row);
    }
}

/// <summary>Native theme toggle.</summary>
public sealed class SelfUIThemeModeButton : SelfUIBaseControl
{
    public SelfUIThemeModeButton() => Refresh();
    public bool Dark { get; set; }
    public event EventHandler? ToggleRequested;
    protected override void Build()
    {
        var button = new Button { Content = Dark ? "浅色模式" : "深色模式", MinHeight = SelfUITokens.SizeTouchTarget };
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native calendar date field.</summary>
public sealed class SelfUIDateField : SelfUIBaseControl
{
    private readonly CalendarDatePicker picker = new() { MinHeight = SelfUITokens.SizeTouchTarget };
    public SelfUIDateField()
    {
        picker.DateChanged += (_, _) => { ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? ValueChanged;
    public string? Label { get; set; }
    public DateTimeOffset? Value { get => picker.Date; set => picker.Date = value; }
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        if (!Root.Children.Contains(picker)) Root.Children.Add(picker);
    }
}
