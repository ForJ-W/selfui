import type { ComponentDoc } from "./types";

export const coreNavigationDocs: ComponentDoc[] = [
  {
    id: "page-header",
    name: "PageHeader",
    category: "core",
    kind: "component",
    summary: "建立页面主标题、说明和唯一主操作。",
    description:
      "统一的页面标题区域；标题可程序化聚焦，适合路由切换后的焦点恢复。",
    importStatement: 'import { PageHeader, Button } from "@selfui/core";',
    usage: `<PageHeader
  eyebrow="WORKSPACE"
  title="成员"
  description="管理团队访问权限。"
  actions={<Button variant="primary">邀请成员</Button>}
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
        description: "页面 h1。",
      },
      {
        name: "eyebrow",
        type: "string",
        description: "标题上方的小型分类文本。",
      },
      { name: "description", type: "string", description: "页面说明。" },
      { name: "actions", type: "ReactNode", description: "页面级操作。" },
    ],
    notes: [
      "每页只保留一个明确的 h1。",
      "标题带有 tabIndex=-1，路由切换后可聚焦。",
    ],
  },
  {
    id: "pagination",
    name: "Pagination",
    category: "core",
    kind: "component",
    summary: "完整分页、范围摘要和每页条数。",
    description:
      "支持页码省略、上一页/下一页、每页项数、范围摘要、禁用和移动端压缩布局。",
    importStatement: 'import { Pagination } from "@selfui/core";',
    usage: `<Pagination
  page={page}
  pageCount={12}
  totalItems={118}
  pageSize={10}
  onPageChange={setPage}
  onPageSizeChange={setPageSize}
/>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      { name: "page", type: "number", required: true, description: "当前页。" },
      {
        name: "pageCount",
        type: "number",
        required: true,
        description: "总页数。",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        required: true,
        description: "页码变化。",
      },
      {
        name: "totalItems",
        type: "number",
        description: "总项数；用于范围摘要。",
      },
      { name: "pageSize", type: "number", description: "每页项数。" },
      {
        name: "pageSizeOptions",
        type: "number[]",
        defaultValue: "[10, 25, 50]",
        description: "每页项数选项。",
      },
      {
        name: "onPageSizeChange",
        type: "(size: number) => void",
        description: "每页项数变化。",
      },
      {
        name: "siblingCount",
        type: "number",
        defaultValue: "1",
        description: "当前页两侧保留的页码数。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "禁用所有操作。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"分页"',
        description: "导航区域可访问名称。",
      },
    ],
    notes: [
      "分页摘要通过 aria-live 更新。",
      "当前页是深色按钮，固定在数字行中间；换页时只有两个省略号之间的相邻数字滚动，首尾页和省略号保持不动。",
      "只有出现两个省略号（中间区间）时才滚动；在首尾页附近数字固定、选中块直接落到目标页码。",
      "省略号本身是按钮：点一次向前/向后跳 5 页，可以直接跨过被省略的区间。",
      "每页项数的下拉比页码小一档，避免页脚里出现两个同样重的控件。",
      "小屏隐藏中间页码，但保留上一页、下一页和当前页信息。",
    ],
  },
  {
    id: "error-notice",
    name: "ErrorNotice",
    category: "core",
    kind: "component",
    summary: "在失败上下文内提供重试和补充操作。",
    description: "保留错误消息，并提供可选的 busy 重试和额外 action。",
    importStatement: 'import { ErrorNotice } from "@selfui/core";',
    usage: `<ErrorNotice
  message="请求失败，请重试。"
  onRetry={refetch}
/>`,
    api: [
      {
        name: "size",
        type: '"small" | "default" | "large"',
        defaultValue: '"default"',
        description: "组件尺寸。",
      },
      {
        name: "message",
        type: "string",
        required: true,
        description: "可读错误信息。",
      },
      {
        name: "onRetry",
        type: "() => void",
        description: "显示重试按钮。",
      },
      {
        name: "busy",
        type: "boolean",
        description: "锁定重复重试。",
      },
      {
        name: "action",
        type: "ReactNode",
        description: "重试之外的恢复动作。",
      },
    ],
    notes: [
      "容器使用 role=alert。",
      "不要把内部堆栈或敏感信息直接展示给用户。",
    ],
  },
  {
    id: "nav-group",
    name: "NavGroup",
    category: "core",
    kind: "component",
    summary: "整行可点击展开收起的折叠导航分组。",
    description:
      "把一组导航链接收进可折叠的分组，标题整行就是开关：点哪里都能打开、再点收起。分组自身对应的页面（href）渲染成面板第一行，所以「展开菜单」和「进入这一层」仍是两个动作，但不需要在标题里再找一个小箭头。面板保持挂载并用 grid-template-rows 过渡高度，不需要测量内容。",
    importStatement: 'import { NavGroup } from "@selfui/core";',
    usage: `<NavGroup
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
</NavGroup>`,
    api: [
      {
        name: "label",
        type: "string",
        required: true,
        description: "分组名称，也是开关的可访问名称。",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "折叠面板中的链接。",
      },
      {
        name: "href / onNavigate",
        type: "string / MouseEventHandler",
        description: "分组自身的页面，渲染为面板第一行。",
      },
      {
        name: "overviewLabel",
        type: "ReactNode",
        defaultValue: '"查看全部"',
        description: "面板第一行的文案。",
      },
      {
        name: "current",
        type: "boolean",
        description: "当前页面在该分组，设置 aria-current=page。",
      },
      {
        name: "expanded / defaultExpanded / onExpandedChange",
        type: "boolean / boolean / (expanded: boolean) => void",
        description: "受控或非受控的展开状态。",
      },
      {
        name: "meta / count",
        type: "ReactNode",
        description: "标题下的次要说明与右侧计数。",
      },
    ],
    notes: [
      "整个标题是 <button aria-expanded>：点标题、计数或箭头都展开收起。",
      "面板收起时设置 aria-hidden 和 inert，链接不会留在 Tab 顺序里。",
      "高度用 grid-template-rows 从 0fr 过渡到 1fr，不测量 scrollHeight。",
      "prefers-reduced-motion 下关闭过渡。",
    ],
  },
  {
    id: "carousel",
    name: "Carousel",
    category: "core",
    kind: "component",
    summary: "带滑动选中指示器、前后切换与可选自动轮播的多页展示容器。",
    description:
      "用于在同一舞台区域内平滑切换多个视图，提供选项卡、前后步进按钮、键盘方向键、交互暂停及按需懒加载保持挂载（keepMounted）能力。",
    importStatement: 'import { Carousel } from "@selfui/core";',
    usage: `<Carousel
  items={[
    { id: "chat", label: "AI 对话", content: <ChatShowcase /> },
    { id: "auth", label: "登录认证", content: <AuthShowcase /> },
    { id: "account", label: "账户中心", content: <AccountShowcase /> },
  ]}
  autoPlayMs={4500}
  keepMounted
/>`,
    api: [
      {
        name: "items",
        type: "readonly CarouselItem[]",
        required: true,
        description: "每页包含 id、label、content 与可选 disabled。",
      },
      {
        name: "activeId / defaultActiveId / onActiveIdChange",
        type: "string / string / (id: string) => void",
        description: "受控或非受控当前页标识。",
      },
      {
        name: "autoPlayMs",
        type: "number",
        defaultValue: "0",
        description: "自动轮播间隔毫秒数；为 0 时关闭自动切换。",
      },
      {
        name: "pauseOnInteraction",
        type: "boolean",
        defaultValue: "true",
        description: "鼠标悬停或焦点位于内部（含嵌套 iframe）时暂停自动轮播。",
      },
      {
        name: "keepMounted",
        type: "boolean",
        defaultValue: "false",
        description: "仅首次访问后保留挂载已浏览页面并设置 inert。",
      },
      {
        name: "showControls / showArrows",
        type: "boolean / boolean",
        defaultValue: "true / true",
        description: "控制顶部切换栏与左右步进按钮的显示。",
      },
      {
        name: "header / footer",
        type: "ReactNode / ReactNode",
        description: "可选窗口头部与底部插槽。",
      },
    ],
    notes: [
      "当前选项卡高亮使用 useSlidingHighlight 平滑滑动定位。",
      "切换动画仅作用于透明度，不平移文字以避免 DPI 缩放下文字抖动。",
      "非激活页设置 aria-hidden 与 inert，避免焦点误入隐藏区域。",
      "系统开启 prefers-reduced-motion 时自动停用轮播计时和过渡。",
    ],
  },
];
