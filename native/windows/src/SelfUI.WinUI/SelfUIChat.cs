using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.ApplicationModel.DataTransfer;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

public sealed record SelfUIChatAttachment(string Name, long SizeBytes = 0, string? MimeType = null, ImageSource? Image = null, object? NativeFile = null);
public sealed record SelfUIChatMessageData(
    string Id,
    SelfUIChatRole Role,
    string Content,
    string? Author = null,
    string? Timestamp = null,
    SelfUIActivityStatus Status = SelfUIActivityStatus.Complete,
    IReadOnlyList<SelfUIChatAttachment>? Attachments = null);
public sealed record SelfUIChatSession(string Id, string Title, string? Subtitle = null, string? Meta = null, bool Active = false, int Unread = 0);
public sealed record SelfUIChatSessionGroup(string Title, IReadOnlyList<SelfUIChatSession> Sessions);
public sealed record SelfUIChatFollowUp(string Label, Action? OnSelect = null);
public sealed record SelfUIChatPlanItem(string Title, string? Description = null, SelfUIActivityStatus Status = SelfUIActivityStatus.Pending);
public sealed record SelfUIChatToolDetail(string Title, string Detail);
public sealed record SelfUIChatCommand(string Command, string? Output = null, int? ExitCode = null, SelfUIActivityStatus Status = SelfUIActivityStatus.Pending);
public sealed record SelfUIChatFileChange(string Path, string Status = "modified", int Additions = 0, int Deletions = 0, string? Patch = null);
public sealed record SelfUIChatApprovalRequest(string Title, string Description, SelfUIActivityStatus Status = SelfUIActivityStatus.Blocked, string? Command = null);
public sealed record SelfUIChatChoice(string Value, string Label, string? Description = null);
public sealed record SelfUIChatVoiceState(bool Available = true, bool Recording = false, bool Paused = false, long DurationMs = 0, IReadOnlyList<float>? Levels = null);

/// <summary>Native chat layout. The host owns transport, persistence and permissions.</summary>
public sealed class SelfUIChatPage : SelfUIBaseControl
{
    public SelfUIChatPage() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public FrameworkElement? Sidebar { get; set; }
    public FrameworkElement? HeaderActions { get; set; }
    public FrameworkElement? Body { get; set; }
    public FrameworkElement? Composer { get; set; }
    protected override void Build()
    {
        VerticalContentAlignment = VerticalAlignment.Stretch;
        var grid = new Grid { Background = Theme.Colors.CanvasBrush, VerticalAlignment = VerticalAlignment.Stretch };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = Sidebar is null ? new GridLength(0) : new GridLength(268, GridUnitType.Pixel) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        if (Sidebar is not null)
        {
            grid.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 0, 1, 0),
                Child = Sidebar,
            });
        }
        var main = new Grid { Background = Theme.Colors.CanvasBrush };
        main.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        main.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        main.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        main.Children.Add(new SelfUIChatHeader { Title = Title, Subtitle = Subtitle, Actions = HeaderActions });
        var bodyHost = new Border
        {
            MaxWidth = 820,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Padding = new Thickness(24, 16, 24, 16),
            Child = Body ?? new Grid(),
        };
        var scroll = new ScrollViewer
        {
            Content = new Grid
            {
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Children = { bodyHost },
            },
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollMode = ScrollMode.Disabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
        };
        Grid.SetRow(scroll, 1);
        main.Children.Add(scroll);
        if (Composer is not null)
        {
            var composerHost = new Border
            {
                MaxWidth = 820,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Padding = new Thickness(24, 8, 24, 16),
                Child = Composer,
            };
            Grid.SetRow(composerHost, 2);
            main.Children.Add(composerHost);
        }
        Grid.SetColumn(main, 1);
        grid.Children.Add(main);
        Content = grid;
    }
}

/// <summary>Native chat header.</summary>
public sealed class SelfUIChatHeader : SelfUIBaseControl
{
    public SelfUIChatHeader() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public string? Status { get; set; }
    public FrameworkElement? Actions { get; set; }
    public bool SidebarOpen { get; set; }
    public event EventHandler? SidebarToggleRequested;
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 56, Padding = new Thickness(SelfUITokens.SpaceMd), Background = Theme.Colors.SurfaceBrush };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (SidebarToggleRequested is not null)
        {
            var menu = new SelfUIChatSidebarToggle { IsOpen = SidebarOpen };
            menu.Click += (_, _) => SidebarToggleRequested?.Invoke(this, EventArgs.Empty);
            grid.Children.Add(menu);
        }
        var copy = new StackPanel { Spacing = 1 };
        var heading = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        heading.Children.Add(MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
        if (!string.IsNullOrWhiteSpace(Status)) heading.Children.Add(new SelfUIBadge { Text = Status });
        copy.Children.Add(heading);
        if (!string.IsNullOrWhiteSpace(Subtitle)) copy.Children.Add(MakeText(Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        grid.Children.Add(copy);
        if (Actions is not null) { Grid.SetColumn(Actions, 2); grid.Children.Add(Actions); }
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(0, 0, 0, 1),
            Child = grid,
        });
    }
}

