import { StrictMode } from "react";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useChatAttachmentImages, type ChatAttachment } from "@selfui/application";
import ChatExample from "./ChatExample";

function blobURLs() {
  let sequence = 0;
  const create = vi.fn(() => `blob:http://localhost/test-${++sequence}`);
  const revoke = vi.fn();
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = create;
      static revokeObjectURL = revoke;
    },
  );
  return { create, revoke };
}
afterEach(() => vi.unstubAllGlobals());

it("owns only local image URLs and retains them until the last displayed reference disappears", () => {
  const { create, revoke } = blobURLs();
  const { result, rerender, unmount } = renderHook(
    ({ items }) => useChatAttachmentImages(items),
    { initialProps: { items: [] as ChatAttachment[] } },
  );
  expect(
    result.current(new File(["text"], "notes.txt", { type: "text/plain" })),
  ).toEqual({});
  const local = result.current(
    new File(["image"], "one.png", { type: "image/png" }),
  );
  expect(create).toHaveBeenCalledOnce();
  const attachment = { id: "a", name: "one.png", image: local.image };
  // A stale effect before the attachment commits must not revoke its newly created URL.
  rerender({ items: [] });
  expect(revoke).not.toHaveBeenCalled();
  rerender({ items: [attachment] });
  rerender({ items: [attachment, { ...attachment, id: "history" }] });
  rerender({ items: [{ ...attachment, id: "history" }] });
  expect(revoke).not.toHaveBeenCalled();
  rerender({
    items: [
      { id: "sample", name: "sample.png", image: { src: "/bundled.svg" } },
    ],
  });
  expect(revoke).toHaveBeenCalledExactlyOnceWith(local.image!.src);
  unmount();
  expect(revoke).toHaveBeenCalledOnce();
});

it("cleans pending resources on unmount and marks preview creation failures explicitly", () => {
  const { create, revoke } = blobURLs();
  const { result, unmount } = renderHook(() => useChatAttachmentImages([]));
  const image = result.current(
    new File(["image"], "one.png", { type: "image/png" }),
  ).image!;
  create.mockImplementationOnce(() => {
    throw Error("unavailable");
  });
  expect(
    result.current(new File(["image"], "two.png", { type: "image/png" })),
  ).toEqual({ previewError: true });
  unmount();
  expect(revoke).toHaveBeenCalledExactlyOnceWith(image.src);
});

it("retains image URLs while a chat is in history and releases them on unmount", async () => {
  const { create, revoke } = blobURLs();
  const { unmount } = render(
    <StrictMode>
      <ChatExample />
    </StrictMode>,
  );
  const input = screen.getByRole("textbox", { name: "输入演示消息" });
  fireEvent.change(screen.getByLabelText("选择本地附件"), {
    target: {
      files: [new File(["image"], "local.png", { type: "image/png" })],
    },
  });
  expect(create).toHaveBeenCalledOnce();
  fireEvent.change(input, { target: { value: "保留草稿" } });
  fireEvent.click(screen.getByRole("button", { name: "预览 local.png" }));
  const dialog = screen.getByRole("dialog", { name: "图片预览" });
  expect(within(dialog).getByRole("img")).toHaveAttribute(
    "src",
    "blob:http://localhost/test-1",
  );
  fireEvent.click(within(dialog).getByRole("button", { name: "关闭面板" }));
  expect(input).toHaveValue("保留草稿");
  fireEvent.click(screen.getByRole("button", { name: "发送演示消息" }));
  expect(
    within(screen.getByLabelText("当前对话")).getByRole("button", {
      name: "预览 local.png",
    }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "停止当前演示" }));
  fireEvent.change(input, { target: { value: "下一轮" } });
  fireEvent.click(screen.getByRole("button", { name: "发送演示消息" }));
  expect(
    within(screen.getAllByLabelText("先前的对话")[1]).getByRole("button", {
      name: "预览 local.png",
    }),
  ).toBeVisible();
  expect(revoke).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "打开会话导航" }));
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "新聊天" })),
  );
  expect(revoke).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /^修复输入框的换行布局，/ }));
  expect(screen.getByRole("button", { name: "预览 local.png" })).toBeVisible();
  unmount();
  expect(revoke).toHaveBeenCalledExactlyOnceWith("blob:http://localhost/test-1");
});

it("keeps the file with an explicit message if the browser cannot create its local preview", () => {
  const { create, revoke } = blobURLs();
  create.mockImplementationOnce(() => {
    throw Error("unavailable");
  });
  render(<ChatExample />);
  fireEvent.change(screen.getByLabelText("选择本地附件"), {
    target: {
      files: [new File(["image"], "local.png", { type: "image/png" })],
    },
  });
  expect(screen.getByText("local.png")).toBeVisible();
  expect(screen.getByText("图片预览不可用 · 仅本地")).toBeVisible();
  expect(screen.queryByRole("button", { name: "预览 local.png" })).toBeNull();
  expect(revoke).not.toHaveBeenCalled();
});
