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
          items={[
            {
              id: "one",
              title: "First chat",
              description: "Now",
              current: true,
            },
            { id: "two", title: "Second chat", description: "Yesterday" },
          ]}
          onSelect={select}
          onCreate={create}
          description="Recent local conversations"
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
  expect(sidebar).toHaveTextContent("2 个会话");
  fireEvent.click(
    within(sidebar).getByRole("button", { name: "Second chat Yesterday" }),
  );
  expect(select).toHaveBeenCalledExactlyOnceWith("two");
  fireEvent.click(within(sidebar).getByRole("button", { name: "新建会话" }));
  expect(create).toHaveBeenCalledOnce();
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
