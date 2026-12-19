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
public sealed record SelfUIChatSessionGroup(
    string Title,
    IReadOnlyList<SelfUIChatSession> Sessions,
    string? EmptyLabel = null,
    SelfUIIconKind? Icon = null,
    IReadOnlyList<SelfUIIconKind>? TrailingIcons = null,
    IReadOnlyList<SelfUIChatSessionGroup>? Subgroups = null);
public sealed record SelfUIChatFollowUp(string Label, Action? OnSelect = null, string? Description = null);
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
    protected override bool UsesAgentTheme => true;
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
                Background = Theme.Colors.SidebarSurfaceBrush,
                BorderBrush = Theme.Colors.SidebarBorderBrush,
                BorderThickness = new Thickness(0, 0, 1, 0),
                Child = Sidebar,
            });
        }
        var main = new Grid { Background = Theme.Colors.CanvasBrush };
        main.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        main.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        main.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        var header = new SelfUIChatHeader { Title = Title, Subtitle = Subtitle, Actions = HeaderActions, SidebarOpen = true };
        if (Sidebar is not null) header.SidebarToggleRequested += (_, _) => { };
        main.Children.Add(header);
        var bodyHost = new Border
        {
            MaxWidth = 820,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Padding = new Thickness(24, 10, 24, 10),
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
                Padding = new Thickness(24, 4, 24, 12),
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatHeader() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public string? Status { get; set; }
    public FrameworkElement? Actions { get; set; }
    public bool SidebarOpen { get; set; }
    public event EventHandler? SidebarToggleRequested;
    public event EventHandler? BackRequested;
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 48, Padding = new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceSm, SelfUITokens.SpaceMd, SelfUITokens.SpaceSm), Background = Theme.Colors.SurfaceBrush };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (BackRequested is not null)
        {
            var back = new SelfUIButton { Text = "返回", LeadingIcon = SelfUIIconKind.ArrowLeft, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small, VerticalAlignment = VerticalAlignment.Center };
            back.Clicked += (_, _) => BackRequested?.Invoke(this, EventArgs.Empty);
            grid.Children.Add(back);
        }
        else if (SidebarToggleRequested is not null)
        {
            var menu = new SelfUIChatSidebarToggle { IsOpen = SidebarOpen };
            menu.Click += (_, _) => SidebarToggleRequested?.Invoke(this, EventArgs.Empty);
            grid.Children.Add(menu);
        }
        var heading = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
        var titleBlock = MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong);
        titleBlock.VerticalAlignment = VerticalAlignment.Center;
        heading.Children.Add(titleBlock);
        if (!string.IsNullOrWhiteSpace(Subtitle))
        {
            var subBlock = MakeText(Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            subBlock.VerticalAlignment = VerticalAlignment.Center;
            heading.Children.Add(subBlock);
        }
        if (!string.IsNullOrWhiteSpace(Status)) heading.Children.Add(new SelfUIBadge { Text = Status });
        Grid.SetColumn(heading, 1);
        grid.Children.Add(heading);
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
    protected override bool UsesAgentTheme => true;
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatHeaderActions() => Refresh();
    public bool FindOpen { get; set; }
    public bool ReviewOpen { get; set; }
    public bool IconOnly { get; set; } = true;
    public event EventHandler? FindRequested;
    public event EventHandler? ReviewRequested;
    public event EventHandler? MoreRequested;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Center };
        var find = new SelfUIButton { Text = FindOpen ? "关闭查找" : "查找", LeadingIcon = SelfUIIconKind.Search, IconOnly = IconOnly, Variant = FindOpen ? SelfUIButtonVariant.Primary : SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var review = new SelfUIButton { Text = ReviewOpen ? "关闭审阅" : "审阅", LeadingIcon = SelfUIIconKind.FileDiff, IconOnly = IconOnly, Variant = ReviewOpen ? SelfUIButtonVariant.Primary : SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var more = new SelfUIButton { Text = "更多", LeadingIcon = SelfUIIconKind.Ellipsis, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        find.Clicked += (_, _) => FindRequested?.Invoke(this, EventArgs.Empty);
        review.Clicked += (_, _) => ReviewRequested?.Invoke(this, EventArgs.Empty);
        more.Clicked += (_, _) => MoreRequested?.Invoke(this, EventArgs.Empty);
        row.Children.Add(find);
        row.Children.Add(review);
        row.Children.Add(more);
        Root.Children.Add(row);
    }
}

/// <summary>Native user message bubble.</summary>
public sealed class SelfUIChatUserMessage : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatUserMessage() => Refresh();
    public string Message { get; set; } = string.Empty;
    public string? Author { get; set; }
    public string? Timestamp { get; set; }
    public IList<SelfUIChatAttachment> Attachments { get; } = new List<SelfUIChatAttachment>();
    public IList<string> SampleCovers { get; } = new List<string>();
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
        var bubbleContent = new StackPanel { Spacing = 6 };
        bubbleContent.Children.Add(MakeProseText(Message, SelfUITokens.FontBody, Theme.Colors.InkBrush));
        if (SampleCovers.Count > 0)
        {
            var covers = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, HorizontalAlignment = HorizontalAlignment.Left };
            foreach (var kind in SampleCovers)
            {
                covers.Children.Add(new Border
                {
                    CornerRadius = new CornerRadius(10),
                    BorderBrush = Theme.Colors.LineBrush,
                    BorderThickness = new Thickness(1),
                    Background = Theme.Colors.SurfaceSoftBrush,
                    Padding = new Thickness(3),
                    Child = SelfUIIcons.CreateSampleCover(kind, 84, 58),
                });
            }
            bubbleContent.Children.Add(covers);
        }
        else if (Attachments.Count > 0)
        {
            var attList = new SelfUIChatAttachments { HorizontalAlignment = HorizontalAlignment.Left };
            foreach (var att in Attachments) attList.Files.Add(att);
            bubbleContent.Children.Add(attList);
        }
        var bubble = new Border
        {
            MaxWidth = 680,
            HorizontalAlignment = HorizontalAlignment.Right,
            Background = Theme.Colors.BubbleBrush,
            CornerRadius = new CornerRadius(18),
            Padding = new Thickness(16, 10, 16, 10),
            Child = bubbleContent,
        };
        Root.Children.Add(bubble);
        if (Actions is not null) { Actions.HorizontalAlignment = HorizontalAlignment.Right; Root.Children.Add(Actions); }
    }
}

