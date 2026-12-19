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
    public string? BrandName { get; set; }
    public bool ShowBrandMark { get; set; } = true;
    public FrameworkElement? Body { get; set; }
    public FrameworkElement? Footer { get; set; }
    protected override void Build()
    {
        VerticalContentAlignment = VerticalAlignment.Stretch;
        var content = new StackPanel { Spacing = SelfUITokens.SpaceMd, HorizontalAlignment = HorizontalAlignment.Stretch };
        if (ShowBrandMark)
        {
            if (!string.IsNullOrWhiteSpace(BrandName))
            {
                var brandRow = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 12,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    VerticalAlignment = VerticalAlignment.Center,
                    Margin = new Thickness(0, 0, 0, 12),
                };
                brandRow.Children.Add(SelfUIIcons.CreateBrandMark(40));
                var brandText = MakeText(BrandName, 24, SelfUITokens.WeightHeading);
                brandText.VerticalAlignment = VerticalAlignment.Center;
                brandRow.Children.Add(brandText);
                content.Children.Add(brandRow);
            }
            else
            {
                var mark = SelfUIIcons.CreateBrandMark(40);
                mark.HorizontalAlignment = HorizontalAlignment.Left;
                mark.Margin = new Thickness(0, 0, 0, 12);
                content.Children.Add(mark);
            }
        }
        var heading = MakeText(Title, 25, SelfUITokens.WeightHeading);
        heading.HorizontalAlignment = HorizontalAlignment.Left;
        heading.TextAlignment = TextAlignment.Left;
        heading.Margin = new Thickness(0, 0, 0, string.IsNullOrWhiteSpace(Subtitle) ? 6 : 0);
        content.Children.Add(heading);
        if (!string.IsNullOrWhiteSpace(Subtitle))
        {
            var sub = MakeText(Subtitle, SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush);
            sub.HorizontalAlignment = HorizontalAlignment.Left;
            sub.TextAlignment = TextAlignment.Left;
            content.Children.Add(sub);
        }
        if (Body is not null)
        {
            if (Body.Parent is Panel oldBodyPanel) oldBodyPanel.Children.Remove(Body);
            content.Children.Add(Body);
        }
        if (Footer is not null)
        {
            if (Footer.Parent is Panel oldFooterPanel) oldFooterPanel.Children.Remove(Footer);
            Footer.HorizontalAlignment = HorizontalAlignment.Center;
            content.Children.Add(Footer);
        }
        var card = MakePanel(
            content,
            Theme.Colors.SurfaceBrush,
            new Thickness(36),
            20,
            HorizontalAlignment.Center);
        card.MaxWidth = 432;
        card.MinWidth = 280;
        card.Width = 432;
        card.VerticalAlignment = VerticalAlignment.Center;
        ApplyShadow(card);
        var page = new Grid
        {
            Padding = new Thickness(SelfUITokens.SpaceXl),
            Background = Theme.Colors.CanvasBrush,
            VerticalAlignment = VerticalAlignment.Stretch,
        };
        var accent = Theme.Colors.Accent;
        var gridBrush = new SolidColorBrush(Windows.UI.Color.FromArgb(13, accent.R, accent.G, accent.B));
        var shapeStroke = new SolidColorBrush(Windows.UI.Color.FromArgb(46, accent.R, accent.G, accent.B));
        var shapeFill = new SolidColorBrush(Windows.UI.Color.FromArgb(8, accent.R, accent.G, accent.B));
        var gridCanvas = new Canvas { IsHitTestVisible = false };
        gridCanvas.SizeChanged += (_, args) =>
        {
            gridCanvas.Children.Clear();
            var w = args.NewSize.Width;
            var h = args.NewSize.Height;
            if (w <= 0 || h <= 0) return;
            gridCanvas.Clip = new RectangleGeometry { Rect = new Windows.Foundation.Rect(0, 0, w, h) };
            const double step = 48;
            for (double x = step; x < w; x += step)
            {
                gridCanvas.Children.Add(new Microsoft.UI.Xaml.Shapes.Line
                {
                    X1 = x, Y1 = 0, X2 = x, Y2 = h,
                    Stroke = gridBrush, StrokeThickness = 1,
                });
            }
            for (double y = step; y < h; y += step)
            {
                gridCanvas.Children.Add(new Microsoft.UI.Xaml.Shapes.Line
                {
                    X1 = 0, Y1 = y, X2 = w, Y2 = y,
                    Stroke = gridBrush, StrokeThickness = 1,
                });
            }
            void AddShape(double left, double top, double sw, double sh, double angle)
            {
                var rect = new Border
                {
                    Width = sw,
                    Height = sh,
                    CornerRadius = new CornerRadius(24),
                    BorderBrush = shapeStroke,
                    BorderThickness = new Thickness(1),
                    Background = shapeFill,
                    RenderTransformOrigin = new Windows.Foundation.Point(0.5, 0.5),
                    RenderTransform = new RotateTransform { Angle = angle },
                };
                Canvas.SetLeft(rect, left);
                Canvas.SetTop(rect, top);
                gridCanvas.Children.Add(rect);
            }
            var w1 = Math.Min(w * 0.44, 560);
            var h1 = Math.Min(w * 0.32, 320);
            AddShape((w / 2.0) - 150 - w1, h * 0.12, w1, h1, -12);
            AddShape((w / 2.0) + 170, h - h * 0.10 - h1, w1, h1, 14);
            var w3 = Math.Min(w * 0.24, 300);
            AddShape((w / 2.0) + 230, h - h * 0.16 - h1, w3, h1, 28);
        };
        page.Children.Add(gridCanvas);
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

