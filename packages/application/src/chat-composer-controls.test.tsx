import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import {
  ChatComposer,
  ChatComposerMenu,
  ChatComposerModelPicker,
  ChatMessageQueue,
} from "./index";

it("uses one keyboard-accessible settings trigger for effort and model without sending", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((event) => event.preventDefault());
  function Composer() {
    const [model, setModel] = useState("first");
    const [effort, setEffort] = useState("low");
    return (
      <ChatComposer
        layout="adaptive"
        aria-label="消息"
        value="保留草稿"
        onValueChange={() => {}}
        onSubmit={submit}
        leading={
          <ChatComposerMenu
            label="附件"
            icon={<span aria-hidden="true">+</span>}
            items={[]}
          />
        }
        options={
          <ChatComposerModelPicker
            models={[
              { value: "first", label: "标准" },
              { value: "second", label: "快速" },
            ]}
            efforts={[
              { value: "low", label: "低" },
              { value: "high", label: "高" },
              { value: "off", label: "不可用", disabled: true },
            ]}
            model={model}
            effort={effort}
            onModelChange={setModel}
            onEffortChange={setEffort}
          />
        }
        trailing={<button type="submit">发送</button>}
      />
    );
  }
  render(<Composer />);
  const field = screen.getByRole("textbox", { name: "消息" });
  const form = field.closest("form")!;
  const modelButton = screen.getByRole("button", {
    name: "模型和推理强度，标准，低",
  });
  expect(form.querySelector(".sf-chat-composer-options")).toContainElement(
    modelButton,
  );
  expect(form.querySelector(".sf-chat-composer-start")).toContainElement(
    screen.getByRole("button", { name: "附件" }),
  );
  expect(form.querySelector(".sf-chat-composer-end")).toContainElement(
    screen.getByRole("button", { name: "发送" }),
  );
  modelButton.focus();
  await user.keyboard("{Enter}");
  const menu = within(screen.getByRole("menu"));
  expect(menu.getByRole("menuitemradio", { name: "低" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  expect(menu.getByRole("menuitemradio", { name: "不可用" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await user.click(menu.getByRole("menuitemradio", { name: "高" }));
  expect(screen.queryByRole("menu")).toBeNull();
  expect(modelButton).toHaveAccessibleName("模型和推理强度，标准，高");
  expect(modelButton).toHaveFocus();

  await user.keyboard("{Enter}");
  screen.getByRole("menuitem", { name: "选择模型" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("menuitemradio", { name: "标准" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await user.click(screen.getByRole("menuitemradio", { name: "快速" }));
  expect(modelButton).toHaveAccessibleName("模型和推理强度，快速，高");
  expect(field).toHaveValue("保留草稿");
  expect(submit).not.toHaveBeenCalled();
});

it("accepts file drops over controls and keeps the same focused editor when attachments expand it", () => {
  const file = new File(["demo"], "notes.txt", { type: "text/plain" });
  const onFiles = vi.fn();
  function Composer() {
    const [files, setFiles] = useState<readonly File[]>([]);
    return (
      <ChatComposer
        layout="adaptive"
        aria-label="消息"
        value="保留草稿"
        onValueChange={() => {}}
        onSubmit={(event) => event.preventDefault()}
        onFilesDrop={(items) => {
          onFiles(items);
          setFiles(items);
        }}
        leading={<button type="button">附件</button>}
        attachments={files.length ? <span>{files[0].name}</span> : undefined}
      />
    );
  }
  render(<Composer />);
  const editor = screen.getByRole<HTMLTextAreaElement>("textbox");
  const form = editor.closest("form")!;
  const tool = screen.getByRole("button", { name: "附件" });
  const transfer = { dataTransfer: { types: ["Files"], files: [file] } };
  editor.focus();
  editor.setSelectionRange(1, 2);
  expect(form).toHaveAttribute("data-layout", "compact");
  fireEvent.dragEnter(form, {
    dataTransfer: { types: ["text/plain"], files: [] },
  });
  expect(form).not.toHaveAttribute("data-drag-active");
  fireEvent.dragEnter(form, transfer);
  fireEvent.dragEnter(tool, transfer);
  fireEvent.dragLeave(form, transfer);
  expect(form).toHaveAttribute("data-drag-active");
  expect(fireEvent.drop(tool, transfer)).toBe(false);
  expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  expect(form).not.toHaveAttribute("data-drag-active");
  expect(form).toHaveAttribute("data-layout", "expanded");
  expect(
    screen.getByText("notes.txt").closest(".sf-chat-composer-attachments"),
  ).not.toBeNull();
  expect(screen.getByRole("textbox")).toBe(editor);
  expect(editor).toHaveFocus();
  expect(editor).toHaveValue("保留草稿");
  expect(editor.selectionStart).toBe(1);
  expect(editor.selectionEnd).toBe(2);
});


it("keeps the panel editor mounted and grows its field without switching to an inline layout", () => {
  function Composer({ draft }: { draft: string }) {
    return (
      <ChatComposer
        layout="panel"
        aria-label="面板消息"
        value={draft}
        attachments={draft.includes("\n") ? <span>草稿附件</span> : undefined}
        onValueChange={() => {}}
        onSubmit={(event) => event.preventDefault()}
        leading={<button type="button">附件</button>}
        trailing={<button type="submit">发送</button>}
      />
    );
  }
  const { rerender } = render(<Composer draft="" />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", {
    name: "面板消息",
  });
  const form = field.closest("form");
  expect(form).toHaveAttribute("data-layout", "panel");
  let contentHeight = 125;
  Object.defineProperty(field, "scrollHeight", { get: () => contentHeight });
  field.focus();
  rerender(<Composer draft={"第一行\n第二行"} />);
  expect(screen.getByRole("textbox", { name: "面板消息" })).toBe(field);
  expect(field).toHaveFocus();
  expect(field).toHaveStyle({ height: "125px" });
  expect(form).toHaveAttribute("data-layout", "panel");
  expect(screen.getByText("草稿附件")).toBeVisible();
  contentHeight = 300;
  rerender(<Composer draft="更长的草稿" />);
  expect(field).toHaveStyle({ height: "180px" });
  expect(form).toHaveAttribute("data-layout", "panel");
});

it("docks a queue outside the editor form and routes direct actions to the correct item", async () => {
  const user = userEvent.setup();
  const steer = vi.fn();
  const remove = vi.fn();
  const edit = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  render(
    <ChatComposer
      layout="panel"
      aria-label="独立草稿"
      value="不触发这个草稿"
      onValueChange={() => {}}
      onSubmit={submit}
      queue={
        <ChatMessageQueue
          layout="dock"
          items={[
            {
              id: "pending",
              text: "等待处理",
              attachmentCount: 1,
              previewAttachment: { id: "file", name: "notes.txt" },
            },
            { id: "locked", text: "正在发送", status: "sending" },
          ]}
          onEdit={edit}
          onRemove={remove}
          onSteer={steer}
        />
      }
    />,
  );
  const field = screen.getByRole("textbox", { name: "独立草稿" });
  const form = field.closest("form");
  const queue = screen.getByRole("region", { name: "排队消息" });
  expect(form).not.toContainElement(queue);
  expect(queue).toHaveAttribute("data-layout", "dock");
  const preview = within(queue).getByRole("button", {
    name: /等待处理.*1 个附件/,
  });
  expect(preview.querySelector(".sf-chat-queue-thumbnail")).toBeInTheDocument();
  expect(
    within(queue).getByRole("button", { name: "删除第 2 条排队消息" }),
  ).toBeDisabled();
  await user.click(within(queue).getByRole("button", { name: "引导" }));
  expect(steer).toHaveBeenCalledExactlyOnceWith("pending");
  await user.click(
    within(queue).getByRole("button", { name: "删除第 1 条排队消息" }),
  );
  expect(remove).toHaveBeenCalledExactlyOnceWith("pending");
  await user.click(
    within(queue).getByRole("button", { name: "第 1 条排队消息的操作" }),
  );
  await user.click(screen.getByRole("menuitem", { name: "编辑排队消息" }));
  expect(screen.getByRole("textbox", { name: "编辑排队消息" })).toHaveValue(
    "等待处理",
  );
  expect(field).toHaveValue("不触发这个草稿");
  expect(submit).not.toHaveBeenCalled();
});

it("shows context usage only for valid host statistics and clamps the ring at full", () => {
  const props = {
    models: [{ value: "standard", label: "标准" }],
    efforts: [],
    model: "standard",
    effort: "",
    onModelChange: () => {},
    onEffortChange: () => {},
  };
  const { rerender } = render(<ChatComposerModelPicker {...props} />);
  expect(screen.queryByRole("img", { name: /上下文用量/ })).toBeNull();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 30, limit: 100 }}
    />,
  );
  expect(screen.getByRole("img", { name: "上下文用量：30%" })).toBeVisible();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 120, limit: 100 }}
    />,
  );
  expect(screen.getByRole("img", { name: "上下文用量：100%" })).toBeVisible();
  rerender(
    <ChatComposerModelPicker
      {...props}
      contextUsage={{ used: 30, limit: 0 }}
    />,
  );
  expect(screen.queryByRole("img", { name: /上下文用量/ })).toBeNull();
});
