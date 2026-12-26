# SelfUI Design Foundations

> Version: `1.1.46` · Web Foundations: https://selfui.shenmo.club/#/public/foundations

## Design Principles

### 1. 先语义，后外观

组件先回答它是什么、当前能做什么，再决定颜色、阴影和动效。

优先使用原生元素、明确的角色与状态属性。视觉 token 可以换，aria、键盘模型、表单语义和状态文案不能因主题而丢失。

### 2. 组合优先于配置

小组件通过插槽和明确 props 组合，不用一个万能组件塞进所有业务模式。

像 Tailwind 一样把变化拆成可预测的小单位，但 SelfUI 把重复模式固化为公共组件，而不是要求每个宿主复制类名。业务差异留在宿主。

### 3. 同一契约，各自原生

共享语义、token、能力目录和测试夹具；渲染分别使用平台原生工具包。

Web 使用 React DOM；Windows 使用 WinUI 3；Android 使用 Compose；Apple 使用 SwiftUI。原生端不加载 WebView，也不假装平台控件只是 CSS 主题。

### 4. 每个区域只有一个主动作

用 primary、secondary、ghost 和 danger 建立清楚的操作层级。

主操作回答“下一步做什么”，次操作提供替代路径，危险操作说明不可逆影响。不要用一组同权重按钮让用户自己猜。

### 5. 状态必须完整且可解释

加载、空、失败、忙碌、禁用和成功都属于公共契约，而不是事后补丁。

状态变化不能只靠颜色；布局应避免无意义跳动。异步操作锁定重复提交，失败保留上下文，空状态给出下一步。

### 6. 可访问、可响应、可验证

键盘、焦点、触控尺寸、窄屏重排和减少动画都进入实现与验收。

至少检查 320、375、768 和 1440 宽度；验证 Tab 顺序、Escape、焦点返回、长文本、错误提示和真实触控目标。

## Package Layering Decisions

| Layer | Package | Purpose | When to Use | Key Capabilities |
| --- | --- | --- | --- | --- |
| 交互原语 | `@selfui/core` | 按钮、字段、选择、弹层、反馈、数据展示和导航。 | 当界面只需要一个稳定控件或可访问交互模式时，从这里开始。 | `button`, `input`, `field`, `select`, `dialog`, `tabs`, `table` |
| 应用结构 | `@selfui/application` | 应用外壳、结构化表单弹层、一次性敏感值、加载状态与错误边界。 | 当页面需要跨业务复用的结构或状态边界时，用应用层组合，而不是复制页面。 | `app-shell`, `form-dialog`, `secret-dialog`, `load-state`, `error-boundary` |
| 可信身份 | `@selfui/auth · @selfui/account` | 认证展示、OIDC 设置、账户资料与安全操作。 | 只接展示和回调；会话、OAuth 客户端、权限、存储和审计必须留在宿主。 | `auth-layout`, `authentication-settings`, `account-settings`, `account-password-dialog` |
| 对话与过程 | `@selfui/application` | 会话布局、消息、工具活动、批准、语音、附件和输入框。 | 用公共聊天组件表达内容与过程；模型调用、命令执行、上传和持久化仍由宿主负责。 | `chat-page`, `chat-thread`, `chat-composer`, `chat-activity` |

## Component Selection Rules

