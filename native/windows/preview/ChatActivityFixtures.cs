using System.Runtime.InteropServices.WindowsRuntime;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media.Imaging;
using SelfUI.WinUI.Generated;
using NativeButton = Microsoft.UI.Xaml.Controls.Button;

namespace SelfUI.WinUI.Preview;

internal sealed partial class PreviewScene
{
    private static readonly SelfUIChatFileChange[] ReviewChanges =
    [
        new("release-notes.md", Additions: 2, Deletions: 1, Patch: "− 等待预检\n+ 预检通过\n+ 等待人工验收"),
        new("checklist.txt", Status: "added", Additions: 1, Patch: "+ 核对本机演示结果"),
    ];

    private void TrackButtons(Border fixtureSurface, params string[] labels)
    {
        foreach (var label in labels)
            NativeClick(() => Descendants<NativeButton>(fixtureSurface.Child).FirstOrDefault(button => Equals(button.Content, label)));
    }

    private void TrackDisclosures(Border fixtureSurface, int limit = 1)
    {
        for (var i = 0; i < limit; i++)
        {
            var slot = i;
            Expander? ExpanderAt() => Descendants<Expander>(fixtureSurface.Child).ElementAtOrDefault(slot);
            HitArea(() => Descendant<ToggleButton>(ExpanderAt()), () =>
            {
                if (ExpanderAt() is { } expander) expander.IsExpanded = !expander.IsExpanded;
            });
        }
    }

