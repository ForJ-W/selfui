import { useState } from "react";
import userEvent from "@testing-library/user-event";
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
  fireEvent.click(screen.getByRole("button", { name: file.path }));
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

it("places mode tabs, counts and copy in the same toolbar without nesting actions in the tablist", () => {
  render(<ChatFileReview file={file} onClose={vi.fn()} />);
  const tabs = screen.getByRole("tablist", { name: "文件预览模式" });
  const actions = screen.getByRole("group", { name: "文件审阅操作" });
  expect(tabs.parentElement).toHaveClass("ui-tabs-bar");
  expect(tabs.parentElement).toContainElement(actions);
  expect(tabs).not.toContainElement(actions);
  expect(tabs.nextElementSibling).toContainElement(actions);
});

it.each([
  [{ path: "empty.ts", lines: [], source: "" }, "此文件为空", true],
  [{ path: "binary.png", lines: [] }, "暂无可预览的内容", false],
] as const)("distinguishes empty files from missing preview data: %s", (example, message, canCopy) => {
  render(<ChatFileReview file={example} onClose={vi.fn()} />);
  expect(screen.getByText(message)).toBeVisible();
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(Boolean(screen.queryByRole("button", { name: "复制文件内容" }))).toBe(canCopy);
  expect(screen.queryByRole("button", { name: "复制文件差异" })).toBeNull();
  expect(screen.queryByText("+0")).toBeNull();
});

it("keeps deleted files in patch mode and does not invent a source or zero totals for read-only files", () => {
  const removed: ChatReviewFile = { path: "removed.ts", lines: [{ kind: "remove", text: "old", oldLine: 1 }] };
  const { rerender } = render(<ChatFileReview file={removed} onClose={vi.fn()} />);
  expect(screen.getByText("−1")).toBeVisible();
  expect(screen.getByRole("button", { name: "复制文件差异" })).toBeVisible();
  expect(screen.queryByRole("tablist")).toBeNull();
  rerender(<ChatChangeSummary files={[{ ...file, lines: [] }]} />);
  expect(screen.queryByText("+0")).toBeNull();
  expect(screen.queryByText("−0")).toBeNull();
});

it("keeps a multi-file list and review action together and can hide only the line counts", () => {
  const onOpenFile = vi.fn();
  const open = vi.fn();
  const files = [
    file,
    { ...file, path: "other/example.ts" },
    { ...file, path: "src/long-file-name.ts" },
  ];
  const { rerender } = render(
    <ChatChangeSummary
      files={files}
      showCounts={false}
      onOpenFile={onOpenFile}
      action={<button onClick={open}>查看更改</button>}
    />,
  );
  const summary = screen.getByRole("region", { name: "文件更改" });
  expect(summary).toHaveTextContent("3 个文件已更改");
  expect(within(summary).getAllByRole("listitem")).toHaveLength(3);
  expect(within(summary).queryByText("+1")).toBeNull();
  fireEvent.click(
    within(summary).getByRole("button", { name: "other/example.ts" }),
  );
  expect(onOpenFile).toHaveBeenCalledExactlyOnceWith("other/example.ts");
  fireEvent.click(screen.getByRole("button", { name: "查看更改" }));
  expect(open).toHaveBeenCalledOnce();
  rerender(<ChatChangeSummary files={files} />);
  expect(screen.getAllByText("+1")).toHaveLength(3);
  expect(screen.queryByRole("button")).toBeNull();
});

it("lets the host switch files in the same review without reading paths", async () => {
  const user = userEvent.setup();
  const second: ChatReviewFile = {
    path: "src/second.ts",
    lines: [{ kind: "add", text: "const second = true;", newLine: 1 }],
    source: "const second = true;",
  };
  const files = [file, second];
  function MultiFileReview() {
    const [current, setCurrent] = useState(file);
    return (
      <ChatFileReview
        file={current}
        files={files}
        onSelectFile={(path) => {
          const selected = files.find((item) => item.path === path);
          if (selected) setCurrent(selected);
        }}
        onClose={() => {}}
      />
    );
  }
  render(<MultiFileReview />);
  await user.click(screen.getByRole("combobox", { name: "选择审阅文件" }));
  await user.click(screen.getByRole("option", { name: second.path }));
  const modal = screen.getByRole("dialog", {
    name: `文件审阅：${second.path}`,
  });
  expect(within(modal).getByText("const second = true;")).toBeVisible();
  expect(within(modal).queryByText("const ready = false;")).toBeNull();
});


