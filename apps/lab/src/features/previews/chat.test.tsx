import { fireEvent, render, screen } from "@testing-library/react";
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
    expect(view.container.querySelector(".lab-chat-example")).toBeNull();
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
  fireEvent.click(screen.getByRole("button", { name: "发送" }));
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
