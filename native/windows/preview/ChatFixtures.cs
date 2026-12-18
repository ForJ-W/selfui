using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private const string ChatPrompt = "请给我一份工作区摘要。";
    private const string ChatAnswer = "演示工作区有三个项目。此内容只在预览内生成。";
    private static SelfUIChatApprovalRequest ChatConfirmation => new("生成演示摘要？", "选择只影响当前预览，不会访问文件或运行命令。");
    private static SelfUIChatMessageData[] SampleMessages() =>
        [new("prompt", SelfUIChatRole.User, ChatPrompt), new("answer", SelfUIChatRole.Assistant, ChatAnswer)];

    private static SelfUIChatPlan SamplePlan(bool complete) => new()
    {
        Title = "执行计划",
        Items = { new("准备本地样例", "使用固定演示数据", SelfUIActivityStatus.Complete), new("生成示例摘要", "不请求模型", complete ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Pending) },
    };

    private static SelfUIChatThread ThreadFor(IEnumerable<SelfUIChatMessageData> messages)
    {
        var thread = new SelfUIChatThread();
        foreach (var message in messages) thread.Messages.Add(message);
        return thread;
    }

    private SelfUIChatComposer ComposerFor(Action<string> submit, Func<bool>? allowed = null)
    {
        var composer = new SelfUIChatComposer { Placeholder = "输入演示消息" };
        void Send()
        {
            var value = composer.Value.Trim();
            if (value.Length is < 1 or > 128 || allowed?.Invoke() == false) return;
            if (Descendant<TextBox>(composer) is { } field) field.Text = "";
            submit(value);
        }
        composer.SendRequested += (_, _) => Send();
        HitArea(() => Descendant<TextBox>(composer), () => Focus(Descendant<TextBox>(composer)));
        HitArea(() => CaptionButton(composer, "发送"), Send);
        enterAction = Send;
        return composer;
    }

    private void ChatComponentFixture(StackPanel panel)
    {
        var demo = new Border();
        panel.Children.Add(demo);
        var active = false;
        void Toggle(Func<bool, FrameworkElement> render, string label)
        {
            demo.Child = render(false);
            panel.Children.Add(Button(label, () => { active = !active; demo.Child = render(active); }));
        }
        switch (fixture)
        {
            case "chat-header":
                var sidebarOpen = false;
                var navigation = Text("");
                SelfUIChatHeader Header(bool archived)
                {
                    var header = new SelfUIChatHeader { Title = "演示会话", Subtitle = "本地工作区", Status = archived ? "已归档" : "活跃", SidebarOpen = sidebarOpen };
                    header.SidebarToggleRequested += (_, _) => {
                        sidebarOpen = !sidebarOpen;
                        if (Descendant<SelfUIChatSidebarToggle>(header) is { } toggle) toggle.IsOpen = sidebarOpen;
                        navigation.Text = sidebarOpen ? "会话导航：演示工作区" : "";
                    };
                    return header;
                }
                Toggle(Header, "切换归档状态");
                HitArea(() => Descendant<SelfUIChatSidebarToggle>(demo), () => {
                    if (Descendant<SelfUIChatSidebarToggle>(demo) is { } toggle) InvokeXamlControl(toggle);
                });
                panel.Children.Add(navigation);
                break;
            case "chat-user-message":
                demo.Child = new SelfUIChatUserMessage { Message = ChatPrompt, Author = "演示访客", Timestamp = "10:42" };
                break;
            case "chat-thread":
                Toggle(value => new SelfUIChatTurn { Label = "示例对话轮次", Content = ThreadFor(value ? SampleMessages().Reverse() : SampleMessages()) }, "切换消息顺序");
                break;
            case "chat-message":
                Toggle(value => new SelfUIChatMessage { Message = SampleMessages()[value ? 0 : 1] }, "切换消息角色");
                break;
            case "chat-content":
                demo.Child = new SelfUIChatContent { Body = "工作区摘要\n• 设计系统：更新了组件文档\n• 发布流程：等待验收" };
                break;
            case "chat-response":
                Toggle(value => new SelfUIChatResponse { Body = value ? ChatAnswer : "正在生成演示摘要…", Status = value ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Running, Timestamp = "10:43" }, "切换回复状态");
                break;
            case "chat-thinking":
                Toggle(value => new SelfUIChatThinking { Label = value ? "已暂停思考" : "正在思考" }, "暂停 / 继续");
                break;
            case "chat-plan":
                Toggle(SamplePlan, "切换计划状态");
                break;
            case "chat-activity":
                var activity = new SelfUIChatActivity { Title = "生成演示摘要", Description = "点按查看执行详情", Status = SelfUIActivityStatus.Complete, Body = Text("已读取固定演示数据，没有访问文件系统。"), IsExpanded = stateId != "collapsed" };
                HitArea(() => Descendant<ToggleButton>(Descendant<Expander>(activity)), () => { if (Descendant<Expander>(activity) is { } expander) expander.IsExpanded = !expander.IsExpanded; });
                demo.Child = activity;
                break;
            case "chat-command-output":
                panel.Children.Add(RowOf(new SelfUIChatActivityIcon { Kind = SelfUIChatToolKind.Command }, Text("本地命令输出")));
                Toggle(value => new SelfUIChatCommandOutput { Text = value ? "样例 2：校验未通过" : "样例 1：校验通过\n已生成 report.txt（演示）", IsError = value }, "切换退出状态");
                break;
            case "chat-run-notice":
                var notice = new SelfUIChatPageNotice { IsError = true, Message = "上次演示未完成。" };
                var retry = new SelfUIChatRetryButton();
                retry.Click += (_, _) => { notice.IsError = false; notice.Message = "重试已完成。"; retry.Visibility = Visibility.Collapsed; };
                HitArea(() => retry, () => InvokeXamlControl(retry), () => retry.Visibility == Visibility.Visible);
                panel.Children.Add(notice); panel.Children.Add(retry);
                Toggle(value => new SelfUIChatRunNotice { Message = "这是一条本地运行状态。", Status = value ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Running }, "切换运行状态");
                break;
            case "chat-voice-waveform":
                panel.Children.Insert(panel.Children.IndexOf(demo), Text("使用合成幅度，不读取麦克风。"));
                Toggle(value =>
                {
                    var wave = new SelfUIChatVoiceWaveform();
                    foreach (var level in new[] { .2f, .45f, .32f, .64f, .88f, .4f, .52f, .91f, .42f, .3f, .62f, .25f, .4f, .68f, .2f }) wave.Levels.Add(value ? .06f : level);
                    return wave;
                }, "暂停 / 恢复");
                break;
            case "chat-approval":
                SelfUIChatApproval? approval = null;
                void Reset() => demo.Child = approval = Approval(Resolve);
                void Resolve(bool approved)
                {
                    approval = null;
                    demo.Child = new SelfUIBadge { Text = approved ? "已批准" : "已拒绝", Tone = approved ? SelfUITone.Success : SelfUITone.Warning };
                }
                Reset();
                if (stateId == "approved") Resolve(true);
                TrackApproval(() => approval, Resolve);
                panel.Children.Add(Button("重新演示", Reset));
                break;
            case "chat-message-queue":
                var queued = new List<SelfUIChatMessageData> { new("first", SelfUIChatRole.User, "对比两个演示项目。"), new("second", SelfUIChatRole.User, "列出工作区说明。") };
                var serial = 0;
                RenderQueue(demo, queued);
                TrackQueue(demo, queued, 3);
                panel.Children.Add(Button("追加演示消息", () =>
                {
                    if (queued.Count >= 3) return;
                    queued.Add(new($"queued-{++serial}", SelfUIChatRole.User, "请补充示例摘要。"));
                    RenderQueue(demo, queued);
                }));
                break;
            case "chat-composer":
                var feedback = Text("使用本地演示，不发送网络请求。");
                var draftComposer = ComposerFor(value => feedback.Text = $"刚刚发送：{value}");
                if (stateId == "draft") draftComposer.Value = "请核对多端组件对齐状态。";
                var sample = new SelfUIChatComposerReference("notes", "发布清单", "只附加到本次草稿");
                var references = new SelfUIChatComposerReferences { Items = { sample } };
                var plan = new SelfUIChatComposerPlanButton { Active = true };
                references.OnRemove = id => { if (id == sample.Id) { references.Items.Remove(sample); } };
                plan.ActiveChangeRequested += (_, value) => plan.Active = value;
                draftComposer.Attachments = references;
                draftComposer.Leading = plan;
                demo.Child = draftComposer;
                void RegisterContext(SelfUIBaseControl owner) => HitArea(() => Descendant<Button>(owner), () => {
                    if (Descendant<Button>(owner) is { IsLoaded: true } button) InvokeXamlControl(button);
                });
                RegisterContext(references); RegisterContext(plan);
                panel.Children.Add(Button("恢复示例上下文", () => {
                    if (references.Items.Count == 0) { references.Items.Add(sample); }
                    plan.Active = true;
                }));
                panel.Children.Add(feedback);
                break;
            default: throw new InvalidOperationException("Unrecognized chat fixture");
        }
    }

    private static SelfUIChatApproval Approval(Action<bool> decide)
    {
        var approval = new SelfUIChatApproval { Request = ChatConfirmation };
        approval.Approved += (_, _) => decide(true);
        approval.Rejected += (_, _) => decide(false);
        return approval;
    }

    private void TrackApproval(Func<SelfUIChatApproval?> current, Action<bool> decide)
    {
        HitArea(() => current() is { } approval ? CaptionButton(approval, "批准") : null, () => decide(true));
        HitArea(() => current() is { } approval ? CaptionButton(approval, "拒绝") : null, () => decide(false));
    }

    private static void RenderQueue(Border host, List<SelfUIChatMessageData> items)
    {
        var control = new SelfUIChatMessageQueue();
        foreach (var item in items) control.Messages.Add(item);
        control.RemoveRequested += (_, item) => { items.Remove(item); RenderQueue(host, items); };
        host.Child = control;
    }

    private void TrackQueue(Border host, List<SelfUIChatMessageData> items, int max)
    {
        for (var index = 0; index < max; index++)
        {
            var position = index;
            HitArea(() => Descendants<Microsoft.UI.Xaml.Controls.Button>(host).Where(btn => Equals(btn.Content, "移除")).ElementAtOrDefault(position), () =>
            {
                if (position >= items.Count) return;
                items.RemoveAt(position);
                RenderQueue(host, items);
            });
        }
    }

    private void ChatFixture()
    {
        var initialProject = DemoProjects[0];
        var projectPicker = new SelfUIChatProjectDialog { SelectedValue = initialProject.Value };
        foreach (var project in DemoProjects) projectPicker.Projects.Add(project);

        var sessionTitles = new Dictionary<string, (string Title, string Repo)>
        {
            ["narrow-drawer"] = ("窄屏会话抽屉适配", "web · main"),
            ["build-pipeline"] = ("构建流水线排查示例", "web · ci"),
            ["focus-order"] = ("键盘焦点顺序检查", "web · a11y"),
            ["release-draft"] = ("版本变更说明草稿", "web · release"),
            ["docs-assets"] = ("文档站资源清单核对", "docs · lab"),
            ["form-validation"] = ("表单校验状态演示", "docs · forms"),
            ["thursday-log"] = ("日常会话记录示例", "local · notes"),
            ["archived-sample"] = ("已归档会话示例", "docs · archive"),
        };
        var activeSessionId = "narrow-drawer";
        var projectPickerOpen = false;
        var details = stateId == "plan";
        var findOpen = false;
        var reviewOpen = stateId == "plan";
        var extraMessages = new List<SelfUIChatMessageData>();
        if (stateId == "approval") extraMessages.Add(new("prompt-approval", SelfUIChatRole.User, ChatPrompt));
        var queued = new List<SelfUIChatMessageData>();
        var phase = stateId == "approval" ? SelfUIActivityStatus.Blocked : SelfUIActivityStatus.Complete;
        var sequence = 0;
        SelfUIChatApproval? approval = null;

        var body = new StackPanel { Spacing = 12 };
        var content = new Border();
        var controls = new Border();
        body.Children.Add(content);
        body.Children.Add(controls);
        body.Children.Add(projectPicker);

        var queueHost = new Border();
        SelfUIButton runNextButton = null!;
        runNextButton = Button("运行下一条", () =>
        {
            if (queued.Count == 0 || phase == SelfUIActivityStatus.Blocked) return;
            var next = queued[0];
            queued.RemoveAt(0);
            Submit(next.Content);
        });
        runNextButton.Visibility = Visibility.Collapsed;

        FrameworkElement BuildAgentTurn()
        {
            var stack = new StackPanel { Spacing = 12 };
            var taskBody = new StackPanel { Spacing = 10 };
            taskBody.Children.Add(MakeTextCopy("我先检查输入框的布局和编辑器生命周期，再调整换行行为并验证。"));
            taskBody.Children.Add(new SelfUIChatImageActivity
            {
                Caption = "已查看 1 张图像",
                Source = SampleCover(),
                Status = SelfUIActivityStatus.Complete,
            });
            taskBody.Children.Add(new SelfUIChatExecutionGroup
            {
                Title = "已读取文件运行了命令",
                Meta = "2 项记录",
                ChildrenControls =
                {
                    new SelfUIChatToolCall
                    {
                        Title = "已读取 AGENTS.md",
                        Detail = "已核对组件边界与多端渲染约定",
                        Status = SelfUIActivityStatus.Complete,
                    },
                    new SelfUIChatCommandActivity
                    {
                        IsExpanded = true,
                        Command = new(
                            "pnpm test -- composer",
                            "$ pnpm test -- composer\nRUN composer.test.tsx\n✓ single-line layout\n✓ multiline layout",
                            0,
                            SelfUIActivityStatus.Complete),
                    },
                },
            });
            stack.Children.Add(new SelfUIChatTaskRun
            {
                Title = "用时 23 分钟 15 秒",
                Description = "已完成 1 个图像查看与 2 项工具调用",
                Status = SelfUIActivityStatus.Complete,
                Body = taskBody,
            });
            var changes = new SelfUIChatChangeSummary();
            foreach (var item in ReviewChanges) changes.Changes.Add(item);
            stack.Children.Add(changes);
            return stack;
        }

        static TextBlock MakeTextCopy(string value) => new()
        {
            Text = value,
            FontSize = 14,
            TextWrapping = TextWrapping.Wrap,
            Foreground = SelfUITheme.Current.Colors.InkBrush,
        };

        FrameworkElement BuildSidebar()
        {
            var sidebar = new SelfUIChatConversationSidebar();
            sidebar.Groups.Add(new("已置顶", [
                new("narrow-drawer", "窄屏会话抽屉适配", Meta: "web", Active: activeSessionId == "narrow-drawer"),
            ]));
            sidebar.Groups.Add(new("项目 · web", [
                new("build-pipeline", "构建流水线排查示例", Meta: "web", Active: activeSessionId == "build-pipeline"),
                new("focus-order", "键盘焦点顺序检查", Meta: "web", Active: activeSessionId == "focus-order"),
                new("release-draft", "版本变更说明草稿", Meta: "web", Active: activeSessionId == "release-draft"),
            ]));
            sidebar.Groups.Add(new("项目 · docs", [
                new("docs-assets", "文档站资源清单核对", Meta: "docs", Active: activeSessionId == "docs-assets"),
                new("form-validation", "表单校验状态演示", Meta: "docs", Active: activeSessionId == "form-validation"),
            ]));
            sidebar.Groups.Add(new("星期四", [
                new("thursday-log", "日常会话记录示例", Active: activeSessionId == "thursday-log"),
            ]));
            sidebar.Groups.Add(new("已归档", [
                new("archived-sample", "已归档会话示例", Meta: "docs", Active: activeSessionId == "archived-sample"),
            ]));
            sidebar.SessionInvoked += (_, session) =>
            {
                activeSessionId = session.Id;
                RenderPage();
            };
            sidebar.NewChatRequested += (_, _) =>
            {
                extraMessages.Clear();
                details = false;
                RenderPage();
            };
            return sidebar;
        }

        FrameworkElement BuildComposerAttachments()
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 10 };
            foreach (var name in new[] { "layout-audit.png", "composer-spec.png" })
            {
                var card = new Border
                {
                    Background = SelfUITheme.Current.Colors.SurfaceSoftBrush,
                    BorderBrush = SelfUITheme.Current.Colors.LineBrush,
                    BorderThickness = new Thickness(1),
                    CornerRadius = new CornerRadius(10),
                    Padding = new Thickness(6),
                    Child = new StackPanel
                    {
                        Orientation = Orientation.Horizontal,
                        Spacing = 8,
                        Children =
                        {
                            new Image { Source = SampleCover(), Width = 44, Height = 44 },
                            new StackPanel
                            {
                                Spacing = 1,
                                VerticalAlignment = VerticalAlignment.Center,
                                Children =
                                {
                                    Text(name, 12),
                                    new TextBlock { Text = "PNG · 样图", FontSize = 11, Foreground = SelfUITheme.Current.Colors.MutedBrush },
                                },
                            },
                        },
                    },
                };
                row.Children.Add(card);
            }
            return row;
        }

        var composerControl = ComposerFor(Submit, () => phase != SelfUIActivityStatus.Blocked || queued.Count < 2);
        composerControl.Placeholder = "和 SelfUI 一起工作";
        composerControl.Attachments = BuildComposerAttachments();
        var planToggle = new SelfUIChatComposerPlanButton { Active = true };
        planToggle.ActiveChangeRequested += (_, next) => planToggle.Active = next;
        composerControl.Leading = planToggle;
        var modelPicker = new SelfUIChatComposerModelPicker { SelectedValue = "selfui-high" };
        modelPicker.Options.Add(new("selfui-high", "SelfUI High"));
        modelPicker.Options.Add(new("selfui-std", "SelfUI Standard"));
        modelPicker.Options.Add(new("assistant", "Assistant"));
        composerControl.Actions = modelPicker;

        var composerPanel = new StackPanel { Spacing = 6 };
        composerPanel.Children.Add(queueHost);
        composerPanel.Children.Add(runNextButton);
        composerPanel.Children.Add(composerControl);

        void RenderContent()
        {
            if (details)
            {
                content.Child = SamplePlan(phase == SelfUIActivityStatus.Complete);
            }
            else if (extraMessages.Count > 0)
            {
                var turnHost = new StackPanel { Spacing = 12 };
                turnHost.Children.Add(BuildAgentTurn());
                turnHost.Children.Add(ThreadFor(extraMessages.TakeLast(2)));
                content.Child = turnHost;
            }
            else
            {
                content.Child = BuildAgentTurn();
            }

            approval = phase == SelfUIActivityStatus.Blocked ? Approval(Decide) : null;
            controls.Child = approval;
            if (queued.Count > 0)
            {
                queueHost.Visibility = Visibility.Visible;
                runNextButton.Visibility = Visibility.Visible;
                RenderQueue(queueHost, queued);
            }
            else
            {
                queueHost.Visibility = Visibility.Collapsed;
                runNextButton.Visibility = Visibility.Collapsed;
            }
        }

        void Submit(string value)
        {
            if (phase == SelfUIActivityStatus.Blocked)
            {
                if (queued.Count == 2) return;
                queued.Add(new($"queue-{++sequence}", SelfUIChatRole.User, value));
            }
            else
            {
                extraMessages.Add(new($"prompt-{++sequence}", SelfUIChatRole.User, value));
                phase = SelfUIActivityStatus.Blocked;
            }
            RenderContent();
        }

        void Decide(bool approved)
        {
            if (phase != SelfUIActivityStatus.Blocked) return;
            phase = approved ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Failed;
            extraMessages.Add(new($"answer-{++sequence}", SelfUIChatRole.Assistant, approved ? ChatAnswer : "已取消本地演示任务。", Status: phase));
            RenderContent();
        }

        void RenderPage()
        {
            var info = sessionTitles.TryGetValue(activeSessionId, out var found) ? found : (Title: "窄屏会话抽屉适配", Repo: "web · main");
            var headerActions = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8 };
            var actionsBar = new SelfUIChatHeaderActions { FindOpen = findOpen, ReviewOpen = reviewOpen };
            actionsBar.FindRequested += (_, _) => { findOpen = !findOpen; RenderPage(); };
            actionsBar.ReviewRequested += (_, _) => { reviewOpen = !reviewOpen; details = reviewOpen; RenderPage(); };
            headerActions.Children.Add(Button("项目", async () =>
            {
                if (projectPickerOpen) return;
                projectPickerOpen = true;
                popupAnchor = null;
                try { await projectPicker.ShowAsync(); }
                finally { projectPickerOpen = false; }
            }));
            headerActions.Children.Add(actionsBar);
            RenderContent();
            Root.Child = new SelfUIChatPage
            {
                Title = info.Title,
                Subtitle = info.Repo,
                Sidebar = BuildSidebar(),
                Body = body,
                Composer = composerPanel,
                HeaderActions = headerActions,
            };
        }

        TrackApproval(() => approval, Decide);
        TrackQueue(queueHost, queued, 2);
        RenderPage();
    }
}