it("places the action in a separate header and makes each full path a single review target", () => {
  const files = [file, { ...file, path: "other/example.ts" }];
  render(
    <ChatChangeSummary
      files={files}
      label="本轮修改"
      onOpenFile={vi.fn()}
      action={<button type="button">查看更改</button>}
    />,
  );
  const summary = screen.getByRole("region", { name: "文件更改" });
  const header = summary.querySelector("header")!;
  expect(header).toHaveTextContent("本轮修改");
  expect(within(header).getByRole("button", { name: "查看更改" })).toBeVisible();
  const listViewport = within(summary).getByRole("region", {
    name: "更改文件列表",
  });
  const listRoot = header.nextElementSibling as HTMLElement;
  expect(listRoot).toHaveClass("ui-scroll-area", "sf-chat-changes-list");
  expect(listRoot).toContainElement(listViewport);
  expect(listViewport).toHaveAttribute("data-scroll-axis", "vertical");
  expect(listViewport).toHaveAttribute("tabindex", "-1");
  expect(within(listViewport).getByRole("list")).toBeInTheDocument();
  for (const item of files) {
    const row = within(summary).getByRole("button", { name: item.path });
    expect(row).toHaveAttribute("type", "button");
    expect(row).toHaveAttribute("title", item.path);
    expect(within(row).getByText("example.ts")).toBeVisible();
    expect(within(row).getByRole("group", { name: "新增 1 行，删除 1 行" })).toBeVisible();
  }
  expect(within(summary).getByText("src")).toBeVisible();
  expect(within(summary).getByText("other")).toBeVisible();
});

it("opens a whole row including its counts by click or keyboard without submitting the composer", async () => {
  const user = userEvent.setup();
  const open = vi.fn();
  const submit = vi.fn();
  render(
    <form onSubmit={submit}>
      <ChatChangeSummary files={[file]} onOpenFile={open} />
    </form>,
  );
  const row = screen.getByRole("button", { name: file.path });
  await user.tab();
  expect(row).toHaveFocus();
  await user.keyboard("{Enter}");
  await user.keyboard(" ");
  await user.click(within(row).getByText("+1"));
  expect(open).toHaveBeenCalledTimes(3);
  for (const args of open.mock.calls) expect(args).toEqual([file.path]);
  expect(submit).not.toHaveBeenCalled();
});

it("preserves long and Windows paths and keeps read-only rows non-interactive", () => {
  const windowsPath = "C:\\project\\features\\same-file.ts";
  const longName = `${"very-long-file-name-".repeat(12)}.tsx`;
  const files = [
    { ...file, path: windowsPath },
    { ...file, path: `src/features/嵌套目录/${longName}` },
    { ...file, path: "README.md" },
  ];
  render(<ChatChangeSummary files={files} showCounts={false} />);
  const summary = screen.getByRole("region", { name: "文件更改" });
  expect(within(summary).queryByRole("button")).toBeNull();
  expect(within(summary).queryByRole("group")).toBeNull();
  expect(within(summary).getByText("same-file.ts")).toBeVisible();
  expect(within(summary).getByText("C:/project/features")).toBeVisible();
  expect(
    within(summary).getByRole("region", { name: "更改文件列表" }),
  ).toHaveAttribute("tabindex", "0");
  expect(within(summary).getByText(longName).closest("[title]")).toHaveAttribute(
    "title", files[1].path,
  );
  const rootFile = within(summary).getByText("README.md").closest("li")!;
  expect(rootFile.querySelector(".sf-chat-change-directory")).toBeNull();
});

it("keeps all files and the separate review action available in a large summary", () => {
  const onOpenFile = vi.fn();
  const files = Array.from({ length: 32 }, (_, index) => ({
    ...file,
    path: `src/example-${index + 1}.ts`,
  }));
  render(
    <ChatChangeSummary
      files={files}
      onOpenFile={onOpenFile}
      action={<button type="button">查看更改</button>}
    />,
  );
  const summary = screen.getByRole("region", { name: "文件更改" });
  const list = within(summary).getByRole("region", { name: "更改文件列表" });
  expect(summary).toHaveTextContent("32 个文件已更改");
  expect(within(list).getAllByRole("listitem")).toHaveLength(32);
  expect(within(list).queryByRole("button", { name: "查看更改" })).toBeNull();
  fireEvent.click(within(list).getByRole("button", { name: files[31].path }));
  expect(onOpenFile).toHaveBeenCalledExactlyOnceWith(files[31].path);
});
