using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

public sealed class SelfUIChatTurn : ContentControl
{
    public string Label { get => AutomationProperties.GetName(this); set => AutomationProperties.SetName(this, value); }
}

public sealed class SelfUIChatPageNotice : UserControl
{
    private readonly TextBlock text = new() { TextWrapping = TextWrapping.Wrap };
    public SelfUIChatPageNotice() { Content = text; IsError = false; }
    private bool isError;
    public bool IsError { get => isError; set { isError = value; text.Foreground = value ? SelfUITheme.Current.Colors.DangerBrush : SelfUITheme.Current.Colors.MutedBrush;
        AutomationProperties.SetLiveSetting(text, value ? AutomationLiveSetting.Assertive : AutomationLiveSetting.Polite); } }
    public string Message { get => text.Text; set { if (text.Text == value) return; text.Text = value;
        if (text.IsLoaded && AutomationPeer.ListenerExists(AutomationEvents.LiveRegionChanged))
            FrameworkElementAutomationPeer.CreatePeerForElement(text)?.RaiseAutomationEvent(AutomationEvents.LiveRegionChanged); } }
}

public sealed class SelfUIChatRetryButton : Button
{
    private string label = "重试";
    private bool iconOnly;
    public SelfUIChatRetryButton() { MinHeight = MinWidth = SelfUITokens.SizeTouchTarget; Present(); }
    public string Label { get => label; set { label = value; Present(); } }
    public bool IconOnly { get => iconOnly; set { iconOnly = value; Present(); } }
    private void Present() { Content = IconOnly ? new SymbolIcon(Symbol.Refresh) : Label; AutomationProperties.SetName(this, Label); }
}

public sealed class SelfUIChatSidebarToggle : Button
{
    private bool open;
    public SelfUIChatSidebarToggle() { Content = new SymbolIcon(Symbol.GlobalNavigationButton); MinWidth = MinHeight = SelfUITokens.SizeTouchTarget; IsOpen = false; }
    public bool IsOpen { get => open; set { open = value; AutomationProperties.SetName(this, value ? "关闭会话导航" : "打开会话导航");
        AutomationProperties.SetItemStatus(this, value ? "已展开" : "已收起"); } }
}

public sealed class SelfUIChatActivityIcon : UserControl
{
    private readonly FontIcon icon = new() { FontSize = SelfUITokens.SizeIcon };
    public SelfUIChatActivityIcon() { Content = icon; Kind = SelfUIChatToolKind.Tool; Active = false;
        AutomationProperties.SetAccessibilityView(this, AccessibilityView.Raw); AutomationProperties.SetAccessibilityView(icon, AccessibilityView.Raw); }
    private SelfUIChatToolKind kind;
    public SelfUIChatToolKind Kind { get => kind; set { kind = value; icon.Glyph = value switch {
        SelfUIChatToolKind.Command => "\uE756", SelfUIChatToolKind.File => "\uE8A5", SelfUIChatToolKind.Search => "\uE721",
        SelfUIChatToolKind.Edit => "\uE70F", SelfUIChatToolKind.Image => "\uEB9F", SelfUIChatToolKind.Network => "\uE774",
        SelfUIChatToolKind.Approval => "\uE72E", _ => "\uE90F" }; } }
    private bool active;
    public bool Active { get => active; set { active = value; icon.Foreground = value ? SelfUITheme.Current.Colors.AccentBrush : SelfUITheme.Current.Colors.MutedBrush; } }
}

public sealed class SelfUIChatVoiceStartIcon : UserControl
{
    public SelfUIChatVoiceStartIcon() {
        var bars = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2 };
        foreach (var height in new[] { 6, 16, 10, 4 }) {
            var bar = new Border { Width = 2, Height = height, VerticalAlignment = VerticalAlignment.Center, CornerRadius = new CornerRadius(1) };
            bar.SetBinding(Border.BackgroundProperty, new Microsoft.UI.Xaml.Data.Binding { Source = this, Path = new PropertyPath(nameof(Foreground)) });
            bars.Children.Add(bar);
        }
        Content = bars;
        AutomationProperties.SetAccessibilityView(this, AccessibilityView.Raw);
    }
}
