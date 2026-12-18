using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using SelfUI.WinUI.Generated;
using Windows.Foundation;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private FrameworkElement? exampleRoot, examplePressed;
    private const string SummaryMarkdown = "## 发布摘要\n\n已完成 **交互验证**。\n\n- [x] 保留草稿\n- [ ] 核对文档\n\n| 平台 | 状态 |\n| --- | --- |\n| 原生 | 可预览 |\n\n```ts\nconst ready = true;\n```";

    // Only dispatch to an allowlisted control in this fixture's XamlRoot. No OS input.
    private bool RouteExamplePointer(string phase, Point point)
    {
        if (exampleRoot is null) return false;
        var control = PopupControl(exampleRoot, point);
        if (phase == "down") examplePressed = control;
        else if (phase == "up") {
            var previous = examplePressed; examplePressed = null;
            if (control != null && ReferenceEquals(previous, control)) InvokeXamlControl(control);
        }
        return true;
    }

    private bool AdditionalCatalogueExample(StackPanel panel)
    {
        var report = Text("");
        var box = new Border();
        var docs = new[] { new SelfUIRecord("notes", "发布清单", "版本 2.4"), new SelfUIRecord("guide", "组件指南", "本地文档") };
        SelfUIRecordList List() {
            var list = new SelfUIRecordList { Records = { docs[0], docs[1] } };
            list.RecordSelected += (_, r) => report.Text = r.Title; return list;
        }
        switch (fixture)
        {
            case "affix":
                var affixScroll = new ScrollViewer { Height = 160, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
                var affixList = new StackPanel { Spacing = 8 };
                for (var idx = 1; idx <= 8; idx++)
                    affixList.Children.Add(new SelfUISurface { Child = Text($"工作区记录 {idx} · 已就绪", 14) });
                affixScroll.Content = affixList;
                box.Child = new StackPanel
                {
                    Spacing = 8,
                    Children =
                    {
                        new SelfUIAffix { Child = new SelfUIBadge { Text = "已固定 · 工作区文档", Tone = SelfUITone.Info } },
                        affixScroll,
                    },
                };
                break;
            case "autocomplete":
                var ac = new SelfUIAutocomplete { Label = "团队", PlaceholderText = "输入设计或研发", Options = { new("design", "设计"), new("build", "研发") } };
                if (stateId == "filtered")
                {
                    ac.Value = "设";
                    pendingStateAction = async () =>
                    {
                        if (Descendant<AutoSuggestBox>(ac) is { } control)
                        {
                            popupAnchor = control;
                            control.IsSuggestionListOpen = true;
                        }
                        await Task.Delay(250);
                    };
                }
                box.Child = ac;
                break;
            case "carousel":
                box.Child = new SelfUICarousel
                {
                    Items = { new("notes", "基础组件"), new("auth", "身份认证"), new("account", "账户管理") },
                    ActiveId = stateId == "auth" ? "auth" : "notes",
                    ContentFactory = item => new StackPanel
                    {
                        Spacing = 6,
                        Children =
                        {
                            new SelfUIBadge { Text = item.Id == "notes" ? "@selfui/core" : item.Id == "auth" ? "@selfui/auth" : "@selfui/account", Tone = item.Id == "notes" ? SelfUITone.Info : item.Id == "auth" ? SelfUITone.Success : SelfUITone.Warning },
                            MakeHeaderText(item.Id == "notes" ? "设计系统原语" : item.Id == "auth" ? "OIDC 与登录界面" : "安全与账户设置"),
                            Text(item.Id == "notes" ? "统一交互语义、可访问属性与 Web/原生契约。" : item.Id == "auth" ? "展示与配置托管认证流，不内置业务会话状态。" : "密码更新、OAuth 绑定解绑与安全退出流程。"),
                        },
                    },
                };
                break;
            case "code-editor": box.Child = new SelfUICodeEditor { Value = "const ready = true;" }; break;
            case "collapse": box.Child = new SelfUICollapse { Items = { new("notes", "发布清单"), new("guide", "组件指南") }, SelectedValue = stateId == "expanded" ? "notes" : null, Panel = Text("文档已就绪。", 14) }; break;
            case "color-swatch-group":
                box.Child = new SelfUIColorSwatchGroup
                {
                    SelectedValue = stateId == "build" ? "build" : "design",
                    Options =
                    {
                        new("design", "设计", SelfUITheme.Current.Colors.Accent),
                        new("build", "研发", SelfUITokens.Warning),
                    },
                };
                break;
            case "data-table":
                box.Child = new SelfUIDataTable
                {
                    Caption = "工作区文档",
                    Columns = { new("name", "文档", 180), new("version", "版本", 100), new("status", "状态", 100) },
                    Rows =
                    {
                        new(new Dictionary<string, string> { ["name"] = "发布清单", ["version"] = "v2.4", ["status"] = "正常" }),
                        new(new Dictionary<string, string> { ["name"] = "组件指南", ["version"] = "v2.4", ["status"] = "正常" }),
                    },
                };
                break;
            case "disclosure": box.Child = new SelfUIDisclosure { Summary = "发布说明", IsExpanded = stateId == "expanded", Child = Text("这次更新保留了草稿。", 14) }; break;
            case "file-dropzone": box.Child = new SelfUIFileDropzone { Title = "选择或拖入文件", Description = "PDF、图片、文本或其他文档" }; break;
            case "file-picker": box.Child = new SelfUIFilePicker { Label = "选择文件" }; report.Text = "系统选择器仅在宿主应用内启用。"; break;
            case "gradient-text": box.Child = new SelfUIGradientText { Text = "工作区指南" }; break;
            case "icon": box.Child = new SelfUIIcon { Label = "收藏", Child = new SymbolIcon(Symbol.Favorite) }; break;
            case "image-viewer":
                var image = new SelfUIImageViewer { Source = SampleCover(), Title = "示例封面" }; box.Child = image;
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = image.ShowAsync(); await Task.Delay(260); };
                panel.Children.Add(Button("查看封面", async () => await image.ShowAsync())); break;
            case "infinite-list":
                var total = 8;
                var loadingMore = false;
                void More() {
                    loadingMore = false;
                    var list = new SelfUIInfiniteList { MaxHeight = 280 };
                    for (int i = 0; i < total; ++i) list.Items.Add($"记录 {i+1}");
                    list.LoadMoreRequested += (_, _) => {
                        if (loadingMore || total >= 60) return;
                        loadingMore = true;
                        box.DispatcherQueue?.TryEnqueue(() => {
                            if (total < 60) { total += 4; More(); }
                            else loadingMore = false;
                        });
                    };
                    box.Child = list;
                }
                More(); panel.Children.Add(Button("加载更多", () => { if (total < 60) { total += 4; More(); } })); break;
            case "inline-alert": box.Child = new SelfUIInlineAlert { Title = "待核对", Message = "发布前请检查清单。", Tone = SelfUITone.Warning }; break;
            case "number-field": box.Child = new SelfUINumberField { Label = "条数", Minimum = 0, Maximum = 100, PlaceholderText = "0–100" }; break;
            case "page-loading": box.Child = new SelfUIPageLoading { Label = "正在整理工作区…" }; break;
            case "popover":
                var pop = new SelfUIPopover { Label = "查看详情", IsOpen = stateId == "open", Child = Text("文档已就绪。", 14) };
                box.Child = pop;
                break;
            case "radio-group": box.Child = new SelfUIRadioGroup { Label = "团队", Options = { new("design", "设计"), new("build", "研发") }, SelectedValue = stateId == "build" ? "build" : "design" }; break;
            case "result-state": box.Child = new SelfUIResultState { Title = "核对完成", Description = "所有示例记录已就绪。", Tone = SelfUITone.Success }; break;
            case "selected-files":
                var files = new SelfUISelectedFiles { Files = { new("发布清单.txt", 128) } };
                files.RemoveRequested += (_, _) => { files.Files.Clear(); box.Child = Text("尚未选择文件"); }; box.Child = files; break;
            case "skeleton": box.Child = new SelfUISkeleton { WidthValue = 180, HeightValue = 18 }; break;
            case "slider":
                var slider = new SelfUISlider { Label = "不透明度", Value = 40 }; box.Child = slider;
                exampleSlider = slider; break;
            case "spinner": box.Child = new SelfUISpinner { Label = "正在同步" }; break;
            case "surface": box.Child = new SelfUISurface { Tone = SelfUISurfaceTone.Muted, Child = Text("预览区 · 工作区指南", 14) }; break;
            case "tag-input": box.Child = new SelfUITagInput { Label = "标签", Values = { "文档", "设计" }, Maximum = 5 }; break;
            case "text-field": box.Child = EditField("文档标题", "", "输入标题"); break;
            case "theme-mode-button":
                void ThemeExample(bool dark) { var toggle = new SelfUIThemeModeButton { Dark = dark }; toggle.ToggleRequested += (_, _) => ThemeExample(!dark); box.Child = toggle; report.Text = dark ? "深色" : "浅色"; }
                ThemeExample(stateId == "active"); break;
            case "toast-provider":
                var toast = new SelfUIToastProvider { MinHeight = stateId == "visible" ? 120 : 0 };
                toast.Child = Button("显示提示", () => toast.Show("已保存清单"));
                if (stateId == "visible") pendingStateAction = async () => { toast.Show("已保存清单"); await Task.Delay(120); };
                box.Child = toast;
                break;
            case "tooltip": box.Child = new SelfUITooltip { TooltipText = "保存到当前演示", IsOpen = stateId == "open", Child = Button("保存说明", () => report.Text = "保存到当前演示") }; break;
            case "feedback-provider":
                var feedback = new SelfUIFeedbackProvider();
                feedback.Child = new StackPanel { Spacing = 8, Children = {
                    RowOf(Button("添加消息", () => feedback.Message("已保存清单", SelfUITone.Success)), Button("添加通知", () => feedback.Notify("发布清单", "文档已更新。"))),
                    Button("排队两个确认", () => { foreach (var title in new[] { "检查清单？", "完成核对？" }) feedback.Confirm(title, "只影响本次演示。", () => { feedback.Message($"已确认：{title}"); return Task.CompletedTask; }); }) } };
                if (stateId == "notice") feedback.Notify("发布清单", "文档已更新。");
                if (stateId == "confirm") pendingStateAction = async () => { feedback.Confirm("检查清单？", "只影响本次演示。", () => Task.CompletedTask); await Task.Delay(260); };
                box.Child = feedback; break;
            case "app-shell-account-panel": box.Child = new SelfUIAppShellAccountPanel { Account = new("演示访客", "本地工作区") }; break;
            case "data-workspace":
                box.Child = new SelfUIDataWorkspace
                {
                    Header = new SelfUIPageHeader
                    {
                        Title = "工作区文档",
                        Subtitle = "共享规范与发布说明示例",
                        Actions = new SelfUIBadge { Text = "2 项记录", Tone = SelfUITone.Info },
                    },
                    Body = List(),
                };
                break;
            case "form-grid": box.Child = new SelfUIFormGrid { Body = new StackPanel { Children = { EditField("名称", ""), EditField("说明", "") } } }; break;
            case "inline-note": box.Child = new SelfUIInlineNote { Message = "草稿只保存在本次演示中。" }; break;
            case "metadata-summary": box.Child = new SelfUIMetadataSummary { Items = { new("版本", "2.4"), new("状态", "就绪") } }; break;
            case "record-list": box.Child = List(); break;
            case "record-row": var row = new SelfUIRecordRow { Record = docs[0] }; row.Invoked += (_, _) => report.Text = docs[0].Title; box.Child = row; break;
            case "resource-browser-layout":
                box.Child = new SelfUIResourceBrowserLayout
                {
                    List = List(),
                    Detail = new SelfUIResourcePreview
                    {
                        Title = "设计令牌规范",
                        Body = new StackPanel
                        {
                            Spacing = 10,
                            Children =
                            {
                                Text("版本 2.4 · 含字体、间距与组件边界约定。", 13),
                                new SelfUIMetadataSummary { Items = { new("路径", "docs/tokens.md"), new("状态", "已发布"), new("大小", "14 KB") } },
                            },
                        },
                    },
                };
                break;
            case "resource-icon": box.Child = new SelfUIResourceIcon { Title = "文档" }; break;
            case "resource-preview": box.Child = new SelfUIResourcePreview { Title = "发布清单", Body = Text("版本 2.4 · 文档就绪") }; break;
            case "resource-workspace":
                box.Child = new SelfUIResourceWorkspace
                {
                    List = List(),
                    Preview = new SelfUIResourcePreview
                    {
                        Title = "组件指南",
                        Body = new StackPanel
                        {
                            Spacing = 10,
                            Children =
                            {
                                Text("涵盖表单控件、对话框与多端原语边界。", 13),
                                new SelfUIMetadataSummary { Items = { new("文档", "components.md"), new("版本", "2.4") } },
                            },
                        },
                    },
                };
                break;
            case "auth-loading-screen": box.Child = new SelfUIAuthLoadingScreen { Label = "正在验证演示账户…" }; break;
            case "chat-activity-icon": box.Child = new SelfUIChatActivityIcon { Active = true }; break;
            case "chat-composer-plan-button": var plan = new SelfUIChatComposerPlanButton { Active = true }; plan.ActiveChangeRequested += (_, v) => plan.Active = v; box.Child = plan; break;
            case "chat-composer-references": var refs = new SelfUIChatComposerReferences { Items = { new("notes", "发布清单") } }; refs.OnRemove = _ => refs.Items.Clear(); box.Child = refs; break;
            case "chat-markdown": box.Child = new SelfUIChatMarkdown { OnCopy = _ => report.Text = "已复制到本次预览", Text = SummaryMarkdown }; break;
            case "chat-page-notice": box.Child = new SelfUIChatPageNotice { Message = "只使用本地示例。" }; break;
            case "chat-retry-button": var retry = new SelfUIChatRetryButton(); retry.Click += (_, _) => report.Text = "已重新载入样例"; box.Child = retry; break;
            case "chat-sidebar-toggle": var nav = new SelfUIChatSidebarToggle { IsOpen = stateId == "open" }; if (nav.IsOpen) report.Text = "工作区会话"; nav.Click += (_, _) => { nav.IsOpen = !nav.IsOpen; report.Text = nav.IsOpen ? "工作区会话" : ""; }; box.Child = nav; break;
            case "chat-turn": box.Child = new SelfUIChatTurn { Label = "演示对话", Content = new SelfUIChatContent { Body = "已收到工作区摘要。" } }; break;
            case "chat-voice-start-icon": box.Child = new SelfUIChatVoiceStartIcon(); break;
            default: return false;
        }
        panel.Children.Add(box); panel.Children.Add(report); exampleRoot = box; return true;
    }
    private static TextBlock MakeHeaderText(string text) => new()
    {
        Text = text,
        FontSize = SelfUITokens.FontLarge,
        FontWeight = Microsoft.UI.Text.FontWeights.SemiBold,
        Foreground = SelfUITheme.Current.Colors.InkBrush,
        TextWrapping = TextWrapping.Wrap,
    };

    private SelfUISlider? exampleSlider;
    private void SetExampleRange(Point p) {
        if (exampleSlider is null || Descendant<Slider>(exampleSlider) is not { } s || !ContainsPoint(s, p)) return;
        var b = BoundsOf(s); if (b.Width > 0) s.Value = Math.Round(s.Minimum + Math.Clamp((p.X - b.X) / b.Width, 0, 1) * (s.Maximum - s.Minimum));
    }
}
