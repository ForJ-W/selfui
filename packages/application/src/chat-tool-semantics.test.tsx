import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  ChatActivityIcon,
  ChatCommandOutput,
  ChatExecutionGroup,
  ChatImageActivity,
  type ChatToolKind,
} from "./index";

afterEach(() => vi.restoreAllMocks());

it.each([
  ["file", ".sf-chat-turning-page"],
  ["edit", ".sf-chat-writing-sheet"],
  ["tool", ".lucide-wrench"],
  ["command", ".sf-chat-terminal-frame"],
] satisfies [ChatToolKind, string][])(
  "keeps the %s glyph recognizable when its motion stops",
  (kind, selector) => {
    const { container, rerender } = render(
      <ChatActivityIcon kind={kind} active />,
    );
    const slot = container.firstElementChild!;
    const svg = slot.querySelector("svg");
    expect(slot).toHaveAttribute("data-active");
    expect(slot.querySelectorAll("svg")).toHaveLength(1);
    expect(slot.querySelector(selector)).not.toBeNull();
    if (kind === "command") {
      expect(
        slot.querySelector(".sf-chat-terminal-prompt-mark"),
      ).not.toBeNull();
      expect(slot.querySelector(".sf-chat-writing-sheet")).toBeNull();
    }
    if (kind === "edit") {
      expect(slot.querySelector(".sf-chat-writing-pen")).not.toBeNull();
      expect(slot.querySelector(".sf-chat-writing-lines")).not.toBeNull();
      expect(slot.querySelector(".sf-chat-terminal-frame")).toBeNull();
    }
    rerender(<ChatActivityIcon kind={kind} />);
    expect(slot).not.toHaveAttribute("data-active");
    expect(slot.querySelector("svg")).toBe(svg);
  },
);

it("uses a wrench for a generic execution group instead of overriding its kind with layers", () => {
  render(
    <ChatExecutionGroup label="工具执行" status="running">
      details
    </ChatExecutionGroup>,
  );
  const trigger = screen.getByRole("button", { name: "工具执行" });
  const glyph = trigger.querySelector(".sf-chat-tool-icon-tool")!;
  expect(glyph.querySelector(".lucide-wrench")).not.toBeNull();
  expect(glyph.querySelector(".lucide-layers-2")).toBeNull();
  expect(glyph).toHaveAttribute("data-active");
  fireEvent.click(trigger);
  expect(glyph).not.toHaveAttribute("data-active");
});

it("handles already cached thumbnails without waiting for a load event", () => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    640,
  );
  render(
    <ChatImageActivity
      items={[
        { id: "cached", name: "cached.png", image: { src: "/cached.png" } },
      ]}
    />,
  );
  const gallery = screen.getByRole("group", { name: "已查看的图像" });
  const image = within(gallery).getByRole("img");
  expect(image).toHaveAttribute("data-loaded", "true");
  expect(image).toHaveAttribute("width", "112");
  expect(image).toHaveAttribute("height", "80");
  expect(
    screen.getByRole("button", { name: "预览 cached.png" }),
  ).toHaveAttribute("aria-busy", "false");
  expect(
    gallery.querySelector(".sf-chat-image-activity-placeholder"),
  ).toBeNull();
});

it("retains an error placeholder for an already failed cached thumbnail", () => {
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(
    0,
  );
  render(
    <ChatImageActivity
      items={[
        { id: "failed", name: "failed.png", image: { src: "/failed.png" } },
      ]}
    />,
  );
  const frame = screen.getByRole("button", { name: "预览 failed.png" });
  expect(frame).toHaveTextContent("缩略图不可用");
  expect(frame).toHaveAttribute("aria-busy", "false");
  expect(frame.parentElement).toHaveAttribute("data-state", "error");
});

it("keeps the same thumbnail frame through loading, ready and failure instead of depending on image intrinsic size", () => {
  render(
    <ChatImageActivity
      items={[{ id: "one", name: "one.png", image: { src: "/one.png" } }]}
    />,
  );
  const frame = screen.getByRole("button", { name: "预览 one.png" });
  const image = within(frame).getByRole("img");
  const item = frame.parentElement!;
  expect(item).toHaveAttribute("data-state", "loading");
  expect(frame).toHaveTextContent("正在加载");
  expect(image).toHaveAttribute("width", "112");
  expect(image).toHaveAttribute("height", "80");
  fireEvent.load(image);
  expect(item).toHaveAttribute("data-state", "ready");
  expect(frame).toBe(screen.getByRole("button", { name: "预览 one.png" }));
  expect(frame).not.toHaveTextContent("正在加载");
  fireEvent.error(image);
  expect(item).toHaveAttribute("data-state", "error");
  expect(frame).toHaveTextContent("缩略图不可用");
  fireEvent.click(frame);
  expect(
    screen.getByRole("dialog", { name: "图片预览" }).querySelector("img"),
  ).toHaveAttribute("src", "/one.png");
});

it("opens the image gallery by default but honors the user's collapse and a controlled closed state", () => {
  const items = [{ id: "one", name: "one.png", image: { src: "/one.png" } }];
  const { rerender } = render(<ChatImageActivity items={items} />);
  const trigger = screen.getByRole("button", { name: "已查看 1 张图像" });
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(trigger);
  rerender(<ChatImageActivity items={items} status="running" />);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(
    screen.getByLabelText("已查看的图像").closest("[inert]"),
  ).not.toBeNull();
  rerender(<ChatImageActivity items={items} open={false} />);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("keeps command and output copying in separate hover/focus regions with distinct clipboard values", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(
    <ChatCommandOutput
      command="pnpm test"
      output="4 passed"
      status="complete"
    />,
  );
  const commandCopy = screen.getByRole("button", { name: "复制命令" });
  const outputCopy = screen.getByRole("button", { name: "复制命令输出" });
  const commandRegion = commandCopy.closest(".sf-chat-command-line")!;
  const outputRegion = outputCopy.closest(".sf-chat-command-output-wrap")!;
  expect(commandRegion).not.toContainElement(outputCopy);
  expect(outputRegion).not.toContainElement(commandCopy);
  await user.click(commandCopy);
  expect(write).toHaveBeenNthCalledWith(1, "pnpm test");
  await user.click(outputCopy);
  expect(write).toHaveBeenNthCalledWith(2, "4 passed");
});
