using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private void AuthLayoutFixture()
    {
        var status = Text("查看登录布局的内容和页脚插槽。");
        var accepted = false;
        SelfUIButton? action = null;
        void Toggle()
        {
            accepted = !accepted;
            status.Text = accepted ? "已进入演示工作区" : "查看登录布局的内容和页脚插槽。";
            action!.Text = accepted ? "返回" : "继续演示";
        }
        action = Button("继续演示", Toggle, SelfUIButtonVariant.Primary);
        var content = new StackPanel { MinWidth = 300, Spacing = 12 };
        content.Children.Add(status);
        content.Children.Add(action);
        Root.Child = new SelfUIAuthLayout
        {
            Title = "预览工作区", Subtitle = "SelfUI · Windows", Body = content,
            Footer = Text("仅在当前预览运行", 13),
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
                var details = Text("当前有 3 个项目。");
                var expanded = false;
                local.Child = new SelfUICard
                {
                    Title = "演示工作区", Description = "展示标题、内容和底部操作。", Body = details,
                    Actions = Button("切换详情", () => { expanded = !expanded; details.Text = expanded ? "环境：预览 · 区域：华东" : "当前有 3 个项目。"; }),
                };
                break;
            case "page-header":
                SelfUIPageHeader? header = null;
                void Header(bool overview)
                {
                    header = new SelfUIPageHeader { Title = overview ? "工作区概览" : "项目详情", Subtitle = "本地样例" };
                    if (!overview) header.BackRequested += (_, _) => Header(true);
                    local.Child = header;
                }
                Header(false);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(header), () => Header(true));
                panel.Children.Add(Button("查看详情", () => Header(false)));
                break;
            case "toolbar":
                var filter = Text("显示全部项目");
                var filtered = false;
                local.Child = new SelfUIToolbar
                {
                    PrimaryContent = filter,
                    Actions = Button("切换筛选", () => { filtered = !filtered; filter.Text = filtered ? "仅显示已启用" : "显示全部项目"; }),
                };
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
                    new("校验输入", "已通过", "10:20", SelfUITone.Success),
                    new("生成报告", "正在处理", "10:24", SelfUITone.Info),
                    new("人工确认", "等待检查"),
                } };
                break;
            case "capability-status-list":
                local.Child = new SelfUICapabilityStatusList { Items =
                {
                    new("本地存储", "就绪", SelfUITone.Success),
                    new("演示队列", "待确认", SelfUITone.Warning),
                    new("外部服务", "不可用", SelfUITone.Danger),
                } };
                break;
            case "table":
                local.Child = new SelfUITable
                {
                    Columns = { new("name", "项目", 124), new("status", "状态", 96) },
                    Rows =
                    {
                        new(new Dictionary<string, string> { ["name"] = "Alpha", ["status"] = "就绪" }),
                        new(new Dictionary<string, string> { ["name"] = "Beta", ["status"] = "待确认" }),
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
                    state = new SelfUILoadState { State = next, Error = "演示任务未完成。", Body = Text("已加载示例项目 Alpha。") };
                    state.RetryRequested += (_, _) => Load(SelfUILoadingState.Success);
                    local.Child = state;
                }
                Load(stateId == "loading" ? SelfUILoadingState.Loading : stateId == "error" ? SelfUILoadingState.Error : SelfUILoadingState.Success);
                HitArea(() => Descendant<Microsoft.UI.Xaml.Controls.Button>(state), () => Load(SelfUILoadingState.Success), () => state?.State == SelfUILoadingState.Error);
                panel.Children.Insert(panel.Children.IndexOf(local), RowOf(
                    Button("加载", () => Load(SelfUILoadingState.Loading)), Button("成功", () => Load(SelfUILoadingState.Success)),
                    Button("失败", () => Load(SelfUILoadingState.Error))));
                break;
            default: NavigationFixture(panel, local); break;
        }
    }
}
