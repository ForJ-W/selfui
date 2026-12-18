# 认证组件 (`@selfui/auth`)

> Package: `@selfui/auth@1.1.45` · Capabilities: 7 (7 components, 0 hooks/utilities) · Exports: `@selfui/auth`, `@selfui/auth/styles.css`, `@selfui/auth/boot`

独立的认证展示与设置表单，不持有认证运行时。

## Build-Time Boot Helper (`@selfui/auth/boot`)

`@selfui/auth/boot` exports `selfuiBoot()` (Vite plugin) and `renderSelfUIBoot()` for self-contained critical HTML/CSS loading screens before JS/CSS download. Host HTML keeps only `<!-- selfui:boot-* -->` markers.

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| AuthLayout | `auth-layout` | `component` | 产品中立的认证页面画布和登录卡片。 | `import { AuthLayout } from "@selfui/auth";` |
| AuthDivider | `auth-divider` | `component` | 分隔本地登录与联合登录入口。 | `import { AuthDivider } from "@selfui/auth";` |
| PasswordInput | `password-input` | `component` | 可显示/隐藏密码并保留输入语义。 | `import { PasswordInput } from "@selfui/auth";` |
| AuthProgress | `auth-progress` | `component` | 表达正在连接，并提供本地密码回退。 | `import { AuthProgress } from "@selfui/auth";` |
| AuthError | `auth-error` | `component` | 认证失败后的重试与本地密码回退。 | `import { AuthError } from "@selfui/auth";` |
| AuthenticationSettings | `authentication-settings` | `component` | 完整 OIDC 配置界面，不持有服务端会话。 | `import { AuthenticationSettings } from "@selfui/auth";` |
| AuthLoadingScreen | `auth-loading-screen` | `component` | 在身份检查期间显示明确的等待状态。 | `import { AuthLoadingScreen } from "@selfui/auth";` |

## Capabilities

### AuthLayout (`auth-layout`)

ID: `auth-layout` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/auth-layout

产品中立的认证页面画布和登录卡片。

提供响应式登录布局、品牌区、唯一标题和装饰层；只负责展示，不处理 OAuth。

#### Import

```tsx
import { AuthLayout } from "@selfui/auth";
```

#### Usage

```tsx
<AuthLayout name="Example" logo="/logo.svg" title="登录 Example">
  <LoginForm />
</AuthLayout>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `description` | `ReactNode` | - | No | 标题下方的说明文本。 |
| `tools` | `ReactNode` | - | No | 主题等宿主工具插槽。 |
| `plain` | `boolean` | `false` | No | 无装饰层、无卡片入场动画的静态布局。 |
| `busy` | `boolean` | - | No | 标记认证卡片 aria-busy，不接管会话。 |
| `id` | `string` | `main-content` | No | 主区域 ID；同页嵌入多个示例时可设置独立 ID。 |
| `name` | `string` | - | Yes | 品牌名。 |
| `logo` | `string` | - | Yes | 品牌图片。 |
| `title` | `string` | - | Yes | 页面标题。 |
| `children` | `ReactNode` | - | Yes | 认证表单。 |
| `className` | `string` | - | No | 宿主样式覆盖。 |

#### Anatomy

- 品牌或产品上下文由宿主提供。
- 表单与进度状态占据主内容。
- 辅助认证方式和错误回退保持清晰。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 表单 | `accent` | 主操作明确，辅助方式不抢层级。 |
| 连接中 | `warning` | 锁定重复提交，说明正在连接。 |
| 失败 | `danger` | 提供重试和本地密码回退。 |

#### Accessibility

- 页面有一个清晰主标题。
- 错误使用可听见的状态语义。
- 密码显示按钮和回退动作有明确名称。

#### Responsive

- 窄屏保持单列和足够触控目标。
- 装饰背景不能降低表单文字对比度。

#### Tokens

`--surface`, `--accent-soft`, `radius.dialog`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | AuthLayout 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | AuthLayout 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | AuthLayout 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | AuthLayout 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | AuthLayout 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 不在组件包内处理会话、重定向、存储或 OAuth 客户端。
- 动画装饰层对辅助技术隐藏。

#### Related

PasswordInput (`password-input`), AuthProgress (`auth-progress`), AuthError (`auth-error`), AuthenticationSettings (`authentication-settings`)

### AuthDivider (`auth-divider`)

ID: `auth-divider` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/auth-divider

分隔本地登录与联合登录入口。

单行“或”分隔符，用于认证方式之间的视觉分组。

#### Import

```tsx
import { AuthDivider } from "@selfui/auth";
```

#### Usage

```tsx
<Button>使用密码登录</Button>
<AuthDivider />
<Button>使用单点登录</Button>
```

#### Notes

- 无业务状态；只提供展示。

### PasswordInput (`password-input`)

ID: `password-input` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/password-input

可显示/隐藏密码并保留输入语义。

封装 Input 与 icon Button，通过 aria-pressed 暴露当前可见状态；禁用时自动恢复隐藏。

#### Import

```tsx
import { PasswordInput } from "@selfui/auth";
```

#### Usage

```tsx
<Field label="密码" htmlFor={id}>
  <PasswordInput id={id} autoComplete="current-password" />
