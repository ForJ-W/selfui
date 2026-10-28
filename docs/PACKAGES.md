# SelfUI 包分层

## `@selfui/core`

基础交互与展示组件：`Button`、`Input`、`Select`、`Field`、`Checkbox`、`Badge`、`SearchField`、`PageHeader`、`Pagination`、`Toolbar`、`EmptyState`、`LoadingRows`、`ErrorNotice`、`Dialog`、`ConfirmDialog`、`ActionMenu`、`Tabs`、`KeyValue`、`CopyValue`、`Avatar`，以及 `ToastProvider`、`useToast`、`useFieldId`、`cn`。

## `@selfui/utils`

不依赖 React：`formatBytes`、`formatDate`、`parseHttpUrl`、`getErrorMessage`。

## `@selfui/application`

`AppShell`、`FormDialog`、`SecretDialog`、`LoadState`、`ErrorBoundary`。链接、账户入口、退出动作和数据请求状态由宿主注入。

## `@selfui/auth`

`AuthLayout`、`AuthDivider`、`PasswordInput`、`AuthProgress`、`AuthError`、`AuthenticationSettings`。只定义展示与回调，不定义 OAuth 客户端、会话缓存、重定向恢复或自动登录。

## `@selfui/account`

`AccountSettings`、`AccountPasswordDialog`、`AccountOAuthDialog`。只定义账户展示和交互回调，不实现用户、权限或凭据存储。

## 依赖规则

```text
utils       core
  ↑           ↑
application  auth / account
```

允许上层依赖下层，禁止下层引用上层。实际检查由 `scripts/check-boundaries.mjs` 执行。
