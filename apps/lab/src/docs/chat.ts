import type { ApiRow, ComponentDoc } from "./types";

function chatDoc(
  id: string,
  name: string,
  summary: string,
  usage: string,
  api: ApiRow[],
  notes: string[] = [],
): ComponentDoc {
  return {
    id,
    name,
    category: "chat",
    kind: "component",
    summary,
    description:
      summary +
      " 可独立预览、组合和验证；不包含模型、工具执行、上传、权限或持久化运行时。",
    importStatement: `import { ${name} } from "@selfui/application";`,
    usage,
    api,
    notes: ["这是公共组件的唯一文档，应用只引用此条目，不维护副本。", ...notes],
  };
}
const prop = (
  name: string,
  type: string,
  description: string,
  required = false,
): ApiRow => ({ name, type, description, required });

export const chatDocs: ComponentDoc[] = [
  chatDoc(
    "chat-page",
    "ChatPage",
    "对话页面的可组合根布局、侧栏插槽和局部主题。",
    `<ChatPage
  appearance="agent"
  sidebar={<ChatHistorySidebar groups={groups} />}
  sidebarOpen={navigationOpen}
  onSidebarOpenChange={setNavigationOpen}
>
  {children}
</ChatPage>`,
    [
      prop(
        "appearance",
        '"agent"',
        "显式启用编程对话外观，不传则保留现有外观。",
      ),
      prop(
        "sidebar",
        "ReactNode",
        "可选历史侧栏；宽屏固定，窄屏通过 sidebarOpen 切换为左侧抽屉。",
      ),
      prop(
        "sidebarOpen / onSidebarOpenChange",
        "boolean / (open: boolean) => void",
        "窄屏抽屉受控状态；支持遮罩点击与 Escape 关闭。",
      ),
      prop(
        "sidebarCloseLabel",
        "string",
        "遮罩按钮的无障碍关闭文案，默认“关闭会话导航”。",
      ),
      prop("sidebarCollapsed / sidebarId", "boolean / string", "可选桌面折叠状态和供触发按钮引用的 ID，独立于窄屏抽屉。"),
      prop("children", "ReactNode", "组合标题、聊天记录和输入框。"),
      prop("notice", "ReactNode", "ChatPageNotice 显示加载提示或错误，不改变侧栏布局。"),
    ],
  ),
  chatDoc(
    "chat-header",
    "ChatHeader",
    "对话标题、副标题和前后操作插槽。",
    `<ChatHeader title="当前会话" subtitle="project · main" leading={backButton} actions={menuButton} />`,
    [
      prop("title", "string", "会话标题。", true),
      prop("wideActions", "ReactNode", "宽视图操作；对话列小于 600px 时收起。"),
      prop(
        "subtitle / status / leading / actions",
        "ReactNode",
        "副标题、状态、返回和菜单插槽。",
      ),
    ],
  ),
  chatDoc(
    "chat-workspace",
    "ChatWorkspace",
    "聊天区域与可选产物面板的布局容器。",
    `<ChatWorkspace artifactOpen>
  <section>对话</section>
  <ChatArtifactPanel>产物</ChatArtifactPanel>
</ChatWorkspace>`,
    [
      prop("artifactOpen", "boolean", "是否显示并排产物布局。"),
      prop(
        "artifact",
        "ReactNode",
        "独立产物插槽；提供时将子内容包在稳定的会话列中。",
      ),
      prop("children", "ReactNode", "内容和可选产物区域。"),
      prop("onFilesDrop", "(files: readonly File[]) => void", "接收会话区域内的文件拖放；已由输入框处理的文件不会重复交付。"),
    ],
    ["它是布局组件，不是 AI-Agent → Chat 应用本身。useChatWorkspaceControls 将侧栏、查找、快捷键、焦点和审阅状态统一交给公共层。"],
  ),
  chatDoc(
    "chat-header-actions",
    "ChatHeaderActions",
    "公共标题栏查找、文件审阅和更多操作；窄屏保留独立查找按钮。",
    `<ChatHeader title={title}
  leading={<ChatSidebarToggle {...workspace.sidebarToggle} />}
  actions={<ChatHeaderActions find={workspace.findToggle} review={review} items={menu} />}
/>`,
    [
      prop("find / review", "{ open: boolean; onToggle: () => void }", "可选受控入口。审阅还接受 disabled 和 label。"),
      prop("items", "readonly ActionMenuItem[]", "共用会话菜单项；为空时隐藏三个点。"),
    ],
    ["与 useChatWorkspaceControls、ChatThread.find 和 ChatFileReview 组合。侧栏全局搜索不在标题栏菜单中。"],
  ),
  chatDoc(
    "chat-user-message",
    "ChatUserMessage",
    "用户消息、附件、复制和行内编辑使用同一公共呈现。",
    `<ChatUserMessage text={prompt} attachments={attachments} onEdit={replaceText} />`,
    [
      prop("text", "string", "用户消息文本。", true),
      prop("attachments", "readonly ChatAttachment[]", "关联的附件。"),
      prop("onEdit / allowEditing", "((text: string) => void) / boolean", "宿主确认并提交编辑；组件管理输入、取消与焦点。"),
      prop("steeringLabel", "string", "可选的引导消息标签。"),
    ],
    ["ChatTurn 提供语义分组，包含用户消息、回复和执行过程。"],
  ),
  chatDoc(
    "chat-reply-actions",
    "ChatReplyActions",
    "回复的复制、互斥反馈、重试、分支与审阅入口。",
    `<ChatReplyActions copy={reply} allowFeedback onRetry={retry} onFork={fork} />`,
    [
      prop("copy", "string", "有内容才显示复制按钮。"),
      prop("allowFeedback / feedback / onFeedbackChange", "boolean / ChatReplyFeedback / callback", "可使用本地反馈状态，也可由宿主控制。"),
      prop("onRetry / onFork / onRestorePrompt / onReview", "() => void", "只显示已提供的动作；不会自行重试、分支或写入草稿。"),
    ],
  ),
  chatDoc(
    "chat-project-dialog",
    "ChatProjectDialog",
    "添加聊天项目的表单、即时校验和提交反馈，不访问文件系统。",
    `{open && <ChatProjectDialog onCreate={createProject} onClose={close} validate={validateName} />}`,
    [
      prop("onCreate", "(title: string) => void | Promise<void>", "宿主创建项目；拒绝 Promise 会保留输入并显示错误。", true),
      prop("onClose", "() => void", "取消或成功时由宿主卸载弹窗。", true),
      prop("validate / description", "((title: string) => string | undefined) / string", "可选的宿主命名策略与说明。"),
    ],
  ),
  chatDoc(
    "chat-command-activity",
    "ChatCommandActivity",
    "命令状态和用时摘要、折叠以及 Shell 输出统一呈现。",
    `<ChatCommandActivity command={command} output={output} status={status} durationMs={elapsed} />`,
    [
      prop("command / output", "string", "命令和输出均只显示为文本。", true),
      prop("status / durationMs / exitCode / directory", "ChatActivityStatus / number / number / string", "提供宿主事实，不执行命令；手动折叠优先于状态建议。"),
    ],
  ),
  chatDoc(
    "chat-composer-select",
    "ChatComposerSelect",
    "项目、执行位置和权限的公共单选菜单与图标。",
    `<ChatComposerSelect label="选择项目" kind="project" value={id} options={choices} onValueChange={select} />`,
    [
      prop("label / kind", "string / project | local | worktree | restricted | full-access", "只能选择外观与无障碍标签；不授予权限。", true),
      prop("value / options / onValueChange", "string / readonly ChatComposerChoice[] / callback", "由宿主提供受控的当前值、可选项和回调。", true),
      prop("summary / description / showChevron", "ReactNode / string / boolean", "可选的按钮摘要、菜单说明与显示策略。"),
    ],
    ["ChatComposerAttachmentsMenu 提供附件入口及扩展项；ChatComposerPlanButton 提供计划模式状态和关闭操作。"],
  ),
  chatDoc(
    "chat-plan-proposal",
    "ChatPlanProposal",
    "助手的建议计划和可选实施动作。",
    `<ChatPlanProposal items={plan} note={summary} onApply={requestImplementation} />`,
    [
      prop("items", "readonly ChatPlanItem[]", "建议步骤。", true),
      prop("note / onApply / applyDisabled", "ReactNode / (() => void) / boolean", "可选说明和由宿主管控的实施入口。"),
    ],
  ),
  chatDoc(
    "chat-thread",
    "ChatThread",
    "尊重阅读位置的聊天记录和回到最新内容操作。",
    `<ChatThread initialPosition="end">{messages}</ChatThread>`,
    [
      prop("children", "ReactNode", "消息内容。", true),
      prop("initialPosition", '"start" | "end"', "初次展示位置，默认 end。"),
      prop("find", "{ open: boolean; onClose: () => void }", "查找当前可见记录，标注命中并支持上下定位和 Escape。"),
    ],
    ["读者向上滚动后不强制跟随新增内容。"],
  ),
  chatDoc(
    "chat-message",
    "ChatMessage",
    "用户消息与助手消息的独立展示容器。",
    `<ChatMessage speaker="user">请检查布局</ChatMessage>`,
    [
      prop("speaker", '"user" | "assistant"', "消息角色，只影响展示。", true),
      prop(
        "actions",
        "ReactNode",
        "可选的消息操作；用户消息操作呈现在气泡外。",
      ),
      prop("children", "ReactNode", "消息内容。"),
    ],
  ),
  chatDoc(
    "chat-content",
    "ChatContent",
    "安全文本和 fenced code 的回复内容。",
    `<ChatContent appearance="agent" text={replyText} />`,
    [
      prop(
        "text",
        "string",
        "回复原文；代码围栏按代码块展示，不解释 HTML。",
        true,
      ),
      prop("appearance", '"agent"', "按空行分段，并使用正文片段式代码块。"),
    ],
    ["不宣称完整 Markdown 支持；结构化富内容使用 ChatResponse 组合。"],
  ),
  chatDoc(
    "chat-response",
    "ChatResponse",
    "结构化富回复的公共排版容器。",
    `<ChatResponse>
  <h2>改动</h2><ul><li>保留编辑器节点</li></ul>
  <blockquote>等待人工确认</blockquote>
</ChatResponse>`,
    [prop("children", "ReactNode", "宿主提供的安全 React 富内容。", true)],
    ["不使用原始 HTML 注入，不解析执行模型提供的代码。"],
  ),
  chatDoc(
    "chat-follow-ups",
    "ChatFollowUps",
    "回复后的独立追问建议；只把选择交回宿主，不自动发送。",
    `<ChatFollowUps items={suggestions} onSelect={(id) => fillDraft(id)} />`,
    [
      prop(
        "items",
        "readonly ChatFollowUpItem[]",
        "稳定 ID、标签、可选说明和图标。",
        true,
      ),
      prop(
        "onSelect",
        "(id: string) => void",
        "宿主决定填入草稿或执行其他操作。",
        true,
      ),
      prop("label / className", "string / string", "分组标题和可选样式类。"),
    ],
    ["不会自动提交、发送、执行命令或保存建议状态。"],
  ),
  chatDoc(
    "chat-activity",
    "ChatActivity",
    "执行过程摘要、状态与独立折叠。",
    `<ChatActivity label="执行过程" status="running">{steps}</ChatActivity>`,
    [
      prop("label", "string", "过程摘要。", true),
      prop(
        "meta",
        "ReactNode",
        "可选的用时等附加信息，独立作为折叠按钮的无障碍描述。",
      ),
      prop(
        "status",
        '"running" | "complete" | "error" | "waiting" | "stopped"',
        "状态事实由宿主提供。",
      ),
      prop("defaultOpen", "boolean", "初始是否展开。"),
      prop(
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "可选受控展开；阶段切换可收起过程，不重建子工具。",
      ),
      prop("children", "ReactNode", "过程内容。", true),
    ],
  ),
  chatDoc(
    "chat-plan",
    "ChatPlan",
    "可折叠的执行计划、步骤状态和完成进度。",
    `<ChatPlan items={[{ id: "inspect", title: "检查输入布局", status: "running" }]} />`,
    [
      prop(
        "items",
        "readonly ChatPlanItem[]",
        "稳定 ID、标题、可选详情和 pending/running/complete/blocked 状态。",
        true,
      ),
      prop("label", "string", "计划标题，默认“执行计划”。"),
      prop(
        "defaultOpen / open / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "非受控初始展开或受控展开，不重建计划项。",
      ),
    ],
    ["任务状态由宿主提供；组件不执行任务、不写文件，也不推断下一步。"],
  ),
  chatDoc(
    "chat-tool-call",
    "ChatToolCall",
    "命令、搜索、文件修改和工具调用的折叠行。",
    `<ChatToolCall label="运行测试" kind="command" status="complete">{output}</ChatToolCall>`,
    [
      prop("label", "ReactNode", "操作摘要。", true),
      prop(
        "expandedLabel",
        "ReactNode",
        "宽视图展开时可用简短摘要替代原始命令；窄视图保留原摘要。",
      ),
      prop(
        "patch / icon",
        "readonly ChatDiffLine[] / ReactNode",
        "可选变更计数和工具类型图标。",
      ),
      prop("kind", '"command" | "search" | "edit" | "tool"', "展示类型。"),
      prop(
        "status / meta / defaultOpen",
        "ChatActivityStatus / ReactNode / boolean",
        "状态、紧跟摘要的附加描述与初始展开；状态只影响此工具，不覆盖子工具。",
      ),
      prop(
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "可选受控展开。",
      ),
    ],
  ),
  chatDoc(
    "chat-exploration",
    "ChatExploration",
    "依原始顺序展示搜索和读取文件的步骤。",
    `<ChatExploration steps={[{ kind: "search", query: "layout" }, { kind: "read", path: "src/example.ts" }]} onOpenFile={openFile} />`,
    [
      prop(
        "steps",
        "readonly ChatExplorationStep[]",
        "搜索词或只读文件路径。",
        true,
      ),
      prop(
        "onOpenFile",
        "(path: string) => void",
        "请求宿主展示选中的文件；组件不读磁盘。",
      ),
    ],
  ),
  chatDoc(
    "chat-tool-details",
    "ChatToolDetails",
    "把工具的参数、返回和元信息放在同一详情区。",
    `<ChatToolDetails sections={[{ label: "参数", value: "{}", format: "code" }, { label: "结果", value: "2 matches" }]} />`,
    [
      prop(
        "sections",
        "readonly ChatToolDetail[]",
        "带标签的纯文本或预格式化文本字段。",
        true,
      ),
      prop(
        "metadata",
        "readonly { label: string; value: string }[]",
        "可选的服务名、工具名等元信息。",
      ),
    ],
  ),
  chatDoc(
    "chat-command-output",
    "ChatCommandOutput",
    "带目录、换行、复制和明确退出状态的只读终端记录。",
    `<ChatCommandOutput command="npm test" output={output} directory={cwd} exitCode={1} />`,
    [
      prop("command / output", "string", "命令和输出作为纯文本展示。", true),
      prop(
        "directory",
        "string",
        "可选的工作目录标签，宽窄视图均展示；不读取实际路径。",
      ),
      prop("status", "ChatActivityStatus", "没有退出码时使用的状态。"),
      prop("exitCode", "number", "显式退出码；缺省时不显示任何退出码。"),
    ],
  ),
  chatDoc(
    "chat-file-diff",
    "ChatFileDiff",
    "带行号、符号和独立滚动的文件差异。",
    `<ChatFileDiff filename="example.ts" lines={[{ kind: "add", text: "const ready = true;", newLine: 1 }]} />`,
    [
      prop("filename", "string", "文件名。", true),
      prop(
        "lines",
        "readonly ChatDiffLine[]",
        "context/add/remove 文本和可选行号。",
        true,
      ),
      prop(
        "onOpenFile",
        "(filename: string) => void",
        "提供时标题文件名可点击。",
      ),
      prop("showHeader", "boolean", "嵌入其他带标题和计数的区域时可关闭。"),
    ],
  ),
  chatDoc(
    "chat-change-summary",
    "ChatChangeSummary",
    "紧凑变更卡片：顶部摘要和审阅入口保持可见，长文件列表独立限高滚动。",
    `<ChatChangeSummary files={changedFiles} onOpenFile={openFile} action={reviewButton} />`,
    [
      prop(
        "files",
        "readonly ChatReviewFile[]",
        "文件路径与差异；文件名和目录分层展示，完整路径作为行按钮的无障碍名称和提示。不读取磁盘。",
        true,
      ),
      prop("onOpenFile", "(path: string) => void", "向宿主传递选中的路径。"),
      prop(
        "label / action",
        "ReactNode",
        "顶部计数摘要和可选审阅按钮，不再占用文件列表宽度。",
      ),
      prop(
        "showCounts",
        "boolean",
        "默认在每行右侧显示增删行；false 仅隐藏行数，不隐藏目录或文件入口。",
      ),
    ],
    [
      "少量文件自然高度；列表上限为 16rem，窄容器为 13rem，且不超过视口高度的 40%。超出后可滚动到全部文件，标题与审阅入口不随列表滚动。",
    ],
  ),
  chatDoc(
    "chat-file-review",
    "ChatFileReview",
    "文件差异和原文的只读审阅，可切换并复制当前视图。",
    `<ChatFileReview file={selectedFile} onClose={() => setSelectedFile(null)} />`,
    [
      prop(
        "file",
        "ChatReviewFile | null",
        "路径、差异行和可选原文；null 表示关闭。",
        true,
      ),
      prop("onClose", "() => void", "请求宿主关闭审阅。", true),
      prop(
        "files / onSelectFile",
        "readonly ChatReviewFile[] / (path: string) => void",
        "可选多文件集合和选择回调；由宿主管理当前 file，不读取路径。",
      ),
      prop(
        "dock",
        "boolean",
        "在 agent 工作区中，视口至少 1024px 时停靠，否则使用对话框。",
      ),
    ],
    ["未修改的文件只显示原文，不显示空差异。打开文件不读磁盘。"],
  ),
  chatDoc(
    "chat-approval",
    "ChatApproval",
    "转交用户明确决定并防止异步重复提交的批准界面。",
    `<ChatApproval description="需要人工批准" command="git push" onDecision={hostDecision} />`,
    [
      prop("command / description", "string", "操作及风险说明。", true),
      prop(
        "onDecision",
        '(decision: "allow-once" | "allow-session" | "deny") => void | Promise<void>',
        "宿主收到用户决定后落实实际权限策略。",
        true,
      ),
    ],
    ["无默认批准、执行或持久化逻辑；失败不显示已获授权。"],
  ),
  chatDoc(
    "chat-attachments",
    "ChatAttachments",
    "横向图片缩略图，点击查看大图；普通文件保留名称和精确移除。",
    `<ChatAttachments items={[{ id: "a", name: "reference.png", image: { src: imageUrl, alt: "布局参考" } }]} onRemove={removeAttachment} />`,
    [
      prop(
        "items",
        "readonly ChatAttachment[]",
        "稳定 ID、名称、可选详情；image 提供 src、可选 thumbnailSrc / alt，thumbnail 可自定义缩略图。图片不显示文件名，但保留无障碍名称。",
        true,
      ),
      prop(
        "onRemove",
        "(id: string) => void",
        "仅回调选择项，不读文件或上传。",
      ),
    ],
    [
      "图片横向滚动、不换行，点击内置公共图片预览；移除与预览是独立按钮。URL / thumbnail 由宿主提供并管理生命周期，组件不读文件、不创建或回收 URL、不上传。",
    ],
  ),
  chatDoc(
    "chat-attachment-preview",
    "ChatAttachmentPreview",
    "宿主控制选中图片的只读大图预览，支持上一张、下一张和键盘关闭。",
    `<ChatAttachmentPreview items={attachments} activeId={selectedId} onActiveIdChange={setSelectedId} />`,
    [
      prop(
        "items",
        "readonly ChatAttachment[]",
        "只预览具有 image.src 的图片，不读取路径。",
        true,
      ),
      prop(
        "activeId",
        "string | null",
        "宿主选中的图片 ID；null 或无效 ID 不展示。",
        true,
      ),
      prop(
        "onActiveIdChange",
        "(id: string | null) => void",
        "切换图片或请求关闭，null 表示关闭。",
        true,
      ),
    ],
    [
      "大图按比例容纳，左右方向键切图、Escape 关闭并恢复焦点；加载失败可显式重试，不自动重试、不下载或上传。",
    ],
  ),
  chatDoc(
    "chat-composer",
    "ChatComposer",
    "提供固定两排面板和可在单行与多行间切换的输入框，保留编辑器身份和输入法状态。",
    `<ChatComposer layout="panel" aria-label="消息" value={draft} onValueChange={setDraft} onSubmit={send} submitDisabled={busy} trailing={sendButton} />`,
    [
      prop(
        "value / onValueChange",
        "string / (value: string) => void",
        "草稿由宿主控制。",
        true,
      ),
      prop("onSubmit", "FormEventHandler<HTMLFormElement>", "提交回调。", true),
      prop(
        "layout",
        '"stacked" | "adaptive" | "panel"',
        "panel 固定上方编辑、下方操作；adaptive 按实际折行、宽度与附件切换单行和展开形态。",
      ),
      prop(
        "submitDisabled",
        "boolean",
        "阻止 Enter 和表单提交，不清除下一条草稿。",
      ),
      prop(
        "attachments / leading / options / trailing / footer",
        "ReactNode",
        "附件在编辑区上方；展开时前置操作在左，选项在右，主操作在最右。",
      ),
      prop(
        "wideOptions / footerContext",
        "ReactNode",
        "窄视图省略的附加选择项和工作上下文。",
      ),
      prop("queue", "ReactNode", "在表单外组合队列。panel 搭配 ChatMessageQueue 的 dock 形态贴在编辑区上缘。"),
      prop("before", "ReactNode", "表单上方的命令建议或其他上下文。"),
      prop("onFilesDrop / onFilesPaste", "(files: readonly File[]) => void", "接收拖放或粘贴的附件；混合粘贴保留文字，文件验证和使用由宿主负责。"),
    ],
  ),
  chatDoc(
    "chat-composer-menu",
    "ChatComposerMenu",
    "聊天编辑区的轻量菜单，支持纯图标或图标加当前值，优先向上打开。",
    `<ChatComposerMenu label="选择环境" icon={<Folder />} summary="本机" items={environmentActions} />`,
    [
      prop("label", "string", "按钮的可访问名称。", true),
      prop("items", "readonly ActionMenuItem[]", "宿主提供菜单选项和动作。", true),
      prop("icon / summary", "ReactNode", "可选图标和当前值；窄输入区优先保留图标。"),
      prop("tone / showChevron", '"default" | "warning" / boolean', "可选警示色和下拉箭头；不会更改权限或提交草稿。"),
      prop("open / onOpenChange", "boolean / (open: boolean) => void", "可选受控开关。"),
    ],
  ),
  chatDoc(
    "chat-composer-model-picker",
    "ChatComposerModelPicker",
    "用一个触发器展示当前模型及推理强度，支持键盘选择和禁用项。",
    `<ChatComposerModelPicker models={models} efforts={efforts} model={model} effort={effort} onModelChange={setModel} onEffortChange={setEffort} />`,
    [
      prop("models / efforts", "readonly ChatComposerChoice[]", "宿主给定可选模型和推理强度。", true),
      prop("model / effort", "string", "当前选中值。", true),
      prop("contextUsage", "{ used: number; limit: number; label?: string }", "可选的上下文用量环。数值来自宿主；没有有效统计时不显示。"),
      prop("onModelChange / onEffortChange", "(value: string) => void", "只更新选择，不提交草稿。", true),
    ],
  ),
  chatDoc(
    "chat-composer-run-actions",
    "ChatComposerRunActions",
    "根据当前运行状态显示发送、排队、引导或停止。",
    `<ChatComposer trailing={<ChatComposerRunActions mode={action} canSubmit={hasDraft} onStop={running ? stop : undefined} />} />`,
    [
      prop("mode", '"send" | "queue" | "steer"', "决定提交动作名称；实际提交仍由表单宿主处理。"),
      prop("canSubmit", "boolean", "是否可提交当前草稿。", true),
      prop("onStop", "() => void", "仅有可中断的运行时提供。停止不会提交表单。"),
    ],
  ),
  chatDoc(
    "chat-message-queue",
    "ChatMessageQueue",
    "可预览、编辑、删除、引导、重试及继续发送的受控消息队列。",
    `<ChatMessageQueue items={pending} paused={paused} onResume={resume} onEdit={edit} onRemove={remove} onSteer={steer} />`,
    [
      prop("items", "readonly ChatQueuedMessage[]", "消息文本、附件和发送状态；previewAttachment 可为 dock 行提供缩略图。", true),
      prop("layout", '"inline" | "dock"', "dock 展示直接删除和紧凑行布局；可放在 ChatComposer.queue。"),
      prop("paused / onResume", "boolean / () => void", "宿主管理中断和恢复；界面不会自动出队。"),
      prop("onEdit / onRemove / onSteer / onRetry", "callbacks", "只展示宿主已接入的队列动作。"),
      prop("onEditingChange", "(id: string | null) => void", "用稳定回调暂停正在编辑的条目，关闭编辑器后释放。"),
    ],
  ),
  chatDoc(
    "chat-inline-message-edit",
    "ChatInlineMessageEdit",
    "用户消息原地编辑，不覆盖主输入框草稿。",
    `<ChatInlineMessageEdit initialValue={original} onCancel={cancelEdit} onSubmit={replaceMessage} />`,
    [
      prop("initialValue", "string", "待编辑消息的原始文本；用消息 ID 作为 React key。", true),
      prop("onCancel / onSubmit", "() => void / (text: string) => void", "取消或确认修改；宿主管理历史、冲突和重新执行。", true),
      prop("allowEmpty / confirmLabel / children", "boolean / string / ReactNode", "可允许只保留附件的消息、设置确认文案和显示关联内容。"),
    ],
  ),
  chatDoc(
    "chat-landing",
    "ChatLanding",
    "在第一条消息之前显示欢迎文案和居中输入框。",
    `<ChatLanding title="接下来要做什么？">{composer}</ChatLanding>`,
    [prop("title / description", "string / ReactNode", "欢迎标题和可选说明。", true), prop("children", "ReactNode", "输入框及项目、执行位置等上下文。", true)],
  ),
  chatDoc(
    "chat-message-actions",
    "ChatMessageActions",
    "回复操作的可访问分组与公共触点样式。",
    `<ChatMessageActions>{copyButton}{feedbackButtons}</ChatMessageActions>`,
    [prop("children", "ReactNode", "复制、反馈、重试等明确回调的操作。", true)],
  ),
  chatDoc(
    "chat-artifact-panel",
    "ChatArtifactPanel",
    "聊天产物和预览的独立展示面板。",
    `<ChatArtifactPanel aria-label="产物">{artifact}</ChatArtifactPanel>`,
    [prop("children", "ReactNode", "宿主提供的产物、代码或预览。", true)],
  ),
  chatDoc(
    "sandbox-preview",
    "SandboxPreview",
    "具有 opaque-origin 和默认禁用脚本的受限预览。",
    `<SandboxPreview title="静态预览" srcDoc={cspBoundDocument} />`,
    [
      prop(
        "srcDoc / title",
        "string",
        "宿主提供 CSP 约束后的页面与可访问标题。",
        true,
      ),
      prop(
        "executable",
        "boolean",
        "默认 false；脚本须有宿主显式同意与安全策略。",
      ),
    ],
    ["不得添加 allow-same-origin；CSP 和内容验证仍由宿主负责。"],
  ),
  chatDoc(
    "chat-session-navigation",
    "ChatSessionNavigation",
    "受控的紧凑会话分组、当前项和新建动作。",
    `<ChatSessionNavigation groups={groups} onSelect={selectSession} onCreate={createSession} />`,
    [
      prop(
        "items / groups",
        "readonly ChatSessionItem[] / ChatSessionGroup[]",
        "二选一。分组可承载优先事项、项目、右侧动作、空状态和折叠状态；条目支持 description、context、current、unread、leading 和 trailing。",
      ),
      prop("onSelect", "(id: string) => void", "选择会话。", true),
      prop(
        "onCreate / createLabel",
        "() => void / string",
        "可选创建入口及文本，不持久化会话。",
      ),
    ],
  ),
  chatDoc(
    "chat-history-sidebar",
    "ChatHistorySidebar",
    "参考桌面编码应用的固定历史侧栏，以置顶和项目分组呈现紧凑会话列表。",
    `<ChatHistorySidebar groups={groups} onSelect={selectSession} onCreate={createSession} createLabel="新聊天" />`,
    [
      prop(
        "items / groups",
        "readonly ChatSessionItem[] / ChatSessionGroup[]",
        "二选一。groups 用于优先事项、置顶、项目和自定义会话分区，并支持子分组、折叠、折叠状态摘要及区内操作。",
      ),
      prop("onSelect", "(id: string) => void", "选择会话。", true),
      prop(
        "onCreate / createLabel",
        "() => void / string",
        "紧凑的新建对话入口。",
      ),
      prop(
        "title / brand / footer",
        "string / ReactNode / ReactNode",
        "无障碍标题、顶部品牌位和可选底部内容。",
      ),
      prop("brandMenu", "{ label: string; items: readonly ActionMenuItem[] }", "宿主提供可切换的视图时，把纯文字或非交互品牌节点作为菜单触发内容。"),
      prop(
        "headerActions / toolbar",
        "ReactNode / ReactNode",
        "顶部活动视图、搜索与关闭动作，以及可选工具栏。",
      ),
    ],
    [
      "作为 ChatPage.sidebar 使用；窄屏复用同一分组数据打开左侧抽屉，搜索由宿主提供为独立命令面板。",
      "组件只呈现宿主提供的标题、摘要、上下文、未读状态和回调，不读取本机会话。",
    ],
  ),
  chatDoc(
    "chat-activity-view-button",
    "ChatActivityViewButton",
    "用铃铛打开侧栏活动视图；待处理状态可独立于选中状态提示。",
    `<ChatActivityViewButton active={showActivity} needsAttention={hasUnread} onActiveChange={setShowActivity} />`,
    [
      prop("active", "boolean", "当前是否显示活动视图。", true),
      prop("needsAttention", "boolean", "显示提示点与无障碍状态；不请求系统通知权限。"),
      prop("onActiveChange", "(active: boolean) => void", "由宿主切换视图。", true),
    ],
  ),
  chatDoc(
    "chat-conversation-sidebar",
    "ChatConversationSidebar",
    "共享一份数据的活动、分组会话和搜索侧栏。",
    `const actions = useChatConversationActions({ conversations, projects, commands });
<ChatConversationSidebar
  conversations={conversations} projects={projects} actions={actions} currentId={activeId}
  preferences={preferences} onPreferencesChange={setPreferences}
  onSelect={select} onCreate={create} searchOpen={searchOpen} onSearchOpenChange={setSearchOpen}
/>
{actions.dialogs}`,
    [
      prop("conversations / projects / currentId", "ChatConversation[] / ChatConversationProject[] / string", "按稳定 ID 识别聊天、项目和当前会话。", true),
      prop("actions", "ChatConversationActions", "与标题栏共享可选命令、复制、重命名和删除确认弹层。", true),
      prop("viewSwitcherLabel", "string", "启用公共的项目/列表切换入口；自定义 brandMenu 优先。"),
      prop("preferences / onPreferencesChange", "ChatHistoryPreferences / (next) => void", "受控活动视图、分组、排序和折叠状态。", true),
      prop("onSelect / onCreate / onAddProject", "callbacks", "选择、在项目中新建聊天，以及进入宿主的项目添加流程。"),
      prop("searchOpen / onSearchOpenChange", "boolean / (open: boolean) => void", "可连接宿主快捷键，搜索标题、摘要、项目和可选 searchText。", true),
      prop("extraActions", "(chat) => readonly ActionMenuItem[]", "宿主自己的分支、复制、打开窗口等动作。"),
    ],
    [
      "「项目」与「最近」独立折叠。「最近」选项可调整组织方式和排序；没有常驻底栏。",
      "不发送模型请求、不写入存储、不读取本机 Codex 聊天。删除由宿主校验权限并提交。",
    ],
  ),
  chatDoc(
    "chat-run-notice",
    "ChatRunNotice",
    "失败、停止和普通说明的独立反馈组件。",
    `<ChatRunNotice status="error" action={retryButton}>执行失败，未自动重试。</ChatRunNotice>`,
    [
      prop(
        "status",
        '"info" | "error" | "stopped"',
        "决定反馈语义，不补造运行结果。",
      ),
      prop("children / action", "ReactNode", "说明和可选重试动作。"),
    ],
  ),
  chatDoc(
    "chat-file-list",
    "ChatFileList",
    "文件探索结果和受控选择动作。",
    `<ChatFileList items={[{ path: "src/example.ts", detail: "已检查" }]} onSelect={openFile} />`,
    [
      prop("items", "readonly ChatFileItem[]", "文件路径与可选详情。", true),
      prop(
        "onSelect",
        "(path: string) => void",
        "可选文件选择回调；未提供时为只读列表。",
      ),
    ],
  ),
];
