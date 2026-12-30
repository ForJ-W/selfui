# 应用基础组件 (`@selfui/application`)

> Package: `@selfui/application@1.1.49` · Capabilities: 16 (16 components, 0 hooks/utilities) · Exports: `@selfui/application`, `@selfui/application/styles.css`, `@selfui/application/data-workspace.css`

可被不同应用组合的布局、结构化弹层与状态边界。

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| AppShell | `app-shell` | `component` | 支持多导航形态、分组折叠、表面风格与统一账户菜单的产品中立应用外壳。 | `import { AppShell } from "@selfui/application";` |
| FormDialog | `form-dialog` | `component` | 字段描述驱动的结构化表单弹层。 | `import { FormDialog } from "@selfui/application";` |
| SecretDialog | `secret-dialog` | `component` | 只显示一次敏感值并强制确认已保存。 | `import { SecretDialog } from "@selfui/application";` |
| LoadState | `load-state` | `component` | 把查询的加载、失败和成功状态收敛成统一视图。 | `import { LoadState } from "@selfui/application";` |
| ErrorBoundary | `error-boundary` | `component` | 隔离渲染异常并提供重新加载入口。 | `import { ErrorBoundary } from "@selfui/application";` |
| AppShellAccountPanel | `app-shell-account-panel` | `component` | 统一账户菜单触发器，收敛身份信息、三态外观切换、账户入口与隔离退出。 | `import { AppShellAccountPanel } from "@selfui/application";` |
| DataWorkspace | `data-workspace` | `component` | 组合工作区标题、表格和反馈区。 | `import { DataWorkspace } from "@selfui/application";` |
| FormGrid | `form-grid` | `component` | 以网格排列一组表单字段。 | `import { FormGrid } from "@selfui/application";` |
| InlineNote | `inline-note` | `component` | 在表单或工作区中显示一段提示。 | `import { InlineNote } from "@selfui/application";` |
| MetadataSummary | `metadata-summary` | `component` | 集中展示对象的元数据。 | `import { MetadataSummary } from "@selfui/application";` |
| RecordList | `record-list` | `component` | 组合多条可操作的记录。 | `import { RecordList } from "@selfui/application";` |
| RecordRow | `record-row` | `component` | 展示记录标题、描述和打开动作。 | `import { RecordRow } from "@selfui/application";` |
| ResourceBrowserLayout | `resource-browser-layout` | `component` | 并列组织资源导航和详情。 | `import { ResourceBrowserLayout } from "@selfui/application";` |
| ResourceIcon | `resource-icon` | `component` | 用图标和色调区分资源类型。 | `import { ResourceIcon } from "@selfui/application";` |
| ResourcePreview | `resource-preview` | `component` | 在宿主界面内展示当前资源内容。 | `import { ResourcePreview } from "@selfui/application";` |
| ResourceWorkspace | `resource-workspace` | `component` | 组合资源列表与预览区域。 | `import { ResourceWorkspace } from "@selfui/application";` |

## Capabilities

### AppShell (`app-shell`)

ID: `app-shell` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/app-shell

支持多导航形态、分组折叠、表面风格与统一账户菜单的产品中立应用外壳。

支持 sidebar、rail（双栏图标轨 + 上下文面板）、topbar 和 floating 四种导航形态，提供 flat / inset / contrast 表面风格、分组导航与可折叠侧栏，并将账户、外观三态切换与退出登录统一收进账户菜单；配色严格继承 SelfUI 语义 token。

#### Import

```tsx
import { AppShell } from "@selfui/application";
```

#### Usage

