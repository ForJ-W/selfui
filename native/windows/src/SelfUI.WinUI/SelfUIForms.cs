using Microsoft.UI;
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
        if (!string.IsNullOrWhiteSpace(Label))
        {
            Root.Children.Add(MakeText(Required ? $"{Label} *" : Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        }
        if (Child is TextBox textBox)
        {
            SelfUIControlStyles.StyleTextBox(textBox, Theme, SelfUIControlSize.Default, !string.IsNullOrWhiteSpace(Error), textBox.IsReadOnly);
        }
        if (Child is not null) Root.Children.Add(Child);
        var helper = !string.IsNullOrWhiteSpace(Error) ? Error : Hint;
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
    public bool IsReadOnly { get => input.IsReadOnly; set { input.IsReadOnly = value; SelfUIControlStyles.StyleTextBox(input, Theme, Size, false, value); } }
    public bool IsEnabledValue { get => input.IsEnabled; set { input.IsEnabled = value; SelfUIControlStyles.StyleTextBox(input, Theme, Size, false, input.IsReadOnly); } }

    protected override void Build()
    {
        SelfUIControlStyles.StyleTextBox(input, Theme, Size, false, input.IsReadOnly);
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native checkbox with optional visible label.</summary>
public sealed class SelfUICheckbox : SelfUIBaseControl
{
    private readonly CheckBox check = new() { MinHeight = 32 };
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
    public bool IsEnabledValue { get => check.IsEnabled; set { check.IsEnabled = value; SelfUIControlStyles.StyleCheckBox(check, Theme); } }
    protected override void Build()
    {
        SelfUIControlStyles.StyleCheckBox(check, Theme);
        if (!Root.Children.Contains(check)) Root.Children.Add(check);
    }
}

/// <summary>Native multi-select checkbox group.</summary>
public sealed class SelfUICheckboxGroup : SelfUIBaseControl
{
    public SelfUICheckboxGroup() => Refresh();
    public string Label { get; set; } = string.Empty;
    public bool Required { get; set; }
    public string? Description { get; set; }
    public string? Error { get; set; }
    public IList<SelfUICheckboxOption> Options { get; } = new List<SelfUICheckboxOption>();
    public ISet<string> SelectedValues { get; } = new HashSet<string>();
    public event EventHandler? SelectionChanged;

    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Description)) Root.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var option in Options)
        {
            var row = new StackPanel { Spacing = 1 };
            var checkbox = new CheckBox
            {
                Content = option.Label,
                IsChecked = SelectedValues.Contains(option.Value),
                IsEnabled = !option.Disabled,
            };
            SelfUIControlStyles.StyleCheckBox(checkbox, Theme);
            checkbox.Checked += (_, _) => Toggle(option.Value, true);
            checkbox.Unchecked += (_, _) => Toggle(option.Value, false);
            row.Children.Add(checkbox);
            if (!string.IsNullOrWhiteSpace(option.Description))
            {
                var desc = MakeText(option.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
                desc.Margin = new Thickness(28, 0, 0, 0);
                row.Children.Add(desc);
            }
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
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Description)) Root.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var option in Options)
        {
            var row = new StackPanel { Spacing = 1 };
            var radio = new RadioButton
            {
                Content = option.Label,
                GroupName = groupName,
                IsChecked = option.Value == SelectedValue,
                IsEnabled = !option.Disabled,
            };
            SelfUIControlStyles.StyleRadioButton(radio, Theme);
            radio.Checked += (_, _) => { SelectedValue = option.Value; SelectionChanged?.Invoke(this, EventArgs.Empty); };
            row.Children.Add(radio);
            if (!string.IsNullOrWhiteSpace(option.Description))
            {
                var desc = MakeText(option.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
                desc.Margin = new Thickness(28, 0, 0, 0);
                row.Children.Add(desc);
            }
            Root.Children.Add(row);
        }
        if (!string.IsNullOrWhiteSpace(Error)) Root.Children.Add(MakeText(Error, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush));
    }
}

