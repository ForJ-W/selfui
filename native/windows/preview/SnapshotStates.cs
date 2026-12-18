namespace SelfUI.WinUI.Preview;

internal sealed record SnapshotStateSpec(string Id, string Label, bool FullHeight = false);

internal static class SnapshotStates
{
    private static readonly SnapshotStateSpec[] DefaultSingle = [new("default", "浅色默认")];

    private static readonly HashSet<string> FullHeightOverlayStates =
    [
        "dialog:open",
        "confirm-dialog:open",
        "form-dialog:open",
        "secret-dialog:open",
        "account-password-dialog:open",
        "account-oauth-dialog:open",
        "chat-project-dialog:open",
        "image-viewer:open",
        "feedback-provider:confirm",
        "select:open",
        "date-field:open",
        "autocomplete:filtered",
        "action-menu:open",
        "account-settings:password-dialog",
    ];

    private static readonly Dictionary<string, SnapshotStateSpec[]> InteractiveMap = new(StringComparer.Ordinal)
    {
        // Modals & Overlays (11)
        ["dialog"] = [new("default", "默认"), new("open", "展开弹层", true)],
        ["confirm-dialog"] = [new("default", "默认"), new("open", "危险确认", true)],
        ["form-dialog"] = [new("default", "默认"), new("open", "展开表单", true)],
        ["secret-dialog"] = [new("default", "默认"), new("open", "查看密钥", true)],
        ["account-password-dialog"] = [new("default", "默认"), new("open", "修改密码", true)],
        ["account-oauth-dialog"] = [new("default", "默认"), new("open", "关联弹窗", true)],
        ["chat-project-dialog"] = [new("default", "默认"), new("open", "新建项目", true)],
        ["action-menu"] = [new("default", "默认"), new("open", "展开菜单", true)],
        ["popover"] = [new("default", "默认"), new("open", "展开浮层")],
        ["tooltip"] = [new("default", "默认"), new("open", "显示提示")],
        ["image-viewer"] = [new("default", "默认"), new("open", "全屏预览", true)],

        // Feedback, Error & Load States (4, +6)
        ["toast-provider"] = [new("default", "默认"), new("visible", "显示提示")],
        ["feedback-provider"] = [new("default", "默认"), new("notice", "消息通知"), new("confirm", "确认弹窗", true)],
        ["error-boundary"] = [new("default", "默认"), new("failed", "错误回退")],
        ["load-state"] = [new("default", "默认"), new("loading", "加载中"), new("error", "加载失败")],

        // Pickers & Disclosures (6)
        ["select"] = [new("default", "默认"), new("open", "展开下拉", true)],
        ["date-field"] = [new("default", "默认"), new("open", "展开日历", true)],
        ["autocomplete"] = [new("default", "默认"), new("filtered", "候选列表", true)],
        ["disclosure"] = [new("default", "默认"), new("expanded", "展开详情")],
        ["collapse"] = [new("default", "默认"), new("expanded", "展开条目")],
        ["nav-group"] = [new("default", "默认"), new("collapsed", "已收起")],

        // App Workflows & Panels (7, +9)
        ["sign-in"] = [new("default", "默认", true), new("error", "校验失败", true), new("signed-in", "已登录", true)],
        ["auth-settings"] = [new("default", "默认", true), new("verified", "验证成功", true)],
        ["account-settings"] = [new("default", "默认", true), new("password-dialog", "修改密码", true)],
        ["app-shell"] = [new("default", "默认", true), new("members", "成员视图", true)],
        ["chat"] = [new("default", "默认", true), new("approval", "审批队列", true), new("plan", "执行计划", true)],
        ["chat-workspace"] = [new("default", "默认", true), new("artifact-open", "展开产物", true)],
        ["chat-inline-message-edit"] = [new("default", "默认"), new("saved", "已保存")],

        // Interactive Chat Controls (7)
        ["chat-approval"] = [new("default", "默认"), new("approved", "已批准")],
        ["chat-plan-proposal"] = [new("default", "默认"), new("approved", "已批准")],
        ["chat-activity"] = [new("default", "默认"), new("collapsed", "已收起")],
        ["chat-task-run"] = [new("default", "默认"), new("collapsed", "已收起")],
        ["chat-voice-session"] = [new("default", "默认"), new("recording", "录音中")],
        ["chat-composer"] = [new("default", "默认"), new("draft", "已输入草稿")],
        ["chat-composer-run-actions"] = [new("default", "默认"), new("running", "运行中")],

        // Interactive Core Controls (15)
        ["tabs"] = [new("default", "默认"), new("access", "访问页签")],
        ["segmented-control"] = [new("default", "默认"), new("active", "切换有效")],
        ["carousel"] = [new("default", "默认"), new("auth", "第二张卡片")],
        ["pagination"] = [new("default", "默认"), new("page-3", "第 3 页")],
        ["page-transition"] = [new("default", "默认"), new("step-2", "切换后")],
        ["switch"] = [new("default", "默认"), new("off", "已关闭")],
        ["checkbox"] = [new("default", "默认"), new("unchecked", "未勾选")],
        ["checkbox-field"] = [new("default", "默认"), new("unchecked", "未勾选")],
        ["checkbox-group"] = [new("default", "默认"), new("multi", "多选态")],
        ["radio-group"] = [new("default", "默认"), new("build", "选择研发")],
        ["color-swatch-group"] = [new("default", "默认"), new("build", "选择研发色")],
        ["theme-mode-button"] = [new("default", "默认"), new("active", "已切换")],
        ["empty-state"] = [new("default", "默认"), new("loaded", "已载入")],
        ["password-input"] = [new("default", "默认"), new("visible", "显示明文")],
        ["chat-sidebar-toggle"] = [new("default", "默认"), new("open", "已展开")],
    };

    internal static SnapshotStateSpec[] StatesFor(string fixtureId) =>
        InteractiveMap.TryGetValue(fixtureId, out var list) ? list : DefaultSingle;

    internal static bool IsOverlayFullHeight(string fixtureId, string stateId) =>
        FullHeightOverlayStates.Contains($"{fixtureId}:{stateId}");
}
