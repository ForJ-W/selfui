import type { ComponentDoc } from "./types";

export const coreOverlayDocs: ComponentDoc[] = [
  {
    id: "dialog",
    name: "Dialog",
    category: "core",
    kind: "component",
    summary: "带焦点管理、遮罩和回退焦点的通用弹层。",
    description:
      "支持普通对话框和 sheet，支持忙碌时锁定关闭、不可关闭模式以及返回触发按钮。",
    importStatement: 'import { Dialog, Button } from "@selfui/core";',
    usage: `<Dialog
  open={open}
  onOpenChange={setOpen}
  title="编辑资料"
  footer={<Button variant="primary">保存</Button>}
>
  表单内容
</Dialog>`,
    api: [
      {
        name: "open",
        type: "boolean",
        required: true,
        description: "是否打开。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        required: true,
        description: "打开状态变化。",
      },
      {
        name: "title",
        type: "string",
        required: true,
        description: "可访问标题。",
      },
      {
        name: "description",
        type: "string",
        description: "可访问说明。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "正文。",
      },
      {
        name: "footer",
        type: "ReactNode",
        description: "底部操作。",
      },
      {
        name: "size",
        type: '"dialog" | "sheet"',
        defaultValue: '"dialog"',
        description: "桌面弹窗或侧滑面板。",
      },
      {
        name: "placement",
        type: '"center" | "top"',
        defaultValue: '"center"',
        description: "视口居中，或从上方安全间距开始并保留稳定入场动画。",
      },
      {
        name: "busy",
        type: "boolean",
        defaultValue: "false",
        description: "锁定关闭和重复操作。",
      },
      {
        name: "dismissible",
        type: "boolean",
        defaultValue: "true",
        description: "是否允许关闭按钮和交互关闭。",
      },
      {
        name: "className",
        type: "string",
        description: "宿主尺寸或业务样式。",
      },
      {
        name: "initialFocus",
        type: "RefObject<HTMLElement | null>",
        description:
          "打开时优先聚焦的可用控件；未提供或不可用时聚焦弹层容器本身，避免误聚焦关闭按钮。",
      },
    ],
    notes: [
      "未指定 initialFocus 时默认聚焦弹层容器本身，而不是关闭按钮。",
      "Escape 关闭并返回原触发元素。",
      "忙碌状态不能关闭，避免提交中丢失上下文。",
    ],
  },
  {
    id: "confirm-dialog",
    name: "ConfirmDialog",
    category: "core",
    kind: "component",
    summary: "用于不可逆操作确认，并保留异步错误。",
    description:
      "基于 AlertDialog，强制二选一确认；危险操作用 danger 样式，异步失败留在弹层内。",
    importStatement: 'import { ConfirmDialog } from "@selfui/core";',
    usage: `<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  title="删除项目？"
  description="此操作无法撤销。"
  confirmLabel="删除"
  onConfirm={remove}
/>`,
    api: [
      {
        name: "open",
        type: "boolean",
        required: true,
        description: "是否打开。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        required: true,
        description: "状态变化。",
      },
      {
        name: "title",
        type: "string",
        required: true,
        description: "确认标题。",
      },
      {
        name: "description",
        type: "string",
        required: true,
        description: "影响说明。",
      },
      {
        name: "onConfirm",
        type: "() => Promise<void>",
        required: true,
        description: "异步确认。",
      },
      {
        name: "confirmLabel",
        type: "string",
        defaultValue: '"确认"',
        description: "确认按钮文案。",
      },
      {
        name: "danger",
        type: "boolean",
        defaultValue: "true",
        description: "使用危险操作样式。",
      },
    ],
    notes: ["确认中锁定重复提交和关闭。", "只有成功后才自动关闭。"],
  },
  {
    id: "action-menu",
    name: "ActionMenu",
    category: "core",
    kind: "component",
    summary: "把次要操作收纳进可访问的下拉菜单。",
    description:
      "使用 Radix Dropdown Menu，支持普通项、复选项、单选组、分组标签、分隔线、说明文字和右侧辅助信息，并在打开弹层前恢复合理焦点。",
    importStatement: 'import { ActionMenu } from "@selfui/core";',
    usage: `const [showDone, setShowDone] = useState(false);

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
/>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "触发按钮可访问名称。",
      },
      {
        name: "trigger",
        type: "ReactNode",
        required: true,
        description: "通常为 16–18px 图标。",
      },
      {
        name: "items",
        type: "readonly ActionMenuItem[]",
        required: true,
        description:
          "普通项、checkbox、radio-group、submenu、label 与 separator；普通项和单选选项支持 description、trailing，标签项可附带右侧 action。",
      },
      {
        name: "triggerProps / side",
        type: "按钮展示参数 / 菜单方向",
        description: "可使用文本按钮并改变菜单优先打开方向；默认仍为图标按钮。",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        defaultValue: '"end"',
        description: "菜单相对触发按钮的对齐方式。",
      },
      {
        name: "sideOffset",
        type: "number",
        defaultValue: "6",
        description: "菜单与触发按钮的间距。",
      },
      {
        name: "contentClassName",
        type: "string",
        description: "宿主菜单宽度、间距或业务样式。",
      },
      {
        name: "open / onOpenChange / modal",
        type: "boolean / (open: boolean) => void / boolean",
        description: "可受控打开（例如右键触发），并可显式选择非模态。",
      },
    ],
    notes: [
      "菜单项最小触点为 44px。",
      "复选项切换后菜单保持打开，适合连续调整视图。",
      "危险菜单项使用文字和颜色双重提示。",
    ],
  },
  {
    id: "tabs",
    name: "Tabs",
    category: "core",
    kind: "component",
    summary: "在同一个上下文内切换相关视图。",
    description:
      "受控标签页，自动生成 Radix 键盘导航与 aria 状态；内容是单一 ReactNode。",
    importStatement: 'import { Tabs } from "@selfui/core";',
    usage: `const [tab, setTab] = useState("details");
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
</Tabs>`,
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
        description: "当前标签。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        required: true,
        description: "切换回调。",
      },
      {
        name: "tabs",
        type: "{ value: string; label: string }[]",
        required: true,
        description: "标签定义。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "当前标签内容。",
      },
      {
        name: "actions",
        type: "ReactNode",
        description: "可选标签栏尾部操作；与标签同排，位于 tablist 外，键盘顺序先标签、再操作、再内容；动态切换操作栏保留标签焦点和内容面板状态，并重新测量标签滑块。",
      },
      {
        name: "aria-label",
        type: "string",
        description: "标签栏的可访问名称；由调用方按页面语境提供。",
      },
    ],
    notes: [
      "方向键、Home 和 End 由 Radix 处理。",
      "aria-label 不再硬编码为“详情分类”，应说明这组标签控制的内容。",
      "标签是非路由状态；页面切换应使用路由。",
    ],
  },
];
