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
    Action? OnSelect = null,
    SelfUIIconKind? Icon = null);

public sealed record SelfUIShellAccount(
    string Name,
    string? Description = null,
    string? Role = null,
    string? AuthMethod = null,
    Action? OnSelect = null,
    Action? OnSignOut = null);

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
    public bool ShowBrandMark { get; set; } = true;
    public IList<SelfUINavigationItem> Navigation { get; } = new List<SelfUINavigationItem>();
    public SelfUIShellAccount? Account { get; set; }
    public FrameworkElement? Actions { get; set; }
    public FrameworkElement? Body { get; set; }
    public bool IsPaneOpen { get; set; }
    public NavigationViewPaneDisplayMode PaneDisplayMode { get; set; } = NavigationViewPaneDisplayMode.Auto;

    protected override void Build()
    {
        VerticalContentAlignment = VerticalAlignment.Stretch;
        HorizontalContentAlignment = HorizontalAlignment.Stretch;

        var shell = new Grid
        {
            Background = Theme.Colors.CanvasBrush,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            VerticalAlignment = VerticalAlignment.Stretch,
        };
        shell.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(228, GridUnitType.Pixel) });
        shell.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });

        var sidebarGrid = new Grid
        {
            Padding = new Thickness(SelfUITokens.SpaceMd),
            RowSpacing = SelfUITokens.SpaceSm,
        };
        sidebarGrid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        sidebarGrid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });
        sidebarGrid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });

        var brand = new StackPanel
        {
            Spacing = 4,
            Margin = new Thickness(4, 4, 4, 8),
        };
        var brandRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, VerticalAlignment = VerticalAlignment.Center };
        if (ShowBrandMark) brandRow.Children.Add(SelfUIIcons.CreateBrandMark(22));
        brandRow.Children.Add(MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong));
        brand.Children.Add(brandRow);
        if (!string.IsNullOrWhiteSpace(Subtitle))
            brand.Children.Add(MakeText(Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        sidebarGrid.Children.Add(brand);

        var navStack = new StackPanel { Spacing = 4 };
        foreach (var item in Navigation)
        {
            var rowContent = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm, VerticalAlignment = VerticalAlignment.Center };
            if (item.Icon is { } iconKind)
            {
                rowContent.Children.Add(SelfUIIcons.Create(iconKind, 15, item.Disabled ? Theme.Colors.MutedBrush : (item.Selected ? Theme.Colors.AccentInkBrush : Theme.Colors.MutedBrush)));
            }
            var labelText = MakeText(item.Label, SelfUITokens.FontUi, item.Selected ? SelfUITokens.WeightStrong : SelfUITokens.WeightRegular, item.Disabled ? Theme.Colors.MutedBrush : Theme.Colors.InkBrush);
            labelText.VerticalAlignment = VerticalAlignment.Center;
            rowContent.Children.Add(labelText);
            if (!string.IsNullOrWhiteSpace(item.Badge))
            {
                rowContent.Children.Add(new SelfUIBadge { Text = item.Badge });
            }
            var navButton = new Button
            {
                Content = rowContent,
                Tag = item.Id,
                IsEnabled = !item.Disabled,
                HorizontalAlignment = HorizontalAlignment.Stretch,
                HorizontalContentAlignment = HorizontalAlignment.Left,
                Padding = new Thickness(12, 8, 12, 8),
                MinHeight = 36,
                CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
                Background = item.Selected ? Theme.Colors.SurfaceBrush : new SolidColorBrush(Microsoft.UI.Colors.Transparent),
                Foreground = item.Disabled ? Theme.Colors.MutedBrush : Theme.Colors.InkBrush,
                BorderBrush = item.Selected ? Theme.Colors.LineBrush : new SolidColorBrush(Microsoft.UI.Colors.Transparent),
                BorderThickness = new Thickness(1),
            };
            SelfUITheme.SetResourceBrush(navButton.Resources, "ButtonBackgroundPointerOver", Theme.Colors.Surface);
            SelfUITheme.SetResourceBrush(navButton.Resources, "ButtonBackgroundPressed", Theme.Colors.SurfaceSoft);
            navButton.Click += (_, _) => item.OnSelect?.Invoke();
            navStack.Children.Add(navButton);
        }
        Grid.SetRow(navStack, 1);
        sidebarGrid.Children.Add(navStack);

        if (Account is not null)
        {
            var footer = new Border
            {
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 1, 0, 0),
                Padding = new Thickness(0, SelfUITokens.SpaceSm, 0, 0),
                Child = new SelfUIAppShellAccountPanel { Account = Account, ShowSettingsButton = true },
            };
            Grid.SetRow(footer, 2);
            sidebarGrid.Children.Add(footer);
        }

        var sidebarBorder = new Border
        {
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(0, 0, 1, 0),
            Child = sidebarGrid,
        };
        shell.Children.Add(sidebarBorder);

        var mainGrid = new Grid
        {
            Background = Theme.Colors.CanvasBrush,
        };
        if (Actions is not null)
        {
            mainGrid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            var header = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            header.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
            var heading = new StackPanel { Spacing = 2, Children = { MakeText(Title, SelfUITokens.FontLarge, SelfUITokens.WeightStrong) } };
            if (!string.IsNullOrWhiteSpace(Subtitle)) heading.Children.Add(MakeText(Subtitle, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            header.Children.Add(heading);
            if (Actions.Parent is Panel oldActionPanel) oldActionPanel.Children.Remove(Actions);
            Grid.SetColumn(Actions, 1);
            header.Children.Add(Actions);

            var headerBar = new Border
            {
                Background = Theme.Colors.SurfaceBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 0, 0, 1),
                Padding = new Thickness(SelfUITokens.SpaceXl, SelfUITokens.SpaceMd, SelfUITokens.SpaceXl, SelfUITokens.SpaceMd),
                Child = header,
            };
            mainGrid.Children.Add(headerBar);
        }
        mainGrid.RowDefinitions.Add(new RowDefinition { Height = new GridLength(1, GridUnitType.Star) });

        var scroller = new ScrollViewer
        {
            Content = new Border { Padding = new Thickness(SelfUITokens.SpaceXl), Child = Body ?? new Grid() },
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
        };
        Grid.SetRow(scroller, Actions is not null ? 1 : 0);
        mainGrid.Children.Add(scroller);
        Grid.SetColumn(mainGrid, 1);
        shell.Children.Add(mainGrid);

        Content = shell;
    }
}

