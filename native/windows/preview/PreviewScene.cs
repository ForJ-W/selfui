using System.Globalization;
using System.Text.Json;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;
using Windows.Foundation;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    internal const int Width = 840;
    internal const int Height = 848;
    internal const int DesktopWidth = 1160;
    internal const int DesktopHeight = 720;
    internal static bool IsAgentFixture(string id) =>
        id == "chat" || id.StartsWith("chat-", StringComparison.Ordinal) || id == "sandbox-preview";
    private static readonly HashSet<string> DesktopWideFixtures =
    [
        "chat",
        "sign-in",
        "auth-settings",
        "account-settings",
        "app-shell",
    ];

    internal static (int Width, int Height) SizeFor(string fixture) =>
        fixture == "auth-layout"
            ? (Width, 460)
            : DesktopWideFixtures.Contains(fixture) ? (DesktopWidth, DesktopHeight) : (Width, Height);

    internal int SceneWidth { get; }
    internal int SceneHeight { get; }
    private readonly string fixture;
    private readonly string stateId;
    private readonly List<Hit> targets = [];
    private Hit? pressed;
    private FrameworkElement? editor;
    private Action? enterAction;
    private Func<Task>? pendingStateAction;
    private bool signInInitialized;
    private SelfUITextField? username;
    private SelfUIPasswordInput? password;
    private StackPanel? feedback;
    private bool authenticated;

    internal Border Root { get; }
    private sealed record Hit(Func<FrameworkElement?> Area, Action Invoke, Func<bool> Enabled);

    internal PreviewScene(string fixture, bool darkTheme = false, string stateId = "default", int? overrideWidth = null, int? overrideHeight = null)
    {
        this.fixture = fixture;
        this.stateId = stateId;
        var (w, h) = SizeFor(fixture);
        SceneWidth = overrideWidth ?? w;
        SceneHeight = overrideHeight ?? h;
        PreviewThemes.Apply(darkTheme);
        var palette = IsAgentFixture(fixture) ? SelfUITheme.CurrentAgent.Colors : SelfUITheme.Current.Colors;
        Root = new Border
        {
            Width = SceneWidth,
            Height = SceneHeight,
            RequestedTheme = darkTheme ? ElementTheme.Dark : ElementTheme.Light,
            Background = palette.CanvasBrush,
        };
        switch (fixture)
        {
            case "button": ButtonFixture(); break;
            case "sign-in": SignInFixture(); break;
            default: CatalogueFixture(); break;
        }
    }

    private TextBlock Text(string value, double size = 13)
    {
        var palette = IsAgentFixture(fixture) ? SelfUITheme.CurrentAgent.Colors : SelfUITheme.Current.Colors;
        return new TextBlock
        {
            Text = value,
            FontSize = size,
            TextWrapping = TextWrapping.Wrap,
            Foreground = size <= 13 ? palette.MutedBrush : palette.InkBrush,
        };
    }

    private void HitArea(Func<FrameworkElement?> target, Action action, Func<bool>? allowed = null) =>
        targets.Add(new Hit(target, action, allowed ?? (() => true)));

    private SelfUIButton Button(string caption, Action action, SelfUIButtonVariant variant = SelfUIButtonVariant.Secondary, bool enabled = true, SelfUIControlSize size = SelfUIControlSize.Default)
    {
        var button = new SelfUIButton { Text = caption, Variant = variant, Size = size, IsEnabled = enabled, HorizontalAlignment = HorizontalAlignment.Left };
        button.Clicked += (_, _) => action();
        HitArea(() => button, action, () => button.IsEnabled);
        return button;
    }

    private void ButtonFixture()
    {
        var panel = new StackPanel { Spacing = 14, Padding = new Thickness(28) };
        var active = Text("当前：primary / default", 12);
        void Select(string variant, string size = "default") => active.Text = $"当前：{variant} / {size}";
        var top = Button("保存更改", () => Select("primary"), SelfUIButtonVariant.Primary);
        panel.Children.Add(top);
        panel.Children.Add(active);
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
        row.Children.Add(Button("主操作", () => Select("primary"), SelfUIButtonVariant.Primary));
        row.Children.Add(Button("次操作", () => Select("secondary")));
        row.Children.Add(Button("幽灵按钮", () => Select("ghost"), SelfUIButtonVariant.Ghost));
        row.Children.Add(Button("危险操作", () => Select("danger"), SelfUIButtonVariant.Danger));
        panel.Children.Add(row);
        var sizes = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
        sizes.Children.Add(Button("小尺寸", () => Select("secondary", "small"), size: SelfUIControlSize.Small));
        sizes.Children.Add(Button("大尺寸", () => Select("secondary", "large"), size: SelfUIControlSize.Large));
        var iconBtn = new SelfUIButton { Text = "添加", LeadingIcon = SelfUIIconKind.Plus, IconOnly = true };
        iconBtn.Clicked += (_, _) => Select("secondary", "icon");
        HitArea(() => iconBtn, () => Select("secondary", "icon"));
        sizes.Children.Add(iconBtn);
        panel.Children.Add(sizes);
        Root.Child = panel;
    }

    private void SignInFixture()
    {
        if (!signInInitialized)
        {
            signInInitialized = true;
            if (stateId == "signed-in") authenticated = true;
        }
        targets.Clear();
        editor = null;
        feedback = null;
        var body = new StackPanel { Spacing = 12, MinWidth = 320 };
        if (authenticated)
        {
            body.Children.Add(Text("登录已在本地完成，没有建立真实会话。"));
            body.Children.Add(Button("返回登录", () => { authenticated = false; SignInFixture(); }));
        }
        else
        {
            username = new SelfUITextField { Label = "用户名" };
            password = new SelfUIPasswordInput { Label = "密码" };
            body.Children.Add(username);
            body.Children.Add(password);
            HitArea(() => Descendant<TextBox>(username), () => Focus(Descendant<TextBox>(username)));
            HitArea(() => Descendant<PasswordBox>(password), () => Focus(Descendant<PasswordBox>(password)));
            var login = Button("登录", Submit, SelfUIButtonVariant.Primary);
            login.HorizontalAlignment = HorizontalAlignment.Stretch;
            body.Children.Add(login);
            body.Children.Add(new SelfUIAuthDivider { Label = "或" });
            var toggleError = Button("切换错误状态", () =>
            {
                if (feedback?.Children.Count == 0) Submit();
                else feedback?.Children.Clear();
            }, SelfUIButtonVariant.Ghost);
            toggleError.HorizontalAlignment = HorizontalAlignment.Stretch;
            body.Children.Add(toggleError);
            feedback = new StackPanel { Spacing = 8 };
            body.Children.Add(feedback);
        }
        Root.Child = new SelfUIAuthLayout
        {
            BrandName = "Example",
            Title = authenticated ? "已登录演示工作区" : "登录 Example",
            Subtitle = "本地演示，不创建真实会话或发起认证请求。",
            Body = body,
        };
        if (stateId == "error" && !authenticated && feedback?.Children.Count == 0)
        {
            Submit();
        }
    }

    private void Submit()
    {
        if (feedback is null || username is null || password is null) return;
        authenticated = username.Text == "demo" && password.Value == "selfui";
        if (authenticated) { SignInFixture(); return; }
        if (feedback.Children.Count != 0) return;
        var error = new SelfUIAuthError { Message = "身份服务暂不可用，可重试或使用本地密码。" };
        void Retry()
        {
            targets.RemoveAll(hit => ReferenceEquals(hit.Area(), Descendant<Microsoft.UI.Xaml.Controls.Button>(error)));
            feedback.Children.Clear();
        }
        error.PasswordLoginRequested += (_, _) => Retry();
        error.RetryRequested += (_, _) => Retry();
        feedback.Children.Add(error);
        HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(error), Retry, () => error.IsLoaded);
    }

    private void Focus(Control? element)
    {
        editor = element;
        element?.Focus(FocusState.Programmatic);
        if (element is TextBox text) text.Select(text.Text.Length, 0);
    }

    private static T? Descendant<T>(DependencyObject? parent) where T : FrameworkElement
    {
        if (parent is T match) return match;
        if (parent is null) return null;
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(parent); i++)
            if (Descendant<T>(VisualTreeHelper.GetChild(parent, i)) is { } child) return child;
        return null;
    }

    internal void Input(JsonElement input)
    {
        static string? String(JsonElement obj, string key) => obj.TryGetProperty(key, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
        if (input.ValueKind != JsonValueKind.Object) return;
        var type = String(input, "type");
        if (type == "pointer")
        {
            var phase = String(input, "phase");
            if (phase == "cancel") { pressed = null; examplePressed = null; ClearPopupPointer(); scrollGesture = null; return; }
            if (phase is not ("down" or "move" or "up") || !input.TryGetProperty("x", out var px) || !input.TryGetProperty("y", out var py) ||
                px.ValueKind != JsonValueKind.Number || py.ValueKind != JsonValueKind.Number ||
                !px.TryGetDouble(out var x) || !py.TryGetDouble(out var y) || !double.IsFinite(x) || !double.IsFinite(y) ||
                x is < 0 or > 1 || y is < 0 or > 1) return;
            var p = new Point(x * SceneWidth, y * SceneHeight);
            if (RouteScrollPointer(phase, p)) return;
            if (phase == "move" || RoutePopupPointer(phase, p)) return;
            var hit = targets.LastOrDefault(target => target.Enabled() && target.Area() is { IsLoaded: true, Visibility: Visibility.Visible } element &&
                element.TransformToVisual(Root).TransformBounds(new Rect(0, 0, element.ActualWidth, element.ActualHeight)).Contains(p));
            if (exampleRoot != null && hit == null && pressed == null) { if (phase == "up") SetExampleRange(p); RouteExamplePointer(phase, p); return; }
            if (phase == "down") pressed = hit;
            else { var selected = pressed; pressed = null; if (hit is not null && ReferenceEquals(hit, selected)) hit.Invoke(); }
        }
        else if (!authenticated && type is "text" or "key")
        {
            var key = type == "key" ? String(input, "key") : null;
            var text = type == "text" ? String(input, "text") : null;
            if (key == "Enter" && OpenPopups().Count == 0)
            {
                if (fixture == "sign-in") Submit();
                else enterAction?.Invoke();
                return;
            }
            if (text is not null && (text.Length is < 1 or > 128 || text.Any(char.IsControl))) return;
            if (!EditorInActiveSurface()) return;
            if (editor is TextBox field)
            {
                var start = field.SelectionStart;
                var size = field.SelectionLength;
                if (key == "ArrowLeft") { field.Select(Math.Max(0, start - 1), 0); return; }
                if (key == "ArrowRight") { field.Select(Math.Min(field.Text.Length, start + size + 1), 0); return; }
                if (key == "Backspace" && size == 0 && start > 0)
                {
                    var previous = PreviousCharacter(field.Text, start);
                    field.Select(previous, start - previous);
                    size = start - previous;
                }
                if (key == "Backspace" || (text is not null && field.Text.Length - size + text.Length <= 128))
                    field.SelectedText = text ?? "";
            }
            else if (editor is PasswordBox secret)
            {
                if (key == "Backspace" && secret.Password.Length > 0) secret.Password = secret.Password[..PreviousCharacter(secret.Password, secret.Password.Length)];
                else if (text is not null && secret.Password.Length + text.Length <= 128) secret.Password += text;
            }
        }
    }

    private static int PreviousCharacter(string value, int end) => StringInfo.ParseCombiningCharacters(value[..end]).Last();
}