/// <summary>Native range slider.</summary>
public sealed class SelfUISlider : SelfUIBaseControl
{
    private readonly Slider slider = new() { Minimum = 0, Maximum = 100, StepFrequency = 1 };
    private TextBlock? readout;
    public SelfUISlider()
    {
        slider.ValueChanged += (_, _) =>
        {
            if (readout is not null) readout.Text = $"{slider.Value:0}";
            ValueChanged?.Invoke(this, EventArgs.Empty);
        };
        Build();
    }
    public event EventHandler? ValueChanged;
    public double Value { get => slider.Value; set => slider.Value = Math.Clamp(value, slider.Minimum, slider.Maximum); }
    public double Minimum { get => slider.Minimum; set => slider.Minimum = value; }
    public double Maximum { get => slider.Maximum; set => slider.Maximum = value; }
    public double Step { get => slider.StepFrequency; set => slider.StepFrequency = value; }
    public string? Label { get; set; }
    public bool ShowValue { get; set; }
    protected override void Build()
    {
        SelfUIControlStyles.StyleSlider(slider, Theme);
        readout = null;
        if (ShowValue)
        {
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            header.Children.Add(MakeText(Label ?? string.Empty, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
            readout = MakeText($"{slider.Value:0}", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            Grid.SetColumn(readout, 1);
            header.Children.Add(readout);
            if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(header);
        }
        else if (!string.IsNullOrWhiteSpace(Label))
        {
            Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        }
        Root.Children.Add(slider);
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
    public double? Value
    {
        get => NumericValue;
        set
        {
            NumericValue = value;
            input.Text = value is { } v
                ? (Math.Abs(v % 1.0) < 1e-9 ? ((long)Math.Round(v)).ToString() : v.ToString(System.Globalization.CultureInfo.InvariantCulture))
                : string.Empty;
        }
    }
    public string? Label { get; set; }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public double? Minimum { get; set; }
    public double? Maximum { get; set; }
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        SelfUIControlStyles.StyleTextBox(input, Theme, Size);
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native search field.</summary>
public sealed class SelfUISearchField : SelfUIBaseControl
{
    private string _value = string.Empty;
    private string _placeholder = string.Empty;
    private TextBox? _activeInput;
    private bool _syncing;

    public SelfUISearchField() => Refresh();

    public event EventHandler? ValueChanged;
    public string Value
    {
        get => _value;
        set
        {
            var next = value ?? string.Empty;
            if (_value == next) return;
            _value = next;
            if (_activeInput is not null)
            {
                _syncing = true;
                try { _activeInput.Text = _value; }
                finally { _syncing = false; }
            }
        }
    }
    public string PlaceholderText
    {
        get => _placeholder;
        set
        {
            var next = value ?? string.Empty;
            if (_placeholder == next) return;
            _placeholder = next;
            if (_activeInput is not null)
            {
                _activeInput.PlaceholderText = _placeholder;
            }
        }
    }
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    protected override void Build()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        var (height, fontSize, hp) = Size switch
        {
            SelfUIControlSize.Small => (SelfUITokens.SizeControlSmall, SelfUITokens.FontSmall, 10d),
            SelfUIControlSize.Large => (SelfUITokens.SizeControlLarge, SelfUITokens.FontLarge, 14d),
            _ => (SelfUITokens.SizeControlDefault, SelfUITokens.FontUi, 12d),
        };
        var input = new TextBox
        {
            BorderThickness = new Thickness(0),
            MinHeight = 0,
            VerticalAlignment = VerticalAlignment.Center,
            Text = _value,
            PlaceholderText = _placeholder,
        };
        SelfUIControlStyles.StyleTransparentComposerTextBox(input, Theme);
        input.FontSize = fontSize;
        input.Padding = new Thickness(0);
        input.MinHeight = 0;
        input.TextChanged += (_, _) =>
        {
            if (_syncing) return;
            _value = input.Text;
            ValueChanged?.Invoke(this, EventArgs.Empty);
        };
        _activeInput = input;

        var row = new Grid { ColumnSpacing = 8, Padding = new Thickness(hp, 0, hp, 0) };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        var icon = SelfUIIcons.Create(SelfUIIconKind.Search, 14, Theme.Colors.MutedBrush);
        icon.VerticalAlignment = VerticalAlignment.Center;
        row.Children.Add(icon);
        Grid.SetColumn(input, 1);
        row.Children.Add(input);
        Root.Children.Add(new Border
        {
            MinHeight = height,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineStrongBrush,
            BorderThickness = new Thickness(SelfUITokens.BorderWidth),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Child = row,
        });
    }
}

/// <summary>Native multiline text area.</summary>
public sealed class SelfUITextarea : SelfUIBaseControl
{
    private readonly TextBox input = new() { AcceptsReturn = true, TextWrapping = TextWrapping.Wrap, MinHeight = 104 };
    public SelfUITextarea()
    {
        input.TextChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public TextBox InputBox => input;
    public string Value { get => input.Text; set => input.Text = value; }
    public string? Label { get; set; }
    public string PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public bool Monospace { get; set; }
    public int MaxLength { get => input.MaxLength; set => input.MaxLength = value; }
    public double EditorHeight { get; set; } = double.NaN;
    public bool IsReadOnly { get => input.IsReadOnly; set { input.IsReadOnly = value; ApplyInputStyle(); } }
    public void RefreshTheme() => ApplyInputStyle();
    private void ApplyInputStyle()
    {
        SelfUIControlStyles.StyleTextBox(input, Theme, SelfUIControlSize.Default, false, input.IsReadOnly);
        if (!double.IsNaN(EditorHeight))
        {
            input.Height = EditorHeight;
            input.MinHeight = EditorHeight;
        }
        else
        {
            input.MinHeight = 104;
        }
        if (Monospace)
        {
            input.FontFamily = MonoFontFamily;
            input.FontSize = SelfUITokens.FontSmall;
        }
        ScrollViewer.SetVerticalScrollBarVisibility(input, ScrollBarVisibility.Auto);
    }
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        ApplyInputStyle();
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
        MinHeight = 200,
    };
    public SelfUICodeEditor()
    {
        input.TextChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Text; set => input.Text = value; }
    protected override void Build()
    {
        SelfUIControlStyles.StyleTextBox(input, Theme);
        input.FontFamily = new FontFamily("Consolas");
        input.MinHeight = 200;
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
    }
}

/// <summary>Native token entry with removable chips.</summary>
public sealed class SelfUITagInput : SelfUIBaseControl
{
    public SelfUITagInput() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string PlaceholderText { get; set; } = string.Empty;
    public IList<string> Values { get; } = new List<string>();
    public int? Maximum { get; set; }
    public event EventHandler? ValuesChanged;

    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        var box = new StackPanel { Spacing = 8 };
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceXs };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var input = new TextBox
        {
            PlaceholderText = PlaceholderText,
            IsEnabled = Maximum is null || Values.Count < Maximum,
            VerticalContentAlignment = VerticalAlignment.Center,
        };
        SelfUIControlStyles.StyleTextBox(input, Theme);
        var add = new SelfUIButton { Text = "添加", Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Default };
        void SyncAddState()
        {
            var canAdd = !string.IsNullOrWhiteSpace(input.Text) && (Maximum is null || Values.Count < Maximum);
            add.IsEnabled = canAdd;
            add.Opacity = canAdd ? 1.0 : 0.5;
        }
        input.TextChanged += (_, _) => SyncAddState();
        SyncAddState();
        void AddValue()
        {
            var value = input.Text.Trim();
            if (value.Length == 0 || Values.Contains(value) || Maximum is not null && Values.Count >= Maximum) return;
            Values.Add(value);
            ValuesChanged?.Invoke(this, EventArgs.Empty);
            Refresh();
        }
        input.KeyDown += (_, args) => { if (args.Key == Windows.System.VirtualKey.Enter) { AddValue(); args.Handled = true; } };
        add.Clicked += (_, _) => AddValue();
        row.Children.Add(input);
        Grid.SetColumn(add, 1);
        row.Children.Add(add);
        box.Children.Add(row);
        if (Values.Count > 0)
        {
            var tags = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
            foreach (var value in Values.ToArray())
            {
                var tag = new SelfUITag { Text = value, CanRemove = true };
                tag.Removed += (_, _) => { Values.Remove(value); ValuesChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
                tags.Children.Add(tag);
            }
            box.Children.Add(tags);
        }
        Root.Children.Add(box);
    }
}

/// <summary>Native autocomplete backed by AutoSuggestBox.</summary>
public sealed class SelfUIAutocomplete : SelfUIBaseControl
{
    private readonly AutoSuggestBox input = new() { MinHeight = SelfUITokens.SizeControlDefault };
    public SelfUIAutocomplete()
    {
        input.TextChanged += (_, _) =>
        {
            RefreshSuggestions();
            ValueChanged?.Invoke(this, EventArgs.Empty);
        };
        input.SuggestionChosen += (_, args) =>
        {
            if (args.SelectedItem is string label)
            {
                var match = Options.FirstOrDefault(o => o.Label == label || o.Value == label);
                input.Text = label;
                OptionSelected?.Invoke(this, match?.Value ?? label);
            }
        };
        Build();
    }
    public event EventHandler? ValueChanged;
    public event EventHandler<string>? OptionSelected;
    public string Value
    {
        get => input.Text;
        set
        {
            input.Text = value;
            RefreshSuggestions();
        }
    }
    public string? Label { get; set; }
    public string? PlaceholderText { get => input.PlaceholderText; set => input.PlaceholderText = value; }
    public IList<SelfUIAutocompleteOption> Options { get; } = new List<SelfUIAutocompleteOption>();

    private void RefreshSuggestions()
    {
        var query = input.Text?.Trim() ?? string.Empty;
        input.ItemsSource = Options
            .Where(option => !option.Disabled && (query.Length == 0 ||
                option.Label.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                option.Value.Contains(query, StringComparison.OrdinalIgnoreCase)))
            .Select(option => option.Label)
            .ToList();
    }

    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        SelfUIControlStyles.StyleAutoSuggestBox(input, Theme);
        RefreshSuggestions();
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
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var fileIcon = SelfUIIcons.Create(SelfUIIconKind.FileText, 16, Theme.Colors.MutedBrush);
            fileIcon.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(fileIcon);
            var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(MakeText(file.Name, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            var sizeLabel = file.SizeBytes < 1024 ? $"{file.SizeBytes} B" : $"{Math.Max(1, file.SizeBytes / 1024)} KB";
            copy.Children.Add(MakeText(sizeLabel, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Grid.SetColumn(copy, 1);
            var remove = new SelfUIButton
            {
                Text = "移除",
                LeadingIcon = SelfUIIconKind.X,
                IconOnly = true,
                Variant = SelfUIButtonVariant.Ghost,
                Size = SelfUIControlSize.Small,
            };
            remove.Clicked += (_, _) => RemoveRequested?.Invoke(this, index);
            Grid.SetColumn(remove, 2);
            row.Children.Add(copy);
            row.Children.Add(remove);
            Root.Children.Add(MakePanel(row, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceSm, SelfUITokens.SpaceMd, SelfUITokens.SpaceSm), SelfUITokens.RadiusControl));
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
        var button = new SelfUIButton { Text = Label, LeadingIcon = SelfUIIconKind.Upload, Variant = SelfUIButtonVariant.Secondary, HorizontalAlignment = HorizontalAlignment.Left };
        button.Clicked += (_, _) => PickerRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native drag-and-drop file target.</summary>
public sealed class SelfUIFileDropzone : SelfUIBaseControl
{
    public SelfUIFileDropzone() => Refresh();
    public string Title { get; set; } = "选择或拖入文件";
    public string? Description { get; set; } = "PDF、图片、文本或其他文档";
    public string? ActionLabel { get; set; }
    public event EventHandler<IReadOnlyList<StorageFile>>? FilesDropped;
    protected override void Build()
    {
        var contentPanel = new Grid { MinHeight = string.IsNullOrWhiteSpace(ActionLabel) ? 132 : 84 };
        var dashed = new Microsoft.UI.Xaml.Shapes.Rectangle
        {
            Fill = Theme.Colors.SurfaceSoftBrush,
            Stroke = Theme.Colors.LineStrongBrush,
            StrokeThickness = 1.5,
            StrokeDashArray = new DoubleCollection { 4, 3 },
            RadiusX = SelfUITokens.RadiusCard,
            RadiusY = SelfUITokens.RadiusCard,
        };
        contentPanel.Children.Add(dashed);
        if (!string.IsNullOrWhiteSpace(ActionLabel))
        {
            var btn = new SelfUIButton
            {
                Text = ActionLabel,
                LeadingIcon = SelfUIIconKind.Upload,
                Variant = SelfUIButtonVariant.Secondary,
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
            };
            contentPanel.Children.Add(btn);
        }
        else
        {
            var title = MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel);
            title.HorizontalAlignment = HorizontalAlignment.Center;
            title.TextAlignment = TextAlignment.Center;
            var icon = new Border
            {
                Width = 40,
                Height = 40,
                CornerRadius = new CornerRadius(20),
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                HorizontalAlignment = HorizontalAlignment.Center,
                Child = SelfUIIcons.Create(SelfUIIconKind.Upload, 18, Theme.Colors.InkBrush),
            };
            var stack = new StackPanel
            {
                Spacing = 6,
                Margin = new Thickness(SelfUITokens.SpaceXl),
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
                Children = { icon, title },
            };
            if (!string.IsNullOrWhiteSpace(Description))
            {
                var description = MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
                description.HorizontalAlignment = HorizontalAlignment.Center;
                description.TextAlignment = TextAlignment.Center;
                stack.Children.Add(description);
            }
            contentPanel.Children.Add(stack);
        }
        var border = contentPanel;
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
    public string Label { get; set; } = "颜色";
    public string? SelectedValue { get; set; }
    public IList<SelfUIColorOption> Options { get; } = new List<SelfUIColorOption>();
    public event EventHandler? SelectionChanged;
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceLg };
        foreach (var option in Options)
        {
            var selected = option.Value == SelectedValue;
            var radioOuter = new Grid
            {
                Width = 14,
                Height = 14,
                CornerRadius = new CornerRadius(7),
                BorderBrush = selected ? Theme.Colors.AccentBrush : Theme.Colors.LineStrongBrush,
                BorderThickness = new Thickness(1.5),
                Background = Theme.Colors.SurfaceBrush,
                VerticalAlignment = VerticalAlignment.Center,
            };
            if (selected)
            {
                radioOuter.Children.Add(new Border
                {
                    Width = 6,
                    Height = 6,
                    CornerRadius = new CornerRadius(3),
                    Background = Theme.Colors.AccentBrush,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center,
                });
            }
            var swatch = new Grid
            {
                Width = 16,
                Height = 16,
                CornerRadius = new CornerRadius(8),
                Background = new SolidColorBrush(option.Color),
                VerticalAlignment = VerticalAlignment.Center,
            };
            if (selected)
            {
                swatch.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Check, 10, SelfUITheme.Brush(Colors.White), strokeWidth: 2.2));
            }
            var text = MakeText(option.Label, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.InkBrush);
            text.VerticalAlignment = VerticalAlignment.Center;
            var content = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Spacing = 6,
                VerticalAlignment = VerticalAlignment.Center,
                Children = { radioOuter, swatch, text },
            };
            var button = new Button
            {
                Padding = new Thickness(0, 4, 4, 4),
                MinHeight = 28,
                Background = new SolidColorBrush(Colors.Transparent),
                BorderThickness = new Thickness(0),
                IsEnabled = !option.Disabled,
                Content = content,
            };
            button.Resources["ButtonBackground"] = new SolidColorBrush(Colors.Transparent);
            button.Resources["ButtonBackgroundPointerOver"] = new SolidColorBrush(Colors.Transparent);
            button.Resources["ButtonBackgroundPressed"] = new SolidColorBrush(Colors.Transparent);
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
        var button = new Button
        {
            Content = SelfUIIcons.Create(Dark ? SelfUIIconKind.Sun : SelfUIIconKind.Moon, 16, Theme.Colors.InkBrush),
            HorizontalAlignment = HorizontalAlignment.Left,
        };
        SelfUIControlStyles.StyleButton(button, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Default, iconOnly: true);
        button.CornerRadius = new CornerRadius(SelfUITokens.RadiusControl);
        AutomationProperties.SetName(button, "深色模式");
        button.Click += (_, _) => ToggleRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native calendar date field.</summary>
public sealed class SelfUIDateField : SelfUIBaseControl
{
    private readonly CalendarDatePicker picker = new()
    {
        MinHeight = SelfUITokens.SizeControlDefault,
        HorizontalAlignment = HorizontalAlignment.Stretch,
        DateFormat = "{year.full}-{month.integer(2)}-{day.integer(2)}",
    };
    public SelfUIDateField()
    {
        picker.DateChanged += (_, _) => { ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? ValueChanged;
    public string? Label { get; set; }
    public string? Description { get; set; }
    public DateTimeOffset? Value { get => picker.Date; set => picker.Date = value; }
    protected override void Build()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        SelfUIControlStyles.StyleCalendarDatePicker(picker, Theme);
        picker.DateFormat = "{year.full}-{month.integer(2)}-{day.integer(2)}";
        picker.HorizontalAlignment = HorizontalAlignment.Stretch;
        if (!Root.Children.Contains(picker)) Root.Children.Add(picker);
        if (!string.IsNullOrWhiteSpace(Description)) Root.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
    }
}