/// <summary>Native password field with Eye/EyeOff visibility toggle.</summary>
public sealed class SelfUIPasswordInput : SelfUIBaseControl
{
    private readonly PasswordBox input = new();
    private Grid? inputRow;
    private bool isRevealed;

    public SelfUIPasswordInput()
    {
        input.PasswordChanged += (_, _) => ValueChanged?.Invoke(this, EventArgs.Empty);
        Build();
    }
    public event EventHandler? ValueChanged;
    public string Value { get => input.Password; set => input.Password = value; }
    public string Label { get; set; } = "密码";
    public string PlaceholderText { get; set; } = string.Empty;
    public string? Error { get; set; }
    public bool IsRevealed
    {
        get => isRevealed;
        set
        {
            if (isRevealed == value) return;
            isRevealed = value;
            Refresh();
        }
    }

    protected override void Build()
    {
        Root.Spacing = 7;
        if (!string.IsNullOrWhiteSpace(Label)) Root.Children.Add(MakeText(Label, SelfUITokens.FontLabel, SelfUITokens.WeightLabel));
        var invalid = !string.IsNullOrWhiteSpace(Error);
        input.PlaceholderText = PlaceholderText;
        input.PasswordRevealMode = isRevealed ? PasswordRevealMode.Visible : PasswordRevealMode.Hidden;
        SelfUIControlStyles.StylePasswordBox(input, Theme, SelfUIControlSize.Default, invalid);
        input.BorderThickness = new Thickness(0);
        input.Background = new SolidColorBrush(Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBackground", Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBackgroundPointerOver", Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBackgroundFocused", Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBorderBrush", Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBorderBrushPointerOver", Microsoft.UI.Colors.Transparent);
        SelfUITheme.SetResourceBrush(input.Resources, "TextControlBorderBrushFocused", Microsoft.UI.Colors.Transparent);
        AutomationProperties.SetName(input, Label);

        inputRow?.Children.Clear();
        var row = new Grid { ColumnSpacing = 4 };
        inputRow = row;
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        row.Children.Add(input);

        var toggle = new SelfUIButton
        {
            Text = isRevealed ? "隐藏密码" : "显示密码",
            LeadingIcon = isRevealed ? SelfUIIconKind.EyeOff : SelfUIIconKind.Eye,
            IconOnly = true,
            Variant = SelfUIButtonVariant.Ghost,
            Size = SelfUIControlSize.Small,
            Margin = new Thickness(0, 0, 4, 0),
        };
        toggle.Clicked += (_, _) => IsRevealed = !IsRevealed;
        Grid.SetColumn(toggle, 1);
        row.Children.Add(toggle);

        Root.Children.Add(new Border
        {
            Background = Theme.Colors.SurfaceBrush,
            BorderBrush = invalid ? Theme.Colors.DangerBrush : Theme.Colors.LineStrongBrush,
            BorderThickness = new Thickness(SelfUITokens.BorderWidth),
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Child = row,
        });
        if (invalid) Root.Children.Add(MakeText(Error, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush));
    }
}

/// <summary>Native authentication progress with Web step indicator dots.</summary>
public sealed class SelfUIAuthProgress : SelfUIBaseControl
{
    public SelfUIAuthProgress() => Refresh();
    public int Step { get; set; } = 1;
    public int Total { get; set; } = 3;
    public string? Label { get; set; }
    public Action? LocalAction { get; set; }
    protected override void Build()
    {
        var count = Math.Max(1, Total);
        var activeCount = Math.Clamp(Step, 0, count);
        var dots = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
        for (var i = 0; i < count; i++)
        {
            var active = i < activeCount;
            dots.Children.Add(new Border
            {
                Width = active ? 8 : 6,
                Height = active ? 8 : 6,
                CornerRadius = new CornerRadius(4),
                Background = active ? Theme.Colors.AccentBrush : Theme.Colors.LineStrongBrush,
            });
        }
        var col = new StackPanel
        {
            Spacing = SelfUITokens.SpaceSm,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = VerticalAlignment.Center,
            Children = { dots },
        };
        var labelText = Label ?? $"步骤 {activeCount} / {count}";
        if (!string.IsNullOrWhiteSpace(labelText))
        {
            var label = MakeText(labelText, SelfUITokens.FontSmall, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush);
            label.HorizontalAlignment = HorizontalAlignment.Center;
            label.TextAlignment = TextAlignment.Center;
            col.Children.Add(label);
        }
        if (LocalAction is not null)
        {
            var localBtn = new SelfUIButton { Text = "密码登录", Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small, HorizontalAlignment = HorizontalAlignment.Center };
            localBtn.Clicked += (_, _) => LocalAction.Invoke();
            col.Children.Add(localBtn);
        }
        Root.Children.Add(col);
    }
}

/// <summary>Native authentication error notice.</summary>
public sealed class SelfUIAuthError : SelfUIBaseControl
{
    public SelfUIAuthError() => Refresh();
    public string Title { get; set; } = "暂时无法加载";
    public string? Message { get; set; }
    public event EventHandler? RetryRequested;
    public event EventHandler? PasswordLoginRequested;
    protected override void Build()
    {
        var box = new StackPanel { Spacing = SelfUITokens.SpaceSm };
        box.Children.Add(new SelfUIInlineAlert { Title = Title, Message = Message, Tone = SelfUITone.Danger });
        if (PasswordLoginRequested is not null)
        {
            var pwContent = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center };
            pwContent.Children.Add(MakeText("密码登录", SelfUITokens.FontUi, SelfUITokens.WeightLabel, Theme.Colors.OnAccentBrush));
            pwContent.Children.Add(SelfUIIcons.Create(SelfUIIconKind.ArrowRight, 14, Theme.Colors.OnAccentBrush));
            var pw = new Button { Content = pwContent, HorizontalAlignment = HorizontalAlignment.Stretch };
            SelfUIControlStyles.StyleButton(pw, Theme, SelfUIButtonVariant.Primary, SelfUIControlSize.Default);
            pw.Click += (_, _) => PasswordLoginRequested?.Invoke(this, EventArgs.Empty);
            box.Children.Add(pw);
        }
        if (RetryRequested is not null)
        {
            var retry = new SelfUIButton
            {
                Text = "重试",
                LeadingIcon = SelfUIIconKind.RefreshCw,
                Variant = PasswordLoginRequested is not null ? SelfUIButtonVariant.Ghost : SelfUIButtonVariant.Secondary,
                HorizontalAlignment = HorizontalAlignment.Center,
            };
            retry.Clicked += (_, _) => RetryRequested?.Invoke(this, EventArgs.Empty);
            box.Children.Add(retry);
        }
        Root.Children.Add(box);
    }
}

