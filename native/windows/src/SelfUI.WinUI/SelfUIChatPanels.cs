using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

internal static class SelfUIChatPanelsHelper
{
    internal static string StatusLabel(SelfUIActivityStatus status) => status switch
    {
        SelfUIActivityStatus.Complete => "已完成",
        SelfUIActivityStatus.Running => "运行中",
        SelfUIActivityStatus.Pending => "待处理",
        SelfUIActivityStatus.Failed => "失败",
        SelfUIActivityStatus.Blocked => "待确认",
        _ => status.ToContractValue(),
    };
}

/// <summary>Expandable native activity disclosure used by chat execution surfaces.</summary>
public sealed class SelfUIChatActivity : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatActivity() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Pending;
    public SelfUIIconKind? IconKind { get; set; }
    public FrameworkElement? Body { get; set; }
    public bool IsExpanded { get; set; } = true;
    public bool Framed { get; set; } = false;

    protected override void Build()
    {
        var header = new StackPanel
        {
            Orientation = Orientation.Horizontal,
            Spacing = 6,
            MinHeight = 26,
            VerticalAlignment = VerticalAlignment.Center,
        };
        if (IconKind is { } iconKind)
        {
            header.Children.Add(SelfUIIcons.Create(iconKind, 14, Theme.Colors.MutedBrush));
        }
        else if (Status == SelfUIActivityStatus.Running)
        {
            header.Children.Add(new ProgressRing { IsActive = true, Width = 12, Height = 12, Foreground = Theme.Colors.MutedBrush });
        }
        var titleText = MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel, Framed && Status != SelfUIActivityStatus.Running ? Theme.Colors.MutedBrush : Theme.Colors.InkBrush);
        titleText.VerticalAlignment = VerticalAlignment.Center;
        header.Children.Add(titleText);
        if (!string.IsNullOrWhiteSpace(Description))
        {
            var descText = MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            descText.VerticalAlignment = VerticalAlignment.Center;
            header.Children.Add(descText);
        }
        if (Status is SelfUIActivityStatus.Failed or SelfUIActivityStatus.Blocked)
        {
            header.Children.Add(new SelfUIBadge
            {
                Text = SelfUIChatPanelsHelper.StatusLabel(Status),
                Tone = Status.ToTone(),
                VerticalAlignment = VerticalAlignment.Center,
            });
        }
        var isOpen = IsExpanded;
        var chevronHost = new Border { VerticalAlignment = VerticalAlignment.Center };
        if (Body is not null)
        {
            chevronHost.Child = SelfUIIcons.Create(isOpen ? SelfUIIconKind.ChevronDown : SelfUIIconKind.ChevronRight, 13, Theme.Colors.MutedBrush);
            header.Children.Add(chevronHost);
        }

        var bodyHost = new Border
        {
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = Framed ? new Thickness(0) : new Thickness(1, 0, 0, 0),
            Margin = Framed ? new Thickness(0, 6, 0, 0) : new Thickness(7, 2, 0, 4),
            Padding = Framed ? new Thickness(0) : new Thickness(12, 2, 0, 2),
            Visibility = isOpen && Body is not null ? Visibility.Visible : Visibility.Collapsed,
            Child = Body,
        };
        var trigger = new Button
        {
            Content = header,
            HorizontalAlignment = HorizontalAlignment.Left,
            HorizontalContentAlignment = HorizontalAlignment.Left,
            Padding = new Thickness(2, 2, 6, 2),
            MinHeight = 26,
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(6),
        };
        AutomationProperties.SetName(trigger, Title);
        trigger.Resources["ButtonBackgroundPointerOver"] = Theme.Colors.SurfaceSoftBrush;
        trigger.Resources["ButtonBackgroundPressed"] = Theme.Colors.SurfaceSoftBrush;
        if (Body is not null)
        {
            trigger.Click += (_, _) =>
            {
                isOpen = !isOpen;
                IsExpanded = isOpen;
                bodyHost.Visibility = isOpen ? Visibility.Visible : Visibility.Collapsed;
                chevronHost.Child = SelfUIIcons.Create(isOpen ? SelfUIIconKind.ChevronDown : SelfUIIconKind.ChevronRight, 13, Theme.Colors.MutedBrush);
            };
        }
        var container = new StackPanel { Spacing = 0, Children = { trigger } };
        if (Framed)
        {
            container.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush, Margin = new Thickness(0, 8, 0, 0) });
        }
        if (Body is not null) container.Children.Add(bodyHost);
        if (Framed)
        {
            Root.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusCard),
                Padding = new Thickness(12),
                MinHeight = 100,
                Child = container,
            });
            return;
        }
        Root.Children.Add(container);
    }
}

