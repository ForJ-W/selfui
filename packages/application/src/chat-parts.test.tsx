import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  ChatFileList,
  ChatFollowUps,
  ChatHistorySidebar,
  ChatPage,
  ChatResponse,
  ChatRunNotice,
  ChatSessionNavigation,
} from "./index";

it("renders rich response children independently without interpreting text as HTML", () => {
  const { container } = render(
    <ChatResponse>
      <h2>Summary</h2>
      <p>{"<script>bad()</script>"}</p>
    </ChatResponse>,
  );
  expect(screen.getByRole("heading", { name: "Summary" })).toBeVisible();
  expect(container.querySelector("script")).toBeNull();
  expect(container.firstElementChild).toHaveClass("sf-chat-prose");
});
it("turns follow-up suggestions into callbacks without sending a prompt", () => {
  const select = vi.fn();
  const { rerender } = render(
    <ChatFollowUps
      label="继续完善"
      items={[
        { id: "tests", label: "补充回归测试", description: "覆盖输入法状态" },
        { id: "mobile", label: "检查移动端预览" },
      ]}
      onSelect={select}
    />,
  );
  expect(screen.getByRole("region", { name: "继续完善" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /补充回归测试/ }));
  expect(select).toHaveBeenCalledExactlyOnceWith("tests");
  expect(screen.queryByRole("button", { name: /发送/ })).toBeNull();
  rerender(<ChatFollowUps items={[]} onSelect={select} />);
  expect(screen.queryByRole("region", { name: "继续追问" })).toBeNull();
});
it("keeps session navigation controlled by callbacks and marks the active item", () => {
  const select = vi.fn(),
    create = vi.fn();
  render(
    <ChatSessionNavigation
      items={[
        { id: "one", title: "First", current: true, description: "Local" },
      ]}
      onSelect={select}
      onCreate={create}
    />,
  );
  expect(select).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "First Local" }));
  expect(select).toHaveBeenCalledExactlyOnceWith("one");
  expect(screen.getByRole("button", { name: "First Local" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  fireEvent.click(screen.getByRole("button", { name: "新建会话" }));
  expect(create).toHaveBeenCalledOnce();
});
it("composes a persistent history sidebar through ChatPage", () => {
  const select = vi.fn();
  const create = vi.fn();
  const { container } = render(
    <ChatPage
      appearance="agent"
      sidebar={
        <ChatHistorySidebar
          groups={[
            {
              id: "pinned",
              title: "Pinned",
              items: [
                {
                  id: "one",
                  title: "First chat",
                  description: "Now",
                  current: true,
                },
              ],
            },
            {
              id: "project",
              title: "Project",
              items: [
                { id: "two", title: "Second chat", description: "Yesterday" },
              ],
            },
          ]}
          onSelect={select}
          onCreate={create}
          footer="Only in this demo"
        />
      }
    >
      <main>Conversation</main>
    </ChatPage>,
  );

  expect(container.firstElementChild).toHaveAttribute("data-sidebar");
  expect(
    within(
      container.querySelector(".sf-chat-page-main") as HTMLElement,
    ).getByText("Conversation"),
  ).toBeVisible();
  const sidebar = screen.getByRole("complementary", { name: "聊天历史" });
  expect(sidebar).toHaveTextContent("SelfUI");
  expect(within(sidebar).getByRole("region", { name: "Pinned" })).toBeVisible();
  expect(
    within(sidebar).getByRole("region", { name: "Project" }),
  ).toBeVisible();
  fireEvent.click(
    within(sidebar).getByRole("button", { name: "Second chat Yesterday" }),
  );
  expect(select).toHaveBeenCalledExactlyOnceWith("two");
  fireEvent.click(within(sidebar).getByRole("button", { name: "新建会话" }));
  expect(create).toHaveBeenCalledOnce();
});

it("collapses project groups with a visible control and animated panel state", () => {
  render(
    <ChatSessionNavigation
      groups={[
        {
          id: "project",
          title: "Project",
          icon: <span data-testid="project-icon">▣</span>,
          collapsible: true,
          items: [{ id: "one", title: "First chat" }],
        },
      ]}
      onSelect={vi.fn()}
    />,
  );

  const collapse = screen.getByRole("button", { name: "折叠Project" });
  expect(collapse).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByTestId("project-icon")).toBeVisible();
  expect(
    collapse.querySelector(".sf-chat-session-group-chevron"),
  ).not.toBeNull();
  const panel = document.getElementById(
    collapse.getAttribute("aria-controls")!,
  );
  expect(panel).not.toHaveAttribute("data-collapsed");
  fireEvent.click(collapse);
  expect(collapse).toHaveAttribute("aria-expanded", "false");
  expect(panel).toHaveAttribute("data-collapsed", "");
  expect(panel).toHaveAttribute("aria-hidden", "true");
  expect(screen.queryByRole("button", { name: "First chat" })).toBeNull();
  fireEvent.click(collapse);
  expect(panel).not.toHaveAttribute("data-collapsed");
  expect(screen.getByRole("button", { name: "First chat" })).toBeVisible();
});
it("uses page motion when the active chat changes", () => {
  const { container, rerender } = render(
    <ChatPage sessionKey="first">
      <span>First session</span>
    </ChatPage>,
  );
  const first = container.querySelector(".sf-chat-page-transition");
  expect(first).toHaveClass("ui-page-transition");
  expect(first).toHaveAttribute("data-page-transition", "forward");
  rerender(
    <ChatPage sessionKey="second">
      <span>Second session</span>
    </ChatPage>,
  );
  const second = container.querySelector(".sf-chat-page-transition");
  expect(second).not.toBe(first);
  expect(screen.getByText("Second session")).toBeVisible();
});

