using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.ApplicationModel.DataTransfer;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native menu flyout action menu.</summary>
public sealed class SelfUIActionMenu : SelfUIBaseControl
{
    public SelfUIActionMenu() => Refresh();
    public string Label { get; set; } = "更多操作";
    public string TriggerText { get; set; } = "•••";
    public IList<SelfUIActionItem> Items { get; } = new List<SelfUIActionItem>();
    protected override void Build()
    {
        var menu = new MenuFlyout();
        foreach (var item in Items)
        {
            if (item.Kind == SelfUIActionKind.Separator) { menu.Items.Add(new MenuFlyoutSeparator()); continue; }
            if (item.Kind == SelfUIActionKind.Label)
            {
                menu.Items.Add(new MenuFlyoutItem { Text = item.Label, IsEnabled = false });
                continue;
            }
            MenuFlyoutItem entry;
            if (item.Kind == SelfUIActionKind.Checkbox)
            {
                var toggle = new ToggleMenuFlyoutItem { IsChecked = item.Checked };
                toggle.Click += (_, _) => item.OnCheckedChange?.Invoke(toggle.IsChecked);
                entry = toggle;
            }
            else
            {
                entry = new MenuFlyoutItem();
                entry.Click += (_, _) => item.OnSelect?.Invoke();
            }
            entry.Text = item.Label;
            entry.IsEnabled = !item.Disabled;
            entry.Icon = item.Danger ? new SymbolIcon(Symbol.Delete) : null;
            menu.Items.Add(entry);
        }
        var button = new Button { Content = TriggerText, MinWidth = 44, MinHeight = 44, Flyout = menu };
        AutomationProperties.SetName(button, Label);
        Root.Children.Add(button);
    }
}

/// <summary>Native tooltip wrapper.</summary>
public sealed class SelfUITooltip : SelfUIBaseControl
{
    public SelfUITooltip() => Refresh();
    public string TooltipText { get; set; } = string.Empty;
    public FrameworkElement? Child { get; set; }
    public bool IsOpen { get; set; }
    protected override void Build()
    {
        var child = Child ?? new Border { Width = 24, Height = 24 };
        ToolTipService.SetToolTip(child, TooltipText);
        if (!IsOpen || string.IsNullOrWhiteSpace(TooltipText))
        {
            Root.Children.Add(child);
            return;
        }
        var bubble = new Border
        {
            Background = Theme.Colors.AccentBrush,
            CornerRadius = new CornerRadius(7),
            Padding = new Thickness(9, 5, 9, 5),
            HorizontalAlignment = HorizontalAlignment.Left,
            Child = MakeText(TooltipText, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.OnAccentBrush),
        };
        Root.Children.Add(new StackPanel { Spacing = 6, Children = { child, bubble } });
    }
}

/// <summary>Native flyout popover.</summary>
public sealed class SelfUIPopover : SelfUIBaseControl
{
    public SelfUIPopover() => Refresh();
    public bool IsOpen { get; set; }
    public FrameworkElement? Child { get; set; }
    public string Label { get; set; } = "打开";
    protected override void Build()
    {
        var flyout = new Flyout { Content = Child ?? new Grid() };
        var button = new Button { Content = Label, MinHeight = 44, Flyout = flyout };
        Root.Children.Add(button);
    }
}

/// <summary>Native content dialog host.</summary>
public sealed class SelfUIDialog : SelfUIBaseControl
{
    public SelfUIDialog() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public FrameworkElement? Child { get; set; }
    public string CloseButtonText { get; set; } = "关闭";
    public string? PrimaryButtonText { get; set; }
    public event EventHandler? PrimaryRequested;

    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIDialog must be loaded before ShowAsync.");
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (!string.IsNullOrWhiteSpace(Description)) content.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        content.Children.Add(Child ?? new Grid());
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Title,
            Content = content,
            CloseButtonText = CloseButtonText,
            PrimaryButtonText = PrimaryButtonText ?? string.Empty,
            DefaultButton = PrimaryButtonText is null ? ContentDialogButton.Close : ContentDialogButton.Primary,
        };
        ContentDialogResult result;
        try { result = await dialog.ShowAsync(); }
        finally { content.Children.Clear(); }
        if (result == ContentDialogResult.Primary) PrimaryRequested?.Invoke(this, EventArgs.Empty);
        return result == ContentDialogResult.Primary;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native confirmation dialog.</summary>
