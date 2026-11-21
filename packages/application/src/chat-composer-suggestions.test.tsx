import { useRef, useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { useChatComposerSuggestions } from "./index";

afterEach(() => vi.unstubAllGlobals());

it("inserts @ file, folder and skill mentions and keeps slash commands separate", async () => {
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  const user = userEvent.setup();
  const command = vi.fn();
  function Harness() {
    const [value, setValue] = useState("");
    const editorRef = useRef<HTMLTextAreaElement>(null);
    const suggestions = useChatComposerSuggestions({
      value,
      onValueChange: setValue,
      editorRef,
      mentions: [
        {
          id: "src/app.tsx",
          label: "src/app.tsx",
          kind: "file",
          description: "入口文件",
        },
        {
          id: "src",
          label: "src",
          kind: "folder",
          description: "源码目录",
        },
        {
          id: "ui-review",
          label: "ui-review",
          kind: "skill",
          description: "界面审查",
        },
      ],
      commands: [
        {
          id: "plan",
          label: "切换计划模式",
          description: "只修改下一条消息",
          onSelect: command,
        },
      ],
    });
    return (
      <>
        <textarea
          ref={editorRef}
          aria-label="输入"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          {...suggestions.editorProps}
        />
        {suggestions.picker}
        <output aria-label="当前草稿">{value}</output>
      </>
    );
  }

  render(<Harness />);
  const field = screen.getByRole("textbox", { name: "输入" });
  await user.type(field, "@src");
  const mentions = screen.getByRole("listbox", { name: "提及上下文" });
  expect(mentions).toHaveTextContent("@src/app.tsx");
  expect(mentions).toHaveTextContent("@src");
  await user.click(within(screen.getByRole("option", { name: /@src\/app\.tsx/ })).getByRole("button"));
  expect(screen.getByLabelText("当前草稿").textContent).toBe("@src/app.tsx ");

  await user.clear(field);
  await user.type(field, "/pl");
  expect(screen.getByRole("listbox", { name: "斜杠命令" })).toHaveTextContent(
    "/plan",
  );
  await user.click(within(screen.getByRole("option", { name: /切换计划模式/ })).getByRole("button"));
  expect(command).toHaveBeenCalledOnce();

  await user.clear(field);
  await user.type(field, "@");
  const mentionList = screen.getByRole("listbox", { name: "提及上下文" });
  const mentionPicker = mentionList.closest(".sf-chat-suggestion-picker");
  expect(mentionList).toBeVisible();
  expect(mentionPicker).toHaveAttribute("data-open");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("listbox", { name: "提及上下文" })).toBeNull();
  expect(mentionPicker).not.toHaveAttribute("data-open");
});