| Need | Recommended | Avoid | Related IDs |
| --- | --- | --- | --- |
| 提交、保存或进入下一步 | 一个 primary Button；次要路径使用 secondary 或 ghost。 | 同一区域出现多个 primary，或把禁用按钮当作解释。 | `button`, `page-header` |
| 输入短文本、长文本或从有限集合选择 | Input、Textarea、Select 与 Field 组合，标签始终可见。 | 只用 placeholder 代替标签，或让自绘选择框失去原生键盘行为。 | `input`, `textarea`, `select`, `field` |
| 设置开关或收集多项同意 | 立即生效的设置使用 Switch；提交型选择使用 CheckboxField 或 CheckboxGroup。 | 用颜色或图标单独表达选中状态，或把互斥选项做成复选框。 | `switch`, `checkbox-field`, `checkbox-group` |
| 聚焦完成一项任务 | Dialog 或 FormDialog；移动端优先考虑 sheet。 | 在弹层里再开弹层，或用弹层承载长篇页面内容。 | `dialog`, `form-dialog` |
| 不可逆删除、解绑或覆盖 | ConfirmDialog 说明影响，危险操作使用 danger，并保留异步失败。 | 用普通主按钮直接执行不可逆操作，或确认后静默失败。 | `confirm-dialog`, `secret-dialog`, `account-oauth-dialog` |
| 展示查询的加载、失败和成功 | LoadState、LoadingRows、ErrorNotice 与 EmptyState 组成完整状态边界。 | 加载时用空白页，失败时只显示 toast，或空结果与错误共用一套文案。 | `load-state`, `loading-rows`, `error-notice`, `empty-state` |
| 展示多列可比较数据 | Table 配合 caption、表头 scope 与 ScrollArea。 | 在窄屏强行压缩列，或让表头与数据失去语义关联。 | `table`, `pagination`, `resource-list` |

## Semantic Tokens (Web & Lab Reference)

### 语义颜色

颜色表达角色而不是具体产品品牌。宿主可以覆盖值，但不能改变语义：danger 仍表示风险，success 仍表示已完成。

| Token | Value | Kind | Usage |
| --- | --- | --- | --- |
| `--canvas` | `#f7f9fb` | color | 页面底色 |
| `--surface` | `#ffffff` | color | 卡片与弹层 |
| `--surface-soft` | `#f3f5f7` | color | 次级表面与表头 |
| `--ink` | `#202124` | color | 主要文字 |
| `--muted` | `#657080` | color | 说明与元数据 |
| `--line` | `#e3e6e9` | color | 分隔与边界 |
| `--line-strong` | `#cbd1d8` | color | 输入与强调边界 |
| `--accent` | `#20252b` | color | 主操作与焦点 |
| `--accent-soft` | `#eef2f5` | color | 选中与信息背景 |
| `--success` | `#237052` | color | 完成与健康 |
| `--warning` | `#88601b` | color | 需要注意 |
| `--danger` | `#b33542` | color | 错误与破坏性操作 |

### 间距与尺寸

4px 是基本节奏。控件可以紧凑，触控目标不能缩小；桌面密度与移动可达性分别约束。

| Token | Value | Kind | Usage |
| --- | --- | --- | --- |
| `space.xxs` | `2px` | spacing | 图标与文字的内部校准 |
| `space.xs` | `4px` | spacing | 紧凑元素间隔 |
| `space.sm` | `8px` | spacing | 图标、标签与字段内部 |
| `space.md` | `12px` | spacing | 卡片内部与控件组 |
| `space.lg` | `16px` | spacing | 常规区块间距 |
| `space.xl` | `24px` | spacing | 页面分组 |
| `space.xxl` | `32px` | spacing | 大区块分隔 |
| `control.small` | `32px` | spacing | 紧凑桌面控件 |
| `control.default` | `40px` | spacing | 默认控件高度 |
| `control.large` | `46px` | spacing | 高优先级与移动控件 |
| `touch.target` | `44px` | spacing | 移动端最小触点 |

### 圆角与层级

圆角随容器层级增加，但保持克制。层级主要依靠边界、表面色和间距，不依赖大面积阴影。

| Token | Value | Kind | Usage |
| --- | --- | --- | --- |
| `radius.small` | `7px` | radius | 小标签与紧凑块 |
| `radius.control` | `8px` | radius | 输入与按钮 |
| `radius.panel` | `10px` | radius | 卡片与面板 |
| `radius.dialog` | `16px` | radius | 桌面弹层 |
| `focus.width` | `3px` | radius | 键盘焦点外圈 |

### 字体与排版

使用系统字体和随包字体回退，不依赖在线字体 CDN。中文优先，拉丁字符保持清晰的技术可读性。

