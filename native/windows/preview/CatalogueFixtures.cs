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
        var panel = new StackPanel { Spacing = 14, Padding = new Thickness(24) };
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
                panel.Children.Add(EditField("邮箱", "name@example.com", "不会向外部服务发送数据"));
                panel.Children.Add(new SelfUITextField { Text = "只读示例", Label = "禁用状态", IsEnabled = false, IsReadOnly = true });
                break;
            case "switch":
                var switchOn = stateId != "off";
                var caption = Text(switchOn ? "状态：已开启" : "状态：已关闭");
                var toggle = Toggle("自动保存", switchOn);
                toggle.RegisterPropertyChangedCallback(SelfUISwitch.IsOnProperty, (_, _) => caption.Text = toggle.IsOn ? "状态：已开启" : "状态：已关闭");
                panel.Children.Add(toggle);
                panel.Children.Add(new SelfUISwitch { IsOn = true, Label = "发送使用统计" });
                panel.Children.Add(new SelfUISwitch { IsOn = false, Label = "保持登录", IsEnabled = false });
                panel.Children.Add(caption);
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
                    Label = "启用发布前检查",
                    Description = "在生成正式产物前自动执行版本与依赖校验。",
                };
                HitArea(() => field, () => field.IsChecked = !field.IsChecked);
                panel.Children.Add(field);
                break;
            case "badge":
                panel.Children.Add(RowOf(
                    new SelfUIBadge { Text = "默认", Tone = SelfUITone.Neutral },
                    new SelfUIBadge { Text = "信息", Tone = SelfUITone.Info },
                    new SelfUIBadge { Text = "成功", Tone = SelfUITone.Success },
                    new SelfUIBadge { Text = "警告", Tone = SelfUITone.Warning },
                    new SelfUIBadge { Text = "失败", Tone = SelfUITone.Danger }));
                panel.Children.Add(RowOf(
                    new SelfUIBadge { Text = "运行中", Tone = SelfUITone.Info, Dot = true },
                    new SelfUIBadge { Text = "已完成", Tone = SelfUITone.Success, Dot = true },
                    new SelfUIBadge { Text = "待处理", Tone = SelfUITone.Warning, Dot = true }));
                break;
            case "tag":
                panel.Children.Add(RowOf(
                    new SelfUITag { Text = "设计系统", Tone = SelfUITone.Info },
                    new SelfUITag { Text = "前端", Tone = SelfUITone.Neutral, CanRemove = true },
                    new SelfUITag { Text = "可用", Tone = SelfUITone.Success, Variant = SelfUITagVariant.Outline }));
                panel.Children.Add(RowOf(
                    new SelfUITag { Text = "默认", Tone = SelfUITone.Neutral },
                    new SelfUITag { Text = "信息", Tone = SelfUITone.Info },
                    new SelfUITag { Text = "成功", Tone = SelfUITone.Success },
                    new SelfUITag { Text = "警告", Tone = SelfUITone.Warning },
                    new SelfUITag { Text = "危险", Tone = SelfUITone.Danger }));
                break;
            case "avatar":
                panel.Children.Add(RowOf(
                    new SelfUIAvatar { PersonName = "Ada Chen", Size = SelfUIControlSize.Small },
                    new SelfUIAvatar { PersonName = "Lin Zhou" },
                    new SelfUIAvatar { PersonName = "Example User", Size = SelfUIControlSize.Large }));
                break;
            case "empty-state":
                var container = new Border();
                void Empty(bool populated)
                {
                    targets.Clear();
                    container.Child = new SelfUIEmptyState
                    {
                        Title = populated ? "已载入示例" : "暂无项目",
                        Description = populated ? "这是当前会话的示例项目。" : "可以载入一条本地演示数据。",
                        Action = Button(populated ? "清空" : "载入示例", () => Empty(!populated)),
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
                        new("状态", "正常"),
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
                panel.Children.Add(new SelfUIMeter { Label = "内存", Value = 40, ValueText = "6.4 / 16 GB", Tone = SelfUITone.Warning });
                panel.Children.Add(new SelfUIMeter { Label = "CPU", Value = 38, ValueText = "38%", Tone = SelfUITone.Success });
                panel.Children.Add(new SelfUIMeter { Label = "存储", Value = 36, ValueText = "1.8 / 5 TB", Tone = SelfUITone.Info });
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
        var page = new StackPanel { Spacing = 18, MaxWidth = 940, HorizontalAlignment = HorizontalAlignment.Stretch };
        var header = new SelfUIPageHeader
        {
            Title = "统一认证配置",
            Subtitle = "组件只接收加载、保存和连接测试回调，不持有身份服务会话。",
            Actions = new SelfUIBadge { Text = "OIDC 已启用", Tone = SelfUITone.Success },
        };
        page.Children.Add(header);

        var body = new StackPanel { Spacing = 16 };
        var enable = Toggle("启用 OIDC", true, "允许成员通过统一身份提供商完成认证。");
        var sso = Toggle("启用单点登录 (SSO)", true, "在登录页展示外部身份源入口。");
        var issuer = EditField("Well-Known 发现地址", "https://identity.example.test/.well-known/openid-configuration");
        var client = EditField("客户端 ID", "selfui-lab");
        var scopes = EditField("Scopes", "openid profile email");
        var callbackField = new StackPanel
        {
            Spacing = 6,
            Children =
            {
                Text("回调地址 (Redirect URI)", 13),
                new SelfUICopyValue { Value = "https://app.example.test/auth/callback", Label = "复制" },
            },
        };
        var pkce = new SelfUIChatComposerSelect { Label = "PKCE 方法", SelectedValue = "s256" };
        pkce.Options.Add(new("s256", "S256（推荐）"));
        pkce.Options.Add(new("plain", "Plain"));
        var summary = new SelfUIKeyValue
        {
            Items =
            {
                new("会话超时", "7 天（604800 秒）"),
                new("字段映射", "sub · preferred_username · email"),
            },
        };

        var grid = new Grid { ColumnSpacing = 20, RowSpacing = 14 };
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        grid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });

        void Place(FrameworkElement element, int row, int col)
        {
            Grid.SetRow(element, row);
            Grid.SetColumn(element, col);
            grid.Children.Add(element);
        }
        Place(enable, 0, 0);
        Place(sso, 0, 1);
        Place(issuer, 1, 0);
        Place(client, 1, 1);
        Place(callbackField, 2, 0);
        Place(scopes, 2, 1);
        Place(pkce, 3, 0);
        Place(summary, 3, 1);

        var result = new Border();
        bool Valid() => Uri.TryCreate(issuer.Text, UriKind.Absolute, out var uri) && uri.Scheme == "https" && uri.Host.Length > 0 && !string.IsNullOrWhiteSpace(client.Text);
        void Report(bool success, string message) => result.Child = success
            ? new SelfUIBadge { Text = message, Tone = SelfUITone.Success }
            : new SelfUIInlineAlert { Title = "设置未通过验证", Message = message, Tone = SelfUITone.Danger };
        var verify = Button("模拟验证", () => { var valid = Valid(); Report(valid, valid ? "连接验证成功（合成结果）" : "请填写 HTTPS 发现地址和客户端 ID。"); });
        var save = Button("保存设置", () => { var valid = !enable.IsOn || Valid(); Report(valid, valid ? "示例认证设置已保存。" : "演示设置未保存，请检查字段。"); }, SelfUIButtonVariant.Primary);
        enable.RegisterPropertyChangedCallback(SelfUISwitch.IsOnProperty, (_, _) => { issuer.IsEnabled = client.IsEnabled = verify.IsEnabled = enable.IsOn; result.Child = null; editor = null; });

        body.Children.Add(grid);
        var actionsRow = RowOf(verify, save);
        actionsRow.HorizontalAlignment = HorizontalAlignment.Right;
        body.Children.Add(actionsRow);
        body.Children.Add(result);
        if (stateId == "verified") Report(true, "连接验证成功（合成结果）");
        page.Children.Add(new SelfUIAuthenticationSettings { Body = body });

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
        var oauthStatus = new SelfUIBadge { Text = "未关联", Tone = SelfUITone.Neutral };
        var feedback = Text("");
        var password = new SelfUIAccountPasswordDialog();
        var oauth = new SelfUIAccountOAuthDialog { Provider = "示例身份源" };
        if (stateId == "password-dialog")
        {
            pendingStateAction = async () => { popupAnchor = null; _ = password.ShowAsync(); await Task.Delay(260); };
        }
        password.Submitted += (_, values) => feedback.Text = values.NewPassword.Length >= 8
            ? "本地密码流程完成。" : "演示新密码至少需要 8 个字符。";
        async void OpenPassword()
        {
            feedback.Text = "";
            await password.ShowAsync();
            EndDialogInput();
        }
        async void OpenProvider()
        {
            feedback.Text = "";
            if (await oauth.ShowAsync())
            {
                linked = !linked;
                oauthStatus.SetText(linked ? "已关联示例身份源" : "未关联");
                oauthStatus.SetTone(linked ? SelfUITone.Success : SelfUITone.Neutral);
                feedback.Text = linked ? "本地关联完成，未打开浏览器。" : "本地关联已解除。";
            }
            EndDialogInput();
        }

        var cards = new Grid { ColumnSpacing = 16 };
        cards.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        cards.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        var passwordCard = new SelfUICard
        {
            Title = "密码安全",
            Description = "建议定期更换登录密码，新密码至少需要 8 位字符。",
            Actions = Button("更改密码", OpenPassword, SelfUIButtonVariant.Secondary, size: SelfUIControlSize.Small),
            Body = new SelfUIBadge { Text = "已设置密码", Tone = SelfUITone.Success },
        };
        var oauthCard = new SelfUICard
        {
            Title = "第三方身份关联",
            Description = "绑定外部 OIDC 身份源后，可快捷完成单点登录。",
            Actions = Button("关联账户", OpenProvider, SelfUIButtonVariant.Secondary, size: SelfUIControlSize.Small),
            Body = oauthStatus,
        };
        Grid.SetColumn(oauthCard, 1);
        cards.Children.Add(passwordCard);
        cards.Children.Add(oauthCard);

        var body = new StackPanel { Spacing = 12, Children = { cards, feedback } };
        var account = new SelfUIAccountSettings
        {
            Identity = new("Example User", "成员", "example", "user@example.test", "本地密码登录"),
            InlineCardActions = true,
            Body = body,
        };
        account.PasswordRequested += (_, _) => OpenPassword();
        account.OAuthRequested += (_, _) => OpenProvider();

        var page = new StackPanel
        {
            Spacing = 16,
            MaxWidth = 900,
            HorizontalAlignment = HorizontalAlignment.Stretch,
            Children = { account, password, oauth },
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
