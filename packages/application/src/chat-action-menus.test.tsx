import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionMenu } from "@selfui/core";
import { expect, it, vi } from "vitest";
import {
  ChatHeaderActions,
  ChatHistorySidebar,
  ChatReplyActions,
  useChatConversationActions,
} from "./index";

it("keeps a single reply action compact without losing keyboard selection or focus return", async () => {
  const user = userEvent.setup();
  const fork = vi.fn();
  render(<ChatReplyActions onFork={fork} />);
  const trigger = screen.getByRole("button", { name: "更多回复操作" });
  await user.tab();
  expect(trigger).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  const menu = await screen.findByRole("menu");
  expect(menu).toHaveClass("sf-chat-action-menu");
  expect(within(menu).getAllByRole("menuitem")).toHaveLength(1);
  await waitFor(() =>
    expect(
      screen.getByRole("menuitem", { name: "从这里分支聊天" }),
    ).toHaveFocus(),
  );
  await user.keyboard("{Enter}");
  expect(fork).toHaveBeenCalledOnce();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("shares compact styling with both portaled submenus, leaving generic menus unchanged", async () => {
  const user = userEvent.setup();
  const move = vi.fn();
  const remove = vi.fn();
  const chat = { id: "a", title: "示例聊天", projectId: "current" };
  function Example() {
    const actions = useChatConversationActions({
      conversations: [chat],
      projects: [
        { id: "current", title: "当前项目" },
        { id: "docs", title: "docs-site" },
      ],
      commands: { move, delete: remove },
      clipboard: { copyId: true, getTranscript: () => "# 聊天记录" },
    });
    return (
      <div className="sf-chat-page">
        <ChatHeaderActions items={actions.itemsFor(chat)} />
        <ActionMenu
          label="普通菜单"
          trigger={<span>…</span>}
          items={[{ label: "普通操作", onSelect: vi.fn() }]}
        />
      </div>
    );
  }
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "聊天操作" });
  await user.click(trigger);
  const root = screen.getByRole("menu");
  expect(root).toHaveClass("sf-chat-action-menu");
  expect(screen.getByRole("menuitem", { name: "永久删除" })).toHaveClass(
    "danger",
  );

  const copy = screen.getByRole("menuitem", { name: "复制" });
  act(() => copy.focus());
  await user.keyboard("{ArrowRight}");
  const markdown = await screen.findByRole("menuitem", {
    name: "复制为 Markdown",
  });
  const copyMenu = markdown.closest('[role="menu"]');
  expect(copyMenu).toHaveClass("sf-chat-action-menu");
  expect(copyMenu).not.toBe(root);
  await user.keyboard("{ArrowLeft}");
  await waitFor(() => expect(copy).toHaveFocus());

  act(() => screen.getByRole("menuitem", { name: "移至项目" }).focus());
  await user.keyboard("{ArrowRight}");
  const project = await screen.findByRole("menuitem", { name: "docs-site" });
  const projectMenu = project.closest('[role="menu"]')!;
  expect(projectMenu).toHaveClass("sf-chat-action-menu");
  expect(projectMenu).not.toBe(root);
  expect(
    within(projectMenu as HTMLElement).getAllByRole("menuitem"),
  ).toHaveLength(2);
  expect(
    within(projectMenu as HTMLElement).getByRole("menuitem", {
      name: "移出项目",
    }),
  ).toBeVisible();
  expect(
    screen.queryByRole("menuitem", { name: "当前项目" }),
  ).not.toBeInTheDocument();
  await waitFor(() => expect(project).toHaveFocus());
  await user.keyboard("{Enter}");
  await waitFor(() =>
    expect(move).toHaveBeenCalledExactlyOnceWith("a", "docs"),
  );
  expect(remove).not.toHaveBeenCalled();
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "普通菜单" }));
  expect(screen.getByRole("menu")).not.toHaveClass("sf-chat-action-menu");
});

it("uses the same compact menu for a sidebar row's right-click and ellipsis entries", async () => {
  const user = userEvent.setup();
  const fork = vi.fn();
  render(
    <ChatHistorySidebar
      onSelect={() => {}}
      groups={[
        {
          id: "recent",
          title: "最近",
          items: [
            {
              id: "a",
              title: "示例聊天",
              actions: [{ label: "分支聊天", onSelect: fork }],
            },
          ],
        },
      ]}
    />,
  );
  fireEvent.contextMenu(screen.getByText("示例聊天"));
  expect(screen.getByRole("menu")).toHaveClass("sf-chat-action-menu");
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("button", { name: "示例聊天的聊天操作" }));
  expect(screen.getByRole("menu")).toHaveClass("sf-chat-action-menu");
  await user.click(screen.getByRole("menuitem", { name: "分支聊天" }));
  expect(fork).toHaveBeenCalledOnce();
});
