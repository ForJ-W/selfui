import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ChatAttachments } from "./index";

it("renders host-owned decorative thumbnails, full filename titles and per-id removal", () => {
  const remove = vi.fn();
  const name = "chat-composer-attachment-reference-with-a-very-long-name.png";
  const items = [
    { id: "one", name, thumbnail: <img src="/fixture.svg" alt="" /> },
    { id: "two", name: "<notes>.txt", detail: "1 KB" },
  ];
  const { rerender } = render(
    <ChatAttachments items={items} onRemove={remove} />,
  );
  const list = screen.getByRole("list", { name: "附件" });
  const rows = within(list).getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(screen.getByTitle(name)).toHaveTextContent(name);
  expect(rows[0].querySelector("img")).toHaveAttribute("src", "/fixture.svg");
  expect(
    rows[0].querySelector(".sf-chat-attachment-thumbnail"),
  ).toHaveAttribute("aria-hidden", "true");
  expect(
    rows[1].querySelector(".sf-chat-attachment-thumbnail svg"),
  ).not.toBeNull();
  expect(within(list).queryByRole("img")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: `移除 ${name}` }));
  expect(remove).toHaveBeenCalledExactlyOnceWith("one");
  // Only the host controls which entries remain, including thumbnail lifetime.
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  rerender(<ChatAttachments items={[items[1]]} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText("<notes>.txt")).toBeVisible();
});
