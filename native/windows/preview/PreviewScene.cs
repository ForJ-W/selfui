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
    internal const int Width = 480;
    internal const int Height = 848;
    internal const int DesktopWidth = 1160;
    internal const int DesktopHeight = 720;
    private static readonly HashSet<string> DesktopWideFixtures =
    [
        "chat",
        "sign-in",
        "auth-settings",
        "account-settings",
        "app-shell",
        "chat-workspace",
        "data-workspace",
        "resource-workspace",
        "resource-browser-layout",
    ];

    internal static (int Width, int Height) SizeFor(string fixture) =>
        DesktopWideFixtures.Contains(fixture) ? (DesktopWidth, DesktopHeight) : (Width, Height);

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
    private SelfUITextField? visiblePassword;
    private SelfUIButton? showPassword;
    private StackPanel? feedback;
    private bool showing;
    private bool authenticated;

    internal Border Root { get; }
    private sealed record Hit(Func<FrameworkElement?> Area, Action Invoke, Func<bool> Enabled);

    internal PreviewScene(string fixture, bool darkTheme = false, string stateId = "default")
    {
        this.fixture = fixture;
        this.stateId = stateId;
        (SceneWidth, SceneHeight) = SizeFor(fixture);
        PreviewThemes.Apply(darkTheme);
        Root = new Border
        {
            Width = SceneWidth,
            Height = SceneHeight,
            RequestedTheme = darkTheme ? ElementTheme.Dark : ElementTheme.Light,
            Background = SelfUITheme.Current.Colors.CanvasBrush,
        };
        switch (fixture)
        {
            case "button": ButtonFixture(); break;
            case "sign-in": SignInFixture(); break;
            default: CatalogueFixture(); break;
        }
    }

    private static TextBlock Text(string value, double size = 16) => new()
    {
        Text = value, FontSize = size, TextWrapping = TextWrapping.Wrap,
        Foreground = SelfUITheme.Current.Colors.InkBrush,
    };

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
        var panel = new StackPanel { Spacing = 12, Padding = new Thickness(24) };
        var active = Text("当前：primary / default", 13);
        active.Foreground = SelfUITheme.Current.Colors.MutedBrush;
        void Select(string variant, string size = "default") => active.Text = $"当前：{variant} / {size}";
        var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
        row.Children.Add(Button("主操作", () => Select("primary"), SelfUIButtonVariant.Primary));
        row.Children.Add(Button("次操作", () => Select("secondary")));
        row.Children.Add(Button("幽灵按钮", () => Select("ghost"), SelfUIButtonVariant.Ghost));
        row.Children.Add(Button("危险操作", () => Select("danger"), SelfUIButtonVariant.Danger));
        panel.Children.Add(row);
        var sizes = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
        sizes.Children.Add(Button("小尺寸", () => Select("secondary", "small"), size: SelfUIControlSize.Small));
        sizes.Children.Add(Button("大尺寸", () => Select("secondary", "large"), size: SelfUIControlSize.Large));
        sizes.Children.Add(Button("已禁用", () => { }, enabled: false));
        panel.Children.Add(sizes);
        panel.Children.Add(active);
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
            body.Children.Add(Button("返回登录", () => { authenticated = showing = false; SignInFixture(); }));
        }
        else
        {
            body.Children.Add(Text("本地演示，不创建真实会话或发起认证请求。", 14));
            username = new SelfUITextField { Label = "用户名", Text = "demo", IsRequired = true };
            password = new SelfUIPasswordInput { Label = "密码 *" };
            visiblePassword = new SelfUITextField { Label = "密码", IsRequired = true, Visibility = Visibility.Collapsed };
            body.Children.Add(username);
            body.Children.Add(password);
            body.Children.Add(visiblePassword);
            HitArea(() => Descendant<TextBox>(username), () => Focus(Descendant<TextBox>(username)));
            HitArea(() => Descendant<PasswordBox>(password), () => Focus(Descendant<PasswordBox>(password)), () => !showing);
            HitArea(() => Descendant<TextBox>(visiblePassword), () => Focus(Descendant<TextBox>(visiblePassword)), () => showing);
            var login = Button("登录", Submit, SelfUIButtonVariant.Primary);
            login.HorizontalAlignment = HorizontalAlignment.Stretch;
            body.Children.Add(login);
            body.Children.Add(new SelfUIAuthDivider { Label = "或" });
            var secondaryActions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
            showPassword = Button("显示密码", TogglePassword, SelfUIButtonVariant.Ghost);
            var sso = Button("使用 OIDC 单点登录", () =>
            {
                authenticated = true;
                SignInFixture();
            });
            secondaryActions.Children.Add(sso);
            secondaryActions.Children.Add(showPassword);
            body.Children.Add(secondaryActions);
            feedback = new StackPanel { Spacing = 6 };
            body.Children.Add(feedback);
        }
        Root.Child = new SelfUIAuthLayout
        {
            Title = authenticated ? "已登录演示工作区" : "登录 Example",
            Subtitle = "SelfUI · Windows 原生认证",
            Body = body,
            Footer = Text("支持密码登录与统一 OIDC 身份源跳转", 12),
        };
        if (stateId == "error" && !authenticated && feedback?.Children.Count == 0)
        {
            Submit();
        }
    }

    private void TogglePassword()
    {
        if (visiblePassword is null || password is null || showPassword is null) return;
        if (showing) password.Value = visiblePassword.Text;
        else visiblePassword.Text = password.Value;
        showing = !showing;
        visiblePassword.Visibility = showing ? Visibility.Visible : Visibility.Collapsed;
        password.Visibility = showing ? Visibility.Collapsed : Visibility.Visible;
        showPassword.Text = showing ? "隐藏密码" : "显示密码";
        editor = null;
    }

    private void Submit()
    {
        if (feedback is null || username is null || password is null || visiblePassword is null) return;
        authenticated = username.Text == "demo" && (showing ? visiblePassword.Text : password.Value) == "selfui";
        if (authenticated) { SignInFixture(); return; }
        if (feedback.Children.Count != 0) return;
        var error = new SelfUIAuthError { Message = "请检查演示用户名和密码。" };
        feedback.Children.Add(new SelfUIAuthDivider { Label = "本地反馈" });
        feedback.Children.Add(error);
        void Retry()
        {
            targets.RemoveAll(hit => ReferenceEquals(hit.Area(), Descendant<Microsoft.UI.Xaml.Controls.Button>(error)));
            feedback.Children.Clear();
        }
        error.RetryRequested += (_, _) => Retry();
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