public sealed class SelfUIConfirmDialog : SelfUIBaseControl
{
    public SelfUIConfirmDialog() => Refresh();
    public string Title { get; set; } = "确认操作";
    public string Description { get; set; } = string.Empty;
    public string ConfirmText { get; set; } = "确认";
    public string CancelText { get; set; } = "取消";
    public bool Danger { get; set; }
    public bool Busy { get; set; }
    public event EventHandler? Confirmed;

    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIConfirmDialog must be loaded before ShowAsync.");
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Title,
            Content = MakeText(Description),
            PrimaryButtonText = Busy ? "处理中…" : ConfirmText,
            CloseButtonText = CancelText,
            IsPrimaryButtonEnabled = !Busy,
            DefaultButton = ContentDialogButton.Close,
        };
        if (Danger)
        {
            var colors = Theme.Colors;
            var softBorder = Windows.UI.Color.FromArgb(0x48, colors.Danger.R, colors.Danger.G, colors.Danger.B);
            var primaryStyle = new Style(typeof(Button));
            primaryStyle.Setters.Add(new Setter(Control.BackgroundProperty, SelfUITheme.Brush(colors.DangerSoft)));
            primaryStyle.Setters.Add(new Setter(Control.ForegroundProperty, SelfUITheme.Brush(colors.Danger)));
            primaryStyle.Setters.Add(new Setter(Control.BorderBrushProperty, SelfUITheme.Brush(softBorder)));
            dialog.PrimaryButtonStyle = primaryStyle;
        }
        var result = await dialog.ShowAsync();
        if (result == ContentDialogResult.Primary) Confirmed?.Invoke(this, EventArgs.Empty);
        return result == ContentDialogResult.Primary;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native WinUI Carousel.</summary>
public sealed class SelfUICarousel : SelfUIBaseControl
{
    public SelfUICarousel() => Refresh();
    public event EventHandler? ActiveIdChanged;
    public IList<SelfUICarouselItem> Items { get; } = new List<SelfUICarouselItem>();
    public string ActiveId { get; set; } = string.Empty;
    public bool ShowArrows { get; set; } = true;
    public Func<SelfUICarouselItem, FrameworkElement>? ContentFactory { get; set; }

