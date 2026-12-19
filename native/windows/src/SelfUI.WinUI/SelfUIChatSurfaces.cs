using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native session navigation list.</summary>
public sealed class SelfUIChatSessionNavigation : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatSessionNavigation() => Refresh();
    public IList<SelfUIChatSession> Sessions { get; } = new List<SelfUIChatSession>();
    public bool ShowNewChat { get; set; }
    public event EventHandler? NewChatRequested;
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXxs };
        if (ShowNewChat)
        {
            var newRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            newRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SquarePen, 14, Theme.Colors.InkBrush));
            newRow.Children.Add(MakeText("新建会话", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
            var create = new Button
            {
                Content = newRow,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Left,
                MinHeight = 36,
                CornerRadius = new CornerRadius(8),
                Padding = new Thickness(10, 6, 10, 6),
                Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(0),
            };
            create.Click += (_, _) => NewChatRequested?.Invoke(this, EventArgs.Empty);
            panel.Children.Add(create);
        }
        foreach (var session in Sessions) panel.Children.Add(MakeSessionButton(session));
        Root.Children.Add(panel);
    }

    private Button MakeSessionButton(SelfUIChatSession session)
    {
        var button = new Button
        {
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            MinHeight = 36,
            CornerRadius = new CornerRadius(8),
            Padding = new Thickness(10, 6, 10, 6),
            Background = session.Active
                ? new SolidColorBrush(Windows.UI.Color.FromArgb(20, Theme.Colors.Ink.R, Theme.Colors.Ink.G, Theme.Colors.Ink.B))
                : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
            BorderThickness = new Thickness(0),
        };
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var copy = new StackPanel { Spacing = 1 };
        copy.Children.Add(MakeText(session.Title, SelfUITokens.FontSmall, session.Active ? SelfUITokens.WeightStrong : SelfUITokens.WeightUi));
        if (!string.IsNullOrWhiteSpace(session.Subtitle))
        {
            var sub = MakeText(session.Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            sub.MaxLines = 1;
            sub.TextTrimming = TextTrimming.CharacterEllipsis;
            copy.Children.Add(sub);
        }
        row.Children.Add(copy);
        if (session.Unread > 0 || !string.IsNullOrWhiteSpace(session.Meta))
        {
            var right = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            if (!string.IsNullOrWhiteSpace(session.Meta))
            {
                right.Children.Add(MakeText(session.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            }
            if (session.Unread > 0)
            {
                right.Children.Add(new Border
                {
                    Width = 6,
                    Height = 6,
                    CornerRadius = new CornerRadius(3),
                    Background = Theme.Colors.ActivityBadgeBrush,
                    VerticalAlignment = VerticalAlignment.Center,
                });
            }
            Grid.SetColumn(right, 1);
            row.Children.Add(right);
        }
        button.Content = row;
        AutomationProperties.SetName(button, session.Title);
        button.Click += (_, _) => SessionInvoked?.Invoke(this, session);
        return button;
    }
}

/// <summary>Grouped native conversation history.</summary>
public sealed class SelfUIChatHistorySidebar : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatHistorySidebar() => Refresh();
    public IList<SelfUIChatSessionGroup> Groups { get; } = new List<SelfUIChatSessionGroup>();
    public string? BrandName { get; set; }
    internal bool HideNewChatButton { get; set; }
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    public event EventHandler? NewChatRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm, Padding = new Thickness(8, 4, 8, 12) };
        if (!string.IsNullOrWhiteSpace(BrandName))
        {
            var brandBar = new Grid { ColumnSpacing = 4, Padding = new Thickness(6, 6, 2, 2) };
            brandBar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            brandBar.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var brandLeft = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
            brandLeft.Children.Add(MakeText(BrandName, 14, SelfUITokens.WeightStrong));
            brandLeft.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
            brandBar.Children.Add(brandLeft);
            var brandIcons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            brandIcons.Children.Add(new SelfUIChatActivityViewButton { IsOpen = true, HasUnread = Groups.Any(g => g.Sessions.Any(s => s.Unread > 0)) });
            brandIcons.Children.Add(new SelfUIButton { Text = "搜索", LeadingIcon = SelfUIIconKind.Search, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small });
            Grid.SetColumn(brandIcons, 1);
            brandBar.Children.Add(brandIcons);
            panel.Children.Add(brandBar);
        }
        if (!HideNewChatButton)
        {
            var newRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            newRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SquarePen, 14, Theme.Colors.SidebarTextBrush));
            newRow.Children.Add(MakeText("新对话", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.SidebarTextBrush));
            var create = new Button
            {
                Content = newRow,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Left,
                MinHeight = 36,
                CornerRadius = new CornerRadius(8),
                Padding = new Thickness(10, 6, 10, 6),
                Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(0),
            };
            create.Click += (_, _) => NewChatRequested?.Invoke(this, EventArgs.Empty);
            panel.Children.Add(create);
        }
        foreach (var group in Groups) AddGroup(panel, group, 0);
        if (!HideNewChatButton && !string.IsNullOrWhiteSpace(BrandName))
        {
            Root.Children.Add(new Border
            {
                Background = Theme.Colors.SidebarSurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel),
                Child = panel,
            });
            return;
        }
        Root.Children.Add(panel);
    }

    private void AddGroup(StackPanel target, SelfUIChatSessionGroup group, int depth)
    {
        var leadingIcon = group.Icon ?? (group.Title is "web" or "docs" ? SelfUIIconKind.Folder : (SelfUIIconKind?)null);
        var headerRow = new Grid { ColumnSpacing = 6, Margin = new Thickness(10 + depth * 10, depth > 0 ? 4 : 8, 10, 2) };
        headerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        headerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var left = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
        if (leadingIcon is { } iconKind) left.Children.Add(SelfUIIcons.Create(iconKind, 13, Theme.Colors.SidebarLabelBrush));
        left.Children.Add(MakeText(group.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.SidebarLabelBrush));
        left.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.SidebarLabelBrush));
        headerRow.Children.Add(left);
        var trailing = group.TrailingIcons;
        if (trailing is { Count: > 0 })
        {
            var icons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            foreach (var icon in trailing) icons.Children.Add(SelfUIIcons.Create(icon, 12, Theme.Colors.SidebarLabelBrush));
            Grid.SetColumn(icons, 1);
            headerRow.Children.Add(icons);
        }
        else if (group.Title == "优先事项")
        {
            var icons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            icons.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SlidersHorizontal, 12, Theme.Colors.SidebarLabelBrush));
            icons.Children.Add(SelfUIIcons.Create(SelfUIIconKind.Eraser, 12, Theme.Colors.SidebarLabelBrush));
            Grid.SetColumn(icons, 1);
            headerRow.Children.Add(icons);
        }
        target.Children.Add(headerRow);
        if (group.Sessions.Count > 0)
        {
            var navigation = new SelfUIChatSessionNavigation();
            foreach (var session in group.Sessions) navigation.Sessions.Add(session);
            navigation.SessionInvoked += (_, session) => SessionInvoked?.Invoke(this, session);
            target.Children.Add(navigation);
        }
        if (group.Subgroups is { Count: > 0 })
        {
            foreach (var sub in group.Subgroups) AddGroup(target, sub, depth + 1);
        }
        else if (group.Sessions.Count == 0 && !string.IsNullOrWhiteSpace(group.EmptyLabel))
        {
            var emptyText = MakeText(group.EmptyLabel, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.SidebarLabelBrush);
            emptyText.Margin = new Thickness(10 + depth * 10, 4, 10, 6);
            target.Children.Add(emptyText);
        }
    }
}

