# 账户组件 (`@selfui/account`)

> Package: `@selfui/account@1.1.21` · Capabilities: 4 (3 components, 1 hooks/utilities) · Exports: `@selfui/account`, `@selfui/account/styles.css`

账户表单与安全弹层。

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| AccountSettings | `account-settings` | `component` | 资料、访问方式、安全操作和退出的组合视图。 | `import { AccountSettings } from "@selfui/account";` |
| AccountPasswordDialog | `account-password-dialog` | `component` | 验证当前密码并更新新密码。 | `import { AccountPasswordDialog } from "@selfui/account";` |
| AccountOAuthDialog | `account-oauth-dialog` | `component` | 绑定或解绑 OAuth 账户的安全确认。 | `import { AccountOAuthDialog } from "@selfui/account";` |
| accountAccessLabel | `account-access-label` | `utility` | 把中性的登录方式标识转换成可展示文本。 | `import { accountAccessLabel } from "@selfui/account";` |

## Capabilities

### AccountSettings (`account-settings`)

ID: `account-settings` · Kind: `component` · Package: `@selfui/account` · Docs: https://selfui.shenmo.club/#/public/components/account-settings

资料、访问方式、安全操作和退出的组合视图。

支持密码、OAuth、API Key 三种访问方式；绑定、解绑、改密和退出均通过回调注入。

#### Import

```tsx
import { AccountSettings } from "@selfui/account";
```

#### Usage

```tsx
<AccountSettings
  identity={identity}
  password={passwordActions}
  oauth={oauthActions}
  loggingOut={loggingOut}
  onLogout={logout}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `identity` | `Identity` | - | Yes | 名称、用户名、邮箱、角色、头像和本次登录方式。 |
| `profileState` | `"ready" \| "loading" \| "error"` | `"ready"` | No | 资料状态。 |
| `onRetry` | `() => void` | - | No | 资料失败重试。 |
| `password` | `PasswordActions` | - | No | 改密能力。 |
| `oauth` | `OAuthActions` | - | No | 绑定、解绑和身份列表。 |
| `keyAccess` | `{ scopes: string[] }` | - | No | API Key 访问范围。 |
| `securityContent` | `ReactNode` | - | No | 宿主安全扩展。 |
| `loggingOut` | `boolean` | - | Yes | 退出忙碌状态。 |
| `onLogout` | `() => Promise<void>` | - | Yes | 退出回调。 |

#### Anatomy

- 资料区显示身份与当前访问方式。
- 安全区承载改密、绑定和解绑。
- 退出动作独立且需要忙碌状态。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 就绪 | `success` | 显示资料与可用安全操作。 |
| 加载 | `accent` | 资料区显示稳定骨架。 |
| 错误 | `danger` | 保留错误并提供重试。 |
| 敏感操作 | `warning` | 确认、忙碌与失败都留在当前弹层。 |

#### Accessibility

- 安全操作使用明确标题和影响说明。
- 状态变化不只靠颜色。
- 弹层关闭后焦点返回对应操作。

#### Responsive

- 资料行在窄屏换行，操作不压缩成图标。
- 长邮箱和身份服务名称允许断行。

#### Tokens

`--line`, `--danger`, `space.lg`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | AccountSettings 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | AccountSettings 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | AccountSettings 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | AccountSettings 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | AccountSettings 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- authMethod 表示本次登录，不等同于账户是否绑定 OAuth。
- 资料未就绪时不会推断绑定状态或开放敏感操作。

#### Related

AccountPasswordDialog (`account-password-dialog`), AccountOAuthDialog (`account-oauth-dialog`), AuthLayout (`auth-layout`)

### AccountPasswordDialog (`account-password-dialog`)

ID: `account-password-dialog` · Kind: `component` · Package: `@selfui/account` · Docs: https://selfui.shenmo.club/#/public/components/account-password-dialog

验证当前密码并更新新密码。

内置两次新密码一致性校验、宿主 validate、异步错误保留和重复提交锁定。

#### Import

```tsx
import { AccountPasswordDialog } from "@selfui/account";
```

#### Usage

```tsx
<AccountPasswordDialog
  hint="至少 8 位"
  validate={(value) => value.length < 8 ? "密码太短" : undefined}
  onSubmit={changePassword}
  onClose={close}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onClose` | `() => void` | - | Yes | 关闭弹层。 |
| `onSubmit` | `(input: { oldPassword; newPassword }) => Promise<void>` | - | Yes | 异步更新。 |
| `validate` | `(value: string) => string \| undefined` | - | Yes | 新密码校验。 |
| `hint` | `string` | - | Yes | 密码规则提示。 |

#### Notes

- 提交成功后由宿主关闭并清除敏感字段。
- 失败时错误留在弹层内。

### AccountOAuthDialog (`account-oauth-dialog`)

ID: `account-oauth-dialog` · Kind: `component` · Package: `@selfui/account` · Docs: https://selfui.shenmo.club/#/public/components/account-oauth-dialog

绑定或解绑 OAuth 账户的安全确认。

绑定说明身份服务当前账户，解绑要求输入恢复密码；异步失败保留在弹层中。

#### Import

```tsx
import { AccountOAuthDialog } from "@selfui/account";
```

#### Usage

```tsx
<AccountOAuthDialog
  kind="unbind"
  onSubmit={unbindOAuth}
  onClose={close}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `kind` | `"bind" \| "unbind"` | - | Yes | 操作类型。 |
| `onClose` | `() => void` | - | Yes | 关闭回调。 |
| `onSubmit` | `(password: string) => Promise<void>` | - | Yes | 绑定或解绑回调。 |

#### Notes

- 解绑只影响当前应用，不删除本地账户或其他应用数据。
- 绑定不复制或读取 OAuth 令牌。

### accountAccessLabel (`account-access-label`)

ID: `account-access-label` · Kind: `utility` · Package: `@selfui/account` · Docs: https://selfui.shenmo.club/#/public/tools/account-access-label

把中性的登录方式标识转换成可展示文本。

集中处理 password、oauth 与 api_key 的展示文案，避免账户页自行维护产品语义；未知值返回 undefined，由宿主决定是否显示。

#### Import

```tsx
import { accountAccessLabel } from "@selfui/account";
```

#### Usage

```tsx
const label = accountAccessLabel(identity.authMethod);
return label ? <span>{label}</span> : null;
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `method` | `string \| undefined` | - | No | 本次登录或访问方式；支持 password、oauth 与 api_key。 |

#### Notes

- 只描述当前访问方式，不判断账户是否绑定 OAuth。
- 未知值返回 undefined，不推测产品文案。
