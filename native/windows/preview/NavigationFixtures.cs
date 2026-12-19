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
                    Label = "通知方式",
                    Required = true,
                    Description = "可以选择多种渠道。",
                    Options =
                    {
                        new("email", "邮件", "发送到账户当前邮箱。"),
                        new("webhook", "Webhook", "推送到自定义 HTTPS 地址。"),
                        new("sms", "短信", Disabled: true),
                    },
                };
                checks.SelectedValues.Add("email");
                if (stateId == "multi") checks.SelectedValues.Add("webhook");
                foreach (var label in new[] { "邮件", "Webhook" })
                {
                    CheckBox? Choice() => Descendants<CheckBox>(checks).FirstOrDefault(check => Equals(check.Content, label));
                    HitArea(Choice, () => { if (Choice() is { IsEnabled: true } check) check.IsChecked = check.IsChecked != true; }, () => Choice()?.IsEnabled == true);
                }
                local.Child = checks;
                return;
            case "breadcrumbs":
                SelfUIBreadcrumbs? breadcrumbs = null;
                void Crumb(bool root)
                {
                    var next = new SelfUIBreadcrumbs();
                    if (root)
                    {
                        next.Items.Add(new("资源"));
                    }
                    else
                    {
                        next.Items.Add(new("资源", () => Crumb(true)));
                        next.Items.Add(new("当前目录"));
                    }
                    status.Text = root ? "已返回根目录" : "当前目录";
                    status.Visibility = Visibility.Visible;
                    local.Child = breadcrumbs = next;
                }
                Crumb(false);
                HitArea(() => Descendant<HyperlinkButton>(breadcrumbs), () => Crumb(true));
                break;
            case "pagination":
                SelfUIPagination? paginator = null;
                void Page(int page)
                {
                    local.Child = paginator = new SelfUIPagination
                    {
                        Page = page,
                        PageCount = 12,
                        PageSize = 10,
                        TotalItems = 118,
                        PageSizeOptions = { 10, 25, 50 },
                    };
                    paginator.PageChanged += (_, _) => Page(paginator.Page);
                }
                Page(stateId == "page-3" ? 3 : 2);
                HitArea(() => CaptionButton(paginator!, "上一页"), () => Page(paginator!.Page - 1), () => paginator!.Page > 1);
                HitArea(() => CaptionButton(paginator!, "下一页"), () => Page(paginator!.Page + 1), () => paginator!.Page < 12);
                return;
            case "nav-group":
                status.Text = "整行都能展开收起；进入「基础组件」这一层的是面板第一行。";
                var navLinks = new StackPanel { Spacing = 4 };
                foreach (var name in new[] { "概览", "成员", "设置" })
                {
                    var link = new HyperlinkButton { Content = name, Padding = new Thickness(4, 2, 4, 2) };
                    link.Click += (_, _) => status.Text = $"选择了 {name}";
                    navLinks.Children.Add(link);
                }
                var nav = new SelfUINavGroup
                {
                    Title = "基础组件",
                    Meta = "@selfui/core",
                    Count = 3,
                    OverviewLabel = "查看全部分类",
                    IsExpanded = stateId != "collapsed",
                    Child = navLinks,
                };
                ButtonBase? Header() => Descendants<ButtonBase>(Descendant<Expander>(nav)).FirstOrDefault(control => control.Name == "ExpanderHeader");
                HitArea(Header, () => { if (Descendant<Expander>(nav) is { } expander) expander.IsExpanded = !expander.IsExpanded; });
                local.Child = nav;
                break;
            case "segmented-control":
                var segInitial = stateId == "active" ? "active" : "details";
                var segmented = new SelfUISegmentedControl
                {
                    SelectedValue = segInitial,
                    Label = "资源状态",
                    HideLabel = true,
                    Options =
                    {
                        new("details", "全部"),
                        new("active", "有效"),
                        new("disabled", "不可用", Disabled: true),
                    },
                };
                for (var i = 0; i < segmented.Options.Count; i++)
                {
                    var index = i;
                    HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(segmented).ElementAtOrDefault(index), () => { if (Descendants<Microsoft.UI.Xaml.Controls.Button>(segmented).ElementAtOrDefault(index) is { } btn) InvokeXamlControl(btn); });
                }
                local.Child = segmented;
                return;
            case "tabs":
                var tabInitial = stateId == "access" ? "access" : "details";
                SelfUITabs? tabs = null;
                FrameworkElement TabPanelFor(string activeTab) => activeTab == "details"
                    ? new SelfUIKeyValue { Items = { new("标识", "resource-01"), new("状态", "正常", BadgeTone: SelfUITone.Success, BadgeDot: true) } }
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
                    Items =
                    {
                        new("gateway", "API 网关", "ap-southeast-1", "运行中", null, null, SelfUITone.Success, "公开入口", SelfUITone.Info, StatusDot: true, ActionLabel: "管理", HideAvatar: true),
                        new("db", "主数据库", "8 vCPU · 32 GB", "维护中", null, null, SelfUITone.Warning, "内部", SelfUITone.Neutral, StatusDot: true, ActionLabel: "查看", HideAvatar: true),
                        new("storage", "对象存储", "1.8 TB / 5 TB", "同步中", null, null, SelfUITone.Info, "归档", SelfUITone.Neutral, StatusDot: true, ActionLabel: "详情", HideAvatar: true),
                    },
                };
                for (var i = 0; i < resources.Items.Count; i++)
                {
                    var index = i;
                    HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(resources).ElementAtOrDefault(index), () => { });
                }
                local.Child = resources;
                return;
            case "page-transition":
                var next = stateId == "step-2";
                FrameworkElement RouteCard()
                {
                    var colors = SelfUITheme.Current.Colors;
                    var grad = new LinearGradientBrush
                    {
                        StartPoint = new Windows.Foundation.Point(1, 0),
                        EndPoint = new Windows.Foundation.Point(0.45, 0.75),
                    };
                    grad.GradientStops.Add(new GradientStop { Color = colors.AccentSoft, Offset = 0 });
                    grad.GradientStops.Add(new GradientStop { Color = colors.Surface, Offset = 1 });
                    var heading = Text("页面内容已切换", 16);
                    heading.FontWeight = Microsoft.UI.Text.FontWeights.SemiBold;
                    var card = new Border
                    {
                        Width = 600,
                        HorizontalAlignment = HorizontalAlignment.Left,
                        MinHeight = 132,
                        Padding = new Thickness(22),
                        CornerRadius = new CornerRadius(12),
                        Background = grad,
                        BorderBrush = colors.LineBrush,
                        BorderThickness = new Thickness(1),
                        Shadow = new ThemeShadow(),
                        Translation = new System.Numerics.Vector3(0, 0, 16),
                        Child = new StackPanel
                        {
                            Spacing = 6,
                            VerticalAlignment = VerticalAlignment.Center,
                            Children =
                            {
                                new SelfUIBadge { Text = next ? "第 2 次进入" : "第 1 次进入", Tone = SelfUITone.Info },
                                heading,
                                Text("transitionKey 变化时只重放视觉过渡，不接管路由状态。"),
                            },
                        },
                    };
                    return card;
                }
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
                panel.Children.Insert(panel.Children.IndexOf(local), Text("点击后子组件会抛出渲染错误，由 ErrorBoundary 显示恢复界面。"));
                if (stateId != "failed")
                {
                    panel.Children.Add(Button("触发渲染错误", () => SetFailed(true), SelfUIButtonVariant.Danger));
                }
                return;
            default:
                throw new InvalidOperationException("Unrecognized preview fixture");
        }
        if (!string.IsNullOrEmpty(status.Text)) panel.Children.Add(status);
    }
}