/// <summary>Full-height native conversation sidebar.</summary>
public sealed class SelfUIChatConversationSidebar : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatConversationSidebar() => Refresh();
    public string? BrandName { get; set; } = "SelfUI";
    public bool BorderedCard { get; set; }
    public bool ShowNewChat { get; set; } = true;
    public bool ShowBrandChevron { get; set; } = true;
    public bool? HasUnread { get; set; }
    public string NewChatLabel { get; set; } = "新聊天";
    public IList<SelfUIChatSessionGroup> Groups { get; } = new List<SelfUIChatSessionGroup>();
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    public event EventHandler? NewChatRequested;
    public event EventHandler? SearchRequested;
    private static bool HasUnreadSession(IEnumerable<SelfUIChatSessionGroup> groups) =>
        groups.Any(g => g.Sessions.Any(s => s.Unread > 0) || (g.Subgroups is { Count: > 0 } && HasUnreadSession(g.Subgroups)));
    protected override void Build()
    {
        var grid = new Grid();
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });

        var brandBar = new Grid { ColumnSpacing = 4, Padding = new Thickness(14, 10, 10, 4) };
        brandBar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        brandBar.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var brandLeft = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(BrandName))
        {
            brandLeft.Children.Add(MakeText(BrandName, 14, SelfUITokens.WeightStrong));
            if (ShowBrandChevron) brandLeft.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
        }
        brandBar.Children.Add(brandLeft);
        var brandIcons = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        var bell = new SelfUIChatActivityViewButton { IsOpen = false, HasUnread = HasUnread ?? HasUnreadSession(Groups) };
        var search = new SelfUIButton { Text = "搜索", LeadingIcon = SelfUIIconKind.Search, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        search.Clicked += (_, _) => SearchRequested?.Invoke(this, EventArgs.Empty);
        brandIcons.Children.Add(bell);
        brandIcons.Children.Add(search);
        Grid.SetColumn(brandIcons, 1);
        brandBar.Children.Add(brandIcons);
        grid.Children.Add(brandBar);

        if (ShowNewChat)
        {
            var newRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            newRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SquarePen, 14, Theme.Colors.SidebarTextBrush));
            newRow.Children.Add(MakeText(NewChatLabel, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.SidebarTextBrush));
            var create = new Button
            {
                Content = newRow,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Left,
                MinHeight = 36,
                CornerRadius = new CornerRadius(8),
                Padding = new Thickness(10, 6, 10, 6),
                Margin = new Thickness(8, 2, 8, 4),
                Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(0),
            };
            create.Click += (_, _) => NewChatRequested?.Invoke(this, EventArgs.Empty);
            Grid.SetRow(create, 1);
            grid.Children.Add(create);
        }

        var history = new SelfUIChatHistorySidebar { HideNewChatButton = true };
        foreach (var group in Groups) history.Groups.Add(group);
        history.SessionInvoked += (_, session) => SessionInvoked?.Invoke(this, session);
        var scroll = new ScrollViewer { Content = history, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
        Grid.SetRow(scroll, 2);
        grid.Children.Add(scroll);
        Root.Children.Add(BorderedCard
            ? new Border { Background = Theme.Colors.SidebarSurfaceBrush, BorderBrush = Theme.Colors.LineBrush, BorderThickness = new Thickness(1), CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel), Child = grid }
            : new Border { Background = Theme.Colors.SidebarSurfaceBrush, BorderBrush = Theme.Colors.SidebarBorderBrush, BorderThickness = new Thickness(0, 0, 1, 0), Child = grid });
    }
}

