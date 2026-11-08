type Segment = { text: string; format?: "strong" | "code" };
type ReplyBlock =
  | { kind: "paragraph"; segments: Segment[] }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "code"; text: string; language: string };

const blocks: readonly ReplyBlock[] = [
  {
    kind: "paragraph",
    segments: [
      { text: "已修复。" },
      {
        text: "单行输入保持紧凑，换行后才把操作栏放到编辑区下方。",
        format: "strong",
      },
    ],
  },
  { kind: "heading", text: "改动" },
  {
    kind: "list",
    items: [
      "根据实际行数切换布局，显式换行和自然换行都适用。",
      "保留同一个编辑器节点，不丢失草稿、光标和附件。",
      "清空内容后恢复紧凑状态，不改变发送与停止行为。",
    ],
  },
  {
    kind: "paragraph",
    segments: [
      { text: "示例文件为 " },
      { text: "composer.tsx", format: "code" },
      { text: "，关键布局如下：" },
    ],
  },
  {
    kind: "code",
    language: "tsx",
    text: `<ComposerLayout expanded={hasMultipleLines}>
  <StableEditor value={draft} onChange={setDraft} />
  <ComposerActions onSend={sendMessage} />
</ComposerLayout>`,
  },
  { kind: "heading", text: "验证" },
  {
    kind: "paragraph",
    segments: [
      { text: "pnpm test -- composer", format: "code" },
      { text: "：" },
      { text: "4 项模拟测试通过", format: "strong" },
      { text: "。这里只展示固定测试输出，不代表执行了测试。" },
    ],
  },
];
export const customReplyNote =
  "本地模拟回复。输入只用于展示消息，不会调用模型或执行任务。";
export const richReplyRows = [
  ["单行", "编辑区保持紧凑"],
  ["多行", "编辑区在上，操作在下"],
  ["附件", "展示在输入组件内部"],
];
export const richReplyQuote = "布局可以改变，但草稿与编辑器的身份保持稳定。";

// The Lab now feeds the same Markdown API consumers use. Its clock is still
// explicitly synthetic; this is not an inference or command-execution runtime.
const markdown = blocks
  .map((block) => {
    if (block.kind === "paragraph")
      return block.segments
        .map(({ text, format }) =>
          format === "strong"
            ? `**${text}**`
            : format === "code"
              ? `\`${text}\``
              : text,
        )
        .join("");
    if (block.kind === "heading") return `## ${block.text}`;
    if (block.kind === "list")
      return block.items.map((item) => `- ${item}`).join("\n");
    return `\`\`\`${block.language}\n${block.text}\n\`\`\``;
  })
  .join("\n\n");
export const demoReplyLength = markdown.length;
export type SampleReplyProps = {
  rich?: boolean;
  custom: boolean;
  visibleChars?: number;
};
export function demoReplyText({
  rich,
  custom,
  visibleChars = demoReplyLength,
}: SampleReplyProps) {
  const paragraphs = [markdown.slice(0, Math.max(0, visibleChars))];
  if (custom) paragraphs.unshift(customReplyNote);
  if (rich)
    paragraphs.push(
      `| 场景 | 预期行为 |\n| --- | --- |\n${richReplyRows.map((row) => `| ${row.join(" | ")} |`).join("\n")}`,
      `> ${richReplyQuote}`,
    );
  return paragraphs.join("\n\n");
}
