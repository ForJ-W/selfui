import type { ComponentDoc } from "./types";

export const authDocs: ComponentDoc[] = [
  {
    id: "auth-layout",
    name: "AuthLayout",
    category: "auth",
    kind: "component",
    summary: "产品中立的认证页面画布和登录卡片。",
    description:
      "提供响应式登录布局、品牌区、唯一标题和装饰层；只负责展示，不处理 OAuth。",
    importStatement: 'import { AuthLayout } from "@selfui/auth";',
    usage: `<AuthLayout name="Example" logo="/logo.svg" title="登录 Example">
  <LoginForm />
</AuthLayout>`,
    api: [
      { name: "description", type: "ReactNode", description: "标题下方的说明文本。" },
      { name: "tools", type: "ReactNode", description: "主题等宿主工具插槽。" },
      { name: "plain", type: "boolean", defaultValue: "false", description: "无装饰层、无卡片入场动画的静态布局。" },
      { name: "busy", type: "boolean", description: "标记认证卡片 aria-busy，不接管会话。" },
      { name: "id", type: "string", defaultValue: "main-content", description: "主区域 ID；同页嵌入多个示例时可设置独立 ID。" },
      { name: "name", type: "string", required: true, description: "品牌名。" },
      {
        name: "logo",
        type: "string",
        required: true,
        description: "品牌图片。",
      },
      {
        name: "title",
        type: "string",
        required: true,
        description: "页面标题。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "认证表单。",
      },
      {
        name: "className",
        type: "string",
        description: "宿主样式覆盖。",
      },
    ],
    notes: [
      "不在组件包内处理会话、重定向、存储或 OAuth 客户端。",
      "动画装饰层对辅助技术隐藏。",
    ],
  },
  {
    id: "auth-divider",
    name: "AuthDivider",
    category: "auth",
    kind: "component",
    summary: "分隔本地登录与联合登录入口。",
    description: "单行“或”分隔符，用于认证方式之间的视觉分组。",
    importStatement: 'import { AuthDivider } from "@selfui/auth";',
    usage: `<Button>使用密码登录</Button>
<AuthDivider />
<Button>使用单点登录</Button>`,
    api: [],
    notes: ["无业务状态；只提供展示。"],
  },
  {
    id: "password-input",
    name: "PasswordInput",
    category: "auth",
    kind: "component",
    summary: "可显示/隐藏密码并保留输入语义。",
    description:
      "封装 Input 与 icon Button，通过 aria-pressed 暴露当前可见状态；禁用时自动恢复隐藏。",
    importStatement: 'import { PasswordInput } from "@selfui/auth";',
    usage: `<Field label="密码" htmlFor={id}>
  <PasswordInput id={id} autoComplete="current-password" />
</Field>`,
    api: [
      {
        name: "visibilityLabel",
        type: "string",
        defaultValue: '"密码"',
        description: "按钮读屏名称中的对象。",
      },
      {
        name: "原生 input 属性",
        type: 'Omit<ComponentPropsWithRef<"input">, "type">',
        description: "id、name、disabled、autoComplete 等。",
      },
    ],
    notes: [
      "组件不保存密码，只切换 input type。",
      "切换按钮使用 aria-pressed 和明确动态标签。",
    ],
  },
  {
    id: "auth-progress",
    name: "AuthProgress",
    category: "auth",
    kind: "component",
    summary: "表达正在连接，并提供本地密码回退。",
    description: "OAuth 跳转或等待期间使用三点进度状态，可提供密码登录入口。",
    importStatement: 'import { AuthProgress } from "@selfui/auth";',
    usage: `<AuthProgress
  label="正在连接身份服务"
  onLocal={showPasswordForm}
/>`,
    api: [
      {
        name: "label",
        type: "string",
        defaultValue: '"正在连接"',
        description: "状态文本。",
      },
      {
        name: "onLocal",
        type: "() => void",
        description: "显示密码登录按钮。",
      },
    ],
    notes: ["加载状态没有表单，不会诱导用户重复提交。"],
  },
  {
    id: "auth-error",
    name: "AuthError",
    category: "auth",
    kind: "component",
    summary: "认证失败后的重试与本地密码回退。",
    description: "基于 ErrorNotice，提供明确主恢复动作和可选密码登录。",
    importStatement: 'import { AuthError } from "@selfui/auth";',
    usage: `<AuthError
  message="身份服务暂不可用。"
  onRetry={retry}
  onPasswordLogin={usePassword}
/>`,
    api: [
      {
        name: "message",
        type: "string",
        required: true,
        description: "错误信息。",
      },
      {
        name: "onRetry",
        type: "() => void",
        required: true,
        description: "重试认证。",
      },
      {
        name: "onPasswordLogin",
        type: "() => void",
        description: "切换到密码登录。",
      },
    ],
    notes: ["有密码回退时，它成为主操作；否则重试为主操作。"],
  },
  {
    id: "authentication-settings",
    name: "AuthenticationSettings",
    category: "auth",
    kind: "component",
    summary: "完整 OIDC 配置界面，不持有服务端会话。",
    description:
      "支持加载、保存、冲突、连接测试、写入式密钥、权限映射、PKCE 和高级字段校验；所有操作通过 actions 注入。",
    importStatement: 'import { AuthenticationSettings } from "@selfui/auth";',
    usage: `<AuthenticationSettings
  actions={{
    load: (signal) => api.load(signal),
    save: (value) => api.save(value),
    test: (value) => api.test(value),
  }}
/>`,
    api: [
      {
        name: "actions.load",
        type: "(signal) => Promise<AuthenticationSettingsView>",
        required: true,
        description: "加载配置。",
      },
      {
        name: "actions.save",
        type: "(value) => Promise<AuthenticationSettingsView>",
        required: true,
        description: "带版本保存。",
      },
      {
        name: "actions.test",
        type: "(value) => Promise<AuthenticationProbe>",
        required: true,
        description: "测试发现与能力。",
      },
      {
        name: "actions.onSaved",
        type: "(value) => void",
        description: "保存成功通知。",
      },
    ],
    notes: [
      "客户端密钥只写不读；测试请求不包含密钥。",
      "保存冲突保留草稿并要求显式重新加载。",
    ],
  },
];