/// <summary>Native tool exploration summary.</summary>
public sealed class SelfUIChatExploration : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatExploration() => Refresh();
    public string Title { get; set; } = "探索";
    public string? Summary { get; set; }
    public IList<SelfUIChatToolDetail> Steps { get; } = new List<SelfUIChatToolDetail>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 6 };
        if (!string.IsNullOrWhiteSpace(Summary)) panel.Children.Add(MakeText(Summary, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var step in Steps)
        {
            var isRead = step.Title.Contains("读", StringComparison.Ordinal) || step.Title.Contains("Read", StringComparison.OrdinalIgnoreCase);
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
            row.Children.Add(SelfUIIcons.Create(isRead ? SelfUIIconKind.FileText : SelfUIIconKind.Search, 14, Theme.Colors.MutedBrush));
            var verb = isRead ? "Read" : "Searched for";
            row.Children.Add(MakeText(verb, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            var detail = MakeText(step.Detail, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush);
            if (isRead) detail.TextDecorations = Windows.UI.Text.TextDecorations.Underline;
            row.Children.Add(detail);
            panel.Children.Add(row);
        }
        Root.Children.Add(panel);
    }
}

/// <summary>Native chat landing state with starter prompts.</summary>
public sealed class SelfUIChatLanding : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatLanding() => Refresh();
    public string Title { get; set; } = "开始新对话";
    public string? Description { get; set; }
    public FrameworkElement? Composer { get; set; }
    public IList<SelfUIChatFollowUp> Prompts { get; } = new List<SelfUIChatFollowUp>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd, HorizontalAlignment = HorizontalAlignment.Stretch };
        var titleBlock = MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading);
        titleBlock.HorizontalAlignment = HorizontalAlignment.Center;
        titleBlock.TextAlignment = TextAlignment.Center;
        panel.Children.Add(titleBlock);
        if (!string.IsNullOrWhiteSpace(Description))
        {
            var descBlock = MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            descBlock.HorizontalAlignment = HorizontalAlignment.Center;
            descBlock.TextAlignment = TextAlignment.Center;
            panel.Children.Add(descBlock);
        }
        var prompts = new StackPanel { Spacing = SelfUITokens.SpaceXs, HorizontalAlignment = HorizontalAlignment.Stretch };
        foreach (var prompt in Prompts)
        {
            var btn = new Button { Content = prompt.Label, HorizontalAlignment = HorizontalAlignment.Stretch };
            SelfUIControlStyles.StyleButton(btn, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Default);
            btn.Click += (_, _) => prompt.OnSelect?.Invoke();
            prompts.Children.Add(btn);
        }
        panel.Children.Add(prompts);
        if (Composer is not null) panel.Children.Add(Composer);
        Root.Children.Add(panel);
    }
}

