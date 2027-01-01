import type { ComponentDoc } from "./types";

export const coreLayoutMotionDocs: ComponentDoc[] = [
  {
    id: "form",
    name: "Form",
    category: "core",
    kind: "component",
    summary: "统一向下传递尺寸、排列方式与标签宽度的表单容器。",
    description:
      "通过 FormLayoutContext 与 ControlSizeContext 为内部 Field 和所有基础控件同步尺寸、标签宽度和对齐方向，避免标签与输入框一边大一边小。",
    importStatement: 'import { Form } from "@selfui/core";',
    usage: `<Form layout="horizontal" size="default" labelWidth={96} labelAlign="right">
  <Field label="名称" htmlFor="name">
    <Input id="name" placeholder="请输入名称" />
  </Field>
</Form>`,
    api: [
      { name: "size", type: '"small" | "default" | "large"', defaultValue: '"default"', description: "向下级联给所有子控件的统一尺寸。" },
      { name: "layout", type: '"vertical" | "horizontal"', defaultValue: '"vertical"', description: "标签与控件的默认排列方式。" },
      { name: "labelWidth", type: "number | string", defaultValue: "96", description: "水平排列时的标签列宽。" },
      { name: "labelAlign", type: '"left" | "right"', defaultValue: '"left"', description: "水平排列时的标签文字对齐方式。" },
      { name: "gap", type: '"xs" | "sm" | "md" | "lg"', defaultValue: '"md"', description: "字段之间的纵向间距。" },
    ],
    notes: [
      "子控件显式传入 size 时可覆盖表单上下文尺寸。",
      "在窄屏（<=560px）下水平布局自动折回上下堆叠。",
    ],
    related: ["form-row", "field", "stack", "inline"],
  },
  {
    id: "form-row",
    name: "FormRow",
    category: "core",
    kind: "component",
    summary: "多列表单等宽网格行容器。",
    description:
      "用于在同一行整齐排布多个表单字段，支持固定 2/3/4 列或自适应列宽，并在窄屏自动折叠为单列。",
    importStatement: 'import { FormRow } from "@selfui/core";',
    usage: `<FormRow columns={2} gap="md">
  <Field label="姓氏"><Input /></Field>
  <Field label="名字"><Input /></Field>
</FormRow>`,
    api: [
      { name: "columns", type: '2 | 3 | 4 | "auto"', defaultValue: "2", description: "桌面端列数。" },
      { name: "gap", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "网格列与行间距。" },
    ],
    notes: [
      "配合 Form 使用可自动继承统一尺寸与标签宽度。",
      "屏幕宽度 <=640px 时自动收敛为单列。",
    ],
    related: ["form", "stack", "inline"],
  },
  {
    id: "stack",
    name: "Stack",
    category: "core",
    kind: "component",
    summary: "基于设计间距 Token 的纵向节奏容器。",
    description:
      "用显式 gap/align/justify 语义属性替代随手手写的 Flex 间距，保持页面纵向节奏一致。",
    importStatement: 'import { Stack } from "@selfui/core";',
    usage: `<Stack gap="md">
  <Card title="标题">内容一</Card>
  <Card title="说明">内容二</Card>
</Stack>`,
    api: [
      { name: "gap", type: '"xxs" | "xs" | "sm" | "md" | "lg" | "xl"', defaultValue: '"md"', description: "子项纵向间距档位。" },
      { name: "align", type: '"start" | "center" | "end" | "stretch"', defaultValue: '"stretch"', description: "交叉轴对齐方式。" },
      { name: "justify", type: '"start" | "center" | "end" | "between"', description: "主轴对齐方式。" },
    ],
    notes: [
      "默认 align 为 stretch，适合卡片内容与表单区块。",
      "所有间距均映射到全局 --sf-space-* 变量。",
    ],
    related: ["inline", "form", "form-row"],
  },
  {
    id: "inline",
    name: "Inline",
    category: "core",
    kind: "component",
    summary: "保持控件等高对齐的横向排列容器。",
    description:
      "适用于工具栏、按钮组与筛选条，提供一致间距与对齐控制，并支持样式检查器自动检测同行高度偏差。",
    importStatement: 'import { Inline } from "@selfui/core";',
    usage: `<Inline gap="sm" align="center" wrap>
  <Input placeholder="筛选关键词" />
  <Button variant="primary">搜索</Button>
</Inline>`,
    api: [
      { name: "gap", type: '"xxs" | "xs" | "sm" | "md" | "lg" | "xl"', defaultValue: '"sm"', description: "子项横向间距档位。" },
      { name: "align", type: '"start" | "center" | "end" | "baseline" | "stretch"', defaultValue: '"center"', description: "垂直对齐方式。" },
      { name: "justify", type: '"start" | "center" | "end" | "between"', description: "水平对齐方式。" },
      { name: "wrap", type: "boolean", defaultValue: "false", description: "空间不足时是否允许折行。" },
    ],
    notes: [
      "建议内部交互控件统一通过外层 Form 或显式 size 保持等高。",
      "对齐检查会在同一行控件高度差超过 2px 时提示警告。",
    ],
    related: ["stack", "form-row", "button"],
  },
  {
    id: "presence",
    name: "Presence",
    category: "core",
    kind: "component",
    summary: "声明式进退场过渡容器，销毁前等待动画完成。",
    description:
      "封装 usePresence 生命周期，替代硬切显隐的条件渲染；关闭时保留节点直到 CSS 退场动画结束，并支持 onExitComplete 回调与 reduced-motion 即时降级。",
    importStatement: 'import { Presence } from "@selfui/core";',
    usage: `<Presence open={visible} motion="slide-up">
  <Card title="面板">带进退场动画的内容</Card>
</Presence>`,
    api: [
      { name: "open", type: "boolean", required: true, description: "控制内容是否显示。" },
      { name: "motion", type: '"fade" | "scale" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "none"', defaultValue: '"fade"', description: "预设进退场动画类型。" },
      { name: "keepMounted", type: "boolean", defaultValue: "false", description: "关闭完成后是否保留隐藏 DOM 节点。" },
      { name: "fallbackMs", type: "number", defaultValue: "300", description: "未触发动画结束事件时的兜底卸载延时（ms）。" },
      { name: "onExitComplete", type: "() => void", description: "退场完全结束并隐藏/卸载后的回调。" },
    ],
    notes: [
      "退场期间自动标记 aria-hidden 与 inert，避免隐藏内容被聚焦。",
      "在 prefers-reduced-motion 或 data-motion=\"off\" 下立即完成状态切换。",
    ],
    related: ["collapse-transition", "dialog"],
  },
  {
    id: "collapse-transition",
    name: "CollapseTransition",
    category: "core",
    kind: "component",
    summary: "平滑展开与收起高度的声明式容器。",
    description:
      "基于 CSS grid-template-rows 过渡与 useCollapseMotion 实现无需硬编码 max-height 的平滑展开/收起动效。",
    importStatement: 'import { CollapseTransition } from "@selfui/core";',
    usage: `<CollapseTransition open={expanded}>
  <Card title="详情">可平滑折叠的详情区域</Card>
</CollapseTransition>`,
    api: [
      { name: "open", type: "boolean", required: true, description: "控制折叠区域是否展开。" },
      { name: "className", type: "string", description: "附加在折叠外层容器的类名。" },
      { name: "children", type: "ReactNode", required: true, description: "待展开或收起的内容。" },
    ],
    notes: [
      "收起完成后节点自动卸载，避免多余 DOM 占用。",
      "在 reduced-motion 模式下禁用高度过渡。",
    ],
    related: ["presence", "disclosure"],
  },
];
