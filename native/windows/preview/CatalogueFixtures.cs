using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    internal static bool Supports(string fixture) => fixture is
        "button" or "sign-in" or "input" or "switch" or "checkbox" or "checkbox-field" or
        "badge" or "tag" or "avatar" or "empty-state" or "key-value" or "statistic" or
        "progress" or "meter" or "auth-settings" or "account-settings" or "chat" or
        "textarea" or "field" or "search-field" or "card" or "page-header" or "loading-rows" or
        "error-notice" or "timeline" or "capability-status-list" or "table" or "auth-layout" or
        "auth-divider" or "password-input" or "auth-progress" or "auth-error" or "load-state" or "toolbar" or
        "checkbox-group" or "breadcrumbs" or "pagination" or "nav-group" or "segmented-control" or
        "tabs" or "resource-list" or "page-transition" or "error-boundary" or
        "chat-header" or "chat-user-message" or "chat-thread" or "chat-message" or "chat-content" or
        "chat-response" or "chat-thinking" or "chat-plan" or "chat-activity" or "chat-command-output" or
        "chat-run-notice" or "chat-voice-waveform" or "chat-approval" or "chat-message-queue" or "chat-composer" or
        "select" or "date-field" or "dialog" or "confirm-dialog" or "action-menu" or
        "scroll-area" or "form-dialog" or "secret-dialog" or "account-password-dialog" or "account-oauth-dialog" or
        "copy-value" or "code-block" or "app-shell" or
        "chat-workspace" or "chat-header-actions" or "chat-reply-actions" or "chat-command-activity" or
        "chat-image-activity" or "chat-plan-proposal" or "chat-follow-ups" or "chat-task-run" or
        "chat-execution-group" or "chat-tool-call" or "chat-exploration" or "chat-tool-details" or
        "chat-file-diff" or "chat-change-summary" or "chat-file-review" or "sandbox-preview" or
        "chat-project-dialog" or "chat-composer-select" or "chat-attachments" or "chat-attachment-preview" or
        "chat-voice-session" or "chat-voice-button" or "chat-voice-controls" or "chat-composer-dictation-button" or
        "chat-composer-attachments-menu" or "chat-composer-speed-picker" or "chat-composer-menu" or "chat-composer-model-picker" or
        "chat-composer-run-actions" or "chat-inline-message-edit" or "chat-landing" or "chat-message-actions" or
        "chat-artifact-panel" or "chat-session-navigation" or "chat-history-sidebar" or "chat-activity-view-button" or
        "chat-conversation-sidebar" or "chat-file-list" or
        "affix" or "autocomplete" or "carousel" or "code-editor" or "collapse" or
        "color-swatch-group" or "data-table" or "disclosure" or "feedback-provider" or
        "file-dropzone" or "file-picker" or "gradient-text" or "icon" or
        "image-viewer" or "infinite-list" or "inline-alert" or "number-field" or
        "page-loading" or "popover" or "radio-group" or "result-state" or
        "selected-files" or "skeleton" or "slider" or "spinner" or
        "surface" or "tag-input" or "text-field" or "theme-mode-button" or
        "toast-provider" or "tooltip" or "app-shell-account-panel" or "data-workspace" or
        "form-grid" or "inline-note" or "metadata-summary" or "record-list" or
        "record-row" or "resource-browser-layout" or "resource-icon" or "resource-preview" or
        "resource-workspace" or "auth-loading-screen" or "chat-activity-icon" or "chat-composer-plan-button" or
        "chat-composer-references" or "chat-markdown" or "chat-page-notice" or "chat-retry-button" or
        "chat-sidebar-toggle" or "chat-turn" or "chat-voice-start-icon";

    internal static readonly string[] AllFixtures =
    [
        "button", "sign-in", "input", "switch", "checkbox", "checkbox-field",
        "badge", "tag", "avatar", "empty-state", "key-value", "statistic",
        "progress", "meter", "auth-settings", "account-settings", "chat",
        "textarea", "field", "search-field", "card", "page-header", "loading-rows",
        "error-notice", "timeline", "capability-status-list", "table", "auth-layout",
        "auth-divider", "password-input", "auth-progress", "auth-error", "load-state", "toolbar",
        "checkbox-group", "breadcrumbs", "pagination", "nav-group", "segmented-control",
        "tabs", "resource-list", "page-transition", "error-boundary",
        "chat-header", "chat-user-message", "chat-thread", "chat-message", "chat-content",
        "chat-response", "chat-thinking", "chat-plan", "chat-activity", "chat-command-output",
        "chat-run-notice", "chat-voice-waveform", "chat-approval", "chat-message-queue", "chat-composer",
        "select", "date-field", "dialog", "confirm-dialog", "action-menu",
        "scroll-area", "form-dialog", "secret-dialog", "account-password-dialog", "account-oauth-dialog",
        "copy-value", "code-block", "app-shell",
        "chat-workspace", "chat-header-actions", "chat-reply-actions", "chat-command-activity",
        "chat-image-activity", "chat-plan-proposal", "chat-follow-ups", "chat-task-run",
        "chat-execution-group", "chat-tool-call", "chat-exploration", "chat-tool-details",
        "chat-file-diff", "chat-change-summary", "chat-file-review", "sandbox-preview",
        "chat-project-dialog", "chat-composer-select", "chat-attachments", "chat-attachment-preview",
        "chat-voice-session", "chat-voice-button", "chat-voice-controls", "chat-composer-dictation-button",
        "chat-composer-attachments-menu", "chat-composer-speed-picker", "chat-composer-menu", "chat-composer-model-picker",
        "chat-composer-run-actions", "chat-inline-message-edit", "chat-landing", "chat-message-actions",
        "chat-artifact-panel", "chat-session-navigation", "chat-history-sidebar", "chat-activity-view-button",
        "chat-conversation-sidebar", "chat-file-list",
        "affix", "autocomplete", "carousel", "code-editor", "collapse",
        "color-swatch-group", "data-table", "disclosure", "feedback-provider",
        "file-dropzone", "file-picker", "gradient-text", "icon",
        "image-viewer", "infinite-list", "inline-alert", "number-field",
        "page-loading", "popover", "radio-group", "result-state",
        "selected-files", "skeleton", "slider", "spinner",
        "surface", "tag-input", "text-field", "theme-mode-button",
        "toast-provider", "tooltip", "app-shell-account-panel", "data-workspace",
        "form-grid", "inline-note", "metadata-summary", "record-list",
        "record-row", "resource-browser-layout", "resource-icon", "resource-preview",
        "resource-workspace", "auth-loading-screen", "chat-activity-icon", "chat-composer-plan-button",
        "chat-composer-references", "chat-markdown", "chat-page-notice", "chat-retry-button",
        "chat-sidebar-toggle", "chat-turn", "chat-voice-start-icon",
    ];

    private void CatalogueFixture()
    {
        if (fixture == "chat") { ChatFixture(); return; }
        if (fixture == "auth-layout") { AuthLayoutFixture(); return; }
        if (fixture == "app-shell") { AppShellFixture(); return; }
        if (fixture == "auth-settings") { AuthSettingsFixture(); return; }
        if (fixture == "account-settings") { AccountSettingsFixture(); return; }
        var panel = new StackPanel { Spacing = 14, Padding = new Thickness(28) };
        Root.Child = panel;
        if (AdditionalCatalogueExample(panel)) return;
        switch (fixture)
        {
            case "select" or "date-field" or "dialog" or "confirm-dialog" or "action-menu":
                OverlayFixture(panel);
                break;
            case "scroll-area": ScrollFixture(panel); break;
            case "copy-value" or "code-block": ClipboardFixture(panel); break;
            case "form-dialog" or "secret-dialog" or "account-password-dialog" or "account-oauth-dialog":
                ApplicationDialogFixture(panel);
                break;
            case "input":
                var emailField = new SelfUITextField
                {
                    Label = "邮箱",
                    PlaceholderText = "name@example.com",
                    Description = "不会向外部服务发送数据",
                };
                HitArea(() => Descendant<TextBox>(emailField), () => Focus(Descendant<TextBox>(emailField)));
                var inputForm = new StackPanel
                {
                    Spacing = 14,
                    Width = 280,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Children =
                    {
                        emailField,
                        new SelfUITextField { Text = "只读示例", Label = "禁用状态", IsEnabled = false, IsReadOnly = true },
                    },
                };
                panel.Children.Add(inputForm);
                break;
            case "switch":
                var switchOn = stateId != "off";
                var caption = Text(switchOn ? "状态：已开启" : "状态：已关闭", 12);
                var toggle = Toggle("自动保存", switchOn);
                toggle.RegisterPropertyChangedCallback(SelfUISwitch.IsOnProperty, (_, _) => caption.Text = toggle.IsOn ? "状态：已开启" : "状态：已关闭");
                panel.Children.Add(new StackPanel
                {
                    Spacing = 10,
                    MaxWidth = 360,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Children =
                    {
                        toggle,
                        new SelfUISwitch { IsOn = true, Label = "发送使用统计" },
                        new SelfUISwitch { IsOn = false, Label = "保持登录", IsEnabled = false },
                        caption,
                    },
                });
                break;
            case "checkbox":
                var checkboxOn = stateId != "unchecked";
                var checkbox = new SelfUICheckbox { Checked = checkboxOn, Label = "启用通知" };
                var checkedCaption = Text($"checked：{(checkboxOn ? "true" : "false")}");
                HitArea(() => checkbox, () =>
                {
                    checkbox.Checked = !checkbox.Checked;
                    checkedCaption.Text = $"checked：{(checkbox.Checked ? "true" : "false")}";
                });
                panel.Children.Add(checkbox);
                panel.Children.Add(new SelfUICheckbox { IsIndeterminate = true, Label = "全选部分项目" });
                panel.Children.Add(checkedCaption);
                break;
            case "checkbox-field":
                var field = new SelfUICheckboxField
                {
                    IsChecked = stateId != "unchecked",
                    Label = "启用通知",
                    Description = "只在安全事件发生时发送邮件。",
                };
                HitArea(() => field, () => field.IsChecked = !field.IsChecked);
                panel.Children.Add(field);
                break;
            case "badge":
                panel.Children.Add(RowOf(
                    new SelfUIBadge { Text = "在线", Tone = SelfUITone.Success, Dot = true }));
                panel.Children.Add(RowOf(
                    new SelfUIBadge { Text = "默认", Tone = SelfUITone.Neutral, Dot = true },
                    new SelfUIBadge { Text = "信息", Tone = SelfUITone.Info, Dot = true },
                    new SelfUIBadge { Text = "成功", Tone = SelfUITone.Success, Dot = true },
                    new SelfUIBadge { Text = "警告", Tone = SelfUITone.Warning, Dot = true },
                    new SelfUIBadge { Text = "失败", Tone = SelfUITone.Danger, Dot = true }));
                break;
            case "tag":
                panel.Children.Add(RowOf(
                    new SelfUITag { Text = "设计系统", Tone = SelfUITone.Info, LeadingIcon = SelfUIIconKind.Tag, CanRemove = true },
                    new SelfUITag { Text = "前端", Tone = SelfUITone.Neutral, CanRemove = true },
                    new SelfUITag { Text = "可用", Tone = SelfUITone.Success }));
                panel.Children.Add(RowOf(
                    new SelfUITag { Text = "默认", Tone = SelfUITone.Neutral },
                    new SelfUITag { Text = "信息", Tone = SelfUITone.Info },
                    new SelfUITag { Text = "成功", Tone = SelfUITone.Success },
                    new SelfUITag { Text = "警告", Tone = SelfUITone.Warning },
                    new SelfUITag { Text = "危险", Tone = SelfUITone.Danger }));
                panel.Children.Add(Text("切换样式、尺寸或执行移除操作。", 12));
                break;
            case "avatar":
                panel.Children.Add(RowOf(
                    new SelfUIAvatar { PersonName = "Example User" },
                    new SelfUIAvatar { PersonName = "Example User" },
                    new SelfUIAvatar { PersonName = "SelfUI", UseBrandMark = true }));
                break;
            case "empty-state":
                var container = new Border();
                void Empty(bool populated)
                {
                    targets.Clear();
                    var emptyBtn = Button(populated ? "清空" : "邀请成员", () => Empty(!populated), SelfUIButtonVariant.Primary);
                    if (!populated) emptyBtn.LeadingIcon = SelfUIIconKind.Plus;
                    container.Child = new SelfUIEmptyState
                    {
                        Title = populated ? "已邀请 Example User" : "还没有成员",
                        Description = populated ? "已加入本地演示列表。" : "邀请第一位成员后，他们会出现在这里。",
                        Action = emptyBtn,
                    };
                }
                Empty(stateId == "loaded");
                panel.Children.Add(container);
                break;
            case "key-value":
                panel.Children.Add(new SelfUIKeyValue
                {
                    Items =
                    {
                        new("名称", "Example workspace"),
                        new("状态", "正常", BadgeTone: SelfUITone.Success, BadgeDot: true),
                        new("区域", "Asia / Shanghai"),
                        new("更新时间", "刚刚"),
                    },
                });
                break;
            case "statistic":
                var stats = new Grid { ColumnSpacing = 12 };
                stats.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                stats.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                stats.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
                var s0 = new SelfUIStatistic { Label = "活跃成员", Value = "24", Unit = "人", Trend = "+3", TrendTone = SelfUITone.Success, Detail = "较上周" };
                var s1 = new SelfUIStatistic { Label = "部署成功率", Value = "99.8", Unit = "%", Trend = "+0.4%", TrendTone = SelfUITone.Success, Detail = "最近 30 天" };
                var s2 = new SelfUIStatistic { Label = "待处理告警", Value = "2", Trend = "需关注", TrendTone = SelfUITone.Warning, Detail = "过去 24 小时" };
                Grid.SetColumn(s1, 1);
                Grid.SetColumn(s2, 2);
                stats.Children.Add(s0);
                stats.Children.Add(s1);
                stats.Children.Add(s2);
                panel.Children.Add(stats);
                break;
            case "progress":
                panel.Children.Add(new SelfUIProgress { Label = "上传进度", Value = 72, Tone = SelfUITone.Success });
                panel.Children.Add(new SelfUIProgress { Label = "数据迁移", Value = 40, ValueText = "2 / 5 项", Tone = SelfUITone.Info });
                panel.Children.Add(new SelfUIProgress { Label = "等待处理", Value = 0, Tone = SelfUITone.Neutral });
                break;
            case "meter":
                panel.Children.Add(new SelfUIMeter { Label = "内存", Value = 40, ValueText = "6.4 GB / 16.0 GB", Tone = SelfUITone.Warning });
                panel.Children.Add(new SelfUIMeter { Label = "CPU", Value = 38, ValueText = "38% / 100%", Tone = SelfUITone.Success });
                panel.Children.Add(new SelfUIMeter { Label = "存储", Value = 36, ValueText = "1.8 TB / 5.0 TB", Tone = SelfUITone.Info });
                break;
            case "auth-settings": AuthSettingsFixture(); break;
            case "account-settings": AccountSettingsFixture(); break;
            default:
                if (TryChatActivityFixture(panel) || TryChatInteractionFixture(panel)) break;
                if (fixture.StartsWith("chat-", StringComparison.Ordinal)) ChatComponentFixture(panel);
                else ExtendedCoreFixture(panel);
                break;
        }
    }

    private static StackPanel RowOf(params FrameworkElement[] children)
    {
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
        foreach (var child in children) row.Children.Add(child);
        return row;
    }

    private SelfUITextField EditField(string label, string value, string? description = null)
    {
        var field = new SelfUITextField { Label = label, Text = value, Description = description ?? "" };
        HitArea(() => Descendant<TextBox>(field), () => Focus(Descendant<TextBox>(field)), () => field.IsEnabled);
        return field;
    }

    private SelfUISwitch Toggle(string label, bool value, string? description = null)
    {
        var toggle = new SelfUISwitch { IsOn = value, Label = label, Description = description ?? "" };
        HitArea(() => toggle, () => toggle.IsOn = !toggle.IsOn);
        return toggle;
    }

    private void AuthSettingsFixture()
    {
        var page = new StackPanel { Spacing = 18, MaxWidth = 900, HorizontalAlignment = HorizontalAlignment.Left };
        var header = new SelfUIPageHeader
        {
            Eyebrow = "AUTH SETTINGS",
            Title = "统一认证配置",
            Subtitle = "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
        };
        page.Children.Add(header);

        var body = new StackPanel { Spacing = 16 };
        var enable = new SelfUICheckbox { Label = "启用统一认证", Checked = true };
        var issuer = EditField("发现地址", "https://identity.example.test/.well-known/openid-configuration");
        var client = EditField("客户端 ID", "selfui-lab");
        var secret = new SelfUIPasswordInput
        {
            Label = "客户端密钥",
            PlaceholderText = "输入以替换密钥",
        };
        var secretField = new StackPanel
        {
            Spacing = 4,
            Children =
            {
                secret,
                Text("已保存；留空保留原密钥。", 12),
            },
        };
        var redirect = EditField("回调地址", "https://app.example.test/auth/callback", "指向本应用 API，在身份服务登记相同地址；路径可自定义。");
        var clientAuth = new SelfUIChatComposerSelect { Label = "客户端认证方式", SelectedValue = "post" };
        clientAuth.Options.Add(new("post", "POST（默认）"));
        clientAuth.Options.Add(new("basic", "HTTP Basic"));
        var timeout = EditField("登录有效期（小时）", "168", "1–720 小时，仅影响新会话。");
        var scopes = EditField("授权范围", "openid profile email", "空格分隔，按所填范围申请，不自动追加。");
        var pkce = new SelfUIChatComposerSelect { Label = "PKCE", SelectedValue = "s256" };
        pkce.Options.Add(new("s256", "S256（推荐）"));
        pkce.Options.Add(new("none", "关闭 PKCE"));
        var pkceField = new StackPanel
        {
            Spacing = 4,
            Children =
            {
                pkce,
                Text("推荐 S256；不支持时不会自动降级。", 12),
            },
        };

        var fields = new StackPanel { Spacing = 14 };
        fields.Children.Add(issuer);

        var row1 = new Grid { ColumnSpacing = 20 };
        row1.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row1.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row1.Children.Add(client);
        Grid.SetColumn(secretField, 1);
        row1.Children.Add(secretField);
        fields.Children.Add(row1);

        fields.Children.Add(redirect);

        var row2 = new Grid { ColumnSpacing = 20 };
        row2.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row2.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row2.Children.Add(clientAuth);
        Grid.SetColumn(timeout, 1);
        row2.Children.Add(timeout);
        fields.Children.Add(row2);

        var row3 = new Grid { ColumnSpacing = 20 };
        row3.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row3.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        row3.Children.Add(scopes);
        Grid.SetColumn(pkceField, 1);
        row3.Children.Add(pkceField);
        fields.Children.Add(row3);

        var advanced = new SelfUIDisclosure
        {
            Summary = "高级配置",
            IsExpanded = false,
            Child = new StackPanel
            {
                Spacing = 10,
                Children =
                {
                    Text("UserInfo 字段映射，支持 user.id 等点分路径；不会改写本地管理员登录名。", 12),
                    EditField("用户 ID 字段", "sub"),
                    EditField("用户名字段", "preferred_username"),
                    EditField("显示名称字段", "name"),
                    EditField("邮箱字段", "email"),
                },
            },
        };
        var sso = new SelfUICheckboxField
        {
            Label = "单点登录与退出",
            Description = "统一认证启用时，登录与退出同步身份提供方会话。",
            IsChecked = true,
        };
        var protocolRow = new StackPanel
        {
            Spacing = 10,
            Children =
            {
                new SelfUITag { Text = "Authorization Code" },
                new SelfUICopyValue { Value = "https://app.example.test/auth/callback", Label = "复制回调地址" },
            },
        };

        var result = new Border();
        bool Valid() => Uri.TryCreate(issuer.Text, UriKind.Absolute, out var uri) && uri.Scheme == "https" && uri.Host.Length > 0 && !string.IsNullOrWhiteSpace(client.Text);
        void ShowProbeResult()
        {
            result.Child = new SelfUIInlineAlert
            {
                Tone = SelfUITone.Success,
                Title = "发现文档可用",
                Message = "https://identity.example.test · 头像可用 · 单点登录可用 · 连接验证成功（合成结果）",
            };
        }
        var reload = Button("重新加载", () => { result.Child = null; });
        var testBtn = Button("测试连接", () =>
        {
            if (Valid()) ShowProbeResult();
            else result.Child = new SelfUIInlineAlert { Title = "设置未通过验证", Message = "请填写 HTTPS 发现地址和客户端 ID。", Tone = SelfUITone.Danger };
        });
        var save = Button("保存", () =>
        {
            var valid = !enable.Checked || Valid();
            result.Child = valid
                ? new SelfUIBadge { Text = "示例认证设置已保存", Tone = SelfUITone.Success }
                : new SelfUIInlineAlert { Title = "设置未通过验证", Message = "演示设置未保存，请检查字段。", Tone = SelfUITone.Danger };
        }, SelfUIButtonVariant.Primary);
        enable.CheckedChanged += (_, _) => { issuer.IsEnabled = client.IsEnabled = testBtn.IsEnabled = enable.Checked; result.Child = null; editor = null; };

        body.Children.Add(new Border
        {
            Background = SelfUITheme.Current.Colors.WarningSoftBrush,
            CornerRadius = new CornerRadius(SelfUITokens.RadiusControl),
            Padding = new Thickness(12),
            Child = new TextBlock
            {
                Text = "当前使用内存存储，重启会丢失配置。生产环境请使用持久化存储。",
                FontSize = 13,
                TextWrapping = TextWrapping.Wrap,
                Foreground = SelfUITheme.Current.Colors.WarningBrush,
            },
        });
        body.Children.Add(enable);
        body.Children.Add(fields);
        body.Children.Add(advanced);
        body.Children.Add(sso);
        body.Children.Add(protocolRow);
        if (stateId == "verified") ShowProbeResult();
        body.Children.Add(result);
        var actionsRow = RowOf(reload, testBtn, save);
        body.Children.Add(actionsRow);

        page.Children.Add(new SelfUICard
        {
            Title = "统一认证",
            IconKind = SelfUIIconKind.Shield,
            Description = "保存后生效，无需重启。",
            Status = new SelfUIBadge { Text = "已启用", Tone = SelfUITone.Success, Dot = true },
            Body = body,
        });

        Root.Child = new ScrollViewer
        {
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollMode = ScrollMode.Disabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Content = new Grid
            {
                Padding = new Thickness(28),
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Children = { page },
            },
        };
    }

    private static Button? CaptionButton(DependencyObject root, string caption)
    {
        if (root is Button button && (Equals(button.Content, caption) || Microsoft.UI.Xaml.Automation.AutomationProperties.GetName(button) == caption)) return button;
        for (var index = 0; index < VisualTreeHelper.GetChildrenCount(root); index++)
            if (CaptionButton(VisualTreeHelper.GetChild(root, index), caption) is { } child) return child;
        return null;
    }

    private void AccountSettingsFixture()
    {
        var linked = false;
        var feedback = new SelfUIBadge { Text = "", Tone = SelfUITone.Success, Visibility = Visibility.Collapsed };
        var password = new SelfUIAccountPasswordDialog();
        var oauth = new SelfUIAccountOAuthDialog { Provider = "示例身份源" };
        if (stateId == "password-dialog")
        {
            pendingStateAction = async () => { popupAnchor = null; _ = password.ShowAsync(); await Task.Delay(260); };
        }
        void SetFeedback(string message, SelfUITone tone = SelfUITone.Success)
        {
            feedback.SetText(message);
            feedback.SetTone(tone);
            feedback.Visibility = string.IsNullOrWhiteSpace(message) ? Visibility.Collapsed : Visibility.Visible;
        }
        password.Submitted += (_, values) =>
        {
            var ok = values.NewPassword.Length >= 8;
            SetFeedback(ok ? "本地密码流程完成。" : "演示新密码至少需要 8 个字符。", ok ? SelfUITone.Success : SelfUITone.Warning);
        };
        var accountHost = new Border();
        void RenderAccount()
        {
            var account = new SelfUIAccountSettings
            {
                Identity = new("Example User", "成员", "example", "user@example.test", "本次登录：密码"),
                LinkedProvider = linked ? "Enterprise OIDC" : null,
                Body = feedback,
            };
            account.PasswordRequested += (_, _) => OpenPassword();
            account.OAuthRequested += (_, _) => OpenProvider();
            account.SignOutRequested += (_, _) => SetFeedback("已在本地清除演示会话。", SelfUITone.Neutral);
            accountHost.Child = account;
        }
        async void OpenPassword()
        {
            SetFeedback("");
            await password.ShowAsync();
            EndDialogInput();
        }
        async void OpenProvider()
        {
            SetFeedback("");
            if (await oauth.ShowAsync())
            {
                linked = !linked;
                SetFeedback(linked ? "本地关联完成，未打开浏览器。" : "本地关联已解除。");
                RenderAccount();
            }
            EndDialogInput();
        }

        RenderAccount();

        var page = new StackPanel
        {
            Spacing = 16,
            MaxWidth = 920,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Children = { accountHost, password, oauth },
        };
        Root.Child = new ScrollViewer
        {
            VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
            HorizontalScrollMode = ScrollMode.Disabled,
            HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled,
            HorizontalContentAlignment = HorizontalAlignment.Stretch,
            Content = new Grid
            {
                Padding = new Thickness(28),
                HorizontalAlignment = HorizontalAlignment.Stretch,
                Children = { page },
            },
        };
    }
}
