import type { ComponentDoc } from "./types";

export const accountDocs: ComponentDoc[] = [
  {
    id: "account-settings",
    name: "AccountSettings",
    category: "account",
    kind: "component",
    summary: "资料、访问方式、安全操作和退出的组合视图。",
    description:
      "支持密码、OAuth、API Key 三种访问方式；绑定、解绑、改密和退出均通过回调注入。",
    importStatement: 'import { AccountSettings } from "@selfui/account";',
    usage: `<AccountSettings
  identity={identity}
  password={passwordActions}
  oauth={oauthActions}
  loggingOut={loggingOut}
  onLogout={logout}
/>`,
    api: [
      {
        name: "identity",
        type: "Identity",
        required: true,
        description: "名称、用户名、邮箱、角色、头像和本次登录方式。",
      },
      {
        name: "profileState",
        type: '"ready" | "loading" | "error"',
        defaultValue: '"ready"',
        description: "资料状态。",
      },
      {
        name: "onRetry",
        type: "() => void",
        description: "资料失败重试。",
      },
      {
        name: "password",
        type: "PasswordActions",
        description: "改密能力。",
      },
      {
        name: "oauth",
        type: "OAuthActions",
        description: "绑定、解绑和身份列表。",
      },
      {
        name: "keyAccess",
        type: "{ scopes: string[] }",
        description: "API Key 访问范围。",
      },
      {
        name: "securityContent",
        type: "ReactNode",
        description: "宿主安全扩展。",
      },
      {
        name: "loggingOut",
        type: "boolean",
        required: true,
        description: "退出忙碌状态。",
      },
      {
        name: "onLogout",
        type: "() => Promise<void>",
        required: true,
        description: "退出回调。",
      },
    ],
    notes: [
      "authMethod 表示本次登录，不等同于账户是否绑定 OAuth。",
      "资料未就绪时不会推断绑定状态或开放敏感操作。",
    ],
  },
  {
    id: "account-password-dialog",
    name: "AccountPasswordDialog",
    category: "account",
    kind: "component",
    summary: "验证当前密码并更新新密码。",
    description:
      "内置两次新密码一致性校验、宿主 validate、异步错误保留和重复提交锁定。",
    importStatement: 'import { AccountPasswordDialog } from "@selfui/account";',
    usage: `<AccountPasswordDialog
  hint="至少 8 位"
  validate={(value) => value.length < 8 ? "密码太短" : undefined}
  onSubmit={changePassword}
  onClose={close}
/>`,
    api: [
      {
        name: "onClose",
        type: "() => void",
        required: true,
        description: "关闭弹层。",
      },
      {
        name: "onSubmit",
        type: "(input: { oldPassword; newPassword }) => Promise<void>",
        required: true,
        description: "异步更新。",
      },
      {
        name: "validate",
        type: "(value: string) => string | undefined",
        required: true,
        description: "新密码校验。",
      },
      {
        name: "hint",
        type: "string",
        required: true,
        description: "密码规则提示。",
      },
    ],
    notes: ["提交成功后由宿主关闭并清除敏感字段。", "失败时错误留在弹层内。"],
  },
  {
    id: "account-oauth-dialog",
    name: "AccountOAuthDialog",
    category: "account",
    kind: "component",
    summary: "绑定或解绑 OAuth 账户的安全确认。",
    description:
      "绑定说明身份服务当前账户，解绑要求输入恢复密码；异步失败保留在弹层中。",
    importStatement: 'import { AccountOAuthDialog } from "@selfui/account";',
    usage: `<AccountOAuthDialog
  kind="unbind"
  onSubmit={unbindOAuth}
  onClose={close}
/>`,
    api: [
      {
        name: "kind",
        type: '"bind" | "unbind"',
        required: true,
        description: "操作类型。",
      },
      {
        name: "onClose",
        type: "() => void",
        required: true,
        description: "关闭回调。",
      },
      {
        name: "onSubmit",
        type: "(password: string) => Promise<void>",
        required: true,
        description: "绑定或解绑回调。",
      },
    ],
    notes: [
      "解绑只影响当前应用，不删除本地账户或其他应用数据。",
      "绑定不复制或读取 OAuth 令牌。",
    ],
  },
  {
    id: "account-access-label",
    name: "accountAccessLabel",
    category: "account",
    kind: "utility",
    summary: "把中性的登录方式标识转换成可展示文本。",
    description:
      "集中处理 password、oauth 与 api_key 的展示文案，避免账户页自行维护产品语义；未知值返回 undefined，由宿主决定是否显示。",
    importStatement:
      'import { accountAccessLabel } from "@selfui/account";',
    usage: `const label = accountAccessLabel(identity.authMethod);
return label ? <span>{label}</span> : null;`,
    api: [
      {
        name: "method",
        type: "string | undefined",
        description:
          "本次登录或访问方式；支持 password、oauth 与 api_key。",
      },
    ],
    notes: [
      "只描述当前访问方式，不判断账户是否绑定 OAuth。",
      "未知值返回 undefined，不推测产品文案。",
    ],
  },
];
