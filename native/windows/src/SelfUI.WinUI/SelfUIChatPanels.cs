using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Expandable native activity disclosure used by chat execution surfaces.</summary>
public sealed class SelfUIChatActivity : SelfUIBaseControl
{
    public SelfUIChatActivity() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Pending;
    public FrameworkElement? Body { get; set; }
    public bool IsExpanded { get; set; } = true;

    protected override void Build()
    {
        var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget };
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        header.Children.Add(new Border
        {
            Width = 9,
            Height = 9,
            CornerRadius = new CornerRadius(5),
            Background = SelfUIControlSemantics.ToneBrush(Status.ToTone()),
            VerticalAlignment = VerticalAlignment.Center,
        });
        var copy = new StackPanel { Spacing = 1 };
        copy.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
        if (!string.IsNullOrWhiteSpace(Description)) copy.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        header.Children.Add(copy);
        var badge = new SelfUIBadge { Text = Status.ToContractValue(), Tone = Status.ToTone() };
        Grid.SetColumn(badge, 2);
        header.Children.Add(badge);
        var isOpen = IsExpanded;
        var chevron = MakeText(Body is null ? "" : (isOpen ? "⌄" : "›"), SelfUITokens.FontUi, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush);
        chevron.VerticalAlignment = VerticalAlignment.Center;
        Grid.SetColumn(chevron, 3);
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (Body is not null) header.Children.Add(chevron);

        var bodyHost = new Border
        {
            Padding = new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceXs, SelfUITokens.SpaceMd, SelfUITokens.SpaceMd),
            Visibility = isOpen && Body is not null ? Visibility.Visible : Visibility.Collapsed,
            Child = Body,
        };
        var trigger = new Button
        {
            Content = header,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Padding = new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceXs, SelfUITokens.SpaceMd, SelfUITokens.SpaceXs),
            Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
            BorderThickness = new Thickness(0),
        };
        if (Body is not null)
        {
            trigger.Click += (_, _) =>
            {
                isOpen = !isOpen;
                IsExpanded = isOpen;
                bodyHost.Visibility = isOpen ? Visibility.Visible : Visibility.Collapsed;
                chevron.Text = isOpen ? "⌄" : "›";
            };
        }
        var container = new StackPanel { Spacing = 0, Children = { trigger } };
        if (Body is not null) container.Children.Add(bodyHost);
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(SelfUITokens.BorderWidth),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel),
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Child = container,
        });
    }
}

