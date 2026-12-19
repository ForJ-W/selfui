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
        SelfUIControlStyles.StyleMenuFlyout(menu, Theme);
        var button = new SelfUIButton { Text = TriggerText, Variant = SelfUIButtonVariant.Secondary, HorizontalAlignment = HorizontalAlignment.Left };
        button.Loaded += (_, _) =>
        {
            if (DescendantButton(button) is { } inner)
            {
                inner.Flyout = menu;
                AutomationProperties.SetName(inner, Label);
            }
        };
        if (DescendantButton(button) is { } created)
        {
            created.Flyout = menu;
            AutomationProperties.SetName(created, Label);
        }
        Root.Children.Add(button);
    }

    private static Button? DescendantButton(DependencyObject root)
    {
        if (root is Button match) return match;
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            if (DescendantButton(VisualTreeHelper.GetChild(root, i)) is { } found) return found;
        }
        return null;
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
        Root.Children.Add(new StackPanel { Spacing = 6, Children = { bubble, child } });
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
        var button = new Button { Content = Label, HorizontalAlignment = HorizontalAlignment.Left };
        SelfUIControlStyles.StyleButton(button, Theme, SelfUIButtonVariant.Secondary);
        if (IsOpen)
        {
            button.Flyout = null;
            Root.Children.Add(button);
            var card = new Border
            {
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel),
                Padding = new Thickness(12),
                HorizontalAlignment = HorizontalAlignment.Left,
                Margin = new Thickness(0, 6, 0, 0),
                Child = Child ?? new Grid(),
            };
            Root.Children.Add(card);
        }
        else
        {
            var flyout = new Flyout { Content = Child ?? new Grid() };
            SelfUIControlStyles.StyleFlyout(flyout, Theme);
            button.Flyout = flyout;
            Root.Children.Add(button);
        }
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
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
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
            Content = MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush),
            PrimaryButtonText = Busy ? "处理中…" : ConfirmText,
            CloseButtonText = CancelText,
            IsPrimaryButtonEnabled = !Busy,
            DefaultButton = ContentDialogButton.Primary,
        };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme, Danger);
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
            var prev = new Button { Content = "‹", MinWidth = 32 };
            var next = new Button { Content = "›", MinWidth = 32 };
            SelfUIControlStyles.StyleButton(prev, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            SelfUIControlStyles.StyleButton(next, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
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
    public bool HideLabel { get; set; }
    public IList<SelfUITabItem> Options { get; } = new List<SelfUITabItem>();
    public string SelectedValue { get; set; } = string.Empty;
    protected override void Build()
    {
        if (!HideLabel && !string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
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
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        foreach (var (item, index) in Items.Select((value, index) => (value, index)))
        {
            if (index > 0)
            {
                var sep = MakeText("›", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
                sep.VerticalAlignment = VerticalAlignment.Center;
                row.Children.Add(sep);
            }
            if (item.OnSelect is not null && index < Items.Count - 1)
            {
                var link = new HyperlinkButton
                {
                    Content = item.Label,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = Theme.Colors.MutedBrush,
                    Padding = new Thickness(4, 2, 4, 2),
                    MinHeight = 28,
                    VerticalAlignment = VerticalAlignment.Center,
                };
                link.Resources["HyperlinkButtonForeground"] = Theme.Colors.MutedBrush;
                link.Resources["HyperlinkButtonForegroundPointerOver"] = Theme.Colors.InkBrush;
                link.Click += (_, _) => item.OnSelect();
                row.Children.Add(link);
            }
            else
            {
                var last = MakeText(item.Label, SelfUITokens.FontSmall, index == Items.Count - 1 ? SelfUITokens.WeightLabel : SelfUITokens.WeightUi, index == Items.Count - 1 ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush);
                last.VerticalAlignment = VerticalAlignment.Center;
                row.Children.Add(last);
            }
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
    public string? Summary { get; set; }
    public int PageSize { get; set; }
    public int TotalItems { get; set; }
    public IList<int> PageSizeOptions { get; } = new List<int>();
    public event EventHandler? PageChanged;
    public event EventHandler<int>? PageSizeChanged;
    protected override void Build()
    {
        var total = Math.Max(1, PageCount);
        var current = Math.Clamp(Page, 1, total);
        var outer = new Grid { ColumnSpacing = SelfUITokens.SpaceMd, VerticalAlignment = VerticalAlignment.Center };
        outer.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        outer.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

        var summaryText = Summary;
        if (string.IsNullOrWhiteSpace(summaryText))
        {
            if (TotalItems > 0 && PageSize > 0)
            {
                var start = (current - 1) * PageSize + 1;
                var end = Math.Min(TotalItems, current * PageSize);
                summaryText = $"第 {start}–{end} 项，共 {TotalItems} 项";
            }
            else
            {
                summaryText = $"第 {current} / {total} 页";
            }
        }
        var info = MakeText(summaryText, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
        info.VerticalAlignment = VerticalAlignment.Center;
        outer.Children.Add(info);

        var rightControls = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10, VerticalAlignment = VerticalAlignment.Center };
        if (PageSize > 0 && PageSizeOptions.Count > 0)
        {
            var sizeStack = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            var sizeLabel = MakeText("每页", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            sizeLabel.VerticalAlignment = VerticalAlignment.Center;
            sizeStack.Children.Add(sizeLabel);
            var sizePillContent = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Spacing = 6,
                Children =
                {
                    MakeText($"{PageSize} 项", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.InkBrush),
                    SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush),
                },
            };
            var sizeFlyout = new MenuFlyout();
            foreach (var opt in PageSizeOptions)
            {
                var item = new MenuFlyoutItem { Text = $"{opt} 项" };
                item.Click += (_, _) => { PageSize = opt; PageSizeChanged?.Invoke(this, opt); Refresh(); };
                sizeFlyout.Items.Add(item);
            }
            SelfUIControlStyles.StyleMenuFlyout(sizeFlyout, Theme);
            var sizeBtn = new Button
            {
                Content = sizePillContent,
                Flyout = sizeFlyout,
                MinHeight = 30,
                Padding = new Thickness(10, 4, 10, 4),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineStrongBrush,
                BorderThickness = new Thickness(1),
            };
            SelfUITheme.SetResourceBrush(sizeBtn.Resources, "ButtonBackground", Theme.Colors.Surface);
            SelfUITheme.SetResourceBrush(sizeBtn.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
            sizeStack.Children.Add(sizeBtn);
            rightControls.Children.Add(sizeStack);
        }

        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        var previous = new Button
        {
            Content = SelfUIIcons.Create(SelfUIIconKind.ChevronLeft, 14, current > 1 ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush),
            IsEnabled = current > 1,
        };
        SelfUIControlStyles.StyleButton(previous, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small, iconOnly: true);
        AutomationProperties.SetName(previous, "上一页");
        previous.Click += (_, _) => { Page = Math.Max(1, current - 1); PageChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
        row.Children.Add(previous);

        var pages = BuildVisiblePages(current, total);
        for (var idx = 0; idx < pages.Count; idx++)
        {
            var entry = pages[idx];
            if (entry is null)
            {
                var jumpLeft = idx == 1;
                var ellipsisBtn = new Button { Content = "…", MinWidth = 28 };
                SelfUIControlStyles.StyleButton(ellipsisBtn, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
                AutomationProperties.SetName(ellipsisBtn, jumpLeft ? "向前翻页" : "向后翻页");
                ellipsisBtn.Click += (_, _) =>
                {
                    Page = jumpLeft ? Math.Max(1, current - 3) : Math.Min(total, current + 3);
                    PageChanged?.Invoke(this, EventArgs.Empty);
                    Refresh();
                };
                row.Children.Add(ellipsisBtn);
                continue;
            }
            var pageNumber = entry.Value;
            var btn = new Button { Content = pageNumber.ToString(), MinWidth = 30 };
            SelfUIControlStyles.StyleButton(
                btn,
                Theme,
                pageNumber == current ? SelfUIButtonVariant.Primary : SelfUIButtonVariant.Ghost,
                SelfUIControlSize.Small);
            if (pageNumber == current)
            {
                btn.Width = 30;
                btn.Height = 30;
                btn.Padding = new Thickness(0);
            }
            btn.Click += (_, _) => { Page = pageNumber; PageChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
            row.Children.Add(btn);
        }

        var next = new Button
        {
            Content = SelfUIIcons.Create(SelfUIIconKind.ChevronRight, 14, current < total ? Theme.Colors.InkBrush : Theme.Colors.MutedBrush),
            IsEnabled = current < total,
        };
        SelfUIControlStyles.StyleButton(next, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small, iconOnly: true);
        AutomationProperties.SetName(next, "下一页");
        next.Click += (_, _) => { Page = Math.Min(total, current + 1); PageChanged?.Invoke(this, EventArgs.Empty); Refresh(); };
        row.Children.Add(next);
        rightControls.Children.Add(row);

        Grid.SetColumn(rightControls, 1);
        outer.Children.Add(rightControls);
        Root.Children.Add(MakePanel(outer, Theme.Colors.SurfaceBrush, new Thickness(14, 10, 14, 10), SelfUITokens.RadiusPanel));
    }

    private static List<int?> BuildVisiblePages(int current, int total)
    {
        if (total <= 5) return Enumerable.Range(1, total).Select(p => (int?)p).ToList();
        var set = new SortedSet<int> { 1, total, Math.Max(1, current - 1), current, Math.Min(total, current + 1), Math.Min(total, current + 2) };
        var result = new List<int?>();
        int? prev = null;
        foreach (var p in set)
        {
            if (prev is { } last && p - last > 1) result.Add(null);
            result.Add(p);
            prev = p;
        }
        return result;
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
        header.Children.Add(MakeText(Summary, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Meta)) header.Children.Add(MakeText(Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var expander = new Expander { Header = header, Content = Child ?? new Grid(), IsExpanded = IsExpanded };
        SelfUIControlStyles.StyleExpander(expander, Theme);
        expander.Expanding += (_, _) => IsExpanded = true;
        expander.Collapsed += (_, _) => IsExpanded = false;
        Root.Children.Add(expander);
    }
}

/// <summary>Native multi-item collapse.</summary>
public sealed class SelfUICollapse : SelfUIBaseControl
{
    private readonly HashSet<string> expanded = new(StringComparer.Ordinal);
    private string? initializedSelected;

    public SelfUICollapse() => Refresh();
    public IList<SelfUICollapseItem> Items { get; } = new List<SelfUICollapseItem>();
    public FrameworkElement? Panel { get; set; }
    public string? SelectedValue { get; set; }
    public bool Multiple { get; set; }
    protected override void Build()
    {
        if (initializedSelected != SelectedValue)
        {
            initializedSelected = SelectedValue;
            if (!string.IsNullOrWhiteSpace(SelectedValue)) expanded.Add(SelectedValue);
        }
        var group = new StackPanel { Spacing = 0 };
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var isOpen = expanded.Contains(item.Value);
            var headerRow = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            headerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            headerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(MakeText(item.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel, item.Disabled ? Theme.Colors.MutedBrush : Theme.Colors.InkBrush));
            if (!string.IsNullOrWhiteSpace(item.Meta))
            {
                copy.Children.Add(MakeText(item.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            }
            headerRow.Children.Add(copy);
            var chevron = SelfUIIcons.Create(isOpen ? SelfUIIconKind.ChevronUp : SelfUIIconKind.ChevronDown, 15, Theme.Colors.MutedBrush);
            chevron.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(chevron, 1);
            headerRow.Children.Add(chevron);
            var trigger = new Button
            {
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Stretch,
                Padding = new Thickness(SelfUITokens.SpaceMd, 10, SelfUITokens.SpaceMd, 10),
                Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
                BorderThickness = new Thickness(0),
                CornerRadius = new CornerRadius(0),
                IsEnabled = !item.Disabled,
                Content = headerRow,
            };
            SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
            SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
            trigger.Click += (_, _) =>
            {
                if (isOpen) expanded.Remove(item.Value);
                else
                {
                    if (!Multiple) expanded.Clear();
                    expanded.Add(item.Value);
                }
                SelectedValue = isOpen ? null : item.Value;
                initializedSelected = SelectedValue;
                Refresh();
            };
            group.Children.Add(trigger);
            if (isOpen)
            {
                FrameworkElement bodyContent = item.Content
                    ?? (!string.IsNullOrWhiteSpace(item.Body)
                        ? MakeProseText(item.Body, SelfUITokens.FontUi, Theme.Colors.MutedBrush)
                        : index == 0 && Panel is not null
                            ? Panel
                            : MakeProseText($"{item.Title} 已配置完成。", SelfUITokens.FontUi, Theme.Colors.MutedBrush));
                group.Children.Add(new Border
                {
                    Padding = new Thickness(SelfUITokens.SpaceMd, 0, SelfUITokens.SpaceMd, 12),
                    Child = bodyContent,
                });
            }
            group.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
        }
        Root.Children.Add(group);
    }
}

/// <summary>Native navigation group.</summary>
public sealed class SelfUINavGroup : SelfUIBaseControl
{
    public SelfUINavGroup() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Meta { get; set; }
    public int? Count { get; set; }
    public string? OverviewLabel { get; set; }
    public bool IsExpanded { get; set; } = true;
    public FrameworkElement? Child { get; set; }
    protected override void Build()
    {
        var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var titleStack = new StackPanel { Spacing = 1, VerticalAlignment = VerticalAlignment.Center };
        titleStack.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightStrong, Theme.Colors.InkBrush));
        if (!string.IsNullOrWhiteSpace(Meta))
        {
            titleStack.Children.Add(MakeText(Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }
        head.Children.Add(titleStack);
        var right = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        if (Count is { } count)
        {
            var c = MakeText(count.ToString(), SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            c.VerticalAlignment = VerticalAlignment.Center;
            right.Children.Add(c);
        }
        var chev = SelfUIIcons.Create(IsExpanded ? SelfUIIconKind.ChevronUp : SelfUIIconKind.ChevronDown, 13, Theme.Colors.MutedBrush);
        chev.VerticalAlignment = VerticalAlignment.Center;
        right.Children.Add(chev);
        Grid.SetColumn(right, 1);
        head.Children.Add(right);

        var trigger = new Button
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Padding = new Thickness(14, 10, 14, 10),
            Background = Theme.Colors.SurfaceBrush,
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(0),
            Content = head,
        };
        SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackground", Theme.Colors.Surface);
        SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(trigger.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
        trigger.Click += (_, _) => { IsExpanded = !IsExpanded; Refresh(); };

        var cardStack = new StackPanel { Spacing = 0 };
        cardStack.Children.Add(trigger);
        if (IsExpanded)
        {
            var body = new StackPanel { Spacing = 6, Padding = new Thickness(12, 4, 12, 12) };
            if (!string.IsNullOrWhiteSpace(OverviewLabel))
            {
                var ovGrid = new Grid();
                ovGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                ovGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                ovGrid.Children.Add(MakeText(OverviewLabel, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
                var arrow = SelfUIIcons.Create(SelfUIIconKind.ArrowRight, 13, Theme.Colors.MutedBrush);
                arrow.VerticalAlignment = VerticalAlignment.Center;
                Grid.SetColumn(arrow, 1);
                ovGrid.Children.Add(arrow);
                body.Children.Add(new Border
                {
                    Background = Theme.Colors.SurfaceSoftBrush,
                    CornerRadius = new CornerRadius(8),
                    Padding = new Thickness(10, 7, 10, 7),
                    Child = ovGrid,
                });
            }
            if (Child is not null)
            {
                if (Child.Parent is Panel p) p.Children.Remove(Child);
                Child.Margin = new Thickness(10, 2, 0, 0);
                body.Children.Add(Child);
            }
            cardStack.Children.Add(body);
        }
        Root.Children.Add(MakePanel(cardStack, Theme.Colors.SurfaceBrush, new Thickness(0), SelfUITokens.RadiusPanel));
    }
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
        if (!string.IsNullOrWhiteSpace(Caption)) Root.Children.Add(MakeText(Caption, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        var grid = new Grid { Background = Theme.Colors.SurfaceBrush };
        for (var index = 0; index < Columns.Count; index++)
        {
            var weight = Math.Max(1, Columns[index].Width ?? 120);
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(weight, GridUnitType.Star) });
        }
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        for (var index = 0; index < Columns.Count; index++)
        {
            var header = new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 0, 0, Rows.Count > 0 ? 1 : 0),
                Padding = new Thickness(12, 10, 12, 10),
                Child = MakeText(Columns[index].Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush),
            };
            Grid.SetColumn(header, index);
            grid.Children.Add(header);
        }
        for (var r = 0; r < Rows.Count; r++)
        {
            var row = Rows[r];
            var rowIndex = r + 1;
            var isLast = r == Rows.Count - 1;
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            for (var columnIndex = 0; columnIndex < Columns.Count; columnIndex++)
            {
                var column = Columns[columnIndex];
                row.Values.TryGetValue(column.Key, out var cell);
                FrameworkElement cellEl = row.Badges is not null && row.Badges.TryGetValue(column.Key, out var badgeTone)
                    ? new SelfUIBadge { Text = cell ?? string.Empty, Tone = badgeTone, HorizontalAlignment = HorizontalAlignment.Left }
                    : MakeText(cell ?? string.Empty);
                var border = new Border
                {
                    Background = Theme.Colors.SurfaceBrush,
                    BorderBrush = Theme.Colors.LineBrush,
                    BorderThickness = new Thickness(0, 0, 0, isLast ? 0 : 1),
                    Padding = new Thickness(12, 10, 12, 10),
                    Child = cellEl,
                };
                Grid.SetRow(border, rowIndex);
                Grid.SetColumn(border, columnIndex);
                grid.Children.Add(border);
            }
        }
        Root.Children.Add(grid);
    }
}

/// <summary>Native data table with an empty state.</summary>
public sealed class SelfUIDataTable : SelfUIBaseControl
{
    public SelfUIDataTable() => Refresh();
    public string? Caption { get; set; }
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
        var table = new SelfUITable { Caption = Caption };
        foreach (var column in Columns) table.Columns.Add(column);
        foreach (var row in Rows) table.Rows.Add(row);
        Root.Children.Add(table);
    }
}

/// <summary>Native list that requests another page near the end.</summary>
public sealed class SelfUIInfiniteList : SelfUIBaseControl
{
    public SelfUIInfiniteList() => Refresh();
    public event EventHandler? LoadMoreRequested;
    public IList<string> Items { get; } = new List<string>();
    public bool IsLoading { get; set; }
    protected override void Build()
    {
        var stack = new StackPanel { Spacing = 8 };
        foreach (var item in Items)
        {
            stack.Children.Add(MakeText(item, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.InkBrush));
        }
        var scroller = new ScrollViewer
        {
            MaxHeight = 148,
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            Content = stack,
        };
        scroller.ViewChanged += (_, _) =>
        {
            if (scroller.VerticalOffset >= scroller.ScrollableHeight - 24)
            {
                LoadMoreRequested?.Invoke(this, EventArgs.Empty);
            }
        };
        Root.Children.Add(scroller);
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
        var bg = Windows.UI.Color.FromArgb(0xFF, 0x11, 0x18, 0x27);
        var fg = Windows.UI.Color.FromArgb(0xFF, 0xF1, 0xF5, 0xF9);
        var root = new Grid { Background = SelfUITheme.Brush(bg), Width = 640, Height = 380, Padding = new Thickness(18) };
        root.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        root.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        var header = new Grid { VerticalAlignment = VerticalAlignment.Top };
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel, SelfUITheme.Brush(fg)));
        var closeBtn = new Button
        {
            Content = CloseText,
            Padding = new Thickness(12, 6, 12, 6),
            CornerRadius = new CornerRadius(7),
            Background = SelfUITheme.Brush(Windows.UI.Color.FromArgb(0xFF, 0x1F, 0x29, 0x37)),
            Foreground = SelfUITheme.Brush(fg),
            BorderBrush = SelfUITheme.Brush(Windows.UI.Color.FromArgb(0xFF, 0x37, 0x41, 0x51)),
            BorderThickness = new Thickness(1),
        };
        Grid.SetColumn(closeBtn, 1);
        header.Children.Add(closeBtn);
        root.Children.Add(header);
        var stage = new Grid { HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
        var sky = new Border
        {
            Width = 320,
            Height = 160,
            CornerRadius = new CornerRadius(8),
            Background = SelfUITheme.Brush(Windows.UI.Color.FromArgb(0xFF, 0xD9, 0xE7, 0xF1)),
            Child = new Microsoft.UI.Xaml.Shapes.Ellipse
            {
                Width = 96,
                Height = 96,
                Fill = SelfUITheme.Brush(Windows.UI.Color.FromArgb(0xFF, 0x38, 0x59, 0x70)),
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
            },
        };
        stage.Children.Add(sky);
        Grid.SetRow(stage, 1);
        root.Children.Add(stage);
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ElementTheme.Dark, Background = SelfUITheme.Brush(bg), Padding = new Thickness(0), Content = root };
        dialog.Resources["ContentDialogMaxWidth"] = 760.0;
        dialog.Resources["ContentDialogPadding"] = new Thickness(0);
        closeBtn.Click += (_, _) => dialog.Hide();
        await dialog.ShowAsync();
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native selectable code block with copy action.</summary>
public sealed class SelfUICodeBlock : SelfUIBaseControl
{
    public SelfUICodeBlock() => Refresh();
    public string Code { get; set; } = string.Empty;
    public string? Filename { get; set; }
    public string? LanguageLabel { get; set; }
    public string? CustomActionLabel { get; set; }
    public string CopyLabel { get; set; } = "复制";
    public bool LightSnippet { get; set; }
    public bool Snippet { get; set; }
    /// <summary>Overrides the system clipboard with a host-provided copy destination.</summary>
    public Action<string>? OnCopy { get; set; }
    protected override void Build()
    {
        var darkSurface = LightSnippet ? Theme.Colors.SurfaceSoft : Windows.UI.Color.FromArgb(0xFF, 0x17, 0x1B, 0x21);
        var darkHeader = LightSnippet ? Theme.Colors.SurfaceSoft : Windows.UI.Color.FromArgb(0xFF, 0x1D, 0x22, 0x29);
        var darkBorder = LightSnippet ? Theme.Colors.Line : Windows.UI.Color.FromArgb(0xFF, 0x2D, 0x36, 0x44);
        var darkText = LightSnippet ? Theme.Colors.Ink : Windows.UI.Color.FromArgb(0xFF, 0xED, 0xF1, 0xF7);
        var darkLabel = LightSnippet ? Theme.Colors.Muted : Windows.UI.Color.FromArgb(0xFF, 0x9A, 0xA6, 0xB8);
        var darkButtonBg = LightSnippet ? Theme.Colors.Surface : Windows.UI.Color.FromArgb(0xFF, 0x23, 0x2A, 0x34);

        var header = new Grid
        {
            Background = SelfUITheme.Brush(darkHeader),
            Padding = LightSnippet ? new Thickness(12, 4, 8, 4) : new Thickness(12, 8, 12, 8),
            BorderBrush = SelfUITheme.Brush(darkBorder),
            BorderThickness = new Thickness(0, 0, 0, 1),
        };
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

        var leftHeader = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Filename))
        {
            var fn = MakeText(Filename, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, SelfUITheme.Brush(darkText));
            fn.VerticalAlignment = VerticalAlignment.Center;
            leftHeader.Children.Add(fn);
        }
        var langPillText = LanguageLabel ?? "代码";
        if (!string.IsNullOrWhiteSpace(Filename))
        {
            leftHeader.Children.Add(new Border
            {
                Background = SelfUITheme.Brush(darkButtonBg),
                BorderBrush = SelfUITheme.Brush(darkBorder),
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(5),
                Padding = new Thickness(6, 2, 6, 2),
                VerticalAlignment = VerticalAlignment.Center,
                Child = MakeText(langPillText, 11, SelfUITokens.WeightUi, SelfUITheme.Brush(darkLabel)),
            });
        }
        else
        {
            var lang = MakeText(langPillText, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, SelfUITheme.Brush(darkLabel));
            lang.VerticalAlignment = VerticalAlignment.Center;
            leftHeader.Children.Add(lang);
        }
        header.Children.Add(leftHeader);

        var rightActions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(CustomActionLabel))
        {
            var customBtn = new Button
            {
                Content = MakeText(CustomActionLabel, SelfUITokens.FontSmall, SelfUITokens.WeightUi, SelfUITheme.Brush(darkText)),
                MinHeight = 26,
                Padding = new Thickness(10, 3, 10, 3),
                CornerRadius = new CornerRadius(6),
                Background = SelfUITheme.Brush(darkButtonBg),
                BorderBrush = SelfUITheme.Brush(darkBorder),
                BorderThickness = new Thickness(1),
            };
            rightActions.Children.Add(customBtn);
        }
        if (!string.IsNullOrWhiteSpace(Filename))
        {
            var wrapBtn = new Button { Width = 28, Height = 26, Padding = new Thickness(0), CornerRadius = new CornerRadius(6), Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), BorderThickness = new Thickness(0), Content = SelfUIIcons.Create(SelfUIIconKind.TextWrap, 13, SelfUITheme.Brush(darkLabel)) };
            var copyIconBtn = new Button { Width = 28, Height = 26, Padding = new Thickness(0), CornerRadius = new CornerRadius(6), Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), BorderThickness = new Thickness(0), Content = SelfUIIcons.Create(SelfUIIconKind.Copy, 13, SelfUITheme.Brush(darkLabel)) };
            copyIconBtn.Click += (_, _) => CopyText(Code, OnCopy);
            var dlBtn = new Button { Width = 28, Height = 26, Padding = new Thickness(0), CornerRadius = new CornerRadius(6), Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), BorderThickness = new Thickness(0), Content = SelfUIIcons.Create(SelfUIIconKind.Download, 13, SelfUITheme.Brush(darkLabel)) };
            AutomationProperties.SetName(copyIconBtn, CopyLabel);
            rightActions.Children.Add(wrapBtn);
            rightActions.Children.Add(copyIconBtn);
            rightActions.Children.Add(dlBtn);
        }
        else if (LightSnippet || Snippet)
        {
            var wrapBtn = new Button { Width = 28, Height = 26, Padding = new Thickness(0), CornerRadius = new CornerRadius(6), Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), BorderThickness = new Thickness(0), Content = SelfUIIcons.Create(SelfUIIconKind.TextWrap, 13, SelfUITheme.Brush(darkLabel)) };
            var copyIconBtn = new Button { Width = 28, Height = 26, Padding = new Thickness(0), CornerRadius = new CornerRadius(6), Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent), BorderThickness = new Thickness(0), Content = SelfUIIcons.Create(SelfUIIconKind.Copy, 13, SelfUITheme.Brush(darkLabel)) };
            copyIconBtn.Click += (_, _) => CopyText(Code, OnCopy);
            AutomationProperties.SetName(copyIconBtn, CopyLabel);
            rightActions.Children.Add(wrapBtn);
            rightActions.Children.Add(copyIconBtn);
        }
        else
        {
            var copy = new Button
            {
                Content = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 5,
                    Children =
                    {
                        SelfUIIcons.Create(SelfUIIconKind.Copy, 13, SelfUITheme.Brush(darkText)),
                        MakeText(CopyLabel, SelfUITokens.FontSmall, SelfUITokens.WeightUi, SelfUITheme.Brush(darkText)),
                    },
                },
                MinHeight = 28,
                Padding = new Thickness(10, 4, 10, 4),
                CornerRadius = new CornerRadius(6),
                Background = SelfUITheme.Brush(darkButtonBg),
                Foreground = SelfUITheme.Brush(darkText),
                BorderBrush = SelfUITheme.Brush(darkBorder),
                BorderThickness = new Thickness(1),
            };
            copy.Click += (_, _) => CopyText(Code, OnCopy);
            rightActions.Children.Add(copy);
        }
        Grid.SetColumn(rightActions, 1);
        header.Children.Add(rightActions);
        var code = new TextBlock
        {
            Text = Code,
            FontFamily = MonoFontFamily,
            FontSize = SelfUITokens.FontUi,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = OnCopy is null,
            Foreground = SelfUITheme.Brush(darkText),
            Margin = LightSnippet ? new Thickness(12, 8, 12, 8) : new Thickness(12),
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
    public bool Secret { get; set; }
    public bool MaskValue { get; set; }
    /// <summary>Overrides the system clipboard with a host-provided copy destination.</summary>
    public Action<string>? OnCopy { get; set; }
    protected override void Build()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceXs };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var display = MaskValue && Value.Length > 4
            ? new string('•', Math.Max(8, Value.Length - 4)) + Value[^4..]
            : Value;
        var value = new TextBlock
        {
            Text = display,
            FontFamily = new FontFamily("Consolas"),
            FontSize = SelfUITokens.FontSmall,
            TextWrapping = TextWrapping.Wrap,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(8, 0, 4, 0),
            IsTextSelectionEnabled = OnCopy is null && !Secret && !MaskValue,
            Foreground = Theme.Colors.InkBrush,
        };
        var copy = new SelfUIButton
        {
            Text = Label,
            LeadingIcon = SelfUIIconKind.Copy,
            IconOnly = true,
            Variant = SelfUIButtonVariant.Ghost,
            Size = SelfUIControlSize.Small,
        };
        copy.Clicked += (_, _) => SelfUICodeBlock.CopyText(Value, OnCopy);
        Grid.SetColumn(copy, 1);
        grid.Children.Add(value);
        grid.Children.Add(copy);
        Root.Children.Add(MakePanel(grid, Theme.Colors.SurfaceSoftBrush, new Thickness(6, 5, 6, 5), SelfUITokens.RadiusControl));
    }
}