/// <summary>Native chat workspace with optional artifact pane.</summary>
public sealed class SelfUIChatWorkspace : SelfUIBaseControl
{
    public SelfUIChatWorkspace() => Refresh();
    public bool ArtifactOpen { get; set; }
    public FrameworkElement? Artifact { get; set; }
    public FrameworkElement? Body { get; set; }
    protected override void Build()
    {
        var grid = new Grid();
        var primary = Body ?? new Grid();
        grid.Children.Add(primary);
        if (ArtifactOpen && Artifact is { } artifact)
        {
            var sideColumn = new ColumnDefinition();
            var secondRow = new RowDefinition();
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(sideColumn);
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            grid.RowDefinitions.Add(secondRow);
            grid.Children.Add(artifact);
            void Arrange(bool wide)
            {
                sideColumn.Width = new GridLength(wide ? 400 : 0);
                secondRow.Height = wide ? new GridLength(0) : GridLength.Auto;
                grid.ColumnSpacing = wide ? SelfUITokens.SpaceLg : 0;
                grid.RowSpacing = wide ? 0 : SelfUITokens.SpaceMd;
                Grid.SetColumn(artifact, wide ? 1 : 0);
                Grid.SetRow(artifact, wide ? 0 : 1);
            }
            Arrange(false);
            grid.SizeChanged += (_, args) =>
            {
                const double splitWidth = 960;
                if ((args.PreviousSize.Width >= splitWidth) != (args.NewSize.Width >= splitWidth))
                    Arrange(args.NewSize.Width >= splitWidth);
            };
        }
        Root.Children.Add(grid);
    }
}

