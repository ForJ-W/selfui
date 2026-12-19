using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void AuthLayoutFixture()
    {
        var status = Text("", 12);
        var user = new SelfUITextField { Label = "用户名" };
        var secret = new SelfUIPasswordInput { Label = "密码" };
        HitArea(() => Descendant<TextBox>(user), () => Focus(Descendant<TextBox>(user)));
        HitArea(() => Descendant<PasswordBox>(secret), () => Focus(Descendant<PasswordBox>(secret)));
        var submit = Button("登录", () =>
        {
            status.Text = string.IsNullOrWhiteSpace(user.Text) ? "请输入用户名。" : $"已提交演示账号：{user.Text}";
        }, SelfUIButtonVariant.Primary);
        submit.HorizontalAlignment = HorizontalAlignment.Stretch;
        var content = new StackPanel { Spacing = 12 };
        content.Children.Add(user);
        content.Children.Add(secret);
        content.Children.Add(submit);
        content.Children.Add(status);
        Root.Child = new SelfUIAuthLayout
        {
            BrandName = "Example",
            Title = "登录 Example",
            Body = content,
        };
    }

    private void ExtendedCoreFixture(StackPanel panel)
    {
        var local = new Border();
        panel.Children.Add(local);
        switch (fixture)
        {
            case "textarea":
                var notes = new SelfUITextarea { Value = "示例内容" };
                HitArea(() => Descendant<TextBox>(notes), () => Focus(Descendant<TextBox>(notes)));
                enterAction = () => { if (editor is TextBox field && field.Text.Length - field.SelectionLength < 128) field.SelectedText = "\r"; };
                local.Child = notes;
                break;
            case "field":
                var value = "workspace";
                SelfUIField? labelled = null;
                var errorField = new SelfUIField
                {
                    Label = "回调地址",
                    Error = "请输入独立的 HTTPS 回调路径",
                    Child = new TextBox { Text = "not-a-url" },
                };
                void Field()
                {
                    var input = new TextBox { Text = value, MaxLength = 128 };
                    input.TextChanged += (_, _) => value = input.Text;
                    labelled = new SelfUIField
                    {
                        Label = "工作区名称",
                        Hint = "支持英文和中文",
                        Child = input,
                    };
                    editor = null;
                    local.Child = new StackPanel
                    {
                        Spacing = 14,
                        MaxWidth = 280,
                        HorizontalAlignment = HorizontalAlignment.Left,
                        Children =
                        {
                            labelled,
                            new SelfUIInlineAlert
                            {
                                Tone = SelfUITone.Warning,
                                Message = "错误态示例：下方值故意无效，用于展示 HTTPS 路径校验提示。",
                            },
                            errorField,
                        },
                    };
                }
                Field();
                HitArea(() => Descendant<TextBox>(labelled), () => Focus(Descendant<TextBox>(labelled)));
                break;
            case "search-field":
                var search = new SelfUISearchField { PlaceholderText = "搜索成员" };
                var searchWrap = new Border { Width = 260, HorizontalAlignment = HorizontalAlignment.Left, Child = search };
                var results = Text("输入关键词开始搜索", 12);
                search.ValueChanged += (_, _) =>
                {
                    var matches = new[] { "Ada Chen", "Lin Zhou", "Example User" }.Where(name => name.Contains(search.Value, StringComparison.OrdinalIgnoreCase)).ToArray();
                    results.Text = string.IsNullOrWhiteSpace(search.Value) ? "输入关键词开始搜索" : matches.Length == 0 ? "没有匹配结果" : string.Join(" · ", matches);
                };
                HitArea(() => Descendant<TextBox>(search), () => Focus(Descendant<TextBox>(search)));
                local.Child = searchWrap;
                panel.Children.Add(results);
                break;
            case "card":
                var details = Text("卡片正文可组合任意 SelfUI 内容，状态、标签和操作分别保持独立语义。", 14);
                local.Child = new SelfUICard
                {
                    Title = "生产环境",
                    Description = "Asia / Shanghai · 最近更新于 2 分钟前",
                    Status = new SelfUIBadge { Text = "运行中", Tone = SelfUITone.Success, Dot = true },
                    Tags =
                    {
                        new SelfUITag { Text = "API", Tone = SelfUITone.Info },
                        new SelfUITag { Text = "v2", Variant = SelfUITagVariant.Outline },
                    },
                    Body = details,
                    Actions = Button("查看", () => details.Text = "环境：生产 · 区域：Asia / Shanghai", size: SelfUIControlSize.Small),
                    Footer = Text("过去 24 小时可用性 99.99%"),
                };
                break;
            case "page-header":
                local.Child = new SelfUIPageHeader
                {
                    Eyebrow = "WORKSPACE",
                    Title = "工作区成员",
                    Subtitle = "管理团队成员、角色和访问状态。",
                    Actions = Button("邀请成员", () => { }, SelfUIButtonVariant.Primary),
                };
                break;
            case "toolbar":
                var filter = new SelfUISearchField { PlaceholderText = "搜索成员", Width = 240 };
                var addButton = Button("添加", () => { }, SelfUIButtonVariant.Primary);
                addButton.LeadingIcon = SelfUIIconKind.Plus;
                local.Child = new SelfUIToolbar
                {
                    MaxWidth = 780,
                    HorizontalAlignment = HorizontalAlignment.Stretch,
                    PrimaryContent = filter,
                    Actions = RowOf(
                        Button("筛选", () => { }),
                        addButton),
                };
                break;
            case "loading-rows":
                local.Child = new SelfUILoadingRows { Rows = 4 };
                panel.Children.Add(Text("aria-label：正在加载示例成员", 12));
                break;
            case "error-notice":
            case "auth-error":
                FrameworkElement? retryNotice = null;
                void Error(bool visible)
                {
                    if (!visible)
                    {
                        retryNotice = null;
                        local.Child = new SelfUIBadge { Text = "已恢复", Tone = SelfUITone.Success };
                    }
                    else if (fixture == "error-notice")
                    {
                        var error = new SelfUIErrorNotice { Message = "示例请求失败，重试不会连接真实服务。" };
                        error.RetryRequested += (_, _) => Error(false);
                        local.Child = retryNotice = error;
                    }
                    else
                    {
                        var error = new SelfUIAuthError { Message = "身份服务暂不可用，请重试。", Width = 640, HorizontalAlignment = HorizontalAlignment.Left };
                        error.PasswordLoginRequested += (_, _) => Error(false);
                        error.RetryRequested += (_, _) => Error(false);
                        local.Child = retryNotice = error;
                    }
                }
                Error(true);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(retryNotice), () => Error(false));
                panel.Children.Add(Button("切换错误状态", () => Error(true)));
                break;
            case "timeline":
                local.Child = new SelfUITimeline { Items =
                {
                    new("构建镜像", "commit 82ad37c · linux/amd64", "10:20", SelfUITone.Success),
                    new("推送镜像", "镜像已推送到私有注册表。", "10:22", SelfUITone.Success),
                    new("切换生产流量", "正在验证健康检查和真实请求。", "10:24", SelfUITone.Info, ActionLabel: "查看日志"),
                    new("完成验收", null, null, SelfUITone.Neutral),
                } };
                break;
            case "capability-status-list":
                local.Child = new SelfUICapabilityStatusList { Items =
                {
                    new("runtime:docker", "OK", SelfUITone.Success),
                    new("network:bridge", "DEGRADED", SelfUITone.Warning, "桥接网络不可用，已回退到默认网络。"),
                    new("transport:secure-tunnel", "UNAVAILABLE", SelfUITone.Danger, "未安装传输组件。"),
                } };
                break;
            case "table":
                local.Child = new SelfUITable
                {
                    Caption = "资源状态示例",
                    Columns = { new("name", "名称", 240), new("status", "状态", 140) },
                    Rows =
                    {
                        new(new Dictionary<string, string> { ["name"] = "主节点", ["status"] = "正常" },
                            Badges: new Dictionary<string, SelfUITone> { ["status"] = SelfUITone.Success }),
                    },
                };
                break;
            case "auth-divider":
                var method = Text("");
                var choices = new StackPanel { Spacing = 10, Width = 320, HorizontalAlignment = HorizontalAlignment.Left };
                var pwChoice = Button("使用密码登录", () => method.Text = "选择：密码", SelfUIButtonVariant.Primary);
                pwChoice.HorizontalAlignment = HorizontalAlignment.Stretch;
                var ssoChoice = Button("使用单点登录", () => method.Text = "选择：身份源");
                ssoChoice.HorizontalAlignment = HorizontalAlignment.Stretch;
                choices.Children.Add(pwChoice);
                choices.Children.Add(new SelfUIAuthDivider { Label = "或" });
                choices.Children.Add(ssoChoice);
                choices.Children.Add(method);
                local.Child = choices;
                break;
            case "password-input":
                var password = new SelfUIPasswordInput
                {
                    Label = "密码",
                    PlaceholderText = "输入密码",
                    Value = "SelfUI-demo",
                    IsRevealed = stateId == "visible",
                };
                HitArea(() => Descendant<PasswordBox>(password), () => Focus(Descendant<PasswordBox>(password)));
                local.Child = new StackPanel
                {
                    Spacing = 6,
                    Width = 320,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Children =
                    {
                        password,
                        Text("点击右侧按钮显示或隐藏输入内容", 12),
                    },
                };
                break;
            case "auth-progress":
                var restarting = false;
                void Progress() => local.Child = new SelfUIAuthProgress
                {
                    Step = 1,
                    Total = 3,
                    Width = 320,
                    HorizontalAlignment = HorizontalAlignment.Left,
                    Label = "",
                    LocalAction = () => { restarting = false; Progress(); },
                };
                Progress();
                var restartBtn = Button(restarting ? "正在连接…" : "重新展示进度", () => { restarting = !restarting; Progress(); });
                restartBtn.Width = 320;
                restartBtn.HorizontalAlignment = HorizontalAlignment.Left;
                panel.Children.Add(restartBtn);
                break;
            case "load-state":
                SelfUILoadState? state = null;
                void Load(SelfUILoadingState next)
                {
                    state = new SelfUILoadState
                    {
                        State = next,
                        Error = "示例查询失败",
                        Body = new SelfUIKeyValue { Items = { new("查询状态", "成功"), new("示例数据", "3 条记录") } },
                    };
                    state.RetryRequested += (_, _) => Load(SelfUILoadingState.Success);
                    local.Child = state;
                }
                Load(stateId == "loading" ? SelfUILoadingState.Loading : stateId == "error" ? SelfUILoadingState.Error : SelfUILoadingState.Success);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(state), () => Load(SelfUILoadingState.Success), () => state?.State == SelfUILoadingState.Error);
                break;
            default: NavigationFixture(panel, local); break;
        }
    }
}