/// <summary>Native tool-call activity with optional structured details.</summary>
public sealed class SelfUIChatToolCall : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatToolCall() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Detail { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Running;
    public IList<SelfUIChatToolDetail> Details { get; } = new List<SelfUIChatToolDetail>();
    public bool IsExpanded { get; set; }

    protected override void Build()
    {
        if (Details.Count == 0 && !IsExpanded)
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SquareTerminal, 14, Theme.Colors.MutedBrush));
            row.Children.Add(MakeText(Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
            if (!string.IsNullOrWhiteSpace(Detail))
                row.Children.Add(MakeText(Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Root.Children.Add(row);
            return;
        }
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        foreach (var item in Details)
        {
            panel.Children.Add(MakeText(item.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            panel.Children.Add(new SelfUIChatCommandOutput { Text = item.Detail });
        }
        var headerRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
        headerRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.SquareTerminal, 14, Theme.Colors.MutedBrush));
        headerRow.Children.Add(MakeText(Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        if (!string.IsNullOrWhiteSpace(Detail))
            headerRow.Children.Add(MakeText(Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var activity = new SelfUIChatActivity
        {
            Title = Title,
            Description = Detail,
            Status = Status,
            IconKind = SelfUIIconKind.SquareTerminal,
            Body = panel.Children.Count == 0 ? null : panel,
            IsExpanded = IsExpanded,
        };
        if (IsExpanded || panel.Children.Count == 0)
            Root.Children.Add(activity);
        else
            Root.Children.Add(headerRow);
    }
}

/// <summary>Native command activity with transcript output.</summary>
public sealed class SelfUIChatCommandActivity : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatCommandActivity() => Refresh();
    public SelfUIChatCommand Command { get; set; } = new(string.Empty);
    public bool IsExpanded { get; set; }
    public bool ShowFooter { get; set; }
    public event EventHandler? RerunRequested;

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 6 };
        panel.Children.Add(new SelfUIChatCommandOutput
        {
            CommandText = Command.Command,
            Text = Command.Output ?? string.Empty,
            ExitCode = Command.ExitCode,
        });
        if (ShowFooter && RerunRequested is not null)
        {
            var footer = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
            var rerun = new SelfUIButton { Text = "重新运行", LeadingIcon = SelfUIIconKind.RotateCw, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
            rerun.Clicked += (_, _) => RerunRequested?.Invoke(this, EventArgs.Empty);
            footer.Children.Add(rerun);
            panel.Children.Add(footer);
        }
        Root.Children.Add(new SelfUIChatActivity
        {
            Title = string.IsNullOrWhiteSpace(Command.Command) ? "命令" : Command.Command,
            Status = Command.Status,
            IconKind = SelfUIIconKind.SquareTerminal,
            Body = panel,
            IsExpanded = IsExpanded,
        });
    }
}

/// <summary>Native image activity with status and caption.</summary>
public sealed class SelfUIChatImageActivity : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatImageActivity() => Refresh();
    public ImageSource? Source { get; set; }
    public IList<ImageSource> Sources { get; } = new List<ImageSource>();
    public IList<string> SampleCovers { get; } = new List<string>();
    public string? Caption { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    protected override void Build()
    {
        var thumbs = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
        foreach (var src in Sources)
        {
            thumbs.Children.Add(MakeThumbFrame(new Image { Source = src, Width = 92, Height = 64, Stretch = Stretch.UniformToFill }));
        }
        if (Sources.Count == 0 && Source is not null)
        {
            thumbs.Children.Add(MakeThumbFrame(new Image { Source = Source, Width = 92, Height = 64, Stretch = Stretch.UniformToFill }));
        }
        foreach (var kind in SampleCovers)
        {
            thumbs.Children.Add(MakeThumbFrame(SelfUIIcons.CreateSampleCover(kind, 92, 64)));
        }
        var headerTitle = string.IsNullOrWhiteSpace(Caption) ? "图像" : Caption;
        Root.Children.Add(new SelfUIChatActivity { Title = headerTitle, Status = Status, IconKind = SelfUIIconKind.Image, Body = thumbs, IsExpanded = thumbs.Children.Count > 0 });
    }

    private Border MakeThumbFrame(FrameworkElement child) => new()
    {
        Background = Theme.Colors.SurfaceSoftBrush,
        BorderBrush = Theme.Colors.LineBrush,
        BorderThickness = new Thickness(1),
        CornerRadius = new CornerRadius(10),
        Padding = new Thickness(3),
        Child = child,
    };
}

/// <summary>Native semantic select used by the composer.</summary>
public sealed class SelfUIChatComposerSelect : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatComposerSelect() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string? SelectedValue { get; set; }
    public IList<SelfUIChatChoice> Options { get; } = new List<SelfUIChatChoice>();
    public event EventHandler<string>? SelectionChanged;

    protected override void Build()
    {
        var current = Options.FirstOrDefault(o => o.Value == SelectedValue)?.Label ?? Options.FirstOrDefault()?.Label ?? (string.IsNullOrWhiteSpace(Label) ? "选项" : Label);
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 5, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.LayoutDashboard, 13, Theme.Colors.MutedBrush));
        row.Children.Add(MakeText(current, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush));
        row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 12, Theme.Colors.MutedBrush));
        var flyout = new MenuFlyout();
        SelfUIControlStyles.StyleMenuFlyout(flyout, Theme);
        foreach (var option in Options)
        {
            var item = new MenuFlyoutItem { Text = option.Label };
            item.Click += (_, _) =>
            {
                SelectedValue = option.Value;
                SelectionChanged?.Invoke(this, option.Value);
                Refresh();
            };
            flyout.Items.Add(item);
        }
        var button = new Button
        {
            Content = row,
            Flyout = flyout,
            MinHeight = 28,
            Padding = new Thickness(8, 4, 8, 4),
            Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(7),
            HorizontalAlignment = HorizontalAlignment.Left,
        };
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
        SelfUITheme.SetResourceBrush(button.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
        AutomationProperties.SetName(button, string.IsNullOrWhiteSpace(Label) ? "选项" : Label);
        Root.Children.Add(button);
    }
}