/// <summary>Native assistant reply actions.</summary>
public sealed class SelfUIChatReplyActions : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatReplyActions() => Refresh();
    public string? Timestamp { get; set; }
    public string? Feedback { get; set; }
    public event EventHandler? CopyRequested;
    public event EventHandler? RetryRequested;
    public event EventHandler<string>? FeedbackChanged;
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Timestamp))
        {
            var ts = MakeText(Timestamp, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            ts.Margin = new Thickness(0, 0, 6, 0);
            ts.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(ts);
        }
        var copy = new SelfUIButton { Text = "复制", LeadingIcon = SelfUIIconKind.Copy, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var retry = new SelfUIButton { Text = "重试", LeadingIcon = SelfUIIconKind.RotateCw, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var up = new SelfUIButton { Text = Feedback == "up" ? "已赞" : "赞", LeadingIcon = SelfUIIconKind.ThumbsUp, IconOnly = true, Variant = Feedback == "up" ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var down = new SelfUIButton { Text = Feedback == "down" ? "已踩" : "踩", LeadingIcon = SelfUIIconKind.ThumbsDown, IconOnly = true, Variant = Feedback == "down" ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        copy.Clicked += (_, _) => CopyRequested?.Invoke(this, EventArgs.Empty);
        retry.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
        up.Clicked += (_, _) => FeedbackChanged?.Invoke(this, "up");
        down.Clicked += (_, _) => FeedbackChanged?.Invoke(this, "down");
        row.Children.Add(copy); row.Children.Add(up); row.Children.Add(down); row.Children.Add(retry);
        Root.Children.Add(row);
    }
}

/// <summary>Native chat thread.</summary>
public sealed class SelfUIChatThread : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatThread() => Refresh();
    public IList<SelfUIChatMessageData> Messages { get; } = new List<SelfUIChatMessageData>();
    protected override void Build()
    {
        Root.Spacing = SelfUITokens.SpaceMd;
        foreach (var message in Messages) Root.Children.Add(new SelfUIChatMessage { Message = message });
    }
}

/// <summary>Native chat message by semantic role.</summary>
public sealed class SelfUIChatMessage : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatMessage() => Refresh();
    public SelfUIChatMessageData Message { get; set; } = new(string.Empty, SelfUIChatRole.Assistant, string.Empty);
    protected override void Build()
    {
        switch (Message.Role)
        {
            case SelfUIChatRole.User:
                var userMsg = new SelfUIChatUserMessage { Message = Message.Content, Author = Message.Author, Timestamp = Message.Timestamp };
                if (Message.Attachments is not null) foreach (var att in Message.Attachments) userMsg.Attachments.Add(att);
                Root.Children.Add(userMsg);
                break;
            case SelfUIChatRole.System:
                Root.Children.Add(new SelfUIChatRunNotice { Message = Message.Content, Status = Message.Status });
                break;
            default:
                Root.Children.Add(new SelfUIChatResponse { Body = Message.Content, Status = Message.Status, Timestamp = Message.Timestamp });
                break;
        }
    }
}

/// <summary>Native chat text content.</summary>
public sealed class SelfUIChatContent : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatContent() => Refresh();
    public string Body { get; set; } = string.Empty;
    protected override void Build()
    {
        Root.Children.Add(new SelfUIChatMarkdown { Text = Body, LightCodeSnippet = true });
    }
}

