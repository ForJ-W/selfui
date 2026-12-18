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
                panel.Children.Add(Button("选择演示项目", async () =>
                {
                    popupAnchor = null;
                    if (await picker.ShowAsync() is null)
                        Show($"已取消。当前项目：{DemoProjects.First(item => item.Value == picker.SelectedValue).Label}");
                }));
                Show("当前项目：组件文档");
                break;
            case "chat-composer-select" or "chat-composer-speed-picker" or "chat-composer-model-picker":
                var options = fixture switch
                {
                    "chat-composer-speed-picker" => new SelfUIChatChoice[] { new("normal", "均衡"), new("fast", "快速") },
                    "chat-composer-model-picker" => [new("brief", "快速摘要"), new("detail", "深入说明")],
                    _ => DemoProjects,
                };
                void Select(string value) => Show($"当前选项：{options.First(item => item.Value == value).Label}");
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
                        var context = new SelfUIChatComposerSelect { Label = "上下文", SelectedValue = options[0].Value };
                        context.SelectionChanged += (_, value) => Select(value);
                        foreach (var option in options) context.Options.Add(option);
                        surface.Child = context;
                        break;
                }
                ComboBox? Combo() => Descendant<ComboBox>(surface.Child);
                HitArea(Combo, () => { if (Combo() is { } combo) OpenAnchored(combo, () => combo.IsDropDownOpen = true); });
                Select(options[0].Value);
                break;
            case "chat-attachments":
                var allFiles = DemoAttachments();
                var kept = allFiles.ToList();
                void Attachments()
                {
                    var attachments = new SelfUIChatAttachments { Removable = true };
                    foreach (var file in kept) attachments.Files.Add(file);
                    attachments.RemoveRequested += (_, file) => { kept.Remove(file); Show($"已移除 {file.Name}（演示附件）"); Attachments(); };
                    attachments.FileInvoked += (_, file) => Show($"已选择 {file.Name}（演示附件）");
                    surface.Child = attachments;
                }
                Attachments();
                TrackNamedRows(surface, allFiles.Select(file => file.Name));
                foreach (var file in allFiles)
                    NativeClick(() => Descendants<NativeButton>(surface.Child).FirstOrDefault(button => AutomationProperties.GetName(button) == $"移除 {file.Name}"));
                panel.Children.Add(Button("还原演示附件", () => { kept = allFiles.ToList(); Show(""); Attachments(); }));
                break;
            case "chat-attachment-preview":
                var cover = DemoAttachments()[1];
                void Cover()
                {
                    var preview = new SelfUIChatAttachmentPreview { File = cover };
                    preview.RemoveRequested += (_, _) => { surface.Child = null; Show("已移除内置封面，没有修改本地文件。"); };
                    surface.Child = preview;
                }
                Cover();
                TrackButtons(surface, "移除");
                panel.Children.Add(Button("还原演示附件", () => { Show(""); Cover(); }));
                break;
            case "chat-voice-session" or "chat-voice-button" or "chat-voice-controls" or "chat-composer-dictation-button":
                panel.Children.Add(Text("使用合成样本，不调用麦克风。"));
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
                var message = InitialMessage;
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
                TrackButtons(surface, "保存", "取消");
                panel.Children.Add(Button("重新进入编辑", () => { Show(""); Edit(); }));
                break;
            case "chat-landing":
                surface.Child = new SelfUIChatLanding
                {
                    Description = "选择一个起始问题，不调用模型。",
                    Prompts = { new("打开示例", () => Show("已选起始问题：打开示例。")), new("查看摘要", () => Show("已选起始问题：查看摘要。")) },
                };
                TrackButtons(surface, "打开示例", "查看摘要");
                break;
            case "chat-message-actions":
                void MessageActions()
                {
                    var actions = new SelfUIChatMessageActions { Message = new("demo", SelfUIChatRole.User, InitialMessage) };
                    actions.CopyRequested += (_, data) => Show($"已复制到当前演示：{data.Content}");
                    actions.EditRequested += (_, _) => Show("已选择编辑这条示例消息。");
                    actions.DeleteRequested += (_, _) => { surface.Child = null; Show("已从当前演示移除消息。"); };
                    surface.Child = new StackPanel { Spacing = 8, Children = { new SelfUIChatUserMessage { Message = InitialMessage }, actions } };
                }
                MessageActions();
                panel.Children.Add(Button("还原演示消息", () => { Show(""); MessageActions(); }));
                TrackButtons(surface, "复制", "编辑", "删除");
                break;
            case "chat-artifact-panel":
                var content = Text("点击打开查看内置产物。");
                var artifact = new SelfUIChatArtifactPanel { Title = "发布摘要", Meta = "本机演示 · 文本产物", Preview = content };
                artifact.OpenRequested += (_, _) => content.Text = "检查 3 项 · 通过 3 项 · 等待人工验收";
                artifact.DownloadRequested += (_, _) => Show("演示中未保存文件。");
                surface.Child = artifact;
                TrackButtons(surface, "打开", "保存副本");
                break;
            case "chat-session-navigation" or "chat-history-sidebar" or "chat-conversation-sidebar":
                SessionNavigationFixture(surface, Show);
                break;
            case "chat-activity-view-button":
                var activityOpen = false;
                void Activity()
                {
                    var button = new SelfUIChatActivityViewButton { IsOpen = activityOpen };
                    button.ToggleRequested += (_, _) => { activityOpen = !activityOpen; Activity(); };
                    surface.Child = button;
                    Show(activityOpen ? "活动：已核对 3 项演示清单。" : "对话：请查看演示清单。");
                }
                Activity();
                TrackButtons(surface, "返回对话", "查看活动");
                break;
            case "chat-file-list":
                var demoFiles = DemoAttachments();
                var list = new SelfUIChatFileList { Files = { demoFiles[0], demoFiles[1] } };
                list.FileInvoked += (_, file) => Show($"已选择 {file.Name}（演示文件）");
                surface.Child = list;
                TrackNamedRows(surface, demoFiles.Select(file => file.Name));
                break;
            default: return false;
        }
        panel.Children.Add(surface);
        panel.Children.Add(report);
        return true;
    }

    private void SessionNavigationFixture(Border surface, Action<string> report)
    {
        var selected = "overview";
        void Select(SelfUIChatSession session) { selected = session.Id; report($"当前会话：{session.Title}"); Render(); }
        void StartNew() { selected = ""; report("已打开空白演示会话。"); Render(); }
        void Render()
        {
            var current = new SelfUIChatSession("overview", "工作区摘要", "今天 · 10:42", Active: selected == "overview");
            var release = new SelfUIChatSession("release", "发布验收", "今天 · 09:20", Active: selected == "release", Unread: selected == "release" ? 0 : 1);
            var group = new SelfUIChatSessionGroup("今天", [current, release]);
            switch (fixture)
            {
                case "chat-session-navigation":
                    var navigation = new SelfUIChatSessionNavigation { Sessions = { current, release } };
                    navigation.SessionInvoked += (_, session) => Select(session);
                    surface.Child = navigation;
                    break;
                case "chat-history-sidebar":
                    var history = new SelfUIChatHistorySidebar { Groups = { group } };
                    history.SessionInvoked += (_, session) => Select(session);
                    history.NewChatRequested += (_, _) => StartNew();
                    surface.Child = history;
                    break;
                default:
                    var sidebar = new SelfUIChatConversationSidebar { Groups = { group } };
                    sidebar.SessionInvoked += (_, session) => Select(session);
                    sidebar.NewChatRequested += (_, _) => StartNew();
                    sidebar.SearchRequested += (_, _) => report("本地会话：工作区摘要、发布验收");
                    surface.Child = sidebar;
                    break;
            }
        }
        Render();
        TrackNamedRows(surface, ["工作区摘要", "发布验收"]);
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
            var state = new SelfUIChatVoiceState(Recording: recording, Paused: paused, DurationMs: recording || completed ? 7000 : 0, Levels: levels);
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
                    surface.Child = voice;
                    break;
                default:
                    var dictation = new SelfUIChatComposerDictationButton { Recording = recording };
                    dictation.ToggleRequested += (_, _) => Toggle();
                    surface.Child = dictation;
                    break;
            }
            report.Text = completed && fixture == "chat-composer-dictation-button" ? "演示转写：预检通过，等待验收。"
                : completed ? "合成样本已结束。" : paused ? "合成样本已暂停。" : recording ? "正在演示语音。" : "尚未开始。";
        }
        Render();
        if (fixture == "chat-voice-controls") panel.Children.Add(Button("重新播放样本", Start));
        TrackButtons(surface, "开始语音", "停止录音", "继续录音", "暂停", "继续", "完成", "取消", "语音输入", "停止听写");
    }
}
