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
    private bool useBrandMark;
    private SelfUIControlSize size = SelfUIControlSize.Default;

    public SelfUIAvatar() => Refresh();
    public string PersonName { get => name; set { name = value; Refresh(); } }
    public ImageSource? Image { get => image; set { image = value; Refresh(); } }
    public bool UseBrandMark { get => useBrandMark; set { useBrandMark = value; Refresh(); } }
    public SelfUIControlSize Size { get => size; set { size = value; Refresh(); } }

    protected override void Build()
    {
        var (dimension, radius, fontSize) = Size switch
        {
            SelfUIControlSize.Small => (24d, 12d, 10d),
            SelfUIControlSize.Large => (42d, 21d, 15d),
            _ => (30d, 15d, SelfUITokens.FontSmall),
        };
        var container = new Border
        {
            Width = dimension,
            Height = dimension,
            CornerRadius = new CornerRadius(radius),
            Background = Theme.Colors.SurfaceSoftBrush,
        };
        if (UseBrandMark)
        {
            container.Child = SelfUIIcons.CreateBrandMark(dimension);
        }
        else if (Image is null)
        {
            var trimmed = PersonName?.Trim();
            var initials = string.IsNullOrWhiteSpace(trimmed)
                ? "?"
                : trimmed[..1].ToUpperInvariant();
            container.Child = new TextBlock
            {
                Text = initials,
                Foreground = Theme.Colors.MutedBrush,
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
    public SelfUIIconKind? LeadingIcon { get; set; }
    public bool CanRemove { get; set; }
    public event EventHandler? Removed;

    protected override void Build()
    {
        var content = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 4, VerticalAlignment = VerticalAlignment.Center };
        var labelColor = Tone == SelfUITone.Neutral ? Theme.Colors.InkBrush : SelfUIControlSemantics.ToneBrush(Tone);
        if (LeadingIcon is { } iconKind)
        {
            var iconEl = SelfUIIcons.Create(iconKind, 12, labelColor);
            iconEl.VerticalAlignment = VerticalAlignment.Center;
            content.Children.Add(iconEl);
        }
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
        HorizontalAlignment = HorizontalAlignment.Stretch;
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
    public SelfUIIconKind? IconKind { get; set; }
    public FrameworkElement? Status { get; set; }
    public IList<FrameworkElement> Tags { get; } = new List<FrameworkElement>();
    public UIElement? Body { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Footer { get; set; }

    protected override void Build()
    {
        static void Detach(UIElement? el)
        {
            if (el is FrameworkElement fe && fe.Parent is Panel p) p.Children.Remove(fe);
        }
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd };
            var hasHeading = !string.IsNullOrWhiteSpace(Title) || !string.IsNullOrWhiteSpace(Description) || IconKind is not null || Status is not null;
        if (hasHeading || Actions is not null)
        {
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 3 };
            if (!string.IsNullOrWhiteSpace(Title) || IconKind is not null || Status is not null)
            {
                var titleRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
                if (IconKind is { } iconKind)
                {
                    titleRow.Children.Add(SelfUIIcons.Create(iconKind, 16, Theme.Colors.InkBrush));
                }
                if (!string.IsNullOrWhiteSpace(Title))
                {
                    var t = MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong);
                    t.VerticalAlignment = VerticalAlignment.Center;
                    titleRow.Children.Add(t);
                }
                if (Status is not null)
                {
                    Detach(Status);
                    Status.VerticalAlignment = VerticalAlignment.Center;
                    titleRow.Children.Add(Status);
                }
                copy.Children.Add(titleRow);
            }
            if (!string.IsNullOrWhiteSpace(Description)) copy.Children.Add(MakeText(Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            header.Children.Add(copy);
            if (Actions is not null)
            {
                Detach(Actions);
                Actions.VerticalAlignment = VerticalAlignment.Top;
                Grid.SetColumn(Actions, 1);
                header.Children.Add(Actions);
            }
            content.Children.Add(header);
        }
        if (Tags.Count > 0)
        {
            var tagRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6 };
            foreach (var tag in Tags)
            {
                Detach(tag);
                tagRow.Children.Add(tag);
            }
            content.Children.Add(tagRow);
        }
        if (Body is not null)
        {
            Detach(Body);
            content.Children.Add(Body);
        }
        if (Footer is not null)
        {
            Detach(Footer);
            content.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            content.Children.Add(Footer);
        }
        var panel = MakePanel(content, null, null, SelfUITokens.RadiusCard);
        ApplyShadow(panel);
        Root.Children.Add(panel);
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
            var back = new Button
            {
                Content = SelfUIIcons.Create(SelfUIIconKind.ArrowLeft, 15, Theme.Colors.InkBrush),
                Margin = new Thickness(0, 0, SelfUITokens.SpaceMd, 0),
                VerticalAlignment = VerticalAlignment.Top,
            };
            SelfUIControlStyles.StyleButton(back, Theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small, iconOnly: true);
            AutomationProperties.SetName(back, "返回");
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
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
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
    private string? lastAnimatedKey;

    public SelfUIPageTransition() => Refresh();
    public FrameworkElement? Child { get; set; }
    public string TransitionKey { get; set; } = string.Empty;

    protected override void Build()
    {
        var presenter = Child ?? new Grid();
        var shouldAnimate = lastAnimatedKey is not null && lastAnimatedKey != TransitionKey && IsLoaded;
        if (IsLoaded) lastAnimatedKey = TransitionKey;
        if (!shouldAnimate)
        {
            presenter.Opacity = 1.0;
            Root.Children.Add(presenter);
            return;
        }
        presenter.Opacity = 0.0;
        Root.Children.Add(presenter);
        var fade = new Microsoft.UI.Xaml.Media.Animation.DoubleAnimation
        {
            From = 0.0,
            To = 1.0,
            Duration = TimeSpan.FromMilliseconds(SelfUITokens.MotionFastMs),
        };
        Microsoft.UI.Xaml.Media.Animation.Storyboard.SetTarget(fade, presenter);
        Microsoft.UI.Xaml.Media.Animation.Storyboard.SetTargetProperty(fade, "Opacity");
        var sb = new Microsoft.UI.Xaml.Media.Animation.Storyboard();
        sb.Children.Add(fade);
        sb.Begin();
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
    public int Rows { get; set; } = 3;
    protected override void Build()
    {
        Root.Spacing = 0;
        for (var index = 0; index < Math.Max(1, Rows); index++)
        {
            var grid = new Grid { ColumnSpacing = 14 };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            var iconBlock = new Border
            {
                Width = 34,
                Height = 34,
                CornerRadius = new CornerRadius(4),
                Background = Theme.Colors.SurfaceSoftBrush,
                VerticalAlignment = VerticalAlignment.Center,
            };
            grid.Children.Add(iconBlock);

            var secondRow = new Grid();
            secondRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(55, GridUnitType.Star) });
            secondRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(45, GridUnitType.Star) });
            secondRow.Children.Add(new Border
            {
                Height = 11,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Background = Theme.Colors.SurfaceSoftBrush,
                CornerRadius = new CornerRadius(4),
                Opacity = 0.8,
            });

            var lines = new StackPanel { Spacing = 9, VerticalAlignment = VerticalAlignment.Center };
            lines.Children.Add(new Border
            {
                Height = 11,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Background = Theme.Colors.SurfaceSoftBrush,
                CornerRadius = new CornerRadius(4),
            });
            lines.Children.Add(secondRow);
            Grid.SetColumn(lines, 1);
            grid.Children.Add(lines);

            Root.Children.Add(new Border
            {
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 0, 0, 1),
                Padding = new Thickness(22),
                Child = grid,
            });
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
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var iconKind = Tone switch
        {
            SelfUITone.Danger => SelfUIIconKind.CircleAlert,
            SelfUITone.Warning => SelfUIIconKind.TriangleAlert,
            SelfUITone.Success => SelfUIIconKind.CircleCheckBig,
            _ => SelfUIIconKind.Info,
        };
        var icon = SelfUIIcons.Create(iconKind, 16, SelfUIControlSemantics.ToneBrush(Tone));
        icon.VerticalAlignment = VerticalAlignment.Top;
        icon.Margin = new Thickness(0, 2, 0, 0);
        grid.Children.Add(icon);
        var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Title)) copy.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightStrong, SelfUIControlSemantics.ToneBrush(Tone)));
        if (!string.IsNullOrWhiteSpace(Message)) copy.Children.Add(MakeText(Message, SelfUITokens.FontSmall));
        Grid.SetColumn(copy, 1);
        grid.Children.Add(copy);
        if (Action is not null)
        {
            Action.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(Action, 2);
            grid.Children.Add(Action);
        }
        var borderColor = Tone == SelfUITone.Neutral
            ? Theme.Colors.LineBrush
            : new SolidColorBrush(Windows.UI.Color.FromArgb(0x38,
                Tone == SelfUITone.Danger ? Theme.Colors.Danger.R : Tone == SelfUITone.Warning ? Theme.Colors.Warning.R : Tone == SelfUITone.Success ? Theme.Colors.Success.R : Theme.Colors.AccentInk.R,
                Tone == SelfUITone.Danger ? Theme.Colors.Danger.G : Tone == SelfUITone.Warning ? Theme.Colors.Warning.G : Tone == SelfUITone.Success ? Theme.Colors.Success.G : Theme.Colors.AccentInk.G,
                Tone == SelfUITone.Danger ? Theme.Colors.Danger.B : Tone == SelfUITone.Warning ? Theme.Colors.Warning.B : Tone == SelfUITone.Success ? Theme.Colors.Success.B : Theme.Colors.AccentInk.B));
        var border = MakePanel(grid, SelfUIControlSemantics.ToneSurface(Tone), new Thickness(SelfUITokens.SpaceMd), SelfUITokens.RadiusControl);
        border.BorderBrush = borderColor;
        Root.Children.Add(border);
    }
}

