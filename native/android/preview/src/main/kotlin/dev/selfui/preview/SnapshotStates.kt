package dev.selfui.preview

internal data class SnapshotStateSpec(
    val id: String,
    val label: String,
    val fullHeight: Boolean = false,
)

internal object SnapshotStates {
    private val defaultSingle = listOf(SnapshotStateSpec("default", "浅色默认"))

    private val fullHeightOverlayStates: Set<String> = setOf(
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
    )

    private val interactiveMap: Map<String, List<SnapshotStateSpec>> = mapOf(
        // Modals & Overlays (11)
        "dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开弹层", true)),
        "confirm-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "危险确认", true)),
        "form-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开表单", true)),
        "secret-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "查看密钥", true)),
        "account-password-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "修改密码", true)),
        "account-oauth-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "关联弹窗", true)),
        "chat-project-dialog" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "新建项目", true)),
        "action-menu" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开菜单", true)),
        "popover" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开浮层")),
        "tooltip" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "显示提示")),
        "image-viewer" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "全屏预览", true)),

        // Feedback, Error & Load States (4, +6)
        "toast-provider" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("visible", "显示提示")),
        "feedback-provider" to listOf(
            SnapshotStateSpec("default", "默认"),
            SnapshotStateSpec("notice", "消息通知"),
            SnapshotStateSpec("confirm", "确认弹窗", true),
        ),
        "error-boundary" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("failed", "错误回退")),
        "load-state" to listOf(
            SnapshotStateSpec("default", "默认"),
            SnapshotStateSpec("loading", "加载中"),
            SnapshotStateSpec("error", "加载失败"),
        ),

        // Pickers & Disclosures (6)
        "select" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开下拉", true)),
        "date-field" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "展开日历", true)),
        "autocomplete" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("filtered", "候选列表", true)),
        "disclosure" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("expanded", "展开详情")),
        "collapse" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("expanded", "展开条目")),
        "nav-group" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")),

        // App Workflows & Panels (7, +9)
        "sign-in" to listOf(
            SnapshotStateSpec("default", "默认", true),
            SnapshotStateSpec("error", "校验失败", true),
            SnapshotStateSpec("signed-in", "已登录", true),
        ),
        "auth-settings" to listOf(SnapshotStateSpec("default", "默认", true), SnapshotStateSpec("verified", "验证成功", true)),
        "account-settings" to listOf(
            SnapshotStateSpec("default", "默认", true),
            SnapshotStateSpec("password-dialog", "修改密码", true),
        ),
        "app-shell" to listOf(SnapshotStateSpec("default", "默认", true), SnapshotStateSpec("members", "成员视图", true)),
        "chat" to listOf(
            SnapshotStateSpec("default", "默认", true),
            SnapshotStateSpec("approval", "审批队列", true),
            SnapshotStateSpec("plan", "执行计划", true),
        ),
        "chat-workspace" to listOf(
            SnapshotStateSpec("default", "默认", true),
            SnapshotStateSpec("artifact-open", "展开产物", true),
        ),
        "chat-inline-message-edit" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("saved", "已保存")),

        // Interactive Chat Controls (7)
        "chat-approval" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("approved", "已批准")),
        "chat-plan-proposal" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("approved", "已批准")),
        "chat-activity" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")),
        "chat-task-run" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("collapsed", "已收起")),
        "chat-voice-session" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("recording", "录音中")),
        "chat-composer" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("draft", "已输入草稿")),
        "chat-composer-run-actions" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("running", "运行中")),

        // Interactive Core Controls (15)
        "tabs" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("access", "访问页签")),
        "segmented-control" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("active", "切换有效")),
        "carousel" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("auth", "第二张卡片")),
        "pagination" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("page-3", "第 3 页")),
        "page-transition" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("step-2", "切换后")),
        "switch" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("off", "已关闭")),
        "checkbox" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("unchecked", "未勾选")),
        "checkbox-field" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("unchecked", "未勾选")),
        "checkbox-group" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("multi", "多选态")),
        "radio-group" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("build", "选择研发")),
        "color-swatch-group" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("build", "选择研发色")),
        "theme-mode-button" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("active", "已切换")),
        "empty-state" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("loaded", "已载入")),
        "password-input" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("visible", "显示明文")),
        "chat-sidebar-toggle" to listOf(SnapshotStateSpec("default", "默认"), SnapshotStateSpec("open", "已展开")),
    )

    fun statesFor(fixtureId: String): List<SnapshotStateSpec> =
        interactiveMap[fixtureId] ?: defaultSingle

    fun isOverlayFullHeight(fixtureId: String, stateId: String): Boolean =
        fullHeightOverlayStates.contains("$fixtureId:$stateId")
}