```tsx
<AppShell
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
</AppShell>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `navigation` | `"sidebar" \| "rail" \| "topbar" \| "floating"` | `"sidebar"` | No | 桌面端导航形态：可折叠侧栏、双栏图标轨、顶栏导航或悬浮胶囊。 |
| `surface / density` | `AppShellSurface / AppShellDensity` | - | No | 控制 flat / inset / contrast 表面风格与导航密度。 |
| `sections / secondaryLinks` | `AppShellSection[] / AppShellLink[]` | - | No | 支持分组标题、角标计数以及固定在底部的次级系统链接。 |
| `collapsible / collapsed / onCollapsedChange` | `boolean / (collapsed: boolean) => void` | - | No | sidebar 模式下支持桌面端收起为图标轨并保留提示气泡。 |
| `contextPanel / contextPanelTitle` | `ReactNode` | - | No | rail 模式下的第二列上下文面板，窄屏自动收入导航抽屉。 |
| `headerLeading / headerActions` | `ReactNode` | - | No | 可选桌面顶栏左侧面包屑与右侧工具操作区。 |
| `accountPlacement / theme / accountItems / userMeta / userRole` | `AppShellAccountPlacement / AppShellThemeControl / ActionMenuItem[] / string` | - | No | 统一账户菜单位置、三态外观切换（跟随系统 / 浅色 / 深色）、扩展菜单项与身份信息。 |
| `navigationHeader / navigationFooter` | `ReactNode` | - | No | 桌面侧栏和移动导航共用的筛选、状态与工具插槽。 |
| `accountActions` | `ReactNode` | - | No | 可选兼容附加操作；推荐将低频操作放入 accountItems。 |
| `brand` | `string` | - | Yes | 产品品牌名称。 |
| `logo` | `string` | - | Yes | 品牌图片地址。 |
| `user` | `string` | - | No | 当前用户显示名。 |
| `links` | `AppShellLink[]` | - | No | 平铺主导航链接；传入 sections 时可省略。 |
| `currentHref` | `string` | - | No | 当前路由，用于 aria-current 和焦点恢复。 |
| `accountLink` | `AppShellAccount` | - | No | 账户入口链接，收敛在统一账户菜单中。 |
| `avatar` | `string` | - | No | 用户头像。 |
| `homeHref` | `string` | - | No | 品牌链接目标。 |
| `onLogout` | `() => Promise<void>` | - | No | 异步退出回调，隔离展示在账户菜单底部。 |
| `children` | `ReactNode \| ((slots: AppShellSlots) => ReactNode)` | - | Yes | 主内容。 |

#### Anatomy

- 导航层支持 sidebar、rail、topbar 与 floating 四种形态。
- 可选桌面顶栏承载面包屑、工具按钮与右侧账户菜单。
- 统一账户菜单收敛身份卡片、三态外观切换、账户入口与隔离的退出操作。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 展开 | `accent` | 宽屏显示分组导航、角标与上下文面板。 |
| 折叠 / 图标轨 | `neutral` | 收起为 64px 图标轨，悬停提示名称并保留主内容宽度。 |
| 窄屏 | `warning` | 导航进入 sheet，主路径与账户菜单保持可达。 |

#### Accessibility

- 导航和主内容使用明确的 landmark 与名称。
- 移动菜单关闭后焦点返回触发器，账户菜单内外观切换支持方向键。
- 当前路径使用 aria-current。

#### Responsive

- 宽屏按导航形态展示侧栏、图标轨、顶栏或悬浮胶囊；窄屏统一回退为 sheet。
- 内容区独立滚动，避免整页滚动锁丢失。

#### Tokens

`--canvas`, `--surface`, `--line`, `--accent`, `44px mobile touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | AppShell 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | AppShell 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | AppShell 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | AppShell 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | AppShell 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 不持有路由、权限、API 或会话。
- 严格继承 SelfUI 语义色 token（如 --canvas、--surface、--accent），不内置彩色主题预设；宿主如需品牌色可覆盖对应 CSS token。
- 设置类入口按空间归位：侧栏分组放得下可直接放在管理分组中，顶栏、悬浮胶囊或轻量应用可通过 accountItems 收进账户菜单，避免把单个「系统设置」孤立固定在底栏上方。
- 账户触发器统一收敛身份摘要、三态外观切换、账户入口与隔离的退出登录，避免底栏多个按钮互相挤压误触。
- 导航独立滚动，桌面与窄屏复用底部账号栏；长用户名省略显示，悬停可查看全名。
- navigationFooter 属于可滚动导航内容，不是账号栏；聊天布局可容纳独立滚动的会话历史。
- 退出失败保留在当前页面；窄屏导航内就地显示错误，可重试，不会强制收起抽屉。

#### Related

PageHeader (`page-header`), NavGroup (`nav-group`), AuthLayout (`auth-layout`)

### FormDialog (`form-dialog`)

ID: `form-dialog` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/form-dialog

字段描述驱动的结构化表单弹层。

基于 React Hook Form 和 Zod，支持必填、数值范围、pattern、动态选项、显示条件和 review 二次确认。

#### Import

```tsx
import { FormDialog } from "@selfui/application";
```

#### Usage

