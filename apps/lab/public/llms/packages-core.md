# 基础组件 (`@selfui/core`)

> Package: `@selfui/core@1.2.2` · Capabilities: 96 (93 components, 3 hooks/utilities) · Exports: `@selfui/core`, `@selfui/core/styles.css`, `@selfui/core/embedded-scroll-area`, `@selfui/core/devtools`, `@selfui/core/devtools.css`

交互原语、表单、反馈与弹层。

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| Button | `button` | `component` | 统一操作层级、尺寸和异步忙碌状态。 | `import { Button } from "@selfui/core";` |
| Input | `input` | `component` | 稳定、可主题化的单行文本输入。 | `import { Input } from "@selfui/core";` |
| Select | `select` | `component` | 支持键盘、分组和原生表单提交的定制选择框。 | `import { Select } from "@selfui/core";` |
| DateField | `date-field` | `component` | 用组件库自己的日历选择日期，而不是浏览器原生日期控件。 | `import { DateField } from "@selfui/core";` |
| Field | `field` | `component` | 为表单控件关联标签、提示和错误。 | `import { Field, Input, useFieldId } from "@selfui/core";` |
| Textarea | `textarea` | `component` | 统一焦点、校验与尺寸的多行文本输入。 | `import { Textarea } from "@selfui/core";` |
| SegmentedControl | `segmented-control` | `component` | 带选中和禁用状态的按钮组筛选器。 | `import { SegmentedControl } from "@selfui/core";` |
| Breadcrumbs | `breadcrumbs` | `component` | 可换行的语义化路径导航。 | `import { Breadcrumbs } from "@selfui/core";` |
| Table | `table` | `component` | 保留原生表格语义的组合式数据表。 | `import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@selfui/core";` |
| Checkbox | `checkbox` | `component` | 带统一触点和可访问标签的复选框。 | `import { Checkbox } from "@selfui/core";` |
| CheckboxField | `checkbox-field` | `component` | 把复选框、可见标题、说明和错误提示封装成可访问字段。 | `import { CheckboxField } from "@selfui/core";` |
| CheckboxGroup | `checkbox-group` | `component` | 用 fieldset 和 legend 封装多选选项、说明与错误。 | `import { CheckboxGroup } from "@selfui/core";` |
| Switch | `switch` | `component` | 用于即时生效设置的二元开关。 | `import { Switch } from "@selfui/core";` |
| Badge | `badge` | `component` | 用语义色和可选圆点表达状态。 | `import { Badge } from "@selfui/core";` |
| Tag | `tag` | `component` | 用于分类、筛选条件和用户自定义元数据的标签。 | `import { Tag } from "@selfui/core";` |
| SearchField | `search-field` | `component` | 带清空操作的受控搜索输入。 | `import { SearchField } from "@selfui/core";` |
| Toolbar | `toolbar` | `component` | 为筛选、搜索和批量操作提供布局容器。 | `import { Toolbar, SearchField, Button } from "@selfui/core";` |
| EmptyState | `empty-state` | `component` | 在无数据、无搜索结果或未初始化时解释下一步。 | `import { EmptyState, Button } from "@selfui/core";` |
| LoadingRows | `loading-rows` | `component` | 保持结构稳定的列表骨架屏。 | `import { LoadingRows } from "@selfui/core";` |
| PageHeader | `page-header` | `component` | 建立页面主标题、说明和唯一主操作。 | `import { PageHeader, Button } from "@selfui/core";` |
| Pagination | `pagination` | `component` | 完整分页、范围摘要和每页条数。 | `import { Pagination } from "@selfui/core";` |
| ErrorNotice | `error-notice` | `component` | 在失败上下文内提供重试和补充操作。 | `import { ErrorNotice } from "@selfui/core";` |
| NavGroup | `nav-group` | `component` | 整行可点击展开收起的折叠导航分组。 | `import { NavGroup } from "@selfui/core";` |
| Carousel | `carousel` | `component` | 带滑动选中指示器、前后切换与可选自动轮播的多页展示容器。 | `import { Carousel } from "@selfui/core";` |
| Dialog | `dialog` | `component` | 带焦点管理、遮罩和回退焦点的通用弹层。 | `import { Dialog, Button } from "@selfui/core";` |
| ConfirmDialog | `confirm-dialog` | `component` | 用于不可逆操作确认，并保留异步错误。 | `import { ConfirmDialog } from "@selfui/core";` |
| ActionMenu | `action-menu` | `component` | 把次要操作收纳进可访问的下拉菜单。 | `import { ActionMenu } from "@selfui/core";` |
| Tabs | `tabs` | `component` | 在同一个上下文内切换相关视图。 | `import { Tabs } from "@selfui/core";` |
| PageTransition | `page-transition` | `component` | 为页面、路由和步骤切换提供一致的进入动画。 | `import { PageTransition } from "@selfui/core";` |
| ScrollArea | `scroll-area` | `component` | 统一的可聚焦滚动容器，使用贴边渐隐、按需显示的滚动条。 | `import { ScrollArea } from "@selfui/core";` |
| KeyValue | `key-value` | `component` | 以定义列表展示只读属性。 | `import { KeyValue, Badge } from "@selfui/core";` |
| CopyValue | `copy-value` | `component` | 展示可复制值并反馈成功或权限失败。 | `import { CopyValue } from "@selfui/core";` |
| Card | `card` | `component` | 承载标题、标签、状态、正文和操作的通用内容卡片。 | `import { Card, Badge, Button, Tag } from "@selfui/core";` |
| ResourceList | `resource-list` | `component` | 用一致卡片结构呈现资源集合，并支持网格、列表和响应式布局。 | `import { ResourceList, Badge, Button } from "@selfui/core";` |
| CapabilityStatusList | `capability-status-list` | `component` | 用紧凑列表展示多项能力的可用状态与探测说明。 | `import { CapabilityStatusList } from "@selfui/core";` |
| Statistic | `statistic` | `component` | 展示概览指标、单位、趋势和补充说明。 | `import { Statistic } from "@selfui/core";` |
| Timeline | `timeline` | `component` | 展示部署步骤、处理进度和历史记录。 | `import { Timeline, Button } from "@selfui/core";` |
| Progress | `progress` | `component` | 展示确定进度的完成百分比。 | `import { Progress } from "@selfui/core";` |
| Meter | `meter` | `component` | 展示 CPU、内存和存储等容量使用量。 | `import { Meter } from "@selfui/core";` |
| CodeBlock | `code-block` | `component` | 带文件名、语言、换行、复制、下载和自定义操作的代码块。 | `import { CodeBlock, Button } from "@selfui/core";` |
| Avatar | `avatar` | `component` | 安全加载头像，并在失败时稳定回退首字符。 | `import { Avatar, avatarSource } from "@selfui/core";` |
| ToastProvider / useToast | `toast` | `hook` | 轻量反馈，不打断当前上下文。 | `import { ToastProvider, useToast } from "@selfui/core";` |
| useFieldId | `use-field-id` | `hook` | 生成稳定、无冒号前缀的表单控件 ID。 | `import { useFieldId } from "@selfui/core";` |
| cn | `cn` | `utility` | 合并条件类名并消除 Tailwind 冲突。 | `import { cn } from "@selfui/core";` |
| LongPressTrigger | `long-press-trigger` | `component` | 统一区分短按与长按手势的交互容器。 | `import { LongPressTrigger } from "@selfui/core";` |
| DropTrashZone | `drop-trash-zone` | `component` | 拖拽期间浮现的底部删除放置区。 | `import { DropTrashZone } from "@selfui/core";` |
| DanmakuStage | `danmaku-stage` | `component` | 支持多轨道、循环与悬停暂停的弹幕舞台。 | `import { DanmakuStage } from "@selfui/core";` |
| ImageCropperDialog | `image-cropper-dialog` | `component` | 支持拖拽、滚轮、双指与滑块缩放的图片裁剪弹框。 | `import { ImageCropperDialog } from "@selfui/core";` |
| ThemeSceneToggle | `theme-scene-toggle` | `component` | 带云朵、星光与日月旋转动画的圆形主题切换开关。 | `import { ThemeSceneToggle } from "@selfui/core";` |
| AccentSwatchPicker | `accent-swatch-picker` | `component` | 紧凑的圆形强调色选择器。 | `import { AccentSwatchPicker } from "@selfui/core";` |
| ImagePreviewProvider | `image-preview-provider` | `component` | 全局图片灯箱预览上下文与命令式桥接。 | `import { ImagePreviewProvider, imagePreview, useImagePreview } from "@selfui/core";` |
| MasonryGrid | `masonry-grid` | `component` | 多列瀑布流布局容器。 | `import { MasonryGrid } from "@selfui/core";` |
| ContentCard | `content-card` | `component` | 支持柔和色板、固定图钉、入场错峰与拖拽态的内容卡片。 | `import { ContentCard } from "@selfui/core";` |
| RichEditorShell | `rich-editor-shell` | `component` | 富文本编辑器工具栏、编辑区与气泡菜单外壳。 | `import { RichEditorShell } from "@selfui/core";` |
| MediaFrame | `media-frame` | `component` | 支持拖拽缩放、上传进度与错误重试的媒体容器。 | `import { MediaFrame } from "@selfui/core";` |
| ColorPalettePopover | `color-palette-popover` | `component` | 带预设色板、HEX 输入与清除操作的取色浮层。 | `import { ColorPalettePopover } from "@selfui/core";` |
| CanvasStage | `canvas-stage` | `component` | 支持缩放、平移、网格、参考线与框选的 2D 自由画布舞台。 | `import { CanvasStage } from "@selfui/core";` |
| CanvasItem | `canvas-item` | `component` | 画布内的绝对定位元素与八方向缩放手柄。 | `import { CanvasItem } from "@selfui/core";` |
| DynamicTags | `dynamic-tags` | `component` | 紧凑动态标签编辑组，按需在 + 触发器原地展开自适应输入框。 | `import { DynamicTags } from "@selfui/core";` |
| SearchSelect | `search-select` | `component` | 单框一体化可搜索下拉选择框，支持单/多选、远程搜索与自定义芯片/选项。 | `import { SearchSelect } from "@selfui/core";` |
| Form | `form` | `component` | 统一向下传递尺寸、排列方式与标签宽度的表单容器。 | `import { Form } from "@selfui/core";` |
| FormRow | `form-row` | `component` | 多列表单等宽网格行容器。 | `import { FormRow } from "@selfui/core";` |
| Stack | `stack` | `component` | 基于设计间距 Token 的纵向节奏容器。 | `import { Stack } from "@selfui/core";` |
| Inline | `inline` | `component` | 保持控件等高对齐的横向排列容器。 | `import { Inline } from "@selfui/core";` |
| Presence | `presence` | `component` | 声明式进退场过渡容器，销毁前等待动画完成。 | `import { Presence } from "@selfui/core";` |
| CollapseTransition | `collapse-transition` | `component` | 平滑展开与收起高度的声明式容器。 | `import { CollapseTransition } from "@selfui/core";` |
| Affix | `affix` | `component` | 让文档标题在滚动时保持可见。 | `import { Affix } from "@selfui/core";` |
| Autocomplete | `autocomplete` | `component` | 根据输入筛选可选团队。 | `import { Autocomplete } from "@selfui/core";` |
| CodeEditor | `code-editor` | `component` | 以等宽字体编辑多行源码。 | `import { CodeEditor } from "@selfui/core";` |
| Collapse | `collapse` | `component` | 展开或折叠多段说明。 | `import { Collapse } from "@selfui/core";` |
| ColorSwatchGroup | `color-swatch-group` | `component` | 用色样选择标记颜色。 | `import { ColorSwatchGroup } from "@selfui/core";` |
| DataTable | `data-table` | `component` | 把行数据按列定义渲染成表格。 | `import { DataTable } from "@selfui/core";` |
| Disclosure | `disclosure` | `component` | 按需展开一段补充说明。 | `import { Disclosure } from "@selfui/core";` |
| FeedbackProvider | `feedback-provider` | `component` | 分别叠加消息和通知，按顺序处理确认。 | `import { FeedbackProvider } from "@selfui/core";` |
| FileDropzone | `file-dropzone` | `component` | 通过拖放或选择接收文件。 | `import { FileDropzone } from "@selfui/core";` |
| FilePicker | `file-picker` | `component` | 打开宿主授权的文档选择器。 | `import { FilePicker } from "@selfui/core";` |
| GradientText | `gradient-text` | `component` | 用主题渐变突出一段文字。 | `import { GradientText } from "@selfui/core";` |
| Icon | `icon` | `component` | 给图形提供统一尺寸和可访问名称。 | `import { Icon } from "@selfui/core";` |
| ImageViewer | `image-viewer` | `component` | 查看大图并返回原来的内容。 | `import { ImageViewer } from "@selfui/core";` |
| InfiniteList | `infinite-list` | `component` | 展示一段可继续加载的列表。 | `import { InfiniteList } from "@selfui/core";` |
| InlineAlert | `inline-alert` | `component` | 在操作附近显示需要关注的信息。 | `import { InlineAlert } from "@selfui/core";` |
| NumberField | `number-field` | `component` | 在可选上下界之间编辑数值。 | `import { NumberField } from "@selfui/core";` |
| PageLoading | `page-loading` | `component` | 用有名称的进度状态替代尚未就绪的页面。 | `import { PageLoading } from "@selfui/core";` |
| Popover | `popover` | `component` | 在触发控件旁显示补充内容。 | `import { Popover } from "@selfui/core";` |
| RadioGroup | `radio-group` | `component` | 从互斥选项中选择一个值。 | `import { RadioGroup } from "@selfui/core";` |
| ResultState | `result-state` | `component` | 展示操作结果和后续动作。 | `import { ResultState } from "@selfui/core";` |
| SelectedFiles | `selected-files` | `component` | 显示已选文件并允许逐项移除。 | `import { SelectedFiles } from "@selfui/core";` |
| Skeleton | `skeleton` | `component` | 在真实内容出现前保留占位尺寸。 | `import { Skeleton } from "@selfui/core";` |
| Slider | `slider` | `component` | 通过滑块调整一个有界数值。 | `import { Slider } from "@selfui/core";` |
| Spinner | `spinner` | `component` | 提示一个仍在进行的操作。 | `import { Spinner } from "@selfui/core";` |
| Surface | `surface` | `component` | 用主题背景与内边距组合内容。 | `import { Surface } from "@selfui/core";` |
| TagInput | `tag-input` | `component` | 添加和移除一组标签。 | `import { TagInput } from "@selfui/core";` |
| TextField | `text-field` | `component` | 把标签、提示和错误与文本输入关联。 | `import { TextField } from "@selfui/core";` |
| ThemeModeButton | `theme-mode-button` | `component` | 切换宿主控制的明暗状态。 | `import { ThemeModeButton } from "@selfui/core";` |
| ToastProvider | `toast-provider` | `component` | 在局部上下文中显示可被替换的短提示。 | `import { ToastProvider } from "@selfui/core";` |
| Tooltip | `tooltip` | `component` | 在悬停、聚焦或长按时提供说明。 | `import { Tooltip } from "@selfui/core";` |

