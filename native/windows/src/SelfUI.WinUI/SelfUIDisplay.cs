using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Windows.ApplicationModel.DataTransfer;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native circular avatar with initials or a host-provided image.</summary>
public sealed class SelfUIAvatar : SelfUIBaseControl
{
    private string name = string.Empty;
    private ImageSource? image;
    private SelfUIControlSize size = SelfUIControlSize.Default;

    public SelfUIAvatar() => Refresh();
    public string PersonName { get => name; set { name = value; Refresh(); } }
    public ImageSource? Image { get => image; set { image = value; Refresh(); } }
    public SelfUIControlSize Size { get => size; set { size = value; Refresh(); } }

    protected override void Build()
    {
        var (dimension, radius, fontSize) = Size switch
        {
            SelfUIControlSize.Small => (24d, 7d, 10d),
            SelfUIControlSize.Large => (42d, 10d, 15d),
            _ => (30d, 8d, SelfUITokens.FontSmall),
        };
        var container = new Border
        {
            Width = dimension,
            Height = dimension,
            CornerRadius = new CornerRadius(radius),
            Background = Theme.Colors.SurfaceSoftBrush,
        };
        if (Image is null)
        {
            var trimmed = PersonName?.Trim();
            string initials;
            if (string.IsNullOrWhiteSpace(trimmed))
            {
                initials = "?";
            }
            else
            {
                var parts = trimmed.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
                initials = parts.Length >= 2
                    ? string.Concat(char.ToUpperInvariant(parts[0][0]), char.ToUpperInvariant(parts[^1][0]))
                    : trimmed[..1].ToUpperInvariant();
            }
            container.Child = new TextBlock
            {
                Text = initials,
                Foreground = Theme.Colors.InkBrush,
                FontSize = fontSize,
                FontWeight = FontWeights.SemiBold,
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
            };
        }
        else
        {
            container.Child = new Image { Source = Image, Stretch = Stretch.UniformToFill };
        }
        AutomationProperties.SetName(container, $"{PersonName}的头像");
        Root.Children.Add(container);
    }
}

/// <summary>Compact native status label.</summary>
public sealed class SelfUIBadge : SelfUIBaseControl
{
    public SelfUIBadge() => Refresh();
    public string Text { get; set; } = string.Empty;
    public SelfUITone Tone { get; set; } = SelfUITone.Neutral;
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    public bool Dot { get; set; }
    public void SetText(string value) { Text = value; Refresh(); }
    public void SetTone(SelfUITone value) { Tone = value; Refresh(); }

    protected override void Build()
    {
        var label = MakeText(Text, Size == SelfUIControlSize.Large ? SelfUITokens.FontUi : SelfUITokens.FontSmall, SelfUITokens.WeightLabel, SelfUIControlSemantics.ToneBrush(Tone));
        UIElement child;
        if (Dot)
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            row.Children.Add(new Border
            {
                Width = 6,
                Height = 6,
                CornerRadius = new CornerRadius(3),
                Background = SelfUIControlSemantics.ToneBrush(Tone),
                VerticalAlignment = VerticalAlignment.Center,
            });
            row.Children.Add(label);
            child = row;
        }
        else
        {
            child = label;
        }
        Root.Children.Add(new Border
        {
            Background = SelfUIControlSemantics.ToneSurface(Tone),
            CornerRadius = new CornerRadius(6),
            Padding = new Thickness(7, 2, 7, 2),
            HorizontalAlignment = HorizontalAlignment.Left,
            Child = child,
        });
    }
}

public enum SelfUITagVariant { Soft, Outline }

/// <summary>Native removable tag.</summary>
public sealed class SelfUITag : SelfUIBaseControl
{
    public SelfUITag() => Refresh();
    public string Text { get; set; } = string.Empty;
    public SelfUITone Tone { get; set; } = SelfUITone.Neutral;
    public SelfUITagVariant Variant { get; set; } = SelfUITagVariant.Soft;
    public bool CanRemove { get; set; }
    public event EventHandler? Removed;

