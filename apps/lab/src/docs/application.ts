import type { ComponentDoc } from "./types";

export const applicationDocs: ComponentDoc[] = [
  {
    id: "app-shell",
    name: "AppShell",
    category: "application",
    kind: "component",
    summary: "产品中立的桌面侧栏与移动导航应用外壳。",
    description:
      "接收品牌、导航、账户入口、当前路由和退出回调。桌面显示固定侧栏，窄屏使用 sheet 导航，并提供跳到主内容链接。",
    importStatement: 'import { AppShell } from "@selfui/application";',
    usage: `<AppShell
  brand="Example"
  logo="/logo.svg"
  user="Example User"
  links={[{ href: "/home", label: "概览", current: true }]}
  currentHref="/home"
  onLogout={logout}
>
  <PageHeader title="概览" />
</AppShell>`,
    api: [
      { name: "navigationHeader / navigationFooter", type: "ReactNode", description: "桌面侧栏和移动导航共用的筛选、状态与工具插槽。" },
      { name: "accountActions", type: "ReactNode", description: "账户区域附加操作；退出运行时仍由 onLogout 提供。" },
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
        required: true,
        description: "当前用户显示名。",
      },
      {
        name: "links",
        type: "AppShellLink[]",
        required: true,
        description: "主导航链接，onClick 可交给宿主处理状态或路由。",
      },
      {
        name: "currentHref",
        type: "string",
        description: "当前路由，用于 aria-current 和焦点恢复。",
      },
      {
        name: "accountLink",
        type: "AppShellAccount",
        description: "账户入口。",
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
        required: true,
        description: "异步退出回调。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "主内容。",
      },
    ],
    notes: [
      "不持有路由、权限、API 或会话。",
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
