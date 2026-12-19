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

    protected virtual bool UsesAgentTheme => false;

    internal bool IsAgentThemeActive => UsesAgentTheme || FindAgentAncestor(this);

    protected SelfUITheme Theme => IsAgentThemeActive ? SelfUITheme.CurrentAgent : SelfUITheme.Current;

    internal static bool FindAgentAncestor(DependencyObject start)
    {
        DependencyObject? node = start;
        while (node is not null)
        {
            if (node is SelfUIBaseControl ctrl && ctrl.UsesAgentTheme) return true;
            node = VisualTreeHelper.GetParent(node);
        }
        return false;
    }

    protected void Refresh()
    {
        Root.Children.Clear();
        Build();
    }

    protected abstract void Build();

    protected static readonly FontFamily MonoFontFamily = new("Cascadia Mono, Consolas, Courier New");

    protected TextBlock MakeText(
        string? value,
        double size = SelfUITokens.FontUi,
        int weight = SelfUITokens.WeightUi,
        Brush? foreground = null)
    {
        return new TextBlock
        {
            Text = value ?? string.Empty,
            FontSize = size,
            FontWeight = weight >= 650
                ? Microsoft.UI.Text.FontWeights.Bold
                : weight >= 580
                    ? Microsoft.UI.Text.FontWeights.SemiBold
                    : weight >= 500
                        ? Microsoft.UI.Text.FontWeights.Medium
                        : Microsoft.UI.Text.FontWeights.Normal,
            Foreground = foreground ?? Theme.Colors.InkBrush,
            TextWrapping = TextWrapping.Wrap,
            IsTextSelectionEnabled = false,
        };
    }

    protected TextBlock MakeProseText(
        string? value,
        double size = SelfUITokens.FontBody,
        Brush? foreground = null)
    {
        var block = MakeText(value, size, SelfUITokens.WeightRegular, foreground);
        block.LineHeight = System.Math.Round(size * 1.55);
        return block;
    }

    protected static void ApplyShadow(UIElement element, bool elevatedDialog = false)
    {
        element.Shadow = new ThemeShadow();
        element.Translation = new System.Numerics.Vector3(0, 0, elevatedDialog ? 24 : 8);
    }

    protected Border MakePanel(
        FrameworkElement child,
        Brush? background = null,
        Thickness? padding = null,
        double radius = -1,
        HorizontalAlignment horizontalAlignment = HorizontalAlignment.Stretch)
    {
        return new Border
        {
            Child = child,
            Background = background ?? Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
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

public sealed record SelfUIKeyValueItem(
    string Label,
    string Value,
    SelfUITone? BadgeTone = null,
    bool BadgeDot = false);
public sealed record SelfUIStatisticItem(string Label, string Value, string? Detail = null);
public sealed record SelfUITimelineItem(
    string Title,
    string? Description = null,
    string? Meta = null,
    SelfUITone Tone = SelfUITone.Neutral,
    string? ActionLabel = null,
    Action? Action = null);
public sealed record SelfUIResourceItem(
    string Id,
    string Title,
    string? Description = null,
    string? Meta = null,
    ImageSource? Image = null,
    string? CoverKind = null,
    SelfUITone BadgeTone = SelfUITone.Neutral,
    string? TagText = null,
    SelfUITone TagTone = SelfUITone.Neutral,
    bool StatusDot = false,
    string? ActionLabel = null,
    bool HideAvatar = false);
public sealed record SelfUICapabilityStatus(string Label, string Status, SelfUITone Tone = SelfUITone.Neutral, string? Detail = null);
public sealed record SelfUIRadioOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUICheckboxOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUIAutocompleteOption(string Value, string Label, string? Description = null, bool Disabled = false);
public sealed record SelfUIColorOption(string Value, string Label, Windows.UI.Color Color, bool Disabled = false);
public sealed record SelfUIBreadcrumbItem(string Label, Action? OnSelect = null);
public sealed record SelfUITabItem(string Value, string Label, bool Disabled = false);
public sealed record SelfUICarouselItem(string Id, string Label, bool Disabled = false);
public sealed record SelfUICollapseItem(
    string Value,
    string Title,
    string? Meta = null,
    bool Disabled = false,
    FrameworkElement? Content = null,
    string? Body = null);
public sealed record SelfUITableColumn(string Key, string Label, double? Width = null);
public sealed record SelfUITableRow(
    IReadOnlyDictionary<string, string> Values,
    IReadOnlyDictionary<string, SelfUITone>? Badges = null);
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
