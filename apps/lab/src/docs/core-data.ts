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
    summary: "统一的可聚焦滚动容器，使用无箭头、按需显示的滚动条。",
    description:
      "封装纵向、横向和双向滚动，保留原生滚轮与键盘行为。滚动条默认透明，指针进入、区域聚焦或内部控件聚焦时显示，离焦移出后隐藏。",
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
      "桌面精细指针下统一为细窄的无箭头自绘滚动条。",
      "滚动条默认透明，悬停、聚焦或拖动时显示，并预留稳定槽位避免布局抖动。",
      "触屏和强制色彩模式保留系统原生滚动行为。",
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
