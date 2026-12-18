using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

public sealed record SelfUINavigationItem(
    string Id,
    string Label,
    bool Selected = false,
    string? Badge = null,
    bool Disabled = false,
    Action? OnSelect = null);

public sealed record SelfUIShellAccount(
    string Name,
    string? Description = null,
    string? Role = null,
    string? AuthMethod = null,
    Action? OnSelect = null);

public sealed record SelfUIRecord(
    string Id,
    string Title,
    string? Description = null,
    string? Meta = null,
    string? Badge = null);

public sealed record SelfUIAccountIdentity(
    string Name,
    string Role,
    string? Username = null,
    string? Email = null,
    string? AuthMethod = null);

/// <summary>Native navigation shell built on NavigationView.</summary>
public sealed class SelfUIAppShell : SelfUIBaseControl
{
    public SelfUIAppShell() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public IList<SelfUINavigationItem> Navigation { get; } = new List<SelfUINavigationItem>();
    public SelfUIShellAccount? Account { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Body { get; set; }
    public bool IsPaneOpen { get; set; }
    public NavigationViewPaneDisplayMode PaneDisplayMode { get; set; } = NavigationViewPaneDisplayMode.Auto;

    protected override void Build()
    {
        var view = new NavigationView
        {
            PaneDisplayMode = PaneDisplayMode,
            IsPaneOpen = IsPaneOpen,
            IsBackButtonVisible = NavigationViewBackButtonVisible.Collapsed,
            IsSettingsVisible = false,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch,
        };
        if (!string.IsNullOrWhiteSpace(Subtitle))
        {
            view.PaneHeader = new StackPanel { Children = { MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong), MakeText(Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush) } };
        }
        foreach (var item in Navigation)
        {
            var row = new NavigationViewItem
            {
                Content = item.Label,
                IsSelected = item.Selected,
                IsEnabled = !item.Disabled,
                Tag = item.Id,
            };
            if (!string.IsNullOrWhiteSpace(item.Badge)) row.InfoBadge = new InfoBadge { Value = 1 };
            view.MenuItems.Add(row);
        }
        view.ItemInvoked += (_, args) =>
        {
            if (args.InvokedItemContainer is NavigationViewItem item)
            {
                var match = Navigation.FirstOrDefault(entry => entry.Id.Equals(item.Tag?.ToString(), StringComparison.Ordinal));
                match?.OnSelect?.Invoke();
            }
        };
        if (Account is not null) view.PaneFooter = new SelfUIAppShellAccountPanel { Account = Account };
        var content = new Grid { RowSpacing = SelfUITokens.SpaceMd, Padding = new Thickness(SelfUITokens.SpaceXl) };
        content.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        content.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var heading = new StackPanel { Spacing = 2, Children = { MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading) } };
        if (!string.IsNullOrWhiteSpace(Subtitle)) heading.Children.Add(MakeText(Subtitle, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        header.Children.Add(heading);
        if (Actions is not null) { Grid.SetColumn(Actions, 1); header.Children.Add(Actions); }
        content.Children.Add(header);
        if (Body is not null) { Grid.SetRow(Body, 1); content.Children.Add(Body); }
        view.Content = new ScrollViewer { Content = content, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
        Root.Children.Add(view);
    }
}

/// <summary>Native account footer for NavigationView.</summary>
public sealed class SelfUIAppShellAccountPanel : SelfUIBaseControl
{
    public SelfUIAppShellAccountPanel() => Refresh();
    public SelfUIShellAccount? Account { get; set; }
    protected override void Build()
    {
        if (Account is null) return;
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.Children.Add(new SelfUIAvatar { PersonName = Account.Name, Size = SelfUIControlSize.Small });
        var copy = new StackPanel { Spacing = 1, Children = { MakeText(Account.Name, SelfUITokens.FontUi, SelfUITokens.WeightLabel) } };
        var meta = string.Join(" · ", new[] { Account.Description, Account.Role, Account.AuthMethod }.Where(value => !string.IsNullOrWhiteSpace(value)));
        if (meta.Length > 0) copy.Children.Add(MakeText(meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        row.Children.Add(copy);
        if (Account.OnSelect is not null)
        {
            var button = new Button { Content = row, HorizontalContentAlignment = HorizontalAlignment.Stretch, Background = null, BorderThickness = new Thickness(0), MinHeight = SelfUITokens.SizeTouchTarget };
            button.Click += (_, _) => Account.OnSelect();
            Root.Children.Add(button);
        }
        else Root.Children.Add(row);
    }
}

/// <summary>Native declarative form dialog.</summary>
public sealed class SelfUIFormDialog : SelfUIBaseControl
{
    public SelfUIFormDialog() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public IList<SelfUIFormField> Fields { get; } = new List<SelfUIFormField>();
    public string SubmitText { get; set; } = "保存";
    public string CancelText { get; set; } = "取消";
    private ContentDialog? activeDialog;
    private bool busy;
    public bool Busy
    {
        get => busy;
        set { busy = value; if (activeDialog is not null) ApplyBusy(activeDialog); }
    }
    private void ApplyBusy(ContentDialog dialog)
    {
        dialog.IsPrimaryButtonEnabled = !Busy;
        dialog.PrimaryButtonText = Busy ? "处理中…" : SubmitText;
        if (dialog.Content is ScrollViewer form) form.IsEnabled = !Busy;
    }
    public string? Error { get; set; }
    public IReadOnlyDictionary<string, string>? SubmittedValues { get; private set; }
    public event EventHandler? Submitted;

    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIFormDialog must be loaded before ShowAsync.");
        if (activeDialog is not null) throw new InvalidOperationException("This form is already open.");
        SubmittedValues = null;
        var editors = Fields.Select(field => (Field: field, Editor: new SelfUIFormEditor(field))).ToArray();
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (!string.IsNullOrWhiteSpace(Description)) panel.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        foreach (var entry in editors) panel.Children.Add(entry.Editor.View);
        if (!string.IsNullOrWhiteSpace(Error)) panel.Children.Add(new SelfUIInlineAlert { Title = "无法提交", Message = Error, Tone = SelfUITone.Danger });
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = Title,
            Content = new ScrollViewer { Content = panel, MaxHeight = 620, VerticalScrollBarVisibility = ScrollBarVisibility.Auto },
            PrimaryButtonText = Busy ? "处理中…" : SubmitText,
            CloseButtonText = CancelText,
            IsPrimaryButtonEnabled = !Busy,
            DefaultButton = ContentDialogButton.Primary,
        };
        IReadOnlyDictionary<string, string>? accepted = null;
        dialog.PrimaryButtonClick += (_, args) =>
        {
            var snapshot = new Dictionary<string, string>();
            var invalid = false;
            SelfUIFormEditor? first = null;
            foreach (var (field, editor) in editors)
            {
                var value = editor.Value;
                snapshot[field.Name] = value;
                if (!editor.Validate(value)) { invalid = true; if (!field.Disabled) first ??= editor; }
            }
            args.Cancel = Busy || invalid;
            if (args.Cancel) first?.Focus(); else accepted = snapshot;
        };
        dialog.Closing += (_, args) => { if (Busy) args.Cancel = true; };
        activeDialog = dialog;
        try
        {
            ApplyBusy(dialog);
            if (await dialog.ShowAsync() != ContentDialogResult.Primary || accepted is null) return false;
            SubmittedValues = accepted;
        }
        finally { activeDialog = null; }
        Submitted?.Invoke(this, EventArgs.Empty);
        return true;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native secret entry dialog.</summary>
public sealed class SelfUISecretDialog : SelfUIBaseControl
{
    public SelfUISecretDialog() => Refresh();
    public string Title { get; set; } = "输入密钥";
    public string Label { get; set; } = "密钥";
    public string? Description { get; set; }
    public string SubmitText { get; set; } = "确认";
    public string CancelText { get; set; } = "取消";
    public string? SubmittedValue { get; private set; }
    public event EventHandler? Submitted;

    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUISecretDialog must be loaded before ShowAsync.");
        SubmittedValue = null;
        var password = new PasswordBox { Header = Label, PlaceholderText = Label, MinHeight = SelfUITokens.SizeControlDefault };
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (!string.IsNullOrWhiteSpace(Description)) content.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        content.Children.Add(password);
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = Title, Content = content, PrimaryButtonText = SubmitText, CloseButtonText = CancelText, DefaultButton = ContentDialogButton.Primary };
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.Primary || string.IsNullOrWhiteSpace(password.Password)) return false;
        SubmittedValue = password.Password;
        Submitted?.Invoke(this, EventArgs.Empty);
        return true;
    }

    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native loading/error/content state boundary.</summary>
public sealed class SelfUILoadState : SelfUIBaseControl
{
    public SelfUILoadState() => Refresh();
    public SelfUILoadingState State { get; set; } = SelfUILoadingState.Loading;
    public string? Error { get; set; }
    public FrameworkElement? Body { get; set; }
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        switch (State)
        {
            case SelfUILoadingState.Success:
                Root.Children.Add(Body ?? new Grid());
                break;
            case SelfUILoadingState.Error:
                var retry = new Button { Content = "重试", MinHeight = 36 };
                retry.Click += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
                Root.Children.Add(new SelfUIResultState { Title = "无法加载", Description = Error, Tone = SelfUITone.Danger, Action = retry });
                break;
            default:
                Root.Children.Add(new SelfUIPageLoading());
                break;
        }
    }
}

/// <summary>Native failed-subtree fallback.</summary>
public sealed class SelfUIErrorBoundary : SelfUIBaseControl
{
    public SelfUIErrorBoundary() => Refresh();
    public bool Failed { get; set; }
    public FrameworkElement? Body { get; set; }
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        if (!Failed)
        {
            Root.Children.Add(Body ?? new Grid());
            return;
        }
        var retry = new Button { Content = "重新加载", MinHeight = 36 };
        retry.Click += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(new SelfUIResultState { Title = "页面暂时无法显示", Description = "重新加载后可以继续。", Tone = SelfUITone.Danger, Action = retry });
    }
}