    protected override void Build()
    {
        if (Items.Count == 0) return;
        var activeIndex = Math.Max(0, Items.ToList().FindIndex(item => item.Id == ActiveId));
        var current = Items[activeIndex];
        var container = new StackPanel { Spacing = 0 };
        var bar = new Grid { Padding = new Thickness(12, 8, 12, 8), Background = Theme.Colors.SurfaceSoftBrush };
        bar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        bar.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var tabs = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6 };
        foreach (var item in Items)
        {
            var selected = item.Id == current.Id;
            var button = new Button
            {
                Content = item.Label,
                IsEnabled = !item.Disabled,
                MinHeight = 32,
                Padding = new Thickness(10, 4, 10, 4),
                CornerRadius = new CornerRadius(7),
                Background = selected ? Theme.Colors.SurfaceBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                Foreground = selected ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush,
                BorderBrush = selected ? Theme.Colors.LineStrongBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(1),
            };
            button.Click += (_, _) => { ActiveId = item.Id; ActiveIdChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            tabs.Children.Add(button);
        }
        bar.Children.Add(tabs);
        if (ShowArrows && Items.Count > 1)
        {
            var arrows = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4 };
            var prev = new Button { Content = "‹", MinHeight = 32 };
            var next = new Button { Content = "›", MinHeight = 32 };
            prev.Click += (_, _) => { ActiveId = Items[(activeIndex - 1 + Items.Count) % Items.Count].Id; ActiveIdChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            next.Click += (_, _) => { ActiveId = Items[(activeIndex + 1) % Items.Count].Id; ActiveIdChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            arrows.Children.Add(prev);
            arrows.Children.Add(next);
            Grid.SetColumn(arrows, 1);
            bar.Children.Add(arrows);
        }
        container.Children.Add(bar);
        var stage = new Border { Padding = new Thickness(16), Child = ContentFactory?.Invoke(current) ?? new TextBlock { Text = current.Label } };
        container.Children.Add(stage);
        Root.Children.Add(MakePanel(container, Theme.Colors.SurfaceBrush, new Thickness(0), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native Web-aligned underline tabs.</summary>
public sealed class SelfUITabs : SelfUIBaseControl
{
    public SelfUITabs() => Refresh();
    public event EventHandler? ValueChanged;
    public IList<SelfUITabItem> Tabs { get; } = new List<SelfUITabItem>();
    public string SelectedValue { get; set; } = string.Empty;
    public FrameworkElement? Panel { get; set; }
    protected override void Build()
    {
        var activeValue = Tabs.Any(tab => tab.Value == SelectedValue)
            ? SelectedValue
            : Tabs.FirstOrDefault()?.Value ?? string.Empty;
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 16 };
        foreach (var tab in Tabs)
        {
            var selected = tab.Value == activeValue;
            var label = MakeText(
                tab.Label,
                SelfUITokens.FontUi,
                selected ? SelfUITokens.WeightStrong : SelfUITokens.WeightUi,
                selected ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush);
            var indicator = new Border
            {
                Height = 2,
                Background = selected ? Theme.Colors.AccentBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                CornerRadius = new CornerRadius(1),
            };
            var content = new StackPanel { Spacing = 8, Children = { label, indicator } };
            var button = new Button
            {
                Content = content,
                Tag = tab.Value,
                IsEnabled = !tab.Disabled,
                Opacity = tab.Disabled ? 0.45 : 1.0,
                Padding = new Thickness(2, 8, 2, 0),
                MinHeight = 36,
                Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(0),
            };
            AutomationProperties.SetName(button, tab.Label);
            button.Click += (_, _) =>
            {
                if (SelectedValue == tab.Value) return;
                SelectedValue = tab.Value;
                ValueChanged?.Invoke(this, EventArgs.Empty);
                Refresh();
            };
            row.Children.Add(button);
        }
        var header = new Border
        {
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(0, 0, 0, 1),
            Child = row,
        };
        var host = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        host.Children.Add(header);
        if (Panel is not null) host.Children.Add(Panel);
        Root.Children.Add(host);
    }
}

/// <summary>Native segmented control.</summary>
public sealed class SelfUISegmentedControl : SelfUIBaseControl
{
    public SelfUISegmentedControl() => Refresh();
    public event EventHandler? ValueChanged;
    public string? Label { get; set; }
    public IList<SelfUITabItem> Options { get; } = new List<SelfUITabItem>();
    public string SelectedValue { get; set; } = string.Empty;
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        var activeValue = Options.Any(option => option.Value == SelectedValue)
            ? SelectedValue
            : Options.FirstOrDefault()?.Value ?? string.Empty;
        var items = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2 };
        foreach (var option in Options)
        {
            var selected = option.Value == activeValue;
            var button = new Button
            {
                Content = MakeText(
                    option.Label,
                    SelfUITokens.FontSmall,
                    selected ? SelfUITokens.WeightStrong : SelfUITokens.WeightUi,
                    selected ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush),
                Tag = option.Value,
                IsEnabled = !option.Disabled,
                MinHeight = 32,
                Padding = new Thickness(12, 5, 12, 5),
                CornerRadius = new CornerRadius(6),
                Background = selected ? Theme.Colors.SurfaceBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderBrush = selected ? Theme.Colors.LineBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(1),
            };
            AutomationProperties.SetName(button, option.Label);
            button.Click += (_, _) =>
            {
                if (SelectedValue == option.Value) return;
                SelectedValue = option.Value;
                ValueChanged?.Invoke(this, EventArgs.Empty);
                Refresh();
            };
            items.Children.Add(button);
        }
        var tray = new Border
        {
            HorizontalAlignment = HorizontalAlignment.Left,
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(9),
            Padding = new Thickness(3),
            Child = items,
        };
        Root.Children.Add(tray);
    }
}

/// <summary>Native breadcrumb navigation.</summary>
public sealed class SelfUIBreadcrumbs : SelfUIBaseControl
{
    public SelfUIBreadcrumbs() => Refresh();
    public IList<SelfUIBreadcrumbItem> Items { get; } = new List<SelfUIBreadcrumbItem>();
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2 };
        foreach (var (item, index) in Items.Select((value, index) => (value, index)))
        {
            if (index > 0) row.Children.Add(MakeText("›", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            if (item.OnSelect is not null && index < Items.Count - 1)
            {
                var link = new HyperlinkButton { Content = item.Label, MinHeight = 36 };
                link.Click += (_, _) => item.OnSelect();
                row.Children.Add(link);
            }
            else row.Children.Add(MakeText(item.Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, index == Items.Count - 1 ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush));
        }
        Root.Children.Add(row);
    }
}

/// <summary>Native pagination control.</summary>
public sealed class SelfUIPagination : SelfUIBaseControl
{
    public SelfUIPagination() => Refresh();
    public int Page { get; set; } = 1;
    public int PageCount { get; set; } = 1;
    public event EventHandler? PageChanged;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        var previous = new Button { Content = "上一页", IsEnabled = Page > 1, MinHeight = 36 };
        var next = new Button { Content = "下一页", IsEnabled = Page < PageCount, MinHeight = 36 };
        previous.Click += (_, _) => { Page = Math.Max(1, Page - 1); PageChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
        next.Click += (_, _) => { Page = Math.Min(Math.Max(1, PageCount), Page + 1); PageChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
        row.Children.Add(previous);
        row.Children.Add(MakeText($"{Page} / {Math.Max(1, PageCount)}", SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        row.Children.Add(next);
        Root.Children.Add(row);
    }
}

/// <summary>Native expandable disclosure.</summary>
public sealed class SelfUIDisclosure : SelfUIBaseControl
{
    public SelfUIDisclosure() => Refresh();
    public string Summary { get; set; } = string.Empty;
    public string? Meta { get; set; }
    public bool IsExpanded { get; set; }
    public FrameworkElement? Child { get; set; }
    protected override void Build()
    {
        var header = new StackPanel { Spacing = 1 };
        header.Children.Add(MakeText(Summary, SelfUITokens.FontUi, SelfUITokens.WeightUi));
        if (!string.IsNullOrWhiteSpace(Meta)) header.Children.Add(MakeText(Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var expander = new Expander { Header = header, Content = Child ?? new Grid(), IsExpanded = IsExpanded, HorizontalAlignment = HorizontalAlignment.Stretch };
        expander.Expanding += (_, _) => IsExpanded = true;
        expander.Collapsed += (_, _) => IsExpanded = false;
        Root.Children.Add(expander);
    }
}

/// <summary>Native multi-item collapse.</summary>
public sealed class SelfUICollapse : SelfUIBaseControl
{
    public SelfUICollapse() => Refresh();
    public IList<SelfUICollapseItem> Items { get; } = new List<SelfUICollapseItem>();
    public FrameworkElement? Panel { get; set; }
    public string? SelectedValue { get; set; }
    protected override void Build()
    {
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            FrameworkElement content = index == 0
                ? (Panel ?? new Grid())
                : (Panel is TextBlock tb
                    ? new TextBlock { Text = tb.Text, TextWrapping = tb.TextWrapping, Foreground = tb.Foreground, FontSize = tb.FontSize }
                    : new Grid());
            Root.Children.Add(new Expander
            {
                Header = item.Meta is null ? item.Title : $"{item.Title}  {item.Meta}",
                Content = content,
                IsExpanded = item.Value == SelectedValue,
                IsEnabled = !item.Disabled,
                HorizontalAlignment = HorizontalAlignment.Stretch,
            });
        }
    }
}

/// <summary>Native navigation group.</summary>
public sealed class SelfUINavGroup : SelfUIBaseControl
{
    public SelfUINavGroup() => Refresh();
    public string Title { get; set; } = string.Empty;
    public bool IsExpanded { get; set; } = true;
    public FrameworkElement? Child { get; set; }
    protected override void Build() => Root.Children.Add(new Expander { Header = Title, Content = Child ?? new Grid(), IsExpanded = IsExpanded, HorizontalAlignment = HorizontalAlignment.Stretch });
}

/// <summary>Native simple data table.</summary>
public sealed class SelfUITable : SelfUIBaseControl
{
    public SelfUITable() => Refresh();
    public string? Caption { get; set; }
    public IList<SelfUITableColumn> Columns { get; } = new List<SelfUITableColumn>();
    public IList<SelfUITableRow> Rows { get; } = new List<SelfUITableRow>();
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Caption)) Root.Children.Add(MakeText(Caption, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        var grid = new Grid { RowSpacing = 1, ColumnSpacing = 1, Background = Theme.Colors.LineBrush };
        for (var index = 0; index < Columns.Count; index++)
        {
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(Columns[index].Width ?? 160, GridUnitType.Pixel) });
        }
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        for (var index = 0; index < Columns.Count; index++)
        {
            var header = new Border { Background = Theme.Colors.SurfaceSoftBrush, Padding = new Thickness(SelfUITokens.SpaceSm), Child = MakeText(Columns[index].Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush) };
            Grid.SetColumn(header, index);
            grid.Children.Add(header);
        }
        foreach (var (row, rowIndex) in Rows.Select((value, index) => (value, index + 1)))
        {
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            foreach (var (column, columnIndex) in Columns.Select((value, index) => (value, index)))
            {
                row.Values.TryGetValue(column.Key, out var cell);
                var border = new Border { Background = Theme.Colors.SurfaceBrush, Padding = new Thickness(SelfUITokens.SpaceSm), Child = MakeText(cell ?? string.Empty) };
                Grid.SetRow(border, rowIndex);
                Grid.SetColumn(border, columnIndex);
                grid.Children.Add(border);
            }
        }
        Root.Children.Add(new ScrollViewer { Content = grid, HorizontalScrollBarVisibility = ScrollBarVisibility.Auto });
    }
}

/// <summary>Native data table with an empty state.</summary>
public sealed class SelfUIDataTable : SelfUIBaseControl
{
    public SelfUIDataTable() => Refresh();
    public IList<SelfUITableColumn> Columns { get; } = new List<SelfUITableColumn>();
    public IList<SelfUITableRow> Rows { get; } = new List<SelfUITableRow>();
    public string EmptyText { get; set; } = "暂无数据";
    protected override void Build()
    {
        if (Rows.Count == 0)
        {
            Root.Children.Add(new SelfUIEmptyState { Title = EmptyText });
            return;
        }
        var table = new SelfUITable();
        foreach (var column in Columns) table.Columns.Add(column);
        foreach (var row in Rows) table.Rows.Add(row);
        Root.Children.Add(table);
    }
}

/// <summary>Native list that requests another page near the end.</summary>
public sealed class SelfUIInfiniteList : SelfUIBaseControl
{
    private readonly ListView list = new();
    public SelfUIInfiniteList()
    {
        list.ContainerContentChanging += (_, args) => { if (args.ItemIndex >= Items.Count - 2 && !args.InRecycleQueue) LoadMoreRequested?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? LoadMoreRequested;
    public IList<string> Items { get; } = new List<string>();
    public bool IsLoading { get; set; }
    protected override void Build()
    {
        list.ItemsSource = Items.ToList();
        if (!Root.Children.Contains(list)) Root.Children.Add(list);
    }
}

/// <summary>Native full-screen image viewer dialog.</summary>
public sealed class SelfUIImageViewer : SelfUIBaseControl
{
    public SelfUIImageViewer() => Refresh();
    public string Title { get; set; } = "图片预览";
    public ImageSource? Source { get; set; }
    public string CloseText { get; set; } = "关闭";
    public async Task ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIImageViewer must be loaded before ShowAsync.");
        var image = new Image { Source = Source, Stretch = Stretch.Uniform, MaxWidth = 1000, MaxHeight = 760 };
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = Title, Content = new ScrollViewer { Content = image }, CloseButtonText = CloseText };
        await dialog.ShowAsync();
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native selectable code block with copy action.</summary>
public sealed class SelfUICodeBlock : SelfUIBaseControl
{
    public SelfUICodeBlock() => Refresh();
    public string Code { get; set; } = string.Empty;
    public string? LanguageLabel { get; set; }
    public string CopyLabel { get; set; } = "复制";
    /// <summary>Overrides the system clipboard with a host-provided copy destination.</summary>
    public Action<string>? OnCopy { get; set; }
    protected override void Build()
    {
        var darkSurface = Windows.UI.Color.FromArgb(0xFF, 0x17, 0x1B, 0x21);
        var darkHeader = Windows.UI.Color.FromArgb(0xFF, 0x1D, 0x22, 0x29);
        var darkBorder = Windows.UI.Color.FromArgb(0xFF, 0x2D, 0x36, 0x44);
        var darkText = Windows.UI.Color.FromArgb(0xFF, 0xED, 0xF1, 0xF7);
        var darkLabel = Windows.UI.Color.FromArgb(0xFF, 0x9A, 0xA6, 0xB8);
        var darkButtonBg = Windows.UI.Color.FromArgb(0xFF, 0x23, 0x2A, 0x34);

        var header = new Grid
        {
            Background = SelfUITheme.Brush(darkHeader),
            Padding = new Thickness(12, 8, 12, 8),
            BorderBrush = SelfUITheme.Brush(darkBorder),
            BorderThickness = new Thickness(0, 0, 0, 1),
        };
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var lang = MakeText(LanguageLabel ?? "代码", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, SelfUITheme.Brush(darkLabel));
        lang.VerticalAlignment = VerticalAlignment.Center;
        header.Children.Add(lang);
        var copy = new Button
        {
            Content = CopyLabel,
            MinHeight = 28,
            Padding = new Thickness(10, 4, 10, 4),
            CornerRadius = new CornerRadius(6),
            FontSize = SelfUITokens.FontSmall,
            Background = SelfUITheme.Brush(darkButtonBg),
            Foreground = SelfUITheme.Brush(darkText),
            BorderBrush = SelfUITheme.Brush(darkBorder),
            BorderThickness = new Thickness(1),
        };
        copy.Click += (_, _) => CopyText(Code, OnCopy);
        Grid.SetColumn(copy, 1);
        header.Children.Add(copy);
        var code = new TextBlock
        {
            Text = Code,
            FontFamily = new FontFamily("Consolas"),
            FontSize = SelfUITokens.FontUi,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = OnCopy is null,
            Foreground = SelfUITheme.Brush(darkText),
            Margin = new Thickness(12),
        };
        var panel = new StackPanel { Spacing = 0, Children = { header, code } };
        Root.Children.Add(new Border
        {
            Background = SelfUITheme.Brush(darkSurface),
            BorderBrush = SelfUITheme.Brush(darkBorder),
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Child = panel,
        });
    }

    internal static void CopyText(string value, Action<string>? onCopy)
    {
        if (onCopy is not null) { onCopy(value); return; }
        var package = new DataPackage();
        package.SetText(value);
        Clipboard.SetContent(package);
    }
}

/// <summary>Native read-only value with copy action.</summary>
public sealed class SelfUICopyValue : SelfUIBaseControl
{
    public SelfUICopyValue() => Refresh();
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = "复制";
    /// <summary>Overrides the system clipboard with a host-provided copy destination.</summary>
    public Action<string>? OnCopy { get; set; }
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceXs };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var value = new TextBlock { Text = Value, FontFamily = new FontFamily("Consolas"), FontSize = SelfUITokens.FontUi, TextWrapping = TextWrapping.Wrap, IsTextSelectionEnabled = OnCopy is null, Foreground = Theme.Colors.InkBrush };
        var copy = new Button { Content = Label, MinHeight = 36 };
        copy.Click += (_, _) => SelfUICodeBlock.CopyText(Value, OnCopy);
        Grid.SetColumn(copy, 1);
        grid.Children.Add(value);
        grid.Children.Add(copy);
        Root.Children.Add(MakePanel(grid, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceXs), SelfUITokens.RadiusControl));
    }
}
