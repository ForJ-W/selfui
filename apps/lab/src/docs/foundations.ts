import type { NativeParityStatus } from "./types";

export type FoundationPrinciple = {
  id: string;
  title: string;
  summary: string;
  detail: string;
};

export type FoundationToken = {
  name: string;
  value: string;
  usage: string;
  kind: "color" | "spacing" | "radius" | "type" | "motion";
};

export type FoundationTokenGroup = {
  id: string;
  title: string;
  description: string;
  tokens: FoundationToken[];
};

export type FoundationLayer = {
  id: string;
  title: string;
  packageName: string;
  purpose: string;
  decision: string;
  docIds: string[];
};

export type FoundationRecipe = {
  id: string;
  title: string;
  description: string;
  code: string;
  docIds: string[];
};

export type FoundationDecision = {
  need: string;
  use: string;
  avoid: string;
  docIds: string[];
};

export type FoundationCheck = {
  title: string;
  description: string;
};

export type FoundationPlatform = {
  platform: "Web" | "Windows" | "Android" | "macOS" | "iOS";
  toolkit: string;
  status: NativeParityStatus;
  evidence: string;
  boundary: string;
};

export const foundationPrinciples: FoundationPrinciple[] = [
  {
    id: "semantics",
    title: "先语义，后外观",
    summary: "组件先回答它是什么、当前能做什么，再决定颜色、阴影和动效。",
    detail:
      "优先使用原生元素、明确的角色与状态属性。视觉 token 可以换，aria、键盘模型、表单语义和状态文案不能因主题而丢失。",
  },
  {
    id: "composition",
    title: "组合优先于配置",
    summary:
      "小组件通过插槽和明确 props 组合，不用一个万能组件塞进所有业务模式。",
    detail:
      "像 Tailwind 一样把变化拆成可预测的小单位，但 SelfUI 把重复模式固化为公共组件，而不是要求每个宿主复制类名。业务差异留在宿主。",
  },
  {
    id: "native",
    title: "同一契约，各自原生",
    summary:
      "共享语义、token、能力目录和测试夹具；渲染分别使用平台原生工具包。",
    detail:
      "Web 使用 React DOM；Windows 使用 WinUI 3；Android 使用 Compose；Apple 使用 SwiftUI。原生端不加载 WebView，也不假装平台控件只是 CSS 主题。",
  },
  {
    id: "hierarchy",
    title: "每个区域只有一个主动作",
    summary: "用 primary、secondary、ghost 和 danger 建立清楚的操作层级。",
    detail:
      "主操作回答“下一步做什么”，次操作提供替代路径，危险操作说明不可逆影响。不要用一组同权重按钮让用户自己猜。",
  },
  {
    id: "states",
    title: "状态必须完整且可解释",
    summary: "加载、空、失败、忙碌、禁用和成功都属于公共契约，而不是事后补丁。",
    detail:
      "状态变化不能只靠颜色；布局应避免无意义跳动。异步操作锁定重复提交，失败保留上下文，空状态给出下一步。",
  },
  {
    id: "verifiable",
    title: "可访问、可响应、可验证",
    summary: "键盘、焦点、触控尺寸、窄屏重排和减少动画都进入实现与验收。",
    detail:
      "至少检查 320、375、768 和 1440 宽度；验证 Tab 顺序、Escape、焦点返回、长文本、错误提示和真实触控目标。",
  },
];