## Capabilities

### Button (`button`)

ID: `button` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/button

统一操作层级、尺寸和异步忙碌状态。

用于主操作、次操作、幽灵操作和危险操作。busy 状态会禁用重复触发，并通过 aria-busy 暴露给辅助技术。

#### Import

```tsx
import { Button } from "@selfui/core";
```

#### Usage

```tsx
<Button variant="primary" onClick={save}>保存</Button>
<Button>取消</Button>
<Button variant="danger">删除</Button>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger"` | `"secondary"` | No | 操作层级。 |
| `size` | `"small" \| "default" \| "large" \| "icon"` | `"default"` | No | 按钮密度；icon 用于纯图标按钮。移动端保留可触控高度。 |
| `busy` | `boolean` | `false` | No | 显示加载图标并禁用重复提交。 |
| `disabled` | `boolean` | `false` | No | 禁用操作。 |
| `asChild` | `boolean` | `false` | No | 把样式合并到唯一子元素，常用于链接。 |

#### Anatomy

- variant 决定操作层级，size 决定密度，不改变动作含义。
- 图标辅助识别，文字或可访问名称承担最终语义。
- busy 同时显示进度并锁定重复触发。
- focus-visible 使用高对比焦点环，不依赖 hover。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 默认 | - | 可执行；secondary 是安全默认层级。 |
| 悬停 | `neutral` | 只增强反馈，不能成为唯一可发现路径。 |
| 焦点 | `accent` | 键盘焦点清晰可见，Enter/Space 原生触发。 |
| 忙碌 | `warning` | 显示旋转图标、设置 aria-busy 并禁用重复提交。 |
| 禁用 | `neutral` | 不响应操作；需要解释时使用周边说明。 |
| 危险 | `danger` | 使用 danger 变体和明确动词，必要时先确认。 |

#### Recipes

**异步保存** — 忙碌状态在按钮内可见，同时阻止重复提交。

```tsx
<Button variant="primary" busy={saving} onClick={save}>
  保存更改
</Button>
```

#### Accessibility

- 使用原生 button 语义；asChild 时确保唯一子元素本身可操作。
- 纯图标按钮必须提供 aria-label，图标标记 aria-hidden。
- busy 使用 aria-busy 且实际 disabled，避免辅助技术重复触发。
- 移动端实际触点至少 44px，视觉尺寸可以更小。

#### Responsive

- 按钮组允许换行；不要把长中文压成不可读的窄列。
- 表单主操作在窄屏可以占满宽度，但同一屏只保留一个主操作。
- 图标与文字间距保持 8px，触控场景不要依赖 hover。

#### Tokens

`--accent`, `--on-accent`, `--radius`, `--motion-fast`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Button 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Button 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Button 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Button 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Button 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 其余原生 button 属性原样透传。
- 图标使用 16px Lucide SVG；不要只靠颜色表达危险状态。

#### Related

Input (`input`), Dialog (`dialog`), ActionMenu (`action-menu`), PageHeader (`page-header`)

### Input (`input`)

ID: `input` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/input

稳定、可主题化的单行文本输入。

保留浏览器原生输入语义和表单能力，只补充统一的尺寸、边框、焦点和禁用样式。

#### Import

```tsx
import { Input } from "@selfui/core";
```

#### Usage

```tsx
<Input
  type="email"
  placeholder="name@example.com"
  autoComplete="email"
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `原生 input 属性` | `InputHTMLAttributes<HTMLInputElement>` | - | No | value、onChange、type、disabled、autoComplete 等全部透传。 |

#### Anatomy

- Field 提供可见标签、提示和错误关联。
- Input 保留 type、autoComplete、inputMode、required 和表单属性。
- 错误状态使用 aria-invalid 与 aria-describedby。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 默认 | `neutral` | 空白或已有值，边界清楚。 |
| 聚焦 | `accent` | 边框与焦点环增强，输入法保持原生。 |
| 错误 | `danger` | 错误文本与 aria-invalid 同时出现。 |
| 禁用 | `neutral` | 不接收输入；原因由宿主解释。 |

#### Accessibility

- 每个输入必须有 label 或等价可访问名称。
- 错误和提示通过 aria-describedby 关联；错误使用 role=alert。
- 移动端输入字号保持 16px，避免 iOS 自动缩放。
- 不要阻止粘贴或输入法组合，除非有明确安全边界。

#### Responsive

- 输入宽度跟随容器；避免固定 300px 导致窄屏溢出。
- 数字、邮箱和搜索字段设置合适的 inputMode 与 autoComplete。
- 长错误文本应换行，不覆盖输入内容。

#### Tokens

`--line-strong`, `--surface`, `--radius`, `40px control`, `16px mobile text`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Input 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Input 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Input 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Input 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Input 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 输入框必须有可访问标签，通常与 Field 组合。
- 移动端字体为 16px，避免 iOS 自动缩放。

#### Related

Field (`field`), Textarea (`textarea`), Select (`select`), SearchField (`search-field`)

### Select (`select`)

ID: `select` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/select

支持键盘、分组和原生表单提交的定制选择框。

由 Radix Select 驱动，接受 option/optgroup children；隐藏输入保留原始值，支持受控、非受控和表单重置。

#### Import

```tsx
import { Select } from "@selfui/core";
```

#### Usage

```tsx
<Select name="region" defaultValue="cn" aria-label="区域">
  <option value="cn">中国</option>
  <option value="us">美国</option>
</Select>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `children` | `ReactNode` | - | Yes | 只接受 option、optgroup 或 Fragment。 |
| `value` | `string \| number` | - | No | 受控值。 |
| `defaultValue` | `string \| number` | - | No | 非受控初始值。 |
| `onValueChange` | `(value: string) => void` | - | No | 值变化回调。 |
| `placeholder` | `string` | `"请选择"` | No | 无选中项时的提示。 |
| `name / form / disabled` | `原生属性` | - | No | 支持原生表单。 |

#### Anatomy

- Field 提供标签、提示与错误。
- Select 渲染可访问触发器，隐藏输入保留表单值。
- 选项支持 optgroup 与禁用项。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 默认 | `neutral` | 显示占位或当前值。 |
| 打开 | `accent` | Escape 只关闭选择框，不提交外层表单。 |
| 已选 | `success` | 触发器持续显示当前值。 |
| 禁用 | `neutral` | 不能打开菜单，值仍可读。 |

#### Accessibility

- 触发器有可访问名称；打开后支持方向键、Enter、Escape。
- 不要用视觉自定义替代原生选择语义。
- 选项文字应可理解，不能只显示图标或缩写。

#### Responsive

- 菜单宽度受视口约束，长选项换行或截断时有完整文本可访问。
- 移动端保持至少 44px 触点。

#### Tokens

`--line-strong`, `--surface`, `--radius`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Select 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Select 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Select 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Select 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Select 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 空字符串也是合法值，内部会编码后再交给 Radix。
- Escape 只关闭选择框，不会误提交 enclosing form。

#### Related

Field (`field`), SegmentedControl (`segmented-control`), Input (`input`)

### DateField (`date-field`)

ID: `date-field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/date-field

用组件库自己的日历选择日期，而不是浏览器原生日期控件。

文本输入与日历弹层组合：可直接键入 YYYY-MM-DD，也可以从日历选择；日历由库渲染，外观与键盘模型在所有平台一致，支持 min/max、周起始日和清除。

#### Import

```tsx
import { DateField } from "@selfui/core";
```

#### Usage

```tsx
<DateField
  aria-label="开始日期"
  value={startDate}
  onValueChange={setStartDate}
  min={new Date(2026, 9, 1)}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value / defaultValue` | `Date \| null` | - | No | 受控或非受控的日历日；比较只取年月日。 |
| `onValueChange` | `(value: Date \| null) => void` | - | No | 选择、键入或清除后的回调。 |
| `min / max` | `Date` | - | No | 可选的日期边界，越界的日子禁用。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 输入框与触发器尺寸。 |
| `weekStartsOn` | `number` | `1` | No | 每周起始日，0 为周日。 |
| `clearable` | `boolean` | `true` | No | 是否在弹层中提供清除操作。 |
| `locale / labels` | `Intl.LocalesArgument / Partial<DateFieldLabels>` | - | No | 月份与星期名语言，以及今天、清除等按钮文案。 |
| `name / id / ref / disabled` | `原生属性` | - | No | 可与 Field 或原生表单组合，隐藏字段同步 YYYY-MM-DD。 |

#### Notes

- 弹层使用 portal 定位，不会被卡片裁切。
- 方向键逐日、PageUp/PageDown 换月、Enter 选择、Escape 关闭并回到输入框。
- 键入的日期在失焦或回车时提交，避免半天半码时被当成合法日期。

### Field (`field`)

ID: `field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/field

为表单控件关联标签、提示和错误。

提供一致的标签排版和错误/提示状态；错误消息使用 role=alert，可以通过 htmlFor 与输入控件关联。

#### Import

```tsx
import { Field, Input, useFieldId } from "@selfui/core";
```

#### Usage

```tsx
const id = useFieldId("email");
<Field label="邮箱" htmlFor={id} hint="用于接收通知">
  <Input id={id} type="email" />
</Field>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 可见标签。 |
| `htmlFor` | `string` | - | Yes | 关联控件 ID。 |
| `children` | `ReactNode` | - | Yes | 表单控件。 |
| `hint` | `string` | - | No | 辅助提示。 |
| `error` | `string` | - | No | 错误；存在时替代 hint 并使用 alert。 |

#### Anatomy

- label 指向具体控件 id。
- hint 与 error 互斥显示并进入 aria-describedby。
- 必填标记有视觉提示，同时保留原生 required 语义。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 提示 | `neutral` | 解释格式、用途或预期。 |
| 错误 | `danger` | role=alert 并提供恢复方向。 |
| 必填 | `warning` | 标签可见星号，控件保留 required。 |

#### Accessibility

- htmlFor 必须指向真实控件。
- 错误优先于提示进入描述关系。
- 不要只依赖星号表达必填；辅助技术读取 required。

#### Responsive

- 标签与控件垂直排列，窄屏不压缩。
- 错误文本可换行，不覆盖后续控件。

#### Tokens

`--danger`, `--muted`, `space.sm`, `space.md`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Field 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Field 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Field 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Field 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Field 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- hint 和 error 不会同时显示，错误优先。
- 不要只依靠 placeholder 作为标签。

#### Related

Input (`input`), Textarea (`textarea`), CheckboxField (`checkbox-field`), FormDialog (`form-dialog`)

### Textarea (`textarea`)

ID: `textarea` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/textarea

统一焦点、校验与尺寸的多行文本输入。

保留原生 textarea 的受控值、表单注册、ref、rows 与可访问属性，适合源码或长文本编辑。

#### Import

```tsx
import { Textarea } from "@selfui/core";
```

#### Usage

```tsx
<Textarea aria-label="内容" value={content} onChange={event => setContent(event.target.value)} rows={8} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 尺寸 token。 |
| `rows` | `number` | `4` | No | 可见行数。 |
| `value / onChange / ref` | `原生属性` | - | No | 由宿主管理输入值和表单生命周期。 |

#### Anatomy

- Field 提供标签与提示。
- Textarea 保留 rows 和原生输入行为。
- 错误提示与字段边界保持稳定，不覆盖内容。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 默认 | `neutral` | 显示可调整的多行区域。 |
| 聚焦 | `accent` | 焦点环与输入光标清楚可见。 |
| 错误 | `danger` | 错误信息通过描述关系暴露。 |
| 禁用 | `neutral` | 保留内容但不接收编辑。 |

#### Accessibility

- 提供可见 label；不要把 placeholder 当作唯一说明。
- 说明最大长度、格式或错误时，使用持久文本而不是短暂 toast。
- 支持原生键盘换行和输入法组合。

#### Responsive

- 窄屏保持可用行高和触控尺寸。
- 长内容在字段内部滚动，不把整页撑出横向滚动。

#### Tokens

`--line-strong`, `--radius`, `16px mobile text`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Textarea 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Textarea 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Textarea 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Textarea 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Textarea 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 不解析、转换或提交输入内容。
- label 或 aria-label 由宿主提供。

#### Related

Input (`input`), Field (`field`), CodeBlock (`code-block`)

### SegmentedControl (`segmented-control`)

ID: `segmented-control` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/segmented-control

带选中和禁用状态的按钮组筛选器。

通过 aria-pressed 表达互斥筛选值，不将筛选按钮误标记为没有对应 panel 的标签页。

#### Import

```tsx
import { SegmentedControl } from "@selfui/core";
```

#### Usage

```tsx
<SegmentedControl label="状态" value={status} onValueChange={setStatus} options={[{value:"all",label:"全部"},{value:"active",label:"有效"}]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 按钮组的可访问名称。 |
| `value / onValueChange` | `string / (value: string) => void` | - | Yes | 受控筛选值。 |
| `options` | `SegmentedOption[]` | - | Yes | 候选项，可单项禁用。 |
| `disabled` | `boolean` | - | No | 禁用整个按钮组。 |
| `size` | `"small" \| "default" \| "large"` | - | No | 按钮尺寸。 |

#### Notes

- 按钮默认 type=button，不提交外层表单。
- 数据筛选仍由宿主完成。

### Breadcrumbs (`breadcrumbs`)

ID: `breadcrumbs` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/breadcrumbs

可换行的语义化路径导航。

提供 nav、ol、分隔符和当前项语义，由宿主回调决定路由或目录切换。

#### Import

```tsx
import { Breadcrumbs } from "@selfui/core";
```

#### Usage

```tsx
<Breadcrumbs items={[{id:"root",label:"资源",onSelect:openRoot},{id:"current",label:"当前目录"}]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` | - | Yes | 稳定 id、label、可选 icon 和 onSelect。 |
| `label` | `string` | `"当前位置"` | No | 导航的可访问名称。 |

#### Notes

- 最后一项设置 aria-current=page。
- 不读取 location，也不依赖业务路由。

### Table (`table`)

ID: `table` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/table

保留原生表格语义的组合式数据表。

组合 TableHeader、TableBody、TableRow、TableHead、TableCell 和 TableCaption，统一表头、行间距、边框和悬停样式。

#### Import

```tsx
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption } from "@selfui/core";
```

#### Usage

```tsx
<Table aria-label="资源"><TableHeader><TableRow><TableHead>名称</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>示例</TableCell></TableRow></TableBody></Table>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `原生属性` | `ComponentProps<对应 HTML 标签>` | - | No | 保留 ref、aria、colSpan、rowSpan 等属性。 |
| `TableHead.scope` | `"col" \| "row" \| "colgroup" \| "rowgroup"` | `"col"` | No | 表头关联方向。 |

#### Anatomy

