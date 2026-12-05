# SelfUI 包分层

## `@selfui/core`

基础交互与展示组件：`Button`、`Input`、`Select`、`Field`、`Checkbox`、`Badge`、`SearchField`、`PageHeader`、`Pagination`、`Toolbar`、`EmptyState`、`LoadingRows`、`ErrorNotice`、`Dialog`、`ConfirmDialog`、`ActionMenu`、`Tabs`、`KeyValue`、`CopyValue`、`Avatar`、`Spinner`、`PageLoading`、`FeedbackProvider`、`feedbackMessage`、`feedbackDialog`、`feedbackNotification`、`FilePicker`、`FileDropzone`、`ImageViewer`、`Tooltip`、`Popover`、`Collapse`、`ColorSwatchGroup`、`ThemeModeButton`，以及 `ToastProvider`、`useToast`、`useFieldId`、`cn`。

## `@selfui/utils`

不依赖 React：`formatBytes`、`formatDate`、`parseHttpUrl`、`getErrorMessage`。

## `@selfui/application`

`AppShell`、`FormDialog`、`SecretDialog`、`LoadState`、`ErrorBoundary`。链接、账户入口、退出动作和数据请求状态由宿主注入。

## `@selfui/auth`

`AuthLayout`、`AuthDivider`、`PasswordInput`、`AuthProgress`、`AuthError`、`AuthenticationSettings`。只定义展示与回调，不定义 OAuth 客户端、会话缓存、重定向恢复或自动登录。

## `@selfui/account`

`AccountSettings`、`AccountPasswordDialog`、`AccountOAuthDialog`。只定义账户展示和交互回调，不实现用户、权限或凭据存储。

## 原生渲染器

- `native/contracts`：跨端 token、组件语义、状态、无障碍要求和共享测试夹具，是各平台渲染器的唯一契约源。
- `native/android`：Jetpack Compose / Material 3 原生渲染器，未来以 Maven 制品发布。
- `native/apple`：SwiftUI 原生渲染器，同一 Swift Package 同时面向 iOS 和 macOS，未来以 Swift Package 发布。
- `native/windows`：WinUI 3 / Windows App SDK 原生渲染器，未来以 NuGet 制品发布。

原生渲染器不得加载 Web 包或 WebView。Android、Apple 和 Windows 的包版本在开发期跟随工作区源码版本；平台二进制发布尚未启用，需独立 CI、签名和发布授权。

## 依赖规则

```text
utils       core
  ↑           ↑
application  auth / account
```

允许上层依赖下层，禁止下层引用上层。实际检查由 `scripts/check-boundaries.mjs` 执行。
