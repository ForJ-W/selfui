using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void AuthLayoutFixture()
    {
        var status = Text("", 12);
        var user = new SelfUITextField { Label = "用户名", Text = "demo" };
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
            Title = "登录 Example",
            Subtitle = "SelfUI · Windows 原生认证",
            Body = content,
            Footer = Text("支持密码登录与统一 OIDC 身份源跳转", 12),
        };
    }

    private void ExtendedCoreFixture(StackPanel panel)
    {
        var local = new Border();
        panel.Children.Add(local);
        switch (fixture)
        {
            case "textarea":
                var notes = new SelfUITextarea { Label = "发布说明", Value = "本次更新优化了表单尺寸与深浅色主题对比度。", PlaceholderText = "输入说明" };
                var length = Text($"{notes.Value.Length}/128");
                notes.ValueChanged += (_, _) => length.Text = $"{notes.Value.Length}/128";
                HitArea(() => Descendant<TextBox>(notes), () => Focus(Descendant<TextBox>(notes)));
                enterAction = () => { if (editor is TextBox field && field.Text.Length - field.SelectionLength < 128) field.SelectedText = "\r"; };
                local.Child = notes;
                panel.Children.Add(length);
                break;
            case "field":
                var validated = false;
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
                        Label = "工作区名称", Hint = validated && value.Length > 0 ? "校验通过" : "支持英文和中文",
                        Error = validated && string.IsNullOrWhiteSpace(value) ? "工作区名称不能为空。" : null, Required = true, Child = input,
                    };
                    editor = null;
                    local.Child = new StackPanel { Spacing = 12, Children = { labelled, errorField } };
                }
                Field();
                HitArea(() => Descendant<TextBox>(labelled), () => Focus(Descendant<TextBox>(labelled)));
                break;
            case "search-field":
                var search = new SelfUISearchField { PlaceholderText = "搜索组件或工具" };
                var results = Text("Alpha · Beta · Gamma");
                search.ValueChanged += (_, _) =>
                {
                    var matches = new[] { "Alpha", "Beta", "Gamma" }.Where(name => name.Contains(search.Value, StringComparison.OrdinalIgnoreCase)).ToArray();
                    results.Text = matches.Length == 0 ? "没有匹配结果" : string.Join(" · ", matches);
                };
                HitArea(() => Descendant<TextBox>(search), () => Focus(Descendant<TextBox>(search)));
                local.Child = search;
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
                SelfUIPageHeader? header = null;
                void Header(bool overview)
                {
                    header = new SelfUIPageHeader
                    {
                        Eyebrow = "WORKSPACE",
                        Title = overview ? "工作区概览" : "团队与权限",
                        Subtitle = "管理团队访问权限与发布配置",
                        Actions = Button("邀请成员", () => { }, SelfUIButtonVariant.Primary, size: SelfUIControlSize.Small),
                    };
                    if (!overview) header.BackRequested += (_, _) => Header(true);
                    local.Child = header;
                }
                Header(false);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(header), () => Header(true));
                break;
            case "toolbar":
                var filter = new SelfUISearchField { PlaceholderText = "搜索成员" };
                var toolbarStatus = Text("显示全部项目");
                var filtered = false;
                local.Child = new SelfUIToolbar
                {
                    PrimaryContent = filter,
                    Actions = RowOf(
                        Button("筛选", () => { filtered = !filtered; toolbarStatus.Text = filtered ? "仅显示已启用" : "显示全部项目"; }, size: SelfUIControlSize.Small),
                        Button("添加", () => toolbarStatus.Text = "已打开新增示例", SelfUIButtonVariant.Primary, size: SelfUIControlSize.Small)),
                };
                panel.Children.Add(toolbarStatus);
                break;
            case "loading-rows":
                var loaded = false;
                local.Child = new SelfUILoadingRows { Rows = 3 };
                panel.Children.Insert(panel.Children.IndexOf(local), Button("切换加载状态", () =>
                {
                    loaded = !loaded;
                    local.Child = loaded ? new SelfUIBadge { Text = "示例数据已加载", Tone = SelfUITone.Success } : new SelfUILoadingRows { Rows = 3 };
                }));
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
                        var error = new SelfUIErrorNotice { Message = "示例请求暂不可用。" };
                        error.RetryRequested += (_, _) => Error(false);
                        local.Child = retryNotice = error;
                    }
                    else
                    {
                        var error = new SelfUIAuthError { Message = "演示凭据不匹配。" };
                        error.RetryRequested += (_, _) => Error(false);
                        local.Child = retryNotice = error;
                    }
                }
                Error(true);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(retryNotice), () => Error(false));
                panel.Children.Add(Button("重现错误", () => Error(true)));
                break;
            case "timeline":
                local.Child = new SelfUITimeline { Items =
                {
                    new("构建镜像", "commit 82ad37c · linux/amd64", "10:20", SelfUITone.Success),
                    new("推送镜像", "镜像已推送到私有注册表。", "10:22", SelfUITone.Success),
                    new("切换生产流量", "正在验证健康检查和真实请求。", "10:24", SelfUITone.Info),
                    new("完成验收", null, null, SelfUITone.Neutral),
                } };
                break;
            case "capability-status-list":
                local.Child = new SelfUICapabilityStatusList { Items =
                {
                    new("本地存储", "可用", SelfUITone.Success, "可读写工作区目录与本地配置。"),
                    new("演示队列", "降级", SelfUITone.Warning, "桥接网络不可用，已回退到默认网络。"),
                    new("外部服务", "不可用", SelfUITone.Danger, "未安装传输组件。"),
                } };
                break;
            case "table":
                local.Child = new SelfUITable
                {
                    Caption = "资源状态示例",
                    Columns = { new("name", "名称", 200), new("role", "说明", 220), new("status", "状态", 120) },
                    Rows =
                    {
                        new(new Dictionary<string, string> { ["name"] = "主节点", ["role"] = "ap-southeast-1", ["status"] = "正常" }),
                        new(new Dictionary<string, string> { ["name"] = "副本节点", ["role"] = "ap-northeast-1", ["status"] = "同步中" }),
                    },
                };
                break;
            case "auth-divider":
                var method = Text("选择：密码");
                var choices = new StackPanel { Spacing = 8 };
                choices.Children.Add(Button("演示密码登录", () => method.Text = "选择：密码"));
                choices.Children.Add(new SelfUIAuthDivider { Label = "或" });
                choices.Children.Add(Button("演示身份源", () => method.Text = "选择：身份源"));
                choices.Children.Add(method);
                local.Child = choices;
                break;
            case "password-input":
                if (stateId == "visible")
                {
                    var plain = new SelfUITextField { Label = "演示密码", Text = "selfui-demo" };
                    HitArea(() => Descendant<TextBox>(plain), () => Focus(Descendant<TextBox>(plain)));
                    local.Child = plain;
                    panel.Children.Add(Text("当前显示明文密码"));
                    break;
                }
                var password = new SelfUIPasswordInput { Label = "演示密码" };
                HitArea(() => Descendant<PasswordBox>(password), () => Focus(Descendant<PasswordBox>(password)));
                local.Child = password;
                var rule = Text("仅使用测试数据，不要输入真实密码。");
                panel.Children.Add(Button("本地校验", () => rule.Text = password.Value.Length >= 8 ? "示例格式正确" : "至少 8 个字符"));
                panel.Children.Add(rule);
                break;
            case "auth-progress":
                var step = 1;
                void Progress() => local.Child = new SelfUIAuthProgress { Step = step, Total = 3, Label = $"验证步骤 {step} / 3" };
                Progress();
                panel.Children.Add(Button("下一步 / 重新开始", () => { step = step % 3 + 1; Progress(); }));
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
