import type { ComponentDoc } from "./types";

export const coreActionDocs: ComponentDoc[] = [
  {
    id: "button",
    name: "Button",
    category: "core",
    kind: "component",
    summary: "统一操作层级、尺寸和异步忙碌状态。",
    description:
      "用于主操作、次操作、幽灵操作和危险操作。busy 状态会禁用重复触发，并通过 aria-busy 暴露给辅助技术。",
    importStatement: 'import { Button } from "@selfui/core";',
    usage: `<Button variant="primary" onClick={save}>保存</Button>
<Button>取消</Button>
<Button variant="danger">删除</Button>`,
    api: [
      {
        name: "variant",
        type: '"primary" | "secondary" | "ghost" | "danger"',
        defaultValue: '"secondary"',
        description: "操作层级。",
      },
      {
        name: "size",
        type: '"small" | "default" | "large" | "icon"',
        defaultValue: '"default"',
        description: "按钮密度；icon 用于纯图标按钮。移动端保留可触控高度。",
      },
      {
        name: "busy",
        type: "boolean",
        defaultValue: "false",
        description: "显示加载图标并禁用重复提交。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "禁用操作。",
      },
      {
        name: "asChild",
        type: "boolean",
        defaultValue: "false",
        description: "把样式合并到唯一子元素，常用于链接。",
      },
    ],
    notes: [
      "其余原生 button 属性原样透传。",
      "图标使用 16px Lucide SVG；不要只靠颜色表达危险状态。",
    ],
  },
  {
    id: "input",
    name: "Input",
    category: "core",
    kind: "component",
    summary: "稳定、可主题化的单行文本输入。",
    description:
      "保留浏览器原生输入语义和表单能力，只补充统一的尺寸、边框、焦点和禁用样式。",
    importStatement: 'import { Input } from "@selfui/core";',
    usage: `<Input
  type="email"
  placeholder="name@example.com"
  autoComplete="email"
/>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "原生 input 属性",
        type: "InputHTMLAttributes<HTMLInputElement>",
        description:
          "value、onChange、type、disabled、autoComplete 等全部透传。",
      },
    ],
    notes: [
      "输入框必须有可访问标签，通常与 Field 组合。",
      "移动端字体为 16px，避免 iOS 自动缩放。",
    ],
  },
  {
    id: "select",
    name: "Select",
    category: "core",
    kind: "component",
    summary: "支持键盘、分组和原生表单提交的定制选择框。",
    description:
      "由 Radix Select 驱动，接受 option/optgroup children；隐藏输入保留原始值，支持受控、非受控和表单重置。",
    importStatement: 'import { Select } from "@selfui/core";',
    usage: `<Select name="region" defaultValue="cn" aria-label="区域">
  <option value="cn">中国</option>
  <option value="us">美国</option>
</Select>`,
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
        description: "只接受 option、optgroup 或 Fragment。",
      },
      { name: "value", type: "string | number", description: "受控值。" },
      {
        name: "defaultValue",
        type: "string | number",
        description: "非受控初始值。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "值变化回调。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: '"请选择"',
        description: "无选中项时的提示。",
      },
      {
        name: "name / form / disabled",
        type: "原生属性",
        description: "支持原生表单。",
      },
    ],
    notes: [
      "空字符串也是合法值，内部会编码后再交给 Radix。",
      "Escape 只关闭选择框，不会误提交 enclosing form。",
    ],
  },
  {
    id: "field",
    name: "Field",
    category: "core",
    kind: "component",
    summary: "为表单控件关联标签、提示和错误。",
    description:
      "提供一致的标签排版和错误/提示状态；错误消息使用 role=alert，可以通过 htmlFor 与输入控件关联。",
    importStatement: 'import { Field, Input, useFieldId } from "@selfui/core";',
    usage: `const id = useFieldId("email");
<Field label="邮箱" htmlFor={id} hint="用于接收通知">
  <Input id={id} type="email" />
</Field>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "可见标签。",
      },
      {
        name: "htmlFor",
        type: "string",
        required: true,
        description: "关联控件 ID。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "表单控件。",
      },
      { name: "hint", type: "string", description: "辅助提示。" },
      {
        name: "error",
        type: "string",
        description: "错误；存在时替代 hint 并使用 alert。",
      },
    ],
    notes: [
      "hint 和 error 不会同时显示，错误优先。",
      "不要只依靠 placeholder 作为标签。",
    ],
  },
];