| Token | Value | Kind | Usage |
| --- | --- | --- | --- |
| `type.small` | `12px` | type | 元数据与辅助信息 |
| `type.ui` | `13px` | type | 控件与导航 |
| `type.body` | `14px` | type | 正文与表单 |
| `type.heading` | `20px` | type | 区块标题 |
| `weight.ui` | `500` | type | 常规界面文字 |
| `weight.heading` | `650` | type | 标题与强调 |

### 动效

动效解释状态变化，不表演。宿主可用 data-motion 切换节奏；系统要求减少动画时必须关闭过渡。

| Token | Value | Kind | Usage |
| --- | --- | --- | --- |
| `motion.fast` | `200ms` | motion | 颜色、边框与悬停反馈 |
| `motion.base` | `340ms` | motion | 面板与内容切换 |
| `motion.slow` | `520ms` | motion | 大型层级变化 |
| `motion.reduced` | `0ms` | motion | prefers-reduced-motion 或 data-motion=off |

## Cross-Platform Token Contract (`native/contracts/tokens.json`)

Contract version: `1.0.0` (source `1.1.46`).

### `colors`

| Key | Value |
| --- | --- |
| `canvas` | `#f7f9fb` |
| `surface` | `#ffffff` |
| `surfaceSoft` | `#f3f5f7` |
| `ink` | `#202124` |
| `muted` | `#657080` |
| `line` | `#e3e6e9` |
| `lineStrong` | `#cbd1d8` |
| `accent` | `#20252b` |
| `accentHover` | `#111418` |
| `accentSoft` | `#eef2f5` |
| `accentInk` | `#303842` |
| `onAccent` | `#ffffff` |
| `success` | `#237052` |
| `successSoft` | `#edf7f1` |
| `danger` | `#b33542` |
| `dangerSoft` | `#fff0f1` |
| `warning` | `#88601b` |
| `warningSoft` | `#fff7e6` |

### `darkColors`

| Key | Value |
| --- | --- |
| `canvas` | `#121212` |
| `surface` | `#1a1a1a` |
| `surfaceSoft` | `#232323` |
| `ink` | `#f0f0f0` |
| `muted` | `#a3a3a3` |
| `line` | `#2e2e2e` |
| `lineStrong` | `#4a4a4a` |
| `accent` | `#f0f0f0` |
| `accentHover` | `#ffffff` |
| `accentSoft` | `#2a2a2a` |
| `accentInk` | `#f0f0f0` |
| `onAccent` | `#141414` |
| `success` | `#79d4ac` |
| `successSoft` | `#193227` |
| `danger` | `#f09b91` |
| `dangerSoft` | `#3b2321` |
| `warning` | `#ddb877` |
| `warningSoft` | `#3a301e` |

### `agentLightColors`

| Key | Value |
| --- | --- |
| `canvas` | `#ffffff` |
| `surface` | `#ffffff` |
| `surfaceSoft` | `#f9f9f9` |
| `bubble` | `#f3f3f3` |
| `subtle` | `#efefef` |
| `composerSurface` | `#ffffff` |
| `sidebarSurface` | `#f6f8fa` |
| `sidebarBorder` | `#dce1e7` |
| `sidebarText` | `#3d4248` |
| `sidebarLabel` | `#626b73` |
| `activityBadge` | `#3566f0` |
| `ink` | `#1a1c1f` |
| `muted` | `#707070` |
| `line` | `#e5e5e5` |
| `lineStrong` | `#bdbdbd` |
| `accent` | `#1a1c1f` |
| `accentHover` | `#333333` |
| `accentSoft` | `#eef2f5` |
| `accentInk` | `#303842` |
| `onAccent` | `#ffffff` |
| `success` | `#23834c` |
| `successSoft` | `#eaf5ed` |
| `danger` | `#b53a33` |
| `dangerSoft` | `#faeeec` |
| `warning` | `#88601b` |
| `warningSoft` | `#fff7e6` |

### `agentDarkColors`

