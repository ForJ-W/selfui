import type { ComponentDoc } from "./types";

export const coreDataDocs: ComponentDoc[] = [
  {
    id: "page-transition",
    name: "PageTransition",
    category: "core",
    kind: "component",
    summary: "为页面、路由和步骤切换提供一致的进入动画。",
    description:
      "transitionKey 变化时会重新挂载内容并播放入场动画；支持前进与返回方向，并自动尊重系统减少动态效果设置。",
    importStatement: 'import { PageTransition } from "@selfui/core";',
    usage: `<PageTransition transitionKey={routeKey} direction="forward">
  <YourPage />
</PageTransition>`,
    api: [
      {
        name: "transitionKey",
        type: "string",
        required: true,
        description: "当前页面或步骤的唯一键；变化时播放入场动画。",
      },
      {
        name: "direction",
        type: '"forward" | "backward"',
        defaultValue: '"forward"',
        description: "选择从左向右进入还是从右向左进入。",
      },
      {
        name: "className",
        type: "string",
        description: "宿主布局类名，动画类会自动合并。",
      },
    ],
    notes: [
      "只负责视觉过渡，不改变路由或焦点管理。",
      "系统启用 prefers-reduced-motion 时会自动关闭动画。",
    ],
  },
  {
    id: "scroll-area",
    name: "ScrollArea",
    category: "core",
    kind: "component",
    summary: "统一的可聚焦滚动容器，使用贴边渐隐、按需显示的滚动条。",
    description:
      "封装纵向、横向和双向滚动，保留原生滚轮与键盘行为。半透明颜色从右边或底边向内容和两端晕开；滚动、指针进入或键盘聚焦时显示。",
    importStatement: 'import { ScrollArea } from "@selfui/core";',
    usage: `<ScrollArea axis="vertical" aria-label="成员列表">
  <MemberList />
</ScrollArea>`,
    api: [
      {
        name: "axis",
        type: '"vertical" | "horizontal" | "both"',
        defaultValue: '"vertical"',
        description: "限制滚动方向。",
      },
      {
        name: "tabIndex",
        type: "number",
        defaultValue: "0",
        description: "键盘聚焦顺序；传入 -1 可让内部控件独占焦点。",
      },
      {
        name: "className",
        type: "string",
        description: "宿主尺寸、内边距和布局类名。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "滚动区域内容，原生滚轮与键盘滚动保持不变。",
      },
    ],
    notes: [
      "无可见轨道；滑块按可见内容比例伸缩，悬停和拖动时加深但不加宽。",
      "覆盖式滚动条不占用内容空间，内容没有溢出时不显示。",
      "触屏和强制色彩模式保留系统原生滚动行为。",
      "嵌套区域到顶、到底或当前方向没有溢出时，继续滚动会交给外层，无需移开鼠标。",
    ],
  },
  {
    id: "key-value",
    name: "KeyValue",
    category: "core",
    kind: "component",
    summary: "以定义列表展示只读属性。",
    description: "使用语义化 dl/dt/dd 构建，适合详情抽屉、摘要和配置核对。",
    importStatement: 'import { KeyValue, Badge } from "@selfui/core";',
    usage: `<KeyValue items={[
  { label: "状态", value: <Badge tone="success">正常</Badge> },
  { label: "地区", value: "上海" },
]} />`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "items",
        type: "{ label: string; value: ReactNode }[]",
        required: true,
        description: "属性行。",
      },
    ],
    notes: ["label 同时作为 React key，调用方应保证唯一。"],
  },
  {
    id: "copy-value",
    name: "CopyValue",
    category: "core",
    kind: "component",
    summary: "展示可复制值并反馈成功或权限失败。",
    description:
      "支持完整可复制值、secret 强调样式、多行代码和独立复制按钮；独立按钮适合放在自定义代码标题栏中。",
    importStatement: 'import { CopyValue } from "@selfui/core";',
    usage: `<CopyValue value="https://example.com" label="复制链接" />
<CopyValue secret value="ONE_TIME_TOKEN" />
<CopyValue multiline value={cssSnippet} label="复制 CSS" />
<CopyValue display="action" value={tsxSnippet} label="复制代码" />`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "需要复制的文本。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"复制"',
        description: "复制按钮可访问名称。",
      },
      {
        name: "secret",
        type: "boolean",
        defaultValue: "false",
        description: "使用一次性敏感值强调样式。",
      },
      {
        name: "multiline",
        type: "boolean",
        defaultValue: "false",
        description: "启用可滚动多行代码布局，并将复制按钮固定在右上角。",
      },
      {
        name: "display",
        type: '"field" | "action"',
        defaultValue: '"field"',
        description: "完整值模式或只显示复制按钮。",
      },
    ],
    notes: [
      "依赖 Clipboard API；失败时显示可操作错误。",
      "值使用 user-select: all，便于手动复制。",
      "多行模式可通过 --ui-copy-max-height 控制滚动区域高度。",
    ],
  },
  {
    id: "card",
    name: "Card",
    category: "core",
    kind: "component",
    summary: "承载标题、标签、状态、正文和操作的通用内容卡片。",
    description:
      "用语义化 article、header、footer 组织一组相关信息；操作区和标签自适应换行，尺寸与 SelfUI 控件保持同一节奏。",
    importStatement: 'import { Card, Badge, Button, Tag } from "@selfui/core";',
    usage: `<Card
  title="生产环境"
  description="Asia / Shanghai"
  status={<Badge tone="success" dot>运行中</Badge>}
  tags={<><Tag size="small">API</Tag><Tag size="small">v2</Tag></>}
  actions={<Button size="small">查看</Button>}
  footer="最近更新于 2 分钟前"
>
  资源摘要或自定义内容
</Card>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "标题、间距和正文密度。",
      },
      {
        name: "title",
        type: "ReactNode",
        required: true,
        description: "卡片主标题。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "标题下方的补充说明。",
      },
      {
        name: "status",
        type: "ReactNode",
        description: "与标题同排的状态信息，通常使用 Badge。",
      },
      {
        name: "tags",
        type: "ReactNode",
        description: "标题下方的标签区。",
      },
      {
        name: "actions",
        type: "ReactNode",
        description: "卡片右上角操作区。",
      },
      {
        name: "footer",
        type: "ReactNode",
        description: "固定在正文之后的底部信息。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "卡片正文。",
      },
    ],
    notes: [
      "status 与 tags 只负责布局，状态文本和语义色仍由 Badge 或调用方提供。",
      "操作按钮建议使用 small 尺寸，避免卡片标题被挤压。",
    ],
  },
  {
    id: "resource-list",
    name: "ResourceList",
    category: "core",
    kind: "component",
    summary: "用一致卡片结构呈现资源集合，并支持网格、列表和响应式布局。",
    description:
      "资源项复用 Card 的标题、说明、标签、状态、操作和页脚能力；网格模式在窄屏自动减少列数，列表模式始终单列。",
    importStatement:
      'import { ResourceList, Badge, Button } from "@selfui/core";',
    usage: `<ResourceList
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
/>`,
    api: [
      {
        name: "items",
        type: "ResourceListItem[]",
        required: true,
        description:
          "资源集合；每项支持标题、说明、标签、状态、操作、页脚和正文。",
      },
      {
        name: "layout",
        type: '"grid" | "list"',
        defaultValue: '"grid"',
        description: "卡片网格或单列资源列表。",
      },
      {
        name: "columns",
        type: "1 | 2 | 3",
        defaultValue: "3",
        description: "宽屏下最多显示的网格列数。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "传给每张卡片的尺寸。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"资源列表"',
        description: "列表的可访问名称。",
      },
      {
        name: "empty",
        type: "ReactNode",
        description: "空集合时显示的内容。",
      },
    ],
    notes: [
      "组件只负责布局，不负责分页、筛选、排序或数据请求。",
      "缺少 empty 时，空集合不渲染列表容器。",
    ],
  },
  {
    id: "capability-status-list",
    name: "CapabilityStatusList",
    category: "core",
    kind: "component",
    summary: "用紧凑列表展示多项能力的可用状态与探测说明。",
    description:
      "状态映射为正常、降级或不可用，并通过语义 Badge 与文字共同表达；未知状态保留原值，中性显示。",
    importStatement: 'import { CapabilityStatusList } from "@selfui/core";',
    usage: `<CapabilityStatusList
  label="运行能力"
  items={[
    { name: "runtime:docker", status: "OK" },
    { name: "network:bridge", status: "DEGRADED", detail: "已回退到默认网络。" },
    { name: "transport:secure-tunnel", status: "UNAVAILABLE" },
  ]}
/>`,
    api: [
      {
        name: "items",
        type: "readonly CapabilityStatusItem[]",
        required: true,
        description:
          "按需传入能力名称、状态和可选详情；支持 OK、DEGRADED、UNAVAILABLE 及未知状态。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"能力状态"',
        description: "能力列表的可访问名称。",
      },
      {
        name: "statusLabels",
        type: "Partial<Record<CapabilityStatus, string>>",
        description: "覆盖已知状态的显示文字，不改变对应语义色。",
      },
      {
        name: "empty",
        type: "ReactNode",
        defaultValue: '"暂无能力信息"',
        description: "能力列表为空时显示的状态内容。",
      },
      {
        name: "className",
        type: "string",
        description: "附加到列表容器的样式类。",
      },
    ],
    notes: [
      "状态始终显示文字，不依赖颜色单独传达含义。",
      "detail 作为次级文本显示，不使用警告框样式。",
    ],
  },
  {
    id: "statistic",
    name: "Statistic",
    category: "core",
    kind: "component",
    summary: "展示概览指标、单位、趋势和补充说明。",
    description:
      "适合工作区概览、容量摘要和部署统计；数值保留 tabular-nums，趋势颜色只是辅助，文本本身仍表达含义。",
    importStatement: 'import { Statistic } from "@selfui/core";',
    usage: `<Statistic
  label="活跃成员"
  value="24"
  unit="人"
  trend="+3"
  trendTone="success"
  hint="较上周"
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "指标名称，同时作为区域可访问名称。",
      },
      {
        name: "value",
        type: "ReactNode",
        required: true,
        description: "主要数值或文本。",
      },
      {
        name: "unit",
        type: "string",
        description: "数值单位。",
      },
      {
        name: "trend",
        type: "ReactNode",
        description: "变化值或趋势说明。",
      },
      {
        name: "trendTone",
        type: "Tone",
        defaultValue: '"neutral"',
        description: "趋势语义色。",
      },
      {
        name: "hint",
        type: "ReactNode",
        description: "补充时间范围或统计口径。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "可选图标，仅作视觉辅助。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "内边距和字号。",
      },
    ],
    notes: [
      "trend 必须包含可读文字，不要仅依赖颜色表达涨跌。",
      "组件不自动格式化数字；百分比、货币和时间范围由调用方传入。",
    ],
  },
  {
    id: "timeline",
    name: "Timeline",
    category: "core",
    kind: "component",
    summary: "展示部署步骤、处理进度和历史记录。",
    description:
      "有序列表按 complete、active、pending、error 四种状态渲染标记和连接线；状态文本包含在列表项的可访问内容中。",
    importStatement: 'import { Timeline, Button } from "@selfui/core";',
    usage: `<Timeline
  label="部署历史"
  items={[
    { id: "build", title: "构建镜像", time: "10:20", state: "complete" },
    { id: "deploy", title: "发布到生产", time: "10:24", state: "active" },
    { id: "verify", title: "健康检查", state: "pending" },
  ]}
/>`,
    api: [
      {
        name: "items",
        type: "TimelineItem[]",
        required: true,
        description: "标题、说明、时间、状态、图标和操作。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"时间线"',
        description: "有序列表的可访问名称。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "标记和内容密度。",
      },
      {
        name: "item.state",
        type: '"complete" | "active" | "pending" | "error"',
        defaultValue: '"pending"',
        description: "步骤状态；状态文本会提供给辅助技术。",
      },
    ],
    notes: [
      "颜色不是唯一状态提示，每种状态都带隐藏文本。",
      "历史记录较多时应由宿主做分页或滚动，不要在时间线内部暗藏无限列表。",
    ],
  },
  {
    id: "progress",
    name: "Progress",
    category: "core",
    kind: "component",
    summary: "展示确定进度的完成百分比。",
    description:
      "使用 progressbar 语义声明当前值、最大值和可访问值文本；视觉轨道不接收交互。",
    importStatement: 'import { Progress } from "@selfui/core";',
    usage: `<Progress
  label="上传进度"
  value={72}
  max={100}
  valueText="72%"
  tone="success"
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "进度条的可访问名称。",
      },
      {
        name: "value",
        type: "number",
        required: true,
        description: "当前值；自动限制在 0 到 max 之间。",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "最大值。",
      },
      {
        name: "valueText",
        type: "string",
        description: "可见值及 aria-valuetext；默认显示百分比。",
      },
      {
        name: "tone",
        type: "Tone",
        defaultValue: '"info"',
        description: "进度语义色。",
      },
      {
        name: "showValue",
        type: "boolean",
        defaultValue: "true",
        description: "是否显示右对齐数值。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "轨道高度和文字尺寸。",
      },
    ],
    notes: [
      "确定进度使用 Progress；无法预估百分比的任务使用 loading 状态。",
      "aria-valuetext 会同步采用 valueText，便于表达“2 / 5 项”等单位。",
    ],
  },
  {
    id: "meter",
    name: "Meter",
    category: "core",
    kind: "component",
    summary: "展示 CPU、内存和存储等容量使用量。",
    description:
      "接收已用量、总量、单位和格式化函数，使用 meter 语义输出精确的 aria-valuenow、aria-valuemax 与 aria-valuetext。",
    importStatement: 'import { Meter } from "@selfui/core";',
    usage: `<Meter
  label="内存"
  used={6.4}
  total={16}
  unit=" GB"
  tone="warning"
  formatValue={(value) => value.toFixed(1)}
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "容量指标的可访问名称。",
      },
      {
        name: "used",
        type: "number",
        required: true,
        description: "已使用量，自动限制在 0 到 total 之间。",
      },
      {
        name: "total",
        type: "number",
        required: true,
        description: "总容量。",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '""',
        description: "追加在已用量和总量后的单位。",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        defaultValue: "String",
        description: "控制可见值和 aria-valuetext 的数字格式。",
      },
      {
        name: "tone",
        type: "Tone",
        defaultValue: '"info"',
        description: "容量状态语义色。",
      },
      {
        name: "showValue",
        type: "boolean",
        defaultValue: "true",
        description: "是否显示“已用 / 总量”。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "轨道高度和文字尺寸。",
      },
    ],
    notes: [
      "Meter 表达静态容量或占用范围，不表示任务完成进度。",
      "单位文本同时出现在 aria-valuetext 中，屏幕阅读器无需自行猜测。",
    ],
  },
  {
    id: "code-block",
    name: "CodeBlock",
    category: "core",
    kind: "component",
    summary: "带文件名、语言、换行、复制、下载和自定义操作的代码块。",
    description:
      "代码以原始字符串渲染和操作；换行开关只改变展示方式，不会改变复制或下载内容。下载使用 Blob，并在文件名缺失时根据语言生成安全扩展名。",
    importStatement: 'import { CodeBlock, Button } from "@selfui/core";',
    usage: `<CodeBlock
  filename="src/example.tsx"
  language="tsx"
  code={source}
  actions={<Button size="small" variant="ghost">在编辑器中打开</Button>}
/>`,
    api: [
      {
        name: "code",
        type: "string",
        required: true,
        description: "完整原文；复制和下载始终使用这一字符串。",
      },
      {
        name: "filename",
        type: "string",
        description: "标题栏文件名，同时作为默认下载文件名的基础。",
      },
      {
        name: "language",
        type: "string",
        description: "标题栏语言标签，并用于无文件名时的默认扩展名。",
      },
      {
        name: "wrap",
        type: "boolean",
        defaultValue: "false",
        description: "自动换行的初始状态；组件内仍可手动切换。",
      },
      {
        name: "downloadFilename",
        type: "string",
        description: "显式指定下载文件名，优先于 filename。",
      },
      {
        name: "actions",
        type: "ReactNode",
        description: "放在内置复制、换行和下载按钮之前的自定义操作区。",
      },
      {
        name: "variant",
        type: '"panel" | "snippet"',
        defaultValue: '"panel"',
        description: "snippet 为正文内的单行语言工具栏，窄容器为 44px；默认只提供复制与宽视图换行，不自动提供下载。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "标题栏和代码字号。",
      },
    ],
    notes: [
      "自动换行只影响 pre 的 white-space，不修改原始字符串。",
      "代码区到达滚动边界或不需要纵向滚动时，滚轮会继续滚动外层页面。",
      "复制失败会立即清除旧的成功标记并显示可操作错误。",
      "下载按钮使用文件名 basename，避免路径字符进入下载名称。",
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    category: "core",
    kind: "component",
    summary: "安全加载头像，并在失败时稳定回退首字符。",
    description:
      "只接受 HTTPS、根路径或同主机 HTTP 开发地址；拒绝凭据、反斜杠和空白字符。图片失败后显示 Unicode 首字符。",
    importStatement: 'import { Avatar, avatarSource } from "@selfui/core";',
    usage: `const safeSrc = avatarSource(user.avatarUrl);

<Avatar name="张三" />
<Avatar name="Example" src={safeSrc} />`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "name",
        type: "string",
        required: true,
        description: "头像替代文本和回退字符来源。",
      },
      {
        name: "src",
        type: "string",
        description: "经过安全过滤的图片地址。",
      },
      {
        name: "className",
        type: "string",
        description: "用于宿主尺寸或布局覆盖。",
      },
      {
        name: "avatarSource(value)",
        type: "(value?: string) => string | undefined",
        description: "在提交或渲染前验证并规范化头像地址。",
      },
    ],
    notes: [
      "图片使用 referrerPolicy=no-referrer 和 async decoding。",
      "avatarSource 可用于在提交前验证头像 URL。",
    ],
  },
  {
    id: "toast",
    name: "ToastProvider / useToast",
    category: "core",
    kind: "hook",
    summary: "轻量反馈，不打断当前上下文。",
    description:
      "ToastProvider 维护单个短消息，useToast 返回 show(message) 函数。3.8 秒后自动消失，并使用 polite live region。",
    importStatement: 'import { ToastProvider, useToast } from "@selfui/core";',
    usage: `<ToastProvider>
  <App />
</ToastProvider>

const toast = useToast();
toast("已保存");`,
    api: [
      {
        name: "ToastProvider.children",
        type: "ReactNode",
        required: true,
        description: "需要提供 Toast 上下文的应用。",
      },
      {
        name: "useToast()",
        type: "(message: string) => void",
        description: "显示一条短消息。",
      },
    ],
    notes: [
      "适合成功反馈，不替代需要用户处理的错误。",
      "同一时刻只显示一条消息，新消息会重置计时。",
    ],
  },
  {
    id: "use-field-id",
    name: "useFieldId",
    category: "core",
    kind: "hook",
    summary: "生成稳定、无冒号前缀的表单控件 ID。",
    description:
      "封装 React useId 并替换冒号，便于作为 htmlFor、aria-describedby 和 DOM 查询键。",
    importStatement: 'import { useFieldId } from "@selfui/core";',
    usage: `const id = useFieldId("email");
<Field label="邮箱" htmlFor={id}>
  <Input id={id} />
</Field>`,
    api: [
      {
        name: "prefix",
        type: "string",
        required: true,
        description: "可读 ID 前缀。",
      },
    ],
    notes: [
      "同一渲染树中生成结果稳定。",
      "不要用随机数替代，以免 hydration 不一致。",
    ],
  },
  {
    id: "cn",
    name: "cn",
    category: "core",
    kind: "utility",
    summary: "合并条件类名并消除 Tailwind 冲突。",
    description:
      "组合 clsx 与 tailwind-merge；用于组件内部 className 覆盖和条件状态。",
    importStatement: 'import { cn } from "@selfui/core";',
    usage: `<div className={cn("base", active && "is-active", className)} />`,
    api: [
      {
        name: "inputs",
        type: "ClassValue[]",
        required: true,
        description: "字符串、数组、对象和条件值。",
      },
    ],
    notes: ["后出现的 Tailwind 工具类会覆盖前一个冲突类。"],
  },
];
