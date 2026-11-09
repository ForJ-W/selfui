import type { ChatReviewFile } from "@selfui/application";

/** Additional synthetic changes for exercising bounded file lists in Lab. */
export const extraChatChangeExamples: readonly ChatReviewFile[] = Array.from(
  { length: 28 },
  (_, index) => {
    const name = `layout-${String(index + 1).padStart(2, "0")}`;
    const before = `export const layout = "${name}-legacy";`;
    const after = `export const layout = "${name}";`;
    return {
      path: `src/chat/layouts/${name}.ts`,
      lines: [
        { kind: "remove", text: before, oldLine: 1 },
        { kind: "add", text: after, newLine: 1 },
      ],
      source: after,
    };
  },
);