export const foundationTokenGroups: FoundationTokenGroup[] = [
  {
    id: "color",
    title: "语义颜色",
    description:
      "颜色表达角色而不是具体产品品牌。宿主可以覆盖值，但不能改变语义：danger 仍表示风险，success 仍表示已完成。",
    tokens: [
      { name: "--canvas", value: "#f7f9fb", usage: "页面底色", kind: "color" },
      {
        name: "--surface",
        value: "#ffffff",
        usage: "卡片与弹层",
        kind: "color",
      },
      {
        name: "--surface-soft",
        value: "#f3f5f7",
        usage: "次级表面与表头",
        kind: "color",
      },
      { name: "--ink", value: "#202124", usage: "主要文字", kind: "color" },
      {
        name: "--muted",
        value: "#657080",
        usage: "说明与元数据",
        kind: "color",
      },
      { name: "--line", value: "#e3e6e9", usage: "分隔与边界", kind: "color" },
      {
        name: "--line-strong",
        value: "#cbd1d8",
        usage: "输入与强调边界",
        kind: "color",
      },
      {
        name: "--accent",
        value: "#20252b",
        usage: "主操作与焦点",
        kind: "color",
      },
      {
        name: "--accent-soft",
        value: "#eef2f5",
        usage: "选中与信息背景",
        kind: "color",
      },
      {
        name: "--success",
        value: "#237052",
        usage: "完成与健康",
        kind: "color",
      },
      { name: "--warning", value: "#88601b", usage: "需要注意", kind: "color" },
      {
        name: "--danger",
        value: "#b33542",
        usage: "错误与破坏性操作",
        kind: "color",
      },
    ],
  },
  {
    id: "space",
    title: "间距与尺寸",
    description:
      "4px 是基本节奏。控件可以紧凑，触控目标不能缩小；桌面密度与移动可达性分别约束。",
    tokens: [
      {
        name: "space.xxs",
        value: "2px",
        usage: "图标与文字的内部校准",
        kind: "spacing",
      },
      {
        name: "space.xs",
        value: "4px",
        usage: "紧凑元素间隔",
        kind: "spacing",
      },
      {
        name: "space.sm",
        value: "8px",
        usage: "图标、标签与字段内部",
        kind: "spacing",
      },
      {
        name: "space.md",
        value: "12px",
        usage: "卡片内部与控件组",
        kind: "spacing",
      },
      {
        name: "space.lg",
        value: "16px",
        usage: "常规区块间距",
        kind: "spacing",
      },
      { name: "space.xl", value: "24px", usage: "页面分组", kind: "spacing" },
      {
        name: "space.xxl",
        value: "32px",
        usage: "大区块分隔",
        kind: "spacing",
      },
      {
        name: "control.small",
        value: "32px",
        usage: "紧凑桌面控件",
        kind: "spacing",
      },
      {
        name: "control.default",
        value: "40px",
        usage: "默认控件高度",
        kind: "spacing",
      },
      {
        name: "control.large",
        value: "46px",
        usage: "高优先级与移动控件",
        kind: "spacing",
      },
      {
        name: "touch.target",
        value: "44px",
        usage: "移动端最小触点",
        kind: "spacing",
      },
    ],
  },
  {
    id: "shape",
    title: "圆角与层级",
    description:
      "圆角随容器层级增加，但保持克制。层级主要依靠边界、表面色和间距，不依赖大面积阴影。",
    tokens: [
      {
        name: "radius.small",
        value: "7px",
        usage: "小标签与紧凑块",
        kind: "radius",
      },
      {
        name: "radius.control",
        value: "8px",
        usage: "输入与按钮",
        kind: "radius",
      },
      {
        name: "radius.panel",
        value: "10px",
        usage: "卡片与面板",
        kind: "radius",
      },
      {
        name: "radius.dialog",
        value: "16px",
        usage: "桌面弹层",
        kind: "radius",
      },
      {
        name: "focus.width",
        value: "3px",
        usage: "键盘焦点外圈",
        kind: "radius",
      },
    ],
  },
  {
    id: "type",
    title: "字体与排版",
    description:
      "使用系统字体和随包字体回退，不依赖在线字体 CDN。中文优先，拉丁字符保持清晰的技术可读性。",
    tokens: [
      {
        name: "type.small",
        value: "12px",
        usage: "元数据与辅助信息",
        kind: "type",
      },
      { name: "type.ui", value: "13px", usage: "控件与导航", kind: "type" },
      { name: "type.body", value: "14px", usage: "正文与表单", kind: "type" },
      { name: "type.heading", value: "20px", usage: "区块标题", kind: "type" },
      { name: "weight.ui", value: "500", usage: "常规界面文字", kind: "type" },
      {
        name: "weight.heading",
        value: "650",
        usage: "标题与强调",
        kind: "type",
      },
    ],
  },
  {
    id: "motion",
    title: "动效",
    description:
      "动效解释状态变化，不表演。宿主可用 data-motion 切换节奏；系统要求减少动画时必须关闭过渡。",
    tokens: [
      {
        name: "motion.fast",
        value: "200ms",
        usage: "颜色、边框与悬停反馈",
        kind: "motion",
      },
      {
        name: "motion.base",
        value: "340ms",
        usage: "面板与内容切换",
        kind: "motion",
      },
      {
        name: "motion.slow",
        value: "520ms",
        usage: "大型层级变化",
        kind: "motion",
      },
      {
        name: "motion.reduced",
        value: "0ms",
        usage: "prefers-reduced-motion 或 data-motion=off",
        kind: "motion",
      },
    ],
  },
];