- caption 描述表格目的。
- TableHead 通过 scope 关联列或行。
- TableCell 保留 colSpan、rowSpan 和 aria 属性。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 有数据 | `neutral` | 表头稳定，行悬停只作为增强。 |
| 空 | `warning` | 由 EmptyState 说明结果为空和下一步。 |
| 加载 | `accent` | 使用 LoadingRows，避免整页跳动。 |
| 错误 | `danger` | 使用 ErrorNotice 提供重试。 |

#### Accessibility

- 提供 caption 或可访问名称。
- 表头使用正确的 scope，避免只有视觉加粗。
- 排序和筛选状态要同时可读，不只显示箭头颜色。

#### Responsive

- 宽表放入 ScrollArea，保留局部横向滚动。
- 如果比较关系在窄屏失效，改用 ResourceList 或摘要行。

#### Tokens

`--surface-soft`, `--line`, `--muted`, `space.sm`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Table 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Table 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Table 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Table 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Table 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 宽表使用 ScrollArea 包裹，水平滚动仍由公共组件负责。
- 排序、分页、鉴权和行数据由宿主管理。

#### Related

ResourceList (`resource-list`), Pagination (`pagination`), EmptyState (`empty-state`), ScrollArea (`scroll-area`)

### Checkbox (`checkbox`)

ID: `checkbox` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/checkbox

带统一触点和可访问标签的复选框。

支持 checked、defaultChecked、onChange、disabled 和 indeterminate 状态。

#### Import

```tsx
import { Checkbox } from "@selfui/core";
```

#### Usage

```tsx
<label className="setting-row">
  <Checkbox label="启用通知" defaultChecked />
  <span>启用通知</span>
</label>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `label` | `string` | - | Yes | 复选框的可访问名称。 |
| `indeterminate` | `boolean` | `false` | No | 批量选择中的半选状态。 |
| `checked / defaultChecked / onChange` | `原生属性` | - | No | 受控或非受控选择。 |

#### Notes

- 桌面视觉控件较小，实际 label 触点保持至少 44px。
- indeterminate 只影响 DOM 属性，不改变 checked 值。

### CheckboxField (`checkbox-field`)

ID: `checkbox-field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/checkbox-field

把复选框、可见标题、说明和错误提示封装成可访问字段。

可见 label 与原生 checkbox 保持关联，description 和 error 自动进入 aria-describedby；错误状态同时设置 aria-invalid。

#### Import

```tsx
import { CheckboxField } from "@selfui/core";
```

#### Usage

```tsx
<CheckboxField
  label="启用通知"
  description="只在安全事件发生时发送邮件。"
  error={error}
  checked={enabled}
  onChange={(event) => setEnabled(event.target.checked)}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 可见标题和可访问名称。 |
| `description` | `ReactNode` | - | No | 字段说明，自动关联到复选框。 |
| `error` | `ReactNode` | - | No | 错误提示，自动关联并设置 aria-invalid。 |
| `indeterminate` | `boolean` | `false` | No | 批量选择中的半选状态。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 复选框触点和文字尺寸。 |
| `checked / defaultChecked / onChange` | `原生属性` | - | No | 受控或非受控选择。 |

#### Anatomy

- 可见标题与原生 checkbox 关联。
- 说明和错误进入字段描述链。
- 半选状态用于批量选择的父项。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 未选 | `neutral` | 空框，标签可点击。 |
| 已选 | `success` | 勾选并保持原生输入语义。 |
| 半选 | `warning` | indeterminate 表示部分子项选中。 |
| 错误 | `danger` | aria-invalid 与错误描述同时存在。 |

#### Accessibility

- 点击标签可以切换复选框。
- 不要把 indeterminate 当作第三种 checked 值。
- 移动端触点至少 44px。

#### Responsive

- 说明文字与控件保持同一列，长文本换行。
- 批量操作列表在窄屏不要缩小触点。

#### Tokens

`44px touch target`, `space.sm`, `--danger`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | CheckboxField 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | CheckboxField 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | CheckboxField 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | CheckboxField 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | CheckboxField 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 不要再用外层 label 包住 CheckboxField，组件内部已经包含点击标签。
- description 和 error 同时存在时都会提供给辅助技术。

#### Related

Checkbox (`checkbox`), Switch (`switch`), CheckboxGroup (`checkbox-group`), Field (`field`)

### CheckboxGroup (`checkbox-group`)

ID: `checkbox-group` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/checkbox-group

用 fieldset 和 legend 封装多选选项、说明与错误。

支持受控和非受控值、横向或纵向布局、统一禁用、必填标记以及每项独立说明和禁用状态。

#### Import

```tsx
import { CheckboxGroup } from "@selfui/core";
```

#### Usage

```tsx
<CheckboxGroup
  label="通知方式"
  description="可以选择多种渠道。"
  value={channels}
  onChange={setChannels}
  options={[
    { value: "email", label: "邮件" },
    { value: "webhook", label: "Webhook", description: "推送到自定义地址" },
  ]}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | fieldset 的 legend 内容。 |
| `options` | `CheckboxGroupOption[]` | - | Yes | value、label、description 和 disabled。 |
| `description` | `ReactNode` | - | No | 组的补充说明。 |
| `error` | `ReactNode` | - | No | 组级错误提示，并设置 aria-invalid。 |
| `value` | `string[]` | - | No | 受控选中值。 |
| `defaultValue` | `string[]` | `[]` | No | 非受控初始值。 |
| `onChange` | `(value: string[]) => void` | - | No | 选中值变化回调。 |
| `name` | `string` | - | No | 原生表单字段名称；缺省时使用组 ID。 |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | No | 选项排列方向。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 全部选项的尺寸。 |
| `disabled / required` | `boolean` | `false` | No | 统一禁用或标记必填。 |

#### Notes

- 组名使用 fieldset/legend，不把一组复选框伪装成单个 label。
- 选项的 checked 由组值派生，调用方不要另外维护不一致的每项状态。

### Switch (`switch`)

ID: `switch` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/switch

用于即时生效设置的二元开关。

基于原生 checkbox 语义，提供 role=switch、可见标签、键盘焦点和禁用状态。

#### Import

```tsx
import { Switch } from "@selfui/core";
```

#### Usage

```tsx
<Switch
  label="自动保存"
  defaultChecked
  onChange={(event) => setAutoSave(event.target.checked)}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `label` | `string` | - | Yes | 开关的可见文本和可访问名称。 |
| `checked / defaultChecked / onChange` | `原生属性` | - | No | 受控或非受控开关状态。 |
| `disabled` | `boolean` | `false` | No | 禁用切换，同时保留可读标签。 |

#### Anatomy

- 标签说明状态对象。
- 开关轨道表达当前布尔值。
- 禁用与忙碌状态保持可见但不误导。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 关闭 | `neutral` | 当前值为 false。 |
| 开启 | `success` | 当前值为 true，并同步给辅助技术。 |
| 禁用 | `neutral` | 不能更改，仍显示当前值。 |

#### Accessibility

- 使用原生 switch 语义或正确的 role=switch。
- 标签与开关关联，不能只显示轨道。
- 切换后通过周边文案或 live region 说明结果。

#### Responsive

- 触控目标至少 44px。
- 开关与标签在窄屏可以换行，但顺序保持一致。

#### Tokens

`--accent`, `--line`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Switch 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Switch 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Switch 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Switch 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Switch 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 设置保存后立即生效时使用 Switch；需要提交表单的独立选择使用 Checkbox。
- 开关文案说明当前控制的对象，避免只写“开启”或“关闭”。

#### Related

CheckboxField (`checkbox-field`), Field (`field`), CheckboxGroup (`checkbox-group`)

### Badge (`badge`)

ID: `badge` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/badge

用语义色和可选圆点表达状态。

适合状态、分类和轻量计数。状态文本仍然保留，颜色不是唯一信息来源。

#### Import

```tsx
import { Badge } from "@selfui/core";
```

#### Usage

```tsx
<Badge tone="success" dot>在线</Badge>
<Badge tone="warning">待确认</Badge>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | No | 语义色。 |
| `dot` | `boolean` | `false` | No | 显示状态圆点。 |

#### Notes

- 同时提供可读文本，避免把颜色作为唯一状态提示。

### Tag (`tag`)

ID: `tag` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/tag

用于分类、筛选条件和用户自定义元数据的标签。

支持语义色、柔和或描边样式、可选图标和可访问的移除操作。只读状态使用 Badge，需要增删或表达分类时使用 Tag。

#### Import

```tsx
import { Tag } from "@selfui/core";
```

#### Usage

```tsx
<Tag tone="info" onRemove={() => removeTag("typescript")} removeLabel="移除 TypeScript">
  TypeScript
</Tag>
<Tag variant="outline">设计系统</Tag>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | No | 标签的语义色。 |
| `variant` | `"soft" \| "outline"` | `"soft"` | No | 柔和底色或透明描边样式。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `icon` | `ReactNode` | - | No | 标签前置的装饰图标，自动从可访问树隐藏。 |
| `onRemove` | `() => void` | - | No | 提供后显示移除按钮。 |
| `removeLabel` | `string` | `"移除标签"` | No | 移除按钮的可访问名称，应包含标签内容。 |
| `disabled` | `boolean` | `false` | No | 降低视觉强调并禁用移除操作。 |

#### Notes

- Badge 用于只读状态；Tag 用于分类、筛选条件和用户维护的标签。
- 可移除标签应传入具体 removeLabel，避免多个“移除”按钮难以区分。
- 不要仅依赖颜色表达含义，标签文字本身应保持可读。

### SearchField (`search-field`)

ID: `search-field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/search-field

带清空操作的受控搜索输入。

封装搜索图标、Input 和清空按钮；输入值完全由宿主控制。

#### Import

```tsx
import { SearchField } from "@selfui/core";
```

#### Usage

```tsx
const [query, setQuery] = useState("");
<SearchField label="搜索成员" value={query} onChange={setQuery} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `value` | `string` | - | Yes | 当前搜索值。 |
| `onChange` | `(value: string) => void` | - | Yes | 值变化回调。 |
| `label` | `string` | `"搜索"` | No | 搜索框可访问名称。 |
| `placeholder` | `string` | `"搜索"` | No | 占位符。 |

#### Anatomy

- Field 提供搜索标签。
- 输入与清除动作组成完整控件。
- 结果计数和空状态由宿主提供。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 空 | `neutral` | 显示搜索提示，不假装有结果。 |
| 有值 | `accent` | 提供清除按钮和明确的提交时机。 |
| 无结果 | `warning` | 说明查询词并提供清除或建议。 |

#### Accessibility

- 提供 label，而不是只依赖搜索图标。
- 清除按钮有可访问名称。
- 结果数量变化通过可见文本或 live region 更新。

#### Responsive

- 窄屏搜索框占满可用宽度。
- 结果计数放在搜索框下方或旁边，不遮挡输入。

#### Tokens

`--surface`, `--line-strong`, `44px touch target`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | SearchField 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | SearchField 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | SearchField 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | SearchField 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | SearchField 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 清空按钮使用 SelfUI Button 并带有明确 aria-label。
- 搜索过滤逻辑留在宿主，不内置数据请求。

#### Related

Input (`input`), Toolbar (`toolbar`), EmptyState (`empty-state`)

### Toolbar (`toolbar`)

ID: `toolbar` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/toolbar

为筛选、搜索和批量操作提供布局容器。

只负责一致的内边距、边框和横向布局；具体控件与行为由宿主提供。

#### Import

```tsx
import { Toolbar, SearchField, Button } from "@selfui/core";
```

#### Usage

```tsx
<Toolbar>
  <SearchField label="搜索" value={query} onChange={setQuery} />
  <Button>筛选</Button>
</Toolbar>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `children` | `ReactNode` | - | Yes | 工具栏内容。 |
| `className` | `string` | - | No | 附加布局类名。 |

#### Notes

- 移动端允许换行，避免横向溢出。
- 不包含筛选状态或数据逻辑。

### EmptyState (`empty-state`)

ID: `empty-state` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/empty-state

在无数据、无搜索结果或未初始化时解释下一步。

提供图标、标题、说明和可选操作，避免只显示空白列表。

#### Import

```tsx
import { EmptyState, Button } from "@selfui/core";
```

#### Usage

```tsx
<EmptyState
  title="还没有成员"
  description="邀请成员后，他们会出现在这里。"
  action={<Button variant="primary">邀请成员</Button>}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `title` | `string` | - | Yes | 空状态标题。 |
| `description` | `string` | - | No | 解释原因和下一步。 |
| `action` | `ReactNode` | - | No | 可选恢复操作。 |
| `icon` | `ReactNode` | - | No | 自定义图标；默认 Inbox。 |

#### Anatomy

- 图标或视觉锚点。
- 标题说明当前没有内容。
- 说明文字解释原因。
- 一个明确动作。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 首次为空 | `accent` | 引导创建第一条内容。 |
| 筛选为空 | `warning` | 提供清除筛选或调整条件。 |
| 无权限 | `danger` | 说明权限边界和请求访问路径。 |

#### Accessibility

- 标题使用可读的层级结构。
- 动作是真实按钮或链接，不使用装饰性图标代替。
- 说明文字不要只依赖颜色。

#### Responsive

- 窄屏保持内容居中但允许文字换行。
- 动作在触控场景下使用足够高度。

#### Tokens

`--muted`, `--surface-soft`, `space.lg`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | EmptyState 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | EmptyState 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | EmptyState 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | EmptyState 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | EmptyState 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 空状态应说明为什么为空，以及用户能做什么。

#### Related

LoadState (`load-state`), ErrorNotice (`error-notice`), SearchField (`search-field`)

### LoadingRows (`loading-rows`)

ID: `loading-rows` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/loading-rows

保持结构稳定的列表骨架屏。

使用四行骨架占位并提供 aria-label 状态，减少加载后的布局跳动。

#### Import

```tsx
import { LoadingRows } from "@selfui/core";
```

#### Usage

```tsx
<LoadingRows label="正在加载成员" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `label` | `string` | `"正在加载"` | No | 屏幕阅读器可读的加载状态。 |

#### Notes

- 使用 role=status，并向辅助技术隐藏纯视觉骨架。

### PageHeader (`page-header`)

ID: `page-header` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/page-header

建立页面主标题、说明和唯一主操作。

统一的页面标题区域；标题可程序化聚焦，适合路由切换后的焦点恢复。

#### Import

```tsx
import { PageHeader, Button } from "@selfui/core";
```

#### Usage

```tsx
<PageHeader
  eyebrow="WORKSPACE"
  title="成员"
  description="管理团队访问权限。"
  actions={<Button variant="primary">邀请成员</Button>}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `title` | `string` | - | Yes | 页面 h1。 |
| `eyebrow` | `string` | - | No | 标题上方的小型分类文本。 |
| `description` | `string` | - | No | 页面说明。 |
| `actions` | `ReactNode` | - | No | 页面级操作。 |

#### Notes

- 每页只保留一个明确的 h1。
- 标题带有 tabIndex=-1，路由切换后可聚焦。

### Pagination (`pagination`)

ID: `pagination` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/pagination

完整分页、范围摘要和每页条数。

支持页码省略、上一页/下一页、每页项数、范围摘要、禁用和移动端压缩布局。

#### Import

```tsx
import { Pagination } from "@selfui/core";
```

#### Usage

```tsx
<Pagination
  page={page}
  pageCount={12}
  totalItems={118}
  pageSize={10}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `page` | `number` | - | Yes | 当前页。 |