/// <summary>Native authentication loading screen.</summary>
public sealed class SelfUIAuthLoadingScreen : SelfUIBaseControl
{
    public SelfUIAuthLoadingScreen() => Refresh();
    public string Label { get; set; } = "正在加载…";
    public bool CompactDots { get; set; } = true;
    protected override void Build()
    {
        var center = new StackPanel
        {
            Spacing = SelfUITokens.SpaceMd,
            HorizontalAlignment = HorizontalAlignment.Center,
            VerticalAlignment = CompactDots ? VerticalAlignment.Top : VerticalAlignment.Center,
        };
        if (CompactDots)
        {
            var dots = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 6, HorizontalAlignment = HorizontalAlignment.Center };
            for (var i = 0; i < 3; i++)
            {
                dots.Children.Add(new Border
                {
                    Width = 8,
                    Height = 8,
                    CornerRadius = new CornerRadius(4),
                    Background = i == 0 ? Theme.Colors.AccentBrush : Theme.Colors.LineStrongBrush,
                });
            }
            center.Children.Add(dots);
        }
        else
        {
            center.Children.Add(SelfUIIcons.CreateBrandMark(40));
            center.Children.Add(new SelfUIPageLoading { Label = Label, HorizontalAlignment = HorizontalAlignment.Center });
        }
        var page = new Grid { Background = Theme.Colors.CanvasBrush, MinHeight = 160, Padding = CompactDots ? new Thickness(SelfUITokens.SpaceXl, 24, SelfUITokens.SpaceXl, SelfUITokens.SpaceXl) : new Thickness(SelfUITokens.SpaceXl) };
        page.Children.Add(center);
        Root.Children.Add(page);
    }
}

