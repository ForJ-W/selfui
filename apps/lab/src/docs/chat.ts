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
    `<ChatPage appearance="agent" sidebar={<ChatHistorySidebar items={sessions} />}>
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
        "可选固定侧栏；窄屏隐藏并由 ChatHeader 的导航入口接管。",
      ),
      prop("children", "ReactNode", "组合标题、聊天记录和输入框。"),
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
    ],
    ["它是布局组件，不是 AI-Agent → Chat 应用本身。"],
  ),
  chatDoc(
    "chat-thread",
    "ChatThread",
    "尊重阅读位置的聊天记录和回到最新内容操作。",
    `<ChatThread initialPosition="end">{messages}</ChatThread>`,
    [
      prop("children", "ReactNode", "消息内容。", true),
      prop("initialPosition", '"start" | "end"', "初次展示位置，默认 end。"),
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
    "单行紧凑、多行或窄屏展开，切换布局时保留编辑器身份和输入法状态。",
    `<ChatComposer layout="adaptive" aria-label="消息" value={draft} onValueChange={setDraft} onSubmit={send} submitDisabled={busy} trailing={sendButton} />`,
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
        '"stacked" | "adaptive"',
        "自适应模式按可用宽度、实际折行和附件调整布局与高度。",
      ),
      prop(
        "submitDisabled",
        "boolean",
        "阻止 Enter 和表单提交，不清除下一条草稿。",
      ),
      prop(
        "attachments / leading / options / trailing / footer",
        "ReactNode",
        "附件、前置操作、选项、提交操作和底部说明插槽。",
      ),
      prop(
        "wideOptions / footerContext",
        "ReactNode",
        "窄视图省略的附加选择项和工作上下文。",
      ),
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
    "受控的会话列表、当前项和新建动作。",
    `<ChatSessionNavigation items={sessions} onSelect={selectSession} onCreate={createSession} />`,
    [
      prop(
        "items",
        "readonly ChatSessionItem[]",
        "稳定 ID、标题、描述和 current 状态。",
        true,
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
    "聊天页的固定历史侧栏，组合会话列表、新建入口和底部说明。",
    `<ChatHistorySidebar items={sessions} onSelect={selectSession} onCreate={createSession} />`,
    [
      prop(
        "items",
        "readonly ChatSessionItem[]",
        "侧栏中的会话条目与当前项。",
        true,
      ),
      prop("onSelect", "(id: string) => void", "选择会话。", true),
      prop("onCreate / createLabel", "() => void / string", "新建会话入口。"),
      prop(
        "title / description / footer",
        "string / string / ReactNode",
        "侧栏标题、说明和底部补充内容。",
      ),
    ],
    ["作为 ChatPage.sidebar 使用；窄屏保留 Dialog 会话导航。"],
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