| `pageCount` | `number` | - | Yes | 总页数。 |
| `onPageChange` | `(page: number) => void` | - | Yes | 页码变化。 |
| `totalItems` | `number` | - | No | 总项数；用于范围摘要。 |
| `pageSize` | `number` | - | No | 每页项数。 |
| `pageSizeOptions` | `number[]` | `[10, 25, 50]` | No | 每页项数选项。 |
| `onPageSizeChange` | `(size: number) => void` | - | No | 每页项数变化。 |
| `siblingCount` | `number` | `1` | No | 当前页两侧保留的页码数。 |
| `disabled` | `boolean` | `false` | No | 禁用所有操作。 |
| `label` | `string` | `"分页"` | No | 导航区域可访问名称。 |

#### Notes

- 分页摘要通过 aria-live 更新。
- 当前页是深色按钮，固定在数字行中间；换页时只有两个省略号之间的相邻数字滚动，首尾页和省略号保持不动。
- 只有出现两个省略号（中间区间）时才滚动；在首尾页附近数字固定、选中块直接落到目标页码。
- 省略号本身是按钮：点一次向前/向后跳 5 页，可以直接跨过被省略的区间。
- 每页项数的下拉比页码小一档，避免页脚里出现两个同样重的控件。
- 小屏隐藏中间页码，但保留上一页、下一页和当前页信息。

### ErrorNotice (`error-notice`)

ID: `error-notice` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/error-notice

在失败上下文内提供重试和补充操作。

保留错误消息，并提供可选的 busy 重试和额外 action。

#### Import

```tsx
import { ErrorNotice } from "@selfui/core";
```

#### Usage

```tsx
<ErrorNotice
  message="请求失败，请重试。"
  onRetry={refetch}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `message` | `string` | - | Yes | 可读错误信息。 |
| `onRetry` | `() => void` | - | No | 显示重试按钮。 |
| `busy` | `boolean` | - | No | 锁定重复重试。 |
| `action` | `ReactNode` | - | No | 重试之外的恢复动作。 |

#### Notes

- 容器使用 role=alert。
- 不要把内部堆栈或敏感信息直接展示给用户。

### NavGroup (`nav-group`)

ID: `nav-group` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/nav-group

整行可点击展开收起的折叠导航分组。

把一组导航链接收进可折叠的分组，标题整行就是开关：点哪里都能打开、再点收起。分组自身对应的页面（href）渲染成面板第一行，所以「展开菜单」和「进入这一层」仍是两个动作，但不需要在标题里再找一个小箭头。面板保持挂载并用 grid-template-rows 过渡高度，不需要测量内容。

#### Import

```tsx
import { NavGroup } from "@selfui/core";
```

#### Usage

```tsx
<NavGroup
  label="基础组件"
  meta="@selfui/core"
  count={41}
  href="#/components/core"
  overviewLabel="查看全部 41 项"
  expanded={open}
  onExpandedChange={setOpen}
>
  <a href="#/docs/button" aria-current="page">Button</a>
  <a href="#/docs/input">Input</a>
</NavGroup>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 分组名称，也是开关的可访问名称。 |
| `children` | `ReactNode` | - | Yes | 折叠面板中的链接。 |
| `href / onNavigate` | `string / MouseEventHandler` | - | No | 分组自身的页面，渲染为面板第一行。 |
| `overviewLabel` | `ReactNode` | `"查看全部"` | No | 面板第一行的文案。 |
| `current` | `boolean` | - | No | 当前页面在该分组，设置 aria-current=page。 |
| `expanded / defaultExpanded / onExpandedChange` | `boolean / boolean / (expanded: boolean) => void` | - | No | 受控或非受控的展开状态。 |
| `meta / count` | `ReactNode` | - | No | 标题下的次要说明与右侧计数。 |

#### Notes

- 整个标题是 <button aria-expanded>：点标题、计数或箭头都展开收起。
- 面板收起时设置 aria-hidden 和 inert，链接不会留在 Tab 顺序里。
- 高度用 grid-template-rows 从 0fr 过渡到 1fr，不测量 scrollHeight。
- prefers-reduced-motion 下关闭过渡。

### Carousel (`carousel`)

ID: `carousel` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/carousel

带滑动选中指示器、前后切换与可选自动轮播的多页展示容器。

用于在同一舞台区域内平滑切换多个视图，提供选项卡、前后步进按钮、键盘方向键、交互暂停及按需懒加载保持挂载（keepMounted）能力。

#### Import

```tsx
import { Carousel } from "@selfui/core";
```

#### Usage

```tsx
<Carousel
  items={[
    { id: "chat", label: "AI 对话", content: <ChatShowcase /> },
    { id: "auth", label: "登录认证", content: <AuthShowcase /> },
    { id: "account", label: "账户中心", content: <AccountShowcase /> },
  ]}
  autoPlayMs={4500}
  keepMounted
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly CarouselItem[]` | - | Yes | 每页包含 id、label、content 与可选 disabled。 |
| `activeId / defaultActiveId / onActiveIdChange` | `string / string / (id: string) => void` | - | No | 受控或非受控当前页标识。 |
| `autoPlayMs` | `number` | `0` | No | 自动轮播间隔毫秒数；为 0 时关闭自动切换。 |
| `pauseOnInteraction` | `boolean` | `true` | No | 鼠标悬停或焦点位于内部（含嵌套 iframe）时暂停自动轮播。 |
| `keepMounted` | `boolean` | `false` | No | 仅首次访问后保留挂载已浏览页面并设置 inert。 |
| `showControls / showArrows` | `boolean / boolean` | `true / true` | No | 控制顶部切换栏与左右步进按钮的显示。 |
| `header / footer` | `ReactNode / ReactNode` | - | No | 可选窗口头部与底部插槽。 |

#### Notes

- 当前选项卡高亮使用 useSlidingHighlight 平滑滑动定位。
- 切换动画仅作用于透明度，不平移文字以避免 DPI 缩放下文字抖动。
- 非激活页设置 aria-hidden 与 inert，避免焦点误入隐藏区域。
- 系统开启 prefers-reduced-motion 时自动停用轮播计时和过渡。

### Dialog (`dialog`)

ID: `dialog` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/dialog

带焦点管理、遮罩和回退焦点的通用弹层。

支持普通对话框和 sheet，支持忙碌时锁定关闭、不可关闭模式以及返回触发按钮。

#### Import

```tsx
import { Dialog, Button } from "@selfui/core";
```

#### Usage

```tsx
<Dialog
  open={open}
  onOpenChange={setOpen}
  title="编辑资料"
  footer={<Button variant="primary">保存</Button>}
>
  表单内容
</Dialog>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | Yes | 是否打开。 |
| `onOpenChange` | `(open: boolean) => void` | - | Yes | 打开状态变化。 |
| `title` | `string` | - | Yes | 可访问标题。 |
| `description` | `string` | - | No | 可访问说明。 |
| `children` | `ReactNode` | - | Yes | 正文。 |
| `footer` | `ReactNode` | - | No | 底部操作。 |
| `size` | `"dialog" \| "sheet"` | `"dialog"` | No | 桌面弹窗或侧滑面板。 |
| `placement` | `"center" \| "top"` | `"center"` | No | 视口居中，或从上方安全间距开始并保留稳定入场动画。 |
| `busy` | `boolean` | `false` | No | 锁定关闭和重复操作。 |
| `dismissible` | `boolean` | `true` | No | 是否允许关闭按钮和交互关闭。 |
| `className` | `string` | - | No | 宿主尺寸或业务样式。 |
| `initialFocus` | `RefObject<HTMLElement \| null>` | - | No | 打开时优先聚焦的可用控件；未提供或不可用时聚焦弹层容器本身，避免误聚焦关闭按钮。 |

#### Anatomy

- 标题与说明提供上下文。
- 正文承载表单或决策内容。
- footer 提供唯一主操作和退出路径。
- 关闭按钮、遮罩与 Escape 共享 dismissible 约束。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 打开 | `accent` | 焦点进入弹层，背景不可操作。 |
| 忙碌 | `warning` | 锁定关闭与重复提交，保留当前内容。 |
| 错误 | `danger` | 错误留在弹层内，并提供重试或修正。 |
| 关闭 | `neutral` | 焦点返回触发元素，临时状态按宿主策略清理。 |

#### Recipes

**聚焦任务** — 把主操作放在 footer，并让忙碌状态锁定关闭。

```tsx
<Dialog
  open={open}
  onOpenChange={setOpen}
  title="编辑资料"
  busy={saving}
  footer={<Button variant="primary" busy={saving}>保存</Button>}
>
  <ProfileFields value={draft} onChange={setDraft} />
</Dialog>
```

#### Accessibility

- 使用 dialog/alertdialog 语义并关联标题说明。
- 打开后焦点进入，Tab 不逃逸到背景。
- Escape 和关闭按钮受 dismissible 控制。
- 关闭后返回原触发元素。

#### Responsive

- 窄屏使用 sheet 或接近全宽布局，底部操作保持可达。
- 正文在视口内滚动，避免弹层高度超出屏幕。

#### Tokens

`--shadow`, `radius.dialog`, `motion.base`, `focus.width`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Dialog 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Dialog 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Dialog 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Dialog 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Dialog 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 未指定 initialFocus 时默认聚焦弹层容器本身，而不是关闭按钮。
- Escape 关闭并返回原触发元素。
- 忙碌状态不能关闭，避免提交中丢失上下文。

#### Related

ConfirmDialog (`confirm-dialog`), FormDialog (`form-dialog`), SecretDialog (`secret-dialog`), ActionMenu (`action-menu`)

### ConfirmDialog (`confirm-dialog`)

ID: `confirm-dialog` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/confirm-dialog

用于不可逆操作确认，并保留异步错误。

基于 AlertDialog，强制二选一确认；危险操作用 danger 样式，异步失败留在弹层内。

#### Import

```tsx
import { ConfirmDialog } from "@selfui/core";
```

#### Usage

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="删除项目？"
  description="此操作无法撤销。"
  confirmLabel="删除"
  onConfirm={remove}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | Yes | 是否打开。 |
| `onOpenChange` | `(open: boolean) => void` | - | Yes | 状态变化。 |
| `title` | `string` | - | Yes | 确认标题。 |
| `description` | `string` | - | Yes | 影响说明。 |
| `onConfirm` | `() => Promise<void>` | - | Yes | 异步确认。 |
| `confirmLabel` | `string` | `"确认"` | No | 确认按钮文案。 |
| `danger` | `boolean` | `true` | No | 使用危险操作样式。 |

#### Anatomy

- 标题指出对象和动作。
- 说明文字描述不可逆影响。
- 确认按钮使用危险文案，取消是安全出口。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 等待确认 | `warning` | 焦点和阅读顺序从影响说明到操作。 |
| 提交中 | `warning` | 锁定重复提交和关闭。 |
| 失败 | `danger` | 保留弹层、错误和重试入口。 |

#### Accessibility

- 使用 alertdialog 语义。
- 默认焦点不落在危险确认按钮上。
- 确认与取消都有清晰可读名称。

#### Responsive

- 窄屏保留完整影响说明和两个动作。
- 动作可以纵向排列，但不能隐藏取消路径。

#### Tokens

`--danger`, `--danger-soft`, `focus.width`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ConfirmDialog 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ConfirmDialog 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ConfirmDialog 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ConfirmDialog 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ConfirmDialog 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 确认中锁定重复提交和关闭。
- 只有成功后才自动关闭。

#### Related

Dialog (`dialog`), AccountOAuthDialog (`account-oauth-dialog`), SecretDialog (`secret-dialog`)

### ActionMenu (`action-menu`)

ID: `action-menu` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/action-menu

把次要操作收纳进可访问的下拉菜单。

使用 Radix Dropdown Menu，支持普通项、复选项、单选组、分组标签、分隔线、说明文字和右侧辅助信息，并在打开弹层前恢复合理焦点。

#### Import

```tsx
import { ActionMenu } from "@selfui/core";
```

#### Usage

```tsx
const [showDone, setShowDone] = useState(false);

<ActionMenu
  label="更多操作"
  trigger={<MoreHorizontal />}
  items={[
    { label: "编辑", description: "打开当前内容", trailing: "⌘E", onSelect: edit },
    {
      kind: "checkbox",
      label: "显示已完成",
      checked: showDone,
      onCheckedChange: setShowDone,
    },
    { kind: "separator" },
    { label: "删除", danger: true, onSelect: remove },
  ]}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 触发按钮可访问名称。 |
| `trigger` | `ReactNode` | - | Yes | 通常为 16–18px 图标。 |
| `items` | `readonly ActionMenuItem[]` | - | Yes | 普通项、checkbox、radio-group、submenu、label 与 separator；普通项和单选选项支持 description、trailing，标签项可附带右侧 action。 |
| `triggerProps / side` | `按钮展示参数 / 菜单方向` | - | No | 可使用文本按钮并改变菜单优先打开方向；默认仍为图标按钮。 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | No | 菜单相对触发按钮的对齐方式。 |
| `sideOffset` | `number` | `6` | No | 菜单与触发按钮的间距。 |
| `contentClassName` | `string` | - | No | 宿主菜单宽度、间距或业务样式。 |
| `open / onOpenChange / modal` | `boolean / (open: boolean) => void / boolean` | - | No | 可受控打开（例如右键触发），并可显式选择非模态。 |

#### Anatomy

- 触发器有明确名称。
- 菜单项按动作、状态和分组组织。
- 分隔线与说明帮助理解，不制造层级噪音。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 关闭 | `neutral` | 触发器保持可见和可聚焦。 |
| 打开 | `accent` | 焦点进入菜单，方向键导航。 |
| 选中 | `success` | 复选或单选状态可被辅助技术读取。 |

#### Accessibility

- 使用 menu/menuitem 语义。
- Escape 关闭并返回触发器。
- 图标项必须有文字或可访问名称。

#### Responsive

- 窄屏菜单不超出视口，长项允许换行。
- 触控项保持 44px 目标。

#### Tokens

`--surface`, `--shadow`, `radius.control`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | ActionMenu 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | ActionMenu 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | ActionMenu 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | ActionMenu 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | ActionMenu 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 菜单项最小触点为 44px。
- 复选项切换后菜单保持打开，适合连续调整视图。
- 危险菜单项使用文字和颜色双重提示。

#### Related

Button (`button`), Tabs (`tabs`), Dialog (`dialog`)

### Tabs (`tabs`)

ID: `tabs` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/tabs

在同一个上下文内切换相关视图。

受控标签页，自动生成 Radix 键盘导航与 aria 状态；内容是单一 ReactNode。

#### Import