/// <summary>Native account footer for NavigationView.</summary>
public sealed class SelfUIAppShellAccountPanel : SelfUIBaseControl
{
    public SelfUIAppShellAccountPanel() => Refresh();
    public SelfUIShellAccount? Account { get; set; }
    public bool ShowSettingsButton { get; set; } = false;
    public event EventHandler? SettingsRequested;
    protected override void Build()
    {
        if (Account is null) return;
        var row = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget, VerticalAlignment = VerticalAlignment.Center };
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var avatar = new SelfUIAvatar { PersonName = Account.Name, Size = SelfUIControlSize.Small, VerticalAlignment = VerticalAlignment.Center };
        row.Children.Add(avatar);
        var copy = new StackPanel { Spacing = 1, VerticalAlignment = VerticalAlignment.Center, Children = { MakeText(Account.Name, SelfUITokens.FontUi, SelfUITokens.WeightLabel) } };
        var meta = string.Join(" · ", new[] { Account.Description, Account.Role, Account.AuthMethod }.Where(value => !string.IsNullOrWhiteSpace(value)));
        if (meta.Length > 0) copy.Children.Add(MakeText(meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        row.Children.Add(copy);
        if (Account.OnSignOut is not null || ShowSettingsButton)
        {
            var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 2, VerticalAlignment = VerticalAlignment.Center };
            if (ShowSettingsButton)
            {
                var settings = new SelfUIButton
                {
                    Text = "设置",
                    LeadingIcon = SelfUIIconKind.Settings,
                    IconOnly = true,
                    Variant = SelfUIButtonVariant.Ghost,
                    Size = SelfUIControlSize.Small,
                };
                settings.Clicked += (_, _) => SettingsRequested?.Invoke(this, EventArgs.Empty);
                actions.Children.Add(settings);
            }
            if (Account.OnSignOut is not null)
            {
                var logout = new SelfUIButton
                {
                    Text = "退出",
                    LeadingIcon = SelfUIIconKind.LogOut,
                    IconOnly = true,
                    Variant = SelfUIButtonVariant.Ghost,
                    Size = SelfUIControlSize.Small,
                };
                logout.Clicked += (_, _) => Account.OnSignOut();
                actions.Children.Add(logout);
            }
            Grid.SetColumn(actions, 2);
            row.Children.Add(actions);
        }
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
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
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

/// <summary>Native secret entry or one-time display dialog.</summary>
public sealed class SelfUISecretDialog : SelfUIBaseControl
{
    public SelfUISecretDialog() => Refresh();
    public string Title { get; set; } = "新访问密钥";
    public string Label { get; set; } = "密钥";
    public string? Description { get; set; }
    public string? Value { get; set; }
    public string SubmitText { get; set; } = "确认";
    public string CancelText { get; set; } = "取消";
    public string? SubmittedValue { get; private set; }
    public event EventHandler? Submitted;

    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUISecretDialog must be loaded before ShowAsync.");
        SubmittedValue = null;
        if (!string.IsNullOrWhiteSpace(Value))
        {
            var body = new StackPanel { Spacing = SelfUITokens.SpaceMd };
            if (!string.IsNullOrWhiteSpace(Description)) body.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
            body.Children.Add(new SelfUICopyValue { Value = Value, Secret = true });
            var revealDialog = new ContentDialog
            {
                XamlRoot = XamlRoot,
                RequestedTheme = ActualTheme,
                Title = Title,
                Content = body,
                PrimaryButtonText = SubmitText == "确认" ? "我已保存" : SubmitText,
                DefaultButton = ContentDialogButton.Primary,
            };
            SelfUIControlStyles.StyleContentDialog(revealDialog, Theme);
            var ack = await revealDialog.ShowAsync();
            if (ack != ContentDialogResult.Primary) return false;
            SubmittedValue = Value;
            Submitted?.Invoke(this, EventArgs.Empty);
            return true;
        }
        var password = new PasswordBox { Header = Label, PlaceholderText = Label };
        SelfUIControlStyles.StylePasswordBox(password, Theme);
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (!string.IsNullOrWhiteSpace(Description)) content.Children.Add(MakeText(Description, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        content.Children.Add(password);
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = Title, Content = content, PrimaryButtonText = SubmitText, CloseButtonText = CancelText, DefaultButton = ContentDialogButton.Primary };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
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
                var retry = new SelfUIButton { Text = "重试", Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Small };
                retry.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
                Root.Children.Add(new SelfUIInlineAlert { Title = "无法加载", Message = Error, Tone = SelfUITone.Danger, Action = retry });
                break;
            default:
                Root.Children.Add(new SelfUILoadingRows { Rows = 3 });
                break;
        }
    }
}

/// <summary>Native failed-subtree fallback.</summary>
public sealed class SelfUIErrorBoundary : SelfUIBaseControl
{
    public SelfUIBaseControl? FallbackHost { get; set; }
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
        var retry = new SelfUIButton { Text = "重新加载", Variant = SelfUIButtonVariant.Secondary, Size = SelfUIControlSize.Small };
        retry.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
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
        var stack = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (List is FrameworkElement listEl) { listEl.VerticalAlignment = VerticalAlignment.Top; stack.Children.Add(listEl); }
        if (Preview is not null) { Preview.VerticalAlignment = VerticalAlignment.Top; stack.Children.Add(Preview); }
        var sideGrid = new Grid { ColumnSpacing = SelfUITokens.SpaceLg };
        sideGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        sideGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        var host = new Border { Child = stack };
        void Arrange(bool wide)
        {
            if (wide && host.Child is not Grid)
            {
                stack.Children.Clear();
                sideGrid.Children.Clear();
                if (List is FrameworkElement l) { Grid.SetColumn(l, 0); sideGrid.Children.Add(l); }
                if (Preview is not null) { Grid.SetColumn(Preview, 1); sideGrid.Children.Add(Preview); }
                host.Child = sideGrid;
            }
            else if (!wide && host.Child is not StackPanel)
            {
                sideGrid.Children.Clear();
                stack.Children.Clear();
                if (List is FrameworkElement l) stack.Children.Add(l);
                if (Preview is not null) stack.Children.Add(Preview);
                host.Child = stack;
            }
        }
        host.SizeChanged += (_, args) => Arrange(args.NewSize.Width >= 960);
        Root.Children.Add(host);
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
        var stack = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (List is FrameworkElement listEl) { listEl.VerticalAlignment = VerticalAlignment.Top; stack.Children.Add(listEl); }
        if (Detail is not null) { Detail.VerticalAlignment = VerticalAlignment.Top; stack.Children.Add(Detail); }
        var sideGrid = new Grid { ColumnSpacing = SelfUITokens.SpaceLg };
        sideGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(280, GridUnitType.Pixel) });
        sideGrid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        var host = new Border { Child = stack };
        void Arrange(bool wide)
        {
            if (wide && host.Child is not Grid)
            {
                stack.Children.Clear();
                sideGrid.Children.Clear();
                if (List is FrameworkElement l) { Grid.SetColumn(l, 0); sideGrid.Children.Add(l); }
                if (Detail is not null) { Grid.SetColumn(Detail, 1); sideGrid.Children.Add(Detail); }
                host.Child = sideGrid;
            }
            else if (!wide && host.Child is not StackPanel)
            {
                sideGrid.Children.Clear();
                stack.Children.Clear();
                if (List is FrameworkElement l) stack.Children.Add(l);
                if (Detail is not null) stack.Children.Add(Detail);
                host.Child = stack;
            }
        }
        host.SizeChanged += (_, args) => Arrange(args.NewSize.Width >= 960);
        Root.Children.Add(host);
    }
}

