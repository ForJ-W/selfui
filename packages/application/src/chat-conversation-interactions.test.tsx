import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import {
  ChatConversationSidebar,
  ChatMessage,
  ChatThread,
  chatHistoryDefaults,
  useChatConversationActions,
  type ChatConversation,
  type ChatConversationCommands,
} from "./index";

it("shows the activity bell's badge for unread or blocked chats, not for an ordinary run", async () => {
  const user = userEvent.setup();
  function Sidebar({ conversations }: { conversations: ChatConversation[] }) {
    const [preferences, setPreferences] = useState({ ...chatHistoryDefaults, activity: false });
    const actions = useChatConversationActions({ conversations, commands: {} });
    return (
      <ChatConversationSidebar
        conversations={conversations}
        actions={actions}
        preferences={preferences}
        onPreferencesChange={setPreferences}
        onSelect={() => {}}
        searchOpen={false}
        onSearchOpenChange={() => {}}
      />
    );
  }
  const running = { id: "a", title: "运行中", status: "running" } as const;
  const { rerender } = render(<Sidebar conversations={[running]} />);
  const button = screen.getByRole("button", { name: "查看活动" });
  expect(button).toHaveAttribute("aria-pressed", "false");
  expect(button.querySelector("svg")).toHaveAttribute("viewBox", "0 0 16 16");
  expect(button.querySelector(".sf-chat-activity-view-dot")).toBeNull();

  rerender(<Sidebar conversations={[{ ...running, unread: true }]} />);
  expect(screen.getByRole("button", { name: "查看活动，有聊天需要处理" })).toBe(button);
  expect(button.querySelector(".sf-chat-activity-view-dot")).not.toBeNull();
  await user.click(button);
  expect(button).toHaveAccessibleName("关闭活动视图");
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("region", { name: "优先事项" })).toBeVisible();

  rerender(<Sidebar conversations={[{ ...running, status: "waiting" }]} />);
  expect(button.querySelector(".sf-chat-activity-view-dot")).not.toBeNull();
  rerender(<Sidebar conversations={[running]} />);
  expect(button.querySelector(".sf-chat-activity-view-dot")).toBeNull();
  await user.click(button);
  expect(button).toHaveAccessibleName("查看活动");
});

it("keeps Projects and Recents independent, with real status while collapsed and no footer", async () => {
  const user = userEvent.setup();
  const create = vi.fn();
  const add = vi.fn();
  const conversations: ChatConversation[] = [
    { id: "p", title: "项目任务", projectId: "project", status: "running" },
    { id: "r", title: "独立聊天", unread: true },
  ];
  function Sidebar() {
    const [preferences, setPreferences] = useState(chatHistoryDefaults);
    const actions = useChatConversationActions({ conversations, commands: {} });
    return (
      <ChatConversationSidebar
        conversations={conversations}
        projects={[{ id: "project", title: "示例项目" }]}
        actions={actions}
        preferences={preferences}
        onPreferencesChange={setPreferences}
        onSelect={() => {}}
        onCreate={create}
        onAddProject={add}
        searchOpen={false}
        onSearchOpenChange={() => {}}
      />
    );
  }
  const { container } = render(<Sidebar />);
  const projects = within(screen.getByRole("region", { name: "项目" }));
  const recent = within(screen.getByRole("region", { name: "最近" }));
  expect(projects.getByRole("region", { name: "示例项目" })).toBeVisible();
  expect(recent.getByRole("button", { name: /^独立聊天/ })).toBeVisible();
  expect(recent.queryByRole("button", { name: /^项目任务/ })).toBeNull();
  expect(screen.queryByRole("region", { name: "已置顶" })).toBeNull();
  expect(container.querySelector(".sf-chat-history-sidebar-footer")).toBeNull();

  const projectToggle = projects.getByRole("button", { name: "折叠项目" });
  await user.click(projectToggle);
  expect(projectToggle).toHaveAttribute("aria-expanded", "false");
  expect(projects.queryByRole("region", { name: "示例项目" })).toBeNull();
  expect(projects.getByRole("img", { name: "运行中" })).toBeVisible();
  expect(recent.getByRole("button", { name: /^独立聊天/ })).toBeVisible();
  await user.click(projects.getByRole("button", { name: "添加项目" }));
  expect(add).toHaveBeenCalledTimes(1);

  const recentToggle = recent.getByRole("button", { name: "折叠最近" });
  recentToggle.focus();
  await user.keyboard("{Enter}");
  expect(recentToggle).toHaveAttribute("aria-expanded", "false");
  expect(recent.getByRole("img", { name: "有未读聊天" })).toBeVisible();
  await user.click(recent.getByRole("button", { name: "在最近中新建聊天" }));
  expect(create).toHaveBeenCalledExactlyOnceWith();
  await user.click(projectToggle);
  expect(projects.getByRole("region", { name: "示例项目" })).toBeVisible();
  expect(projects.queryByRole("img", { name: "运行中" })).toBeNull();
});