it("exposes sidebar header tools and closes the controlled narrow-screen drawer", () => {
  const close = vi.fn();
  const { container } = render(
    <ChatPage
      appearance="agent"
      sidebarOpen
      onSidebarOpenChange={close}
      sidebarCloseLabel="Close drawer"
      sidebar={
        <ChatHistorySidebar
          brand={<span>Workspace</span>}
          headerActions={<button>Theme</button>}
          toolbar={
            <label>
              Search chats
              <input />
            </label>
          }
          groups={[
            {
              id: "pinned",
              title: "Pinned",
              actions: <button>Filter pinned</button>,
              items: [
                {
                  id: "one",
                  title: "First chat",
                  context: "app",
                  description: "A visible summary",
                  current: true,
                },
              ],
            },
          ]}
          onSelect={vi.fn()}
        />
      }
    >
      <main>Conversation</main>
    </ChatPage>,
  );

  expect(container.firstElementChild).toHaveAttribute("data-sidebar-open");
  expect(screen.getByText("Workspace")).toBeVisible();
  expect(screen.getByRole("button", { name: "Theme" })).toBeVisible();
  expect(screen.getByText("Search chats")).toBeVisible();
  const pinned = screen.getByRole("region", { name: "Pinned" });
  expect(
    within(pinned).getByRole("button", { name: "Filter pinned" }),
  ).toBeVisible();
  expect(
    within(pinned).getByRole("button", {
      name: "First chat，app A visible summary",
    }),
  ).toHaveAttribute("aria-current", "page");

  const scrim = container.querySelector<HTMLButtonElement>(
    ".sf-chat-page-sidebar-scrim",
  );
  expect(scrim).not.toBeNull();
  fireEvent.click(scrim!);
  expect(close).toHaveBeenCalledWith(false);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(close).toHaveBeenCalledTimes(2);
});

it("keeps drawer focus stable when the host rerenders with a new close handler", () => {
  const originalHandler = vi.fn();
  const latestHandler = vi.fn();
  const page = (open: boolean, onChange: (open: boolean) => void) => (
    <ChatPage
      sidebarOpen={open}
      onSidebarOpenChange={onChange}
      sidebar={
        <>
          <button type="button" data-sidebar-initial-focus="">Start</button>
          <button type="button">Another chat</button>
        </>
      }
    >
      <button type="button">Open sidebar</button>
    </ChatPage>
  );
  const { rerender } = render(page(false, originalHandler));
  const opener = screen.getByRole("button", { name: "Open sidebar" });
  opener.focus();
  rerender(page(true, originalHandler));
  expect(screen.getByRole("button", { name: "Start" })).toHaveFocus();
  const row = screen.getByRole("button", { name: "Another chat" });
  row.focus();
  rerender(page(true, latestHandler));
  expect(row).toHaveFocus();
  fireEvent.keyDown(row, { key: "Escape" });
  expect(latestHandler).toHaveBeenCalledExactlyOnceWith(false);
  expect(originalHandler).not.toHaveBeenCalled();
  rerender(page(false, latestHandler));
  expect(opener).toHaveFocus();
});

it("supports an empty session list and explicit failure versus stopped feedback", () => {
  const { rerender } = render(
    <ChatSessionNavigation items={[]} onSelect={vi.fn()} />,
  );
  expect(screen.getByText("暂无会话")).toBeVisible();
  rerender(
    <ChatRunNotice status="error" action={<button>Retry</button>}>
      Failed
    </ChatRunNotice>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  rerender(<ChatRunNotice status="stopped">Stopped</ChatRunNotice>);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Stopped");
});
it("keeps file names inert and forwards only the chosen path", () => {
  const select = vi.fn();
  const { container, rerender } = render(
    <ChatFileList
      items={[{ path: "<img>.tsx", detail: "Modified" }]}
      onSelect={select}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "<img>.tsx" }));
  expect(select).toHaveBeenCalledExactlyOnceWith("<img>.tsx");
  expect(container.querySelector("img")).toBeNull();
  rerender(<ChatFileList items={[{ path: "a.ts" }]} />);
  expect(screen.queryByRole("button")).toBeNull();
});
