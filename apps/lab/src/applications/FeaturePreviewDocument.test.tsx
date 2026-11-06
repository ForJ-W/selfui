import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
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
    render(<FeaturePreviewDocument search={search} />);
    expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
    expect(screen.queryByRole("navigation", { name: "主要导航" })).toBeNull();
    expect(screen.queryByRole("group", { name: "本地演示控制" })).toBeNull();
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
        scenario: "complete",
      });
    }
  }
  expect(
    readPreviewRequest("?lab-preview=https://other.test/"),
  ).toBeUndefined();
  expect(
    readPreviewRequest("?lab-preview=chat&scenario=unknown")?.scenario,
  ).toBe("complete");
});
