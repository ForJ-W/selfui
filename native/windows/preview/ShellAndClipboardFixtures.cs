using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void ClipboardFixture(StackPanel panel)
    {
        var status = Text("尚未复制。内容只会复制到当前演示，不会写入系统剪贴板。");
        void Copy(string value) => status.Text = $"已复制到当前演示：\n{value}";
        if (fixture == "copy-value")
        {
            var first = new SelfUICopyValue { Label = "复制链接", Value = "https://example.com/docs", OnCopy = Copy };
            var second = new SelfUICopyValue { Label = "复制", Value = "ONE_TIME_TOKEN_DEMO_7J5H3K2M", Secret = true, OnCopy = Copy };
            panel.Children.Add(first);
            panel.Children.Add(second);
            panel.Children.Add(status);
            NativeClick(() => Descendant<ButtonBase>(first));
            return;
        }
        var code = new SelfUICodeBlock
        {
            LanguageLabel = "TSX",
            Code = "export function Example() {\n  return <Button variant=\"primary\">保存</Button>;\n}",
            OnCopy = Copy,
        };
        panel.Children.Add(code);
        panel.Children.Add(status);
        NativeClick(() => Descendant<ButtonBase>(code));
    }

    private void NativeClick(Func<Control?> target) => HitArea(target, () =>
    {
        if (target() is { IsEnabled: true } control) InvokeXamlControl(control);
    }, () => target()?.IsEnabled == true);

    private void AppShellFixture()
    {
        var activeRoute = stateId == "members" ? "members" : "overview";
        var navFeedback = "";
        (string Id, string Label, Action Select)[] navSpecs = [];

        void SelectRoute(string route, string label)
        {
            activeRoute = route;
            navFeedback = "";
            RenderShell();
        }

        void RenderShell()
        {
            var currentLabel = activeRoute switch
            {
                "members" => "成员",
                "settings" => "设置",
                _ => "概览",
            };
            var headerTitle = activeRoute switch
            {
                "members" => "成员管理",
                "settings" => "工作区设置",
                _ => "工作区概览",
            };
            var header = new SelfUIPageHeader
            {
                Title = headerTitle,
                Subtitle = "AppShell 只接收导航、账户和退出回调。",
            };
            var navDisplay = string.IsNullOrEmpty(navFeedback) ? currentLabel : $"{currentLabel} · {navFeedback}";
            var kv = new SelfUIKeyValue
            {
                Items =
                {
                    new("当前用户", "Example User (维护者)"),
                    new("当前导航", navDisplay),
                },
            };
            var card = new SelfUICard
            {
                Title = "应用内容",
                Description = "主体 children 仍由宿主页面提供。",
                Status = new SelfUIBadge { Text = "运行正常", Tone = SelfUITone.Success },
                Body = kv,
            };
            var body = new StackPanel { Spacing = 16, Children = { header, card } };
            var shell = new SelfUIAppShell
            {
                Title = "Example",
                Subtitle = "工作区概览",
                Account = new("Example User", "本地演示", "维护者", OnSelect: () => { navFeedback = "Example User · 维护者"; RenderShell(); }),
                Actions = Button("退出登录", () => { navFeedback = "已触发退出回调（本地演示）"; RenderShell(); }, SelfUIButtonVariant.Ghost, size: SelfUIControlSize.Small),
                Body = body,
            };
            foreach (var spec in navSpecs)
            {
                shell.Navigation.Add(new(spec.Id, spec.Label, Selected: activeRoute == spec.Id, OnSelect: spec.Select));
            }
            Root.Child = shell;
            if (shell.Actions is not null)
            {
                shell.Actions.VerticalAlignment = VerticalAlignment.Center;
            }
        }

        navSpecs =
        [
            ("overview", "概览", () => SelectRoute("overview", "概览")),
            ("members", "成员", () => SelectRoute("members", "成员")),
            ("settings", "设置", () => SelectRoute("settings", "设置")),
        ];
        RenderShell();
        foreach (var spec in navSpecs)
        {
            var entry = spec;
            Button? Target() => Descendants<Button>(Root)
                .FirstOrDefault(row => Equals(row.Tag, entry.Id));
            HitArea(Target, () =>
            {
                if (Target() is not { IsEnabled: true }) return;
                entry.Select();
            }, () => Target()?.IsEnabled == true);
        }
    }
}
