import Foundation

struct SnapshotStateSpec {
    let id: String
    let label: String
    let fullHeight: Bool
    let isOverlay: Bool

    init(_ id: String, _ label: String, fullHeight: Bool = false, isOverlay: Bool = false) {
        self.id = id
        self.label = label
        self.fullHeight = fullHeight
        self.isOverlay = isOverlay
    }
}

enum SnapshotStates {
    private static let defaultSingle = [SnapshotStateSpec("default", "浅色默认")]

    private static let interactiveMap: [String: [SnapshotStateSpec]] = [
        // Modals & Overlays (11)
        "dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开弹层", fullHeight: true, isOverlay: true)],
        "confirm-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "危险确认", fullHeight: true, isOverlay: true)],
        "form-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开表单", fullHeight: true, isOverlay: true)],
        "secret-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "查看密钥", fullHeight: true, isOverlay: true)],
        "account-password-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "修改密码", fullHeight: true, isOverlay: true)],
        "account-oauth-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "关联弹窗", fullHeight: true, isOverlay: true)],
        "chat-project-dialog": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "新建项目", fullHeight: true, isOverlay: true)],
        "action-menu": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开菜单", fullHeight: true)],
        "popover": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开浮层")],
        "tooltip": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "显示提示")],
        "image-viewer": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "全屏预览", fullHeight: true, isOverlay: true)],

        // Feedback, Error & Load States (4, +6)
        "toast-provider": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("visible", "显示提示")],
        "feedback-provider": [
            SnapshotStateSpec("default", "默认"),
            SnapshotStateSpec("notice", "消息通知"),
            SnapshotStateSpec("confirm", "确认弹窗", fullHeight: true, isOverlay: true),
        ],
        "error-boundary": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("failed", "错误回退")],
        "load-state": [
            SnapshotStateSpec("default", "默认"),
            SnapshotStateSpec("loading", "加载中"),
            SnapshotStateSpec("error", "加载失败"),
        ],

        // Pickers & Disclosures (6)
        "select": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开下拉", fullHeight: true)],
        "date-field": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开日历", fullHeight: true)],
        "autocomplete": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("filtered", "候选列表", fullHeight: true)],
        "disclosure": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("expanded", "展开详情")],
        "collapse": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("expanded", "展开条目")],
        "nav-group": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")],

        // App Workflows & Panels (7, +9)
        "sign-in": [
            SnapshotStateSpec("default", "默认", fullHeight: true),
            SnapshotStateSpec("error", "校验失败", fullHeight: true),
            SnapshotStateSpec("signed-in", "已登录", fullHeight: true),
        ],
        "auth-settings": [SnapshotStateSpec("default", "默认", fullHeight: true), SnapshotStateSpec("verified", "验证成功", fullHeight: true)],
        "account-settings": [
            SnapshotStateSpec("default", "默认", fullHeight: true),
            SnapshotStateSpec("password-dialog", "修改密码", fullHeight: true, isOverlay: true),
        ],
        "app-shell": [SnapshotStateSpec("default", "默认", fullHeight: true), SnapshotStateSpec("members", "成员视图", fullHeight: true)],
        "chat": [
            SnapshotStateSpec("default", "默认", fullHeight: true),
            SnapshotStateSpec("approval", "审批队列", fullHeight: true),
            SnapshotStateSpec("plan", "执行计划", fullHeight: true),
        ],
        "chat-workspace": [
            SnapshotStateSpec("default", "默认", fullHeight: true),
            SnapshotStateSpec("artifact-open", "展开产物", fullHeight: true),
        ],
        "chat-inline-message-edit": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("saved", "已保存")],

        // Interactive Chat Controls (7)
        "chat-approval": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("approved", "已批准")],
        "chat-plan-proposal": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("approved", "已批准")],
        "chat-activity": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")],
        "chat-task-run": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")],
        "chat-voice-session": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("recording", "录音中")],
        "chat-composer": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("draft", "已输入草稿")],
        "chat-composer-run-actions": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("running", "运行中")],

        // Interactive Core Controls (15)
        "tabs": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("access", "访问页签")],
        "segmented-control": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("active", "切换有效")],
        "carousel": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("auth", "第二张卡片")],
        "pagination": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("page-3", "第 3 页")],
        "page-transition": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("step-2", "切换后")],
        "switch": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("off", "已关闭")],
        "checkbox": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("unchecked", "未勾选")],
        "checkbox-field": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("unchecked", "未勾选")],
        "checkbox-group": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("multi", "多选态")],
        "radio-group": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("build", "选择研发")],
        "color-swatch-group": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("build", "选择研发色")],
        "theme-mode-button": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("active", "已切换")],
        "empty-state": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("loaded", "已载入")],
        "password-input": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("visible", "显示明文")],
        "chat-sidebar-toggle": [SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "已展开")],
    ]

    static func states(for fixtureId: String) -> [SnapshotStateSpec] {
        interactiveMap[fixtureId] ?? defaultSingle
    }
}