/// <summary>Native result state.</summary>
public sealed class SelfUIResultState : SelfUIBaseControl
{
    public SelfUIResultState() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    public SelfUIIconKind? Icon { get; set; }
    public FrameworkElement? Action { get; set; }
    protected override void Build()
    {
        Root.HorizontalAlignment = HorizontalAlignment.Center;
        Root.Padding = new Thickness(0, 14, 0, 14);
        var kind = Icon ?? Tone switch
        {
            SelfUITone.Success => SelfUIIconKind.CircleCheckBig,
            SelfUITone.Warning => SelfUIIconKind.TriangleAlert,
            SelfUITone.Danger => SelfUIIconKind.CircleAlert,
            _ => SelfUIIconKind.Info,
        };
        var iconTint = Tone == SelfUITone.Neutral ? Theme.Colors.MutedBrush : SelfUIControlSemantics.ToneBrush(Tone);
        FrameworkElement iconEl;
        if (Tone == SelfUITone.Success && Icon is null)
        {
            var g = SelfUIIcons.Create(kind, 20, iconTint);
            g.HorizontalAlignment = HorizontalAlignment.Center;
            iconEl = g;
        }
        else
        {
            iconEl = new Border
            {
                Width = 44,
                Height = 44,
                HorizontalAlignment = HorizontalAlignment.Center,
                CornerRadius = new CornerRadius(12),
                Background = SelfUIControlSemantics.ToneSurface(Tone),
                Child = new Border
                {
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center,
                    Child = SelfUIIcons.Create(kind, 20, iconTint),
                },
            };
        }
        Root.Children.Add(iconEl);
        var title = MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightHeading);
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
        var result = new SelfUIResultState { Title = Title, Description = Description, Tone = SelfUITone.Neutral, Icon = SelfUIIconKind.Inbox, Action = Action };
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
            var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceMd, MinHeight = 32, Padding = new Thickness(0, 6, 0, 6) };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(112, GridUnitType.Pixel) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            var label = MakeText(item.Label, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            label.VerticalAlignment = VerticalAlignment.Center;
            grid.Children.Add(label);
            FrameworkElement valueEl = item.BadgeTone is { } tone
                ? new SelfUIBadge { Text = item.Value, Tone = tone, Dot = item.BadgeDot, VerticalAlignment = VerticalAlignment.Center, HorizontalAlignment = HorizontalAlignment.Left }
                : MakeText(item.Value, SelfUITokens.FontUi);
            valueEl.VerticalAlignment = VerticalAlignment.Center;
            Grid.SetColumn(valueEl, 1);
            grid.Children.Add(valueEl);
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
            var ringBrush = item.Tone == SelfUITone.Neutral ? Theme.Colors.LineStrongBrush : SelfUIControlSemantics.ToneBrush(item.Tone);
            var dotBrush = item.Tone == SelfUITone.Neutral ? Theme.Colors.MutedBrush : SelfUIControlSemantics.ToneBrush(item.Tone);
            var marker = new Border
            {
                Width = 16,
                Height = 16,
                Margin = new Thickness(0, 2, 0, 0),
                CornerRadius = new CornerRadius(8),
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = ringBrush,
                BorderThickness = new Thickness(1.5),
                Child = new Border
                {
                    Width = 6,
                    Height = 6,
                    CornerRadius = new CornerRadius(3),
                    Background = dotBrush,
                    HorizontalAlignment = HorizontalAlignment.Center,
                    VerticalAlignment = VerticalAlignment.Center,
                },
            };
            rail.Children.Add(marker);
            if (index < Items.Count - 1)
            {
                var line = new Border { Width = 1, MinHeight = 20, HorizontalAlignment = HorizontalAlignment.Center, Margin = new Thickness(0, 4, 0, 0), Background = Theme.Colors.LineBrush };
                Grid.SetRow(line, 1);
                rail.Children.Add(line);
            }
            row.Children.Add(rail);
            var copy = new StackPanel { Spacing = 3, Margin = new Thickness(0, 0, 0, index < Items.Count - 1 ? 14 : 0) };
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
            if (!string.IsNullOrWhiteSpace(item.ActionLabel))
            {
                var actionBtn = new SelfUIButton
                {
                    Text = item.ActionLabel,
                    Variant = SelfUIButtonVariant.Ghost,
                    Size = SelfUIControlSize.Small,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Margin = new Thickness(-8, 2, 0, 0),
                };
                actionBtn.Clicked += (_, _) => item.Action?.Invoke();
                copy.Children.Add(actionBtn);
            }
            Grid.SetColumn(copy, 1);
            row.Children.Add(copy);
            Root.Children.Add(row);
        }
    }
}