// Uses only a host callback, with no network, persistence or auto-approved mutation.
it("leaves running chat data unchanged when a confirmed operation fails", async () => {
  const user = userEvent.setup();
  const remove = vi.fn(async () => {
    throw new Error("宿主拒绝删除");
  });
  const conversations = [
    { id: "a", title: "有运行的任务", status: "running" as const },
  ];
  function Sidebar({ commands }: { commands: ChatConversationCommands }) {
    const actions = useChatConversationActions({ conversations, commands });
    return (
      <>
        <ChatConversationSidebar
          conversations={conversations}
          actions={actions}
          currentId="a"
          preferences={chatHistoryDefaults}
          onPreferencesChange={() => {}}
          onSelect={() => {}}
          searchOpen={false}
          onSearchOpenChange={() => {}}
        />
        {actions.dialogs}
      </>
    );
  }
  render(<Sidebar commands={{ delete: remove }} />);
  expect(screen.queryByRole("button", { name: "新聊天" })).toBeNull();
  const row = screen.getByRole("button", { name: "有运行的任务，运行中" });
  fireEvent.contextMenu(row);
  const menu = within(screen.getByRole("menu"));
  expect(menu.queryByRole("menuitem", { name: "置顶聊天" })).toBeNull();
  await user.click(menu.getByRole("menuitem", { name: "永久删除" }));
  const confirm = within(screen.getByRole("alertdialog"));
  expect(remove).not.toHaveBeenCalled();
  await user.click(confirm.getByRole("button", { name: "删除" }));
  expect(await confirm.findByRole("alert")).toHaveTextContent("宿主拒绝删除");
  expect(remove).toHaveBeenCalledExactlyOnceWith(["a"]);
  expect(row).toHaveAttribute("aria-current", "page");
});

it("finds literal text across inline markup, excludes closed details, and cycles through matches", () => {
  const close = vi.fn();
  render(
    <ChatThread find={{ open: true, onClose: close }}>
      <ChatMessage speaker="assistant">
        <p>
          Find <strong>[the text]</strong> exactly.
        </p>
        <p>Find [the text] again.</p>
        <p hidden>Find [the text] hidden.</p>
      </ChatMessage>
    </ChatThread>,
  );
  const field = screen.getByRole("textbox", { name: "在此聊天中查找" });
  fireEvent.change(field, { target: { value: "find [the text]" } });
  expect(screen.getByText("1 / 2")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "下一处" }));
  expect(screen.getByText("2 / 2")).toBeVisible();
  fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
  expect(screen.getByText("1 / 2")).toBeVisible();
  fireEvent.keyDown(field, { key: "Escape" });
  expect(close).toHaveBeenCalledOnce();
});

it("exposes archived recovery, new-window and temporary lifecycle actions", async () => {
  const user = userEvent.setup();
  const setArchived = vi.fn();
  const openInNewWindow = vi.fn();
  const createTemporary = vi.fn();
  const conversations: ChatConversation[] = [
    { id: "active", title: "活跃聊天", temporary: true },
    { id: "archived", title: "已归档聊天", archived: true },
  ];
  function Sidebar() {
    const [preferences, setPreferences] = useState(chatHistoryDefaults);
    const actions = useChatConversationActions({
      conversations,
      commands: { setArchived, openInNewWindow },
    });
    return (
      <>
        <ChatConversationSidebar
          conversations={conversations}
          actions={actions}
          preferences={preferences}
          onPreferencesChange={setPreferences}
          onCreate={() => {}}
          onCreateTemporary={createTemporary}
          onSelect={() => {}}
          searchOpen={false}
          onSearchOpenChange={() => {}}
        />
        {actions.dialogs}
      </>
    );
  }
  render(<Sidebar />);
  const archived = within(screen.getByRole("region", { name: "已归档" }));
  const archivedRow = archived.getByRole("button", {
    name: "已归档聊天",
  });
  fireEvent.contextMenu(archivedRow);
  let menu = within(screen.getByRole("menu"));
  expect(menu.getByRole("menuitem", { name: "恢复聊天" })).toBeVisible();
  expect(menu.queryByRole("menuitem", { name: "置顶聊天" })).toBeNull();
  await user.click(menu.getByRole("menuitem", { name: "恢复聊天" }));
  expect(setArchived).toHaveBeenCalledWith(["archived"], false);

  const activeRow = screen.getByRole("button", {
    name: "活跃聊天",
  });
  expect(activeRow).toHaveTextContent("临时");
  fireEvent.contextMenu(activeRow);
  menu = within(screen.getByRole("menu"));
  expect(menu.getByRole("menuitem", { name: "在新窗口打开" })).toBeVisible();
  expect(menu.queryByRole("menuitem", { name: "归档聊天" })).toBeNull();

  await user.click(screen.getByRole("button", { name: "聊天侧栏选项" }));
  await user.click(screen.getByRole("menuitem", { name: "新建临时聊天" }));
  expect(createTemporary).toHaveBeenCalledOnce();
});