```tsx
import { Tabs } from "@selfui/core";
```

#### Usage

```tsx
const [tab, setTab] = useState("details");
<Tabs
  value={tab}
  onValueChange={setTab}
  aria-label="资源视图"
  tabs={[
    { value: "details", label: "详情" },
    { value: "access", label: "访问" },
  ]}
>
  {tab === "details" ? <Details /> : <Access />}
</Tabs>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `value` | `string` | - | Yes | 当前标签。 |
| `onValueChange` | `(value: string) => void` | - | Yes | 切换回调。 |
| `tabs` | `{ value: string; label: string }[]` | - | Yes | 标签定义。 |
| `children` | `ReactNode` | - | Yes | 当前标签内容。 |
| `actions` | `ReactNode` | - | No | 可选标签栏尾部操作；与标签同排，位于 tablist 外，键盘顺序先标签、再操作、再内容；动态切换操作栏保留标签焦点和内容面板状态，并重新测量标签滑块。 |
| `aria-label` | `string` | - | No | 标签栏的可访问名称；由调用方按页面语境提供。 |

#### Anatomy

- tablist 提供整体名称。
- 每个 tab 关联一个 panel。
- 激活态同时表达视觉和 aria-selected。

#### States

| State | Tone | Description |
| --- | --- | --- |
| 选中 | `accent` | 当前面板可见，tab 获得选中语义。 |
| 悬停 | `neutral` | 只增强可发现性，不改变选中值。 |
| 焦点 | `accent` | 方向键在 tab 间移动，焦点环清楚。 |
| 禁用 | `neutral` | 不能切换，仍有可读标签。 |

#### Accessibility

- 使用 tablist、tab、tabpanel 语义。
- 方向键切换，Home/End 跳到首尾。
- 只有当前 panel 进入阅读顺序。

#### Responsive

- 标签可横向滚动或换行，不能压缩到不可读。
- 切换后内容高度变化要稳定，避免页面跳动。

#### Tokens

`--accent`, `--accent-soft`, `--line`, `motion.fast`

#### Native Parity

| Platform | Toolkit | Status | Note |
| --- | --- | --- | --- |
| Web | React DOM | `verified` | Tabs 的 TypeScript、Vitest 与生产构建由工作区门禁覆盖。 |
| Windows | WinUI 3 | `verified` | Tabs 使用 WinUI 3 原生控件；渲染器 Release 构建与 NuGet pack 通过。 |
| Android | Jetpack Compose | `verified` | Tabs 使用 Compose / Material 3；Kotlin、单测、AAR 与 lint 通过。 |
| macOS | SwiftUI | `source-unverified` | Tabs 的 SwiftUI 源码已实现；当前 Windows 主机无法执行 Xcode 编译。 |
| iOS | SwiftUI | `source-unverified` | Tabs 共享 Swift Package 源码；仍需模拟器、真机与签名验收。 |

#### Notes

- 方向键、Home 和 End 由 Radix 处理。
- aria-label 不再硬编码为“详情分类”，应说明这组标签控制的内容。
- 标签是非路由状态；页面切换应使用路由。

#### Related

SegmentedControl (`segmented-control`), ActionMenu (`action-menu`), PageHeader (`page-header`)

### PageTransition (`page-transition`)

ID: `page-transition` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/page-transition

为页面、路由和步骤切换提供一致的进入动画。

transitionKey 变化时会重新挂载内容并播放入场动画；支持前进与返回方向，并自动尊重系统减少动态效果设置。

#### Import

```tsx
import { PageTransition } from "@selfui/core";
```

#### Usage

```tsx
<PageTransition transitionKey={routeKey} direction="forward">
  <YourPage />
</PageTransition>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `transitionKey` | `string` | - | Yes | 当前页面或步骤的唯一键；变化时播放入场动画。 |
| `direction` | `"forward" \| "backward"` | `"forward"` | No | 选择从左向右进入还是从右向左进入。 |
| `className` | `string` | - | No | 宿主布局类名，动画类会自动合并。 |

#### Notes

- 只负责视觉过渡，不改变路由或焦点管理。
- 系统启用 prefers-reduced-motion 时会自动关闭动画。

### ScrollArea (`scroll-area`)

ID: `scroll-area` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/scroll-area

统一的可聚焦滚动容器，使用贴边渐隐、按需显示的滚动条。

封装纵向、横向和双向滚动，保留原生滚轮与键盘行为。半透明颜色从右边或底边向内容和两端晕开；滚动、指针进入或键盘聚焦时显示。

#### Import

```tsx
import { ScrollArea } from "@selfui/core";
```

#### Usage

```tsx
<ScrollArea axis="vertical" aria-label="成员列表">
  <MemberList />
</ScrollArea>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `axis` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | No | 限制滚动方向。 |
| `tabIndex` | `number` | `0` | No | 键盘聚焦顺序；传入 -1 可让内部控件独占焦点。 |
| `className` | `string` | - | No | 宿主尺寸、内边距和布局类名。 |
| `children` | `ReactNode` | - | Yes | 滚动区域内容，原生滚轮与键盘滚动保持不变。 |

#### Notes

- 无可见轨道；滑块按可见内容比例伸缩，悬停和拖动时加深但不加宽。
- 覆盖式滚动条不占用内容空间，内容没有溢出时不显示。
- 触屏和强制色彩模式保留系统原生滚动行为。
- 嵌套区域到顶、到底或当前方向没有溢出时，继续滚动会交给外层，无需移开鼠标。

### KeyValue (`key-value`)

ID: `key-value` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/key-value

以定义列表展示只读属性。

使用语义化 dl/dt/dd 构建，适合详情抽屉、摘要和配置核对。

#### Import

```tsx
import { KeyValue, Badge } from "@selfui/core";
```

#### Usage

```tsx
<KeyValue items={[
  { label: "状态", value: <Badge tone="success">正常</Badge> },
  { label: "地区", value: "上海" },
]} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `items` | `{ label: string; value: ReactNode }[]` | - | Yes | 属性行。 |

#### Notes

- label 同时作为 React key，调用方应保证唯一。

### CopyValue (`copy-value`)

ID: `copy-value` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/copy-value

展示可复制值并反馈成功或权限失败。

支持完整可复制值、secret 强调样式、多行代码和独立复制按钮；独立按钮适合放在自定义代码标题栏中。

#### Import

```tsx
import { CopyValue } from "@selfui/core";
```

#### Usage

```tsx
<CopyValue value="https://example.com" label="复制链接" />
<CopyValue secret value="ONE_TIME_TOKEN" />
<CopyValue multiline value={cssSnippet} label="复制 CSS" />
<CopyValue display="action" value={tsxSnippet} label="复制代码" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `value` | `string` | - | Yes | 需要复制的文本。 |
| `label` | `string` | `"复制"` | No | 复制按钮可访问名称。 |
| `secret` | `boolean` | `false` | No | 使用一次性敏感值强调样式。 |
| `multiline` | `boolean` | `false` | No | 启用可滚动多行代码布局，并将复制按钮固定在右上角。 |
| `display` | `"field" \| "action"` | `"field"` | No | 完整值模式或只显示复制按钮。 |

#### Notes

- 依赖 Clipboard API；失败时显示可操作错误。
- 值使用 user-select: all，便于手动复制。
- 多行模式可通过 --ui-copy-max-height 控制滚动区域高度。

### Card (`card`)

ID: `card` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/card

承载标题、标签、状态、正文和操作的通用内容卡片。

用语义化 article、header、footer 组织一组相关信息；操作区和标签自适应换行，尺寸与 SelfUI 控件保持同一节奏。

#### Import

```tsx
import { Card, Badge, Button, Tag } from "@selfui/core";
```

#### Usage

```tsx
<Card
  title="生产环境"
  description="Asia / Shanghai"
  status={<Badge tone="success" dot>运行中</Badge>}
  tags={<><Tag size="small">API</Tag><Tag size="small">v2</Tag></>}
  actions={<Button size="small">查看</Button>}
  footer="最近更新于 2 分钟前"
>
  资源摘要或自定义内容
</Card>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 标题、间距和正文密度。 |
| `title` | `ReactNode` | - | Yes | 卡片主标题。 |
| `description` | `ReactNode` | - | No | 标题下方的补充说明。 |
| `status` | `ReactNode` | - | No | 与标题同排的状态信息，通常使用 Badge。 |
| `tags` | `ReactNode` | - | No | 标题下方的标签区。 |
| `actions` | `ReactNode` | - | No | 卡片右上角操作区。 |
| `footer` | `ReactNode` | - | No | 固定在正文之后的底部信息。 |
| `children` | `ReactNode` | - | No | 卡片正文。 |

#### Notes

- status 与 tags 只负责布局，状态文本和语义色仍由 Badge 或调用方提供。
- 操作按钮建议使用 small 尺寸，避免卡片标题被挤压。

### ResourceList (`resource-list`)

ID: `resource-list` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/resource-list

用一致卡片结构呈现资源集合，并支持网格、列表和响应式布局。

资源项复用 Card 的标题、说明、标签、状态、操作和页脚能力；网格模式在窄屏自动减少列数，列表模式始终单列。

#### Import

```tsx
import { ResourceList, Badge, Button } from "@selfui/core";
```

#### Usage

```tsx
<ResourceList
  label="服务资源"
  layout="grid"
  columns={3}
  items={resources.map((resource) => ({
    id: resource.id,
    title: resource.name,
    description: resource.region,
    status: <Badge tone="success">运行中</Badge>,
    actions: <Button size="small">管理</Button>,
  }))}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `ResourceListItem[]` | - | Yes | 资源集合；每项支持标题、说明、标签、状态、操作、页脚和正文。 |
| `layout` | `"grid" \| "list"` | `"grid"` | No | 卡片网格或单列资源列表。 |
| `columns` | `1 \| 2 \| 3` | `3` | No | 宽屏下最多显示的网格列数。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 传给每张卡片的尺寸。 |
| `label` | `string` | `"资源列表"` | No | 列表的可访问名称。 |
| `empty` | `ReactNode` | - | No | 空集合时显示的内容。 |

#### Notes

- 组件只负责布局，不负责分页、筛选、排序或数据请求。
- 缺少 empty 时，空集合不渲染列表容器。

### CapabilityStatusList (`capability-status-list`)

ID: `capability-status-list` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/capability-status-list

用紧凑列表展示多项能力的可用状态与探测说明。

状态映射为正常、降级或不可用，并通过语义 Badge 与文字共同表达；未知状态保留原值，中性显示。

#### Import

```tsx
import { CapabilityStatusList } from "@selfui/core";
```

#### Usage

```tsx
<CapabilityStatusList
  label="运行能力"
  items={[
    { name: "runtime:docker", status: "OK" },
    { name: "network:bridge", status: "DEGRADED", detail: "已回退到默认网络。" },
    { name: "transport:secure-tunnel", status: "UNAVAILABLE" },
  ]}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly CapabilityStatusItem[]` | - | Yes | 按需传入能力名称、状态和可选详情；支持 OK、DEGRADED、UNAVAILABLE 及未知状态。 |
| `label` | `string` | `"能力状态"` | No | 能力列表的可访问名称。 |
| `statusLabels` | `Partial<Record<CapabilityStatus, string>>` | - | No | 覆盖已知状态的显示文字，不改变对应语义色。 |
| `empty` | `ReactNode` | `"暂无能力信息"` | No | 能力列表为空时显示的状态内容。 |
| `className` | `string` | - | No | 附加到列表容器的样式类。 |

#### Notes

- 状态始终显示文字，不依赖颜色单独传达含义。
- detail 作为次级文本显示，不使用警告框样式。

### Statistic (`statistic`)

ID: `statistic` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/statistic

展示概览指标、单位、趋势和补充说明。

适合工作区概览、容量摘要和部署统计；数值保留 tabular-nums，趋势颜色只是辅助，文本本身仍表达含义。

#### Import

```tsx
import { Statistic } from "@selfui/core";
```

#### Usage

```tsx
<Statistic
  label="活跃成员"
  value="24"
  unit="人"
  trend="+3"
  trendTone="success"
  hint="较上周"
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 指标名称，同时作为区域可访问名称。 |
| `value` | `ReactNode` | - | Yes | 主要数值或文本。 |
| `unit` | `string` | - | No | 数值单位。 |
| `trend` | `ReactNode` | - | No | 变化值或趋势说明。 |
| `trendTone` | `Tone` | `"neutral"` | No | 趋势语义色。 |
| `hint` | `ReactNode` | - | No | 补充时间范围或统计口径。 |
| `icon` | `ReactNode` | - | No | 可选图标，仅作视觉辅助。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 内边距和字号。 |

#### Notes

- trend 必须包含可读文字，不要仅依赖颜色表达涨跌。
- 组件不自动格式化数字；百分比、货币和时间范围由调用方传入。

### Timeline (`timeline`)

ID: `timeline` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/timeline

展示部署步骤、处理进度和历史记录。

有序列表按 complete、active、pending、error 四种状态渲染标记和连接线；状态文本包含在列表项的可访问内容中。

#### Import

```tsx
import { Timeline, Button } from "@selfui/core";
```

#### Usage

```tsx
<Timeline
  label="部署历史"
  items={[
    { id: "build", title: "构建镜像", time: "10:20", state: "complete" },
    { id: "deploy", title: "发布到生产", time: "10:24", state: "active" },
    { id: "verify", title: "健康检查", state: "pending" },
  ]}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `TimelineItem[]` | - | Yes | 标题、说明、时间、状态、图标和操作。 |
| `label` | `string` | `"时间线"` | No | 有序列表的可访问名称。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 标记和内容密度。 |
| `item.state` | `"complete" \| "active" \| "pending" \| "error"` | `"pending"` | No | 步骤状态；状态文本会提供给辅助技术。 |

#### Notes

- 颜色不是唯一状态提示，每种状态都带隐藏文本。
- 历史记录较多时应由宿主做分页或滚动，不要在时间线内部暗藏无限列表。

### Progress (`progress`)

ID: `progress` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/progress

展示确定进度的完成百分比。

使用 progressbar 语义声明当前值、最大值和可访问值文本；视觉轨道不接收交互。

#### Import

```tsx
import { Progress } from "@selfui/core";
```

#### Usage

```tsx
<Progress
  label="上传进度"
  value={72}
  max={100}
  valueText="72%"
  tone="success"
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 进度条的可访问名称。 |
| `value` | `number` | - | Yes | 当前值；自动限制在 0 到 max 之间。 |
| `max` | `number` | `100` | No | 最大值。 |
| `valueText` | `string` | - | No | 可见值及 aria-valuetext；默认显示百分比。 |
| `tone` | `Tone` | `"info"` | No | 进度语义色。 |
| `showValue` | `boolean` | `true` | No | 是否显示右对齐数值。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 轨道高度和文字尺寸。 |

#### Notes

- 确定进度使用 Progress；无法预估百分比的任务使用 loading 状态。
- aria-valuetext 会同步采用 valueText，便于表达“2 / 5 项”等单位。