export const foundationLayers: FoundationLayer[] = [
  {
    id: "core",
    title: "交互原语",
    packageName: "@selfui/core",
    purpose: "按钮、字段、选择、弹层、反馈、数据展示和导航。",
    decision: "当界面只需要一个稳定控件或可访问交互模式时，从这里开始。",
    docIds: ["button", "input", "field", "select", "dialog", "tabs", "table"],
  },
  {
    id: "application",
    title: "应用结构",
    packageName: "@selfui/application",
    purpose: "应用外壳、结构化表单弹层、一次性敏感值、加载状态与错误边界。",
    decision:
      "当页面需要跨业务复用的结构或状态边界时，用应用层组合，而不是复制页面。",
    docIds: [
      "app-shell",
      "form-dialog",
      "secret-dialog",
      "load-state",
      "error-boundary",
    ],
  },
  {
    id: "auth-account",
    title: "可信身份",
    packageName: "@selfui/auth · @selfui/account",
    purpose: "认证展示、OIDC 设置、账户资料与安全操作。",
    decision:
      "只接展示和回调；会话、OAuth 客户端、权限、存储和审计必须留在宿主。",
    docIds: [
      "auth-layout",
      "authentication-settings",
      "account-settings",
      "account-password-dialog",
    ],
  },
  {
    id: "chat",
    title: "对话与过程",
    packageName: "@selfui/application",
    purpose: "会话布局、消息、工具活动、批准、语音、附件和输入框。",
    decision:
      "用公共聊天组件表达内容与过程；模型调用、命令执行、上传和持久化仍由宿主负责。",
    docIds: ["chat-page", "chat-thread", "chat-composer", "chat-activity"],
  },
];

export const foundationDecisions: FoundationDecision[] = [
  {
    need: "提交、保存或进入下一步",
    use: "一个 primary Button；次要路径使用 secondary 或 ghost。",
    avoid: "同一区域出现多个 primary，或把禁用按钮当作解释。",
    docIds: ["button", "page-header"],
  },
  {
    need: "输入短文本、长文本或从有限集合选择",
    use: "Input、Textarea、Select 与 Field 组合，标签始终可见。",
    avoid: "只用 placeholder 代替标签，或让自绘选择框失去原生键盘行为。",
    docIds: ["input", "textarea", "select", "field"],
  },
  {
    need: "设置开关或收集多项同意",
    use: "立即生效的设置使用 Switch；提交型选择使用 CheckboxField 或 CheckboxGroup。",
    avoid: "用颜色或图标单独表达选中状态，或把互斥选项做成复选框。",
    docIds: ["switch", "checkbox-field", "checkbox-group"],
  },
  {
    need: "聚焦完成一项任务",
    use: "Dialog 或 FormDialog；移动端优先考虑 sheet。",
    avoid: "在弹层里再开弹层，或用弹层承载长篇页面内容。",
    docIds: ["dialog", "form-dialog"],
  },
  {
    need: "不可逆删除、解绑或覆盖",
    use: "ConfirmDialog 说明影响，危险操作使用 danger，并保留异步失败。",
    avoid: "用普通主按钮直接执行不可逆操作，或确认后静默失败。",
    docIds: ["confirm-dialog", "secret-dialog", "account-oauth-dialog"],
  },
  {
    need: "展示查询的加载、失败和成功",
    use: "LoadState、LoadingRows、ErrorNotice 与 EmptyState 组成完整状态边界。",
    avoid: "加载时用空白页，失败时只显示 toast，或空结果与错误共用一套文案。",
    docIds: ["load-state", "loading-rows", "error-notice", "empty-state"],
  },
  {
    need: "展示多列可比较数据",
    use: "Table 配合 caption、表头 scope 与 ScrollArea。",
    avoid: "在窄屏强行压缩列，或让表头与数据失去语义关联。",
    docIds: ["table", "pagination", "resource-list"],
  },
];