/// <summary>Native tool-call activity with optional structured details.</summary>
public sealed class SelfUIChatToolCall : SelfUIBaseControl
{
    public SelfUIChatToolCall() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Detail { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Running;
    public IList<SelfUIChatToolDetail> Details { get; } = new List<SelfUIChatToolDetail>();
    public bool IsExpanded { get; set; }

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        foreach (var item in Details)
        {
            panel.Children.Add(MakeText(item.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            panel.Children.Add(new SelfUIChatCommandOutput { Text = item.Detail });
        }
        Root.Children.Add(new SelfUIChatActivity
        {
            Title = Title,
            Description = Detail,
            Status = Status,
            Body = panel.Children.Count == 0 ? null : panel,
            IsExpanded = IsExpanded,
        });
    }
}

/// <summary>Native command activity with transcript output.</summary>
public sealed class SelfUIChatCommandActivity : SelfUIBaseControl
{
    public SelfUIChatCommandActivity() => Refresh();
    public SelfUIChatCommand Command { get; set; } = new(string.Empty);
    public bool IsExpanded { get; set; }
    public event EventHandler? RerunRequested;

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var command = new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
            Padding = new Thickness(SelfUITokens.SpaceSm),
            Child = MakeText(Command.Command, SelfUITokens.FontSmall, SelfUITokens.WeightStrong),
        };
        panel.Children.Add(command);
        if (!string.IsNullOrWhiteSpace(Command.Output)) panel.Children.Add(new SelfUIChatCommandOutput { Text = Command.Output });
        if (Command.ExitCode is not null) panel.Children.Add(MakeText($"退出码 {Command.ExitCode}", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var rerun = new Button { Content = "重新运行", MinHeight = 36 };
        rerun.Click += (_, _) => RerunRequested?.Invoke(this, EventArgs.Empty);
        panel.Children.Add(rerun);
        Root.Children.Add(new SelfUIChatActivity
        {
            Title = string.IsNullOrWhiteSpace(Command.Command) ? "命令" : Command.Command,
            Status = Command.Status,
            Body = panel,
            IsExpanded = IsExpanded,
        });
    }
}

/// <summary>Native image activity with status and caption.</summary>
public sealed class SelfUIChatImageActivity : SelfUIBaseControl
{
    public SelfUIChatImageActivity() => Refresh();
    public ImageSource? Source { get; set; }
    public string? Caption { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (Source is not null)
        {
            panel.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(10),
                Padding = new Thickness(6),
                HorizontalAlignment = HorizontalAlignment.Left,
                Child = new Image { Source = Source, Width = 128, Height = 88, Stretch = Stretch.Uniform },
            });
        }
        if (!string.IsNullOrWhiteSpace(Caption)) panel.Children.Add(MakeText(Caption, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Root.Children.Add(new SelfUIChatActivity { Title = Caption ?? "图像", Status = Status, Body = panel });
    }
}

/// <summary>Native semantic select used by the composer.</summary>
public sealed class SelfUIChatComposerSelect : SelfUIBaseControl
{
    public SelfUIChatComposerSelect() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;

    protected override void Build()
    {
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        var combo = new ComboBox { MinHeight = 36, HorizontalAlignment = HorizontalAlignment.Stretch };
        foreach (var option in Options)
        {
            combo.Items.Add(new ComboBoxItem { Content = option.Label, Tag = option.Value });
            if (option.Value == SelectedValue) combo.SelectedIndex = combo.Items.Count - 1;
        }
        combo.SelectionChanged += (_, _) =>
        {
            if (combo.SelectedItem is ComboBoxItem item && item.Tag is string value)
            {
                SelectedValue = value;
                SelectionChanged?.Invoke(this, value);
            }
        };
        AutomationProperties.SetName(combo, string.IsNullOrWhiteSpace(Label) ? "选项" : Label);
        Root.Children.Add(combo);
    }
}

/// <summary>Native plan proposal with explicit approve and reject actions.</summary>
public sealed class SelfUIChatPlanProposal : SelfUIBaseControl
{
    public SelfUIChatPlanProposal() => Refresh();
    public string Title { get; set; } = "执行计划";
    public string? Summary { get; set; }
    public IList<SelfUIChatPlanItem> Items { get; } = new List<SelfUIChatPlanItem>();
    public event EventHandler? Approved;
    public event EventHandler? Rejected;

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (!string.IsNullOrWhiteSpace(Summary)) panel.Children.Add(MakeText(Summary, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var item in Items)
        {
            var row = new StackPanel { Spacing = 1 };
            row.Children.Add(MakeText(item.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            if (!string.IsNullOrWhiteSpace(item.Description)) row.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            row.Children.Add(new SelfUIBadge { Text = item.Status.ToContractValue(), Tone = item.Status.ToTone() });
            panel.Children.Add(row);
        }
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var approve = new Button { Content = "批准计划", MinHeight = 36 };
        var reject = new Button { Content = "拒绝", MinHeight = 36 };
        approve.Click += (_, _) => Approved?.Invoke(this, EventArgs.Empty);
        reject.Click += (_, _) => Rejected?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(approve);
        actions.Children.Add(reject);
        panel.Children.Add(actions);
        Root.Children.Add(new SelfUICard { Title = Title, Body = panel });
    }
}

/// <summary>One native task run and its live status.</summary>
public sealed class SelfUIChatTaskRun : SelfUIBaseControl
{
    public SelfUIChatTaskRun() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Running;
    public FrameworkElement? Body { get; set; }
    public bool IsExpanded { get; set; } = true;
    protected override void Build() => Root.Children.Add(new SelfUIChatActivity { Title = Title, Description = Description, Status = Status, Body = Body, IsExpanded = IsExpanded });
}

/// <summary>Native group of related execution activities.</summary>
public sealed class SelfUIChatExecutionGroup : SelfUIBaseControl
{
    public SelfUIChatExecutionGroup() => Refresh();
    public string Title { get; set; } = "执行过程";
    public string? Meta { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    public IList<FrameworkElement> ChildrenControls { get; } = new List<FrameworkElement>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        foreach (var child in ChildrenControls) panel.Children.Add(child);
        Root.Children.Add(new SelfUIChatActivity { Title = Title, Description = Meta, Status = Status, Body = panel });
    }
}

/// <summary>Native plan checklist.</summary>
public sealed class SelfUIChatPlan : SelfUIBaseControl
{
    public SelfUIChatPlan() => Refresh();
    public string Title { get; set; } = string.Empty;
    public IList<SelfUIChatPlanItem> Items { get; } = new List<SelfUIChatPlanItem>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXs };
        foreach (var item in Items)
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 36 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.Children.Add(new SelfUIBadge { Text = item.Status.ToContractValue(), Tone = item.Status.ToTone() });
            var copy = new StackPanel { Spacing = 1, Children = { MakeText(item.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel) } };
            if (!string.IsNullOrWhiteSpace(item.Description)) copy.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Grid.SetColumn(copy, 1);
            row.Children.Add(copy);
            panel.Children.Add(row);
        }
        Root.Children.Add(new SelfUICard { Title = Title, Body = panel });
    }
}

/// <summary>Native structured tool-detail list.</summary>
public sealed class SelfUIChatToolDetails : SelfUIBaseControl
{
    public SelfUIChatToolDetails() => Refresh();
    public IList<SelfUIChatToolDetail> Items { get; } = new List<SelfUIChatToolDetail>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        foreach (var item in Items)
        {
            panel.Children.Add(MakeText(item.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            panel.Children.Add(new SelfUIChatCommandOutput { Text = item.Detail });
        }
        Root.Children.Add(panel);
    }
}

/// <summary>Native monospace command output.</summary>
public sealed class SelfUIChatCommandOutput : SelfUIBaseControl
{
    public SelfUIChatCommandOutput() => Refresh();
    public string Text { get; set; } = string.Empty;
    public bool IsError { get; set; }
    protected override void Build()
    {
        var text = new TextBlock
        {
            Text = Text,
            FontFamily = new FontFamily("Cascadia Mono"),
            FontSize = SelfUITokens.FontSmall,
            Foreground = IsError ? Theme.Colors.DangerBrush : Theme.Colors.InkBrush,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = true,
        };
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
            Padding = new Thickness(SelfUITokens.SpaceSm),
            Child = text,
        });
    }
}

