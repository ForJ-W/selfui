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
];
