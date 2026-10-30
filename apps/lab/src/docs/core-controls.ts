import type { ComponentDoc } from "./types";

export const coreControlDocs: ComponentDoc[] = [
  {
    id: "checkbox",
    name: "Checkbox",
    category: "core",
    kind: "component",
    summary: "带统一触点和可访问标签的复选框。",
    description:
      "支持 checked、defaultChecked、onChange、disabled 和 indeterminate 状态。",
    importStatement: 'import { Checkbox } from "@selfui/core";',
    usage: `<label className="setting-row">
  <Checkbox label="启用通知" defaultChecked />
  <span>启用通知</span>
</label>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "label",
        type: "string",
        required: true,
        description: "复选框的可访问名称。",
      },
      {
        name: "indeterminate",
        type: "boolean",
        defaultValue: "false",
        description: "批量选择中的半选状态。",
      },
      {
        name: "checked / defaultChecked / onChange",
        type: "原生属性",
        description: "受控或非受控选择。",
      },
    ],
    notes: [
      "桌面视觉控件较小，实际 label 触点保持至少 44px。",
      "indeterminate 只影响 DOM 属性，不改变 checked 值。",
    ],
  },
  {
    id: "checkbox-field",
    name: "CheckboxField",
    category: "core",
    kind: "component",
    summary: "把复选框、可见标题、说明和错误提示封装成可访问字段。",
    description:
      "可见 label 与原生 checkbox 保持关联，description 和 error 自动进入 aria-describedby；错误状态同时设置 aria-invalid。",
    importStatement: 'import { CheckboxField } from "@selfui/core";',
    usage: `<CheckboxField
  label="启用通知"
  description="只在安全事件发生时发送邮件。"
  error={error}
  checked={enabled}
  onChange={(event) => setEnabled(event.target.checked)}
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "可见标题和可访问名称。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "字段说明，自动关联到复选框。",
      },
      {
        name: "error",
        type: "ReactNode",
        description: "错误提示，自动关联并设置 aria-invalid。",
      },
      {
        name: "indeterminate",
        type: "boolean",
        defaultValue: "false",
        description: "批量选择中的半选状态。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "复选框触点和文字尺寸。",
      },
      {
        name: "checked / defaultChecked / onChange",
        type: "原生属性",
        description: "受控或非受控选择。",
      },
    ],
    notes: [
      "不要再用外层 label 包住 CheckboxField，组件内部已经包含点击标签。",
      "description 和 error 同时存在时都会提供给辅助技术。",
    ],
  },
  {
    id: "checkbox-group",
    name: "CheckboxGroup",
    category: "core",
    kind: "component",
    summary: "用 fieldset 和 legend 封装多选选项、说明与错误。",
    description:
      "支持受控和非受控值、横向或纵向布局、统一禁用、必填标记以及每项独立说明和禁用状态。",
    importStatement: 'import { CheckboxGroup } from "@selfui/core";',
    usage: `<CheckboxGroup
  label="通知方式"
  description="可以选择多种渠道。"
  value={channels}
  onChange={setChannels}
  options={[
    { value: "email", label: "邮件" },
    { value: "webhook", label: "Webhook", description: "推送到自定义地址" },
  ]}
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "fieldset 的 legend 内容。",
      },
      {
        name: "options",
        type: "CheckboxGroupOption[]",
        required: true,
        description: "value、label、description 和 disabled。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "组的补充说明。",
      },
      {
        name: "error",
        type: "ReactNode",
        description: "组级错误提示，并设置 aria-invalid。",
      },
      {
        name: "value",
        type: "string[]",
        description: "受控选中值。",
      },
      {
        name: "defaultValue",
        type: "string[]",
        defaultValue: "[]",
        description: "非受控初始值。",
      },
      {
        name: "onChange",
        type: "(value: string[]) => void",
        description: "选中值变化回调。",
      },
      {
        name: "name",
        type: "string",
        description: "原生表单字段名称；缺省时使用组 ID。",
      },
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: "选项排列方向。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "全部选项的尺寸。",
      },
      {
        name: "disabled / required",
        type: "boolean",
        defaultValue: "false",
        description: "统一禁用或标记必填。",
      },
    ],
    notes: [
      "组名使用 fieldset/legend，不把一组复选框伪装成单个 label。",
      "选项的 checked 由组值派生，调用方不要另外维护不一致的每项状态。",
    ],
  },
  {
    id: "switch",
    name: "Switch",
    category: "core",
    kind: "component",
    summary: "用于即时生效设置的二元开关。",
    description:
      "基于原生 checkbox 语义，提供 role=switch、可见标签、键盘焦点和禁用状态。",
    importStatement: 'import { Switch } from "@selfui/core";',
    usage: `<Switch
  label="自动保存"
  defaultChecked
  onChange={(event) => setAutoSave(event.target.checked)}
/>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "label",
        type: "string",
        required: true,
        description: "开关的可见文本和可访问名称。",
      },
      {
        name: "checked / defaultChecked / onChange",
        type: "原生属性",
        description: "受控或非受控开关状态。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "禁用切换，同时保留可读标签。",
      },
    ],
    notes: [
      "设置保存后立即生效时使用 Switch；需要提交表单的独立选择使用 Checkbox。",
      "开关文案说明当前控制的对象，避免只写“开启”或“关闭”。",
    ],
  },
  {
    id: "badge",
    name: "Badge",
    category: "core",
    kind: "component",
    summary: "用语义色和可选圆点表达状态。",
    description:
      "适合状态、分类和轻量计数。状态文本仍然保留，颜色不是唯一信息来源。",
    importStatement: 'import { Badge } from "@selfui/core";',
    usage: `<Badge tone="success" dot>在线</Badge>
<Badge tone="warning">待确认</Badge>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "tone",
        type: '"neutral" | "info" | "success" | "warning" | "danger"',
        defaultValue: '"neutral"',
        description: "语义色。",
      },
      {
        name: "dot",
        type: "boolean",
        defaultValue: "false",
        description: "显示状态圆点。",
      },
    ],
    notes: ["同时提供可读文本，避免把颜色作为唯一状态提示。"],
  },
  {
    id: "tag",
    name: "Tag",
    category: "core",
    kind: "component",
    summary: "用于分类、筛选条件和用户自定义元数据的标签。",
    description:
      "支持语义色、柔和或描边样式、可选图标和可访问的移除操作。只读状态使用 Badge，需要增删或表达分类时使用 Tag。",
    importStatement: 'import { Tag } from "@selfui/core";',
    usage: `<Tag tone="info" onRemove={() => removeTag("typescript")} removeLabel="移除 TypeScript">
  TypeScript
</Tag>
<Tag variant="outline">设计系统</Tag>`,
    api: [
      {
        name: "tone",
        type: '"neutral" | "info" | "success" | "warning" | "danger"',
        defaultValue: '"neutral"',
        description: "标签的语义色。",
      },
      {
        name: "variant",
        type: '"soft" | "outline"',
        defaultValue: '"soft"',
        description: "柔和底色或透明描边样式。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "标签前置的装饰图标，自动从可访问树隐藏。",
      },
      {
        name: "onRemove",
        type: "() => void",
        description: "提供后显示移除按钮。",
      },
      {
        name: "removeLabel",
        type: "string",
        defaultValue: '"移除标签"',
        description: "移除按钮的可访问名称，应包含标签内容。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "降低视觉强调并禁用移除操作。",
      },
    ],
    notes: [
      "Badge 用于只读状态；Tag 用于分类、筛选条件和用户维护的标签。",
      "可移除标签应传入具体 removeLabel，避免多个“移除”按钮难以区分。",
      "不要仅依赖颜色表达含义，标签文字本身应保持可读。",
    ],
  },
  {
    id: "search-field",
    name: "SearchField",
    category: "core",
    kind: "component",
    summary: "带清空操作的受控搜索输入。",
    description: "封装搜索图标、Input 和清空按钮；输入值完全由宿主控制。",
    importStatement: 'import { SearchField } from "@selfui/core";',
    usage: `const [query, setQuery] = useState("");
<SearchField label="搜索成员" value={query} onChange={setQuery} />`,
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
        description: "当前搜索值。",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        required: true,
        description: "值变化回调。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"搜索"',
        description: "搜索框可访问名称。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: '"搜索"',
        description: "占位符。",
      },
    ],
    notes: [
      "清空按钮使用 SelfUI Button 并带有明确 aria-label。",
      "搜索过滤逻辑留在宿主，不内置数据请求。",
    ],
  },
  {
    id: "toolbar",
    name: "Toolbar",
    category: "core",
    kind: "component",
    summary: "为筛选、搜索和批量操作提供布局容器。",
    description:
      "只负责一致的内边距、边框和横向布局；具体控件与行为由宿主提供。",
    importStatement:
      'import { Toolbar, SearchField, Button } from "@selfui/core";',
    usage: `<Toolbar>
  <SearchField label="搜索" value={query} onChange={setQuery} />
  <Button>筛选</Button>
</Toolbar>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "工具栏内容。",
      },
      { name: "className", type: "string", description: "附加布局类名。" },
    ],
    notes: ["移动端允许换行，避免横向溢出。", "不包含筛选状态或数据逻辑。"],
  },
  {
    id: "empty-state",
    name: "EmptyState",
    category: "core",
    kind: "component",
    summary: "在无数据、无搜索结果或未初始化时解释下一步。",
    description: "提供图标、标题、说明和可选操作，避免只显示空白列表。",
    importStatement: 'import { EmptyState, Button } from "@selfui/core";',
    usage: `<EmptyState
  title="还没有成员"
  description="邀请成员后，他们会出现在这里。"
  action={<Button variant="primary">邀请成员</Button>}
/>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "title",
        type: "string",
        required: true,
        description: "空状态标题。",
      },
      {
        name: "description",
        type: "string",
        description: "解释原因和下一步。",
      },
      { name: "action", type: "ReactNode", description: "可选恢复操作。" },
      {
        name: "icon",
        type: "ReactNode",
        description: "自定义图标；默认 Inbox。",
      },
    ],
    notes: ["空状态应说明为什么为空，以及用户能做什么。"],
  },
  {
    id: "loading-rows",
    name: "LoadingRows",
    category: "core",
    kind: "component",
    summary: "保持结构稳定的列表骨架屏。",
    description:
      "使用四行骨架占位并提供 aria-label 状态，减少加载后的布局跳动。",
    importStatement: 'import { LoadingRows } from "@selfui/core";',
    usage: `<LoadingRows label="正在加载成员" />`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"正在加载"',
        description: "屏幕阅读器可读的加载状态。",
      },
    ],
    notes: ["使用 role=status，并向辅助技术隐藏纯视觉骨架。"],
  },
];