| Key | Value |
| --- | --- |
| `canvas` | `#181818` |
| `surface` | `#181818` |
| `surfaceSoft` | `#202020` |
| `bubble` | `#303030` |
| `subtle` | `#2a2a2a` |
| `composerSurface` | `#282828` |
| `sidebarSurface` | `#202225` |
| `sidebarBorder` | `#36393d` |
| `sidebarText` | `#dfdfdf` |
| `sidebarLabel` | `#a2a2a2` |
| `activityBadge` | `#83a7ff` |
| `ink` | `#dfdfdf` |
| `muted` | `#a2a2a2` |
| `line` | `#373737` |
| `lineStrong` | `#666666` |
| `accent` | `#e8e8e8` |
| `accentHover` | `#d5d5d5` |
| `accentSoft` | `#333333` |
| `accentInk` | `#e8e8e8` |
| `onAccent` | `#181818` |
| `success` | `#8bd6a3` |
| `successSoft` | `#203629` |
| `danger` | `#f09b91` |
| `dangerSoft` | `#3d2624` |
| `warning` | `#ddb877` |
| `warningSoft` | `#42351f` |

### `spacing`

| Key | Value |
| --- | --- |
| `xxs` | `2` |
| `xs` | `4` |
| `sm` | `8` |
| `md` | `12` |
| `lg` | `16` |
| `xl` | `24` |
| `xxl` | `32` |

### `radius`

| Key | Value |
| --- | --- |
| `small` | `7` |
| `control` | `8` |
| `panel` | `10` |
| `card` | `12` |
| `dialog` | `16` |
| `authCard` | `20` |
| `composer` | `22` |
| `composerPanel` | `24` |
| `pill` | `999` |

### `size`

| Key | Value |
| --- | --- |
| `controlSmall` | `32` |
| `controlDefault` | `40` |
| `controlLarge` | `46` |
| `icon` | `16` |
| `touchTarget` | `44` |

### `typography`

| Key | Value |
| --- | --- |
| `small` | `12` |
| `ui` | `13` |
| `large` | `14` |
| `label` | `13` |
| `body` | `14` |
| `h3` | `15` |
| `h2` | `18` |
| `heading` | `20` |
| `h1` | `28` |

### `weight`

| Key | Value |
| --- | --- |
| `regular` | `400` |
| `ui` | `500` |
| `label` | `520` |
| `strong` | `590` |
| `heading` | `650` |

### `motion`

| Key | Value |
| --- | --- |
| `fastMs` | `200` |
| `baseMs` | `340` |
| `slowMs` | `520` |

### `border`

| Key | Value |
| --- | --- |
| `width` | `1` |
| `focusWidth` | `3` |

## Canonical Composition Recipes

### 表单字段：标签、提示和错误共用一条语义链

Field 负责可见标签与提示；Input 负责值和原生表单属性。错误出现时用 aria-invalid 和描述关联。

Related capabilities: `field`, `input`, `use-field-id`

```tsx
const id = useFieldId("email");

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
    aria-describedby={emailError ? `${id}-error` : `${id}-hint`}
    value={email}
    onChange={(event) => setEmail(event.target.value)}
  />
</Field>
```

### 异步主操作：忙碌状态锁定重复提交

busy 不只显示旋转图标，还必须阻止重复触发；错误留在当前上下文，成功后再改变页面。

Related capabilities: `button`, `get-error-message`, `toast`

```tsx
async function save() {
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
</Button>
```

### 危险操作：先说明影响，再确认

不可逆操作需要明确对象、后果和确认文案。确认失败时不要关闭弹层，也不要清空用户上下文。

Related capabilities: `confirm-dialog`, `dialog`

```tsx
<ConfirmDialog
  open={deleting}
  onOpenChange={setDeleting}
  title={`删除“${project.name}”？`}
  description="项目、密钥和运行记录将永久删除，此操作无法撤销。"
  confirmLabel="永久删除"
  onConfirm={async () => {
    await api.deleteProject(project.id);
    onDeleted(project.id);
  }}
/>
```

### 查询边界：加载、失败、空结果各有出口

把查询状态收敛到一个公共边界，避免每个页面重新判断 isPending、isError 和空数组。

Related capabilities: `load-state`, `empty-state`, `error-notice`

