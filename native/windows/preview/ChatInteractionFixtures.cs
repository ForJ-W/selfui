using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using NativeButton = Microsoft.UI.Xaml.Controls.Button;
using SelfUI.WinUI.Generated;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private static readonly SelfUIChatChoice[] DemoProjects = [new("docs", "组件文档"), new("release", "发布工作区")];
    private const string InitialMessage = "请核对演示发布说明。";

    private void TrackNamedRows(Border surface, IEnumerable<string> labels)
    {
        foreach (var label in labels)
            NativeClick(() => Descendants<NativeButton>(surface.Child).FirstOrDefault(button =>
                button.Content is FrameworkElement content && Descendants<TextBlock>(content).Any(text => text.Text == label)));
    }

    private static SelfUIChatAttachment[] DemoAttachments() =>
        [new("release-notes.md", 2048, "text/markdown"), new("cover.png", 8192, "image/png", SampleCover())];

    private bool TryChatInteractionFixture(StackPanel panel)
    {
        var surface = new Border();
        var report = Text("");
        void Show(string text) => report.Text = text;
        switch (fixture)
        {
            case "chat-project-dialog":
                var picker = new SelfUIChatProjectDialog { SelectedValue = "docs" };
                foreach (var project in DemoProjects) picker.Projects.Add(project);
                picker.ProjectSelected += (_, value) => Show($"当前项目：{DemoProjects.First(item => item.Value == value).Label}");
                surface.Child = picker;
                if (stateId == "open") pendingStateAction = async () => { popupAnchor = null; _ = picker.ShowAsync(); await Task.Delay(260); };
                var addProjectBtn = Button("添加示例项目", async () =>
                {
                    popupAnchor = null;
                    await picker.ShowAsync();
                });
                addProjectBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(addProjectBtn);
                break;
            case "chat-composer-select" or "chat-composer-speed-picker" or "chat-composer-model-picker":
                var options = fixture switch
                {
                    "chat-composer-speed-picker" => new SelfUIChatChoice[]
                    {
                        new("Standard", "Standard", "平衡质量与等待"),
                        new("Fast", "Fast", "更快响应"),
                        new("Ultrafast", "Ultrafast", "最低等待"),
                    },
                    "chat-composer-model-picker" => [new("std", "标准模型 均衡"), new("SelfUI", "SelfUI"), new("Assistant", "Assistant")],
                    _ => [new("local", "本机"), new("worktree", "示例工作树")],
                };
                void Select(string value) { }
                switch (fixture)
                {
                    case "chat-composer-speed-picker":
                        var speed = new SelfUIChatComposerSpeedPicker { SelectedValue = options[0].Value };
                        speed.SelectionChanged += (_, value) => Select(value);
                        foreach (var option in options) speed.Options.Add(option);
                        surface.Child = speed;
                        break;
                    case "chat-composer-model-picker":
                        var model = new SelfUIChatComposerModelPicker { SelectedValue = options[0].Value };
                        model.SelectionChanged += (_, value) => Select(value);
                        foreach (var option in options) model.Options.Add(option);
                        surface.Child = model;
                        break;
                    default:
                        var context = new SelfUIChatComposerSelect { Label = "选择工作环境", SelectedValue = options[0].Value };
                        context.SelectionChanged += (_, value) => Select(value);
                        foreach (var option in options) context.Options.Add(option);
                        surface.Child = context;
                        break;
                }
                ComboBox? Combo() => Descendant<ComboBox>(surface.Child);
                HitArea(Combo, () => { if (Combo() is { } combo) OpenAnchored(combo, () => combo.IsDropDownOpen = true); });
                break;
            case "chat-attachments":
                var keptCovers = new List<string> { "layout", "changes" };
                void Attachments()
                {
                    var attachments = new SelfUIChatAttachments { Removable = true };
                    foreach (var kind in keptCovers) attachments.SampleCovers.Add(kind);
                    attachments.SampleCoverRemoveRequested += (_, kind) => { keptCovers.Remove(kind); Attachments(); };
                    surface.Child = attachments;
                }
                var addImgBtn = Button("添加示例图片", () => { if (keptCovers.Count < 2) { keptCovers.Add("layout"); Attachments(); } });
                addImgBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(addImgBtn);
                Attachments();
                break;
            case "chat-attachment-preview":
                var cover = DemoAttachments()[1];
                void Cover()
                {
                    var preview = new SelfUIChatAttachmentPreview { File = cover };
                    preview.RemoveRequested += (_, _) => { surface.Child = null; Show("已移除内置封面，没有修改本地文件。"); };
                    surface.Child = preview;
                }
                var openPreviewBtn = Button("打开图片预览", () =>
                {
                    Show("");
                    if (surface.Child is null) Cover();
                    else surface.Child = null;
                    TrackButtons(surface, "移除");
                });
                openPreviewBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(openPreviewBtn);
                break;
            case "chat-voice-session" or "chat-voice-button" or "chat-voice-controls" or "chat-composer-dictation-button":
                VoiceInteractionFixture(panel, surface, report);
                break;
            case "chat-composer-attachments-menu":
                var attachmentsMenu = new SelfUIChatComposerAttachmentsMenu();
                attachmentsMenu.FilesRequested += (_, _) => Show("已加入演示附件 release-notes.md");
                attachmentsMenu.PhotosRequested += (_, _) => Show("已加入演示附件 cover.png");
                attachmentsMenu.CameraRequested += (_, _) => Show("已选用内置样图，未打开相机。");
                surface.Child = attachmentsMenu;
                TrackButtons(surface, "文件", "照片", "相机");
                break;
            case "chat-composer-menu":
                var menu = new SelfUIChatComposerMenu();
                menu.ClearRequested += (_, _) => Show("已清空当前演示的草稿。");
                menu.SettingsRequested += (_, _) => Show("当前使用本地演示设置。");
                menu.ShortcutsRequested += (_, _) => Show("可用：Enter 提交当前演示。");
                surface.Child = menu;
                TrackButtons(surface, "清空", "设置", "快捷键");
                break;
            case "chat-composer-run-actions":
                var running = stateId == "running";
                var stopped = false;
                void RunActions()
                {
                    var actions = new SelfUIChatComposerRunActions { Running = running, CanRetry = stopped };
                    void Start() { running = true; stopped = false; Show("已启动本地演示运行，不请求模型。"); RunActions(); }
                    actions.SendRequested += (_, _) => Start();
                    actions.RetryRequested += (_, _) => Start();
                    actions.StopRequested += (_, _) => { running = false; stopped = true; Show("已停止本地演示运行。"); RunActions(); };
                    surface.Child = actions;
                }
                RunActions();
                TrackButtons(surface, "发送", "停止", "重试");
                break;
            case "chat-inline-message-edit":
                var message = "等待编辑的示例消息。";
                void Edit()
                {
                    var edit = new SelfUIChatInlineMessageEdit { Value = message };
                    void Close() { Focus(null); surface.Child = new SelfUIChatUserMessage { Message = message }; }
                    edit.SaveRequested += (_, value) => {
                        if (string.IsNullOrWhiteSpace(value)) { Show("请填写演示消息。"); return; }
                        message = value.Trim();
                        Show("已保存演示消息。");
                        Close();
                    };
                    edit.CancelRequested += (_, _) => { Show("已取消编辑。"); Close(); };
                    surface.Child = edit;
                }
                Edit();
                if (stateId == "saved") { Focus(null); surface.Child = new SelfUIChatUserMessage { Message = message }; Show("已保存演示消息。"); }
                HitArea(() => Descendant<TextBox>(surface.Child), () => Focus(Descendant<TextBox>(surface.Child)));
                TrackButtons(surface, "发送", "保存", "取消");
                break;
            case "chat-landing":
                surface.Child = new SelfUIChatLanding
                {
                    Title = "ChatLanding",
                    Description = "聊天记录在第一条消息之后创建。",
                    Prompts = { new("开始聊天", () => Show("已开始聊天")) },
                };
                TrackButtons(surface, "开始聊天");
                break;
            case "chat-message-actions":
                void MessageActions()
                {
                    var actions = new SelfUIChatMessageActions { CompactFeedbackOnly = true, Message = new("demo", SelfUIChatRole.User, "ChatMessageActions") };
                    actions.CopyRequested += (_, data) => Show($"已复制：{data.Content}");
                    surface.Child = new StackPanel { Spacing = 8, Children = { Text("ChatMessageActions"), actions } };
                }
                MessageActions();
                TrackButtons(surface, "复制", "编辑", "删除");
                break;
            case "chat-artifact-panel":
                var content = Text("独立的产物展示，不加载外部资源。", 14);
                var artifact = new SelfUIChatArtifactPanel { Title = "ChatArtifactPanel", ShowActions = false, Preview = content, Height = 190 };
                surface.Child = artifact;
                break;
            case "chat-session-navigation" or "chat-history-sidebar" or "chat-conversation-sidebar":
                SessionNavigationFixture(surface, Show);
                break;
            case "chat-activity-view-button":
                var activityOpen = true;
                var activityUnread = false;
                void Activity()
                {
                    var button = new SelfUIChatActivityViewButton { IsOpen = activityOpen, HasUnread = activityUnread, HorizontalAlignment = HorizontalAlignment.Left };
                    button.ToggleRequested += (_, _) => { activityOpen = !activityOpen; Activity(); };
                    var togglePending = new SelfUIButton
                    {
                        Text = "有待处理聊天",
                        Variant = SelfUIButtonVariant.Ghost,
                        HorizontalAlignment = HorizontalAlignment.Stretch,
                    };
                    togglePending.Clicked += (_, _) => { activityUnread = !activityUnread; Activity(); };
                    surface.Child = new StackPanel
                    {
                        Spacing = 12,
                        HorizontalAlignment = HorizontalAlignment.Stretch,
                        Children =
                        {
                            button,
                            togglePending,
                        },
                    };
                }
                Activity();
                TrackButtons(surface, "返回对话", "查看活动", "有待处理聊天");
                break;
            case "chat-file-list":
                var fileListItems = new SelfUIChatAttachment[]
                {
                    new("ChatFileList.tsx", 2048, "text/tsx"),
                    new("example.test.tsx", 1024, "text/tsx"),
                };
                var list = new SelfUIChatFileList { Files = { fileListItems[0], fileListItems[1] }, Subtexts = { "已检查", "" } };
                surface.Child = list;
                TrackNamedRows(surface, fileListItems.Select(file => file.Name));
                break;
            default: return false;
        }
        panel.Children.Add(surface);
        panel.Children.Add(report);
        return true;
    }

    private void SessionNavigationFixture(Border surface, Action<string> report)
    {
        var selected = fixture == "chat-history-sidebar" ? "build-pipeline" : "overview";
        void Select(SelfUIChatSession session) { selected = session.Id; report($"当前会话：{session.Title}"); Render(); }
        void StartNew() { selected = ""; report("已打开空白演示会话。"); Render(); }
        void Render()
        {
            var s1 = new SelfUIChatSession("1", "ChatSessionNavigation 1", Active: selected == "1" || selected == "overview");
            var s2 = new SelfUIChatSession("2", "ChatSessionNavigation 2", Active: selected == "2");
            var p1 = new SelfUIChatSession("build-pipeline", "构建流水线排查示例", Subtitle: "演示如何排查构建环境与依赖校验失败的日志输出。", Meta: "web", Active: selected == "build-pipeline");
            var p2 = new SelfUIChatSession("current", "多行输入布局示例", Subtitle: "单行保持紧凑，换行后切换上下布局，同时保留草稿和附件状态。", Meta: "main", Active: selected == "current");
            var w1 = new SelfUIChatSession("focus-order", "键盘焦点顺序检查", Subtitle: "核对抽屉打开、Escape 关闭以及选中会话后的焦点恢复。", Meta: "main", Active: selected == "focus-order", Unread: 1);
            var w2 = new SelfUIChatSession("narrow-drawer", "窄屏会话抽屉适配", Subtitle: "窄屏下用左侧抽屉承载示例会话列表，并保留草稿与附件状态。", Meta: "main", Active: selected == "narrow-drawer");
            var w3 = new SelfUIChatSession("release-draft", "版本变更说明草稿", Subtitle: "汇总示例组件的界面与交互调整，按影响范围整理变更说明。", Meta: "main", Active: selected == "release-draft");
            var d1 = new SelfUIChatSession("docs-assets", "文档站资源清单核对", Subtitle: "核对示例文档站点的静态资源引用与未使用文件清单。", Meta: "docs", Active: selected == "docs-assets");
            switch (fixture)
            {
                case "chat-session-navigation":
                    var navigation = new SelfUIChatSessionNavigation { ShowNewChat = true, Sessions = { s1, s2 } };
                    navigation.NewChatRequested += (_, _) => StartNew();
                    navigation.SessionInvoked += (_, session) => Select(session);
                    surface.Child = navigation;
                    break;
                case "chat-history-sidebar":
                    var history = new SelfUIChatHistorySidebar
                    {
                        BrandName = "SelfUI",
                        Width = 260,
                        HorizontalAlignment = HorizontalAlignment.Left,
                        Groups =
                        {
                            new("优先事项", [p1, p2]),
                            new("web", [w1, w2, w3]),
                            new("docs", [d1]),
                        },
                    };
                    history.SessionInvoked += (_, session) => Select(session);
                    history.NewChatRequested += (_, _) => StartNew();
                    surface.Child = history;
                    break;
                default:
                    var sidebar = new SelfUIChatConversationSidebar
                    {
                        BorderedCard = true,
                        ShowBrandChevron = false,
                        ShowNewChat = false,
                        HasUnread = true,
                        Width = 260,
                        HorizontalAlignment = HorizontalAlignment.Left,
                        Groups =
                        {
                            new("已置顶", [new("pinned", "已置顶的聊天", Meta: "项目示例")], TrailingIcons: [SelfUIIconKind.SlidersHorizontal]),
                            new("项目", [], TrailingIcons: [SelfUIIconKind.SlidersHorizontal], Subgroups:
                            [
                                new("项目示例", [new("pending", "待查看的聊天", Meta: "项目示例", Active: true)], Icon: SelfUIIconKind.Folder, TrailingIcons: [SelfUIIconKind.SlidersHorizontal]),
                            ]),
                            new("已归档", [], EmptyLabel: "暂无已归档聊天"),
                        },
                    };
                    sidebar.SessionInvoked += (_, session) => Select(session);
                    surface.Child = sidebar;
                    break;
            }
        }
        Render();
        TrackNamedRows(surface, ["ChatSessionNavigation 1", "ChatSessionNavigation 2", "多行输入布局示例", "已置顶的聊天"]);
        TrackButtons(surface, "新对话", "搜索");
    }

    private void VoiceInteractionFixture(StackPanel panel, Border surface, TextBlock report)
    {
        var recording = fixture == "chat-voice-controls" || (fixture == "chat-voice-session" && stateId == "recording");
        var paused = false;
        var completed = false;
        void Start() { recording = true; paused = completed = false; Render(); }
        void Stop() { recording = paused = false; completed = true; Render(); }
        void Pause() { paused = !paused; Render(); }
        void Cancel() { recording = paused = completed = false; Render(); }
        void Toggle() { if (recording) Stop(); else Start(); }
        void Render()
        {
            var levels = recording && !paused ? new[] { .2f, .7f, .4f, .95f, .6f, .2f, .35f, .7f } : Enumerable.Repeat(.08f, 8).ToArray();
            var durationMs = fixture == "chat-voice-controls" ? 65200 : (recording || completed ? 7000 : 0);
            var state = new SelfUIChatVoiceState(Recording: recording, Paused: paused, DurationMs: durationMs, Levels: levels);
            switch (fixture)
            {
                case "chat-voice-session":
                    var session = new SelfUIChatVoiceSession { State = state };
                    session.ToggleRequested += (_, _) => Toggle();
                    session.PauseRequested += (_, _) => Pause();
                    session.StopRequested += (_, _) => Stop();
                    session.CancelRequested += (_, _) => Cancel();
                    surface.Child = session;
                    break;
                case "chat-voice-controls":
                    var controls = new SelfUIChatVoiceControls { State = state };
                    controls.PauseRequested += (_, _) => Pause();
                    controls.StopRequested += (_, _) => Stop();
                    controls.CancelRequested += (_, _) => Cancel();
                    surface.Child = controls;
                    break;
                case "chat-voice-button":
                    var voice = new SelfUIChatVoiceButton { State = state };
                    voice.ToggleRequested += (_, _) => Toggle();
                    var stageBtn = Button("切换启动阶段", () => { if (recording) Stop(); else Start(); });
                    surface.Child = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 8, Children = { voice, stageBtn } };
                    break;
                default:
                    var dictation = new SelfUIChatComposerDictationButton { Recording = recording };
                    dictation.ToggleRequested += (_, _) => Toggle();
                    surface.Child = dictation;
                    break;
            }
            if (fixture == "chat-composer-dictation-button")
            {
                report.Text = completed ? "示例转写：整理工作区摘要。" : "idle · 示例转写：尚未开始";
            }
        }
        Render();
        TrackButtons(surface, "开始语音", "停止录音", "继续录音", "暂停", "继续", "完成", "取消", "语音输入", "停止听写");
    }
}
