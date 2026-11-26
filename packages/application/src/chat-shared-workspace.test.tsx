import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@selfui/core";
import { expect, it, vi } from "vitest";
import {
  ChatCommandActivity,
  ChatComposer,
  ChatHeader,
  ChatHeaderActions,
  ChatHistorySidebar,
  ChatProjectDialog,
  ChatReplyActions,
  ChatUserMessage,
  ChatWorkspace,
  useChatAttachmentPicker,
  useChatConversationActions,
  useChatWorkspaceControls,
} from "./index";

it("keeps the row's own ellipsis trigger on the common surface and shares its commands with the header", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  const fork = vi.fn();
  const chat = { id: "a", title: "示例聊天" };
  function Example() {
    const actions = useChatConversationActions({
      conversations: [chat],
      commands: { fork },
      clipboard: { copyId: true, getTranscript: () => "# 聊天记录" },
    });
    const items = actions.itemsFor(chat);
    return (
      <>
        <ChatHistorySidebar
          onSelect={() => {}}
          groups={[
            { id: "g", title: "最近", items: [{ ...chat, actions: items }] },
          ]}
          toolbar={actions.status}
        />
        <ChatHeader
          title={chat.title}
          actions={<ChatHeaderActions items={items} />}
        />
      </>
    );
  }
  render(<Example />);
  const rowMenu = screen.getByRole("button", { name: "示例聊天的聊天操作" });
  expect(rowMenu).toHaveClass("sf-chat-session-menu-trigger");
  await user.click(rowMenu);
  expect(rowMenu).toHaveAttribute("data-state", "open");
  await user.click(screen.getByRole("menuitem", { name: "分支聊天" }));
  expect(fork).toHaveBeenCalledExactlyOnceWith("a");
  await user.click(screen.getByRole("button", { name: "聊天操作" }));
  screen.getByRole("menuitem", { name: "复制" }).focus();
  await user.keyboard("{ArrowRight}");
  await user.click(screen.getByRole("menuitem", { name: "复制为 Markdown" }));
  expect(writeText).toHaveBeenCalledExactlyOnceWith("# 聊天记录");
  expect(await screen.findByRole("status")).toHaveTextContent("已复制聊天内容");
});

it("keeps the active review scoped to the conversation and selects only known files", () => {
  const files = [
    { path: "main.ts", lines: [] },
    { path: "main.test.ts", lines: [] },
  ];
  const { result, rerender } = renderHook(
    (conversationId) =>
      useChatWorkspaceControls({ conversationId, canFind: true }),
    { initialProps: "a" },
  );
  act(() => result.current.openReview(files[0], files));
  expect(result.current.reviewOpen).toBe(true);
  act(() => result.current.reviewProps.onSelectFile("main.test.ts"));
  act(() => result.current.reviewProps.onSelectFile("unknown.ts"));
  expect(result.current.reviewProps.file).toBe(files[1]);
  act(() => result.current.findToggle!.onToggle());
  expect(result.current.find.open).toBe(true);
  act(() => result.current.reset());
  rerender("b");
  expect(result.current.find.open).toBe(false);
  expect(result.current.reviewProps.file).toBeNull();
  rerender("a");
  expect(result.current.reviewOpen).toBe(false);
});

it("shares native file picking, text-preserving paste, and drop without delivering a file twice", async () => {
  const user = userEvent.setup();
  const onFiles = vi.fn();
  const file = new File(["hello"], "notes.txt");
  function AttachmentExample() {
    const picker = useChatAttachmentPicker(onFiles);
    return (
      <ChatWorkspace onFilesDrop={onFiles} aria-label="文件区域">
        <Button onClick={picker.open}>选择文件</Button>
        {picker.input}
        <ChatComposer
          aria-label="消息"
          value=""
          onSubmit={() => {}}
          onValueChange={() => {}}
          onFilesPaste={onFiles}
          onFilesDrop={onFiles}
        />
      </ChatWorkspace>
    );
  }
  render(<AttachmentExample />);
  const input = screen.getByLabelText("选择本地附件");
  const open = vi.spyOn(input, "click");
  await user.click(screen.getByRole("button", { name: "选择文件" }));
  expect(open).toHaveBeenCalledOnce();
  fireEvent.change(input, { target: { files: [file] } });
  expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  const field = screen.getByRole("textbox", { name: "消息" });
  onFiles.mockClear();
  expect(
    fireEvent.paste(field, {
      clipboardData: { files: [file], getData: () => "keep pasted text" },
    }),
  ).toBe(true);
  expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  expect(
    fireEvent.paste(field, {
      clipboardData: { files: [file], getData: () => "" },
    }),
  ).toBe(false);
  onFiles.mockClear();
  fireEvent.drop(field.closest("form")!, {
    dataTransfer: { types: ["Files"], files: [file] },
  });
  expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  fireEvent.drop(screen.getByLabelText("文件区域"), {
    dataTransfer: { types: ["Files"], files: [file] },
  });
  expect(onFiles).toHaveBeenCalledTimes(2);
});

it("forwards image-only and camera constraints to the native picker", () => {
  function CameraPicker() {
    const picker = useChatAttachmentPicker(vi.fn(), {
      accept: "image/*",
      multiple: false,
      capture: "environment",
      label: "拍照",
    });
    return picker.input;
  }
  render(<CameraPicker />);
  const input = screen.getByLabelText("拍照");
  expect(input).toHaveAttribute("accept", "image/*");
  expect(input).toHaveAttribute("capture", "environment");
  expect(input).not.toHaveAttribute("multiple");
});

