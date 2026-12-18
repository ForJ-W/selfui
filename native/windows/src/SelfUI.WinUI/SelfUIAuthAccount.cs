using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI;

/// <summary>Native authentication page layout.</summary>
public sealed class SelfUIAuthLayout : SelfUIBaseControl
{
    public SelfUIAuthLayout() => Refresh();
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public FrameworkElement? Body { get; set; }
    public FrameworkElement? Footer { get; set; }
    protected override void Build()
    {
        VerticalContentAlignment = VerticalAlignment.Stretch;
        var content = new StackPanel { Spacing = SelfUITokens.SpaceLg, HorizontalAlignment = HorizontalAlignment.Stretch };
        content.Children.Add(MakeText(Title, SelfUITokens.FontHeading, SelfUITokens.WeightHeading));
        if (!string.IsNullOrWhiteSpace(Subtitle)) content.Children.Add(MakeText(Subtitle, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (Body is not null) content.Children.Add(Body);
        if (Footer is not null) content.Children.Add(Footer);
        var card = new SelfUISurface
        {
            Width = 420,
            MaxWidth = 420,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
            Child = content,
        };
        var page = new Grid
        {
            Padding = new Thickness(SelfUITokens.SpaceXl),
            Background = Theme.Colors.CanvasBrush,
            VerticalAlignment = VerticalAlignment.Stretch,
        };
        page.Children.Add(card);
        Content = page;
    }
}

/// <summary>Native authentication separator.</summary>
public sealed class SelfUIAuthDivider : SelfUIBaseControl
{
    public SelfUIAuthDivider() => Refresh();
    public string Label { get; set; } = "或";
    protected override void Build()
    {
        var grid = new Grid { ColumnSpacing = SelfUITokens.SpaceSm };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush, VerticalAlignment = VerticalAlignment.Center });
        var label = MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
        Grid.SetColumn(label, 1);
        grid.Children.Add(label);
        var line = new Border { Height = 1, Background = Theme.Colors.LineBrush, VerticalAlignment = VerticalAlignment.Center };
        Grid.SetColumn(line, 2);
        grid.Children.Add(line);
        Root.Children.Add(grid);
    }
}

/// <summary>Native password field.</summary>
public sealed class SelfUIPasswordInput : SelfUIBaseControl
{
    private readonly PasswordBox input = new() { MinHeight = SelfUITokens.SizeControlDefault };
    public SelfUIPasswordInput()
    {
        input.PasswordChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Password; set => input.Password = value; }
    public string Label { get; set; } = "密码";
    public string? Error { get; set; }
    protected override void Build()
    {
        Root.Children.Add(MakeText(Label, SelfUITokens.FontSmall, SelfUITokens.WeightLabel));
        if (!Root.Children.Contains(input)) Root.Children.Add(input);
        if (!string.IsNullOrWhiteSpace(Error)) Root.Children.Add(MakeText(Error, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush));
    }
}

