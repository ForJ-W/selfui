using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void ClipboardFixture(StackPanel panel)
    {
        if (fixture == "copy-value")
        {
            var first = new SelfUICopyValue { Label = "复制链接", Value = "https://example.com/docs" };
            var second = new SelfUICopyValue { Label = "复制", Value = "ONE_TIME_TOKEN_DEMO_7J5H3K2M", Secret = true };
            panel.Children.Add(new StackPanel
            {
                Spacing = 12,
                MaxWidth = 700,
                HorizontalAlignment = HorizontalAlignment.Left,
                Children = { first, second },
            });
            NativeClick(() => Descendant<ButtonBase>(first));
            return;
        }
        var code = new SelfUICodeBlock
        {
            Filename = "src/Example.tsx",
            LanguageLabel = "TSX",
            CustomActionLabel = "在编辑器中打开",
            Code = "export function Example() {\n  return <Button variant=\"primary\">保存</Button>;\n}",
        };
        panel.Children.Add(code);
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
            var header = new SelfUIPageHeader
            {
                Title = "工作区概览",
                Subtitle = "AppShell 只接收导航、账户和退出回调。",
            };
            var navDisplay = string.IsNullOrEmpty(navFeedback) ? currentLabel : $"{currentLabel} · {navFeedback}";
            var kv = new SelfUIKeyValue
            {
                Items =
                {
                    new("当前用户", "Example User"),
                    new("导航状态", navDisplay),
                },
            };
            var cardBody = new StackPanel
            {
                Spacing = 8,
                Children =
                {
                    new SelfUIBadge { Text = "运行正常", Tone = SelfUITone.Success, Dot = true, HorizontalAlignment = HorizontalAlignment.Left },
                    new TextBlock { Text = "应用内容", FontSize = 15, FontWeight = Microsoft.UI.Text.FontWeights.SemiBold, Foreground = SelfUITheme.Current.Colors.InkBrush },
                    Text("主体 children 仍由宿主页面提供。", 13),
                },
            };
            var card = new SelfUICard { Body = cardBody };
            var columns = new Grid { ColumnSpacing = 20 };
            columns.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            columns.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(280) });
            columns.Children.Add(card);
            Grid.SetColumn(kv, 1);
            columns.Children.Add(kv);
            var body = new StackPanel { Spacing = 16, Children = { header, columns } };
            var shell = new SelfUIAppShell
            {
                Title = "Example",
                Account = new("Example User", OnSelect: () => { navFeedback = "Example User"; RenderShell(); }, OnSignOut: () => { navFeedback = "示例退出完成"; RenderShell(); }),
                Body = body,
            };
            foreach (var spec in navSpecs)
            {
                var icon = spec.Id switch
                {
                    "members" => SelfUIIconKind.Users,
                    "settings" => SelfUIIconKind.Settings,
                    _ => SelfUIIconKind.LayoutDashboard,
                };
                shell.Navigation.Add(new(spec.Id, spec.Label, Selected: activeRoute == spec.Id, OnSelect: spec.Select, Icon: icon));
            }
            Root.Child = shell;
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