    protected override void Build()
    {
        var content = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        var labelColor = Tone == SelfUITone.Neutral ? Theme.Colors.InkBrush : SelfUIControlSemantics.ToneBrush(Tone);
        var label = MakeText(Text, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, labelColor);
        label.VerticalAlignment = VerticalAlignment.Center;
        content.Children.Add(label);
        if (CanRemove)
        {
            var remove = new Button
            {
                Content = "×",
                MinWidth = 18,
                MinHeight = 18,
                Padding = new Thickness(4, 0, 4, 0),
                CornerRadius = new CornerRadius(4),
                Background = new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0)),
                BorderThickness = new Thickness(0),
                FontSize = SelfUITokens.FontSmall,
                Foreground = Theme.Colors.MutedBrush,
                VerticalAlignment = VerticalAlignment.Center,
            };
            remove.Resources["ButtonBackgroundPointerOver"] = Theme.Colors.SurfaceSoftBrush;
            remove.Resources["ButtonForegroundPointerOver"] = Theme.Colors.InkBrush;
            remove.Click += (_, _) => Removed?.Invoke(this, EventArgs.Empty);
            content.Children.Add(remove);
        }
        var bg = Variant == SelfUITagVariant.Outline
            ? new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0))
            : (Tone == SelfUITone.Neutral ? Theme.Colors.SurfaceSoftBrush : SelfUIControlSemantics.ToneSurface(Tone));
        var border = Variant == SelfUITagVariant.Outline
            ? (Tone == SelfUITone.Neutral ? Theme.Colors.LineStrongBrush : SelfUIControlSemantics.ToneBrush(Tone))
            : new SolidColorBrush(Windows.UI.Color.FromArgb(0, 0, 0, 0));
        Root.Children.Add(new Border
        {
            Child = content,
            Background = bg,
            BorderBrush = border,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(7),
            Padding = new Thickness(8, 3, CanRemove ? 4 : 8, 3),
            HorizontalAlignment = HorizontalAlignment.Left,
        });
    }
}

/// <summary>Native bordered surface.</summary>
public class SelfUISurface : SelfUIBaseControl
{
    private SelfUISurfaceTone tone = SelfUISurfaceTone.Neutral;
    private SelfUISurfacePadding padding = SelfUISurfacePadding.Default;

    public SelfUISurface() => Refresh();
    public SelfUISurfaceTone Tone { get => tone; set { tone = value; Refresh(); } }
    public SelfUISurfacePadding Inset { get => padding; set { padding = value; Refresh(); } }
    public FrameworkElement? Child { get; set; }

    protected override void Build()
    {
        var inset = Inset switch
        {
            SelfUISurfacePadding.None => 0d,
            SelfUISurfacePadding.Small => 8d,
            SelfUISurfacePadding.Large => 18d,
            _ => 12d,
        };
        var background = Tone == SelfUISurfaceTone.Muted ? Theme.Colors.SurfaceSoftBrush : Theme.Colors.SurfaceBrush;
        Root.Children.Add(MakePanel(Child ?? new Grid(), background, new Thickness(inset), 12));
    }
}

/// <summary>Native card with heading and action slots.</summary>
public sealed class SelfUICard : SelfUIBaseControl
{
    public SelfUICard() => Refresh();
    public string? Title { get; set; }
    public string? Description { get; set; }
    public FrameworkElement? Status { get; set; }
    public IList<FrameworkElement> Tags { get; } = new List<FrameworkElement>();
    public UIElement? Body { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Footer { get; set; }

    protected override void Build()
    {
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        var hasHeading = !string.IsNullOrWhiteSpace(Title) || !string.IsNullOrWhiteSpace(Description) || Status is not null;
        if (hasHeading || Actions is not null)
        {
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 3 };
            if (!string.IsNullOrWhiteSpace(Title)) copy.Children.Add(MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
            if (!string.IsNullOrWhiteSpace(Description)) copy.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            header.Children.Add(copy);
            if (Status is not null || Actions is not null)
            {
                var right = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Top };
                if (Status is not null)
                {
                    Status.VerticalAlignment = VerticalAlignment.Center;
                    right.Children.Add(Status);
                }
                if (Actions is not null)
                {
                    Actions.VerticalAlignment = VerticalAlignment.Center;
                    right.Children.Add(Actions);
                }
                Grid.SetColumn(right, 1);
                header.Children.Add(right);
            }
            content.Children.Add(header);
        }
        if (Tags.Count > 0)
        {
            var tagRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6 };
            foreach (var tag in Tags) tagRow.Children.Add(tag);
            content.Children.Add(tagRow);
        }
        if (Body is not null) content.Children.Add(Body);
        if (Footer is not null)
        {
            content.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            content.Children.Add(Footer);
        }
        Root.Children.Add(MakePanel(content, null, null, 12));
    }
}