export const foundationRecipes: FoundationRecipe[] = [
  {
    id: "form-field",
    title: "表单字段：标签、提示和错误共用一条语义链",
    description:
      "Field 负责可见标签与提示；Input 负责值和原生表单属性。错误出现时用 aria-invalid 和描述关联。",
    code: `const id = useFieldId("email");

<Field
  label="工作邮箱"
  htmlFor={id}
  hint="用于接收安全通知。"
  error={emailError}
  required
>
  <Input
    id={id}
    type="email"
    autoComplete="email"
    aria-invalid={Boolean(emailError)}
    aria-describedby={emailError ? \`\${id}-error\` : \`\${id}-hint\`}
    value={email}
    onChange={(event) => setEmail(event.target.value)}
  />
</Field>`,
    docIds: ["field", "input", "use-field-id"],
  },
  {
    id: "async-primary",
    title: "异步主操作：忙碌状态锁定重复提交",
    description:
      "busy 不只显示旋转图标，还必须阻止重复触发；错误留在当前上下文，成功后再改变页面。",
    code: `async function save() {
  setSaving(true);
  setError(undefined);
  try {
    await api.save(form);
    feedbackMessage("已保存");
  } catch (cause) {
    setError(getErrorMessage(cause));
  } finally {
    setSaving(false);
  }
}

<Button variant="primary" busy={saving} onClick={save}>
  保存更改
</Button>`,
    docIds: ["button", "get-error-message", "toast"],
  },
  {
    id: "danger-confirm",
    title: "危险操作：先说明影响，再确认",
    description:
      "不可逆操作需要明确对象、后果和确认文案。确认失败时不要关闭弹层，也不要清空用户上下文。",
    code: `<ConfirmDialog
  open={deleting}
  onOpenChange={setDeleting}
  title={\`删除“\${project.name}”？\`}
  description="项目、密钥和运行记录将永久删除，此操作无法撤销。"
  confirmLabel="永久删除"
  onConfirm={async () => {
    await api.deleteProject(project.id);
    onDeleted(project.id);
  }}
/>`,
    docIds: ["confirm-dialog", "dialog"],
  },
  {
    id: "query-boundary",
    title: "查询边界：加载、失败、空结果各有出口",
    description:
      "把查询状态收敛到一个公共边界，避免每个页面重新判断 isPending、isError 和空数组。",
    code: `<LoadState query={membersQuery}>
  {members.length ? (
    <MemberTable members={members} />
  ) : (
    <EmptyState
      title="还没有成员"
      description="邀请第一位成员开始协作。"
      action={<Button onClick={openInvite}>邀请成员</Button>}
    />
  )}
</LoadState>`,
    docIds: ["load-state", "empty-state", "error-notice"],
  },
  {
    id: "chat-shell",
    title: "对话外壳：布局、记录和输入各自独立",
    description:
      "ChatPage 只组合外壳；ChatThread 表达记录；ChatComposer 处理输入。模型、命令、上传与权限不进入公共展示层。",
    code: `<ChatPage
  appearance="agent"
  sidebar={<ChatHistorySidebar groups={groups} />}
>
  <ChatHeader title={title} subtitle={projectName} />
  <ChatThread>
    <ChatMessage role="assistant">
      <ChatResponse>{answer}</ChatResponse>
    </ChatMessage>
    <ChatActivity status="running" label="正在检查工作区" />
  </ChatThread>
  <ChatComposer
    value={draft}
    onChange={setDraft}
    onSubmit={send}
    attachments={attachments}
  />
</ChatPage>`,
    docIds: ["chat-page", "chat-thread", "chat-composer", "chat-activity"],
  },
];

