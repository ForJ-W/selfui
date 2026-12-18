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
        FrameworkElement control = fixture == "copy-value"
            ? new SelfUICopyValue { Value = "selfui-demo:release-024", OnCopy = Copy }
            : new SelfUICodeBlock { LanguageLabel = "JavaScript", Code = "const release = {\n  version: \"2.4\", ready: true\n};", OnCopy = Copy };
        panel.Children.Add(control);
        panel.Children.Add(status);
        NativeClick(() => Descendant<ButtonBase>(control));
    }

    private void NativeClick(Func<Control?> target) => HitArea(target, () =>
    {
        if (target() is { IsEnabled: true } control) InvokeXamlControl(control);
    }, () => target()?.IsEnabled == true);

    private void AppShellFixture()
    {
        var membersView = stateId == "members";
        var title = Text(membersView ? "发布记录" : "项目概览", 24);
        var detail = Text(membersView ? "Ada · 维护者 · 本地演示" : "当前工作区有 3 条演示记录。");
        var body = new StackPanel { Spacing = 12, Children = { title, detail } };
        void ChangePage(string route)
        {
            title.Text = route == "overview" ? "项目概览" : "发布记录";
            detail.Text = route == "overview" ? "当前工作区有 3 条演示记录。" : "版本 2.4 · 审核通过 · 演示数据";
        }
        var shell = new SelfUIAppShell
        {
            Title = "发布工作区", Subtitle = "SelfUI / Windows · AppShell",
            PaneDisplayMode = NavigationViewPaneDisplayMode.Top,
            Body = body,
            Actions = Button("演示账号", () => detail.Text = "Ada · 维护者 · 本地演示", SelfUIButtonVariant.Ghost),
            Navigation = {
                new("overview", "项目", Selected: !membersView, OnSelect: () => ChangePage("overview")),
                new("releases", "发布", Selected: membersView, OnSelect: () => ChangePage("releases")),
                new("settings", "设置", Disabled: true),
            },
        };
        Root.Child = shell;
        // Work against the fixture's own native navigation items only. Its
        // automation reports selection, but the ItemInvoked callback is a tap.
        foreach (var entry in shell.Navigation.Where(item => !item.Disabled))
        {
            NavigationViewItem? Target() => Descendants<NavigationViewItem>(shell)
                .FirstOrDefault(row => Equals(row.Tag, entry.Id));
            HitArea(Target, () =>
            {
                if (Descendant<NavigationView>(shell) is not { } view || Target() is not { IsEnabled: true } row) return;
                view.SelectedItem = row;
                entry.OnSelect?.Invoke();
            }, () => Target()?.IsEnabled == true);
        }
    }
}
