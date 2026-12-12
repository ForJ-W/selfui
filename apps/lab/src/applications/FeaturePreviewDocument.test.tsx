import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import FeaturePreviewDocument from "./FeaturePreviewDocument";
import {
  isPreviewDocument,
  previewFrameSrc,
  readPreviewRequest,
} from "./preview-request";
import { applications } from "./registry";

it.each([
  ["?lab-preview=auth", "登录 Example"],
  ["?lab-preview=settings", "统一认证配置"],
  ["?lab-preview=account", "账户"],
  ["?lab-preview=chat&scenario=approval", "允许执行这条命令？"],
])(
  "renders the real feature composition in the preview document (%s)",
  async (search, heading) => {
    const { container } = render(<FeaturePreviewDocument search={search} />);
    // Wait for the real lazy module, not a cold-import race against findBy's 1s timeout.
    await act(async () => {
      await vi.dynamicImportSettled();
    });
    expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
    expect(screen.queryByRole("navigation", { name: "主要导航" })).toBeNull();
    expect(screen.queryByRole("group", { name: "预览控制" })).toBeNull();
    const isChat = search.startsWith("?lab-preview=chat");
    const scrollArea = container.querySelector(".lab-preview-scroll.ui-scroll-area");
    if (isChat) {
      expect(scrollArea).toBeNull();
    } else {
      expect(scrollArea).not.toBeNull();
      expect(scrollArea?.querySelector(".ui-scroll-area-viewport")).not.toBeNull();
    }
  },
);

it("accepts only registered preview IDs inside the frame, and validates the chat scenario", () => {
  for (const app of applications) {
    for (const feature of app.features) {
      const src = previewFrameSrc(feature.preview);
      expect(isPreviewDocument(src, true)).toBe(true);
      expect(isPreviewDocument(src, false)).toBe(false);
      expect(readPreviewRequest(src)).toEqual({
        preview: feature.preview,
        scenario: feature.preview === "chat" ? "files" : "complete",
      });
    }
  }
  expect(
    readPreviewRequest("?lab-preview=https://other.test/"),
  ).toBeUndefined();
  expect(
    readPreviewRequest("?lab-preview=chat&scenario=unknown")?.scenario,
  ).toBe("files");
  expect(readPreviewRequest("?lab-preview=chat&scenario=complete")?.scenario).toBe("complete");
});

it("defaults the complete Chat preview to visible multi-file and attachment fixtures", async () => {
  const { container } = render(
    <FeaturePreviewDocument search="?lab-preview=chat" />,
  );
  await act(async () => {
    await vi.dynamicImportSettled();
  });
  expect(
    await screen.findByRole("region", { name: "文件更改" }),
  ).toHaveTextContent("4 个文件已更改");
  expect(
    container.querySelectorAll("form .sf-chat-attachments img"),
  ).toHaveLength(2);
});