/// <summary>Native authentication progress.</summary>
public sealed class SelfUIAuthProgress : SelfUIBaseControl
{
    public SelfUIAuthProgress() => Refresh();
    public int Step { get; set; } = 1;
    public int Total { get; set; } = 1;
    public string? Label { get; set; }
    protected override void Build()
    {
        Root.Children.Add(MakeText(Label ?? $"步骤 {Step} / {Total}", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Root.Children.Add(new ProgressBar { Minimum = 0, Maximum = 100, Value = Math.Clamp(100d * Step / Math.Max(1, Total), 0, 100), Height = 6, Foreground = Theme.Colors.AccentBrush });
    }
}

/// <summary>Native authentication error notice.</summary>
public sealed class SelfUIAuthError : SelfUIBaseControl
{
    public SelfUIAuthError() => Refresh();
    public string Title { get; set; } = "无法登录";
    public string? Message { get; set; }
    public event EventHandler? RetryRequested;
    protected override void Build()
    {
        var retry = new Button { Content = "重试", MinHeight = 36 };
        retry.Click += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
        Root.Children.Add(new SelfUIInlineAlert { Title = Title, Message = Message, Tone = SelfUITone.Danger, Action = retry });
    }
}

/// <summary>Native authentication loading screen.</summary>
public sealed class SelfUIAuthLoadingScreen : SelfUIBaseControl
{
    public SelfUIAuthLoadingScreen() => Refresh();
    public string Label { get; set; } = "正在加载…";
    protected override void Build()
    {
        var loading = new SelfUIPageLoading { Label = Label, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
        var page = new Grid { Background = Theme.Colors.CanvasBrush };
        page.Children.Add(loading);
        Root.Children.Add(page);
    }
}

/// <summary>Native authentication settings surface.</summary>
public sealed class SelfUIAuthenticationSettings : SelfUIBaseControl
{
    public SelfUIAuthenticationSettings() => Refresh();
    public string Title { get; set; } = "认证设置";
    public bool IsEnabledValue { get; set; } = true;
    public FrameworkElement? Body { get; set; }
    protected override void Build() => Root.Children.Add(new SelfUICard { Title = Title, Description = IsEnabledValue ? "管理当前账户的登录方式与安全验证。" : "认证设置当前不可用。", Body = Body });
}

/// <summary>Native account settings surface.</summary>
public sealed class SelfUIAccountSettings : SelfUIBaseControl
{
    public SelfUIAccountSettings() => Refresh();
    public SelfUIAccountIdentity Identity { get; set; } = new(string.Empty, string.Empty);
    public FrameworkElement? Body { get; set; }
    public event EventHandler? PasswordRequested;
    public event EventHandler? OAuthRequested;
    protected override void Build()
    {
        Root.Children.Add(new SelfUIPageHeader { Title = "账户设置", Subtitle = $"{Identity.Role}{(string.IsNullOrWhiteSpace(Identity.AuthMethod) ? string.Empty : $" · {Identity.AuthMethod}")}" });
        var identity = new Grid { ColumnSpacing = SelfUITokens.SpaceMd };
        identity.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        identity.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        identity.Children.Add(new SelfUIAvatar { PersonName = Identity.Name, Size = SelfUIControlSize.Large });
        var copy = new StackPanel { Spacing = 2, Children = { MakeText(Identity.Name, SelfUITokens.FontLarge, SelfUITokens.WeightStrong) } };
        var meta = string.Join(" · ", new[] { Identity.Username, Identity.Email }.Where(value => !string.IsNullOrWhiteSpace(value)));
        copy.Children.Add(MakeText(meta, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        Grid.SetColumn(copy, 1);
        identity.Children.Add(copy);
        Root.Children.Add(new SelfUICard { Body = identity });
        if (Body is not null) Root.Children.Add(Body);
        var actions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = SelfUITokens.SpaceSm };
        var password = new Button { Content = "更改密码", MinHeight = 36 };
        password.Click += (_, _) => PasswordRequested?.Invoke(this, EventArgs.Empty);
        var oauth = new Button { Content = "关联账户", MinHeight = 36 };
        oauth.Click += (_, _) => OAuthRequested?.Invoke(this, EventArgs.Empty);
        actions.Children.Add(password);
        actions.Children.Add(oauth);
        Root.Children.Add(actions);
    }
}

/// <summary>Native account password dialog.</summary>
public sealed class SelfUIAccountPasswordDialog : SelfUIBaseControl
{
    public SelfUIAccountPasswordDialog() => Refresh();
    public string? Error { get; set; }
    public bool Busy { get; set; }
    public event EventHandler<(string OldPassword, string NewPassword)>? Submitted;
    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIAccountPasswordDialog must be loaded before ShowAsync.");
        var current = new PasswordBox { Header = "当前密码", MinHeight = SelfUITokens.SizeControlDefault };
        var next = new PasswordBox { Header = "新密码", MinHeight = SelfUITokens.SizeControlDefault };
        var panel = new StackPanel { Spacing = SelfUITokens.SpaceMd, Children = { current, next } };
        if (!string.IsNullOrWhiteSpace(Error)) panel.Children.Add(new SelfUIAuthError { Message = Error });
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = "更改密码", Content = panel, PrimaryButtonText = "保存", CloseButtonText = "取消", IsPrimaryButtonEnabled = !Busy, DefaultButton = ContentDialogButton.Primary };
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.Primary || current.Password.Length == 0 || next.Password.Length == 0) return false;
        Submitted?.Invoke(this, (current.Password, next.Password));
        return true;
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native OAuth account-link dialog.</summary>
public sealed class SelfUIAccountOAuthDialog : SelfUIBaseControl
{
    public SelfUIAccountOAuthDialog() => Refresh();
    public string Provider { get; set; } = string.Empty;
    public event EventHandler? ContinueRequested;
    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIAccountOAuthDialog must be loaded before ShowAsync.");
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = $"关联 {Provider}", Content = MakeText("系统浏览器或平台授权界面将接管登录流程。"), PrimaryButtonText = "继续", CloseButtonText = "取消", DefaultButton = ContentDialogButton.Primary };
        var result = await dialog.ShowAsync();
        if (result == ContentDialogResult.Primary) ContinueRequested?.Invoke(this, EventArgs.Empty);
        return result == ContentDialogResult.Primary;
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}
