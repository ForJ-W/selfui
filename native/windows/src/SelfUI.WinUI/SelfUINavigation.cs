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
    protected override void Build()
    {
        var child = Child ?? new Border { Width = 24, Height = 24 };
        ToolTipService.SetToolTip(child, TooltipText);
        Root.Children.Add(child);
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
            Title = Title,
            Content = MakeText(Description),
            PrimaryButtonText = Busy ? "处理中…" : ConfirmText,
            CloseButtonText = CancelText,
            IsPrimaryButtonEnabled = !Busy,
            DefaultButton = ContentDialogButton.Close,
        };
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
            var button = new Button { Content = item.Label, IsEnabled = !item.Disabled, MinHeight = 32 };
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

/// <summary>Native WinUI TabView.</summary>
public sealed class SelfUITabs : SelfUIBaseControl
{
    private readonly TabView tabs = new() { CanReorderTabs = false, IsAddTabButtonVisible = false };
    public SelfUITabs()
    {
        tabs.SelectionChanged += (_, _) => { SelectedValue = Tabs.ElementAtOrDefault(tabs.SelectedIndex)?.Value ?? string.Empty; ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? ValueChanged;
    public IList<SelfUITabItem> Tabs { get; } = new List<SelfUITabItem>();
    public string SelectedValue { get; set; } = string.Empty;
    public FrameworkElement? Panel { get; set; }
    protected override void Build()
    {
        tabs.TabItems.Clear();
        foreach (var tab in Tabs)
        {
            tabs.TabItems.Add(new TabViewItem { Header = tab.Label, IsClosable = false, Content = Panel ?? new Grid(), IsEnabled = !tab.Disabled });
        }
        var index = Tabs.ToList().FindIndex(tab => tab.Value == SelectedValue);
        tabs.SelectedIndex = index < 0 ? 0 : index;
        if (!Root.Children.Contains(tabs)) Root.Children.Add(tabs);
    }
}

/// <summary>Native segmented control.</summary>
public sealed class SelfUISegmentedControl : SelfUIBaseControl
{
    private readonly RadioButtons group = new() { MaxColumns = 5 };
    public SelfUISegmentedControl()
    {
        group.SelectionChanged += (_, _) => { SelectedValue = Options.ElementAtOrDefault(group.SelectedIndex)?.Value ?? string.Empty; ValueChanged?.Invoke(this, EventArgs.Empty); };
        Build();
    }
    public event EventHandler? ValueChanged;
    public string? Label { get; set; }
    public IList<SelfUITabItem> Options { get; } = new List<SelfUITabItem>();
    public string SelectedValue { get; set; } = string.Empty;
    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        group.ItemsSource = Options.Select(option => option.Label).ToList();
        group.SelectedIndex = Options.ToList().FindIndex(option => option.Value == SelectedValue);
        if (!Root.Children.Contains(group)) Root.Children.Add(group);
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
            Root.Children.Add(new Expander { Header = item.Meta is null ? item.Title : $"{item.Title}  {item.Meta}", Content = content, IsEnabled = !item.Disabled, HorizontalAlignment = HorizontalAlignment.Stretch });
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
        var dialog = new ContentDialog { XamlRoot = XamlRoot, Title = Title, Content = new ScrollViewer { Content = image }, CloseButtonText = CloseText };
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
        var header = new Grid();
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.Children.Add(MakeText(LanguageLabel ?? "代码", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var copy = new Button { Content = CopyLabel, MinHeight = 36 };
        copy.Click += (_, _) => CopyText(Code, OnCopy);
        Grid.SetColumn(copy, 1);
        header.Children.Add(copy);
        var code = new TextBlock { Text = Code, FontFamily = new FontFamily("Consolas"), FontSize = SelfUITokens.FontUi, TextWrapping = TextWrapping.Wrap, IsTextSelectionEnabled = OnCopy is null, Foreground = Theme.Colors.InkBrush };
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm, Children = { header, code } };
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceSm), SelfUITokens.RadiusControl));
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
