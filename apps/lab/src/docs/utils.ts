import type { ComponentDoc } from "./types";

export const utilsDocs: ComponentDoc[] = [
  {
    id: "format-bytes",
    name: "formatBytes",
    category: "utils",
    kind: "utility",
    summary: "把字节数格式化为二进制容量单位。",
    description: "使用 1024 进制并支持 locale；负数、非有限数返回破折号。",
    importStatement: 'import { formatBytes } from "@selfui/utils";',
    usage: `formatBytes(1572864, "zh-CN"); // 1.5 MiB`,
    api: [
      {
        name: "value",
        type: "number",
        required: true,
        description: "字节数。",
      },
      {
        name: "locale",
        type: "Intl.LocalesArgument",
        description: "数字地区格式。",
      },
    ],
    notes: ["输出 B、KiB、MiB、GiB、TiB 二进制单位。", "非有效输入不会抛错。"],
  },
  {
    id: "format-date",
    name: "formatDate",
    category: "utils",
    kind: "utility",
    summary: "带安全回退和自定义格式的日期格式化。",
    description:
      "支持 Intl.DateTimeFormat 选项、locale 和空值回退；对 0001 年哨兵值返回 fallback。",
    importStatement: 'import { formatDate } from "@selfui/utils";',
    usage: `formatDate("2026-10-28T10:30:00Z", {
  locale: "zh-CN",
  timeZone: "Asia/Shanghai",
});`,
    api: [
      {
        name: "value",
        type: "string | number | Date | null",
        description: "待格式化值。",
      },
      {
        name: "options.locale",
        type: "Intl.LocalesArgument",
        description: "地区。",
      },
      {
        name: "options.fallback",
        type: "string",
        defaultValue: '"—"',
        description: "空值或无效值。",
      },
      {
        name: "options.*",
        type: "Intl.DateTimeFormatOptions",
        description: "其他日期选项。",
      },
    ],
    notes: ["默认显示月、日、时、分。", "时区必须显式传入，才能获得确定输出。"],
  },
  {
    id: "parse-http-url",
    name: "parseHttpUrl",
    category: "utils",
    kind: "utility",
    summary: "只接受无凭据的 HTTP(S) URL。",
    description:
      "解析成功且协议为 http/https、没有 username/password 时返回规范化 href，否则 undefined。",
    importStatement: 'import { parseHttpUrl } from "@selfui/utils";',
    usage: `parseHttpUrl("https://example.com/docs"); // https://example.com/docs
parseHttpUrl("javascript:alert(1)"); // undefined`,
    api: [
      {
        name: "value",
        type: "string",
        required: true,
        description: "待校验 URL。",
      },
    ],
    notes: [
      "不要用此函数宣称已对目标服务做过安全校验。",
      "拒绝用户凭据和内联敏感信息。",
    ],
  },
  {
    id: "get-error-message",
    name: "getErrorMessage",
    category: "utils",
    kind: "utility",
    summary: "把未知错误收敛成可读消息。",
    description:
      "Error 且有 message 时返回消息，否则使用调用方提供的 fallback。",
    importStatement: 'import { getErrorMessage } from "@selfui/utils";',
    usage: `try {
  await save();
} catch (error) {
  setError(getErrorMessage(error));
}`,
    api: [
      {
        name: "error",
        type: "unknown",
        required: true,
        description: "捕获到的未知错误。",
      },
      {
        name: "fallback",
        type: "string",
        defaultValue: '"操作失败，请重试。"',
        description: "无可用消息时的回退。",
      },
    ],
    notes: [
      "不会读取堆栈或向用户暴露内部实现。",
      "调用方仍负责日志与错误分类。",
    ],
  },
];