/// <summary>Native responsive card grid for resources.</summary>
public sealed class SelfUIResourceList : SelfUIBaseControl
{
    public SelfUIResourceList() => Refresh();
    public IList<SelfUIResourceItem> Items { get; } = new List<SelfUIResourceItem>();
    public int Columns { get; set; }
    public event EventHandler<SelfUIResourceItem>? ItemInvoked;
    protected override void Build()
    {
        if (Items.Count == 0)
        {
            Root.Children.Add(new SelfUIEmptyState { Title = "暂无资源" });
            return;
        }
        var colCount = Columns > 0 ? Columns : Items.Count == 1 ? 1 : Items.Count >= 3 ? 3 : 2;
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceMd, RowSpacing = SelfUITokens.SpaceMd };
        for (var c = 0; c < colCount; c++)
        {
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        }
        var rowCount = (int)Math.Ceiling(Items.Count / (double)colCount);
        for (var r = 0; r < rowCount; r++)
        {
            grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        }
        for (var index = 0; index < Items.Count; index++)
        {
            var item = Items[index];
            var inner = new StackPanel { Spacing = SelfUITokens.SpaceSm, HorizontalAlignment = HorizontalAlignment.Stretch };
            if (!string.IsNullOrWhiteSpace(item.CoverKind))
            {
                inner.Children.Add(new Border
                {
                    CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
                    Background = Theme.Colors.SurfaceSoftBrush,
                    Height = 84,
                    Child = SelfUIIcons.CreateSampleCover(item.CoverKind, 220, 84),
                });
            }
            var topRow = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            topRow.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var leftHeader = new StackPanel { Spacing = 2 };
            var titleAndStatus = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            if (!item.HideAvatar)
            {
                titleAndStatus.Children.Add(new SelfUIAvatar { PersonName = item.Title, Image = item.Image, Size = SelfUIControlSize.Small });
            }
            var titleBlock = MakeText(item.Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong);
            titleBlock.VerticalAlignment = VerticalAlignment.Center;
            titleAndStatus.Children.Add(titleBlock);
            if (!string.IsNullOrWhiteSpace(item.Meta))
            {
                titleAndStatus.Children.Add(new SelfUIBadge { Text = item.Meta, Tone = item.BadgeTone, Dot = item.StatusDot, VerticalAlignment = VerticalAlignment.Center });
            }
            leftHeader.Children.Add(titleAndStatus);
            if (!string.IsNullOrWhiteSpace(item.Description))
            {
                leftHeader.Children.Add(MakeText(item.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            }
            topRow.Children.Add(leftHeader);
            if (!string.IsNullOrWhiteSpace(item.ActionLabel))
            {
                var actionBtn = new SelfUIButton { Text = item.ActionLabel, Size = SelfUIControlSize.Small, VerticalAlignment = VerticalAlignment.Top };
                actionBtn.Clicked += (_, _) => ItemInvoked?.Invoke(this, item);
                Grid.SetColumn(actionBtn, 1);
                topRow.Children.Add(actionBtn);
            }
            inner.Children.Add(topRow);
            if (!string.IsNullOrWhiteSpace(item.TagText))
            {
                inner.Children.Add(new SelfUITag { Text = item.TagText, Tone = item.TagTone, Variant = SelfUITagVariant.Soft });
            }
            var card = new Button
            {
                HorizontalAlignment = HorizontalAlignment.Stretch,
                VerticalAlignment = VerticalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Stretch,
                VerticalContentAlignment = VerticalAlignment.Top,
                Padding = new Thickness(SelfUITokens.SpaceMd),
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(SelfUITokens.BorderWidth),
                CornerRadius = new CornerRadius(SelfUITokens.RadiusCard),
                Content = inner,
            };
            SelfUITheme.SetResourceBrush(card.Resources, "ButtonBackground", Theme.Colors.Surface);
            SelfUITheme.SetResourceBrush(card.Resources, "ButtonBackgroundPointerOver", Theme.Colors.SurfaceSoft);
            SelfUITheme.SetResourceBrush(card.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
            SelfUITheme.SetResourceBrush(card.Resources, "ButtonBorderBrush", Theme.Colors.Line);
            SelfUITheme.SetResourceBrush(card.Resources, "ButtonBorderBrushPointerOver", Theme.Colors.LineStrong);
            ApplyShadow(card);
            card.Click += (_, _) => ItemInvoked?.Invoke(this, item);
            Grid.SetRow(card, index / colCount);
            Grid.SetColumn(card, index % colCount);
            grid.Children.Add(card);
        }
        Root.Children.Add(grid);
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
            var (statusText, statusTone) = item.Status.Trim().ToUpperInvariant() switch
            {
                "OK" => ("正常", SelfUITone.Success),
                "DEGRADED" => ("降级", SelfUITone.Warning),
                "UNAVAILABLE" => ("不可用", SelfUITone.Danger),
                _ => (item.Status, item.Tone),
            };
            var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, Padding = new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceSm, SelfUITokens.SpaceMd, SelfUITokens.SpaceSm) };
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            copy.Children.Add(MakeText(item.Label, SelfUITokens.FontUi, SelfUITokens.WeightLabel));
            if (!string.IsNullOrWhiteSpace(item.Detail)) copy.Children.Add(MakeText(item.Detail, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            grid.Children.Add(copy);
            var badge = new SelfUIBadge { Text = statusText, Tone = statusTone, Dot = true, VerticalAlignment = VerticalAlignment.Center };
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
    public SelfUIIconKind? Kind { get; set; }
    public string? IconName { get; set; }
    public double Size { get; set; } = 20;
    public Brush? IconBrush { get; set; }
    public double StrokeWidth { get; set; } = 1.75;
    public bool Filled { get; set; }
    protected override void Build()
    {
        var content = Child;
        if (content is null && Kind is { } kind)
            content = SelfUIIcons.Create(kind, Size, IconBrush ?? Theme.Colors.InkBrush, StrokeWidth, Filled);
        else if (content is null && !string.IsNullOrWhiteSpace(IconName) && SelfUIIcons.TryParse(IconName, out var parsed))
            content = SelfUIIcons.Create(parsed, Size, IconBrush ?? Theme.Colors.InkBrush, StrokeWidth, Filled);
        var border = new Border { Width = Size, Height = Size, Child = content ?? new Grid() };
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