/// <summary>Native plan proposal with explicit approve and reject actions.</summary>
public sealed class SelfUIChatPlanProposal : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatPlanProposal() => Refresh();
    public string Title { get; set; } = "建议计划";
    public string? Summary { get; set; }
    public bool ShowRejectButton { get; set; }
    public IList<SelfUIChatPlanItem> Items { get; } = new List<SelfUIChatPlanItem>();
    public event EventHandler? Approved;
    public event EventHandler? Rejected;

    protected override void Build()
    {
        var panel = SelfUIChatPlan.BuildPlanCardContent(Title, Summary, Items, Theme, (t, s, w, b) => MakeText(t, s, w, b));
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var approve = new Button { Content = "实施此计划" };
        SelfUIControlStyles.StyleButton(approve, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        approve.Click += (_, _) => Approved?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(approve);
        if (ShowRejectButton)
        {
            var reject = new Button { Content = "拒绝" };
            SelfUIControlStyles.StyleButton(reject, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            reject.Click += (_, _) => Rejected?.Invoke(this, EventArgs.Empty);
            actions.Children.Add(reject);
        }
        panel.Children.Add(actions);
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusPanel));
    }
}

/// <summary>One native task run and its live status.</summary>
public sealed class SelfUIChatTaskRun : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatExecutionGroup() => Refresh();
    public string Title { get; set; } = "执行过程";
    public string? Meta { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Complete;
    public bool IsExpanded { get; set; } = true;
    public IList<FrameworkElement> ChildrenControls { get; } = new List<FrameworkElement>();
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 4 };
        foreach (var child in ChildrenControls)
        {
            if (child.Parent is Panel oldParent) oldParent.Children.Remove(child);
            panel.Children.Add(child);
        }
        Root.Children.Add(new SelfUIChatActivity { Title = Title, Description = Meta, Status = Status, IsExpanded = IsExpanded, Body = panel });
    }
}