```tsx
<FormDialog
  title="创建资源"
  fields={[
    { name: "name", label: "名称", required: true },
    { name: "type", label: "类型", type: "select", options: types },
  ]}
  onClose={close}
  onSubmit={create}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | - | Yes | 弹层标题。 |
| `fields` | `FormField[]` | - | Yes | 字段定义。 |
| `onClose` | `() => void` | - | Yes | 关闭回调。 |
| `onSubmit` | `(values: FormValues) => Promise<void>` | - | Yes | 异步提交。 |
| `description` | `string` | - | No | 说明。 |
| `submitLabel` | `string` | `"保存"` | No | 提交文案。 |
| `review` | `boolean` | `false` | No | 提交前评审步骤。 |
| `validate` | `(values) => string \| undefined` | - | No | 跨字段校验。 |

#### Anatomy

- 字段描述驱动字段渲染。
- 提交按钮表达唯一主操作。
- 校验失败聚焦第一个无效字段。
- review 模式在提交前展示摘要。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 编辑 | `accent` | 字段可修改，错误按字段就地显示。 |
| 校验失败 | `danger` | 保留输入并聚焦首个错误。 |
| 提交中 | `warning` | 锁定重复提交和关闭。 |
| 成功 | `success` | 由宿主决定关闭并刷新数据。 |

#### Accessibility

- 每个字段有可见标签和描述关系。
- 错误出现后不丢焦点，不重排到页面顶部。
- 弹层关闭后返回触发点。

#### Responsive

- 窄屏字段单列，底部主操作保持可见。
- 长表单在弹层内部滚动，标题和提交路径不消失。

#### Tokens

`--danger`, `--line`, `radius.dialog`, `motion.base`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | FormDialog 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | FormDialog 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | FormDialog 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | FormDialog 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | FormDialog 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 禁用字段提交时仍保留权威值。
- 校验失败自动聚焦第一个无效字段。

#### Related

Dialog (`dialog`), Field (`field`), Select (`select`), Button (`button`)

### SecretDialog (`secret-dialog`)

ID: `secret-dialog` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/secret-dialog

只显示一次敏感值并强制确认已保存。

关闭后值从 DOM 移除；不可通过遮罩、Escape 或关闭按钮忽略保存确认。

#### Import

```tsx
import { SecretDialog } from "@selfui/application";
```

#### Usage

```tsx
<SecretDialog
  title="新访问密钥"
  value={oneTimeSecret}
  onClose={clearSecret}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | - | Yes | 敏感值标题。 |
| `value` | `string` | - | Yes | 一次性值。 |
| `onClose` | `() => void` | - | Yes | 用户确认保存后调用。 |

#### Notes

- 调用方必须在 onClose 后清除敏感状态。
- 不要记录或重放一次性值。

### LoadState (`load-state`)

ID: `load-state` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/load-state

把查询的加载、失败和成功状态收敛成统一视图。

兼容常见 query 形状：isPending、isError、error、refetch。加载显示 LoadingRows，失败显示可重试 ErrorNotice。

#### Import

```tsx
import { LoadState } from "@selfui/application";
```

#### Usage

```tsx
<LoadState query={query}>
  <MemberList members={data} />
</LoadState>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `query` | `{ isPending; isError; error; refetch }` | - | Yes | 查询状态。 |
| `children` | `ReactNode` | - | Yes | 就绪内容。 |

#### Anatomy

- isPending 显示 LoadingRows。
- isError 显示可重试 ErrorNotice。
- 成功时渲染宿主内容。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 加载 | `accent` | 骨架保持布局稳定。 |
| 失败 | `danger` | 错误可读，提供重试。 |
| 成功 | `success` | 渲染真实内容或空状态。 |

#### Accessibility

- 加载状态有可读标签。
- 错误使用 alert 语义，重试按钮可聚焦。
- 重试中锁定重复点击。

#### Responsive

- 加载骨架和错误卡片随容器宽度变化。
- 错误动作在窄屏纵向排列，不隐藏恢复路径。

#### Tokens

`--surface-soft`, `--danger`, `space.lg`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | LoadState 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | LoadState 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | LoadState 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | LoadState 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | LoadState 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 只处理展示状态，不创建查询客户端。
- error 通过 getErrorMessage 转为可读文本。

#### Related

ErrorNotice (`error-notice`), LoadingRows (`loading-rows`), EmptyState (`empty-state`)

### ErrorBoundary (`error-boundary`)

ID: `error-boundary` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/error-boundary

隔离渲染异常并提供重新加载入口。

React class ErrorBoundary；捕获子树渲染错误后显示产品中立错误页。

#### Import

```tsx
import { ErrorBoundary } from "@selfui/application";
```

#### Usage

```tsx
<ErrorBoundary>
  <Application />
</ErrorBoundary>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 需要保护的渲染树。 |

#### Notes

- 不能捕获事件处理器、异步回调或服务端错误。
- 默认恢复按钮重新加载当前页面。

### AppShellAccountPanel (`app-shell-account-panel`)