it("restores focus when cancelling a user edit and gives replies mutually exclusive feedback", async () => {
  const user = userEvent.setup();
  const onEdit = vi.fn();
  const onFeedbackChange = vi.fn();
  render(
    <>
      <ChatUserMessage text="不改动的内容" onEdit={onEdit} />
      <ChatReplyActions allowFeedback onFeedbackChange={onFeedbackChange} />
    </>,
  );
  await user.click(screen.getByRole("button", { name: "编辑消息" }));
  const editor = screen.getByRole("textbox", { name: "编辑消息" });
  expect(editor).toHaveFocus();
  const form = editor.closest("form");
  expect(form).toHaveClass("sf-chat-inline-edit");
  expect(form?.querySelector(".sf-chat-inline-edit-editor")).toContainElement(
    editor,
  );
  const actions = form?.querySelector(".sf-chat-inline-edit-actions");
  const cancel = within(form!).getByRole("button", { name: "取消" });
  const send = within(form!).getByRole("button", { name: "发送" });
  expect(actions).toContainElement(cancel);
  expect(actions).toContainElement(send);
  expect(cancel).toHaveAttribute("type", "button");
  expect(send).toHaveAttribute("type", "submit");
  await user.type(editor, "临时文本");
  await user.keyboard("{Escape}");
  expect(onEdit).not.toHaveBeenCalled();
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "编辑消息" })).toHaveFocus(),
  );
  expect(screen.getByText("不改动的内容")).toBeVisible();
  const up = screen.getByRole("button", { name: "有帮助" });
  const down = screen.getByRole("button", { name: "没有帮助" });
  await user.click(up);
  await user.click(down);
  expect(up).toHaveAttribute("aria-pressed", "false");
  expect(down).toHaveAttribute("aria-pressed", "true");
  await user.click(down);
  expect(onFeedbackChange.mock.calls).toEqual([["up"], ["down"], [null]]);
});

it("supports hover-revealed reply footers and a semantic timestamp", () => {
  const reply = (
    <div className="sf-chat-reply">
      <ChatReplyActions
        copy="回复正文"
        onFork={() => {}}
        revealOnHover
        timestamp={{
          label: "9:46",
          dateTime: "2026-11-26T09:46:00+08:00",
          title: "2026年11月26日 09:46",
        }}
      />
    </div>
  );
  const { rerender } = render(reply);
  const actions = screen.getByRole("group", { name: "回复操作" });
  const time = screen.getByText("9:46");
  expect(actions).toHaveAttribute("data-reveal", "hover");
  expect(time.tagName).toBe("TIME");
  expect(time).toHaveAttribute("dateTime", "2026-11-26T09:46:00+08:00");
  expect(time).toHaveAttribute("title", "2026年11月26日 09:46");
  rerender(
    <div className="sf-chat-reply">
      <ChatReplyActions copy="回复正文" timestamp={{ label: "9:46" }} />
    </div>,
  );
  expect(screen.getByRole("group", { name: "回复操作" })).not.toHaveAttribute(
    "data-reveal",
  );
});

it("places the user timestamp before copy and edit controls", () => {
  render(
    <ChatUserMessage
      text="检查对齐"
      onEdit={() => {}}
      timestamp={{
        label: "11:28",
        dateTime: "2026-11-26T11:28:00+08:00",
        title: "2026年11月26日 11:28",
      }}
    />,
  );
  const actions = screen.getByRole("group", { name: "用户消息操作" });
  const time = within(actions).getByText("11:28");
  const copy = within(actions).getByRole("button", { name: "复制用户消息" });
  const edit = within(actions).getByRole("button", { name: "编辑消息" });

  expect(time.tagName).toBe("TIME");
  expect(time).toHaveClass("sf-chat-message-time", "sf-chat-request-time");
  expect(time).toHaveAttribute("dateTime", "2026-11-26T11:28:00+08:00");
  expect(actions.firstElementChild).toBe(time);
  expect(actions.children[1]).toContainElement(copy);
  expect(actions.children[2]).toBe(edit);
});

it("honors a manually collapsed command when its run status changes", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <ChatCommandActivity
      command="test"
      output="progress"
      status="running"
      durationMs={1100}
    />,
  );
  const summary = screen.getByRole("button", { name: /^正在运行/ });
  expect(summary).toHaveAttribute("aria-expanded", "true");
  await user.click(summary);
  rerender(
    <ChatCommandActivity
      command="test"
      output="failed"
      status="error"
      durationMs={2200}
    />,
  );
  expect(screen.getByRole("button", { name: /^运行失败/ })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

it("validates a project name and keeps it editable on host rejection", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  const onCreate = vi
    .fn()
    .mockRejectedValueOnce(new Error("宿主拒绝创建"))
    .mockResolvedValue(undefined);
  render(
    <ChatProjectDialog
      onClose={onClose}
      onCreate={onCreate}
      validate={(name) =>
        name === "已有项目" ? "已存在同名项目。" : undefined
      }
    />,
  );
  const dialog = within(screen.getByRole("dialog", { name: "添加项目" }));
  const field = dialog.getByRole("textbox", { name: "项目名称" });
  const submit = dialog.getByRole("button", { name: "添加" });
  expect(submit).toBeDisabled();
  expect(field).toHaveFocus();
  await user.type(field, "已有项目");
  expect(submit).toBeDisabled();
  expect(dialog.getByRole("alert")).toHaveTextContent("已存在同名项目");
  await user.clear(field);
  await user.type(field, " 新项目 ");
  await user.click(submit);
  expect(await dialog.findByRole("alert")).toHaveTextContent("宿主拒绝创建");
  expect(field).toHaveValue(" 新项目 ");
  expect(onClose).not.toHaveBeenCalled();
  await user.click(submit);
  expect(onCreate.mock.calls).toEqual([["新项目"], ["新项目"]]);
  expect(onClose).toHaveBeenCalledOnce();
});