export const foundationAccessibility: FoundationCheck[] = [
  {
    title: "所有操作都能用键盘完成",
    description:
      "Tab 顺序跟随阅读顺序；Enter/Space 执行按钮；Escape 关闭浮层；箭头键只在复合控件内部使用。",
  },
  {
    title: "可见标签优先于 placeholder",
    description:
      "表单字段始终有 label 或等价的可访问名称；错误和提示通过 aria-describedby 关联。",
  },
  {
    title: "焦点可见且会返回",
    description:
      "弹层打开后焦点进入内容，关闭后返回触发元素；不要用 outline: none 移除唯一焦点提示。",
  },
  {
    title: "状态不只靠颜色",
    description:
      "Badge、错误和进度同时提供文字、图标或 live region；危险动作使用明确动词。",
  },
  {
    title: "触控目标至少 44px",
    description:
      "桌面图标视觉可以更小，但实际可点击区域必须达到移动端可达尺寸。",
  },
  {
    title: "尊重减少动画",
    description:
      "prefers-reduced-motion 或 data-motion=off 时关闭位移、缩放和长时间过渡，不隐藏必要状态。",
  },
  {
    title: "允许 200% 缩放与 320px 重排",
    description:
      "长单词、代码、表格和对话框不能造成整页横向滚动；宽表由 ScrollArea 承担局部滚动。",
  },
  {
    title: "异步结果可被听见",
    description:
      "成功、失败、加载完成和分页更新通过 status 或 alert 语义提供给辅助技术。",
  },
];

export const foundationResponsive: FoundationCheck[] = [
  {
    title: "内容决定断点",
    description:
      "优先使用容器查询和可换行布局；不要把某一个设备宽度当作唯一真相。",
  },
  {
    title: "桌面保留上下文，移动端保留主路径",
    description:
      "侧栏在宽屏固定，在窄屏变为可关闭的 sheet；主操作不能被埋进二级菜单。",
  },
  {
    title: "表格在窄屏局部滚动",
    description:
      "宽表用 ScrollArea；如果比较关系不再成立，再切换为 ResourceList 或摘要行。",
  },
  {
    title: "弹层随视口改变形态",
    description:
      "桌面 Dialog 在窄屏可以使用 sheet；标题、关闭和底部操作始终可达。",
  },
  {
    title: "触控与悬停分开设计",
    description:
      "hover 只作为增强；所有动作在 touch 和 keyboard 下都有等价路径。",
  },
  {
    title: "验收固定宽度组合",
    description:
      "至少检查 320、375、768、1440；同时检查长中文、长 URL、错误文本和 200% 缩放。",
  },
];

export const foundationPlatforms: FoundationPlatform[] = [
  {
    platform: "Web",
    toolkit: "React DOM · semantic HTML · CSS",
    status: "verified",
    evidence: "TypeScript、Vitest、边界检查与生产构建通过。",
    boundary: "Web 包不依赖原生渲染器；样式通过公开语义 token 覆盖。",
  },
  {
    platform: "Windows",
    toolkit: "WinUI 3 · Windows App SDK",
    status: "verified",
    evidence: "Release 构建 0 warnings / 0 errors，NuGet pack 通过。",
    boundary: "原生 UserControl；不嵌入 WebView，不导入 React DOM。",
  },
  {
    platform: "Android",
    toolkit: "Jetpack Compose · Material 3",
    status: "verified",
    evidence: "Kotlin 编译、单测、Debug/Release AAR 与 lintDebug 通过。",
    boundary: "Compose 原生控件；设备级手势与无障碍仍需按目标机型验收。",
  },
  {
    platform: "macOS",
    toolkit: "SwiftUI · AppKit 互操作",
    status: "source-unverified",
    evidence:
      "157 项 SwiftUI 源码与 Swift 语法已检查；尚未在 macOS/Xcode 编译。",
    boundary: "必须运行 swift test 和示例 App 后才能标记 Xcode 已验证。",
  },
  {
    platform: "iOS",
    toolkit: "SwiftUI · UIKit 互操作",
    status: "source-unverified",
    evidence: "共享 Swift Package 已登记 157 项能力；尚未在 iOS 模拟器或设备验证构建与交互。",
    boundary: "签名、模拟器、真机交互与商店打包均未验收。",
  },
];

export const foundationQuickLinks: {
  id: string;
  label: string;
  description: string;
}[] = [
  {
    id: "principles",
    label: "设计原则",
    description: "语义、组合、原生与可验证性",
  },
  { id: "tokens", label: "Token", description: "颜色、间距、字体、圆角和动效" },
  {
    id: "decisions",
    label: "选型规则",
    description: "什么场景用哪一层公共能力",
  },
  {
    id: "recipes",
    label: "组合配方",
    description: "表单、异步、危险操作和聊天",
  },
  {
    id: "accessibility",
    label: "可访问性",
    description: "键盘、焦点、状态与缩放",
  },
  {
    id: "platforms",
    label: "多端状态",
    description: "Web、Win、Android、Apple 的真实证据",
  },
];