/// <summary>Native resource icon.</summary>
public sealed class SelfUIResourceIcon : SelfUIBaseControl
{
    public SelfUIResourceIcon() => Refresh();
    public string Title { get; set; } = string.Empty;
    public ImageSource? Image { get; set; }
    protected override void Build()
    {
        if (Image is not null)
        {
            Root.Children.Add(new SelfUIAvatar { PersonName = Title, Image = Image, Size = SelfUIControlSize.Small });
            return;
        }
        var warn = Theme.Colors.Warning;
        var badge = new Border
        {
            Width = 28,
            Height = 28,
            HorizontalAlignment = HorizontalAlignment.Left,
            CornerRadius = new CornerRadius(8),
            Background = Theme.Colors.WarningSoftBrush,
            BorderBrush = new SolidColorBrush(Windows.UI.Color.FromArgb(64, warn.R, warn.G, warn.B)),
            BorderThickness = new Thickness(1),
            Child = new Border
            {
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
                Child = SelfUIIcons.Create(SelfUIIconKind.FileText, 15, Theme.Colors.WarningBrush),
            },
        };
        AutomationProperties.SetName(badge, Title);
        Root.Children.Add(badge);
    }
}

/// <summary>Native resource preview shell.</summary>
public sealed class SelfUIResourcePreview : SelfUIBaseControl
{
    public SelfUIResourcePreview() => Refresh();
    public string Title { get; set; } = string.Empty;
    public FrameworkElement? Body { get; set; }
    protected override void Build()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (!string.IsNullOrWhiteSpace(Title))
        {
            panel.Children.Add(MakeText(Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush));
        }
        if (Body is not null) panel.Children.Add(Body);
        var box = MakePanel(panel, Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceLg), SelfUITokens.RadiusPanel, HorizontalAlignment.Stretch);
        box.MinHeight = 160;
        Root.Children.Add(box);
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
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm, MinHeight = SelfUITokens.SizeTouchTarget, Padding = new Thickness(8, 12, 8, 12) };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var copy = new StackPanel { Spacing = 2, VerticalAlignment = VerticalAlignment.Center, Children = { MakeText(Record.Title, SelfUITokens.FontUi, SelfUITokens.WeightLabel) } };
        if (!string.IsNullOrWhiteSpace(Record.Description)) copy.Children.Add(MakeText(Record.Description, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        grid.Children.Add(copy);
        var trailing = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceXs, VerticalAlignment = VerticalAlignment.Center };
        if (!string.IsNullOrWhiteSpace(Record.Badge)) trailing.Children.Add(new SelfUIBadge { Text = Record.Badge });
        if (!string.IsNullOrWhiteSpace(Record.Meta)) trailing.Children.Add(MakeText(Record.Meta, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(trailing, 1);
        grid.Children.Add(trailing);
        var button = new Button
        {
            Content = grid,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Padding = new Thickness(0),
            Background = IsSelected ? Theme.Colors.AccentSoftBrush : new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderBrush = new SolidColorBrush(Microsoft.UI.Colors.Transparent),
            BorderThickness = new Thickness(0),
            CornerRadius = new CornerRadius(0),
            MinHeight = SelfUITokens.SizeTouchTarget,
        };
        button.Resources["ButtonBackground"] = IsSelected ? Theme.Colors.AccentSoftBrush : new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        button.Resources["ButtonBorderBrush"] = new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        button.Resources["ButtonBackgroundPointerOver"] = Theme.Colors.SurfaceSoftBrush;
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
        Root.Spacing = 0;
        for (var i = 0; i < Records.Count; i++)
        {
            if (i > 0) Root.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            var record = Records[i];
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
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (Header is not null)
        {
            panel.Children.Add(Header);
        }
        panel.Children.Add(Body ?? new Grid());
        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusCard),
            Padding = new Thickness(SelfUITokens.SpaceLg),
            Child = panel,
        });
    }
}

