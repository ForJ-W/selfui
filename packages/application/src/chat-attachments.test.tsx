import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import {
  ChatAttachments,
  ChatAttachmentPreview,
  type ChatAttachment,
} from "./index";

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

const gallery: ChatAttachment[] = [
  {
    id: "one",
    name: "one.png",
    image: {
      src: "/original-one.png",
      thumbnailSrc: "/thumb-one.png",
      alt: "First reference",
    },
  },
  { id: "file", name: "notes.txt", detail: "1 KB" },
  {
    id: "two",
    name: "two.png",
    image: { src: "/original-two.png", alt: "Second reference" },
  },
];

it("shows nameless image thumbnails and previews originals with keyboard navigation, Escape and focus return", async () => {
  const user = userEvent.setup();
  render(<ChatAttachments items={gallery} />);
  expect(screen.queryByText("one.png")).toBeNull();
  expect(screen.queryByText("two.png")).toBeNull();
  expect(screen.getByText("notes.txt")).toBeVisible();
  const trigger = screen.getByRole("button", { name: "预览 one.png" });
  expect(trigger.querySelector("img")).toHaveAttribute("src", "/thumb-one.png");
  await user.click(trigger);
  const dialog = screen.getByRole("dialog", { name: "图片预览" });
  expect(within(dialog).getByRole("img")).toHaveAttribute(
    "src",
    "/original-one.png",
  );
  fireEvent.load(within(dialog).getByRole("img"));
  expect(within(dialog).queryByText("正在加载图片…")).toBeNull();
  expect(
    within(dialog).getByRole("button", { name: "上一张图片" }),
  ).toBeDisabled();
  await user.keyboard("{ArrowRight}");
  expect(within(dialog).getByRole("img")).toHaveAttribute(
    "src",
    "/original-two.png",
  );
  expect(
    within(dialog).getByRole("status", { name: "第 2 张，共 2 张" }),
  ).toBeVisible();
  expect(
    within(dialog).getByRole("button", { name: "下一张图片" }),
  ).toBeDisabled();
  await user.click(within(dialog).getByRole("button", { name: "上一张图片" }));
  expect(within(dialog).getByRole("img")).toHaveAttribute(
    "src",
    "/original-one.png",
  );
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(trigger).toHaveFocus();
});

it("keeps preview/removal independent and never submits the surrounding composer", async () => {
  const user = userEvent.setup();
  const remove = vi.fn(),
    submit = vi.fn();
  render(
    <form onSubmit={submit}>
      <ChatAttachments items={gallery} onRemove={remove} />
    </form>,
  );
  await user.click(screen.getByRole("button", { name: "移除 one.png" }));
  expect(remove).toHaveBeenCalledExactlyOnceWith("one");
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: "预览 one.png" }));
  expect(screen.getByRole("dialog", { name: "图片预览" })).toBeVisible();
  expect(remove).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
});

it("does not revive a removed image's preview when attachments are restored", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<ChatAttachments items={gallery} />);
  await user.click(screen.getByRole("button", { name: "预览 one.png" }));
  rerender(<ChatAttachments items={gallery.slice(1)} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  rerender(<ChatAttachments items={gallery} />);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("reports failed image loads without losing the attachment and retries only on request", async () => {
  const user = userEvent.setup();
  render(<ChatAttachments items={[gallery[0]]} />);
  await user.click(screen.getByRole("button", { name: "预览 one.png" }));
  const dialog = screen.getByRole("dialog", { name: "图片预览" });
  fireEvent.error(within(dialog).getByRole("img"));
  expect(within(dialog).getByRole("alert")).toHaveTextContent(
    "图片加载失败，附件仍保留",
  );
  expect(within(dialog).queryByRole("img")).toBeNull();
  await user.click(
    within(dialog).getByRole("button", { name: "重试加载图片" }),
  );
  expect(within(dialog).getByRole("img")).toHaveAttribute(
    "src",
    "/original-one.png",
  );
  fireEvent.load(within(dialog).getByRole("img"));
  expect(within(dialog).queryByRole("alert")).toBeNull();
});

it("keeps the public viewer controlled and does not pretend non-image attachments are previewable", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { rerender } = render(
    <ChatAttachmentPreview
      items={gallery}
      activeId="file"
      onActiveIdChange={change}
    />,
  );
  expect(screen.queryByRole("dialog")).toBeNull();
  rerender(
    <ChatAttachmentPreview
      items={gallery}
      activeId="one"
      onActiveIdChange={change}
    />,
  );
  await user.click(screen.getByRole("button", { name: "下一张图片" }));
  expect(change).toHaveBeenLastCalledWith("two");
  expect(screen.getByRole("img")).toHaveAttribute("src", "/original-one.png");
  await user.click(screen.getByRole("button", { name: "关闭面板" }));
  expect(change).toHaveBeenLastCalledWith(null);
  rerender(
    <ChatAttachmentPreview
      items={gallery}
      activeId={null}
      onActiveIdChange={change}
    />,
  );
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("falls back for a broken thumbnail but still previews the original, and renders nothing when empty", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<ChatAttachments items={[gallery[0]]} />);
  const trigger = screen.getByRole("button", { name: "预览 one.png" });
  fireEvent.error(trigger.querySelector("img")!);
  expect(trigger.querySelector("img")).toBeNull();
  await user.click(trigger);
  expect(screen.getByRole("img")).toHaveAttribute("src", "/original-one.png");
  rerender(<ChatAttachments items={[]} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("list", { name: "附件" })).toBeNull();
});

it("recovers a failed attachment thumbnail when the host supplies a new source for the same ID", () => {
  const { rerender } = render(<ChatAttachments items={[gallery[0]]} />);
  const trigger = screen.getByRole("button", { name: "预览 one.png" });
  fireEvent.error(trigger.querySelector("img")!);
  expect(trigger.querySelector("img")).toBeNull();
  rerender(<ChatAttachments items={[{ ...gallery[0], image: { ...gallery[0].image!, thumbnailSrc: "/recovered.png" } }]} />);
  expect(trigger.querySelector("img")).toHaveAttribute("src", "/recovered.png");
  rerender(<ChatAttachments items={[gallery[0]]} />);
  expect(trigger.querySelector("img")).toHaveAttribute("src", gallery[0].image!.thumbnailSrc);
});
