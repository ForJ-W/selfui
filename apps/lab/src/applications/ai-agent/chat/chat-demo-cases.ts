import type { ChatScenario } from "./chat-demo";

/** The rendered reply, reply copy and transcript export share these fixture facts. */
export const chatCaseMessages = {
  images: "已查看两张布局参考图。点击缩略图可放大，并用左右方向键切换图片。",
  "image-states":
    "图片加载时保留占位；缩略图失败仍可打开原图，原图失败可重试，未提供预览的图像不会被静默隐藏。",
  search: "搜索示例已完成。搜索词、读取路径和结果都以只读文本展示。",
  mcp: "工具调用示例已完成。参数、响应和来源保留在同一张详情卡片中。",
  denied: "已拒绝推送请求。命令未执行，也不会自动重试；本地修改仍保留。",
} as const;
export type ChatCaseScenario = keyof typeof chatCaseMessages;
export const isChatCaseScenario = (
  scenario: ChatScenario,
): scenario is ChatCaseScenario => Object.hasOwn(chatCaseMessages, scenario);