ID: `app-shell-account-panel` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/app-shell-account-panel

统一账户菜单触发器，收敛身份信息、三态外观切换、账户入口与隔离退出。

统一账户菜单触发器，收敛身份信息、三态外观切换、账户入口与隔离退出。

#### Import

```tsx
import { AppShellAccountPanel } from "@selfui/application";
```

#### Usage

```tsx
<AppShellAccountPanel user="访客" userMeta="@guest" userRole="管理员" theme={{ mode, onModeChange }} accountLink={{ href: "#account" }} busy={false} onLogout={logout} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `user` | `string` | - | No | 统一账户菜单触发器，收敛身份信息、三态外观切换、账户入口与隔离退出。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### DataWorkspace (`data-workspace`)

ID: `data-workspace` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/data-workspace

组合工作区标题、表格和反馈区。

组合工作区标题、表格和反馈区。

#### Import

```tsx
import { DataWorkspace } from "@selfui/application";
```

#### Usage

```tsx
<DataWorkspace>{table}</DataWorkspace>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 组合工作区标题、表格和反馈区。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### FormGrid (`form-grid`)

ID: `form-grid` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/form-grid

以网格排列一组表单字段。

以网格排列一组表单字段。

#### Import

```tsx
import { FormGrid } from "@selfui/application";
```

#### Usage

```tsx
<FormGrid><TextField label="名称" /></FormGrid>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 以网格排列一组表单字段。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### InlineNote (`inline-note`)

ID: `inline-note` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/inline-note

在表单或工作区中显示一段提示。

在表单或工作区中显示一段提示。

#### Import

```tsx
import { InlineNote } from "@selfui/application";
```

#### Usage

```tsx
<InlineNote>保留本地草稿。</InlineNote>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 在表单或工作区中显示一段提示。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### MetadataSummary (`metadata-summary`)

ID: `metadata-summary` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/metadata-summary

集中展示对象的元数据。

集中展示对象的元数据。

#### Import

```tsx
import { MetadataSummary } from "@selfui/application";
```

#### Usage

```tsx
<MetadataSummary>{details}</MetadataSummary>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 集中展示对象的元数据。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### RecordList (`record-list`)

ID: `record-list` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/record-list

组合多条可操作的记录。

组合多条可操作的记录。

#### Import

```tsx
import { RecordList } from "@selfui/application";
```

#### Usage

```tsx
<RecordList>{rows}</RecordList>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 组合多条可操作的记录。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### RecordRow (`record-row`)

ID: `record-row` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/record-row

展示记录标题、描述和打开动作。

展示记录标题、描述和打开动作。

#### Import

```tsx
import { RecordRow } from "@selfui/application";
```

#### Usage

```tsx
<RecordRow title="发布清单" onOpen={open} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onOpen` | `() => void` | - | No | 展示记录标题、描述和打开动作。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ResourceBrowserLayout (`resource-browser-layout`)

ID: `resource-browser-layout` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/resource-browser-layout

并列组织资源导航和详情。

并列组织资源导航和详情。

#### Import

```tsx
import { ResourceBrowserLayout } from "@selfui/application";
```

#### Usage

```tsx
<ResourceBrowserLayout>{list}{detail}</ResourceBrowserLayout>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 并列组织资源导航和详情。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ResourceIcon (`resource-icon`)

ID: `resource-icon` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/resource-icon

用图标和色调区分资源类型。

用图标和色调区分资源类型。

#### Import

```tsx
import { ResourceIcon } from "@selfui/application";
```

#### Usage

```tsx
<ResourceIcon tone="folder"><FileText size={16} /></ResourceIcon>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 用图标和色调区分资源类型。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ResourcePreview (`resource-preview`)

ID: `resource-preview` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/resource-preview

在宿主界面内展示当前资源内容。

在宿主界面内展示当前资源内容。

#### Import

```tsx
import { ResourcePreview } from "@selfui/application";
```

#### Usage

```tsx
<ResourcePreview text>发布清单</ResourcePreview>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 在宿主界面内展示当前资源内容。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ResourceWorkspace (`resource-workspace`)

ID: `resource-workspace` · Kind: `component` · Package: `@selfui/application` · Docs: https://selfui.shenmo.club/#/public/components/resource-workspace

组合资源列表与预览区域。

组合资源列表与预览区域。

#### Import

```tsx
import { ResourceWorkspace } from "@selfui/application";
```

#### Usage

```tsx
<ResourceWorkspace>{list}{preview}</ResourceWorkspace>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 组合资源列表与预览区域。 |

#### Notes

- 示例使用本地数据，不连接业务服务。
