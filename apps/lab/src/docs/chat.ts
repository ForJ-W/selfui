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
function chatToolDoc(
  id: string,
  name: string,
  kind: "hook" | "utility",
  summary: string,
  usage: string,
  api: ApiRow[],
  notes: string[] = [],
): ComponentDoc {
  return {
    id,
    name,
    category: "chat",
    kind,
    summary,
    description:
      summary +
      " 由公共包拥有交互状态与派生逻辑；传输、设备、存储和权限仍由宿主提供。",
    importStatement: `import { ${name} } from "@selfui/application";`,
    usage,
    api,
    notes: [
      "这是公共能力的唯一文档，应用只组合它，不维护同功能副本。",
      ...notes,
    ],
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
    '对话页面的可组合根布局、侧栏插槽和局部主题。`appearance="agent"` 对齐本机 Codex App：46px 标题栏、48rem 阅读列和紧凑输入工具区。',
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
      prop(
        "sidebarCollapsed / sidebarId",
        "boolean / string",
        "可选桌面折叠状态和供触发按钮引用的 ID，独立于窄屏抽屉。",
      ),
      prop("children", "ReactNode", "组合标题、聊天记录和输入框。"),
      prop(
        "notice",
        "ReactNode",
        "ChatPageNotice 显示加载提示或错误，不改变侧栏布局。",
      ),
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
      prop(
        "onFilesDrop",
        "(files: readonly File[]) => void",
        "接收会话区域内的文件拖放；已由输入框处理的文件不会重复交付。",
      ),
    ],
    [
      "它是布局组件，不是 AI-Agent → Chat 应用本身。useChatWorkspaceControls 将侧栏、查找、快捷键、焦点和审阅状态统一交给公共层。",
    ],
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
      prop(
        "find / review",
        "{ open: boolean; onToggle: () => void }",
        "可选受控入口。审阅还接受 disabled 和 label。",
      ),
      prop(
        "items",
        "readonly ActionMenuItem[]",
        "共用会话菜单项；为空时隐藏三个点。",
      ),
    ],
    [
      "与 useChatWorkspaceControls、ChatThread.find 和 ChatFileReview 组合。侧栏全局搜索不在标题栏菜单中。",
    ],
  ),
  chatDoc(
    "chat-user-message",
    "ChatUserMessage",
    "用户消息、附件、可选时间、复制和行内编辑使用同一公共呈现；操作按 Codex App 顺序排列为时间、复制、编辑，编辑态采用灰底大圆角卡片，编辑区与取消/发送共用卡片边界。",
    `<ChatUserMessage text={prompt} attachments={attachments} timestamp={{ label: "9:46" }} onEdit={replaceText} />`,
    [
      prop("text", "string", "用户消息文本。", true),
      prop("attachments", "readonly ChatAttachment[]", "关联的附件。"),
      prop(
        "onEdit / allowEditing",
        "((text: string) => void) / boolean",
        "宿主确认并提交编辑；组件管理输入、取消与焦点。",
      ),
      prop("steeringLabel", "string", "可选的引导消息标签。"),
      prop(
        "timestamp",
        "ChatReplyTimestamp",
        "可选语义时间，排在复制和编辑操作之前；只展示，不读取系统时钟。",
      ),
    ],
    ["ChatTurn 提供语义分组，包含用户消息、回复和执行过程。"],
  ),
  chatDoc(
    "chat-reply-actions",
    "ChatReplyActions",
    "回复的复制、互斥反馈、重试、分支入口与可选时间。Chat 应用常规回复按 Codex 收敛为复制和「新聊天中分支」；历史回复操作默认悬浮或聚焦显示，最新回复常显。不向回复菜单混入恢复输入或查看更改，反馈与重试仍保留为宿主显式选项。",
    `<ChatReplyActions copy={reply} onFork={fork} timestamp={{ label: "9:46" }} />`,
    [
      prop("copy", "string", "有内容才显示复制按钮。"),
      prop(
        "allowFeedback / feedback / onFeedbackChange",
        "boolean / ChatReplyFeedback / callback",
        "可使用本地反馈状态，也可由宿主控制。",
      ),
      prop(
        "onRetry / onFork / onRestorePrompt / onReview",
        "() => void",
        "只显示已提供的动作；不会自行重试、分支或写入草稿。",
      ),
      prop(
        "revealOnHover",
        "boolean",
        "仅在回复悬浮或获得焦点时显示操作和时间；聊天页只为非最新回复启用。",
      ),
      prop(
        "timestamp",
        "ChatReplyTimestamp",
        "可选语义时间，支持 label、dateTime 与完整 title；只展示，不读取系统时钟。",
      ),
    ],
  ),
  chatDoc(
    "chat-project-dialog",
    "ChatProjectDialog",
    "添加聊天项目的表单、即时校验和提交反馈，不访问文件系统。",
    `{open && <ChatProjectDialog onCreate={createProject} onClose={close} validate={validateName} />}`,
    [
      prop(
        "onCreate",
        "(title: string) => void | Promise<void>",
        "宿主创建项目；拒绝 Promise 会保留输入并显示错误。",
        true,
      ),
      prop("onClose", "() => void", "取消或成功时由宿主卸载弹窗。", true),
      prop(
        "validate / description",
        "((title: string) => string | undefined) / string",
        "可选的宿主命名策略与说明。",
      ),
    ],
  ),
  chatDoc(
    "chat-command-activity",
    "ChatCommandActivity",
    "运行时终端图标和命令文字随状态显示动效；结束后在原位置静止，折叠不重建 Shell。",
    `<ChatCommandActivity command={command} output={output} status={status} durationMs={elapsed} />`,
    [
      prop("command / output", "string", "命令和输出均只显示为文本。", true),
      prop(
        "status / durationMs / exitCode / directory",
        "ChatActivityStatus / number / number / string",
        "提供宿主事实，不执行命令；手动折叠优先于状态建议。",
      ),
    ],
  ),
  chatDoc(
    "chat-image-activity",
    "ChatImageActivity",
    "图像活动与紧凑画廊；加载中保留占位，失败仍可打开原图，缺少预览时不留空白。",
    `<ChatImageActivity
  items={images}
  status="complete"
  defaultOpen
/>`,
    [
      prop(
        "items",
        "readonly ChatAttachment[]",
        "仅 image.src 非空的附件进入画廊。",
        true,
      ),
      prop("imageCount", "number", "可选宿主计数；超出有效图片数量的部分显示占位，最多 4 个后汇总，不请求虚构 URL。"),
      prop("label", "ReactNode", "可选完整摘要；缺省生成“已查看 N 张图像”。"),
      prop(
        "status",
        "ChatActivityStatus",
        "活动行状态，不触发工具或图片请求。",
      ),
      prop(
        "defaultOpen / open / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "默认展开画廊；可显式折叠或受控，与其它活动行共用公开折叠语义。",
      ),
    ],
    [
      "画廊使用容器查询、横向右侧渐隐、隐藏滚动条和 80px 最大高度；未加载项绝对隐藏，加载后平滑揭示。图片 URL、预览生命周期和点击后的宿主行为由调用方提供。",
    ],
  ),
  chatDoc(
    "chat-composer-select",
    "ChatComposerSelect",
    "项目、执行位置和权限的公共单选菜单与图标；权限菜单支持标题、说明、勾选与警示态，具体选项由宿主提供。",
    `<ChatComposerSelect label="选择项目" kind="project" value={id} options={choices} onValueChange={select} />`,
    [
      prop(
        "label / kind",
        "string / project | local | worktree | restricted | full-access",
        "只能选择外观与无障碍标签；不授予权限。",
        true,
      ),
      prop(
        "value / options / onValueChange",
        "string / readonly ChatComposerChoice[] / callback",
        "由宿主提供受控的当前值、可选项和回调。",
        true,
      ),
      prop(
        "summary / description / showChevron",
        "ReactNode / string / boolean",
        "可选的按钮摘要、菜单说明与显示策略。",
      ),
    ],
    [
      "ChatComposerAttachmentsMenu 提供照片、文件、移动端拍照及宿主扩展项；ChatComposerPlanButton 提供计划模式状态和关闭操作。",
    ],
  ),
  chatDoc(
    "chat-plan-proposal",
    "ChatPlanProposal",
    "助手的建议计划和可选实施动作。",
    `<ChatPlanProposal items={plan} note={summary} onApply={requestImplementation} />`,
    [
      prop("items", "readonly ChatPlanItem[]", "建议步骤。", true),
      prop(
        "note / onApply / applyDisabled",
        "ReactNode / (() => void) / boolean",
        "可选说明和由宿主管控的实施入口。",
      ),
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
      prop(
        "find",
        "{ open: boolean; onClose: () => void }",
        "查找当前可见记录，标注命中并支持上下定位和 Escape。",
      ),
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
    "安全展示普通文本或 Markdown；流式助手回复只让新增词段淡入。",
    `<ChatContent format="markdown" text={replyText} streaming={isReceiving} />`,
    [
      prop(
        "text",
        "string",
        "回复原文；代码围栏按代码块展示，不解释 HTML。",
        true,
      ),
      prop("appearance", '"agent"', "按空行分段，并使用正文片段式代码块。"),
      prop(
        "format",
        '"text" | "markdown"',
        "默认按原文显示；助手回复可选择安全 Markdown/GFM。",
      ),
      prop(
        "streaming",
        "boolean",
        "传入累计 Markdown 正文，只有追加的文字淡入。完成、停止和历史回复不传。",
      ),
    ],
    ["默认不会解析用户输入。也可以直接使用 ChatMarkdown；宿主提供的 React 富内容使用 ChatResponse 组合。"],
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
    "chat-thinking",
    "ChatThinking",
    "等待回复时独立显示浅灰色“正在思考”，不带图标、用时或折叠按钮。",
    `<ChatThinking paused={paused} />`,
    [
      prop("paused", "boolean", "暂停时显示暂停文案并停止文字动效；默认 false。"),
      prop(
        "label / pausedLabel",
        "string / string",
        "默认“正在思考”/“已暂停思考”，可由宿主提供本地化文案。",
      ),
      prop("className", "string", "可选附加样式类。"),
    ],
    [
      "宿主在收到回复、开始工具执行、停止或失败时移除此状态；组件不会创建计时器、生成思考内容或请求模型。",
      "使用礼貌的 status 公告；减少动态、强制颜色和关闭动效时保留静态可读文字。",
    ],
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
    "chat-task-run",
    "ChatTaskRun",
    "按 Codex App 习惯展示任务用时、运行状态和可折叠的执行明细，桌面执行行使用紧凑行高。",
    `<ChatTaskRun durationMs={task.elapsedMs} status={task.status} defaultOpen>
  <p>{task.summary}</p>
  <ChatExecutionGroup label="已读取文件运行了命令">{steps}</ChatExecutionGroup>
</ChatTaskRun>`,
    [
      prop(
        "durationMs",
        "number",
        "宿主测得的总用时；组件只格式化，不自行计时。",
      ),
      prop(
        "status",
        '"running" | "complete" | "error" | "waiting" | "stopped"',
        "决定默认状态文案；running 时显示等待指示。",
      ),
      prop("label", "ReactNode", "可选完整摘要；缺省由状态与中文用时生成。"),
      prop(
        "defaultOpen / open / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "非受控初始展开或受控展开；不会重置已展开的任务内容。",
      ),
      prop("children", "ReactNode", "叙述、执行分组和工具行。", true),
    ],
    ["任务状态、时钟和执行结果都由宿主提供；组件不会启动任务或访问工具。"],
  ),
  chatDoc(
    "chat-execution-group",
    "ChatExecutionGroup",
    "把同一次活动摘要中的读取、命令、编辑或验证收进一条紧凑时间线；宽窄容器均保持 4px 工具摘要间距，混合动作可用公共图标类型。",
    `<ChatExecutionGroup
  label="已读取文件运行了命令"
  status="running"
  kind="tool"
>
  <ChatCommandActivity command={command} output={output} status="complete" />
</ChatExecutionGroup>`,
    [
      prop(
        "label",
        "ReactNode",
        "活动摘要，例如“已读取文件运行了命令”或“已编辑文件运行了验证”。",
        true,
      ),
      prop(
        "status",
        "ChatActivityStatus",
        "运行中显示加载状态，失败与等待状态沿时间线着色。",
      ),
      prop(
        "kind / icon",
        "ChatToolKind / ReactNode",
        "可选公共图标类型或宿主自定义图标；缺省混合组使用层叠图标。",
      ),
      prop(
        "defaultOpen / open / onOpenChange",
        "boolean / boolean / (open: boolean) => void",
        "控制时间线显示；子工具保持独立折叠。",
      ),
      prop(
        "children",
        "ReactNode",
        "ChatToolCall、ChatCommandActivity 或说明内容。",
        true,
      ),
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
    "文件读取、命令、搜索、文件修改和工具调用的折叠行。",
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
      prop(
        "kind",
        '"command" | "file" | "search" | "edit" | "tool" | "network" | "approval"',
        "展示类型；command 使用终端，file 使用书本（运行时翻页），edit 使用纸张与笔，tool 使用扳手。",
      ),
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
    "紧凑 Shell 卡片：只读命令与输出，退出状态对齐最后一行右侧，复制独立占位，不另设底栏。",
    `<ChatCommandOutput command="npm test" output={output} directory={cwd} exitCode={1} />`,
    [
      prop("command / output", "string", "传入命令和累计输出。只渐显运行期间新追加的小段文字；历史和替换文本直接显示，向上阅读时不抢滚动。", true),
      prop(
        "directory",
        "string",
        "可选工作目录，保存在 Shell 标题的提示中；不读取实际路径。",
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
    "紧凑文件审阅：标签、增删统计和复制同排；支持差异/原文、空文件、无预览和长路径。",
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
    "chat-voice-session",
    "ChatVoiceSession",
    "完整语音聊天页：连接、转写、重连、额度/权限错误、静音、计时、结束和文字回退。",
    `const voice = useChatVoiceSession({ transport });
<ChatVoiceSession voice={voice} title="语音聊天" onClose={close} />`,
    [
      prop(
        "voice",
        "ChatVoiceSessionController",
        "由 useChatVoiceSession 返回；组件不另建状态机。",
        true,
      ),
      prop(
        "title / subtitle",
        "string / ReactNode",
        "页面标题与当前项目、会话说明。",
      ),
      prop(
        "emptyTitle / emptyDescription",
        "string",
        "尚未产生转写时显示的空状态。",
      ),
      prop(
        "onClose",
        "() => void",
        "退出时先结束当前交互，再通知宿主回到聊天。",
      ),
      prop("className", "string", "局部布局覆盖，不改变状态语义。"),
    ],
    [
      "连接、转写、设备静音、错误、重连和文字发送都走公共 hook；宿主 adapter 只连接真实音频、认证与转写服务。",
      "额度、远程项目、权限和浏览器不支持等状态使用明确的不可用页，不自行重试或伪造连接成功。",
    ],
  ),
  chatDoc(
    "chat-voice-button",
    "ChatVoiceButton",
    "输入区或标题栏中的语音开始、取消、结束和重试按钮。",
    `<ChatVoiceButton phase={voice.phase} onStart={voice.start} onRetry={voice.retry} onCancel={voice.cancel} onStop={voice.stop} />`,
    [
      prop(
        "phase",
        "ChatVoicePhase",
        "公开状态决定按钮文案、图标、忙碌和可用性。",
        true,
      ),
      prop(
        "onStart / onCancel / onStop / onRetry",
        "() => void",
        "宿主把受控语音控制器动作传入；错误阶段优先调用 onRetry。",
      ),
      prop(
        "showLabel / disabled",
        "boolean",
        "紧凑图标或带文案形态，及宿主附加禁用条件。",
      ),
      prop("unavailableMessage", "string", "不可用时代替默认文案的宿主说明。"),
      prop("className", "string", "局部布局覆盖。"),
    ],
  ),
  chatDoc(
    "chat-voice-controls",
    "ChatVoiceControls",
    "语音通话中的麦克风、扬声器、计时、取消和结束控制。",
    `<ChatVoiceControls
  phase={voice.phase}
  microphoneMuted={voice.microphoneMuted}
  speakersMuted={voice.speakersMuted}
  elapsedMs={voice.elapsedMs}
  onToggleMicrophone={voice.toggleMicrophone}
  onToggleSpeakers={voice.toggleSpeakers}
  onStop={voice.stop}
/>`,
    [
      prop(
        "phase",
        "ChatVoicePhase",
        "idle、不可用和错误阶段不渲染控制行。",
        true,
      ),
      prop(
        "microphoneMuted / speakersMuted",
        "boolean",
        "受控设备状态和 aria-pressed。",
        true,
      ),
      prop("elapsedMs", "number", "宿主/公共 hook 提供的通话时长。"),
      prop(
        "onToggleMicrophone / onToggleSpeakers / onCancel / onStop",
        "() => void",
        "仅调用宿主已接入的动作。",
      ),
      prop("disabled / className", "boolean / string", "附加禁用和局部布局。"),
    ],
  ),
  chatDoc(
    "chat-voice-waveform",
    "ChatVoiceWaveform",
    "无外部资源依赖的公共语音波形标记，可接收宿主音量等级。",
    `<ChatVoiceWaveform active={voice.active} level={microphoneLevel} />`,
    [
      prop("active", "boolean", "默认 true；false 时停止动画。"),
      prop("level", "number", "可选 0–1 音量等级，内部夹取为可见范围。"),
      prop("className", "string", "局部布局覆盖。"),
    ],
    ["波形只表示视觉状态，不采集音频、不计算音量，也不向宿主上报事件。"],
  ),
  chatDoc(
    "chat-composer-dictation-button",
    "ChatComposerDictationButton",
    "输入区听写按钮：开始、停止、失败重试、忙碌与不可用状态。",
    `<ChatComposerDictationButton dictation={dictation} disabled={voice.phase !== "idle"} />`,
    [
      prop(
        "dictation",
        "ReturnType<typeof useChatDictation>",
        "由公共听写 hook 返回的受控状态与动作。",
        true,
      ),
      prop("disabled", "boolean", "宿主附加禁用条件，例如语音通话进行中。"),
      prop("showLabel", "boolean", "默认 false 的图标形态；可切换带文案版本。"),
    ],
    [
      "部分和最终转写通过 hook 的 onTranscript 交给宿主写入草稿，按钮不直接改输入框。",
    ],
  ),
  chatDoc(
    "chat-composer-attachments-menu",
    "ChatComposerAttachmentsMenu",
    "照片、文件与移动端拍照入口，可追加宿主提供的上下文来源。",
    `<ChatComposerAttachmentsMenu
  onChoosePhotos={choosePhotos}
  onChooseFiles={chooseFiles}
  onTakePhoto={takePhoto}
  onChooseFolder={chooseFolder}
  onTakeScreenshot={takeScreenshot}
  onCaptureAppshot={captureAppshot}
  onChooseRemoteFiles={chooseRemoteFiles}
/>`,
    [
      prop(
        "onChoosePhotos",
        "() => void",
        "照片选择入口；未提供时兼容回退到 onChooseFiles。",
      ),
      prop("onChooseFiles", "() => void", "通用文件选择入口，必填。", true),
      prop(
        "onTakePhoto",
        "() => void",
        "宿主拍照入口；仅在 767px 以下或粗指针设备显示为第一项。",
      ),
      prop(
        "onChooseFolder / onTakeScreenshot / onCaptureAppshot / onChooseRemoteFiles",
        "() => void",
        "可选原生能力；未提供时对应菜单项不出现。",
      ),
      prop(
        "items",
        "readonly ActionMenuItem[]",
        "追加宿主菜单项，例如真实会话切换或计划模式。",
      ),
      prop("disabled", "boolean", "禁用整个附件菜单。"),
    ],
    [
      "只发出意图；媒体选择、相机、系统截屏、远程连接和权限都由宿主实现。Lab 主聊天页使用三个真实浏览器输入：照片限定 image/*、文件不限类型、拍照使用 image/* 与 capture=environment；桌面端不渲染拍照项。Lab 还通过 items 注入“会话”子菜单，只列出其他未归档会话；选择后保留当前会话，并把目标标题作为可移除引用加入输入框。不会暴露未实现的文件夹、截屏、应用窗口或远程文件入口。",
    ],
  ),
  chatDoc(
    "chat-composer-speed-picker",
    "ChatComposerSpeedPicker",
    "可独立使用的标准、快速、极速响应档位；Chat 页面默认把它放在模型菜单顶部。",
    `<ChatComposerSpeedPicker speeds={speeds} value={speed} onValueChange={setSpeed} />`,
    [
      prop(
        "speeds",
        "readonly ChatComposerSpeedChoice[]",
        "宿主给出的档位、说明和禁用状态。",
        true,
      ),
      prop("value", "string", "当前受控速度。", true),
      prop(
        "onValueChange",
        "(value: string) => void",
        "只更新设置，不提交草稿。",
        true,
      ),
      prop("label / disabled", "string / boolean", "可访问名称和附加禁用。"),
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
      prop(
        "onSubmit",
        "FormEventHandler<HTMLFormElement>",
        "普通 Enter/表单提交回调。",
        true,
      ),
      prop(
        "onBackgroundSubmit",
        "() => void",
        "可选；Ctrl/⌘+Enter 直接交给宿主的后台提交动作，不触发表单提交。",
      ),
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
      prop(
        "queue",
        "ReactNode",
        "在表单外组合队列。panel 搭配 ChatMessageQueue 的 dock 形态贴在编辑区上缘。",
      ),
      prop("before", "ReactNode", "表单上方的命令建议或其他上下文。"),
      prop(
        "onFilesDrop / onFilesPaste",
        "(files: readonly File[]) => void",
        "接收拖放或粘贴的附件；混合粘贴保留文字，文件验证和使用由宿主负责。",
      ),
    ],
  ),
  chatDoc(
    "chat-composer-menu",
    "ChatComposerMenu",
    "聊天编辑区的轻量菜单，支持纯图标或图标加当前值，优先向上打开。",
    `<ChatComposerMenu label="选择环境" icon={<Folder />} summary="本机" items={environmentActions} />`,
    [
      prop("label", "string", "按钮的可访问名称。", true),
      prop(
        "items",
        "readonly ActionMenuItem[]",
        "宿主提供菜单选项和动作。",
        true,
      ),
      prop(
        "icon / summary",
        "ReactNode",
        "可选图标和当前值；窄输入区优先保留图标。",
      ),
      prop(
        "tone / showChevron",
        '"default" | "warning" / boolean',
        "可选警示色和下拉箭头；不会更改权限或提交草稿。",
      ),
      prop(
        "open / onOpenChange",
        "boolean / (open: boolean) => void",
        "可选受控开关。",
      ),
    ],
  ),
  chatDoc(
    "chat-composer-model-picker",
    "ChatComposerModelPicker",
    "模型触发器保持单行；浮层按本机 Codex App 源码使用 254px 宽度。快速模式位于左上角，悬浮说明使用视口级锚定浮层，上方空间不足时自动翻到按钮下方，不受菜单圆角裁切影响；推理强度使用带蓝色进度的滑块。浮层中央以推理强度为主标题、模型名和箭头为次标题，点击次标题进入独立的模型/最近组合视图，非活动视图不可交互，并以结构化说明显示上下文用量。",
    `<ChatComposerModelPicker
  models={models}
  efforts={efforts}
  model={model}
  effort={effort}
  speeds={speeds}
  speed={speed}
  speedLabel={speedLabel}
  presets={recentPresets}
  onModelChange={setModel}
  onEffortChange={setEffort}
/>`,
    [
      prop(
        "models / efforts",
        "readonly ChatComposerChoice[]",
        "宿主给定可选模型和推理强度。",
        true,
      ),
      prop("model / effort", "string", "当前选中值。", true),
      prop(
        "speeds / speed / speedLabel",
        "readonly ChatComposerSpeedChoice[] / string / string",
        "可选速度档位、当前值和摘要；与模型同菜单显示。",
      ),
      prop(
        "presets / presetLabel",
        "readonly ChatComposerModelPreset[] / string",
        "最近使用的模型、强度、速度组合；每项只回调宿主。",
      ),
      prop(
        "contextUsage",
        "{ used: number; limit: number; label?: string }",
        "可选的上下文用量环。数值来自宿主；没有有效统计时不显示。",
      ),
      prop(
        "onSpeedChange / onModelChange / onEffortChange",
        "(value: string) => void",
        "只更新选择，不提交草稿。",
        true,
      ),
    ],
  ),
  chatDoc(
    "chat-composer-run-actions",
    "ChatComposerRunActions",
    "空草稿时由语音或自定义空态动作占用主操作位，有草稿时同一按钮变为发送；运行中切换为停止。",
    `<ChatComposer
  trailing={
    <ChatComposerRunActions
      mode={action}
      canSubmit={hasDraft}
      onStop={running ? stop : undefined}
      emptyAction={dictationAction}
    />
  }
/>`,
    [
      prop(
        "mode",
        '"send" | "queue" | "steer"',
        "决定提交动作名称；实际提交仍由表单宿主处理。",
      ),
      prop("canSubmit", "boolean", "是否可提交当前草稿。", true),
      prop(
        "voice",
        "ChatComposerVoiceAction",
        "可选语音阶段和 start/cancel/stop/retry 意图；空输入、无运行任务时使用同一主按钮启动语音。",
      ),
      prop(
        "emptyAction",
        "ChatComposerEmptyAction",
        "可选听写等非发送动作；没有活动语音时接管空草稿主按钮，有文字后自动让位给发送。",
      ),
      prop(
        "onStop",
        "() => void",
        "仅有可中断的运行时提供。停止不会提交表单。",
      ),
    ],
    [
      "`voice` 与 `emptyAction` 不应同时承担空态主操作；活动语音优先。独立 `ChatComposerDictationButton` 仍可公开使用，但 Lab 输入区不再额外渲染。",
    ],
  ),
  chatDoc(
    "chat-message-queue",
    "ChatMessageQueue",
    "可预览、编辑、删除、引导、重试及继续发送的受控消息队列。",
    `<ChatMessageQueue items={pending} paused={paused} onResume={resume} onEdit={edit} onRemove={remove} onSteer={steer} />`,
    [
      prop(
        "items",
        "readonly ChatQueuedMessage[]",
        "消息文本、附件和发送状态；previewAttachment 可为 dock 行提供缩略图。",
        true,
      ),
      prop(
        "layout",
        '"inline" | "dock"',
        "dock 展示直接删除和紧凑行布局；可放在 ChatComposer.queue。",
      ),
      prop(
        "paused / onResume",
        "boolean / () => void",
        "宿主管理中断和恢复；界面不会自动出队。",
      ),
      prop(
        "onEdit / onRemove / onSteer / onRetry",
        "callbacks",
        "只展示宿主已接入的队列动作。",
      ),
      prop(
        "onEditingChange",
        "(id: string | null) => void",
        "用稳定回调暂停正在编辑的条目，关闭编辑器后释放。",
      ),
    ],
  ),
  chatDoc(
    "chat-inline-message-edit",
    "ChatInlineMessageEdit",
    "用户消息原地编辑，不覆盖主输入框草稿。",
    `<ChatInlineMessageEdit initialValue={original} onCancel={cancelEdit} onSubmit={replaceMessage} />`,
    [
      prop(
        "initialValue",
        "string",
        "待编辑消息的原始文本；用消息 ID 作为 React key。",
        true,
      ),
      prop(
        "onCancel / onSubmit",
        "() => void / (text: string) => void",
        "取消或确认修改；宿主管理历史、冲突和重新执行。",
        true,
      ),
      prop(
        "allowEmpty / confirmLabel / children",
        "boolean / string / ReactNode",
        "可允许只保留附件的消息、设置确认文案和显示关联内容。",
      ),
    ],
  ),
  chatDoc(
    "chat-landing",
    "ChatLanding",
    "在第一条消息之前显示欢迎文案和居中输入框。",
    `<ChatLanding title="接下来要做什么？">{composer}</ChatLanding>`,
    [
      prop(
        "title / description",
        "string / ReactNode",
        "欢迎标题和可选说明。",
        true,
      ),
      prop("children", "ReactNode", "输入框及项目、执行位置等上下文。", true),
    ],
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
      prop(
        "brandMenu",
        "{ label: string; items: readonly ActionMenuItem[] }",
        "宿主提供可切换的视图时，把纯文字或非交互品牌节点作为菜单触发内容。",
      ),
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
      prop(
        "needsAttention",
        "boolean",
        "显示提示点与无障碍状态；不请求系统通知权限。",
      ),
      prop(
        "onActiveChange",
        "(active: boolean) => void",
        "由宿主切换视图。",
        true,
      ),
    ],
  ),
  chatDoc(
    "chat-conversation-sidebar",
    "ChatConversationSidebar",
    "共享一份数据的活动、分组会话和搜索侧栏。项目/连接视图保留分组；列表和活动视图按本地自然日拆分「今天」「昨天」及实际星期名，侧栏使用 46px 标题、30px 行高、10px 行圆角与 13px 标签。",
    `const actions = useChatConversationActions({ conversations, projects, commands });
<ChatConversationSidebar
  conversations={conversations} projects={projects} actions={actions} currentId={activeId}
  preferences={preferences} onPreferencesChange={setPreferences}
  onSelect={select} onCreate={create} searchOpen={searchOpen} onSearchOpenChange={setSearchOpen}
/>
{actions.dialogs}`,
    [
      prop(
        "conversations / projects / currentId",
        "ChatConversation[] / ChatConversationProject[] / string",
        "按稳定 ID 识别聊天、项目和当前会话。",
        true,
      ),
      prop(
        "actions",
        "ChatConversationActions",
        "与标题栏共享可选命令、归档/恢复、复制、重命名和删除确认弹层。",
        true,
      ),
      prop(
        "viewSwitcherLabel",
        "string",
        "启用公共的项目/列表切换入口；自定义 brandMenu 优先。",
      ),
      prop(
        "preferences / onPreferencesChange",
        "ChatHistoryPreferences / (next) => void",
        "受控活动视图、分组、排序和折叠状态。",
        true,
      ),
      prop(
        "onSelect / onCreate / onCreateTemporary / onAddProject",
        "callbacks",
        "选择、普通新建、临时新建，以及进入宿主的项目添加流程。",
      ),
      prop(
        "searchOpen / onSearchOpenChange",
        "boolean / (open: boolean) => void",
        "可连接宿主快捷键，搜索标题、摘要、项目和可选 searchText。",
        true,
      ),
      prop(
        "extraActions",
        "(chat) => readonly ActionMenuItem[]",
        "宿主自己的分支、复制、打开窗口等动作。",
      ),
    ],
    [
      "普通列表排除 archived；「已归档」独立分组并受 showArchived 偏好控制。公共会话菜单为活跃非临时聊天提供归档，为已归档聊天提供恢复；批量操作按所选会话状态提供归档或恢复。临时聊天使用可访问标签区分且不可归档。",
      "setArchived、openInNewWindow 仍是可选宿主命令；只有宿主提供 setArchived 时才显示归档与恢复入口。组件不发送请求、不写入存储、不读取本机 Codex 聊天。",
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
  chatToolDoc(
    "use-chat-voice-session",
    "useChatVoiceSession",
    "hook",
    "语音聊天公共状态机：开始、取消、结束、重试、重连、设备静音、计时、转写合并和文字回退。",
    `const voice = useChatVoiceSession({
  transport,
  availability: voiceAvailability,
  initialTranscript,
  autoStopOnUnmount: true,
});`,
    [
      prop(
        "transport",
        "ChatVoiceTransport | null",
        "宿主适配真实 WebRTC、认证、设备与转写；null 表示当前没有实现。",
        true,
      ),
      prop(
        "availability",
        "{ available; code?; message?; resetAt? }",
        "权限、额度、远程项目、不支持和未知不可用状态。",
      ),
      prop(
        "initialPhase / initialElapsedMs / initialTranscript",
        "ChatVoicePhase / number / ChatVoiceTranscriptItem[]",
        "可恢复的宿主状态；不计入持久化运行时。",
      ),
      prop(
        "autoStopOnUnmount",
        "boolean",
        "默认 true；卸载活动会话时调用 transport.stop。",
      ),
      prop(
        "返回",
        "ChatVoiceSessionController",
        "phase、transcript、error、busy、elapsedMs、设备状态、动作和 dismiss。",
      ),
    ],
    [
      "用操作序号隔离过期的异步回调；重连保留转写，显式重试才清空旧转写。连接、结束和错误以 adapter 事件为准。",
    ],
  ),
  chatToolDoc(
    "use-chat-dictation",
    "useChatDictation",
    "hook",
    "输入听写公共状态机：开始、监听、停止、忙碌、错误和部分/最终转写回调。",
    `const dictation = useChatDictation({
  transport,
  unavailable: voice.phase !== "idle",
  onTranscript: (text, { final }) => appendDraft(text, final),
});`,
    [
      prop(
        "transport",
        "ChatDictationTransport | null",
        "宿主适配麦克风、权限和语音识别。",
        true,
      ),
      prop(
        "onTranscript",
        "(text: string, options: { final: boolean }) => void",
        "部分与最终文字交给宿主决定如何写入草稿。",
      ),
      prop("unavailable", "boolean", "宿主附加的互斥条件，例如语音通话中。"),
      prop(
        "返回",
        "{ phase; error; available; listening; busy; start; stop; toggle }",
        "受控听写控制器。",
      ),
    ],
  ),
  chatToolDoc(
    "use-chat-composer-suggestions",
    "useChatComposerSuggestions",
    "hook",
    "输入框统一的 / 命令与 @ 文件、文件夹、Skill、App 提及触发器，负责过滤、键盘导航、插入和关闭。",
    `const suggestions = useChatComposerSuggestions({
  value: draft,
  onValueChange: setDraft,
  editorRef,
  commands,
  mentions,
});
<ChatComposer {...suggestions.editorProps} before={suggestions.picker} />`,
    [
      prop(
        "value / onValueChange",
        "string / (value: string) => void",
        "受控草稿。",
        true,
      ),
      prop(
        "editorRef",
        "RefObject<HTMLTextAreaElement | null>",
        "用于光标位置、focus 和插入后 selection 恢复。",
      ),
      prop(
        "commands / mentions",
        "ChatComposerCommand[] / ChatComposerMention[]",
        "宿主提供命令与上下文候选。",
      ),
      prop(
        "onMentionSelect",
        "(mention) => void",
        "宿主可记录上下文引用；插入文本已完成。",
      ),
      prop("maxResults", "number", "默认 10。"),
      prop(
        "返回",
        "{ open; kind; index; picker; reset; editorProps }",
        "editorProps 必须传给 ChatComposer/textarea，picker 放在 before。",
      ),
    ],
    [
      "方向键循环、Enter/Tab 选择、Escape 关闭，并遵守 IME composing 状态；选中命令或提及不会自动提交表单。",
    ],
  ),
  chatToolDoc(
    "format-chat-voice-duration",
    "formatChatVoiceDuration",
    "utility",
    "把语音通话毫秒数格式化为 m:ss 或 h:mm:ss。",
    `const label = formatChatVoiceDuration(voice.elapsedMs);`,
    [
      prop(
        "durationMs",
        "number",
        "非有限值不会由本函数隐式修正；负数按 0 处理。",
        true,
      ),
    ],
    ["纯函数，无时钟、无本地化副作用，供语音页和自定义宿主控制共用。"],
  ),
  chatToolDoc(
    "format-chat-task-duration",
    "formatChatTaskDuration",
    "utility",
    "把任务毫秒数格式化为中文小时、分钟和秒，不含状态前缀。",
    "const label = `用时 ${formatChatTaskDuration(task.elapsedMs)}`;",
    [prop("durationMs", "number", "非有限值按 0 处理；负数按 0 处理。", true)],
    ["纯函数；ChatTaskRun 使用同一格式化结果，宿主可复用于状态栏或导出。"],
  ),
  chatDoc(
    "chat-floating-dock",
    "ChatFloatingDock",
    "参考 Codex App 小窗的三态悬浮对话容器：底部单行输入胶囊（pill）→ 顶部标题与预览条（peek）→ 原地向上展开完整对话卡片（expanded），保留全部 ChatTaskRun / ChatToolCall 细节，不加整页遮罩。",
    `<ChatFloatingDock
  mode={mode}
  onModeChange={setMode}
  placement="overlay"
  title="检查桌面状态"
  status="running"
  statusLabel="执行中"
  peekContent={<span>正在分析画面...</span>}
  composer={<ChatComposer layout="panel" value={draft} onValueChange={setDraft} onSubmit={submit} />}
>
  <ChatThread>{turns}</ChatThread>
</ChatFloatingDock>`,
    [
      prop(
        "mode / defaultMode / onModeChange",
        '"pill" | "peek" | "expanded"',
        "受控或非受控三态切换：单行胶囊、预览条、向上展开对话卡片。",
      ),
      prop(
        "collapseTo",
        '"pill" | "peek"',
        "从展开态收起时回退的目标形态；存在 title 或 peekContent 时默认 peek。",
      ),
      prop(
        "placement",
        '"overlay" | "inline"',
        "overlay 固定于相对定位舞台底部居中；inline 按常规文档流排列。",
      ),
      prop(
        "title / subtitle",
        "ReactNode",
        "顶部可点击标题与辅助信息；点击在 peek 与 expanded 之间切换。",
      ),
      prop(
        "status / statusLabel",
        '"idle" | "running" | "complete" | "error" / string',
        "头部右侧状态指示（running 使用 Spinner，complete/error 使用状态点）。",
      ),
      prop(
        "headerActions",
        "ReactNode",
        "头部右侧最小化按钮前的附加操作插槽。",
      ),
      prop(
        "peekContent",
        "ReactNode",
        "peek 状态下展示在输入框上方的紧凑预览内容。",
      ),
      prop(
        "banner",
        "ReactNode",
        "expanded 状态下固定在对话正文与输入框之间的审批或提示横幅。",
      ),
      prop(
        "children",
        "ReactNode",
        "expanded 状态下渲染的可滚动对话正文（例如包含完整步骤细节的 ChatThread）。",
      ),
      prop(
        "composer",
        "ReactNode",
        "三态共享的底部输入区插槽，嵌套时自动去重阴影并采用同心圆角。",
        true,
      ),
      prop(
        "expandLabel / collapseLabel / minimizeLabel",
        "string",
        "展开、收起与最小化按钮的无障碍标签。",
      ),
    ],
    [
      "expanded 态下按 Escape（且焦点不在 menu/listbox/dialog 内）自动收起到 collapseTo。",
    ],
  ),
];