/// <summary>Native plan checklist.</summary>
public sealed class SelfUIChatPlan : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatPlan() => Refresh();
    public string Title { get; set; } = string.Empty;
    public IList<SelfUIChatPlanItem> Items { get; } = new List<SelfUIChatPlanItem>();

    internal static StackPanel BuildPlanCardContent(
        string title,
        string? summary,
        IList<SelfUIChatPlanItem> items,
        SelfUITheme theme,
        Func<string?, double, int, Brush?, TextBlock> makeText)
    {
        var doneCount = items.Count(i => i.Status == SelfUIActivityStatus.Complete);
        var total = Math.Max(1, items.Count);
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        head.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ListChecks, 15, theme.Colors.MutedBrush));
        var heading = makeText(string.IsNullOrWhiteSpace(title) ? "执行计划" : title, SelfUITokens.FontUi, SelfUITokens.WeightStrong, theme.Colors.InkBrush);
        heading.VerticalAlignment = VerticalAlignment.Center;
        Grid.SetColumn(heading, 1);
        head.Children.Add(heading);
        var progressRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        progressRow.Children.Add(makeText($"{doneCount}/{items.Count}", SelfUITokens.FontSmall, SelfUITokens.WeightUi, theme.Colors.MutedBrush));
        var track = new Border
        {
            Width = 56,
            Height = 5,
            CornerRadius = new CornerRadius(3),
            Background = theme.Colors.LineBrush,
            VerticalAlignment = VerticalAlignment.Center,
            Child = new Border
            {
                Width = 56.0 * doneCount / total,
                Height = 5,
                CornerRadius = new CornerRadius(3),
                Background = theme.Colors.AccentBrush,
                HorizontalAlignment = HorizontalAlignment.Left,
            },
        };
        progressRow.Children.Add(track);
        progressRow.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ChevronDown, 14, theme.Colors.MutedBrush));
        Grid.SetColumn(progressRow, 2);
        head.Children.Add(progressRow);
        panel.Children.Add(head);
        if (!string.IsNullOrWhiteSpace(summary))
        {
            panel.Children.Add(makeText(summary, SelfUITokens.FontSmall, SelfUITokens.WeightUi, theme.Colors.MutedBrush));
        }
        panel.Children.Add(new Border { Height = 1, Background = theme.Colors.LineBrush });
        foreach (var item in items)
        {
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 26 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            FrameworkElement marker = item.Status switch
            {
                SelfUIActivityStatus.Complete => SelfUIIcons.Create(SelfUIIconKind.Check, 14, theme.Colors.SuccessBrush),
                SelfUIActivityStatus.Running => new Border
                {
                    Width = 12,
                    Height = 12,
                    CornerRadius = new CornerRadius(6),
                    BorderBrush = theme.Colors.AccentBrush,
                    BorderThickness = new Thickness(1.75),
                    Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
                    VerticalAlignment = VerticalAlignment.Center,
                    Margin = new Thickness(1, 0, 1, 0),
                },
                _ => new Border
                {
                    Width = 12,
                    Height = 12,
                    CornerRadius = new CornerRadius(6),
                    BorderBrush = theme.Colors.LineStrongBrush,
                    BorderThickness = new Thickness(1.5),
                    VerticalAlignment = VerticalAlignment.Center,
                    Margin = new Thickness(1, 0, 1, 0),
                },
            };
            marker.VerticalAlignment = VerticalAlignment.Center;
            row.Children.Add(marker);
            var copy = new StackPanel { Spacing = 1, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(makeText(item.Title, SelfUITokens.FontUi, item.Status == SelfUIActivityStatus.Running ? SelfUITokens.WeightLabel : SelfUITokens.WeightUi, item.Status == SelfUIActivityStatus.Complete ? theme.Colors.MutedBrush : theme.Colors.InkBrush));
            if (!string.IsNullOrWhiteSpace(item.Description))
                copy.Children.Add(makeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, theme.Colors.MutedBrush));
            Grid.SetColumn(copy, 1);
            row.Children.Add(copy);
            panel.Children.Add(row);
        }
        return panel;
    }

    protected override void Build()
    {
        var panel = BuildPlanCardContent(Title, null, Items, Theme, (t, s, w, b) => MakeText(t, s, w, b));
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceBrush, new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native structured tool-detail list.</summary>
public sealed class SelfUIChatToolDetails : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatToolDetails() => Refresh();
    public IList<SelfUIChatToolDetail> Items { get; } = new List<SelfUIChatToolDetail>();
    public IList<SelfUIChatToolDetail> Metadata { get; } = new List<SelfUIChatToolDetail>();
    protected override void Build()
    {
        var outer = new StackPanel { Spacing = 0 };
        if (Items.Count > 0)
        {
            var sections = new StackPanel { Spacing = 0 };
            for (var i = 0; i < Items.Count; i++)
            {
                if (i > 0)
                {
                    sections.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
                }
                var item = Items[i];
                var section = new StackPanel { Spacing = 3, Padding = new Thickness(10, 8, 10, 8) };
                section.Children.Add(MakeText(item.Title, SelfUITokens.FontSmall, SelfUITokens.WeightStrong, Theme.Colors.MutedBrush));
                section.Children.Add(new TextBlock
                {
                    Text = item.Detail,
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = Theme.Colors.InkBrush,
                    TextWrapping = TextWrapping.Wrap,
                });
                sections.Children.Add(section);
            }
            outer.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(9),
                Child = sections,
            });
        }
        if (Metadata.Count > 0)
        {
            var metaRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 12, Margin = new Thickness(0, 5, 0, 0) };
            foreach (var meta in Metadata)
            {
                var entry = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
                entry.Children.Add(MakeText(meta.Title, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
                entry.Children.Add(new TextBlock
                {
                    Text = meta.Detail,
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = Theme.Colors.MutedBrush,
                    VerticalAlignment = VerticalAlignment.Center,
                });
                metaRow.Children.Add(entry);
            }
            outer.Children.Add(metaRow);
        }
        Root.Children.Add(outer);
    }
}

