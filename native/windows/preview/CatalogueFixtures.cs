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
        var title = fixture switch
        {
            "auth-settings" => "Authentication / Settings",
            "account-settings" => "Account / Settings",
            "key-value" => "KeyValue",
            "empty-state" => "EmptyState",
            "checkbox-field" => "CheckboxField",
            _ => string.Concat(fixture.Split('-').Select(part => char.ToUpperInvariant(part[0]) + part[1..])),
        };
        var panel = new StackPanel { Spacing = 14, Padding = new Thickness(24) };
        panel.Children.Add(Text("SELFUI / WINDOWS", 13));
        panel.Children.Add(Text(title, 28));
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
                panel.Children.Add(EditField("邮箱", "demo@example.test", "演示输入，不会发送邮件。"));
                panel.Children.Add(new SelfUITextField { Text = "随演示生成", Label = "只读字段", IsReadOnly = true });
                break;
            case "switch":
                var caption = Text("通知已关闭");
                var toggle = Toggle("启用通知", false, "只影响当前预览会话。");
                toggle.RegisterPropertyChangedCallback(SelfUISwitch.IsOnProperty, (_, _) => caption.Text = toggle.IsOn ? "通知已启用" : "通知已关闭");
                panel.Children.Add(toggle);
                panel.Children.Add(caption);
                break;
            case "checkbox":
                var checkbox = new SelfUICheckbox { Label = "选中项目" };
                HitArea(() => checkbox, () => checkbox.Checked = !checkbox.Checked);
                panel.Children.Add(checkbox);
                panel.Children.Add(new SelfUICheckbox { Checked = true, Label = "不可修改", IsEnabledValue = false });
                break;
            case "checkbox-field":
                var field = new SelfUICheckboxField { Label = "接受演示条款", Description = "此选择仅保留在当前会话。" };
                HitArea(() => field, () => field.IsChecked = !field.IsChecked);
                panel.Children.Add(field);
                panel.Children.Add(new SelfUICheckboxField { Label = "部分选中", IsIndeterminate = true, IsEnabled = false });
                break;
            case "badge":
                panel.Children.Add(RowOf(new SelfUIBadge { Text = "就绪", Tone = SelfUITone.Success }, new SelfUIBadge { Text = "待确认", Tone = SelfUITone.Warning }, new SelfUIBadge { Text = "失败", Tone = SelfUITone.Danger }));
                break;
            case "tag":
                panel.Children.Add(RowOf(new SelfUITag { Text = "设计系统" }, new SelfUITag { Text = "原生", Tone = SelfUITone.Info }));
                break;
            case "avatar":
                panel.Children.Add(RowOf(new SelfUIAvatar { PersonName = "Ada Chen" }, new SelfUIAvatar { PersonName = "Lin Zhou", Size = SelfUIControlSize.Large }));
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
                Empty(false);
                panel.Children.Add(container);
                break;
            case "key-value":
                panel.Children.Add(new SelfUIKeyValue { Items = { new("区域", "华东"), new("环境", "预览") } });
                break;
            case "statistic":
                panel.Children.Add(new SelfUIStatistic { Label = "活跃工作区", Value = "24", Detail = "本地演示数据" });
                break;
            case "progress": case "meter":
                var amount = 40;
                var progress = new Border();
                void Update(int next)
                {
                    amount = next;
                    progress.Child = fixture == "progress"
                        ? new SelfUIProgress { Value = amount, Label = "上传" }
                        : new SelfUIMeter { Value = amount, Label = $"容量 {amount}%", Tone = SelfUITone.Info };
                }
                Update(40);
                panel.Children.Add(progress);
                panel.Children.Add(RowOf(Button("增加", () => Update(Math.Min(100, amount + 20))), Button("重置", () => Update(40))));
                break;
            case "auth-settings": AuthSettingsFixture(panel); break;
            case "account-settings": AccountSettingsFixture(panel); break;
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

    private void AuthSettingsFixture(StackPanel panel)
    {
        var body = new StackPanel { Spacing = 12 };
        var enable = Toggle("启用 OIDC", true);
        var issuer = EditField("签发者 URL", "https://identity.example.test");
        var client = EditField("客户端 ID", "selfui-preview");
        var result = new Border();
        bool Valid() => Uri.TryCreate(issuer.Text, UriKind.Absolute, out var uri) && uri.Scheme == "https" && uri.Host.Length > 0 && !string.IsNullOrWhiteSpace(client.Text);
        void Report(bool success, string message) => result.Child = success
            ? new SelfUIBadge { Text = message, Tone = SelfUITone.Success }
            : new SelfUIInlineAlert { Title = "设置未通过验证", Message = message, Tone = SelfUITone.Danger };
        var verify = Button("模拟验证", () => { var valid = Valid(); Report(valid, valid ? "本地格式验证通过。" : "请填写 HTTPS 签发者地址和客户端 ID。"); });
        var save = Button("保存设置", () => { var valid = !enable.IsOn || Valid(); Report(valid, valid ? "已保存演示设置。" : "演示设置未保存，请检查字段。"); }, SelfUIButtonVariant.Primary);
        enable.RegisterPropertyChangedCallback(SelfUISwitch.IsOnProperty, (_, _) => { issuer.IsEnabled = client.IsEnabled = verify.IsEnabled = enable.IsOn; result.Child = null; editor = null; });
        body.Children.Add(Text("仅演示 OIDC 设置，不请求真实身份服务。"));
        body.Children.Add(enable);
        body.Children.Add(issuer);
        body.Children.Add(client);
        body.Children.Add(RowOf(verify, save));
        body.Children.Add(result);
        panel.Children.Add(new SelfUIAuthenticationSettings { Body = body });
    }

    private static Button? CaptionButton(DependencyObject root, string caption)
    {
        if (root is Button button && (Equals(button.Content, caption) || Microsoft.UI.Xaml.Automation.AutomationProperties.GetName(button) == caption)) return button;
        for (var index = 0; index < VisualTreeHelper.GetChildrenCount(root); index++)
            if (CaptionButton(VisualTreeHelper.GetChild(root, index), caption) is { } child) return child;
        return null;
    }

    private void AccountSettingsFixture(StackPanel panel)
    {
        var linked = false;
        var status = Text("演示身份源：未关联");
        var feedback = Text("");
        var body = new StackPanel { Spacing = 8, Children = { Text("仅演示，不会修改账户；请勿输入真实密码。"), status } };
        var account = new SelfUIAccountSettings { Identity = new("Ada Chen", "维护者", "ada-demo", "ada@example.test", "演示账户"), Body = body };
        var password = new SelfUIAccountPasswordDialog();
        var oauth = new SelfUIAccountOAuthDialog { Provider = "示例身份源" };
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
                status.Text = linked ? "演示身份源：已关联" : "演示身份源：未关联";
                feedback.Text = linked ? "本地关联完成，未打开浏览器。" : "本地关联已解除。";
            }
            EndDialogInput();
        }
        account.PasswordRequested += (_, _) => OpenPassword();
        account.OAuthRequested += (_, _) => OpenProvider();
        HitArea(() => CaptionButton(account, "更改密码"), OpenPassword);
        HitArea(() => CaptionButton(account, "关联账户"), OpenProvider);
        panel.Children.Add(account);
        panel.Children.Add(password);
        panel.Children.Add(oauth);
        panel.Children.Add(feedback);
    }
}
