using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private const string ChatPrompt = "请给我一份工作区摘要。";
    private const string ChatAnswer = "演示工作区有三个项目。此内容只在预览内生成。";
    private static SelfUIChatApprovalRequest ChatConfirmation => new("ChatApproval", "批准后继续执行该操作。", SelfUIActivityStatus.Blocked, "example --apply");
    private static SelfUIChatMessageData[] SampleMessages() =>
        [new("first", SelfUIChatRole.User, "ChatThread 1"), new("second", SelfUIChatRole.Assistant, "ChatThread 2")];

    private static SelfUIChatPlan SamplePlan(bool complete) => new()
    {
        Title = "ChatPlan",
        Items =
        {
            new("检查输入测量", null, SelfUIActivityStatus.Complete),
            new("调整窄屏布局", complete ? "尺寸与焦点检查完成" : "只更新宿主提供的状态", complete ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Running),
            new("运行回归测试", null, complete ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Pending),
        },
    };

    private static SelfUIChatThread ThreadFor(IEnumerable<SelfUIChatMessageData> messages)
    {
        var thread = new SelfUIChatThread();
        foreach (var message in messages) thread.Messages.Add(message);
        return thread;
    }

    private SelfUIChatComposer ComposerFor(Action<string> submit, Func<bool>? allowed = null)
    {
        var composer = new SelfUIChatComposer { Placeholder = "输入消息…" };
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
        void Toggle(Func<bool, FrameworkElement> render, string label, bool fullWidth = false)
        {
            demo.Child = render(false);
            var btn = Button(label, () => { active = !active; demo.Child = render(active); });
            if (fullWidth) btn.HorizontalAlignment = HorizontalAlignment.Stretch;
            panel.Children.Add(btn);
        }
        switch (fixture)
        {
            case "chat-header":
                var header = new SelfUIChatHeader
                {
                    Title = "ChatHeader",
                    Subtitle = "project · main",
                    Actions = new SelfUIButton { Text = "更多", LeadingIcon = SelfUIIconKind.Ellipsis, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small },
                };
                header.BackRequested += (_, _) => { };
                demo.Child = header;
                break;
            case "chat-user-message":
                var userMsg = new SelfUIChatUserMessage { Message = "ChatUserMessage" };
                userMsg.SampleCovers.Add("layout");
                demo.Child = userMsg;
                break;
            case "chat-thread":
                demo.Child = new SelfUIChatTurn { Content = ThreadFor(SampleMessages()) };
                var findBtn = Button("在此聊天中查找", () => { });
                findBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                var appendBtn = Button("追加示例消息", () => { });
                appendBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(findBtn);
                panel.Children.Add(appendBtn);
                break;
            case "chat-message":
                Toggle(value => new SelfUIChatMessage { Message = new("single", value ? SelfUIChatRole.Assistant : SelfUIChatRole.User, "ChatMessage") }, "切换消息角色", fullWidth: true);
                break;
            case "chat-content":
                demo.Child = new SelfUIChatContent { Body = "ChatContent\n\n```tsx\nconst safe = true;\n```" };
                break;
            case "chat-response":
                demo.Child = new SelfUIChatResponse
                {
                    Body = "## ChatResponse\n\n- 安全的 React 内容\n- 不解释原始 HTML\n\n> 组件不包含模型运行时。",
                    Status = SelfUIActivityStatus.Complete,
                };
                break;
            case "chat-thinking":
                demo.Child = new SelfUIChatThinking { Label = "正在思考" };
                break;
            case "chat-plan":
                Toggle(SamplePlan, "标记当前步骤完成", fullWidth: true);
                break;
            case "chat-activity":
                var activity = new SelfUIChatActivity { Title = "ChatActivity", Framed = true, Status = SelfUIActivityStatus.Complete, Body = Text("这一段内容可以独立折叠。\n实际状态由宿主提供。"), IsExpanded = stateId != "collapsed" };
                HitArea(() => Descendant<ToggleButton>(Descendant<Expander>(activity)), () => { if (Descendant<Expander>(activity) is { } expander) expander.IsExpanded = !expander.IsExpanded; });
                demo.Child = activity;
                break;
            case "chat-command-output":
                demo.Child = new SelfUIChatCommandOutput { CommandText = "ChatCommandOutput", ExitCode = 1, Text = "检查完成（静态展示，不执行命令）", IsError = false };
                break;
            case "chat-run-notice":
                var notice = new SelfUIChatRunNotice { Message = "ChatRunNotice", ActionLabel = "重试回调", Status = SelfUIActivityStatus.Failed };
                notice.ActionRequested += (_, _) => { };
                demo.Child = notice;
                break;
            case "chat-voice-waveform":
                Toggle(value =>
                {
                    var wave = new SelfUIChatVoiceWaveform { HeightValue = 18, BarWidth = 2 };
                    var levels = value
                        ? new[] { .75f, .92f, .65f, 1.0f, .80f, .88f, .68f }
                        : Enumerable.Repeat(.25f, 7).ToArray();
                    foreach (var level in levels) wave.Levels.Add(level);
                    return wave;
                }, "切换音量等级", fullWidth: true);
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
                break;
            case "chat-message-queue":
                var queued = new List<SelfUIChatMessageData> { new("first", SelfUIChatRole.User, "检查这两处布局改动。"), new("second", SelfUIChatRole.User, "补充相关的回归测试。") };
                RenderQueue(demo, queued);
                TrackQueue(demo, queued, 3);
                break;
            case "chat-composer":
                var draftPicker = new SelfUIChatComposerModelPicker { SelectedValue = "std" };
                draftPicker.Options.Add(new("std", "标准模型 均衡"));
                var draftComposer = new SelfUIChatComposer
                {
                    SingleRowPill = true,
                    Placeholder = "输入消息…",
                    Leading = new SelfUIButton { Text = "添加", LeadingIcon = SelfUIIconKind.Plus, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small },
                    Actions = draftPicker,
                };
                if (stateId == "draft") draftComposer.Value = "请核对多端组件对齐状态。";
                demo.Child = new StackPanel
                {
                    Spacing = 8,
                    Children =
                    {
                        draftComposer,
                        Text("输入与草稿", 12),
                    },
                };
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
        HitArea(() => current() is { } approval ? CaptionButton(approval, "允许一次") : null, () => decide(true));
        HitArea(() => current() is { } approval ? CaptionButton(approval, "本次会话允许") : null, () => decide(true));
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
        var sessionTitles = new Dictionary<string, (string Title, string Repo)>
        {
            ["current"] = ("多行输入布局示例", "web · main"),
            ["build-pipeline"] = ("构建流水线排查示例", "web · ci"),
            ["focus-order"] = ("键盘焦点顺序检查", "web · a11y"),
            ["narrow-drawer"] = ("窄屏会话抽屉适配", "web · main"),
            ["release-draft"] = ("版本变更说明草稿", "web · release"),
            ["docs-assets"] = ("文档站资源清单核对", "docs · lab"),
            ["form-validation"] = ("表单校验状态演示", "docs · forms"),
            ["thursday-log"] = ("日常会话记录示例", "local · notes"),
            ["archived-sample"] = ("已归档会话示例", "docs · archive"),
        };
        var activeSessionId = "current";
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
            var stack = new StackPanel { Spacing = 6 };
            stack.Children.Add(new SelfUIChatResponse
            {
                Body = "```tsx\n<ComposerLayout expanded={hasMultipleLines}>\n  <StableEditor value={draft} onChange={setDraft} />\n  <ComposerActions onSend={sendMessage} />\n</ComposerLayout>\n```\n\n## 验证\n\n`pnpm test -- composer`：**4 项测试通过**。",
                Status = SelfUIActivityStatus.Complete,
            });
            var changes = new SelfUIChatChangeSummary
            {
                Title = "4 个文件已更改",
                Changes =
                {
                    new("src/chat/composer.tsx", Additions: 4, Deletions: 2),
                    new("src/chat/useComposerLayout.ts", Additions: 1, Deletions: 1),
                    new("src/chat/composer.css", Additions: 2, Deletions: 1),
                    new("src/chat/composer.test.tsx", Status: "added", Additions: 1),
                },
            };
            stack.Children.Add(changes);
            stack.Children.Add(new SelfUIChatFollowUps
            {
                Title = "继续追问",
                Items =
                {
                    new("补充回归测试", Description: "覆盖输入法状态和更多窄屏尺寸"),
                    new("解释修改差异", Description: "按文件说明布局与生命周期调整"),
                    new("检查移动端预览", Description: "只把建议放入输入框，不自动发送"),
                },
            });
            stack.Children.Add(new SelfUIChatReplyActions { Timestamp = "20:17" });
            return stack;
        }

        static TextBlock MakeTextCopy(string value) => new()
        {
            Text = value,
            FontSize = 14,
            TextWrapping = TextWrapping.Wrap,
            Foreground = SelfUITheme.CurrentAgent.Colors.InkBrush,
        };

        FrameworkElement BuildSidebar()
        {
            var sidebar = new SelfUIChatConversationSidebar();
            sidebar.Groups.Add(new("已置顶", [
                new("current", "多行输入布局示例", Meta: "web", Active: activeSessionId == "current"),
            ], TrailingIcons: [SelfUIIconKind.SlidersHorizontal]));
            sidebar.Groups.Add(new("项目", [], TrailingIcons: [SelfUIIconKind.SlidersHorizontal, SelfUIIconKind.Plus], Subgroups:
            [
                new("web", [
                    new("build-pipeline", "构建流水线排查示例", Meta: "web", Active: activeSessionId == "build-pipeline", Unread: 1),
                    new("focus-order", "键盘焦点顺序检查", Meta: "web", Active: activeSessionId == "focus-order"),
                    new("narrow-drawer", "窄屏会话抽屉适配", Meta: "web", Active: activeSessionId == "narrow-drawer"),
                    new("release-draft", "版本变更说明草稿", Meta: "web", Active: activeSessionId == "release-draft"),
                ], Icon: SelfUIIconKind.Folder, TrailingIcons: [SelfUIIconKind.SlidersHorizontal]),
                new("docs", [
                    new("docs-assets", "文档站资源清单核对", Meta: "docs", Active: activeSessionId == "docs-assets"),
                    new("form-validation", "表单校验状态演示", Meta: "docs", Active: activeSessionId == "form-validation"),
                ], Icon: SelfUIIconKind.Folder, TrailingIcons: [SelfUIIconKind.SlidersHorizontal]),
            ]));
            sidebar.Groups.Add(new("昨天", [
                new("thursday-log", "日常会话记录示例", Active: activeSessionId == "thursday-log"),
            ], TrailingIcons: [SelfUIIconKind.SlidersHorizontal, SelfUIIconKind.SquarePen]));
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

        FrameworkElement BuildComposerAttachments() => new SelfUIChatAttachments
        {
            Removable = true,
            SampleCovers = { "layout", "changes" },
        };

        var composerControl = ComposerFor(Submit, () => phase != SelfUIActivityStatus.Blocked || queued.Count < 2);
        composerControl.Placeholder = "和 SelfUI 一起工作";
        composerControl.Attachments = BuildComposerAttachments();
        var plusBtn = new SelfUIButton { Text = "添加", LeadingIcon = SelfUIIconKind.Plus, IconOnly = true, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var approveBtn = new SelfUIButton { Text = "请求批准", LeadingIcon = SelfUIIconKind.ShieldCheck, Variant = SelfUIButtonVariant.Ghost, Size = SelfUIControlSize.Small };
        var planToggle = new SelfUIChatComposerPlanButton { Active = false };
        planToggle.ActiveChangeRequested += (_, next) => planToggle.Active = next;
        composerControl.Leading = RowOf(plusBtn, approveBtn, planToggle);
        var modelPicker = new SelfUIChatComposerModelPicker { SelectedValue = "selfui-high" };
        modelPicker.Options.Add(new("selfui-high", "SelfUI High"));
        modelPicker.Options.Add(new("selfui-std", "SelfUI Standard"));
        modelPicker.Options.Add(new("assistant", "Assistant"));
        composerControl.Actions = modelPicker;

        var composerPanel = new StackPanel { Spacing = 6 };
        composerPanel.Children.Add(controls);
        composerPanel.Children.Add(queueHost);
        composerPanel.Children.Add(runNextButton);
        composerPanel.Children.Add(composerControl);

        void RenderContent()
        {
            if (details)
            {
                content.Child = new SelfUIChatPlan
                {
                    Title = "执行计划",
                    Items =
                    {
                        new("确认现状和验收条件", null, SelfUIActivityStatus.Complete),
                        new("确定最小改动与回归范围", null, phase == SelfUIActivityStatus.Complete ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Running),
                        new("实施后检查结果与未覆盖范围", null, phase == SelfUIActivityStatus.Complete ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Pending),
                    },
                };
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
            var info = sessionTitles.TryGetValue(activeSessionId, out var found) ? found : (Title: "多行输入布局示例", Repo: "web · main");
            var actionsBar = new SelfUIChatHeaderActions { FindOpen = findOpen, ReviewOpen = reviewOpen };
            actionsBar.FindRequested += (_, _) => { findOpen = !findOpen; RenderPage(); };
            actionsBar.ReviewRequested += (_, _) => { reviewOpen = !reviewOpen; details = reviewOpen; RenderPage(); };
            RenderContent();
            Root.Child = new SelfUIChatPage
            {
                Title = info.Title,
                Subtitle = info.Repo,
                Sidebar = BuildSidebar(),
                Body = body,
                Composer = composerPanel,
                HeaderActions = actionsBar,
            };
        }

        TrackApproval(() => approval, Decide);
        TrackQueue(queueHost, queued, 2);
        RenderPage();
    }
}
