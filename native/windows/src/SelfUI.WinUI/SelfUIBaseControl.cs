using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Common native WinUI infrastructure for the SelfUI renderer.</summary>
public abstract class SelfUIBaseControl : UserControl
{
    protected SelfUIBaseControl()
    {
        Root = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        Content = Root;
        HorizontalContentAlignment = HorizontalAlignment.Stretch;
        VerticalContentAlignment = VerticalAlignment.Top;
        IsTabStop = false;
        Loaded += (_, _) => Refresh();
    }

    protected StackPanel Root { get; }

    protected SelfUITheme Theme => SelfUITheme.Current;

    protected void Refresh()
    {
        Root.Children.Clear();
        Build();
    }

    protected abstract void Build();

    protected static TextBlock MakeText(
        string? value,
        double size = SelfUITokens.FontUi,
        int weight = SelfUITokens.WeightUi,
        Brush? foreground = null)
    {
        return new TextBlock
        {
            Text = value ?? string.Empty,
            FontSize = size,
            FontWeight = weight >= 650 ? Microsoft.UI.Text.FontWeights.Bold : weight >= 580 ? Microsoft.UI.Text.FontWeights.SemiBold : weight >= 500 ? Microsoft.UI.Text.FontWeights.Medium : Microsoft.UI.Text.FontWeights.Normal,
            Foreground = foreground ?? SelfUITheme.Current.Colors.InkBrush,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = false,
        };
    }

    protected static Border MakePanel(
        FrameworkElement child,
        Brush? background = null,
        Thickness? padding = null,
        double radius = -1,
        HorizontalAlignment horizontalAlignment = HorizontalAlignment.Stretch)
    {
        return new Border
        {
            Child = child,
            Background = background ?? SelfUITheme.Current.Colors.SurfaceBrush,
            BorderBrush = SelfUITheme.Current.Colors.LineBrush,
            BorderThickness = new Thickness(SelfUITokens.BorderWidth),
            CornerRadius = new CornerRadius(radius < 0 ? SelfUITokens.RadiusPanel : radius),
            Padding = padding ?? new Thickness(SelfUITokens.SpaceLg),
            HorizontalAlignment = horizontalAlignment,
        };
    }

    protected static Grid Row(params FrameworkElement[] children)
    {
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        for (var index = 0; index < children.Length; index++)
        {
            row.ColumnDefinitions.Add(new ColumnDefinition
            {
                Width = index == 0 ? GridLength.Auto : new GridLength(1, GridUnitType.Star),
            });
            Grid.SetColumn(children[index], index);
            row.Children.Add(children[index]);
        }
        return row;
    }

    protected static string ToneLabel(SelfUITone tone) => tone.ToContractValue();
}

public sealed record SelfUIKeyValueItem(string Label, string Value);
public sealed record SelfUIStatisticItem(string Label, string Value, string? Detail = null);
public sealed record SelfUITimelineItem(
    string Title,
    string? Description = null,
    string? Meta = null,
    SelfUITone Tone = SelfUITone.Neutral);
public sealed record SelfUIResourceItem(
    string Id,
    string Title,
    string? Description = null,
    string? Meta = null,
    ImageSource? Image = null);
public sealed record SelfUICapabilityStatus(string Label, string Status, SelfUITone Tone = SelfUITone.Neutral, string? Detail = null);
public sealed record SelfUIRadioOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUICheckboxOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUIAutocompleteOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUIColorOption(string Value, string Label, Windows.UI.Color Color, bool Disabled = false);
public sealed record SelfUIBreadcrumbItem(string Label, Action? OnSelect = null);
public sealed record SelfUITabItem(string Value, string Label, bool Disabled = false);
public sealed record SelfUICarouselItem(string Id, string Label, bool Disabled = false);
public sealed record SelfUICollapseItem(string Value, string Title, string? Meta = null, bool Disabled = false);
public sealed record SelfUITableColumn(string Key, string Label, double? Width = null);
public sealed record SelfUITableRow(IReadOnlyDictionary<string, string> Values);
public sealed record SelfUISelectedFile(string Name, long SizeBytes = 0, string? MimeType = null, object? NativeFile = null);

public enum SelfUIActionKind { Item, Label, Separator, Checkbox }
public sealed record SelfUIActionItem(
    string Label = "",
    string? Description = null,
    string? Trailing = null,
    SelfUIActionKind Kind = SelfUIActionKind.Item,
    bool Danger = false,
    bool Disabled = false,
    bool Checked = false,
    Action? OnSelect = null,
    Action<bool>? OnCheckedChange = null);

public static class SelfUIControlSemantics
{
    public static Brush ToneBrush(SelfUITone tone) => tone switch
    {
        SelfUITone.Success => SelfUITheme.Current.Colors.SuccessBrush,
        SelfUITone.Warning => SelfUITheme.Current.Colors.WarningBrush,
        SelfUITone.Danger => SelfUITheme.Current.Colors.DangerBrush,
        SelfUITone.Info => SelfUITheme.Current.Colors.AccentInkBrush,
        _ => SelfUITheme.Current.Colors.MutedBrush,
    };

    public static Brush ToneSurface(SelfUITone tone) => tone switch
    {
        SelfUITone.Success => SelfUITheme.Current.Colors.SuccessSoftBrush,
        SelfUITone.Warning => SelfUITheme.Current.Colors.WarningSoftBrush,
        SelfUITone.Danger => SelfUITheme.Current.Colors.DangerSoftBrush,
        SelfUITone.Info => SelfUITheme.Current.Colors.AccentSoftBrush,
        _ => SelfUITheme.Current.Colors.SurfaceSoftBrush,
    };

    public static SelfUITone ToTone(this SelfUIActivityStatus status) => status switch
    {
        SelfUIActivityStatus.Complete => SelfUITone.Success,
        SelfUIActivityStatus.Failed => SelfUITone.Danger,
        SelfUIActivityStatus.Blocked => SelfUITone.Warning,
        SelfUIActivityStatus.Running => SelfUITone.Info,
        _ => SelfUITone.Neutral,
    };
}