/// <summary>Native page heading.</summary>
public sealed class SelfUIPageHeader : SelfUIBaseControl
{
    public SelfUIPageHeader() => Refresh();
    public string? Eyebrow { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public FrameworkElement? Actions { get; set; }
    public event EventHandler? BackRequested;

    protected override void Build()
    {
        var row = new Grid();
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (BackRequested is not null)
        {
            var back = new Button { Content = "←", Margin = new Thickness(0, 0, SelfUITokens.SpaceMd, 0), VerticalAlignment = VerticalAlignment.Top };
            SelfUIControlStyles.StyleButton(back, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small);
            back.MinWidth = 34;
            back.Click += (_, _) => BackRequested?.Invoke(this, EventArgs.Empty);
            row.Children.Add(back);
        }
        var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Eyebrow)) copy.Children.Add(MakeText(Eyebrow, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        copy.Children.Add(MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading));
        if (!string.IsNullOrWhiteSpace(Subtitle)) copy.Children.Add(MakeText(Subtitle, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        row.Children.Add(copy);
        if (Actions is not null)
        {
            Actions.Margin = new Thickness(SelfUITokens.SpaceMd, 0, 0, 0);
            Actions.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(Actions, 2);
            row.Children.Add(Actions);
        }
        Root.Children.Add(row);
    }
}

/// <summary>Native horizontal command bar.</summary>
public sealed class SelfUIToolbar : SelfUIBaseControl
{
    public SelfUIToolbar() => Refresh();
    public UIElement? PrimaryContent { get; set; }
    public FrameworkElement? Actions { get; set; }

    protected override void Build()
    {
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, Padding = new Thickness(SelfUITokens.SpaceSm, SelfUITokens.SpaceXs, SelfUITokens.SpaceSm, SelfUITokens.SpaceXs) };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        if (PrimaryContent is not null) row.Children.Add(PrimaryContent);
        if (Actions is not null) { Grid.SetColumn(Actions, 1); row.Children.Add(Actions); }
        Root.Children.Add(MakePanel(row, Theme.Colors.SurfaceBrush, new Thickness(0), SelfUITokens.RadiusControl));
    }
}

/// <summary>Native scroll boundary.</summary>
public sealed class SelfUIScrollArea : SelfUIBaseControl
{
    public SelfUIScrollArea() => Refresh();
    public FrameworkElement? Child { get; set; }

    protected override void Build()
    {
        Root.Children.Add(new ScrollViewer
        {
            Content = Child ?? new Grid(),
            MaxHeight = double.IsNaN(Height) ? MaxHeight : Math.Min(Height, MaxHeight),
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Auto,
        });
    }
}

/// <summary>Native page transition boundary.</summary>
public sealed class SelfUIPageTransition : SelfUIBaseControl
{
    public SelfUIPageTransition() => Refresh();
    public FrameworkElement? Child { get; set; }
    public string TransitionKey { get; set; } = string.Empty;

