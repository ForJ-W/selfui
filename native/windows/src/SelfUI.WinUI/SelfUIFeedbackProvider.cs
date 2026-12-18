using Microsoft.UI.Dispatching;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Automation.Peers;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>UI-thread feedback scoped to one host, not system notifications or a global dialog queue.</summary>
public sealed class SelfUIFeedbackProvider : UserControl
{
    private readonly ContentControl host = new();
    private readonly StackPanel notices = new() { Spacing = SelfUITokens.SpaceXs };
    private readonly Dictionary<Guid, (FrameworkElement View, DispatcherQueueTimer? Timer)> entries = [];
    private sealed record Request(Guid Id, string Title, string Message, Func<Task> Accept, Func<Task>? Cancel);
    private readonly List<Request> queue = [];
    private ContentDialog? active;
    private Request? showing;
    private bool busy;
    public UIElement? Child { get => host.Content as UIElement; set => host.Content = value; }

    public SelfUIFeedbackProvider()
    {
        Content = new StackPanel { Spacing = SelfUITokens.SpaceSm, Children = { host,
            new ScrollViewer { MaxHeight = 240, VerticalScrollBarVisibility = ScrollBarVisibility.Auto, Content = notices } } };
        Loaded += (_, _) => PresentNext();
        Unloaded += (_, _) => {
            foreach (var id in entries.Keys.ToArray()) Dismiss(id);
            queue.Clear(); busy = false; active?.Hide();
        };
    }

    public Guid Message(string text, SelfUITone tone = SelfUITone.Info, int durationMs = 3200, bool closable = true) => Add(null, text, tone, durationMs, closable);
    public Guid Notify(string title, string text, int durationMs = 0, bool closable = true) => Add(title, text, SelfUITone.Info, durationMs, closable);
    private Guid Add(string? title, string text, SelfUITone tone, int duration, bool closable)
    {
        var id = Guid.NewGuid();
        var row = new Grid { ColumnSpacing = 8 };
        row.ColumnDefinitions.Add(new ColumnDefinition()); row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.Children.Add(new SelfUIInlineAlert { Title = title ?? "", Message = text, Tone = tone });
        AutomationProperties.SetName(row, $"{title} {text}".Trim()); AutomationProperties.SetLiveSetting(row, AutomationLiveSetting.Polite);
        if (closable) { var close = new Button { Content = "关闭" }; SelfUIControlStyles.StyleButton(close, SelfUITheme.Current, SelfUIButtonVariant.Secondary, SelfUIControlSize.Small); close.Click += (_, _) => Dismiss(id); Grid.SetColumn(close, 1); row.Children.Add(close); }
        DispatcherQueueTimer? timer = null;
        if (duration > 0) { timer = DispatcherQueue.CreateTimer(); timer.Interval = TimeSpan.FromMilliseconds(duration); timer.IsRepeating = false; timer.Tick += (_, _) => Dismiss(id); }
        entries.Add(id, (row, timer)); notices.Children.Add(row); timer?.Start(); return id;
    }

    public Guid Confirm(string title, string message, Func<Task> onConfirm, Func<Task>? onCancel = null)
    {
        var request = new Request(Guid.NewGuid(), title, message, onConfirm, onCancel);
        queue.Add(request); PresentNext(); return request.Id;
    }
    public void Dismiss(Guid id)
    {
        if (entries.Remove(id, out var entry)) { entry.Timer?.Stop(); notices.Children.Remove(entry.View); }
        queue.RemoveAll(x => x.Id == id);
        if (showing?.Id == id) { busy = false; active?.Hide(); }
    }

    private async void PresentNext()
    {
        if (!IsLoaded || XamlRoot is null || active != null || queue.FirstOrDefault() is not { } request) return;
        var error = new TextBlock { Text = "操作未完成，请重试。", Visibility = Visibility.Collapsed, Foreground = SelfUITheme.Current.Colors.DangerBrush };
        AutomationProperties.SetLiveSetting(error, AutomationLiveSetting.Polite);
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = request.Title, PrimaryButtonText = "确定", SecondaryButtonText = "取消",
            DefaultButton = ContentDialogButton.Primary,
            Content = new StackPanel { Spacing = SelfUITokens.SpaceSm, Children = { new TextBlock { Text = request.Message, TextWrapping = TextWrapping.Wrap, Foreground = SelfUITheme.Current.Colors.InkBrush }, error } } };
        SelfUIControlStyles.StyleContentDialog(dialog, SelfUITheme.Current);
        active = dialog; showing = request;
        bool Current() => ReferenceEquals(queue.FirstOrDefault(), request) && ReferenceEquals(active, dialog);
        async Task Choose(bool accept)
        {
            if (!Current() || busy) return;
            busy = true; dialog.IsPrimaryButtonEnabled = dialog.IsSecondaryButtonEnabled = false; error.Visibility = Visibility.Collapsed;
            try {
                await ((accept ? request.Accept : request.Cancel)?.Invoke() ?? Task.CompletedTask);
                if (Current()) Dismiss(request.Id);
            } catch (Exception) { if (Current()) error.Visibility = Visibility.Visible; }
            finally { if (Current()) { busy = false; dialog.IsPrimaryButtonEnabled = dialog.IsSecondaryButtonEnabled = true; } }
        }
        dialog.PrimaryButtonClick += (sender, a) => { a.Cancel = true; _ = Choose(true); };
        dialog.SecondaryButtonClick += (sender, a) => { a.Cancel = true; _ = Choose(false); };
        dialog.Closing += (sender, a) => { if (Current()) { a.Cancel = true; if (!busy) DispatcherQueue.TryEnqueue(() => { _ = Choose(false); }); } };
        try { await dialog.ShowAsync(); }
        catch (System.Runtime.InteropServices.COMException) { // Another host may already own this XamlRoot's modal slot.
            if (Current()) Message("无法打开确认对话框。", SelfUITone.Danger);
        } finally {
            queue.Remove(request); showing = null; active = null; busy = false;
            if (queue.Count > 0) DispatcherQueue.TryEnqueue(PresentNext);
        }
    }
}