/// <summary>Native form grid.</summary>
public sealed class SelfUIFormGrid : SelfUIBaseControl
{
    public SelfUIFormGrid() => Refresh();
    public FrameworkElement? Body { get; set; }
    public IList<FrameworkElement> Items { get; } = new List<FrameworkElement>();
    public int Columns { get; set; } = 2;
    protected override void Build()
    {
        HorizontalAlignment = HorizontalAlignment.Stretch;
        if (Items.Count > 0)
        {
            var cols = Math.Max(1, Columns);
            var grid = new Grid { ColumnSpacing = 14, RowSpacing = 14 };
            if (cols == 2)
            {
                grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(0.6, GridUnitType.Star), MinWidth = 120 });
            }
            else
            {
                for (var c = 0; c < cols; c++) grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            }
            var rowCount = (int)Math.Ceiling(Items.Count / (double)cols);
            for (var r = 0; r < rowCount; r++) grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
            for (var i = 0; i < Items.Count; i++)
            {
                var el = Items[i];
                if (el.Parent is Panel p) p.Children.Remove(el);
                Grid.SetRow(el, i / cols);
                Grid.SetColumn(el, i % cols);
                grid.Children.Add(el);
            }
            Root.Children.Add(grid);
            return;
        }
        Root.Children.Add(Body ?? new Grid());
    }
}

/// <summary>Native inline data note.</summary>
public sealed class SelfUIInlineNote : SelfUIBaseControl
{
    public SelfUIInlineNote() => Refresh();
    public string Message { get; set; } = string.Empty;
    public SelfUITone Tone { get; set; } = SelfUITone.Info;
    protected override void Build() => Root.Children.Add(MakePanel(MakeText(Message, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush), Theme.Colors.SurfaceSoftBrush, new Thickness(SelfUITokens.SpaceMd, SelfUITokens.SpaceSm, SelfUITokens.SpaceMd, SelfUITokens.SpaceSm), SelfUITokens.RadiusControl));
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
        Root.Children.Add(values);
    }
}