/// <summary>Native monospace command output.</summary>
public sealed class SelfUIChatCommandOutput : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatCommandOutput() => Refresh();
    public string Text { get; set; } = string.Empty;
    public string? CommandText { get; set; }
    public int? ExitCode { get; set; }
    public bool IsError { get; set; }
    protected override void Build()
    {
        var box = new StackPanel { Spacing = 6 };
        if (!string.IsNullOrWhiteSpace(CommandText))
        {
            box.Children.Add(MakeText("Shell", SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
            box.Children.Add(new TextBlock
            {
                Text = $"$ {CommandText}",
                FontFamily = MonoFontFamily,
                FontSize = SelfUITokens.FontSmall,
                FontWeight = Microsoft.UI.Text.FontWeights.SemiBold,
                Foreground = Theme.Colors.InkBrush,
                TextWrapping = TextWrapping.Wrap,
                IsTextSelectionEnabled = true,
            });
        }
        if (!string.IsNullOrWhiteSpace(Text) || ExitCode is not null)
        {
            var footerRow = new Grid { ColumnSpacing = 12 };
            footerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            footerRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            if (!string.IsNullOrWhiteSpace(Text))
            {
                footerRow.Children.Add(new TextBlock
                {
                    Text = Text,
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = IsError ? Theme.Colors.DangerBrush : Theme.Colors.MutedBrush,
                    TextWrapping = TextWrapping.Wrap,
                    IsTextSelectionEnabled = true,
                });
            }
            if (ExitCode is int code)
            {
                var statusLabel = code == 0 ? "✓ 成功" : $"退出码 {code}";
                var statusBrush = code == 0 ? Theme.Colors.SuccessBrush : Theme.Colors.MutedBrush;
                var st = MakeText(statusLabel, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, statusBrush);
                st.VerticalAlignment = VerticalAlignment.Bottom;
                Grid.SetColumn(st, 1);
                footerRow.Children.Add(st);
            }
            box.Children.Add(footerRow);
        }
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Padding = new Thickness(12, 10, 12, 10),
            Child = box,
        });
    }
}