### Meter (`meter`)

ID: `meter` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/meter

展示 CPU、内存和存储等容量使用量。

接收已用量、总量、单位和格式化函数，使用 meter 语义输出精确的 aria-valuenow、aria-valuemax 与 aria-valuetext。

#### Import

```tsx
import { Meter } from "@selfui/core";
```

#### Usage

```tsx
<Meter
  label="内存"
  used={6.4}
  total={16}
  unit=" GB"
  tone="warning"
  formatValue={(value) => value.toFixed(1)}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | Yes | 容量指标的可访问名称。 |
| `used` | `number` | - | Yes | 已使用量，自动限制在 0 到 total 之间。 |
| `total` | `number` | - | Yes | 总容量。 |
| `unit` | `string` | `""` | No | 追加在已用量和总量后的单位。 |
| `formatValue` | `(value: number) => string` | `String` | No | 控制可见值和 aria-valuetext 的数字格式。 |
| `tone` | `Tone` | `"info"` | No | 容量状态语义色。 |
| `showValue` | `boolean` | `true` | No | 是否显示“已用 / 总量”。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 轨道高度和文字尺寸。 |

#### Notes

- Meter 表达静态容量或占用范围，不表示任务完成进度。
- 单位文本同时出现在 aria-valuetext 中，屏幕阅读器无需自行猜测。

### CodeBlock (`code-block`)

ID: `code-block` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/code-block

带文件名、语言、换行、复制、下载和自定义操作的代码块。

代码以原始字符串渲染和操作；换行开关只改变展示方式，不会改变复制或下载内容。下载使用 Blob，并在文件名缺失时根据语言生成安全扩展名。

#### Import

```tsx
import { CodeBlock, Button } from "@selfui/core";
```

#### Usage

```tsx
<CodeBlock
  filename="src/example.tsx"
  language="tsx"
  code={source}
  actions={<Button size="small" variant="ghost">在编辑器中打开</Button>}
/>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `code` | `string` | - | Yes | 完整原文；复制和下载始终使用这一字符串。 |
| `filename` | `string` | - | No | 标题栏文件名，同时作为默认下载文件名的基础。 |
| `language` | `string` | - | No | 标题栏语言标签，并用于无文件名时的默认扩展名。 |
| `wrap` | `boolean` | `false` | No | 自动换行的初始状态；组件内仍可手动切换。 |
| `downloadFilename` | `string` | - | No | 显式指定下载文件名，优先于 filename。 |
| `actions` | `ReactNode` | - | No | 放在内置复制、换行和下载按钮之前的自定义操作区。 |
| `variant` | `"panel" \| "snippet"` | `"panel"` | No | snippet 为正文内的单行语言工具栏，窄容器为 44px；默认只提供复制与宽视图换行，不自动提供下载。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 标题栏和代码字号。 |

#### Notes

- 自动换行只影响 pre 的 white-space，不修改原始字符串。
- 代码区到达滚动边界或不需要纵向滚动时，滚轮会继续滚动外层页面。
- 复制失败会立即清除旧的成功标记并显示可操作错误。
- 下载按钮使用文件名 basename，避免路径字符进入下载名称。

### Avatar (`avatar`)

ID: `avatar` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/avatar

安全加载头像，并在失败时稳定回退首字符。

只接受 HTTPS、根路径或同主机 HTTP 开发地址；拒绝凭据、反斜杠和空白字符。图片失败后显示 Unicode 首字符。

#### Import

```tsx
import { Avatar, avatarSource } from "@selfui/core";
```

#### Usage

```tsx
const safeSrc = avatarSource(user.avatarUrl);

<Avatar name="张三" />
<Avatar name="Example" src={safeSrc} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 组件尺寸。 |
| `name` | `string` | - | Yes | 头像替代文本和回退字符来源。 |
| `src` | `string` | - | No | 经过安全过滤的图片地址。 |
| `className` | `string` | - | No | 用于宿主尺寸或布局覆盖。 |
| `avatarSource(value)` | `(value?: string) => string \| undefined` | - | No | 在提交或渲染前验证并规范化头像地址。 |

#### Notes

- 图片使用 referrerPolicy=no-referrer 和 async decoding。
- avatarSource 可用于在提交前验证头像 URL。

### ToastProvider / useToast (`toast`)

ID: `toast` · Kind: `hook` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/tools/toast

轻量反馈，不打断当前上下文。

ToastProvider 维护单个短消息，useToast 返回 show(message) 函数。3.8 秒后自动消失，并使用 polite live region。

#### Import

```tsx
import { ToastProvider, useToast } from "@selfui/core";
```

#### Usage

```tsx
<ToastProvider>
  <App />
</ToastProvider>

const toast = useToast();
toast("已保存");
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `ToastProvider.children` | `ReactNode` | - | Yes | 需要提供 Toast 上下文的应用。 |
| `useToast()` | `(message: string) => void` | - | No | 显示一条短消息。 |

#### Notes

- 适合成功反馈，不替代需要用户处理的错误。
- 同一时刻只显示一条消息，新消息会重置计时。

### useFieldId (`use-field-id`)

ID: `use-field-id` · Kind: `hook` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/tools/use-field-id

生成稳定、无冒号前缀的表单控件 ID。

封装 React useId 并替换冒号，便于作为 htmlFor、aria-describedby 和 DOM 查询键。

#### Import

```tsx
import { useFieldId } from "@selfui/core";
```

#### Usage

```tsx
const id = useFieldId("email");
<Field label="邮箱" htmlFor={id}>
  <Input id={id} />
</Field>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `prefix` | `string` | - | Yes | 可读 ID 前缀。 |

#### Notes

- 同一渲染树中生成结果稳定。
- 不要用随机数替代，以免 hydration 不一致。

### cn (`cn`)

ID: `cn` · Kind: `utility` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/tools/cn

合并条件类名并消除 Tailwind 冲突。

组合 clsx 与 tailwind-merge；用于组件内部 className 覆盖和条件状态。

#### Import

```tsx
import { cn } from "@selfui/core";
```

#### Usage

```tsx
<div className={cn("base", active && "is-active", className)} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `inputs` | `ClassValue[]` | - | Yes | 字符串、数组、对象和条件值。 |

#### Notes

- 后出现的 Tailwind 工具类会覆盖前一个冲突类。

### LongPressTrigger (`long-press-trigger`)

ID: `long-press-trigger` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/long-press-trigger

统一区分短按与长按手势的交互容器。

基于 Pointer Events 同时支持鼠标与触摸，达到阈值后触发 onLongPress，并在长按期间提供缩放反馈。

#### Import

```tsx
import { LongPressTrigger } from "@selfui/core";
```

#### Usage

```tsx
<LongPressTrigger duration={500} onClick={open} onLongPress={activate}>
  <Button>操作</Button>
</LongPressTrigger>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `duration` | `number` | `500` | No | 长按触发阈值（毫秒）。 |
| `disabled` | `boolean` | `false` | No | 是否禁用交互。 |
| `onClick` | `() => void` | - | No | 短按释放回调。 |
| `onLongPress` | `() => void` | - | No | 长按触发回调。 |

#### Notes

- 触发长按后松开不会再误触发 onClick。
- 组件卸载时自动清理定时器。

### DropTrashZone (`drop-trash-zone`)

ID: `drop-trash-zone` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/drop-trash-zone

拖拽期间浮现的底部删除放置区。

用于卡片或资源拖拽删除流程，支持悬停激活态高亮缩放与危险色调提示。

#### Import

```tsx
import { DropTrashZone } from "@selfui/core";
```

#### Usage

```tsx
<DropTrashZone visible={dragging} active={over} onDragOver={onOver} onDrop={onDrop} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `visible` | `boolean` | - | Yes | 是否显示放置区。 |
| `active` | `boolean` | `false` | No | 拖拽元素是否悬停在区域内。 |
| `label` | `string` | `"拖拽到此处删除"` | No | 默认提示文案。 |
| `activeLabel` | `string` | `"释放删除"` | No | 激活态提示文案。 |
| `onDragOver` | `DragEventHandler<HTMLDivElement>` | - | No | 拖拽经过回调。 |
| `onDragLeave` | `DragEventHandler<HTMLDivElement>` | - | No | 拖拽离开回调。 |
| `onDrop` | `DragEventHandler<HTMLDivElement>` | - | No | 释放回调。 |
| `contained` | `boolean` | `false` | No | 是否内联渲染而非视口底部固定定位。 |

#### Notes

- 仅使用语义危险色 token，无需宿主自定义 CSS。

### DanmakuStage (`danmaku-stage`)

ID: `danmaku-stage` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/danmaku-stage

支持多轨道、循环与悬停暂停的弹幕舞台。

按容器宽度自动缩放滚动速度，支持自定义渲染条目、播放控制句柄以及悬停单条暂停。

#### Import

```tsx
import { DanmakuStage } from "@selfui/core";
```

#### Usage

```tsx
<DanmakuStage items={messages} loop renderItem={(item) => <span>{item}</span>} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `readonly T[]` | - | Yes | 弹幕数据列表。 |
| `renderItem` | `(item: T, index: number) => ReactNode` | - | No | 自定义单条弹幕内容渲染。 |
| `channels` | `number` | `0` | No | 轨道数量，0 表示按容器高度自动计算。 |
| `autoplay` | `boolean` | `true` | No | 是否自动播放。 |
| `loop` | `boolean` | `false` | No | 是否循环播放。 |
| `paused` | `boolean` | - | No | 受控暂停状态。 |
| `hidden` | `boolean` | - | No | 受控隐藏状态。 |
| `speeds` | `number` | `200` | No | 基础速度（像素/秒）。 |
| `suspendOnHover` | `boolean` | `true` | No | 悬停单条弹幕时是否暂停该条。 |

#### Notes

- 通过 ref 暴露 play/pause/stop/show/hide/reset/add/push/insert/resize/getPlayState 控制句柄。
- 卸载时自动断开 ResizeObserver 与定时器。

### ImageCropperDialog (`image-cropper-dialog`)

ID: `image-cropper-dialog` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/image-cropper-dialog

支持拖拽、滚轮、双指与滑块缩放的图片裁剪弹框。

基于 SelfUI Dialog 与 Slider 封装，内置最短边校验、圆形/方形遮罩以及高质量 Canvas 导出 File。

#### Import

```tsx
import { ImageCropperDialog } from "@selfui/core";
```

#### Usage

```tsx
<ImageCropperDialog open={open} onOpenChange={setOpen} file={file} onConfirm={upload} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | Yes | 弹框是否打开。 |
| `onOpenChange` | `(open: boolean) => void` | - | Yes | 打开状态变更。 |
| `file` | `File \| null` | - | Yes | 待裁剪图片文件。 |
| `title` | `string` | `"裁剪图片"` | No | 弹框标题。 |
| `shape` | `"circle" \| "square"` | `"circle"` | No | 裁剪框形状。 |
| `viewportSize` | `number` | `260` | No | 预览视口尺寸（px）。 |
| `minEdge` | `number` | `512` | No | 原图最短边最小像素。 |
| `exportSize` | `number` | `512` | No | 导出正方形像素。 |
| `onConfirm` | `(file: File) => void \| Promise<void>` | - | Yes | 导出完成回调。 |
| `onError` | `(message: string) => void` | - | No | 加载或校验失败回调。 |

#### Notes

- 内部管理 preview object URL 的创建与释放，宿主无需直接调用 URL.createObjectURL。

### ThemeSceneToggle (`theme-scene-toggle`)

ID: `theme-scene-toggle` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/theme-scene-toggle

带云朵、星光与日月旋转动画的圆形主题切换开关。

浅色展示漂浮云朵与旋转太阳，深色展示闪烁星光与脉冲光晕月亮，支持三档尺寸与减弱动态效果。

#### Import

```tsx
import { ThemeSceneToggle } from "@selfui/core";
```

#### Usage

```tsx
<ThemeSceneToggle dark={isDark} onToggle={() => setIsDark(!isDark)} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `dark` | `boolean` | - | Yes | 当前是否为深色模式。 |
| `onToggle` | `() => void` | - | Yes | 切换回调。 |
| `label` | `string` | - | No | 自定义无障碍标签。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 按钮尺寸。 |

#### Notes

- 所有天空渐变、粒子和动画均封装在组件样式中，宿主无需私有 CSS。

### AccentSwatchPicker (`accent-swatch-picker`)

ID: `accent-swatch-picker` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/accent-swatch-picker

紧凑的圆形强调色选择器。

基于 radiogroup 语义展示纯色圆点，选中项自动缩放并呈现双层高亮环。

#### Import

```tsx
import { AccentSwatchPicker } from "@selfui/core";
```

#### Usage

```tsx
<AccentSwatchPicker options={palette} value={color} onValueChange={setColor} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `readonly AccentSwatchOption[]` | - | Yes | 可选色板。 |
| `value` | `string` | - | Yes | 当前选中值。 |
| `onValueChange` | `(value: string) => void` | - | Yes | 切换回调。 |
| `label` | `string` | `"主题色"` | No | 无障碍分组名称。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 色点尺寸。 |

#### Notes

- 色块背景色在组件内部设置，宿主无需编写内联 style。

### ImagePreviewProvider (`image-preview-provider`)

ID: `image-preview-provider` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/image-preview-provider

全局图片灯箱预览上下文与命令式桥接。

提供缩放、滚轮缩放、90° 旋转、多图切换、键盘导航、下载以及 Blob objectURL 自动回收。

#### Import

```tsx
import { ImagePreviewProvider, imagePreview, useImagePreview } from "@selfui/core";
```

#### Usage

```tsx
<ImagePreviewProvider>{children}</ImagePreviewProvider>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | Yes | 应用根节点内容。 |

#### Notes

- 同时导出 imagePreview.open/close 命令式桥接与 useImagePreview Hook。

### MasonryGrid (`masonry-grid`)

ID: `masonry-grid` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/masonry-grid

多列瀑布流布局容器。

按列分发子节点，避免普通栅格因行内最高卡片造成的空白间隙。

#### Import

```tsx
import { MasonryGrid } from "@selfui/core";
```

#### Usage

```tsx
<MasonryGrid columns={3}>{cards}</MasonryGrid>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `columns` | `number` | `1` | No | 列数。 |
| `gap` | `"compact" \| "default" \| "relaxed"` | `"default"` | No | 列与卡片间距。 |
| `children` | `ReactNode` | - | Yes | 待分发卡片元素。 |

#### Notes

- 内部设置 --ui-masonry-columns 变量，宿主无需内联样式。

### ContentCard (`content-card`)

ID: `content-card` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/content-card

支持柔和色板、固定图钉、入场错峰与拖拽态的内容卡片。

内置 6 组明暗主题自适应背景色、右上角固定图钉按钮以及拖拽位移与插入指示条。

#### Import

```tsx
import { ContentCard } from "@selfui/core";
```

#### Usage