    protected override void Build()
    {
        var presenter = Child ?? new Grid();
        presenter.Opacity = 1.0;
        Root.Children.Add(presenter);
    }
}

/// <summary>Native sticky-header content boundary.</summary>
public sealed class SelfUIAffix : SelfUIBaseControl
{
    public SelfUIAffix() => Refresh();
    public FrameworkElement? Child { get; set; }
    protected override void Build() => Root.Children.Add(new Border
    {
        Child = Child ?? new Grid(),
        Background = Theme.Colors.CanvasBrush,
        BorderThickness = new Thickness(0),
        HorizontalAlignment = HorizontalAlignment.Stretch,
    });
}

/// <summary>Native indeterminate progress indicator.</summary>
public sealed class SelfUISpinner : SelfUIBaseControl
{
    public SelfUISpinner() => Refresh();
    public string Label { get; set; } = "正在加载";
    public SelfUIControlSize Size { get; set; } = SelfUIControlSize.Default;
    protected override void Build() => Root.Children.Add(new ProgressRing
    {
        IsActive = true,
        Width = Size == SelfUIControlSize.Small ? 16 : Size == SelfUIControlSize.Large ? 34 : 24,
        Height = Size == SelfUIControlSize.Small ? 16 : Size == SelfUIControlSize.Large ? 34 : 24,
        Foreground = Theme.Colors.AccentBrush,
    });
}

/// <summary>Native loading placeholder.</summary>
public sealed class SelfUISkeleton : SelfUIBaseControl
{
    public SelfUISkeleton() => Refresh();
    public double? WidthValue { get; set; }
    public double HeightValue { get; set; } = 16;
    protected override void Build()
    {
        var rectangle = new Border
        {
            Height = HeightValue,
            Width = WidthValue ?? double.NaN,
            HorizontalAlignment = WidthValue is null ? HorizontalAlignment.Stretch : HorizontalAlignment.Left,
            Background = Theme.Colors.SurfaceSoftBrush,
            CornerRadius = new CornerRadius(SelfUITokens.RadiusSmall),
            Opacity = 0.75,
        };
        Root.Children.Add(rectangle);
    }
}

/// <summary>Native determinate progress bar.</summary>
public sealed class SelfUIProgress : SelfUIBaseControl
{
    public SelfUIProgress() => Refresh();
    public double Value { get; set; }
    public string? Label { get; set; }
    public string? ValueText { get; set; }
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    protected override void Build()
    {
        var clamped = Math.Clamp(Value, 0, 100);
        if (!string.IsNullOrWhiteSpace(Label) || !string.IsNullOrWhiteSpace(ValueText))
        {
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            header.Children.Add(MakeText(Label ?? string.Empty, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            var readout = MakeText(ValueText ?? $"{clamped:0}%", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            readout.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(readout, 1);
            header.Children.Add(readout);
            Root.Children.Add(header);
        }
        var fillBrush = Tone == SelfUITone.Neutral ? Theme.Colors.LineStrongBrush : (Tone == SelfUITone.Info ? Theme.Colors.AccentBrush : SelfUIControlSemantics.ToneBrush(Tone));
        Root.Children.Add(MakeTrack(clamped, fillBrush, 8));
    }

    internal Grid MakeTrack(double clamped, Brush fillBrush, double height)
    {
        var track = new Grid
        {
            Height = height,
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(height / 2),
        };
        if (clamped > 0)
        {
            track.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(clamped, GridUnitType.Star) });
            track.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(Math.Max(0.0001, 100 - clamped), GridUnitType.Star) });
            track.Children.Add(new Border
            {
                Background = fillBrush,
                CornerRadius = new CornerRadius(height / 2),
            });
        }
        AutomationProperties.SetName(track, $"{Label ?? "进度"} {clamped:0}%");
        return track;
    }
}