/// <summary>Native unified patch view.</summary>
public sealed class SelfUIChatFileDiff : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatFileDiff() => Refresh();
    public SelfUIChatFileChange Change { get; set; } = new(string.Empty);
    public bool ShowSummary { get; set; } = true;
    protected override void Build()
    {
        var outer = new StackPanel { Spacing = 6 };
        if (ShowSummary)
        {
            var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            head.Children.Add(SelfUIIcons.Create(SelfUIIconKind.FileDiff, 14, Theme.Colors.MutedBrush));
            var path = MakeText(Change.Path, SelfUITokens.FontSmall, SelfUITokens.WeightLabel);
            path.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(path, 1);
            head.Children.Add(path);
            var delta = SelfUIChatChangeSummary.MakeDeltaRow(Change, Theme);
            Grid.SetColumn(delta, 2);
            head.Children.Add(delta);
            outer.Children.Add(head);
        }
        if (!string.IsNullOrWhiteSpace(Change.Patch))
        {
            var lines = new StackPanel { Spacing = 2 };
            var lineNo = 1;
            foreach (var line in Change.Patch.Split('\n'))
            {
                var trimmed = line.TrimEnd('\r');
                var isAdd = trimmed.StartsWith('+') && !trimmed.StartsWith("+++");
                var isDel = (trimmed.StartsWith('-') || trimmed.StartsWith('\u2212')) && !trimmed.StartsWith("---");
                var bg = isAdd
                    ? Theme.Colors.SuccessSoftBrush
                    : isDel
                        ? Theme.Colors.DangerSoftBrush
                        : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
                var fg = isAdd
                    ? Theme.Colors.SuccessBrush
                    : isDel
                        ? Theme.Colors.DangerBrush
                        : Theme.Colors.InkBrush;
                var row = new Grid { ColumnSpacing = 8 };
                row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(24) });
                row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                var num = new TextBlock
                {
                    Text = lineNo.ToString(),
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = Theme.Colors.MutedBrush,
                    HorizontalTextAlignment = TextAlignment.Right,
                    VerticalAlignment = VerticalAlignment.Center,
                };
                row.Children.Add(num);
                var code = new TextBlock
                {
                    Text = trimmed,
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = fg,
                    TextWrapping = TextWrapping.Wrap,
                    IsTextSelectionEnabled = true,
                };
                Grid.SetColumn(code, 1);
                row.Children.Add(code);
                lines.Children.Add(new Border
                {
                    Background = bg,
                    Padding = new Thickness(8, 3, 8, 3),
                    CornerRadius = new CornerRadius(4),
                    Child = row,
                });
                if (!trimmed.StartsWith("@@")) lineNo++;
            }
            outer.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
                Padding = new Thickness(SelfUITokens.SpaceXs),
                Child = lines,
            });
        }
        Root.Children.Add(MakePanel(outer, Theme.Colors.SurfaceBrush, new Thickness(12, 10, 12, 10), SelfUITokens.RadiusControl));
    }
}