```tsx
<LoadState query={membersQuery}>
  {members.length ? (
    <MemberTable members={members} />
  ) : (
    <EmptyState
      title="还没有成员"
      description="邀请第一位成员开始协作。"
      action={<Button onClick={openInvite}>邀请成员</Button>}
    />
  )}
</LoadState>
```

### 对话外壳：布局、记录和输入各自独立

ChatPage 只组合外壳；ChatThread 表达记录；ChatComposer 处理输入。模型、命令、上传与权限不进入公共展示层。

Related capabilities: `chat-page`, `chat-thread`, `chat-composer`, `chat-activity`

```tsx
<ChatPage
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
</ChatPage>
```

## Accessibility Baseline

- **所有操作都能用键盘完成**: Tab 顺序跟随阅读顺序；Enter/Space 执行按钮；Escape 关闭浮层；箭头键只在复合控件内部使用。
- **可见标签优先于 placeholder**: 表单字段始终有 label 或等价的可访问名称；错误和提示通过 aria-describedby 关联。
- **焦点可见且会返回**: 弹层打开后焦点进入内容，关闭后返回触发元素；不要用 outline: none 移除唯一焦点提示。
- **状态不只靠颜色**: Badge、错误和进度同时提供文字、图标或 live region；危险动作使用明确动词。
- **触控目标至少 44px**: 桌面图标视觉可以更小，但实际可点击区域必须达到移动端可达尺寸。
- **尊重减少动画**: prefers-reduced-motion 或 data-motion=off 时关闭位移、缩放和长时间过渡，不隐藏必要状态。
- **允许 200% 缩放与 320px 重排**: 长单词、代码、表格和对话框不能造成整页横向滚动；宽表由 ScrollArea 承担局部滚动。
- **异步结果可被听见**: 成功、失败、加载完成和分页更新通过 status 或 alert 语义提供给辅助技术。

## Responsive Baseline

- **内容决定断点**: 优先使用容器查询和可换行布局；不要把某一个设备宽度当作唯一真相。
- **桌面保留上下文，移动端保留主路径**: 侧栏在宽屏固定，在窄屏变为可关闭的 sheet；主操作不能被埋进二级菜单。
- **表格在窄屏局部滚动**: 宽表用 ScrollArea；如果比较关系不再成立，再切换为 ResourceList 或摘要行。
- **弹层随视口改变形态**: 桌面 Dialog 在窄屏可以使用 sheet；标题、关闭和底部操作始终可达。
- **触控与悬停分开设计**: hover 只作为增强；所有动作在 touch 和 keyboard 下都有等价路径。
- **验收固定宽度组合**: 至少检查 320、375、768、1440；同时检查长中文、长 URL、错误文本和 200% 缩放。

## Multi-Renderer Verification Status

| Platform | Toolkit | Status | Evidence | Boundary |
| --- | --- | --- | --- | --- |
| Web | React DOM · semantic HTML · CSS | `verified` | TypeScript、Vitest、边界检查与生产构建通过。 | Web 包不依赖原生渲染器；样式通过公开语义 token 覆盖。 |
| Windows | WinUI 3 · Windows App SDK | `verified` | Release 构建 0 warnings / 0 errors，NuGet pack 通过。 | 原生 UserControl；不嵌入 WebView，不导入 React DOM。 |
| Android | Jetpack Compose · Material 3 | `verified` | Kotlin 编译、单测、Debug/Release AAR 与 lintDebug 通过。 | Compose 原生控件；设备级手势与无障碍仍需按目标机型验收。 |
| macOS | SwiftUI · AppKit 互操作 | `source-unverified` | 157 项 SwiftUI 源码与 Swift 语法已检查；尚未在 macOS/Xcode 编译。 | 必须运行 swift test 和示例 App 后才能标记 Xcode 已验证。 |
| iOS | SwiftUI · UIKit 互操作 | `source-unverified` | 共享 Swift Package 已登记 157 项能力；尚未在 iOS 模拟器或设备验证构建与交互。 | 签名、模拟器、真机交互与商店打包均未验收。 |