/// <summary>Native capacity meter.</summary>
public sealed class SelfUIMeter : SelfUIBaseControl
{
    public SelfUIMeter() => Refresh();
    public double Value { get; set; }
    public string? Label { get; set; }
    public string? ValueText { get; set; }
    public SelfUITone Tone { get; set; }
    protected override void Build()
    {
        var clamped = Math.Clamp(Value, 0, 100);
        if (!string.IsNullOrWhiteSpace(Label) || !string.IsNullOrWhiteSpace(ValueText))
        {
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            header.Children.Add(MakeText(Label ?? string.Empty, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
            var readout = MakeText(ValueText ?? $"{clamped:0}%", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            Grid.SetColumn(readout, 1);
            header.Children.Add(readout);
            Root.Children.Add(header);
        }
        var fill = Tone == SelfUITone.Neutral ? Theme.Colors.AccentBrush : SelfUIControlSemantics.ToneBrush(Tone);
        var helper = new SelfUIProgress();
        Root.Children.Add(helper.MakeTrack(clamped, fill, 8));
    }
}

/// <summary>Native full-page loading state.</summary>
public sealed class SelfUIPageLoading : SelfUIBaseControl
{
    public SelfUIPageLoading() => Refresh();
    public string Label { get; set; } = "正在加载";
    protected override void Build()
    {
        Root.HorizontalAlignment = HorizontalAlignment.Center;
        Root.Children.Add(new ProgressRing { IsActive = true, Width = 34, Height = 34, Foreground = Theme.Colors.AccentBrush });
        Root.Children.Add(MakeText(Label, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
    }
}

/// <summary>Native loading rows.</summary>
public sealed class SelfUILoadingRows : SelfUIBaseControl
{
    public SelfUILoadingRows() => Refresh();
    public int Rows { get; set; } = 4;
    protected override void Build()
    {
        for (var index = 0; index < Math.Max(1, Rows); index++)
        {
            var row = new StackPanel { Spacing = 6 };
            row.Children.Add(new Border { Width = 180, Height = 12, Background = Theme.Colors.SurfaceSoftBrush, CornerRadius = new CornerRadius(7) });
            row.Children.Add(new Border { Height = 10, Background = Theme.Colors.SurfaceSoftBrush, CornerRadius = new CornerRadius(7), Opacity = 0.75 });
            Root.Children.Add(row);
        }
    }
}

/// <summary>Native inline alert.</summary>
public sealed class SelfUIInlineAlert : SelfUIBaseControl
{
    public SelfUIInlineAlert() => Refresh();
    public string? Title { get; set; }
    public string? Message { get; set; }
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    public FrameworkElement? Action { get; set; }
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var copy = new StackPanel { Spacing = 2 };
        if (!string.IsNullOrWhiteSpace(Title)) copy.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightStrong, SelfUIControlSemantics.ToneBrush(Tone)));
        if (!string.IsNullOrWhiteSpace(Message)) copy.Children.Add(MakeText(Message, SelfUITokens.FontSmall));
        grid.Children.Add(copy);
        if (Action is not null) { Grid.SetColumn(Action, 1); grid.Children.Add(Action); }
        Root.Children.Add(MakePanel(grid, SelfUIControlSemantics.ToneSurface(Tone), new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusControl));
    }
}

/// <summary>Native result state.</summary>
public sealed class SelfUIResultState : SelfUIBaseControl
{
    public SelfUIResultState() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    public FrameworkElement? Action { get; set; }
    protected override void Build()
    {
        Root.HorizontalAlignment = HorizontalAlignment.Center;
        var glyph = Tone switch
        {
            SelfUITone.Success => "\uE73E",
            SelfUITone.Warning => "\uE7BA",
            SelfUITone.Danger => "\uEA39",
            _ => "\uE946",
        };
        var icon = new Border
        {
            Width = 48,
            Height = 48,
            HorizontalAlignment = HorizontalAlignment.Center,
            CornerRadius = new CornerRadius(12),
            Background = SelfUIControlSemantics.ToneSurface(Tone),
            Child = new FontIcon
            {
                Glyph = glyph,
                FontSize = 20,
                Foreground = Tone == SelfUITone.Neutral ? Theme.Colors.MutedBrush : SelfUIControlSemantics.ToneBrush(Tone),
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
            },
        };
        Root.Children.Add(icon);
        var title = MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading);
        title.HorizontalAlignment = HorizontalAlignment.Center;
        title.TextAlignment = TextAlignment.Center;
        Root.Children.Add(title);
        if (!string.IsNullOrWhiteSpace(Description))
        {
            var desc = MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            desc.HorizontalAlignment = HorizontalAlignment.Center;
            desc.TextAlignment = TextAlignment.Center;
            Root.Children.Add(desc);
        }
        if (Action is not null)
        {
            Action.HorizontalAlignment = HorizontalAlignment.Center;
            Root.Children.Add(Action);
        }
    }
}

/// <summary>Native empty state.</summary>
public sealed class SelfUIEmptyState : SelfUIBaseControl
{
    public SelfUIEmptyState() => Refresh();
    public string Title { get; set; } = "暂无内容";
    public string? Description { get; set; }
    public FrameworkElement? Action { get; set; }
    protected override void Build()
    {
        var result = new SelfUIResultState { Title = Title, Description = Description, Tone = SelfUITone.Neutral, Action = Action };
        Root.Children.Add(result);
    }
}

/// <summary>Native error notice with reload action.</summary>
public sealed class SelfUIErrorNotice : SelfUIBaseControl
{
    public SelfUIErrorNotice() => Refresh();
    public string Title { get; set; } = "暂时无法加载";
    public string? Message { get; set; }
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        var button = new SelfUIButton { Text = "重试", Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Small };
        button.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(new SelfUIInlineAlert { Title = Title, Message = Message, Tone = SelfUITone.Danger, Action = button });
    }
}