    private bool TryChatActivityFixture(StackPanel panel)
    {
        var surface = new Border();
        var status = Text("");
        void Show(string value) => status.Text = value;
        switch (fixture)
        {
            case "chat-workspace":
                var artifactOpen = stateId == "artifact-open";
                void Workspace()
                {
                    var artifact = new SelfUIChatArtifactPanel { Title = "发布摘要", Preview = Text("预检通过，等待验收。") };
                    artifact.OpenRequested += (_, _) => Show("已查看本地发布摘要。");
                    artifact.DownloadRequested += (_, _) => Show("这是本地样本预览，未保存文件。");
                    surface.Child = new SelfUIChatWorkspace
                    {
                        Body = new StackPanel
                        {
                            Spacing = 12,
                            Children =
                            {
                                new SelfUIChatHeader { Title = "发布说明评审", Subtitle = "docs · main" },
                                new SelfUIChatResponse { Body = "这是会话主区。打开产物后仍能查看这条回复。", Timestamp = "10:43" },
                            },
                        },
                        ArtifactOpen = artifactOpen,
                        Artifact = artifact,
                    };
                }
                var toggle = Button("打开 / 关闭产物", () => { artifactOpen = !artifactOpen; Workspace(); });
                panel.Children.Add(toggle);
                Workspace();
                TrackButtons(surface, "打开", "保存副本");
                break;
            case "chat-header-actions":
                var find = false;
                var review = false;
                void Header()
                {
                    var header = new SelfUIChatHeaderActions { FindOpen = find, ReviewOpen = review };
                    header.FindRequested += (_, _) => { find = !find; Show(find ? "已打开查找" : "已关闭查找"); Header(); };
                    header.ReviewRequested += (_, _) => { review = !review; Show(review ? "已打开审阅" : "已关闭审阅"); Header(); };
                    header.MoreRequested += (_, _) => Show("更多操作：这是本机演示会话。");
                    surface.Child = header;
                }
                Header();
                TrackButtons(surface, "查找", "关闭查找", "审阅", "关闭审阅", "•••");
                break;
            case "chat-reply-actions":
                string? feedback = null;
                var retries = 0;
                void Reply()
                {
                    var reply = new SelfUIChatReplyActions { Timestamp = "10:43", Feedback = feedback };
                    reply.CopyRequested += (_, _) => Show("已在当前演示中复制：预检通过。");
                    reply.RetryRequested += (_, _) => Show($"已重新生成演示回复（第 {++retries} 次）");
                    reply.FeedbackChanged += (_, next) => { feedback = next; Show(next == "up" ? "已记录有帮助" : "已记录无帮助"); Reply(); };
                    surface.Child = reply;
                }
                Reply();
                TrackButtons(surface, "复制", "重试", "赞", "已赞", "踩", "已踩");
                break;
            case "chat-command-activity":
                var runs = 0;
                var command = new SelfUIChatCommandActivity
                {
                    Command = new("预检文档（演示记录）", "3 个示例页面通过验证。未调用系统命令。", 0, SelfUIActivityStatus.Complete),
                };
                command.RerunRequested += (_, _) => Show($"已重播本地记录（第 {++runs} 次）");
                surface.Child = command;
                TrackDisclosures(surface);
                TrackButtons(surface, "重新运行");
                break;
            case "chat-image-activity":
                surface.Child = new SelfUIChatImageActivity { Caption = "生成封面 · 内置样图", Source = SampleCover() };
                TrackDisclosures(surface);
                break;
            case "chat-plan-proposal":
                var plan = new SelfUIChatPlanProposal
                {
                    Title = "发布计划提案", Summary = "确认只影响本机预览。",
                    Items = { new("核对发布说明", "使用固定演示记录"), new("确认预览状态", "不触发发布") },
                };
                void Resolve(bool approved)
                {
                    surface.Child = new SelfUIChatPlan
                    {
                        Title = approved ? "计划已批准" : "计划已拒绝",
                        Items = { new("核对发布说明", Status: approved ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Pending) },
                    };
                    Show(approved ? "本地记录了批准，未执行任何任务。" : "本地记录了拒绝，未执行任何任务。");
                }
                plan.Approved += (_, _) => Resolve(true);
                plan.Rejected += (_, _) => Resolve(false);
                surface.Child = plan;
                if (stateId == "approved") Resolve(true);
                TrackButtons(surface, "批准计划", "拒绝");
                break;
            case "chat-follow-ups":
                surface.Child = new SelfUIChatFollowUps
                {
                    Items = { new("查看摘要", () => Show("已选：查看摘要")), new("补充示例", () => Show("已选：补充示例")) },
                };
                TrackButtons(surface, "查看摘要", "补充示例");
                break;
            case "chat-task-run":
                var done = false;
                void Task() => surface.Child = new SelfUIChatTaskRun
                {
                    Title = "检查发布说明", Description = "任务状态仅由固定样本驱动",
                    Status = done ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Running,
                    IsExpanded = stateId != "collapsed",
                    Body = Text(done ? "已整理 3 条演示结果。" : "正在整理 3 条演示结果。"),
                };
                Task();
                panel.Children.Add(Button("切换样例状态", () => { done = !done; Task(); }));
                TrackDisclosures(surface);
                break;
            case "chat-execution-group":
                surface.Child = new SelfUIChatExecutionGroup
                {
                    Title = "发布预检", Meta = "2 项本地记录",
                    ChildrenControls =
                    {
                        new SelfUIChatToolCall { Title = "核对清单", Status = SelfUIActivityStatus.Complete, Detail = "3 项通过" },
                        new SelfUIChatToolCall { Title = "整理摘要", Status = SelfUIActivityStatus.Pending, Detail = "等待确认" },
                    },
                };
                TrackDisclosures(surface, 3);
                break;
            case "chat-tool-call":
                surface.Child = new SelfUIChatToolCall
                {
                    Title = "核对发布清单", Status = SelfUIActivityStatus.Complete, Detail = "固定演示响应：3 项通过",
                    Details = { new("返回数据", "checked: 3\nfailed: 0") },
                };
                TrackDisclosures(surface);
                break;
            case "chat-exploration":
                surface.Child = new SelfUIChatExploration
                {
                    Title = "探索发布资料", Summary = "没有访问文件系统",
                    Steps = { new("核对目录", "已定位演示清单"), new("整理结果", "共 3 项预检记录") },
                };
                TrackDisclosures(surface, 3);
                break;
            case "chat-tool-details":
                var verbose = true;
                void ToolDetails()
                {
                    var details = new SelfUIChatToolDetails { Items = { new("执行结果", "checked: 3\nfailed: 0") } };
                    if (verbose) details.Items.Insert(0, new("请求参数", "mode: demo"));
                    surface.Child = details;
                }
                ToolDetails();
                panel.Children.Add(Button("切换详细程度", () => { verbose = !verbose; ToolDetails(); }));
                break;
            case "chat-file-diff":
                var selected = 0;
                void Diff() => surface.Child = new SelfUIChatFileDiff { Change = ReviewChanges[selected] };
                Diff();
                panel.Children.Add(Button("切换示例文件", () => { selected = 1 - selected; Diff(); }));
                break;
            case "chat-change-summary":
                var all = true;
                void Summary()
                {
                    var changes = new SelfUIChatChangeSummary { Changes = { ReviewChanges[0] } };
                    if (all) changes.Changes.Add(ReviewChanges[1]);
                    surface.Child = changes;
                }
                Summary();
                panel.Children.Add(Button("切换更改范围", () => { all = !all; Summary(); }));
                break;
            case "chat-file-review":
                var files = new SelfUIChatFileReview { Changes = { ReviewChanges[0], ReviewChanges[1] } };
                files.AcceptRequested += (_, _) => Show("已保留演示变更。没有写入文件。");
                files.RevertRequested += (_, _) => Show("已还原演示变更。没有写入文件。");
                surface.Child = files;
                TrackButtons(surface, "保留变更", "撤销变更");
                break;
            case "sandbox-preview":
                var reloads = 0;
                void Sandbox()
                {
                    var count = 0;
                    var counterText = Text("已点击 0 次");
                    var button = new NativeButton { Content = "点按演示" };
                    button.Click += (_, _) => counterText.Text = $"已点击 {++count} 次";
                    var sandbox = new SelfUISandboxPreview
                    {
                        Status = reloads == 0 ? "已就绪" : $"已重载 {reloads} 次",
                        Preview = new StackPanel { Spacing = 10, Children = { Text("发布计数卡"), button, counterText } },
                    };
                    sandbox.ReloadRequested += (_, _) => { reloads++; Sandbox(); };
                    surface.Child = sandbox;
                }
                Sandbox();
                TrackButtons(surface, "重新加载", "点按演示");
                break;
            default: return false;
        }
        panel.Children.Add(surface);
        panel.Children.Add(status);
        return true;
    }

    // A small local, generated graphic; never read a user file or URL.
    private static WriteableBitmap SampleCover()
    {
        const int side = 120;
        var bitmap = new WriteableBitmap(side, side);
        var pixels = new byte[side * side * 4];
        for (var y = 0; y < side; y++)
        for (var x = 0; x < side; x++)
        {
            var sunX = x - 85;
            var sunY = y - 33;
            var rgb = sunX * sunX + sunY * sunY < 13 * 13 ? 0xF5B44A
                : y > 82 + Math.Abs(x - 44) / 2 ? 0x3D664F : 0xDEEFE8;
            var offset = (y * side + x) * 4;
            pixels[offset] = (byte)rgb;
            pixels[offset + 1] = (byte)(rgb >> 8);
            pixels[offset + 2] = (byte)(rgb >> 16);
            pixels[offset + 3] = 255;
        }
        using var buffer = bitmap.PixelBuffer.AsStream();
        buffer.Write(pixels);
        bitmap.Invalidate();
        return bitmap;
    }
}
