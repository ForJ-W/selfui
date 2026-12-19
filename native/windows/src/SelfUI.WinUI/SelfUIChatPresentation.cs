using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

public sealed class SelfUIChatTurn : ContentControl
{
    public SelfUIChatTurn()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        HorizontalContentAlignment = HorizontalAlignment.Stretch;
    }
    public string Label { get => AutomationProperties.GetName(this); set => AutomationProperties.SetName(this, value); }
}

public sealed class SelfUIChatPageNotice : UserControl
{
    private readonly TextBlock text = new() { TextWrapping = TextWrapping.Wrap };
    public SelfUIChatPageNotice() { Content = text; IsError = false; }
    private bool isError;
    public bool IsError { get => isError; set { isError = value; text.Foreground = value ? SelfUITheme.CurrentAgent.Colors.DangerBrush : SelfUITheme.CurrentAgent.Colors.MutedBrush;
        AutomationProperties.SetLiveSetting(text, value ? AutomationLiveSetting.Assertive : AutomationLiveSetting.Polite); } }
    public string Message { get => text.Text; set { if (text.Text == value) return; text.Text = value;
        if (text.IsLoaded && AutomationPeer.ListenerExists(AutomationEvents.LiveRegionChanged))
            FrameworkElementAutomationPeer.CreatePeerForElement(text)?.RaiseAutomationEvent(AutomationEvents.LiveRegionChanged); } }
}

public sealed class SelfUIChatRetryButton : Button
{
    private string label = "重试";
    private bool iconOnly;
    public SelfUIChatRetryButton()
    {
        MinWidth = SelfUITokens.SizeTouchTarget;
        Loaded += (_, _) => Present();
        Present();
    }
    public string Label { get => label; set { label = value; Present(); } }
    public bool IconOnly { get => iconOnly; set { iconOnly = value; Present(); } }
    private void Present()
    {
        var theme = SelfUITheme.CurrentAgent;
        SelfUIControlStyles.StyleButton(this, theme, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small, iconOnly: IconOnly);
        if (IconOnly)
        {
            Content = SelfUIIcons.Create(SelfUIIconKind.RotateCw, 14, theme.Colors.InkBrush);
        }
        else
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, VerticalAlignment = VerticalAlignment.Center };
            row.Children.Add(SelfUIIcons.Create(SelfUIIconKind.RotateCw, 13, theme.Colors.InkBrush));
            row.Children.Add(new TextBlock { Text = Label, VerticalAlignment = VerticalAlignment.Center });
            Content = row;
        }
        AutomationProperties.SetName(this, Label);
    }
}

public sealed class SelfUIChatSidebarToggle : Button
{
    private bool open;
    public SelfUIChatSidebarToggle()
    {
        MinWidth = SelfUITokens.SizeTouchTarget;
        Loaded += (_, _) => Present();
        Present();
        IsOpen = false;
    }
    private void Present()
    {
        var theme = SelfUITheme.CurrentAgent;
        SelfUIControlStyles.StyleButton(this, theme, SelfUIButtonVariant.Ghost, SelfUIControlSize.Small, iconOnly: true);
        Content = SelfUIIcons.Create(SelfUIIconKind.PanelLeft, 16, theme.Colors.InkBrush);
    }
    public bool IsOpen { get => open; set { open = value; AutomationProperties.SetName(this, value ? "关闭会话导航" : "打开会话导航");
        AutomationProperties.SetItemStatus(this, value ? "已展开" : "已收起"); } }
}

public sealed class SelfUIChatActivityIcon : UserControl
{
    private SelfUIChatToolKind kind = SelfUIChatToolKind.Tool;
    private bool active;

    public SelfUIChatActivityIcon()
    {
        Loaded += (_, _) => Render();
        Render();
        AutomationProperties.SetAccessibilityView(this, AccessibilityView.Raw);
    }

    public SelfUIChatToolKind Kind
    {
        get => kind;
        set { kind = value; Render(); }
    }

    public bool Active
    {
        get => active;
        set { active = value; Render(); }
    }

    private void Render()
    {
        var colors = SelfUITheme.CurrentAgent.Colors;
        var brush = active ? colors.AccentBrush : colors.MutedBrush;
        var iconKind = kind switch
        {
            SelfUIChatToolKind.Command => SelfUIIconKind.SquareTerminal,
            SelfUIChatToolKind.File => SelfUIIconKind.FileText,
            SelfUIChatToolKind.Search => SelfUIIconKind.Search,
            SelfUIChatToolKind.Edit => SelfUIIconKind.Pencil,
            SelfUIChatToolKind.Image => SelfUIIconKind.Image,
            SelfUIChatToolKind.Network => SelfUIIconKind.Globe,
            SelfUIChatToolKind.Approval => SelfUIIconKind.ShieldCheck,
            _ => SelfUIIconKind.Wrench,
        };
        Content = SelfUIIcons.Create(iconKind, SelfUITokens.SizeIcon, brush);
    }
}

public sealed class SelfUIChatVoiceStartIcon : UserControl
{
    private readonly List<Border> barsList = [];
    public SelfUIChatVoiceStartIcon()
    {
        var bars = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
        foreach (var height in new[] { 6, 16, 10, 4 })
        {
            var bar = new Border { Width = 2, Height = height, VerticalAlignment = VerticalAlignment.Center, CornerRadius = new CornerRadius(1), Background = SelfUITheme.CurrentAgent.Colors.InkBrush };
            barsList.Add(bar);
            bars.Children.Add(bar);
        }
        Content = bars;
        Loaded += (_, _) => { foreach (var b in barsList) b.Background = SelfUITheme.CurrentAgent.Colors.InkBrush; };
        AutomationProperties.SetAccessibilityView(this, AccessibilityView.Raw);
    }
}