</Field>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `visibilityLabel` | `string` | `"密码"` | No | 按钮读屏名称中的对象。 |
| `原生 input 属性` | `Omit<ComponentPropsWithRef<"input">, "type">` | - | No | id、name、disabled、autoComplete 等。 |

#### Notes

- 组件不保存密码，只切换 input type。
- 切换按钮使用 aria-pressed 和明确动态标签。

### AuthProgress (`auth-progress`)

ID: `auth-progress` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/auth-progress

表达正在连接，并提供本地密码回退。

OAuth 跳转或等待期间使用三点进度状态，可提供密码登录入口。

#### Import

```tsx
import { AuthProgress } from "@selfui/auth";
```

#### Usage

```tsx
<AuthProgress
  label="正在连接身份服务"
  onLocal={showPasswordForm}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | `"正在连接"` | No | 状态文本。 |
| `onLocal` | `() => void` | - | No | 显示密码登录按钮。 |

#### Notes

- 加载状态没有表单，不会诱导用户重复提交。

### AuthError (`auth-error`)

ID: `auth-error` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/auth-error

认证失败后的重试与本地密码回退。

基于 ErrorNotice，提供明确主恢复动作和可选密码登录。

#### Import

```tsx
import { AuthError } from "@selfui/auth";
```

#### Usage

```tsx
<AuthError
  message="身份服务暂不可用。"
  onRetry={retry}
  onPasswordLogin={usePassword}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `message` | `string` | - | Yes | 错误信息。 |
| `onRetry` | `() => void` | - | Yes | 重试认证。 |
| `onPasswordLogin` | `() => void` | - | No | 切换到密码登录。 |

#### Notes

- 有密码回退时，它成为主操作；否则重试为主操作。

### AuthenticationSettings (`authentication-settings`)

ID: `authentication-settings` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/authentication-settings

完整 OIDC 配置界面，不持有服务端会话。

支持加载、保存、冲突、连接测试、写入式密钥、权限映射、PKCE 和高级字段校验；所有操作通过 actions 注入。

#### Import

```tsx
import { AuthenticationSettings } from "@selfui/auth";
```

#### Usage

```tsx
<AuthenticationSettings
  actions={{
    load: (signal) => api.load(signal),
    save: (value) => api.save(value),
    test: (value) => api.test(value),
  }}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `actions.load` | `(signal) => Promise<AuthenticationSettingsView>` | - | Yes | 加载配置。 |
| `actions.save` | `(value) => Promise<AuthenticationSettingsView>` | - | Yes | 带版本保存。 |
| `actions.test` | `(value) => Promise<AuthenticationProbe>` | - | Yes | 测试发现与能力。 |
| `actions.onSaved` | `(value) => void` | - | No | 保存成功通知。 |

#### Notes

- 客户端密钥只写不读；测试请求不包含密钥。
- 保存冲突保留草稿并要求显式重新加载。

### AuthLoadingScreen (`auth-loading-screen`)

ID: `auth-loading-screen` · Kind: `component` · Package: `@selfui/auth` · Docs: https://selfui.shenmo.club/#/public/components/auth-loading-screen

在身份检查期间显示明确的等待状态。

在身份检查期间显示明确的等待状态。

#### Import

```tsx
import { AuthLoadingScreen } from "@selfui/auth";
```

#### Usage

```tsx
<AuthLoadingScreen label="正在验证演示账户" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 在身份检查期间显示明确的等待状态。 |

#### Notes

- 示例使用本地数据，不连接业务服务。