/// <summary>Native authentication settings surface.</summary>
public sealed class SelfUIAuthenticationSettings : SelfUIBaseControl
{
    public SelfUIAuthenticationSettings() => Refresh();
    public string Title { get; set; } = "认证设置";
    public string? Description { get; set; }
    public bool IsEnabledValue { get; set; } = true;
    public event EventHandler<bool>? EnabledChanged;
    public FrameworkElement? Body { get; set; }
    protected override void Build()
    {
        var inner = new StackPanel { Spacing = SelfUITokens.SpaceMd };
        if (EnabledChanged is not null)
        {
            var toggle = new SelfUISwitch
            {
                Label = "启用统一认证策略",
                Description = "允许成员通过已配置的密码或单点登录方式访问工作区。",
                IsOn = IsEnabledValue,
            };
            toggle.Toggled += (_, _) => EnabledChanged?.Invoke(this, toggle.IsOn);
            inner.Children.Add(toggle);
        }
        if (Body is not null) inner.Children.Add(Body);
        var card = new SelfUICard
        {
            Title = Title,
            IconKind = SelfUIIconKind.ShieldCheck,
            Description = Description ?? (IsEnabledValue ? "管理当前账户的登录方式、OIDC 身份源与安全验证。" : "认证设置当前不可用。"),
            Actions = new SelfUIBadge { Text = IsEnabledValue ? "已启用" : "已停用", Tone = IsEnabledValue ? SelfUITone.Success : SelfUITone.Neutral },
            Body = inner,
        };
        Root.Children.Add(new StackPanel { MaxWidth = 900, HorizontalAlignment = HorizontalAlignment.Stretch, Children = { card } });
    }
}