```tsx
<ContentCard tintIndex={0} pinned={pinned} onPinToggle={toggle} header={head}>{body}</ContentCard>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `itemId` | `string` | - | No | 卡片唯一标识。 |
| `tintIndex` | `number` | - | No | 柔和背景色索引（0~5）。 |
| `pinned` | `boolean` | `false` | No | 是否已固定。 |
| `onPinToggle` | `() => void` | - | No | 图钉切换回调。 |
| `dragState` | `ContentCardDragState` | `"idle"` | No | 拖拽与放置指示状态。 |
| `dragOffset` | `{ x: number; y: number } \| null` | - | No | 拖拽实时偏移像素。 |
| `animationDelayMs` | `number` | `0` | No | 入场错峰延迟（毫秒）。 |

#### Notes

- 将所有动态位移、延迟与色调封装在组件内部，保证宿主样式零侵入。

### RichEditorShell (`rich-editor-shell`)

ID: `rich-editor-shell` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/rich-editor-shell

富文本编辑器工具栏、编辑区与气泡菜单外壳。

为基于 ProseMirror/Tiptap 的富文本编辑区提供统一的工具栏、聚焦边框、紧凑模式、只读模式与语法高亮样式。

#### Import

```tsx
import { RichEditorShell } from "@selfui/core";
```

#### Usage

```tsx
<RichEditorShell toolbar={toolbar} footer={count}><EditorContent /></RichEditorShell>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `toolbar` | `ReactNode` | - | No | 顶部工具栏插槽。 |
| `bubbleSlot` | `ReactNode` | - | No | 选区浮动气泡菜单插槽。 |
| `footer` | `ReactNode` | - | No | 底部字数或操作栏插槽。 |
| `compact` | `boolean` | `false` | No | 是否使用紧凑模式（评论框场景）。 |
| `readonly` | `boolean` | `false` | No | 只读模式隐藏工具栏与边框。 |
| `focused` | `boolean` | `false` | No | 是否高亮聚焦态。 |
| `minHeight` | `number` | - | No | 编辑区最小高度（px）。 |
| `maxHeight` | `number` | - | No | 编辑区最大高度（px）。 |

#### Notes

- 内置 ProseMirror 基础排版与 highlight.js 明暗主题高亮 tokens。

### MediaFrame (`media-frame`)

ID: `media-frame` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/media-frame

支持拖拽缩放、上传进度与错误重试的媒体容器。

封装图片、视频等可调整尺寸媒体块的拖拽手柄、实时尺寸角标、上传遮罩与悬浮操作栏。

#### Import

```tsx
import { MediaFrame } from "@selfui/core";
```

#### Usage

```tsx
<MediaFrame resizable width={480} onResizeEnd={save}><img src="/demo.png" alt="示例" /></MediaFrame>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `width` | `number \| string` | - | No | 宽度。 |
| `height` | `number \| string` | - | No | 高度。 |
| `aspectRatio` | `number` | - | No | 拖拽角点时锁定的宽高比。 |
| `resizable` | `boolean` | `false` | No | 是否启用拖拽缩放手柄。 |
| `selected` | `boolean` | `false` | No | 是否处于选中态。 |
| `align` | `"left" \| "center" \| "right"` | `"left"` | No | 水平对齐方式。 |
| `uploading` | `boolean` | `false` | No | 是否显示上传进度遮罩。 |
| `uploadProgress` | `number` | `0` | No | 上传进度百分比。 |
| `error` | `string \| null` | - | No | 错误信息。 |
| `onRetry` | `() => void` | - | No | 错误重试回调。 |
| `onResize` | `(size: { width: number; height?: number }) => void` | - | No | 缩放过程回调。 |
| `onResizeEnd` | `(size: { width: number; height?: number }) => void` | - | No | 缩放完成回调。 |
| `actions` | `ReactNode` | - | No | 悬浮操作按钮。 |

#### Notes

- 所有动态尺寸与手柄定位均封装在组件内部。

### ColorPalettePopover (`color-palette-popover`)

ID: `color-palette-popover` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/color-palette-popover

带预设色板、HEX 输入与清除操作的取色浮层。

基于 Popover 封装，适用于编辑器文字色、高亮色以及画布属性栏的快速取色。

#### Import

```tsx
import { ColorPalettePopover } from "@selfui/core";
```

#### Usage

```tsx
<ColorPalettePopover trigger={<Button size="small">颜色</Button>} value={color} onSelect={setColor} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `trigger` | `ReactElement` | - | Yes | 触发按钮元素。 |
| `value` | `string` | - | No | 当前色值。 |
| `colors` | `readonly string[]` | - | No | 预设色值列表。 |
| `onSelect` | `(color: string \| null) => void` | - | Yes | 选中或清除颜色回调。 |
| `allowClear` | `boolean` | `true` | No | 是否展示清除颜色按钮。 |
| `align` | `"start" \| "end"` | `"start"` | No | 浮层对齐方向。 |

#### Notes

- 内置 18 个通用高对比预设色值并支持 3/6/8 位 HEX 输入校验。

### CanvasStage (`canvas-stage`)

ID: `canvas-stage` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/canvas-stage

支持缩放、平移、网格、参考线与框选的 2D 自由画布舞台。

为页面构建器与图形编辑器提供统一的画板缩放/平移容器，渲染对齐参考线与框选矩形。

#### Import

```tsx
import { CanvasStage } from "@selfui/core";
```

#### Usage

```tsx
<CanvasStage width={1200} height={800} scale={1} showGrid>{items}</CanvasStage>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `width` | `number` | - | Yes | 画板逻辑宽度。 |
| `height` | `number` | - | Yes | 画板逻辑高度。 |
| `scale` | `number` | `1` | No | 画板缩放倍率。 |
| `pan` | `{ x: number; y: number }` | `{ x: 0, y: 0 }` | No | 平移偏移。 |
| `showGrid` | `boolean` | `false` | No | 是否显示对齐网格。 |
| `marquee` | `CanvasRect \| null` | - | No | 当前框选矩形。 |
| `guides` | `readonly CanvasGuide[]` | - | No | 对齐参考线列表。 |

#### Notes

- 与 CanvasItem 配合实现完整的拖拽、缩放与多选画布体验。

### CanvasItem (`canvas-item`)

ID: `canvas-item` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/canvas-item

画布内的绝对定位元素与八方向缩放手柄。

在 CanvasStage 内渲染可定位、旋转、设置边框阴影的画布节点，并在选中态自动呈现 8 向缩放控制点。

#### Import

```tsx
import { CanvasItem } from "@selfui/core";
```

#### Usage

```tsx
<CanvasItem x={40} y={40} width={280} height={160} selected resizable>节点内容</CanvasItem>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `x` | `number` | - | Yes | X 坐标（px）。 |
| `y` | `number` | - | Yes | Y 坐标（px）。 |
| `width` | `number \| string` | - | No | 宽度。 |
| `height` | `number \| string` | - | No | 高度。 |
| `zIndex` | `number` | - | No | 层叠顺序。 |
| `rotation` | `number` | - | No | 旋转角度（deg）。 |
| `selected` | `boolean` | `false` | No | 是否选中。 |
| `locked` | `boolean` | `false` | No | 是否锁定。 |
| `resizable` | `boolean` | `false` | No | 选中时是否显示缩放手柄。 |

#### Notes

- 缩放手柄仅在 selected && resizable && !locked 时渲染。

### DynamicTags (`dynamic-tags`)

ID: `dynamic-tags` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/dynamic-tags

紧凑动态标签编辑组，按需在 + 触发器原地展开自适应输入框。

对齐 Naive UI NDynamicTags 交互范式：默认仅展示已有 Tag 与虚线 + 按钮，点击后原地切换为自适应宽度输入框，支持 Enter/Blur 提交、IME 组字守卫、Escape 取消及数量上限自动隐藏。

#### Import

```tsx
import { DynamicTags } from "@selfui/core";
```

#### Usage

```tsx
<DynamicTags value={tags} max={3} size="small" onValueChange={setTags} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `readonly string[]` | - | Yes | 当前标签列表。 |
| `onValueChange` | `(value: string[]) => void` | - | Yes | 标签变更回调。 |
| `max` | `number` | - | No | 最大标签数量，达到后隐藏添加触发器。 |
| `maxLength` | `number` | - | No | 单个标签最大字符数。 |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 标签与输入框尺寸。 |
| `tone` | `Tone` | `"neutral"` | No | 标签语义色调。 |
| `addLabel` | `string` | `"添加标签"` | No | 触发按钮无障碍名称与可选文案。 |
| `showAddText` | `boolean` | `false` | No | 是否在 + 按钮旁显示文本。 |
| `placeholder` | `string` | `"请输入标签"` | No | 编辑态输入框占位文本。 |
| `allowDuplicates` | `boolean` | `false` | No | 是否允许重复标签。 |
| `onCreate` | `(label: string) => string \| null \| undefined` | - | No | 自定义创建与格式化钩子。 |
| `validate` | `(draft: string) => boolean` | - | No | 提交前校验函数。 |
| `disabled` | `boolean` | `false` | No | 是否禁用编辑。 |

#### Notes

- IME 组字期间按 Enter 不会误提交。
- Escape 仅取消当前标签编辑并把焦点还回触发按钮，不冒泡关闭外层 Dialog。

### SearchSelect (`search-select`)

ID: `search-select` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/search-select

单框一体化可搜索下拉选择框，支持单/多选、远程搜索与自定义芯片/选项。

融合 NSelect / NBaseSelection 与 Base UI Combobox 模式：已选芯片与自适应搜索输入整合在同一输入框内，通过 Portal + ScrollArea 渲染弹出菜单，内置 WAI-ARIA 键盘导航与 Dialog 外部点击保护。

#### Import

```tsx
import { SearchSelect } from "@selfui/core";
```

#### Usage

```tsx
<SearchSelect multiple remote options={options} selectedOptions={selected} value={ids} onSearch={search} onValueChange={setIds} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `readonly SearchSelectOption<T>[]` | - | Yes | 当前候选项列表。 |
| `selectedOptions` | `readonly SearchSelectOption<T>[]` | - | No | 远程搜索模式下用于回显不在当前结果内的已选项。 |
| `value` | `string \| readonly string[] \| null` | - | Yes | 当前选中值。 |
| `onValueChange` | `(value: string \| string[] \| null) => void` | - | Yes | 选中值变化回调。 |
| `multiple` | `boolean` | `false` | No | 是否多选。 |
| `searchable` | `boolean` | `true` | No | 是否支持输入搜索。 |
| `remote` | `boolean` | `false` | No | 开启后关闭前端二次过滤，仅依赖外部 onSearch 结果。 |
| `loading` | `boolean` | `false` | No | 远程加载中状态。 |
| `clearable` | `boolean` | `false` | No | 是否显示一键清空按钮。 |
| `clearSearchOnSelect` | `boolean` | - | No | 选中后是否清空搜索词，默认单选清空、多选保留。 |
| `maxTagCount` | `number` | - | No | 多选最多展示芯片数量，超出折叠为 +N。 |
| `onSearch` | `(query: string) => void` | - | No | 搜索词变化回调。 |
| `renderOption` | `(option, state) => ReactNode` | - | No | 自定义下拉选项渲染（支持行内操作按钮）。 |
| `renderTag` | `(option, actions) => ReactNode` | - | No | 自定义输入框内已选芯片或单选值渲染。 |

#### Notes

- 已加入 Dialog 外部交互白名单与捕获阶段 Escape 守卫，弹窗内使用不会误关父弹框。
- 多选模式下空输入按 Backspace 可快捷移除最后一个已选芯片。

### Form (`form`)

ID: `form` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/form

统一向下传递尺寸、排列方式与标签宽度的表单容器。

通过 FormLayoutContext 与 ControlSizeContext 为内部 Field 和所有基础控件同步尺寸、标签宽度和对齐方向，避免标签与输入框一边大一边小。

#### Import

```tsx
import { Form } from "@selfui/core";
```

#### Usage

```tsx
<Form layout="horizontal" size="default" labelWidth={96} labelAlign="right">
  <Field label="名称" htmlFor="name">
    <Input id="name" placeholder="请输入名称" />
  </Field>
</Form>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `size` | `"small" \| "default" \| "large"` | `"default"` | No | 向下级联给所有子控件的统一尺寸。 |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | No | 标签与控件的默认排列方式。 |
| `labelWidth` | `number \| string` | `96` | No | 水平排列时的标签列宽。 |
| `labelAlign` | `"left" \| "right"` | `"left"` | No | 水平排列时的标签文字对齐方式。 |
| `gap` | `"xs" \| "sm" \| "md" \| "lg"` | `"md"` | No | 字段之间的纵向间距。 |

#### Notes

- 子控件显式传入 size 时可覆盖表单上下文尺寸。
- 在窄屏（<=560px）下水平布局自动折回上下堆叠。

#### Related

FormRow (`form-row`), Field (`field`), Stack (`stack`), Inline (`inline`)

### FormRow (`form-row`)

ID: `form-row` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/form-row

多列表单等宽网格行容器。

用于在同一行整齐排布多个表单字段，支持固定 2/3/4 列或自适应列宽，并在窄屏自动折叠为单列。

#### Import

```tsx
import { FormRow } from "@selfui/core";
```

#### Usage

```tsx
<FormRow columns={2} gap="md">
  <Field label="姓氏"><Input /></Field>
  <Field label="名字"><Input /></Field>
</FormRow>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `columns` | `2 \| 3 \| 4 \| "auto"` | `2` | No | 桌面端列数。 |
| `gap` | `"sm" \| "md" \| "lg"` | `"md"` | No | 网格列与行间距。 |

#### Notes

- 配合 Form 使用可自动继承统一尺寸与标签宽度。
- 屏幕宽度 <=640px 时自动收敛为单列。

#### Related

Form (`form`), Stack (`stack`), Inline (`inline`)

### Stack (`stack`)

ID: `stack` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/stack

基于设计间距 Token 的纵向节奏容器。

用显式 gap/align/justify 语义属性替代随手手写的 Flex 间距，保持页面纵向节奏一致。

#### Import

```tsx
import { Stack } from "@selfui/core";
```

#### Usage

```tsx
<Stack gap="md">
  <Card title="标题">内容一</Card>
  <Card title="说明">内容二</Card>
</Stack>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `gap` | `"xxs" \| "xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"md"` | No | 子项纵向间距档位。 |
| `align` | `"start" \| "center" \| "end" \| "stretch"` | `"stretch"` | No | 交叉轴对齐方式。 |
| `justify` | `"start" \| "center" \| "end" \| "between"` | - | No | 主轴对齐方式。 |

#### Notes

- 默认 align 为 stretch，适合卡片内容与表单区块。
- 所有间距均映射到全局 --sf-space-* 变量。

#### Related

Inline (`inline`), Form (`form`), FormRow (`form-row`)

### Inline (`inline`)

ID: `inline` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/inline

保持控件等高对齐的横向排列容器。

适用于工具栏、按钮组与筛选条，提供一致间距与对齐控制，并支持样式检查器自动检测同行高度偏差。

#### Import

