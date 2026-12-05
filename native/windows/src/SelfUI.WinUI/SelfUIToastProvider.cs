using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// One inline status message per host. Never posts an OS notification.
public sealed class SelfUIToastProvider : UserControl
{
    private readonly ContentPresenter body = new();
    private readonly TextBlock message = new() { TextWrapping = TextWrapping.Wrap, Foreground = SelfUITheme.Current.Colors.SurfaceBrush };
    private readonly Border toast;
    private DispatcherTimer? timer;
    public SelfUIToastProvider()
    {
        toast = new Border { Child = message, Padding = new Thickness(SelfUITokens.SpaceSm), Margin = new Thickness(SelfUITokens.SpaceMd),
            Background = SelfUITheme.Current.Colors.InkBrush, CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Bottom, Visibility = Visibility.Collapsed, IsHitTestVisible = false };
        AutomationProperties.SetLiveSetting(message, AutomationLiveSetting.Polite);
        Content = new Grid { Children = { body, toast } };
        Loaded += (_, _) => { if (toast.Visibility == Visibility.Visible) StartTimer(); };
        Unloaded += (_, _) => Dismiss();
    }
    public UIElement? Child { get => body.Content as UIElement; set => body.Content = value; }
    public SelfUIToastPosition Position { get => toast.VerticalAlignment == VerticalAlignment.Top ? SelfUIToastPosition.Top : SelfUIToastPosition.Bottom;
        set => toast.VerticalAlignment = value == SelfUIToastPosition.Top ? VerticalAlignment.Top : VerticalAlignment.Bottom; }

    public void Show(string text)
    {
        if (string.IsNullOrEmpty(text)) { Dismiss(); return; }
        message.Text = text;
        toast.Visibility = Visibility.Visible;
        if (!IsLoaded) return;
        StartTimer();
        if (AutomationPeer.ListenerExists(AutomationEvents.LiveRegionChanged))
            FrameworkElementAutomationPeer.CreatePeerForElement(message)?.RaiseAutomationEvent(AutomationEvents.LiveRegionChanged);
    }
    private void StartTimer()
    {
        timer?.Stop();
        var active = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(3800) };
        active.Tick += (_, _) => { active.Stop(); if (ReferenceEquals(active, timer)) Dismiss(); };
        timer = active;
        active.Start();
    }
    public void Dismiss() { timer?.Stop(); timer = null; message.Text = string.Empty; toast.Visibility = Visibility.Collapsed; }
}
