import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { chatDocs } from "../../docs/chat";
import { ChatComponentPreview } from "./chat";

it.each(chatDocs)(
  "renders $name independently without an application wrapper",
  (doc) => {
    const view = render(
      <ChatComponentPreview
        id={doc.id}
        values={{ label: "Independent example" }}
      />,
    );
    expect(
      view.container.querySelector(`[data-public-capability="${doc.id}"]`),
    ).not.toBeNull();
    expect(view.container.querySelector('[role="region"][aria-label="SelfUI Chat"]')).toBeNull();
    expect(view.container.querySelector(".lab-chat-controls")).toBeNull();
    view.unmount();
  },
);
it("lets a public composer submit locally without requiring a Chat application", () => {
  render(
    <ChatComponentPreview
      id="chat-composer"
      values={{ label: "Public draft" }}
    />,
  );
  fireEvent.change(screen.getByRole("textbox", { name: "Public draft" }), {
    target: { value: "Standalone" },
  });
  fireEvent.click(screen.getByRole("button", { name: "发送消息" }));
  expect(screen.getByRole("status")).toHaveTextContent("本地提交：Standalone");
  expect(screen.getByRole("textbox")).toHaveValue("");
});
it("updates the chosen capability from its own property controls", () => {
  const { rerender } = render(
    <ChatComponentPreview id="chat-header" values={{ label: "Before" }} />,
  );
  expect(screen.getByRole("heading", { name: "Before" })).toBeVisible();
  rerender(
    <ChatComponentPreview id="chat-header" values={{ label: "After" }} />,
  );
  expect(screen.getByRole("heading", { name: "After" })).toBeVisible();
});

it("previews multiple attachments independently and removes only the chosen card", () => {
  render(<ChatComponentPreview id="chat-attachments" />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  fireEvent.click(screen.getAllByRole("button", { name: /^移除 / })[0]);
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /^移除 / }));
  fireEvent.click(screen.getByRole("button", { name: "恢复示例附件" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
it("previews a four-file summary with a review action without the Chat application", () => {
  render(<ChatComponentPreview id="chat-change-summary" />);
  expect(screen.getByRole("region", { name: "文件更改" })).toHaveTextContent(
    "4 个文件已更改",
  );
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  const row = screen.getByRole("button", { name: "src/example.ts" });
  expect(within(row).getByRole("group", { name: "新增 1 行，删除 1 行" })).toBeVisible();
  fireEvent.click(row);
  expect(screen.getByRole("status")).toHaveTextContent("选中 src/example.ts");
  fireEvent.click(screen.getByRole("button", { name: "查看更改" }));
  expect(screen.getByRole("status")).toHaveTextContent("本地审阅入口");
});

it("opens the independently documented attachment preview without a Chat application", () => {
  render(<ChatComponentPreview id="chat-attachment-preview" />);
  fireEvent.click(screen.getByRole("button", { name: "打开图片预览" }));
  expect(screen.getByRole("dialog", { name: "图片预览" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "下一张图片" }));
  expect(screen.getByRole("status", { name: "第 2 张，共 2 张" })).toBeVisible();
});

it("can exercise long-list scrolling in the independent change-summary preview", () => {
  render(<ChatComponentPreview id="chat-change-summary" />);
  const toggle = screen.getByRole("button", { name: "大量文件（32）" });
  const list = screen.getByRole("region", { name: "更改文件列表" });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(within(list).getAllByRole("listitem")).toHaveLength(32);
  fireEvent.click(toggle);
  expect(within(list).getAllByRole("listitem")).toHaveLength(4);
});