/// <summary>Native chat header action buttons.</summary>
public sealed class SelfUIChatHeaderActions : SelfUIBaseControl
{
    public SelfUIChatHeaderActions() => Refresh();
    public bool FindOpen { get; set; }
    public bool ReviewOpen { get; set; }
    public event EventHandler? FindRequested;
    public event EventHandler? ReviewRequested;
    public event EventHandler? MoreRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Center };
        var find = new Button { Content = FindOpen ? "关闭查找" : "查找" };
        var review = new Button { Content = ReviewOpen ? "关闭审阅" : "审阅" };
        var more = new Button { Content = "•••", MinWidth = 34 };
        SelfUIControlStyles.StyleButton(find, Theme, FindOpen ? SelfUIButtonVariant.Primary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(review, Theme, ReviewOpen ? SelfUIButtonVariant.Primary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(more, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        find.Click += (_, _) => FindRequested?.Invoke(this, EventArgs.Empty);
        review.Click += (_, _) => ReviewRequested?.Invoke(this, EventArgs.Empty);
        more.Click += (_, _) => MoreRequested?.Invoke(this, EventArgs.Empty);
        row.Children.Add(find);
        row.Children.Add(review);
        row.Children.Add(more);
        Root.Children.Add(row);
    }
}

/// <summary>Native user message bubble.</summary>
public sealed class SelfUIChatUserMessage : SelfUIBaseControl
{
    public SelfUIChatUserMessage() => Refresh();
    public string Message { get; set; } = string.Empty;
    public string? Author { get; set; }
    public string? Timestamp { get; set; }
    public FrameworkElement? Actions { get; set; }
    protected override void Build()
    {
        var meta = string.Join(" · ", new[] { Author, Timestamp }.Where(value => !string.IsNullOrWhiteSpace(value)));
        if (meta.Length > 0)
        {
            var metaText = MakeText(meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            metaText.HorizontalAlignment = HorizontalAlignment.Right;
            Root.Children.Add(metaText);
        }
        var bubble = new Border { MaxWidth = 680, HorizontalAlignment = HorizontalAlignment.Right, Background = Theme.Colors.AccentSoftBrush, CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel), Padding = new Thickness(SelfUITokens.SpaceMd), Child = MakeText(Message, SelfUITokens.FontBody) };
        Root.Children.Add(bubble);
        if (Actions is not null) { Actions.HorizontalAlignment = HorizontalAlignment.Right; Root.Children.Add(Actions); }
    }
}

/// <summary>Native assistant reply actions.</summary>
public sealed class SelfUIChatReplyActions : SelfUIBaseControl
{
    public SelfUIChatReplyActions() => Refresh();
    public string? Timestamp { get; set; }
    public string? Feedback { get; set; }
    public event EventHandler? CopyRequested;
    public event EventHandler? RetryRequested;
    public event EventHandler<string>? FeedbackChanged;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Timestamp))
        {
            var ts = MakeText(Timestamp, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            ts.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(ts);
        }
        var copy = new Button { Content = "复制" }; copy.Click += (_, _) => CopyRequested?.Invoke(this, EventArgs.Empty);
        var retry = new Button { Content = "重试" }; retry.Click += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
        var up = new Button { Content = Feedback == "up" ? "已赞" : "赞" }; up.Click += (_, _) => FeedbackChanged?.Invoke(this, "up");
        var down = new Button { Content = Feedback == "down" ? "已踩" : "踩" }; down.Click += (_, _) => FeedbackChanged?.Invoke(this, "down");
        SelfUIControlStyles.StyleButton(copy, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(retry, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(up, Theme, Feedback == "up" ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(down, Theme, Feedback == "down" ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        row.Children.Add(copy); row.Children.Add(retry); row.Children.Add(up); row.Children.Add(down);
        Root.Children.Add(row);
    }
}

/// <summary>Native chat thread.</summary>
public sealed class SelfUIChatThread : SelfUIBaseControl
{
    public SelfUIChatThread() => Refresh();
    public IList<SelfUIChatMessageData> Messages { get; } = new List<SelfUIChatMessageData>();
    protected override void Build()
    {
        foreach (var message in Messages) Root.Children.Add(new SelfUIChatMessage { Message = message });
    }
}

/// <summary>Native chat message by semantic role.</summary>
public sealed class SelfUIChatMessage : SelfUIBaseControl
{
    public SelfUIChatMessage() => Refresh();
    public SelfUIChatMessageData Message { get; set; } = new(string.Empty, SelfUIChatRole.Assistant, string.Empty);
    protected override void Build()
    {
        Root.Children.Add(Message.Role switch
        {
            SelfUIChatRole.User => new SelfUIChatUserMessage { Message = Message.Content, Author = Message.Author, Timestamp = Message.Timestamp },
            SelfUIChatRole.System => new SelfUIChatRunNotice { Message = Message.Content, Status = Message.Status },
            _ => new SelfUIChatResponse { Body = Message.Content, Status = Message.Status, Timestamp = Message.Timestamp },
        });
    }
}

/// <summary>Native chat text content.</summary>
public sealed class SelfUIChatContent : SelfUIBaseControl
{
    public SelfUIChatContent() => Refresh();
    public string Body { get; set; } = string.Empty;
    protected override void Build()
    {
        var text = MakeText(Body, SelfUITokens.FontBody);
        text.IsTextSelectionEnabled = true;
        Root.Children.Add(text);
    }
}

/// <summary>Native assistant response.</summary>
public sealed class SelfUIChatResponse : SelfUIBaseControl
{
    public SelfUIChatResponse() => Refresh();
    public string Body { get; set; } = string.Empty;
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    public string? Timestamp { get; set; }
    protected override void Build()
    {
        Root.Children.Add(new SelfUIChatContent { Body = Body });
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
        if (Status != SelfUIActivityStatus.Complete)
        {
            row.Children.Add(new SelfUIBadge { Text = SelfUIChatPanelsHelper.StatusLabel(Status), Tone = Status.ToTone(), VerticalAlignment = VerticalAlignment.Center });
        }
        if (!string.IsNullOrWhiteSpace(Timestamp))
        {
            var ts = MakeText(Timestamp, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            ts.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(ts);
        }
        if (row.Children.Count > 0) Root.Children.Add(row);
    }
}

/// <summary>Native suggested follow-up prompts.</summary>
public sealed class SelfUIChatFollowUps : SelfUIBaseControl
{
    public SelfUIChatFollowUps() => Refresh();
    public IList<SelfUIChatFollowUp> Items { get; } = new List<SelfUIChatFollowUp>();
    protected override void Build()
    {
        var stack = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        foreach (var item in Items)
        {
            var button = new Button { Content = item.Label };
            SelfUIControlStyles.StyleButton(button, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            button.Click += (_, _) => item.OnSelect?.Invoke();
            stack.Children.Add(button);
        }
        Root.Children.Add(stack);
    }
}

/// <summary>Native thinking indicator.</summary>
public sealed class SelfUIChatThinking : SelfUIBaseControl
{
    public SelfUIChatThinking() => Refresh();
    public string Label { get; set; } = "正在思考";
    public string? Detail { get; set; }
    protected override void Build() => Root.Children.Add(new SelfUIChatActivity { Title = Label, Status = SelfUIActivityStatus.Running, Description = Detail });
}
