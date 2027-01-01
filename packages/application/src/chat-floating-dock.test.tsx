import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ChatContent,
  ChatFloatingDock,
  ChatMessage,
  ChatTaskRun,
  ChatThread,
  ChatToolCall,
  ChatTurn,
  ChatUserMessage,
  type ChatFloatingDockMode,
} from "./index";

describe("ChatFloatingDock", () => {
  it("transitions uncontrolled through pill -> peek -> expanded -> peek -> pill and preserves full task details", async () => {
    const user = userEvent.setup();
    render(
      <ChatFloatingDock
        defaultMode="pill"
        placement="overlay"
        title="检查桌面状态"
        subtitle="MAC"
        status="running"
        statusLabel="执行中"
        peekContent={<span>正在分析画面...</span>}
        banner={<div role="note">待确认操作</div>}
        composer={<input aria-label="指令输入" />}
      >
        <ChatThread>
          <ChatTurn label="看得到桌面吗">
            <ChatUserMessage text="看得到桌面吗" allowEditing={false} />
            <ChatMessage speaker="assistant">
              <ChatTaskRun defaultOpen={false} status="running" label="正在执行 · 已完成 1 个操作">
                <ChatToolCall kind="image" label="查看屏幕" status="complete" defaultOpen={false}>
                  <span>截图分辨率 1920x1080</span>
                </ChatToolCall>
              </ChatTaskRun>
              <ChatContent appearance="agent" text="可以看到桌面窗口。" />
            </ChatMessage>
          </ChatTurn>
        </ChatThread>
      </ChatFloatingDock>,
    );

    const section = document.querySelector(".sf-chat-floating-dock")!;
    expect(section).toHaveAttribute("data-mode", "pill");
    expect(section).toHaveAttribute("data-placement", "overlay");
    expect(screen.getByLabelText("指令输入")).toBeVisible();
    expect(screen.queryByText("正在分析画面...")).not.toBeInTheDocument();
    expect(screen.queryByText("可以看到桌面窗口。")).not.toBeInTheDocument();

    // pill -> peek
    await user.click(screen.getByRole("button", { name: "展开对话" }));
    expect(section).toHaveAttribute("data-mode", "peek");
    expect(screen.getByText("正在分析画面...")).toBeVisible();
    expect(screen.queryByText("可以看到桌面窗口。")).not.toBeInTheDocument();
    expect(screen.getByText("执行中")).toBeVisible();

    // peek -> expanded
    const titleToggle = screen.getByRole("button", { name: /检查桌面状态/ });
    expect(titleToggle).toHaveAttribute("aria-expanded", "false");
    await user.click(titleToggle);
    expect(section).toHaveAttribute("data-mode", "expanded");
    expect(titleToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("可以看到桌面窗口。")).toBeVisible();
    expect(screen.getByRole("note")).toHaveTextContent("待确认操作");

    // Nested ChatTaskRun/ChatToolCall details remain interactive inside expanded dock.
    const taskToggle = screen.getByRole("button", { name: /正在执行 · 已完成 1 个操作/ });
    expect(taskToggle).toHaveAttribute("aria-expanded", "false");
    await user.click(taskToggle);
    expect(taskToggle).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: /查看屏幕/ }));
    expect(screen.getByText("截图分辨率 1920x1080")).toBeVisible();

    // expanded -> peek via minimize button
    await user.click(screen.getByRole("button", { name: "收起对话" }));
    expect(section).toHaveAttribute("data-mode", "peek");

    // peek -> pill via minimize button
    await user.click(screen.getByRole("button", { name: "最小化为输入条" }));
    expect(section).toHaveAttribute("data-mode", "pill");
  });

  it("collapses expanded mode on Escape unless focus is inside a menu or dialog", async () => {
    const user = userEvent.setup();
    render(
      <ChatFloatingDock
        defaultMode="expanded"
        title="远程对话"
        collapseTo="pill"
        status="error"
        statusLabel="异常"
        composer={<input aria-label="输入" />}
      >
        <div>
          <div role="dialog">
            <input aria-label="弹窗输入" />
          </div>
          <p>对话正文</p>
        </div>
      </ChatFloatingDock>,
    );

    const section = document.querySelector(".sf-chat-floating-dock")!;
    expect(section).toHaveAttribute("data-mode", "expanded");

    // Escape inside nested dialog must not collapse the dock.
    await user.click(screen.getByLabelText("弹窗输入"));
    await user.keyboard("{Escape}");
    expect(section).toHaveAttribute("data-mode", "expanded");

    // Escape inside composer collapses to collapseTo ("pill").
    await user.click(screen.getByLabelText("输入"));
    await user.keyboard("{Escape}");
    expect(section).toHaveAttribute("data-mode", "pill");
  });

  it("supports controlled mode updates", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    function Harness() {
      const [mode, setMode] = useState<ChatFloatingDockMode>("peek");
      return (
        <ChatFloatingDock
          mode={mode}
          onModeChange={(next) => {
            onModeChange(next);
            setMode(next);
          }}
          title="受控会话"
          composer={<input aria-label="受控输入" />}
        >
          <p>受控内容</p>
        </ChatFloatingDock>
      );
    }

    render(<Harness />);
    await user.click(screen.getByRole("button", { name: /受控会话/ }));
    expect(onModeChange).toHaveBeenCalledWith("expanded");
    expect(screen.getByText("受控内容")).toBeVisible();
  });
});
