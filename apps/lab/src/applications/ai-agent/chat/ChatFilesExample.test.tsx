import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import ChatExample from "./ChatExample";
import { demoChangedFiles, demoChangesFor } from "./chat-demo";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { chatPreviewChannel } from "./chat-preview-channel";

it("shows four independently reviewable changes and two removable composer thumbnails", async () => {
  const { container } = render(<ChatExample initialScenario="files" />);
  const summary = screen.getByRole("region", { name: "文件更改" });
  expect(summary).toHaveTextContent("4 个文件已更改");
  expect(within(summary).getAllByRole("listitem")).toHaveLength(4);
  expect(within(summary.querySelector("header")!).getByRole("button", { name: "查看更改" })).toBeVisible();
  const input = screen.getByRole("textbox", { name: "输入演示消息" });
  fireEvent.change(input, { target: { value: "保留这条草稿" } });
  const composer = container.querySelector("form")!;
  expect(composer.querySelectorAll(".sf-chat-attachments li")).toHaveLength(2);
  expect(composer.querySelectorAll(".sf-chat-attachments img")).toHaveLength(2);
  for (const file of demoChangedFiles) {
    const row = within(summary).getByRole("button", { name: file.path });
    const added = file.lines.filter((line) => line.kind === "add").length;
    const removed = file.lines.filter((line) => line.kind === "remove").length;
    expect(within(row).getByRole("group", { name: `新增 ${added} 行，删除 ${removed} 行` })).toBeVisible();
    fireEvent.click(
      within(summary).getByRole("button", {
        name: file.path,
      }),
    );
    const review = await screen.findByRole("dialog", {
      name: `文件审阅：${file.path}`,
    });
    expect(
      within(review).getByText(
        file.lines.find((line) => line.kind === "add")!.text.trim(),
      ),
    ).toBeVisible();
    fireEvent.click(within(review).getByRole("button", { name: "关闭面板" }));
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("保留这条草稿");
  }
  fireEvent.click(
    screen.getByRole("button", {
      name: `移除 ${chatAttachmentExamples[0].name}`,
    }),
  );
  expect(composer.querySelectorAll(".sf-chat-attachments li")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "发送演示消息" }));
  expect(
    within(screen.getByLabelText("当前对话")).getByRole("button", {
      name: `预览 ${chatAttachmentExamples[1].name}`,
    }),
  ).toBeVisible();
  expect(composer.querySelector(".sf-chat-attachments")).toBeNull();
  expect(input).toHaveValue("");
});

it("restores the fixture idempotently without replacing the draft or host-selected attachments", () => {
  const host = document.createElement("iframe");
  document.body.append(host);
  const parent = host.contentWindow!;
  vi.stubGlobal("parent", parent);
  vi.spyOn(parent, "postMessage").mockImplementation(() => {});
  try {
    const { container } = render(<ChatExample embeddedPreview />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "第一行\n第二行" } });
    fireEvent.change(screen.getByLabelText("选择本地附件"), {
      target: { files: [new File(["metadata"], "notes.txt")] },
    });
    const selectFiles = () =>
      act(() =>
        window.dispatchEvent(
          new MessageEvent("message", {
            origin: window.location.origin,
            source: parent,
            data: {
              channel: chatPreviewChannel,
              type: "command",
              action: "select",
              scenario: "files",
            },
          }),
        ),
      );
    selectFiles();
    selectFiles();
    expect(
      container.querySelectorAll("form .sf-chat-attachments li"),
    ).toHaveLength(3);
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("第一行\n第二行");
    expect(
      screen.getByRole("button", { name: "移除 notes.txt" }),
    ).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    host.remove();
  }
});

it("uses the same 32-file fixture in the chat summary and full file review", async () => {
  const user = userEvent.setup();
  render(<ChatExample initialScenario="many-files" />);
  const summary = screen.getByRole("region", { name: "文件更改" });
  const list = within(summary).getByRole("region", { name: "更改文件列表" });
  expect(summary).toHaveTextContent("32 个文件已更改");
  expect(within(list).getAllByRole("listitem")).toHaveLength(32);
  await user.click(within(summary).getByRole("button", { name: "查看更改" }));
  const review = screen.getByRole("dialog", {
    name: `文件审阅：${demoChangedFiles[0].path}`,
  });
  await user.click(within(review).getByRole("combobox", { name: "选择审阅文件" }));
  const lastFile = demoChangesFor("many-files").at(-1)!;
  await user.click(await screen.findByRole("option", { name: lastFile.path }));
  expect(screen.getByRole("dialog", { name: `文件审阅：${lastFile.path}` })).toBeVisible();
});
