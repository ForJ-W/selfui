import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import ChatExample from "./ChatExample";
import { demoChangedFiles } from "./chat-demo";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { chatPreviewChannel } from "./chat-preview-channel";

it("shows four independently reviewable changes and two removable composer thumbnails", async () => {
  const { container } = render(<ChatExample initialScenario="files" />);
  const summary = screen.getByRole("region", { name: "文件更改" });
  expect(summary).toHaveTextContent("4 个文件已更改");
  expect(within(summary).getAllByRole("listitem")).toHaveLength(4);
  const input = screen.getByRole("textbox", { name: "输入演示消息" });
  fireEvent.change(input, { target: { value: "保留这条草稿" } });
  const composer = container.querySelector("form")!;
  expect(composer.querySelectorAll(".sf-chat-attachments li")).toHaveLength(2);
  expect(composer.querySelectorAll(".sf-chat-attachments img")).toHaveLength(2);
  for (const file of demoChangedFiles) {
    fireEvent.click(
      within(summary).getByRole("button", {
        name: file.path.split("/").at(-1),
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
    within(screen.getByLabelText("当前对话")).getByText(
      chatAttachmentExamples[1].name,
    ),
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
