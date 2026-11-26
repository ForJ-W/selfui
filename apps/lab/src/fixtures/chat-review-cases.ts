import type { ChatReviewFile } from "@selfui/application";

/** Synthetic edge cases. No real project paths or file contents are loaded. */
export const chatReviewCases: readonly ChatReviewFile[] = [
  {
    path: "src/new-helper.ts",
    lines: [{ kind: "add", text: "export const ready = true;", newLine: 1 }],
    source: "export const ready = true;",
  },
  {
    path: "src/removed-helper.ts",
    lines: [
      { kind: "remove", text: "export const legacy = true;", oldLine: 1 },
    ],
  },
  { path: "src/empty.ts", lines: [], source: "" },
  {
    path: "src/read-only.ts",
    lines: [],
    source: "// 只提供源文件，没有差异\nexport const unchanged = true;",
  },
  { path: "assets/preview-unavailable.png", lines: [] },
  {
    path: "src/features/chat/very-long-directory-name/another-nested-directory/long-file-name-for-compact-review.ts",
    lines: [
      {
        kind: "add",
        text: `export const example = "${"long-line-".repeat(40)}";`,
        newLine: 1,
      },
    ],
    source: `export const example = "${"long-line-".repeat(40)}";`,
  },
];