```tsx
import { Inline } from "@selfui/core";
```

#### Usage

```tsx
<Inline gap="sm" align="center" wrap>
  <Input placeholder="筛选关键词" />
  <Button variant="primary">搜索</Button>
</Inline>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `gap` | `"xxs" \| "xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"sm"` | No | 子项横向间距档位。 |
| `align` | `"start" \| "center" \| "end" \| "baseline" \| "stretch"` | `"center"` | No | 垂直对齐方式。 |
| `justify` | `"start" \| "center" \| "end" \| "between"` | - | No | 水平对齐方式。 |
| `wrap` | `boolean` | `false` | No | 空间不足时是否允许折行。 |

#### Notes

- 建议内部交互控件统一通过外层 Form 或显式 size 保持等高。
- 对齐检查会在同一行控件高度差超过 2px 时提示警告。

#### Related

Stack (`stack`), FormRow (`form-row`), Button (`button`)

### Presence (`presence`)

ID: `presence` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/presence

声明式进退场过渡容器，销毁前等待动画完成。

封装 usePresence 生命周期，替代硬切显隐的条件渲染；关闭时保留节点直到 CSS 退场动画结束，并支持 onExitComplete 回调与 reduced-motion 即时降级。

#### Import

```tsx
import { Presence } from "@selfui/core";
```

#### Usage

```tsx
<Presence open={visible} motion="slide-up">
  <Card title="面板">带进退场动画的内容</Card>
</Presence>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | Yes | 控制内容是否显示。 |
| `motion` | `"fade" \| "scale" \| "slide-up" \| "slide-down" \| "slide-left" \| "slide-right" \| "none"` | `"fade"` | No | 预设进退场动画类型。 |
| `keepMounted` | `boolean` | `false` | No | 关闭完成后是否保留隐藏 DOM 节点。 |
| `fallbackMs` | `number` | `300` | No | 未触发动画结束事件时的兜底卸载延时（ms）。 |
| `onExitComplete` | `() => void` | - | No | 退场完全结束并隐藏/卸载后的回调。 |

#### Notes

- 退场期间自动标记 aria-hidden 与 inert，避免隐藏内容被聚焦。
- 在 prefers-reduced-motion 或 data-motion="off" 下立即完成状态切换。

#### Related

CollapseTransition (`collapse-transition`), Dialog (`dialog`)

### CollapseTransition (`collapse-transition`)

ID: `collapse-transition` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/collapse-transition

平滑展开与收起高度的声明式容器。

基于 CSS grid-template-rows 过渡与 useCollapseMotion 实现无需硬编码 max-height 的平滑展开/收起动效。

#### Import

```tsx
import { CollapseTransition } from "@selfui/core";
```

#### Usage

```tsx
<CollapseTransition open={expanded}>
  <Card title="详情">可平滑折叠的详情区域</Card>
</CollapseTransition>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `open` | `boolean` | - | Yes | 控制折叠区域是否展开。 |
| `className` | `string` | - | No | 附加在折叠外层容器的类名。 |
| `children` | `ReactNode` | - | Yes | 待展开或收起的内容。 |

#### Notes

- 收起完成后节点自动卸载，避免多余 DOM 占用。
- 在 reduced-motion 模式下禁用高度过渡。

#### Related

Presence (`presence`), Disclosure (`disclosure`)

### Affix (`affix`)

ID: `affix` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/affix

让文档标题在滚动时保持可见。

让文档标题在滚动时保持可见。

#### Import

```tsx
import { Affix } from "@selfui/core";
```

#### Usage

```tsx
<Affix top={0}>文档</Affix>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `top` | `number / string` | - | No | 让文档标题在滚动时保持可见。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Autocomplete (`autocomplete`)

ID: `autocomplete` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/autocomplete

根据输入筛选可选团队。

根据输入筛选可选团队。

#### Import

```tsx
import { Autocomplete } from "@selfui/core";
```

#### Usage

```tsx
<Autocomplete label="团队" options={teams} value={query} onValueChange={setQuery} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `AutocompleteOption[]` | - | No | 根据输入筛选可选团队。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### CodeEditor (`code-editor`)

ID: `code-editor` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/code-editor

以等宽字体编辑多行源码。

以等宽字体编辑多行源码。

#### Import

```tsx
import { CodeEditor } from "@selfui/core";
```

#### Usage

```tsx
<CodeEditor aria-label="代码" rows={6} defaultValue={source} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `rows` | `number` | - | No | 以等宽字体编辑多行源码。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Collapse (`collapse`)

ID: `collapse` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/collapse

展开或折叠多段说明。

展开或折叠多段说明。

#### Import

```tsx
import { Collapse } from "@selfui/core";
```

#### Usage

```tsx
<Collapse items={sections} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `CollapseItem[]` | - | No | 展开或折叠多段说明。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ColorSwatchGroup (`color-swatch-group`)

ID: `color-swatch-group` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/color-swatch-group

用色样选择标记颜色。

用色样选择标记颜色。

#### Import

```tsx
import { ColorSwatchGroup } from "@selfui/core";
```

#### Usage

```tsx
<ColorSwatchGroup options={colors} value={color} onValueChange={setColor} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `ColorSwatchOption[]` | - | No | 用色样选择标记颜色。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### DataTable (`data-table`)

ID: `data-table` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/data-table

把行数据按列定义渲染成表格。

把行数据按列定义渲染成表格。

#### Import

```tsx
import { DataTable } from "@selfui/core";
```

#### Usage

```tsx
<DataTable aria-label="文档" columns={columns} rows={records} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `columns` | `DataTableColumn<T>[]` | - | No | 把行数据按列定义渲染成表格。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Disclosure (`disclosure`)

ID: `disclosure` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/disclosure

按需展开一段补充说明。

按需展开一段补充说明。

#### Import

```tsx
import { Disclosure } from "@selfui/core";
```

#### Usage

```tsx
<Disclosure summary="说明">发布说明</Disclosure>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `summary` | `ReactNode` | - | No | 按需展开一段补充说明。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### FeedbackProvider (`feedback-provider`)

ID: `feedback-provider` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/feedback-provider

分别叠加消息和通知，按顺序处理确认。

分别叠加消息和通知，按顺序处理确认。

#### Import

```tsx
import { FeedbackProvider } from "@selfui/core";
```

#### Usage

```tsx
<FeedbackProvider><Workspace /></FeedbackProvider>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 分别叠加消息和通知，按顺序处理确认。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### FileDropzone (`file-dropzone`)

ID: `file-dropzone` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/file-dropzone

通过拖放或选择接收文件。

通过拖放或选择接收文件。

#### Import

```tsx
import { FileDropzone } from "@selfui/core";
```

#### Usage

```tsx
<FileDropzone label="选择文档" onFiles={setFiles} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onFiles` | `(files: File[]) => void` | - | No | 通过拖放或选择接收文件。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### FilePicker (`file-picker`)

ID: `file-picker` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/file-picker

打开宿主授权的文档选择器。

打开宿主授权的文档选择器。

#### Import

```tsx
import { FilePicker } from "@selfui/core";
```

#### Usage

```tsx
<FilePicker label="选择文档" onFiles={setFiles} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onFiles` | `(files: File[]) => void` | - | No | 打开宿主授权的文档选择器。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### GradientText (`gradient-text`)

ID: `gradient-text` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/gradient-text

用主题渐变突出一段文字。

用主题渐变突出一段文字。

#### Import

```tsx
import { GradientText } from "@selfui/core";
```

#### Usage

```tsx
<GradientText>工作区指南</GradientText>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 用主题渐变突出一段文字。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Icon (`icon`)

ID: `icon` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/icon

给图形提供统一尺寸和可访问名称。

给图形提供统一尺寸和可访问名称。

#### Import

```tsx
import { Icon } from "@selfui/core";
```

#### Usage

```tsx
<Icon label="收藏">★</Icon>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 给图形提供统一尺寸和可访问名称。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ImageViewer (`image-viewer`)

ID: `image-viewer` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/image-viewer

查看大图并返回原来的内容。

查看大图并返回原来的内容。

#### Import

```tsx
import { ImageViewer } from "@selfui/core";
```

#### Usage

```tsx
<ImageViewer images={covers} open={open} onOpenChange={setOpen} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `images` | `ViewerImage[]` | - | No | 查看大图并返回原来的内容。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### InfiniteList (`infinite-list`)

ID: `infinite-list` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/infinite-list

展示一段可继续加载的列表。

展示一段可继续加载的列表。

#### Import

```tsx
import { InfiniteList } from "@selfui/core";
```

#### Usage

```tsx
<InfiniteList onLoadMore={next} hasMore={hasMore}>{rows}</InfiniteList>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onLoadMore` | `() => void` | - | No | 展示一段可继续加载的列表。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### InlineAlert (`inline-alert`)

ID: `inline-alert` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/inline-alert

在操作附近显示需要关注的信息。

在操作附近显示需要关注的信息。

#### Import

```tsx
import { InlineAlert } from "@selfui/core";
```

#### Usage

```tsx
<InlineAlert tone="warning">请核对清单。</InlineAlert>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `tone` | `FeedbackTone` | - | No | 在操作附近显示需要关注的信息。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### NumberField (`number-field`)

ID: `number-field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/number-field

在可选上下界之间编辑数值。

在可选上下界之间编辑数值。

#### Import

```tsx
import { NumberField } from "@selfui/core";
```

#### Usage

```tsx
<NumberField aria-label="条数" min={0} max={100} value={count} onValueChange={setCount} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `onValueChange` | `(value: number \| null) => void` | - | No | 在可选上下界之间编辑数值。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### PageLoading (`page-loading`)

ID: `page-loading` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/page-loading

用有名称的进度状态替代尚未就绪的页面。

用有名称的进度状态替代尚未就绪的页面。

#### Import

```tsx
import { PageLoading } from "@selfui/core";
```

#### Usage

```tsx
<PageLoading label="正在加载文档" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 用有名称的进度状态替代尚未就绪的页面。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Popover (`popover`)

ID: `popover` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/popover

在触发控件旁显示补充内容。

在触发控件旁显示补充内容。

#### Import

```tsx
import { Popover } from "@selfui/core";
```

#### Usage

```tsx
<Popover trigger={<Button>详情</Button>}>文档说明</Popover>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `trigger` | `ReactElement` | - | No | 在触发控件旁显示补充内容。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### RadioGroup (`radio-group`)

ID: `radio-group` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/radio-group

从互斥选项中选择一个值。

从互斥选项中选择一个值。

#### Import

```tsx
import { RadioGroup } from "@selfui/core";
```

#### Usage

```tsx
<RadioGroup label="团队" options={teams} value={team} onValueChange={setTeam} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `options` | `RadioOption[]` | - | No | 从互斥选项中选择一个值。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ResultState (`result-state`)

ID: `result-state` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/result-state

展示操作结果和后续动作。

展示操作结果和后续动作。

#### Import

```tsx
import { ResultState } from "@selfui/core";
```

#### Usage

```tsx
<ResultState status="success" title="核对完成" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | - | No | 展示操作结果和后续动作。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### SelectedFiles (`selected-files`)

ID: `selected-files` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/selected-files

显示已选文件并允许逐项移除。

显示已选文件并允许逐项移除。

#### Import

```tsx
import { SelectedFiles } from "@selfui/core";
```

#### Usage

```tsx
<SelectedFiles files={files} onRemove={remove} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `files` | `File[]` | - | No | 显示已选文件并允许逐项移除。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Skeleton (`skeleton`)

ID: `skeleton` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/skeleton

在真实内容出现前保留占位尺寸。

在真实内容出现前保留占位尺寸。

#### Import

```tsx
import { Skeleton } from "@selfui/core";
```

#### Usage

```tsx
<Skeleton width={180} height={18} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `width` | `number / string` | - | No | 在真实内容出现前保留占位尺寸。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Slider (`slider`)

ID: `slider` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/slider

通过滑块调整一个有界数值。

通过滑块调整一个有界数值。

#### Import

```tsx
import { Slider } from "@selfui/core";
```

#### Usage

```tsx
<Slider label="不透明度" value={opacity} onValueChange={setOpacity} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `number` | - | No | 通过滑块调整一个有界数值。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Spinner (`spinner`)

ID: `spinner` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/spinner

提示一个仍在进行的操作。

提示一个仍在进行的操作。

#### Import

```tsx
import { Spinner } from "@selfui/core";
```

#### Usage

```tsx
<Spinner label="正在同步" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 提示一个仍在进行的操作。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Surface (`surface`)

ID: `surface` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/surface

用主题背景与内边距组合内容。

用主题背景与内边距组合内容。

#### Import

```tsx
import { Surface } from "@selfui/core";
```

#### Usage

```tsx
<Surface tone="muted">工作区指南</Surface>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 用主题背景与内边距组合内容。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### TagInput (`tag-input`)

ID: `tag-input` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/tag-input

添加和移除一组标签。

添加和移除一组标签。

#### Import

```tsx
import { TagInput } from "@selfui/core";
```

#### Usage

```tsx
<TagInput label="标签" value={tags} onValueChange={setTags} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string[]` | - | No | 添加和移除一组标签。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### TextField (`text-field`)

ID: `text-field` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/text-field

把标签、提示和错误与文本输入关联。

把标签、提示和错误与文本输入关联。

#### Import

```tsx
import { TextField } from "@selfui/core";
```

#### Usage

```tsx
<TextField label="文档标题" placeholder="输入标题" />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `label` | `string` | - | No | 把标签、提示和错误与文本输入关联。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ThemeModeButton (`theme-mode-button`)

ID: `theme-mode-button` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/theme-mode-button

切换宿主控制的明暗状态。

切换宿主控制的明暗状态。

#### Import

```tsx
import { ThemeModeButton } from "@selfui/core";
```

#### Usage

```tsx
<ThemeModeButton dark={dark} onToggle={toggle} />
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `dark` | `boolean` | - | No | 切换宿主控制的明暗状态。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### ToastProvider (`toast-provider`)

ID: `toast-provider` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/toast-provider

在局部上下文中显示可被替换的短提示。

在局部上下文中显示可被替换的短提示。

#### Import

```tsx
import { ToastProvider } from "@selfui/core";
```

#### Usage

```tsx
<ToastProvider><Workspace /></ToastProvider>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | - | No | 在局部上下文中显示可被替换的短提示。 |

#### Notes

- 示例使用本地数据，不连接业务服务。

### Tooltip (`tooltip`)

ID: `tooltip` · Kind: `component` · Package: `@selfui/core` · Docs: https://selfui.shenmo.club/#/public/components/tooltip

在悬停、聚焦或长按时提供说明。

在悬停、聚焦或长按时提供说明。

#### Import

```tsx
import { Tooltip } from "@selfui/core";
```

#### Usage

```tsx
<Tooltip content="本地保存"><Button>保存</Button></Tooltip>
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `content` | `ReactNode` | - | No | 在悬停、聚焦或长按时提供说明。 |

#### Notes

- 示例使用本地数据，不连接业务服务。