/// <summary>Native account settings surface.</summary>
public sealed class SelfUIAccountSettings : SelfUIBaseControl
{
    public SelfUIAccountSettings() => Refresh();
    public SelfUIAccountIdentity Identity { get; set; } = new(string.Empty, string.Empty);
    public FrameworkElement? Body { get; set; }
    public bool InlineCardActions { get; set; }
    public string? LinkedProvider { get; set; } = "Enterprise OIDC";
    public event EventHandler? PasswordRequested;
    public event EventHandler? OAuthRequested;
    public event EventHandler? SignOutRequested;
    protected override void Build()
    {
        var page = new StackPanel { Spacing = SelfUITokens.SpaceLg, MaxWidth = 920, HorizontalAlignment = HorizontalAlignment.Stretch };
        page.Children.Add(new SelfUIPageHeader { Title = "账户" });
        var identity = new Grid { ColumnSpacing = 16, Padding = new Thickness(28) };
        identity.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        identity.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        identity.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Auto });
        var initial = string.IsNullOrWhiteSpace(Identity.Name) ? "?" : Identity.Name.Trim()[..1].ToUpperInvariant();
        var avatar = new Border
        {
            Width = 60,
            Height = 60,
            CornerRadius = new CornerRadius(16),
            Background = Theme.Colors.SurfaceSoftBrush,
            BorderBrush = Theme.Colors.LineBrush,
            BorderThickness = new Thickness(1),
            VerticalAlignment = VerticalAlignment.Center,
            Child = new TextBlock
            {
                Text = initial,
                FontSize = 24,
                FontWeight = Microsoft.UI.Text.FontWeights.SemiBold,
                Foreground = Theme.Colors.InkBrush,
                HorizontalAlignment = HorizontalAlignment.Center,
                VerticalAlignment = VerticalAlignment.Center,
            },
        };
        identity.Children.Add(avatar);
        var copy = new StackPanel { Spacing = 4, VerticalAlignment = VerticalAlignment.Center, Children = { MakeText(Identity.Name, 21, SelfUITokens.WeightHeading) } };
        if (!string.IsNullOrWhiteSpace(Identity.Username))
        {
            var handle = Identity.Username.StartsWith("@", StringComparison.Ordinal) ? Identity.Username : $"@{Identity.Username}";
            copy.Children.Add(MakeText(handle, 13, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }
        var metaRow = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 24, Margin = new Thickness(0, 4, 0, 0) };
        if (!string.IsNullOrWhiteSpace(Identity.Email)) metaRow.Children.Add(MakeText(Identity.Email, 13, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (!string.IsNullOrWhiteSpace(Identity.AuthMethod)) metaRow.Children.Add(MakeText(Identity.AuthMethod, 13, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        if (metaRow.Children.Count > 0) copy.Children.Add(metaRow);
        Grid.SetColumn(copy, 1);
        identity.Children.Add(copy);
        if (!string.IsNullOrWhiteSpace(Identity.Role))
        {
            var roleRow = new StackPanel
            {
                Orientation = Orientation.Horizontal,
                Spacing = 6,
                VerticalAlignment = VerticalAlignment.Top,
                Children =
                {
                    SelfUIIcons.Create(SelfUIIconKind.Shield, 14, Theme.Colors.MutedBrush),
                    MakeText(Identity.Role, 12, SelfUITokens.WeightLabel, Theme.Colors.MutedBrush),
                },
            };
            var roleBadge = new Border
            {
                Background = Theme.Colors.SurfaceSoftBrush,
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(1),
                CornerRadius = new CornerRadius(6),
                Padding = new Thickness(8, 3, 8, 3),
                VerticalAlignment = VerticalAlignment.Top,
                Child = roleRow,
            };
            Grid.SetColumn(roleBadge, 2);
            identity.Children.Add(roleBadge);
        }
        page.Children.Add(MakePanel(identity, Theme.Colors.SurfaceBrush, new Thickness(0), 16, HorizontalAlignment.Stretch));
        if (Body is not null)
        {
            if (Body.Parent is Panel oldParent) oldParent.Children.Remove(Body);
            page.Children.Add(Body);
        }
        if (!InlineCardActions && (PasswordRequested is not null || OAuthRequested is not null))
        {
            var secStack = new StackPanel { Spacing = 0 };
            secStack.Children.Add(new Border
            {
                Padding = new Thickness(24, 20, 24, 20),
                BorderBrush = Theme.Colors.LineBrush,
                BorderThickness = new Thickness(0, 0, 0, 1),
                Child = MakeText("登录与安全", 15, SelfUITokens.WeightStrong),
            });
            Border MakeIconTile(SelfUIIconKind kind) => new()
            {
                Width = 44,
                Height = 44,
                CornerRadius = new CornerRadius(12),
                Background = Theme.Colors.SurfaceSoftBrush,
                VerticalAlignment = VerticalAlignment.Center,
                Child = SelfUIIcons.Create(kind, 20, Theme.Colors.MutedBrush),
            };
            if (PasswordRequested is not null)
            {
                var pwBtn = new SelfUIButton { Text = "修改密码", MinWidth = 104, MinHeight = 44, HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Center };
                pwBtn.Clicked += (_, _) => PasswordRequested?.Invoke(this, EventArgs.Empty);
                var pwLeading = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 18,
                    VerticalAlignment = VerticalAlignment.Center,
                    Children =
                    {
                        MakeIconTile(SelfUIIconKind.KeyRound),
                        new StackPanel
                        {
                            Spacing = 4,
                            VerticalAlignment = VerticalAlignment.Center,
                            Children =
                            {
                                MakeText("本地密码", 14, SelfUITokens.WeightLabel),
                                MakeText("已设置", 13, SelfUITokens.WeightUi, Theme.Colors.MutedBrush),
                            },
                        },
                    },
                };
                secStack.Children.Add(new Border { Padding = new Thickness(24), Child = Row(pwLeading, pwBtn) });
            }
            if (PasswordRequested is not null && OAuthRequested is not null)
            {
                secStack.Children.Add(new Border { Height = 1, Background = Theme.Colors.LineBrush });
            }
            if (OAuthRequested is not null)
            {
                var isBound = !string.IsNullOrWhiteSpace(LinkedProvider);
                var oauthBtn = new SelfUIButton { Text = isBound ? "解除绑定" : "绑定账户", Variant = isBound ? SelfUIButtonVariant.Danger : SelfUIButtonVariant.Secondary, MinWidth = 104, MinHeight = 44, HorizontalAlignment = HorizontalAlignment.Right, VerticalAlignment = VerticalAlignment.Center };
                oauthBtn.Clicked += (_, _) => OAuthRequested?.Invoke(this, EventArgs.Empty);
                var oauthTitleRow = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 10,
                    VerticalAlignment = VerticalAlignment.Center,
                    Children =
                    {
                        MakeText("统一登录", 14, SelfUITokens.WeightLabel),
                        new SelfUIBadge { Text = isBound ? "已绑定" : "未绑定", Tone = isBound ? SelfUITone.Success : SelfUITone.Neutral },
                    },
                };
                var oauthCopy = new StackPanel { Spacing = 4, VerticalAlignment = VerticalAlignment.Center, Children = { oauthTitleRow } };
                if (isBound) oauthCopy.Children.Add(MakeText(LinkedProvider!, 13, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
                var oauthLeading = new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    Spacing = 18,
                    VerticalAlignment = VerticalAlignment.Center,
                    Children =
                    {
                        MakeIconTile(SelfUIIconKind.Link2),
                        oauthCopy,
                    },
                };
                secStack.Children.Add(new Border { Padding = new Thickness(24), Child = Row(oauthLeading, oauthBtn) });
            }
            page.Children.Add(MakePanel(secStack, Theme.Colors.SurfaceBrush, new Thickness(0), 16, HorizontalAlignment.Stretch));
        }
        if (SignOutRequested is not null)
        {
            var signOut = new SelfUIButton
            {
                Text = "退出登录",
                LeadingIcon = SelfUIIconKind.LogOut,
                Variant = SelfUIButtonVariant.Secondary,
                MinHeight = 44,
                HorizontalAlignment = HorizontalAlignment.Left,
            };
            signOut.Clicked += (_, _) => SignOutRequested?.Invoke(this, EventArgs.Empty);
            page.Children.Add(signOut);
        }
        Root.Children.Add(page);
    }
}

/// <summary>Native account password dialog with mismatch check.</summary>
public sealed class SelfUIAccountPasswordDialog : SelfUIBaseControl
{
    public SelfUIAccountPasswordDialog() => Refresh();
    public string? Error { get; set; }
    public bool Busy { get; set; }
    public event EventHandler<(string OldPassword, string NewPassword)>? Submitted;
    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIAccountPasswordDialog must be loaded before ShowAsync.");
        var current = new PasswordBox { Header = "当前密码", PlaceholderText = "输入当前密码", PasswordRevealMode = PasswordRevealMode.Hidden };
        var next = new PasswordBox { Header = "新密码", PlaceholderText = "至少 8 位字符", PasswordRevealMode = PasswordRevealMode.Hidden };
        var confirm = new PasswordBox { Header = "确认新密码", PlaceholderText = "再次输入新密码", PasswordRevealMode = PasswordRevealMode.Hidden };
        SelfUIControlStyles.StylePasswordBox(current, Theme);
        SelfUIControlStyles.StylePasswordBox(next, Theme);
        SelfUIControlStyles.StylePasswordBox(confirm, Theme);
        var errorText = MakeText(Error ?? string.Empty, SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.DangerBrush);
        errorText.Visibility = string.IsNullOrWhiteSpace(Error) ? Visibility.Collapsed : Visibility.Visible;
        var panel = new StackPanel
        {
            Spacing = SelfUITokens.SpaceMd,
            Children =
            {
                MakeText("修改后，其他设备需重新登录。", SelfUITokens.FontUi, SelfUITokens.WeightUi, Theme.Colors.MutedBrush),
                current,
                next,
                MakeText("至少 8 位字符", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush),
                confirm,
                errorText,
            },
        };
        var dialog = new ContentDialog { XamlRoot = XamlRoot, RequestedTheme = ActualTheme, Title = "修改密码", Content = panel, PrimaryButtonText = "保存", CloseButtonText = "取消", IsPrimaryButtonEnabled = !Busy, DefaultButton = ContentDialogButton.Primary };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
        dialog.PrimaryButtonClick += (_, args) =>
        {
            if (current.Password.Length == 0 || next.Password.Length == 0)
            {
                errorText.Text = "请输入当前密码";
                errorText.Visibility = Visibility.Visible;
                args.Cancel = true;
            }
            else if (next.Password != confirm.Password)
            {
                errorText.Text = "两次密码不一致";
                errorText.Visibility = Visibility.Visible;
                args.Cancel = true;
            }
        };
        var result = await dialog.ShowAsync();
        if (result != ContentDialogResult.Primary) return false;
        Submitted?.Invoke(this, (current.Password, next.Password));
        return true;
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}

/// <summary>Native OAuth account-link and unlink dialog.</summary>
public sealed class SelfUIAccountOAuthDialog : SelfUIBaseControl
{
    public SelfUIAccountOAuthDialog() => Refresh();
    public string Provider { get; set; } = string.Empty;
    public bool IsLinked { get; set; }
    public bool RequirePasswordOnUnlink { get; set; }
    public event EventHandler<string?>? UnlinkSubmitted;
    public event EventHandler? ContinueRequested;
    public async Task<bool> ShowAsync()
    {
        if (XamlRoot is null) throw new InvalidOperationException("SelfUIAccountOAuthDialog must be loaded before ShowAsync.");
        var password = new PasswordBox { Header = "本地密码", PlaceholderText = "输入本地密码确认解绑", PasswordRevealMode = PasswordRevealMode.Hidden };
        SelfUIControlStyles.StylePasswordBox(password, Theme);
        var content = new StackPanel
        {
            Spacing = SelfUITokens.SpaceMd,
            Children =
            {
                MakeText(
                    IsLinked
                        ? "仅解除当前应用的绑定并撤销其 OAuth 会话，不影响本地账户、数据和其他应用。"
                        : "将使用身份服务中当前登录的账户。如需更换，请先在身份服务中切换账号，再继续。",
                    SelfUITokens.FontUi,
                    SelfUITokens.WeightUi,
                    Theme.Colors.MutedBrush),
            },
        };
        if (IsLinked && RequirePasswordOnUnlink)
        {
            content.Children.Add(password);
            content.Children.Add(MakeText("使用 OAuth 登录的设备将退出，请使用本地密码重新登录。", SelfUITokens.FontSmall, SelfUITokens.WeightUi, Theme.Colors.MutedBrush));
        }
        var dialog = new ContentDialog
        {
            XamlRoot = XamlRoot,
            RequestedTheme = ActualTheme,
            Title = IsLinked ? "解除绑定" : "绑定账户",
            Content = content,
            PrimaryButtonText = IsLinked ? "确认解除" : "继续绑定",
            CloseButtonText = "取消",
            DefaultButton = ContentDialogButton.Primary,
        };
        SelfUIControlStyles.StyleContentDialog(dialog, Theme);
        var result = await dialog.ShowAsync();
        if (result == ContentDialogResult.Primary)
        {
            if (IsLinked) UnlinkSubmitted?.Invoke(this, RequirePasswordOnUnlink ? password.Password : null);
            ContinueRequested?.Invoke(this, EventArgs.Empty);
        }
        return result == ContentDialogResult.Primary;
    }
    protected override void Build() => Root.Children.Add(new Border { Height = 0 });
}
