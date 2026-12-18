using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native session navigation list.</summary>
public sealed class SelfUIChatSessionNavigation : SelfUIBaseControl
{
    public SelfUIChatSessionNavigation() => Refresh();
    public IList<SelfUIChatSession> Sessions { get; } = new List<SelfUIChatSession>();
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXxs };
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
            Background = session.Active ? Theme.Colors.AccentSoftBrush : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
            BorderThickness = new Thickness(0),
        };
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var copy = new StackPanel { Spacing = 1 };
        copy.Children.Add(MakeText(session.Title, SelfUITokens.FontSmall, session.Active ? SelfUITokens.WeightStrong : SelfUITokens.WeightUi));
        if (!string.IsNullOrWhiteSpace(session.Subtitle)) copy.Children.Add(MakeText(session.Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        row.Children.Add(copy);
        if (session.Unread > 0)
        {
            var badge = new SelfUIBadge { Text = session.Unread.ToString(), Tone = SelfUITone.Info };
            Grid.SetColumn(badge, 1);
            row.Children.Add(badge);
        }
        else if (!string.IsNullOrWhiteSpace(session.Meta))
        {
            var meta = MakeText(session.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            meta.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(meta, 1);
            row.Children.Add(meta);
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
    public SelfUIChatHistorySidebar() => Refresh();
    public IList<SelfUIChatSessionGroup> Groups { get; } = new List<SelfUIChatSessionGroup>();
    internal bool HideNewChatButton { get; set; }
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    public event EventHandler? NewChatRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm, Padding = new Thickness(8, 4, 8, 12) };
        if (!HideNewChatButton)
        {
            var create = new Button { Content = "新对话", HorizontalAlignment = HorizontalAlignment.Stretch };
            SelfUIControlStyles.StyleButton(create, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
            create.Click += (_, _) => NewChatRequested?.Invoke(this, EventArgs.Empty);
            panel.Children.Add(create);
        }
        foreach (var group in Groups)
        {
            var label = MakeText(group.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush);
            label.Margin = new Thickness(10, 8, 10, 2);
            panel.Children.Add(label);
            var navigation = new SelfUIChatSessionNavigation();
            foreach (var session in group.Sessions) navigation.Sessions.Add(session);
            navigation.SessionInvoked += (_, session) => SessionInvoked?.Invoke(this, session);
            panel.Children.Add(navigation);
        }
        Root.Children.Add(panel);
    }
}

/// <summary>Full-height native conversation sidebar.</summary>
public sealed class SelfUIChatConversationSidebar : SelfUIBaseControl
{
    public SelfUIChatConversationSidebar() => Refresh();
    public IList<SelfUIChatSessionGroup> Groups { get; } = new List<SelfUIChatSessionGroup>();
    public event EventHandler<SelfUIChatSession>? SessionInvoked;
    public event EventHandler? NewChatRequested;
    public event EventHandler? SearchRequested;
    protected override void Build()
    {
        var grid = new Grid();
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        var actions = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, Padding = new Thickness(10, 12, 10, 6) };
        actions.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        actions.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var create = new Button { Content = "新对话", HorizontalAlignment = HorizontalAlignment.Stretch };
        var search = new Button { Content = "搜索" };
        SelfUIControlStyles.StyleButton(create, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(search, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        create.Click += (_, _) => NewChatRequested?.Invoke(this, EventArgs.Empty);
        search.Click += (_, _) => SearchRequested?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(create);
        Grid.SetColumn(search, 1);
        actions.Children.Add(search);
        grid.Children.Add(actions);
        var history = new SelfUIChatHistorySidebar { HideNewChatButton = true };
        foreach (var group in Groups) history.Groups.Add(group);
        history.SessionInvoked += (_, session) => SessionInvoked?.Invoke(this, session);
        var scroll = new ScrollViewer { Content = history, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
        Grid.SetRow(scroll, 1);
        grid.Children.Add(scroll);
        Root.Children.Add(new Border { Background = Theme.Colors.SurfaceSoftBrush, Child = grid });
    }
}

/// <summary>Native tool exploration summary.</summary>
public sealed class SelfUIChatExploration : SelfUIBaseControl
{
    public SelfUIChatExploration() => Refresh();
    public string Title { get; set; } = "探索";
    public string? Summary { get; set; }
    public IList<SelfUIChatToolDetail> Steps { get; } = new List<SelfUIChatToolDetail>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (!string.IsNullOrWhiteSpace(Summary)) panel.Children.Add(MakeText(Summary, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var step in Steps)
        {
            panel.Children.Add(MakeText(step.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            panel.Children.Add(new SelfUIChatCommandOutput { Text = step.Detail });
        }
        Root.Children.Add(new SelfUIChatActivity { Title = Title, Status = SelfUIActivityStatus.Complete, Body = panel, IsExpanded = false });
    }
}

/// <summary>Native chat landing state with starter prompts.</summary>
public sealed class SelfUIChatLanding : SelfUIBaseControl
{
    public SelfUIChatLanding() => Refresh();
    public string Title { get; set; } = "开始新对话";
    public string? Description { get; set; }
    public FrameworkElement? Composer { get; set; }
    public IList<SelfUIChatFollowUp> Prompts { get; } = new List<SelfUIChatFollowUp>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd, HorizontalAlignment = HorizontalAlignment.Stretch };
        panel.Children.Add(MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading));
        if (!string.IsNullOrWhiteSpace(Description)) panel.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var prompts = new SelfUIChatFollowUps();
        foreach (var prompt in Prompts) prompts.Items.Add(prompt);
        panel.Children.Add(prompts);
        if (Composer is not null) panel.Children.Add(Composer);
        Root.Children.Add(panel);
    }
}

/// <summary>Native message-level edit, copy and delete actions.</summary>
public sealed class SelfUIChatMessageActions : SelfUIBaseControl
{
    public SelfUIChatMessageActions() => Refresh();
    public SelfUIChatMessageData? Message { get; set; }
    public event EventHandler<SelfUIChatMessageData>? CopyRequested;
    public event EventHandler<SelfUIChatMessageData>? EditRequested;
    public event EventHandler<SelfUIChatMessageData>? DeleteRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        var copy = new Button { Content = "复制" };
        var edit = new Button { Content = "编辑" };
        var delete = new Button { Content = "删除" };
        SelfUIControlStyles.StyleButton(copy, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(edit, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(delete, Theme, SelfUIButtonVariant.Danger, SelfUIControlSize.Small);
        copy.Click += (_, _) => { if (Message is not null) CopyRequested?.Invoke(this, Message); };
        edit.Click += (_, _) => { if (Message is not null) EditRequested?.Invoke(this, Message); };
        delete.Click += (_, _) => { if (Message is not null) DeleteRequested?.Invoke(this, Message); };
        row.Children.Add(copy);
        row.Children.Add(edit);
        row.Children.Add(delete);
        Root.Children.Add(row);
    }
}

/// <summary>Native artifact side panel. The host owns artifact materialization.</summary>
public sealed class SelfUIChatArtifactPanel : SelfUIBaseControl
{
    public SelfUIChatArtifactPanel() => Refresh();
    public string Title { get; set; } = "产物";
    public string? Meta { get; set; }
    public FrameworkElement? Preview { get; set; }
    public event EventHandler? OpenRequested;
    public event EventHandler? DownloadRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (!string.IsNullOrWhiteSpace(Meta)) panel.Children.Add(MakeText(Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (Preview is not null) panel.Children.Add(Preview);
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
        Root.Children.Add(new SelfUICard { Title = Title, Body = panel });
    }
}

/// <summary>Native host-rendered sandbox surface. Embedded web content is intentionally not used.</summary>
public sealed class SelfUISandboxPreview : SelfUIBaseControl
{
    public SelfUISandboxPreview() => Refresh();
    public string Title { get; set; } = "沙箱预览";
    public string Status { get; set; } = "已就绪";
    public FrameworkElement? Preview { get; set; }
    public event EventHandler? ReloadRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        head.Children.Add(new SelfUIBadge { Text = Status, Tone = SelfUITone.Success });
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

/// <summary>Native project selector dialog used by chat.</summary>
public sealed class SelfUIChatProjectDialog : SelfUIBaseControl
{
    public SelfUIChatProjectDialog() => Refresh();
    public string Title { get; set; } = "选择项目";
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Projects { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? ProjectSelected;

    public async Task<string?> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIChatProjectDialog must be loaded before ShowAsync.");
        var list = new ListView { MinHeight = 44, MaxHeight = 280, SelectionMode = ListViewSelectionMode.Single };
        foreach (var project in Projects)
        {
            list.Items.Add(new ListViewItem { Content = project.Label, Tag = project.Value, MinHeight = SelfUITokens.SizeTouchTarget });
            if (project.Value == SelectedValue) list.SelectedIndex = list.Items.Count - 1;
        }
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Title,
            Content = list,
            PrimaryButtonText = "选择",
            CloseButtonText = "取消",
            DefaultButton = ContentDialogButton.Primary,
            IsPrimaryButtonEnabled = list.SelectedItem is not null,
        };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
        list.SelectionChanged += (_, _) => dialog.IsPrimaryButtonEnabled = list.SelectedItem is not null;
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.Primary || list.SelectedItem is not ListViewItem item || item.Tag is not string value) return null;
        SelectedValue = value;
        ProjectSelected?.Invoke(this, value);
        return value;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}