/// <summary>Native summary of changed files.</summary>
public sealed class SelfUIChatChangeSummary : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatChangeSummary() => Refresh();
    public string Title { get; set; } = "文件变更";
    public string? ActionLabel { get; set; } = "查看更改";
    public event EventHandler? ActionRequested;
    public IList<SelfUIChatFileChange> Changes { get; } = new List<SelfUIChatFileChange>();

    internal static StackPanel MakeDeltaRow(SelfUIChatFileChange item, SelfUITheme theme)
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(new TextBlock { Text = $"+{item.Additions}", FontSize = SelfUITokens.FontSmall, FontWeight = Microsoft.UI.Text.FontWeights.SemiBold, Foreground = theme.Colors.SuccessBrush });
        row.Children.Add(new TextBlock { Text = $"-{item.Deletions}", FontSize = SelfUITokens.FontSmall, FontWeight = Microsoft.UI.Text.FontWeights.SemiBold, Foreground = theme.Colors.DangerBrush });
        return row;
    }

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 4 };
        var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        head.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightStrong));
        if (!string.IsNullOrWhiteSpace(ActionLabel))
        {
            var act = new SelfUIButton { Text = ActionLabel, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
            act.Clicked += (_, _) => ActionRequested?.Invoke(this, EventArgs.Empty);
            Grid.SetColumn(act, 1);
            head.Children.Add(act);
        }
        panel.Children.Add(head);
        panel.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
        foreach (var item in Changes)
        {
            var slash = item.Path.LastIndexOf('/');
            var baseName = slash >= 0 ? item.Path[(slash + 1)..] : item.Path;
            var dirName = slash > 0 ? item.Path[..slash] : string.Empty;
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = 24 };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.FileCode, 14, Theme.Colors.MutedBrush));
            var labelRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            labelRow.Children.Add(MakeText(baseName, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            if (!string.IsNullOrWhiteSpace(dirName))
            {
                labelRow.Children.Add(MakeText(dirName, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            }
            Grid.SetColumn(labelRow, 1);
            row.Children.Add(labelRow);
            var delta = MakeDeltaRow(item, Theme);
            Grid.SetColumn(delta, 2);
            row.Children.Add(delta);
            panel.Children.Add(row);
        }
        if (Changes.Count == 0) panel.Children.Add(MakeText("没有文件变更", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Root.Children.Add(MakePanel(panel, Theme.Colors.SurfaceBrush, new Thickness(12, 8, 12, 8), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native file review with file switcher and diff/file view toggle.</summary>
public sealed class SelfUIChatFileReview : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    private int _selectedIndex;
    private bool _showFileContent;

    public SelfUIChatFileReview() => Refresh();
    public IList<SelfUIChatFileChange> Changes { get; } = new List<SelfUIChatFileChange>();
    public event EventHandler? AcceptRequested;
    public event EventHandler? RevertRequested;

    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        if (Changes.Count > 0)
        {
            if (_selectedIndex >= Changes.Count) _selectedIndex = 0;
            var toolbar = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            toolbar.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            toolbar.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });

            var fileTabs = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
            for (var index = 0; index < Changes.Count; index++)
            {
                var captured = index;
                var file = Changes[index];
                var shortName = file.Path.Split('/', '\\')[^1];
                var tab = new Button { Content = string.IsNullOrWhiteSpace(shortName) ? file.Path : shortName };
                SelfUIControlStyles.StyleButton(
                    tab,
                    Theme,
                    captured == _selectedIndex ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost,
                    SelfUIControlSize.Small);
                tab.Click += (_, _) =>
                {
                    _selectedIndex = captured;
                    Refresh();
                };
                fileTabs.Children.Add(tab);
            }
            toolbar.Children.Add(fileTabs);

            var modeTabs = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXxs };
            var diffTab = new Button { Content = "差异" };
            var fileTab = new Button { Content = "文件" };
            SelfUIControlStyles.StyleButton(diffTab, Theme, !_showFileContent ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
            SelfUIControlStyles.StyleButton(fileTab, Theme, _showFileContent ? SelfUIButtonVariant.Secondary : SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
            diffTab.Click += (_, _) => { _showFileContent = false; Refresh(); };
            fileTab.Click += (_, _) => { _showFileContent = true; Refresh(); };
            modeTabs.Children.Add(diffTab);
            modeTabs.Children.Add(fileTab);
            Grid.SetColumn(modeTabs, 1);
            toolbar.Children.Add(modeTabs);
            panel.Children.Add(toolbar);

            var current = Changes[_selectedIndex];
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            header.Children.Add(MakeText(current.Path, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            var delta = SelfUIChatChangeSummary.MakeDeltaRow(current, Theme);
            Grid.SetColumn(delta, 1);
            header.Children.Add(delta);
            panel.Children.Add(header);

            if (_showFileContent)
            {
                var sourceLines = (current.Patch ?? string.Empty)
                    .Split('\n')
                    .Select(l => l.TrimEnd('\r'))
                    .Where(l => !l.StartsWith("@@") && !l.StartsWith("---") && !l.StartsWith("+++") && !l.StartsWith('-') && !l.StartsWith('\u2212'))
                    .Select(l => l.StartsWith('+') ? l[1..] : l.StartsWith(' ') ? l[1..] : l);
                panel.Children.Add(new SelfUIChatCommandOutput { Text = string.Join('\n', sourceLines) });
            }
            else
            {
                panel.Children.Add(new SelfUIChatFileDiff { Change = current, ShowSummary = false });
            }
        }
        else
        {
            panel.Children.Add(MakeText("没有待审查的文件变更", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }

        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var accept = new Button { Content = "保留变更" };
        var revert = new Button { Content = "撤销变更" };
        SelfUIControlStyles.StyleButton(accept, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(revert, Theme, SelfUIButtonVariant.Danger, SelfUIControlSize.Small);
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
    protected override bool UsesAgentTheme => true;
    public SelfUIChatApproval() => Refresh();
    public SelfUIChatApprovalRequest Request { get; set; } = new(string.Empty, string.Empty);
    public event EventHandler? Approved;
    public event EventHandler? SessionApproved;
    public event EventHandler? Rejected;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        var head = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        head.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ShieldCheck, 16, Theme.Colors.InkBrush));
        head.Children.Add(MakeText(Request.Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
        panel.Children.Add(head);
        panel.Children.Add(MakeText(Request.Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (!string.IsNullOrWhiteSpace(Request.Command))
        {
            panel.Children.Add(new Border
            {
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
                Padding = new Thickness(10, 8, 10, 8),
                Child = new TextBlock
                {
                    Text = Request.Command,
                    FontFamily = MonoFontFamily,
                    FontSize = SelfUITokens.FontSmall,
                    Foreground = Theme.Colors.InkBrush,
                    TextWrapping = TextWrapping.Wrap,
                },
            });
        }
        var actions = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        actions.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        actions.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        actions.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        var approveOnce = new Button { Content = "允许一次", HorizontalAlignment = HorizontalAlignment.Stretch };
        var approveSession = new Button { Content = "本次会话允许", HorizontalAlignment = HorizontalAlignment.Stretch };
        var reject = new Button { Content = "拒绝", HorizontalAlignment = HorizontalAlignment.Stretch };
        SelfUIControlStyles.StyleButton(approveOnce, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(approveSession, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
        SelfUIControlStyles.StyleButton(reject, Theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small);
        approveOnce.Click += (_, _) => Approved?.Invoke(this, EventArgs.Empty);
        approveSession.Click += (_, _) => { SessionApproved?.Invoke(this, EventArgs.Empty); Approved?.Invoke(this, EventArgs.Empty); };
        reject.Click += (_, _) => Rejected?.Invoke(this, EventArgs.Empty);
        Grid.SetColumn(approveOnce, 0);
        Grid.SetColumn(approveSession, 1);
        Grid.SetColumn(reject, 2);
        actions.Children.Add(approveOnce);
        actions.Children.Add(approveSession);
        actions.Children.Add(reject);
        panel.Children.Add(actions);
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusPanel),
            Padding = new Thickness(SelfUITokens.SpaceMd),
            Child = panel,
        });
    }
}

/// <summary>System run notice rendered inline in the conversation.</summary>
public sealed class SelfUIChatRunNotice : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatRunNotice() => Refresh();
    public string Message { get; set; } = string.Empty;
    public string ActionLabel { get; set; } = "重试回调";
    public bool ShowHeader { get; set; }
    public SelfUIActivityStatus Status { get; set; } = SelfUIActivityStatus.Running;
    public event EventHandler? ActionRequested;
    protected override void Build()
    {
        if (ShowHeader)
        {
            var title = Status switch
            {
                SelfUIActivityStatus.Complete => "运行完成",
                SelfUIActivityStatus.Failed => "运行失败",
                SelfUIActivityStatus.Blocked => "等待处理",
                SelfUIActivityStatus.Pending => "等待运行",
                _ => "正在运行",
            };
            var action = new Button { Content = ActionLabel };
            SelfUIControlStyles.StyleButton(action, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            action.Click += (_, _) => ActionRequested?.Invoke(this, EventArgs.Empty);
            Root.Children.Add(new SelfUIInlineAlert { Title = title, Message = Message, Tone = Status.ToTone(), Action = action });
            return;
        }
        var box = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        box.Children.Add(MakeProseText(Message, SelfUITokens.FontUi, Status == SelfUIActivityStatus.Failed ? Theme.Colors.DangerBrush : Theme.Colors.InkBrush));
        if (ActionRequested is not null)
        {
            var action = new Button { Content = ActionLabel, HorizontalAlignment = HorizontalAlignment.Left };
            SelfUIControlStyles.StyleButton(action, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            action.Click += (_, _) => ActionRequested?.Invoke(this, EventArgs.Empty);
            box.Children.Add(action);
        }
        Root.Children.Add(box);
    }
}

/// <summary>Native chat file list.</summary>
public sealed class SelfUIChatFileList : SelfUIBaseControl
{
    protected override bool UsesAgentTheme => true;
    public SelfUIChatFileList() => Refresh();
    public IList<SelfUIChatAttachment> Files { get; } = new List<SelfUIChatAttachment>();
    public IList<string> Subtexts { get; } = new List<string>();
    public event EventHandler<SelfUIChatAttachment>? FileInvoked;
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = 8 };
        for (var i = 0; i < Files.Count; i++)
        {
            var file = Files[i];
            var subtext = i < Subtexts.Count ? Subtexts[i] : null;
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
            row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.FileText, 14, Theme.Colors.MutedBrush));
            var copy = new StackPanel { Spacing = 1 };
            var name = MakeText(file.Name, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.InkBrush);
            name.TextDecorations = Windows.UI.Text.TextDecorations.Underline;
            copy.Children.Add(name);
            if (!string.IsNullOrWhiteSpace(subtext))
                copy.Children.Add(MakeText(subtext, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            row.Children.Add(copy);
            var button = new Button
            {
                HorizontalAlignment = HorizontalAlignment.Left,
                Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
                BorderThickness = new Thickness(0),
                Padding = new Thickness(2, 2, 4, 2),
                Content = row,
            };
            button.Click += (_, _) => FileInvoked?.Invoke(this, file);
            panel.Children.Add(button);
        }
        Root.Children.Add(panel);
    }
}
