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
        new("release-notes.md", Additions: 2, Deletions: 1, Patch: "- 等待预检\n+ 预检通过\n+ 等待人工验收"),
        new("checklist.txt", Status: "added", Additions: 1, Patch: "+ 核对本机演示结果"),
    ];

    private void TrackButtons(Border fixtureSurface, params string[] labels)
    {
        foreach (var label in labels)
            NativeClick(() => Descendants<NativeButton>(fixtureSurface.Child).FirstOrDefault(button =>
                Equals(button.Content, label) ||
                Microsoft.UI.Xaml.Automation.AutomationProperties.GetName(button) == label));
    }

    private void TrackDisclosures(Border fixtureSurface, int limit = 1)
    {
        for (var i = 0; i < limit; i++)
        {
            var slot = i;
            NativeButton? ActivityTriggerAt()
            {
                var activity = Descendants<SelfUIChatActivity>(fixtureSurface.Child).ElementAtOrDefault(slot);
                return activity is null ? null : Descendant<NativeButton>(activity);
            }
            Expander? ExpanderAt() => Descendants<Expander>(fixtureSurface.Child).ElementAtOrDefault(slot);
            HitArea(() => ActivityTriggerAt() ?? (FrameworkElement?)Descendant<ToggleButton>(ExpanderAt()), () =>
            {
                if (ActivityTriggerAt() is { IsLoaded: true } button)
                {
                    InvokeXamlControl(button);
                    return;
                }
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
                    if (!artifactOpen)
                    {
                        surface.Child = new SelfUIChatTurn { Content = Text("ChatWorkspace", 14) };
                        return;
                    }
                    var artifact = new SelfUIChatArtifactPanel { Title = "ChatArtifactPanel", ShowActions = false, Preview = Text("产物内容") };
                    surface.Child = new SelfUIChatWorkspace
                    {
                        Body = new SelfUIChatTurn { Content = Text("ChatWorkspace", 14) },
                        ArtifactOpen = true,
                        Artifact = artifact,
                    };
                }
                var toggle = Button("打开产物面板", () => { artifactOpen = !artifactOpen; Workspace(); });
                toggle.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(toggle);
                Workspace();
                break;
            case "chat-header-actions":
                var find = false;
                var review = false;
                void Header()
                {
                    var actions = new SelfUIChatHeaderActions { FindOpen = find, ReviewOpen = review };
                    actions.FindRequested += (_, _) => { find = !find; Show(find ? "已打开查找" : "已关闭查找"); Header(); };
                    actions.ReviewRequested += (_, _) => { review = !review; Show(review ? "已打开审阅" : "已关闭审阅"); Header(); };
                    actions.MoreRequested += (_, _) => Show("更多操作：这是本机演示会话。");
                    surface.Child = new SelfUIChatHeader { Title = "ChatHeaderActions", Actions = actions };
                }
                Header();
                TrackButtons(surface, "查找", "关闭查找", "审阅", "关闭审阅", "•••");
                break;
            case "chat-reply-actions":
                string? feedback = null;
                var retries = 0;
                void Reply()
                {
                    var reply = new SelfUIChatReplyActions { Feedback = feedback };
                    reply.CopyRequested += (_, _) => Show("已在当前演示中复制：预检通过。");
                    reply.RetryRequested += (_, _) => Show($"已重新生成演示回复（第 {++retries} 次）");
                    reply.FeedbackChanged += (_, next) => { feedback = next; Show(next == "up" ? "已记录有帮助" : "已记录无帮助"); Reply(); };
                    surface.Child = reply;
                }
                Reply();
                TrackButtons(surface, "复制", "重试", "赞", "已赞", "踩", "已踩");
                break;
            case "chat-command-activity":
                var command = new SelfUIChatCommandActivity
                {
                    Command = new("test --example", "检查完成（静态输出）", 0, SelfUIActivityStatus.Complete),
                    IsExpanded = false,
                };
                surface.Child = command;
                TrackDisclosures(surface);
                break;
            case "chat-image-activity":
                surface.Child = new SelfUIChatImageActivity
                {
                    Caption = "已查看 2 张图像",
                    SampleCovers = { "layout", "changes" },
                    Status = SelfUIActivityStatus.Complete,
                };
                TrackDisclosures(surface);
                break;
            case "chat-plan-proposal":
                var plan = new SelfUIChatPlanProposal
                {
                    Title = "建议计划",
                    Items = { new("检查现状"), new("验证结果") },
                };
                void Resolve(bool approved)
                {
                    surface.Child = new SelfUIChatPlan
                    {
                        Title = approved ? "计划已批准" : "计划已拒绝",
                        Items = { new("检查现状", Status: approved ? SelfUIActivityStatus.Complete : SelfUIActivityStatus.Pending) },
                    };
                    Show(approved ? "选择了实施，不执行命令" : "已拒绝");
                }
                plan.Approved += (_, _) => Resolve(true);
                plan.Rejected += (_, _) => Resolve(false);
                surface.Child = plan;
                if (stateId == "approved") Resolve(true);
                TrackButtons(surface, "实施此计划", "批准计划", "拒绝");
                break;
            case "chat-follow-ups":
                surface.Child = new SelfUIChatFollowUps
                {
                    Title = "ChatFollowUps",
                    Items =
                    {
                        new("补充回归测试", () => Show("已选：补充回归测试"), "覆盖输入法状态与窄屏触控"),
                        new("解释修改差异", () => Show("已选：解释修改差异"), "按文件说明布局调整"),
                    },
                };
                TrackButtons(surface, "补充回归测试", "解释修改差异");
                break;
            case "chat-task-run":
                var taskRunBody = new StackPanel
                {
                    Spacing = 6,
                    Children =
                    {
                        Text("宿主负责执行任务；组件只展示耗时、状态和可折叠内容。"),
                        new SelfUIChatExecutionGroup
                        {
                            Title = "已读取文件",
                            IsExpanded = true,
                            ChildrenControls = { new SelfUIChatToolCall { Title = "已读取 AGENTS.md", Status = SelfUIActivityStatus.Complete } },
                        },
                        new SelfUIChatExecutionGroup
                        {
                            Title = "运行了命令",
                            IsExpanded = true,
                            ChildrenControls =
                            {
                                new SelfUIChatCommandActivity
                                {
                                    IsExpanded = true,
                                    Command = new("pnpm test -- chat", "4 passed (synthetic)", 0, SelfUIActivityStatus.Complete),
                                },
                            },
                        },
                    },
                };
                surface.Child = new SelfUIChatTaskRun
                {
                    Title = "用时 23 分钟 15 秒",
                    Status = SelfUIActivityStatus.Complete,
                    IsExpanded = stateId != "collapsed",
                    Body = taskRunBody,
                };
                TrackDisclosures(surface);
                break;
            case "chat-execution-group":
                surface.Child = new SelfUIChatExecutionGroup
                {
                    Title = "ChatExecutionGroup",
                    IsExpanded = true,
                    ChildrenControls =
                    {
                        new SelfUIChatCommandActivity
                        {
                            IsExpanded = true,
                            Command = new("pnpm test -- chat", "4 passed (synthetic)", 0, SelfUIActivityStatus.Complete),
                        },
                    },
                };
                TrackDisclosures(surface, 3);
                break;
            case "chat-tool-call":
                surface.Child = new SelfUIChatToolCall
                {
                    Title = "ChatToolCall npm test",
                    Status = SelfUIActivityStatus.Complete,
                    Detail = "in 0.2s",
                    Details = { new("example --check", "Synthetic output only") },
                };
                TrackDisclosures(surface);
                break;
            case "chat-exploration":
                surface.Child = new SelfUIChatExploration
                {
                    Title = "ChatExploration",
                    Steps = { new("搜索", "ChatExploration"), new("读取", "src/example.ts") },
                };
                TrackDisclosures(surface, 3);
                break;
            case "chat-tool-details":
                surface.Child = new SelfUIChatToolDetails
                {
                    Items =
                    {
                        new("ChatToolDetails", "{\"limit\": 2}"),
                        new("结果", "找到 2 项"),
                    },
                    Metadata =
                    {
                        new("工具", "search"),
                    },
                };
                break;
            case "chat-file-diff":
                surface.Child = new SelfUIChatFileDiff
                {
                    Change = new("ChatFileDiff", Additions: 1, Deletions: 1, Patch: "- const ready = false;\n+ const ready = true;"),
                };
                break;
            case "chat-change-summary":
                var manyBtn = Button("大量文件（32）", () => { });
                manyBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                panel.Children.Add(manyBtn);
                surface.Child = new SelfUIChatChangeSummary
                {
                    Title = "ChatChangeSummary",
                    Changes =
                    {
                        new("src/example.ts", Additions: 1, Deletions: 1),
                        new("src/useComposerLayout.ts", Additions: 1, Deletions: 1),
                        new("src/features/chat/attachments/useChatAttachmentImagePreviewLifecycle.ts", Additions: 1, Deletions: 1),
                        new("tests/example.ts", Additions: 1, Deletions: 1),
                    },
                };
                break;
            case "chat-file-review":
                var reviewOpen = false;
                var files = new SelfUIChatFileReview { Changes = { ReviewChanges[0], ReviewChanges[1] } };
                void RenderFileReview()
                {
                    if (reviewOpen)
                    {
                        surface.Child = files;
                    }
                    else
                    {
                        var openBtn = Button("打开只读文件审阅", () => { reviewOpen = true; RenderFileReview(); });
                        openBtn.HorizontalAlignment = HorizontalAlignment.Stretch;
                        surface.Child = openBtn;
                    }
                }
                files.RevertRequested += (_, _) => { reviewOpen = false; RenderFileReview(); };
                RenderFileReview();
                TrackButtons(surface, "打开只读文件审阅", "保留变更", "撤销变更");
                break;
            case "sandbox-preview":
                surface.Child = new SelfUISandboxPreview
                {
                    Minimal = true,
                    Preview = Text("静态隔离预览", 14),
                };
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
