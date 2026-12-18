using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private static IEnumerable<T> Descendants<T>(DependencyObject? node) where T : FrameworkElement
    {
        if (node is null) yield break;
        if (node is T typed) yield return typed;
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(node); i++)
            foreach (var child in Descendants<T>(VisualTreeHelper.GetChild(node, i))) yield return child;
    }

    private void NavigationFixture(StackPanel panel, Border local)
    {
        var status = Text("");
        switch (fixture)
        {
            case "checkbox-group":
                var checks = new SelfUICheckboxGroup
                {
                    Label = "同步范围", Description = "只更改本次演示的选项。",
                    Options = { new("alpha", "项目说明"), new("beta", "变更历史"), new("locked", "系统日志", Disabled: true) },
                };
                checks.SelectedValues.Add("alpha");
                if (stateId == "multi") checks.SelectedValues.Add("beta");
                status.Text = $"已选择 {checks.SelectedValues.Count} 项";
                checks.SelectionChanged += (_, _) => status.Text = $"已选择 {checks.SelectedValues.Count} 项";
                foreach (var label in new[] { "项目说明", "变更历史" })
                {
                    CheckBox? Choice() => Descendants<CheckBox>(checks).FirstOrDefault(check => Equals(check.Content, label));
                    HitArea(Choice, () => { if (Choice() is { IsEnabled: true } check) check.IsChecked = check.IsChecked != true; }, () => Choice()?.IsEnabled == true);
                }
                local.Child = checks;
                break;
            case "breadcrumbs":
                SelfUIBreadcrumbs? breadcrumbs = null;
                void Crumb(bool root)
                {
                    var next = new SelfUIBreadcrumbs();
                    if (root)
                    {
                        next.Items.Add(new("工作区"));
                    }
                    else
                    {
                        next.Items.Add(new("工作区", () => Crumb(true)));
                        next.Items.Add(new("设计系统", () => Crumb(true)));
                        next.Items.Add(new("基础组件"));
                    }
                    local.Child = breadcrumbs = next;
                }
                Crumb(false);
                HitArea(() => Descendant<HyperlinkButton>(breadcrumbs), () => Crumb(true));
                return;
            case "pagination":
                SelfUIPagination? paginator = null;
                void Page(int page)
                {
                    local.Child = paginator = new SelfUIPagination { Page = page, PageCount = 12, Summary = $"共 118 条 · 第 {page} / 12 页" };
                    paginator.PageChanged += (_, _) => Page(paginator.Page);
                }
                Page(stateId == "page-3" ? 3 : 2);
                HitArea(() => CaptionButton(paginator!, "上一页"), () => Page(paginator!.Page - 1), () => paginator!.Page > 1);
                HitArea(() => CaptionButton(paginator!, "下一页"), () => Page(paginator!.Page + 1), () => paginator!.Page < 12);
                return;
            case "nav-group":
                status.Text = "当前：概览";
                var nav = new SelfUINavGroup
                {
                    Title = "工作区", IsExpanded = stateId != "collapsed", Child = RowOf(Button("概览", () => status.Text = "当前：概览"), Button("详情", () => status.Text = "当前：详情")),
                };
                ButtonBase? Header() => Descendants<ButtonBase>(Descendant<Expander>(nav)).FirstOrDefault(control => control.Name == "ExpanderHeader");
                HitArea(Header, () => { if (Descendant<Expander>(nav) is { } expander) expander.IsExpanded = !expander.IsExpanded; });
                local.Child = nav;
                break;
            case "segmented-control":
                var segInitial = stateId == "active" ? "beta" : "alpha";
                var segmented = new SelfUISegmentedControl { SelectedValue = segInitial, Label = "显示模式", Options = { new("alpha", "概览"), new("beta", "代码"), new("gamma", "属性") } };
                status.Text = $"当前：{(segInitial == "beta" ? "代码" : "概览")}";
                segmented.ValueChanged += (_, _) => status.Text = $"当前：{(segmented.SelectedValue switch { "beta" => "代码", "gamma" => "属性", _ => "概览" })}";
                for (var i = 0; i < segmented.Options.Count; i++)
                {
                    var index = i;
                    HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(segmented).ElementAtOrDefault(index), () => { if (Descendants<Microsoft.UI.Xaml.Controls.Button>(segmented).ElementAtOrDefault(index) is { } btn) InvokeXamlControl(btn); });
                }
                local.Child = segmented;
                break;
            case "tabs":
                var tabInitial = stateId == "access" ? "access" : "details";
                SelfUITabs? tabs = null;
                FrameworkElement TabPanelFor(string activeTab) => activeTab == "details"
                    ? new SelfUIKeyValue { Items = { new("标识", "resource-01"), new("状态", "正常") } }
                    : new SelfUICopyValue { Value = "https://example.com/resource-01", Label = "复制链接" };
                tabs = new SelfUITabs
                {
                    SelectedValue = tabInitial,
                    Tabs = { new("details", "详情"), new("access", "访问") },
                    Panel = TabPanelFor(tabInitial),
                };
                tabs.ValueChanged += (_, _) => tabs.Panel = TabPanelFor(tabs.SelectedValue);
                for (var i = 0; i < 2; i++)
                {
                    var index = i;
                    HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(tabs).ElementAtOrDefault(index), () => { if (Descendants<Microsoft.UI.Xaml.Controls.Button>(tabs).ElementAtOrDefault(index) is { } btn) InvokeXamlControl(btn); });
                }
                local.Child = tabs;
                return;
            case "resource-list":
                var resources = new SelfUIResourceList
                {
                    Items = { new("alpha", "设计规范", "公共组件资料", "12 KB"), new("beta", "部署记录", "只读演示报告", "8 KB") },
                };
                void Select(SelfUIResourceItem item) => status.Text = $"已选择：{item.Title}";
                resources.ItemInvoked += (_, item) => Select(item);
                Select(resources.Items[0]);
                for (var i = 0; i < resources.Items.Count; i++)
                {
                    var index = i;
                    HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(resources).ElementAtOrDefault(index), () => Select(resources.Items[index]));
                }
                local.Child = resources;
                break;
            case "page-transition":
                var next = stateId == "step-2";
                FrameworkElement RouteCard() => new SelfUISurface
                {
                    Child = new StackPanel
                    {
                        Spacing = 6,
                        Children =
                        {
                            new SelfUIBadge { Text = next ? "第 2 次进入" : "第 1 次进入", Tone = SelfUITone.Info },
                            Text("页面内容已切换", 15),
                            Text("transitionKey 变化时只重放视觉过渡，不接管路由状态。"),
                        },
                    },
                };
                void Transition() => local.Child = new SelfUIPageTransition { TransitionKey = next ? "step-2" : "step-1", Child = RouteCard() };
                Transition();
                panel.Children.Insert(panel.Children.IndexOf(local), Button("播放切换动画", () => { next = !next; Transition(); }, SelfUIButtonVariant.Primary));
                return;
            case "error-boundary":
                SelfUIErrorBoundary? boundary = null;
                void SetFailed(bool failed)
                {
                    boundary = new SelfUIErrorBoundary
                    {
                        Failed = failed,
                        Body = new SelfUITextField { Label = "安全内容", Text = "子组件渲染正常", IsReadOnly = true },
                    };
                    boundary.RetryRequested += (_, _) => SetFailed(false);
                    local.Child = boundary;
                }
                SetFailed(stateId == "failed");
                HitArea(() => CaptionButton(boundary!, "重新加载"), () => SetFailed(false));
                if (stateId != "failed")
                {
                    panel.Children.Add(Button("触发渲染错误", () => SetFailed(true), SelfUIButtonVariant.Danger));
                }
                return;
            default:
                throw new InvalidOperationException("Unrecognized preview fixture");
        }
        panel.Children.Add(status);
    }
}
