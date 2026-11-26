import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import ChatExample from "./ChatExample";
import { useChatDemoWorkspace } from "./chat-demo-workspace";
import { chatCaseMessages } from "./chat-demo-cases";
import {
  chatScenarios,
  demoChangesFor,
  getChatDemo,
  startChatDemo,
} from "./chat-demo";

it("keeps every selectable scene recognized and reserves file review for supplied files", () => {
  expect(new Set(chatScenarios.map(([id]) => id)).size).toBe(
    chatScenarios.length,
  );
  for (const [scenario] of chatScenarios) {
    expect(getChatDemo(startChatDemo(scenario)).scenario).toBe(scenario);
  }
  for (const scenario of [
    "empty",
    "images",
    "image-states",
    "plan",
    "search",
    "mcp",
    "denied",
  ] as const) {
    expect(demoChangesFor(scenario)).toHaveLength(0);
  }
  expect(demoChangesFor("review-cases")).toHaveLength(7);
});

it("shows an empty conversation without inventing a request or reply", () => {
  render(<ChatExample initialScenario="empty" />);
  expect(
    screen.getByRole("heading", { name: "接下来要做什么？" }),
  ).toBeVisible();
  expect(screen.queryByLabelText("助手回复")).toBeNull();
  expect(screen.queryByLabelText("当前对话")).toBeNull();
});

it("selects the empty fixture as a new conversation without deleting the previous history or draft", () => {
  const { result } = renderHook(() =>
    useChatDemoWorkspace("original", "complete", 1),
  );
  const originalId = result.current.session.id;
  act(() => result.current.setDraft("保留原草稿"));
  act(() => result.current.selectFixture("empty"));
  expect(result.current.session.turns).toHaveLength(0);
  const original = result.current.state.sessions.find(
    ({ id }) => id === originalId,
  )!;
  expect(original.turns).toHaveLength(1);
  expect(original.draft.text).toBe("保留原草稿");
});

it.each(["images", "image-states"] as const)(
  "provides actual bundled thumbnails and loading/missing states in %s",
  (scenario) => {
    render(<ChatExample initialScenario={scenario} />);
    const gallery = screen.getByRole("group", { name: "已查看的图像" });
    expect(gallery.querySelectorAll("img").length).toBeGreaterThanOrEqual(2);
    expect(
      gallery.querySelector(".sf-chat-image-activity-placeholder"),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "查看文件差异" })).toBeDisabled();
    if (scenario === "image-states")
      expect(
        within(gallery).getByRole("img", { name: "图像未提供预览" }),
      ).toBeVisible();
  },
);

it("offers modified, added, deleted, empty, source-only and unavailable files through the same review", () => {
  render(<ChatExample initialScenario="review-cases" />);
  const changes = screen.getByRole("region", { name: "文件更改" });
  expect(within(changes).getAllByRole("listitem")).toHaveLength(7);
  fireEvent.click(
    within(changes).getByRole("button", { name: "src/empty.ts" }),
  );
  expect(
    screen.getByRole("dialog", { name: "文件审阅：src/empty.ts" }),
  ).toHaveTextContent("此文件为空");
  expect(screen.getByRole("combobox", { name: "选择审阅文件" })).toBeVisible();
});

it("starts a plan as a proposal rather than claiming its tools have run", () => {
  render(<ChatExample initialScenario="plan" />);
  expect(screen.getByRole("button", { name: "实施此计划" })).toBeEnabled();
  expect(screen.queryByRole("region", { name: "命令输出" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "实施此计划" }));
  expect(screen.getByRole("button", { name: "停止" })).toBeVisible();
});

it("exports a denied operation using the same facts as its visible reply", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(<ChatExample initialScenario="denied" />);
  await user.click(screen.getByRole("button", { name: "聊天操作" }));
  screen.getByRole("menuitem", { name: "复制" }).focus();
  await user.keyboard("{ArrowRight}");
  await user.click(screen.getByRole("menuitem", { name: "复制为 Markdown" }));
  expect(write).toHaveBeenCalledWith(
    expect.stringContaining(chatCaseMessages.denied),
  );
  expect(write.mock.lastCall?.[0]).not.toContain("尚未完成");
});

it.each([
  ["search", "已搜索代码并读取文件"],
  ["mcp", "docs · lookup"],
  ["denied", "已拒绝 git push origin main"],
] as const)(
  "renders the %s tool scene without a fake successful shell execution",
  (scenario, label) => {
    render(<ChatExample initialScenario={scenario} />);
    expect(screen.getByRole("button", { name: label })).toBeVisible();
    expect(screen.queryByRole("region", { name: "命令输出" })).toBeNull();
  },
);