/// <summary>Native two-pane resource workspace.</summary>
public sealed class SelfUIResourceWorkspace : SelfUIBaseControl
{
    public SelfUIResourceWorkspace() => Refresh();
    public FrameworkElement? List { get; set; }
    public FrameworkElement? Preview { get; set; }
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceLg };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(360, GridUnitType.Pixel) });
        grid.Children.Add(List ?? new Grid());
        if (Preview is not null) { Grid.SetColumn(Preview, 1); grid.Children.Add(Preview); }
        Root.Children.Add(grid);
    }
}

/// <summary>Native resource browser layout.</summary>
public sealed class SelfUIResourceBrowserLayout : SelfUIBaseControl
{
    public SelfUIResourceBrowserLayout() => Refresh();
    public FrameworkElement? List { get; set; }
    public FrameworkElement? Detail { get; set; }
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceLg };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(280, GridUnitType.Pixel) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.Children.Add(List ?? new Grid());
        if (Detail is not null) { Grid.SetColumn(Detail, 1); grid.Children.Add(Detail); }
        Root.Children.Add(grid);
    }
}

/// <summary>Native resource icon.</summary>
public sealed class SelfUIResourceIcon : SelfUIBaseControl
{
    public SelfUIResourceIcon() => Refresh();
    public string Title { get; set; } = string.Empty;
    public ImageSource? Image { get; set; }
    protected override void Build() => Root.Children.Add(new SelfUIAvatar { PersonName = Title, Image = Image, Size = SelfUIControlSize.Small });
}

