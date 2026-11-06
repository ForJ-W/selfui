import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  ChatChangeSummary,
  ChatFileReview,
  type ChatReviewFile,
} from "./index";

const file: ChatReviewFile = {
  path: "src/example.ts",
  lines: [
    { kind: "remove", text: "const ready = false;", oldLine: 1 },
    { kind: "add", text: "const ready = true;", newLine: 1 },
  ],
  source: "const ready = true;\n<img src=x>",
};

afterEach(() => vi.unstubAllGlobals());

it("counts changes from the same patch used for review and emits only the selected file path", () => {
  const onOpenFile = vi.fn();
  const { rerender } = render(
    <ChatChangeSummary files={[file]} onOpenFile={onOpenFile} />,
  );
  expect(screen.getByText("+1")).toBeVisible();
  expect(screen.getByText("−1")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "example.ts" }));
  expect(onOpenFile).toHaveBeenCalledExactlyOnceWith(file.path);
  rerender(<ChatChangeSummary files={[]} />);
  expect(screen.queryByRole("region", { name: "文件更改" })).toBeNull();
});

it("switches file and patch views, copies the selected text, and does not interpret source", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  function Review() {
    const [open, setOpen] = useState(true);
    return (
      <ChatFileReview
        file={open ? file : null}
        onClose={() => setOpen(false)}
      />
    );
  }
  render(<Review />);
  const modal = screen.getByRole("dialog", { name: `文件审阅：${file.path}` });
  const diff = within(modal).getByRole("tab", { name: "差异" });
  expect(diff).toHaveAttribute("aria-selected", "true");
  await act(async () =>
    fireEvent.click(
      within(modal).getByRole("button", { name: "复制文件差异" }),
    ),
  );
  expect(writeText).toHaveBeenLastCalledWith(
    "-const ready = false;\n+const ready = true;",
  );
  fireEvent.keyDown(within(modal).getByRole("tab", { name: "文件" }), {
    key: "Enter",
  });
  expect(within(modal).getByText(/<img src=x>/)).toBeVisible();
  expect(within(modal).queryByRole("img")).toBeNull();
  expect(within(modal).queryByText("const ready = false;")).toBeNull();
  await act(async () =>
    fireEvent.click(
      within(modal).getByRole("button", { name: "复制文件内容" }),
    ),
  );
  expect(writeText).toHaveBeenLastCalledWith(file.source);
  fireEvent.click(within(modal).getByRole("button", { name: "关闭面板" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("uses a dock only at desktop width and preserves the selected view when it becomes a dialog", () => {
  let matches = true;
  let resize: () => void;
  vi.stubGlobal("matchMedia", () => ({
    matches,
    addEventListener: (_: string, notify: () => void) => {
      resize = notify;
    },
    removeEventListener: vi.fn(),
  }));
  render(<ChatFileReview file={file} dock onClose={vi.fn()} />);
  const pane = screen.getByRole("complementary", {
    name: `文件审阅：${file.path}`,
  });
  fireEvent.mouseDown(within(pane).getByRole("tab", { name: "文件" }), {
    button: 0,
  });
  matches = false;
  act(() => resize());
  const modal = screen.getByRole("dialog", { name: `文件审阅：${file.path}` });
  expect(within(modal).getByRole("tab", { name: "文件" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

it("renders an unmodified source with no fake diff or change totals", () => {
  render(<ChatFileReview file={{ ...file, lines: [] }} onClose={vi.fn()} />);
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(screen.queryByText("+0")).toBeNull();
  expect(screen.getByText(/<img src=x>/)).toBeVisible();
});