/// <summary>Native assistant response (borderless Codex prose without noisy Complete badge).</summary>
public sealed class SelfUIChatResponse : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatResponse() => Refresh();
    public string Body { get; set; } = string.Empty;
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    public string? Timestamp { get; set; }
    protected override void Build()
    {
        Root.Children.Add(new SelfUIChatContent { Body = Body });
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
        if (Status is SelfUIActivityStatus.Failed or SelfUIActivityStatus.Blocked)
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatFollowUps() => Refresh();
    public string? Title { get; set; }
    public IList<SelfUIChatFollowUp> Items { get; } = new List<SelfUIChatFollowUp>();
    protected override void Build()
    {
        var hasCards = Title is not null || Items.Any(i => !string.IsNullOrWhiteSpace(i.Description));
        if (!hasCards)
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
            return;
        }
        var rootCol = new StackPanel { Spacing = 6 };
        if (!string.IsNullOrWhiteSpace(Title))
        {
            rootCol.Children.Add(MakeText(Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        }
        if (Items.Count > 0)
        {
            var cards = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            for (var index = 0; index < Items.Count; index++)
            {
                cards.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                var item = Items[index];
                var inner = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
                inner.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                inner.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
                var copy = new StackPanel { Spacing = 3 };
                copy.Children.Add(MakeText(item.Label, SelfUITokens.FontUi, SelfUITokens.WeightStrong));
                if (!string.IsNullOrWhiteSpace(item.Description))
                {
                    copy.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
                }
                inner.Children.Add(copy);
                var arrow = SelfUIIcons.Create(SelfUIIconKind.ArrowUpRight, 14, Theme.Colors.MutedBrush);
                arrow.VerticalAlignment = VerticalAlignment.Top;
                Grid.SetColumn(arrow, 1);
                inner.Children.Add(arrow);
                var cardBtn = new Button
                {
                    Content = inner,
                    HorizontalAlignment = HorizontalAlignment.Stretch,
                    HorizontalContentAlignment = HorizontalAlignment.Stretch,
                    Padding = new Thickness(10, 8, 10, 8),
                    Background = Theme.Colors.SurfaceBrush,
                    BorderBrush = Theme.Colors.LineBrush,
                    BorderThickness = new Thickness(1),
                    CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
                };
                cardBtn.Click += (_, _) => item.OnSelect?.Invoke();
                Grid.SetColumn(cardBtn, index);
                cards.Children.Add(cardBtn);
            }
            rootCol.Children.Add(cards);
        }
        Root.Children.Add(rootCol);
    }
}

/// <summary>Bare Codex thinking indicator.</summary>
public sealed class SelfUIChatThinking : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatThinking() => Refresh();
    public string Label { get; set; } = "正在思考";
    public string? Detail { get; set; }
    protected override void Build()
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(MakeText(Label, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (!string.IsNullOrWhiteSpace(Detail))
        {
            row.Children.Add(MakeText(Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }
        Root.Children.Add(row);
    }
}