/// <summary>Native resource preview shell.</summary>
public sealed class SelfUIResourcePreview : SelfUIBaseControl
{
    public SelfUIResourcePreview() => Refresh();
    public string Title { get; set; } = string.Empty;
    public FrameworkElement? Body { get; set; }
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd, Children = { MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong) } };
        if (Body is not null) panel.Children.Add(Body);
        Root.Children.Add(MakePanel(panel));
    }
}

/// <summary>Native generic record row.</summary>
public sealed class SelfUIRecordRow : SelfUIBaseControl
{
    public SelfUIRecordRow() => Refresh();
    public SelfUIRecord Record { get; set; } = new(string.Empty, string.Empty);
    public bool IsSelected { get; set; }
    public event EventHandler? Invoked;
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget, Padding = new Thickness(SelfUITokens.SpaceMd) };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var copy = new StackPanel { Spacing = 2, Children = { MakeText(Record.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel) } };
        if (!string.IsNullOrWhiteSpace(Record.Description)) copy.Children.Add(MakeText(Record.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        grid.Children.Add(copy);
        var trailing = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs };
        if (!string.IsNullOrWhiteSpace(Record.Badge)) trailing.Children.Add(new SelfUIBadge { Text = Record.Badge });
        if (!string.IsNullOrWhiteSpace(Record.Meta)) trailing.Children.Add(MakeText(Record.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(trailing, 1);
        grid.Children.Add(trailing);
        var button = new Button { Content = grid, HorizontalContentAlignment = HorizontalAlignment.Stretch, Background = IsSelected ? Theme.Colors.AccentSoftBrush : Theme.Colors.SurfaceBrush, BorderThickness = new Thickness(0), MinHeight = SelfUITokens.SizeTouchTarget };
        button.Click += (_, _) => Invoked?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(button);
    }
}

/// <summary>Native record list.</summary>
public sealed class SelfUIRecordList : SelfUIBaseControl
{
    public SelfUIRecordList() => Refresh();
    public IList<SelfUIRecord> Records { get; } = new List<SelfUIRecord>();
    public string? SelectedId { get; set; }
    public string EmptyText { get; set; } = "暂无记录";
    public event EventHandler<SelfUIRecord>? RecordSelected;
    protected override void Build()
    {
        if (Records.Count == 0) { Root.Children.Add(new SelfUIEmptyState { Title = EmptyText }); return; }
        foreach (var record in Records)
        {
            var row = new SelfUIRecordRow { Record = record, IsSelected = record.Id == SelectedId };
            row.Invoked += (_, _) => RecordSelected?.Invoke(this, record);
            Root.Children.Add(row);
        }
    }
}

/// <summary>Native data workspace shell.</summary>
public sealed class SelfUIDataWorkspace : SelfUIBaseControl
{
    public SelfUIDataWorkspace() => Refresh();
    public FrameworkElement? Header { get; set; }
    public FrameworkElement? Body { get; set; }
    protected override void Build()
    {
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceLg };
        if (Header is not null) panel.Children.Add(Header);
        panel.Children.Add(Body ?? new Grid());
        Root.Children.Add(panel);
    }
}

/// <summary>Native form grid.</summary>
public sealed class SelfUIFormGrid : SelfUIBaseControl
{
    public SelfUIFormGrid() => Refresh();
    public FrameworkElement? Body { get; set; }
    protected override void Build() => Root.Children.Add(Body ?? new Grid());
}

/// <summary>Native inline data note.</summary>
public sealed class SelfUIInlineNote : SelfUIBaseControl
{
    public SelfUIInlineNote() => Refresh();
    public string Message { get; set; } = string.Empty;
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    protected override void Build() => Root.Children.Add(new SelfUIInlineAlert { Message = Message, Tone = Tone });
}

/// <summary>Native metadata summary.</summary>
public sealed class SelfUIMetadataSummary : SelfUIBaseControl
{
    public SelfUIMetadataSummary() => Refresh();
    public IList<SelfUIKeyValueItem> Items { get; } = new List<SelfUIKeyValueItem>();
    protected override void Build()
    {
        var values = new SelfUIKeyValue();
        foreach (var item in Items) values.Items.Add(item);
        Root.Children.Add(MakePanel(values));
    }
}
