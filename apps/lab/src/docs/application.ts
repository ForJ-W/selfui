import type { ComponentDoc } from "./types";

export const applicationDocs: ComponentDoc[] = [
  {
    id: "app-shell",
    name: "AppShell",
    category: "application",
    kind: "component",
    summary: "支持多导航形态、分组折叠、表面风格与统一账户菜单的产品中立应用外壳。",
    description:
      "支持 sidebar、rail（双栏图标轨 + 上下文面板）、topbar 和 floating 四种导航形态，提供 flat / inset / contrast 表面风格、分组导航与可折叠侧栏，并将账户、外观三态切换与退出登录统一收进账户菜单；配色严格继承 SelfUI 语义 token。",
    importStatement: 'import { AppShell } from "@selfui/application";',
    usage: `<AppShell
  brand="Example"
  showBrandName
  logo="/logo.svg"
  navigation="sidebar"
  surface="inset"
  collapsible
  user="Example User"
  userMeta="@example"
  userRole="管理员"
  theme={{ mode: themeMode, onModeChange: setThemeMode }}
  sections={[{ label: "工作区", items: [{ href: "/home", label: "概览", current: true }] }]}
  currentHref="/home"
  accountLink={{ href: "/account", label: "账户设置" }}
  onLogout={logout}
>
  <PageHeader title="概览" />
</AppShell>`,
    api: [
      {
        name: "navigation",
        type: '"sidebar" | "rail" | "topbar" | "floating"',
        defaultValue: '"sidebar"',
        description: "桌面端导航形态：可折叠侧栏、双栏图标轨、顶栏导航或悬浮胶囊。",
      },
      {
        name: "surface / density",
        type: "AppShellSurface / AppShellDensity",
        description: "控制 flat / inset / contrast 表面风格与导航密度。",
      },
      {
        name: "sections / secondaryLinks",
        type: "AppShellSection[] / AppShellLink[]",
        description: "支持分组标题、角标计数以及固定在底部的次级系统链接。",
      },
      {
        name: "collapsible / collapsed / onCollapsedChange",
        type: "boolean / (collapsed: boolean) => void",
        description: "sidebar 模式下支持桌面端收起为图标轨并保留提示气泡。",
      },
      {
        name: "contextPanel / contextPanelTitle",
        type: "ReactNode",
        description: "rail 模式下的第二列上下文面板，窄屏自动收入导航抽屉。",
      },
      {
        name: "headerLeading / headerActions",
        type: "ReactNode",
        description: "可选桌面顶栏左侧面包屑与右侧工具操作区。",
      },
      {
        name: "accountPlacement / theme / accountItems / userMeta / userRole",
        type: "AppShellAccountPlacement / AppShellThemeControl / ActionMenuItem[] / string",
        description: "统一账户菜单位置、三态外观切换（跟随系统 / 浅色 / 深色）、扩展菜单项与身份信息。",
      },
      { name: "navigationHeader / navigationFooter", type: "ReactNode", description: "桌面侧栏和移动导航共用的筛选、状态与工具插槽。" },
      { name: "accountActions", type: "ReactNode", description: "可选兼容附加操作；推荐将低频操作放入 accountItems。" },
      {
        name: "brand",
        type: "string",
        required: true,
        description: "产品品牌名称。",
      },
      {
        name: "logo",
        type: "string",
        required: true,
        description: "品牌图片地址。",
      },
      {
        name: "user",
        type: "string",
        description: "当前用户显示名。",
      },
      {
        name: "links",
        type: "AppShellLink[]",
        description: "平铺主导航链接；传入 sections 时可省略。",
      },
      {
        name: "currentHref",
        type: "string",
        description: "当前路由，用于 aria-current 和焦点恢复。",
      },
      {
        name: "accountLink",
        type: "AppShellAccount",
        description: "账户入口链接，收敛在统一账户菜单中。",
      },
      { name: "avatar", type: "string", description: "用户头像。" },
      {
        name: "homeHref",
        type: "string",
        description: "品牌链接目标。",
      },
      {
        name: "onLogout",
        type: "() => Promise<void>",
        description: "异步退出回调，隔离展示在账户菜单底部。",
      },
      {
        name: "children",
        type: "ReactNode | ((slots: AppShellSlots) => ReactNode)",
        required: true,
        description: "主内容。",
      },
    ],
    notes: [
      "不持有路由、权限、API 或会话。",
      "严格继承 SelfUI 语义色 token（如 --canvas、--surface、--accent），不内置彩色主题预设；宿主如需品牌色可覆盖对应 CSS token。",
      "设置类入口按空间归位：侧栏分组放得下可直接放在管理分组中，顶栏、悬浮胶囊或轻量应用可通过 accountItems 收进账户菜单，避免把单个「系统设置」孤立固定在底栏上方。",
      "账户触发器统一收敛身份摘要、三态外观切换、账户入口与隔离的退出登录，避免底栏多个按钮互相挤压误触。",
      "导航独立滚动，桌面与窄屏复用底部账号栏；长用户名省略显示，悬停可查看全名。",
      "navigationFooter 属于可滚动导航内容，不是账号栏；聊天布局可容纳独立滚动的会话历史。",
      "退出失败保留在当前页面；窄屏导航内就地显示错误，可重试，不会强制收起抽屉。",
    ],
  },
  {
    id: "form-dialog",
    name: "FormDialog",
    category: "application",
    kind: "component",
    summary: "字段描述驱动的结构化表单弹层。",
    description:
      "基于 React Hook Form 和 Zod，支持必填、数值范围、pattern、动态选项、显示条件和 review 二次确认。",
    importStatement: 'import { FormDialog } from "@selfui/application";',
    usage: `<FormDialog
  title="创建资源"
  fields={[
    { name: "name", label: "名称", required: true },
    { name: "type", label: "类型", type: "select", options: types },
  ]}
  onClose={close}
  onSubmit={create}
/>`,
    api: [
      {
        name: "title",
        type: "string",
        required: true,
        description: "弹层标题。",
      },
      {
        name: "fields",
        type: "FormField[]",
        required: true,
        description: "字段定义。",
      },
      {
        name: "onClose",
        type: "() => void",
        required: true,
        description: "关闭回调。",
      },
      {
        name: "onSubmit",
        type: "(values: FormValues) => Promise<void>",
        required: true,
        description: "异步提交。",
      },
      { name: "description", type: "string", description: "说明。" },
      {
        name: "submitLabel",
        type: "string",
        defaultValue: '"保存"',
        description: "提交文案。",
      },
      {
        name: "review",
        type: "boolean",
        defaultValue: "false",
        description: "提交前评审步骤。",
      },
      {
        name: "validate",
        type: "(values) => string | undefined",
        description: "跨字段校验。",
      },
    ],
    notes: ["禁用字段提交时仍保留权威值。", "校验失败自动聚焦第一个无效字段。"],
  },
  {
    id: "secret-dialog",
    name: "SecretDialog",
    category: "application",
    kind: "component",
    summary: "只显示一次敏感值并强制确认已保存。",
    description:
      "关闭后值从 DOM 移除；不可通过遮罩、Escape 或关闭按钮忽略保存确认。",
    importStatement: 'import { SecretDialog } from "@selfui/application";',
    usage: `<SecretDialog
  title="新访问密钥"
  value={oneTimeSecret}
  onClose={clearSecret}
/>`,
    api: [
      {
        name: "title",
        type: "string",
        required: true,
        description: "敏感值标题。",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "一次性值。",
      },
      {
        name: "onClose",
        type: "() => void",
        required: true,
        description: "用户确认保存后调用。",
      },
    ],
    notes: [
      "调用方必须在 onClose 后清除敏感状态。",
      "不要记录或重放一次性值。",
    ],
  },
  {
    id: "load-state",
    name: "LoadState",
    category: "application",
    kind: "component",
    summary: "把查询的加载、失败和成功状态收敛成统一视图。",
    description:
      "兼容常见 query 形状：isPending、isError、error、refetch。加载显示 LoadingRows，失败显示可重试 ErrorNotice。",
    importStatement: 'import { LoadState } from "@selfui/application";',
    usage: `<LoadState query={query}>
  <MemberList members={data} />
</LoadState>`,
    api: [
      {
        name: "query",
        type: "{ isPending; isError; error; refetch }",
        required: true,
        description: "查询状态。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "就绪内容。",
      },
    ],
    notes: [
      "只处理展示状态，不创建查询客户端。",
      "error 通过 getErrorMessage 转为可读文本。",
    ],
  },
  {
    id: "error-boundary",
    name: "ErrorBoundary",
    category: "application",
    kind: "component",
    summary: "隔离渲染异常并提供重新加载入口。",
    description:
      "React class ErrorBoundary；捕获子树渲染错误后显示产品中立错误页。",
    importStatement: 'import { ErrorBoundary } from "@selfui/application";',
    usage: `<ErrorBoundary>
  <Application />
</ErrorBoundary>`,
    api: [
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "需要保护的渲染树。",
      },
    ],
    notes: [
      "不能捕获事件处理器、异步回调或服务端错误。",
      "默认恢复按钮重新加载当前页面。",
    ],
  },
];