/// <summary>Native unified patch view.</summary>
public sealed class SelfUIChatFileDiff : SelfUIBaseControl
{
    public SelfUIChatFileDiff() => Refresh();
    public SelfUIChatFileChange Change { get; set; } = new(string.Empty);
    protected override void Build()
    {
        Root.Children.Add(new SelfUIChatChangeSummary { Changes = { Change } });
        if (string.IsNullOrWhiteSpace(Change.Patch)) return;
        var text = new TextBlock
        {
            Text = Change.Patch,
            FontFamily = new FontFamily("Cascadia Mono"),
            FontSize = SelfUITokens.FontSmall,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = true,
        };
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
            Padding = new Thickness(SelfUITokens.SpaceSm),
            Child = text,
        });
    }
}

/// <summary>Native summary of changed files.</summary>
public sealed class SelfUIChatChangeSummary : SelfUIBaseControl
{
    public SelfUIChatChangeSummary() => Refresh();
    public IList<SelfUIChatFileChange> Changes { get; } = new List<SelfUIChatFileChange>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXs };
        foreach (var item in Changes)
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 36 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.Children.Add(MakeText(item.Path, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            var delta = MakeText($"+{item.Additions}  -{item.Deletions}", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            Grid.SetColumn(delta, 1);
            row.Children.Add(delta);
            panel.Children.Add(row);
        }
        if (Changes.Count == 0) panel.Children.Add(MakeText("没有文件变更", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Root.Children.Add(new SelfUICard { Title = "文件变更", Body = panel });
    }
}

/// <summary>Native file review with explicit review actions.</summary>
public sealed class SelfUIChatFileReview : SelfUIBaseControl
{
    public SelfUIChatFileReview() => Refresh();
    public IList<SelfUIChatFileChange> Changes { get; } = new List<SelfUIChatFileChange>();
    public event EventHandler? AcceptRequested;
    public event EventHandler? RevertRequested;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var summary = new SelfUIChatChangeSummary();
        foreach (var item in Changes) summary.Changes.Add(item);
        panel.Children.Add(summary);
        foreach (var item in Changes) panel.Children.Add(new SelfUIChatFileDiff { Change = item });
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var accept = new Button { Content = "保留变更", MinHeight = 36 };
        var revert = new Button { Content = "撤销变更", MinHeight = 36 };
        accept.Click += (_, _) => AcceptRequested?.Invoke(this, EventArgs.Empty);
        revert.Click += (_, _) => RevertRequested?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(accept);
        actions.Children.Add(revert);
        panel.Children.Add(actions);
        Root.Children.Add(new SelfUICard { Title = "审查变更", Body = panel });
    }
}

/// <summary>Native approval gate.</summary>
public sealed class SelfUIChatApproval : SelfUIBaseControl
{
    public SelfUIChatApproval() => Refresh();
    public SelfUIChatApprovalRequest Request { get; set; } = new(string.Empty, string.Empty);
    public event EventHandler? Approved;
    public event EventHandler? Rejected;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        panel.Children.Add(MakeText(Request.Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        panel.Children.Add(new SelfUIBadge { Text = Request.Status.ToContractValue(), Tone = Request.Status.ToTone() });
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var approve = new Button { Content = "批准", MinHeight = 36 };
        var reject = new Button { Content = "拒绝", MinHeight = 36 };
        approve.Click += (_, _) => Approved?.Invoke(this, EventArgs.Empty);
        reject.Click += (_, _) => Rejected?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(approve);
        actions.Children.Add(reject);
        panel.Children.Add(actions);
        Root.Children.Add(new SelfUICard { Title = Request.Title, Body = panel });
    }
}

/// <summary>System run notice rendered inline in the conversation.</summary>
public sealed class SelfUIChatRunNotice : SelfUIBaseControl
{
    public SelfUIChatRunNotice() => Refresh();
    public string Message { get; set; } = string.Empty;
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Running;
    public event EventHandler? ActionRequested;
    protected override void Build()
    {
        var title = Status switch
        {
            SelfUIActivityStatus.Complete => "运行完成",
            SelfUIActivityStatus.Failed => "运行失败",
            SelfUIActivityStatus.Blocked => "等待处理",
            SelfUIActivityStatus.Pending => "等待运行",
            _ => "正在运行",
        };
        var action = new Button { Content = "查看", MinHeight = 36 };
        action.Click += (_, _) => ActionRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(new SelfUIInlineAlert { Title = title, Message = Message, Tone = Status.ToTone(), Action = action });
    }
}

/// <summary>Native chat file list.</summary>
public sealed class SelfUIChatFileList : SelfUIBaseControl
{
    public SelfUIChatFileList() => Refresh();
    public IList<SelfUIChatAttachment> Files { get; } = new List<SelfUIChatAttachment>();
    public event EventHandler<SelfUIChatAttachment>? FileInvoked;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceXs };
        foreach (var file in Files)
        {
            var button = new Button { HorizontalContentAlignment = HorizontalAlignment.Stretch, MinHeight = 36, Padding = new Thickness(SelfUITokens.SpaceSm) };
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.Children.Add(MakeText(file.Name, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            var size = MakeText($"{Math.Max(1, file.SizeBytes / 1024)} KB", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            Grid.SetColumn(size, 1);
            row.Children.Add(size);
            button.Content = row;
            button.Click += (_, _) => FileInvoked?.Invoke(this, file);
            panel.Children.Add(button);
        }
        Root.Children.Add(panel);
    }
}