/// <summary>Native key/value list.</summary>
public sealed class SelfUIKeyValue : SelfUIBaseControl
{
    public SelfUIKeyValue() => Refresh();
    public IList<SelfUIKeyValueItem> Items { get; } = new List<SelfUIKeyValueItem>();
    protected override void Build()
    {
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceMd, MinHeight = 36, Padding = new Thickness(0, SelfUITokens.SpaceXs, 0, SelfUITokens.SpaceXs) };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(2, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(3, GridUnitType.Star) });
            var label = MakeText(item.Label, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            label.VerticalAlignment = VerticalAlignment.Center;
            grid.Children.Add(label);
            var value = MakeText(item.Value, SelfUITokens.FontUi);
            value.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(value, 1);
            grid.Children.Add(value);
            Root.Children.Add(grid);
            if (index < Items.Count - 1)
            {
                Root.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            }
        }
    }
}

/// <summary>Native statistic.</summary>
public sealed class SelfUIStatistic : SelfUIBaseControl
{
    public SelfUIStatistic() => Refresh();
    public string Label { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Unit { get; set; }
    public string? Trend { get; set; }
    public SelfUITone? TrendTone { get; set; }
    public string? Detail { get; set; }
    protected override void Build()
    {
        var content = new StackPanel { Spacing = 4 };
        content.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        var valueRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6 };
        valueRow.Children.Add(MakeText(Value, 24, SelfUITokens.WeightHeading));
        if (!string.IsNullOrWhiteSpace(Unit))
        {
            var unit = MakeText(Unit, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            unit.VerticalAlignment = VerticalAlignment.Bottom;
            unit.Margin = new Thickness(0, 0, 0, 3);
            valueRow.Children.Add(unit);
        }
        content.Children.Add(valueRow);
        if (!string.IsNullOrWhiteSpace(Trend) || !string.IsNullOrWhiteSpace(Detail))
        {
            var meta = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6 };
            if (!string.IsNullOrWhiteSpace(Trend))
            {
                var trendColor = TrendTone is { } tone ? SelfUIControlSemantics.ToneBrush(tone) : Theme.Colors.MutedBrush;
                meta.Children.Add(MakeText(Trend, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, trendColor));
            }
            if (!string.IsNullOrWhiteSpace(Detail))
            {
                meta.Children.Add(MakeText(Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            }
            content.Children.Add(meta);
        }
        Root.Children.Add(MakePanel(content, Theme.Colors.SurfaceBrush, new Thickness(14), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native event timeline.</summary>
public sealed class SelfUITimeline : SelfUIBaseControl
{
    public SelfUITimeline() => Refresh();
    public IList<SelfUITimelineItem> Items { get; } = new List<SelfUITimelineItem>();
    protected override void Build()
    {
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var row = new Grid { ColumnSpacing = SelfUITokens.SpaceMd };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            var rail = new Grid();
            rail.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            rail.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
            var dot = new Border { Width = 10, Height = 10, Margin = new Thickness(0, 6, 0, 0), CornerRadius = new CornerRadius(5), Background = item.Tone == SelfUITone.Neutral ? Theme.Colors.MutedBrush : SelfUIControlSemantics.ToneBrush(item.Tone) };
            rail.Children.Add(dot);
            if (index < Items.Count - 1)
            {
                var line = new Border { Width = 2, MinHeight = 20, HorizontalAlignment = HorizontalAlignment.Center, Margin = new Thickness(0, 4, 0, 0), Background = Theme.Colors.LineBrush };
                Grid.SetRow(line, 1);
                rail.Children.Add(line);
            }
            row.Children.Add(rail);
            var copy = new StackPanel { Spacing = 2, Margin = new Thickness(0, 0, 0, index < Items.Count - 1 ? 10 : 0) };
            var head = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            head.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            head.Children.Add(MakeText(item.Title, SelfUITokens.FontUi, SelfUITokens.WeightStrong));
            if (!string.IsNullOrWhiteSpace(item.Meta))
            {
                var meta = MakeText(item.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
                Grid.SetColumn(meta, 1);
                head.Children.Add(meta);
            }
            copy.Children.Add(head);
            if (!string.IsNullOrWhiteSpace(item.Description)) copy.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Grid.SetColumn(copy, 1);
            row.Children.Add(copy);
            Root.Children.Add(row);
        }
    }
}

/// <summary>Native resource list.</summary>
public sealed class SelfUIResourceList : SelfUIBaseControl
{
    public SelfUIResourceList() => Refresh();
    public IList<SelfUIResourceItem> Items { get; } = new List<SelfUIResourceItem>();
    public event EventHandler<SelfUIResourceItem>? ItemInvoked;
    protected override void Build()
    {
        var stack = new StackPanel { Spacing = 0 };
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var button = new Button
            {
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Stretch,
                Padding = new Thickness(SelfUITokens.SpaceMd),
                MinHeight = SelfUITokens.SizeTouchTarget,
                Background = Theme.Colors.SurfaceBrush,
                BorderThickness = new Thickness(0),
                CornerRadius = new CornerRadius(0),
            };
            button.Resources["ButtonBackgroundPointerOver"] = Theme.Colors.SurfaceSoftBrush;
            button.Resources["ButtonBackgroundPressed"] = Theme.Colors.SurfaceSoftBrush;
            var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceMd };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            grid.Children.Add(new SelfUIAvatar { PersonName = item.Title, Image = item.Image, Size = SelfUIControlSize.Small });
            var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(MakeText(item.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            if (!string.IsNullOrWhiteSpace(item.Description)) copy.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            Grid.SetColumn(copy, 1);
            grid.Children.Add(copy);
            if (!string.IsNullOrWhiteSpace(item.Meta))
            {
                var badge = new SelfUIBadge { Text = item.Meta, VerticalAlignment = VerticalAlignment.Center };
                Grid.SetColumn(badge, 2);
                grid.Children.Add(badge);
            }
            button.Content = grid;
            button.Click += (_, _) => ItemInvoked?.Invoke(this, item);
            stack.Children.Add(button);
            if (index < Items.Count - 1) stack.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
        }
        Root.Children.Add(MakePanel(stack, Theme.Colors.SurfaceBrush, new Thickness(0), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native capability status list.</summary>
public sealed class SelfUICapabilityStatusList : SelfUIBaseControl
{
    public SelfUICapabilityStatusList() => Refresh();
    public IList<SelfUICapabilityStatus> Items { get; } = new List<SelfUICapabilityStatus>();
    protected override void Build()
    {
        var stack = new StackPanel { Spacing = 0 };
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, Padding = new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceSm, SelfUITokens.SpaceMd, SelfUITokens.SpaceSm) };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(MakeText(item.Label, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            if (!string.IsNullOrWhiteSpace(item.Detail)) copy.Children.Add(MakeText(item.Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            grid.Children.Add(copy);
            var badge = new SelfUIBadge { Text = item.Status, Tone = item.Tone, VerticalAlignment = VerticalAlignment.Center };
            Grid.SetColumn(badge, 1);
            grid.Children.Add(badge);
            stack.Children.Add(grid);
            if (index < Items.Count - 1) stack.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
        }
        Root.Children.Add(MakePanel(stack, Theme.Colors.SurfaceBrush, new Thickness(0), SelfUITokens.RadiusPanel));
    }
}

/// <summary>Native icon/content wrapper.</summary>
public sealed class SelfUIIcon : SelfUIBaseControl
{
    public SelfUIIcon() => Refresh();
    public FrameworkElement? Child { get; set; }
    public string Label { get; set; } = string.Empty;
    protected override void Build()
    {
        var border = new Border { Width = 20, Height = 20, Child = Child ?? new Grid() };
        AutomationProperties.SetName(border, Label);
        Root.Children.Add(border);
    }
}

/// <summary>Native gradient heading.</summary>
public sealed class SelfUIGradientText : SelfUIBaseControl
{
    public SelfUIGradientText() => Refresh();
    public string Text { get; set; } = string.Empty;
    protected override void Build()
    {
        var brush = new LinearGradientBrush { StartPoint = new Windows.Foundation.Point(0, 0), EndPoint = new Windows.Foundation.Point(1, 0) };
        brush.GradientStops.Add(new GradientStop { Color = Theme.Colors.Ink, Offset = 0 });
        brush.GradientStops.Add(new GradientStop { Color = Theme.Colors.Success, Offset = 1 });
        Root.Children.Add(MakeText(Text, SelfUITokens.FontHeading, SelfUITokens.WeightHeading, brush));
    }
}