/// <summary>Native message-level edit, copy and delete actions.</summary>
public sealed class SelfUIChatMessageActions : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatMessageActions() => Refresh();
    public SelfUIChatMessageData? Message { get; set; }
    public bool CompactFeedbackOnly { get; set; }
    public event EventHandler<SelfUIChatMessageData>? CopyRequested;
    public event EventHandler<SelfUIChatMessageData>? EditRequested;
    public event EventHandler<SelfUIChatMessageData>? DeleteRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2 };
        if (CompactFeedbackOnly)
        {
            var up = new SelfUIButton { Text = "赞", LeadingIcon = SelfUIIconKind.ThumbsUp, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
            up.Clicked += (_, _) => { if (Message is not null) CopyRequested?.Invoke(this, Message); };
            row.Children.Add(up);
            Root.Children.Add(row);
            return;
        }
        var copy = new SelfUIButton { Text = "复制", LeadingIcon = SelfUIIconKind.Copy, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var edit = new SelfUIButton { Text = "编辑", LeadingIcon = SelfUIIconKind.Pencil, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var delete = new SelfUIButton { Text = "删除", LeadingIcon = SelfUIIconKind.Trash, IconOnly = true, Variant = SelfUIButtonVariant.Danger, Size = SelfUIControlSize.Small };
        copy.Clicked += (_, _) => { if (Message is not null) CopyRequested?.Invoke(this, Message); };
        edit.Clicked += (_, _) => { if (Message is not null) EditRequested?.Invoke(this, Message); };
        delete.Clicked += (_, _) => { if (Message is not null) DeleteRequested?.Invoke(this, Message); };
        row.Children.Add(copy);
        row.Children.Add(edit);
        row.Children.Add(delete);
        Root.Children.Add(row);
    }
}

/// <summary>Native artifact side panel. The host owns artifact materialization.</summary>
public sealed class SelfUIChatArtifactPanel : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatArtifactPanel() => Refresh();
    public string Title { get; set; } = "产物";
    public string? Meta { get; set; }
    public FrameworkElement? Preview { get; set; }
    public bool ShowActions { get; set; } = true;
    public event EventHandler? OpenRequested;
    public event EventHandler? DownloadRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Top };
        if (!string.IsNullOrWhiteSpace(Title)) panel.Children.Add(MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
        if (!string.IsNullOrWhiteSpace(Meta)) panel.Children.Add(MakeText(Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (Preview is not null)
        {
            if (Preview.Parent is Panel oldParent) oldParent.Children.Remove(Preview);
            panel.Children.Add(Preview);
        }
        if (ShowActions)
        {
            var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
            var open = new Button { Content = "打开" };
            var download = new Button { Content = "保存副本" };
            SelfUIControlStyles.StyleButton(open, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
            SelfUIControlStyles.StyleButton(download, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            open.Click += (_, _) => OpenRequested?.Invoke(this, EventArgs.Empty);
            download.Click += (_, _) => DownloadRequested?.Invoke(this, EventArgs.Empty);
            actions.Children.Add(open);
            actions.Children.Add(download);
            panel.Children.Add(actions);
        }
        var card = MakePanel(panel, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusCard);
        if (!double.IsNaN(Height)) card.Height = Height;
        if (MinHeight > 0) card.MinHeight = MinHeight;
        Root.Children.Add(card);
    }
}

/// <summary>Native host-rendered sandbox surface. Embedded web content is intentionally not used.</summary>
public sealed class SelfUISandboxPreview : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUISandboxPreview() => Refresh();
    public string Title { get; set; } = "沙箱预览";
    public string Status { get; set; } = "已就绪";
    public bool Minimal { get; set; } = true;
    public FrameworkElement? Preview { get; set; }
    public event EventHandler? ReloadRequested;
    protected override void Build()
    {
        if (Minimal && ReloadRequested is null)
        {
            var inner = Preview ?? MakeText("静态隔离预览", SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            Root.Children.Add(MakePanel(inner, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusPanel));
            return;
        }
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        head.Children.Add(new SelfUIBadge { Text = Status, Tone = SelfUITokens.SpaceSm > 0 ? SelfUITone.Success : SelfUITone.Success });
        var reload = new Button { Content = "重新加载" };
        SelfUIControlStyles.StyleButton(reload, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        reload.Click += (_, _) => ReloadRequested?.Invoke(this, EventArgs.Empty);
        Grid.SetColumn(reload, 1);
        head.Children.Add(reload);
        panel.Children.Add(head);
        panel.Children.Add(Preview ?? new Grid());
        Root.Children.Add(new SelfUICard { Title = Title, Body = panel });
    }
}

/// <summary>Native project selector and add-project dialog used by chat.</summary>
public sealed class SelfUIChatProjectDialog : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatProjectDialog() => Refresh();
    public string Title { get; set; } = "选择项目";
    public string? SelectedValue { get; set; }
    public bool CreateMode { get; set; }
    public string NewProjectName { get; set; } = string.Empty;
    public string NewProjectPath { get; set; } = string.Empty;
    public IList<SelfUIChatChoice> Projects { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? ProjectSelected;
    public event EventHandler<(string Name, string Path)>? ProjectCreated;

    public async Task<string?> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIChatProjectDialog must be loaded before ShowAsync.");
        var isCreate = CreateMode || Projects.Count == 0;
        var container = new StackPanel { Spacing = SelfUITokens.SpaceSm, MinWidth = 340 };
        var list = new ListView { MinHeight = 44, MaxHeight = 260, SelectionMode = ListViewSelectionMode.Single };
        foreach (var project in Projects)
        {
            list.Items.Add(new ListViewItem { Content = project.Label, Tag = project.Value, MinHeight = SelfUITokens.SizeTouchTarget });
            if (project.Value == SelectedValue) list.SelectedIndex = list.Items.Count - 1;
        }
        var nameBox = new TextBox { Text = NewProjectName, PlaceholderText = "例如：selfui-web" };
        var pathBox = new TextBox { Text = NewProjectPath, PlaceholderText = "例如：/workspace/selfui" };
        SelfUIControlStyles.StyleTextBox(nameBox, Theme);
        SelfUIControlStyles.StyleTextBox(pathBox, Theme);
        AutomationProperties.SetName(nameBox, "项目名称");
        AutomationProperties.SetName(pathBox, "工作目录");
        var nameField = new StackPanel { Spacing = 4, Children = { MakeText("项目名称", SelfUITokens.FontLabel, SelfUITokens.WeightLabel), nameBox } };
        var pathField = new StackPanel { Spacing = 4, Children = { MakeText("工作目录", SelfUITokens.FontLabel, SelfUITokens.WeightLabel), pathBox } };
        var createForm = new StackPanel { Spacing = SelfUITokens.SpaceSm, Children = { nameField, pathField } };
        var switchMode = new Button { Content = isCreate ? "选择已有项目" : "添加项目" };
        SelfUIControlStyles.StyleButton(switchMode, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        switchMode.Visibility = Projects.Count > 0 ? Visibility.Visible : Visibility.Collapsed;

        void SyncMode(ContentDialog targetDialog)
        {
            list.Visibility = isCreate ? Visibility.Collapsed : Visibility.Visible;
            createForm.Visibility = isCreate ? Visibility.Visible : Visibility.Collapsed;
            switchMode.Content = isCreate ? "选择已有项目" : "添加项目";
            targetDialog.Title = isCreate && Title == "选择项目" ? "添加项目" : Title;
            targetDialog.PrimaryButtonText = isCreate ? "创建" : "选择";
            targetDialog.IsPrimaryButtonEnabled = isCreate
                ? !string.IsNullOrWhiteSpace(NewProjectName)
                : list.SelectedItem is not null;
        }

        container.Children.Add(list);
        container.Children.Add(createForm);
        container.Children.Add(switchMode);

        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Title,
            Content = container,
            PrimaryButtonText = "选择",
            CloseButtonText = "取消",
            DefaultButton = ContentDialogButton.Primary,
        };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
        SyncMode(dialog);
        list.SelectionChanged += (_, _) => { if (!isCreate) dialog.IsPrimaryButtonEnabled = list.SelectedItem is not null; };
        nameBox.TextChanged += (_, _) => { NewProjectName = nameBox.Text; if (isCreate) dialog.IsPrimaryButtonEnabled = !string.IsNullOrWhiteSpace(NewProjectName); };
        pathBox.TextChanged += (_, _) => { NewProjectPath = pathBox.Text; };
        switchMode.Click += (_, _) =>
        {
            isCreate = !isCreate;
            CreateMode = isCreate;
            SyncMode(dialog);
        };
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.Primary) return null;
        if (isCreate)
        {
            var created = NewProjectName.Trim();
            if (string.IsNullOrEmpty(created)) return null;
            ProjectCreated?.Invoke(this, (created, NewProjectPath.Trim()));
            SelectedValue = created;
            ProjectSelected?.Invoke(this, created);
            return created;
        }
        if (list.SelectedItem is not ListViewItem item || item.Tag is not string value) return null;
        SelectedValue = value;
        ProjectSelected?.Invoke(this, value);
        return value;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}
