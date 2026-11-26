import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import ChatExample from "./ChatExample";
import { initialPrompt } from "./chat-demo";

const sidebar = () =>
  within(screen.getByRole("complementary", { name: "聊天历史" }));
const editor = () => screen.getByRole("textbox", { name: "输入消息" });
const row = (title: string) => {
  const matches = sidebar()
    .getAllByRole("button")
    .filter(
      (button) =>
        button.classList.contains("sf-chat-session-select") &&
        button.querySelector("strong")?.textContent === title,
    );
  expect(matches).toHaveLength(1);
  return matches[0];
};
const menu = () => within(screen.getAllByRole("menu").at(-1)!);
const typeDraft = (text: string) =>
  fireEvent.change(editor(), { target: { value: text } });
const message = (text: string) =>
  within(screen.getByLabelText("当前对话")).getByText(text);

afterEach(() => vi.useRealTimers());

it("remounts the chat surface when another conversation is selected", async () => {
  const user = userEvent.setup();
  const { container } = render(<ChatExample />);
  const first = container.querySelector(".sf-chat-page-transition");
  expect(first).toHaveClass("ui-page-transition");
  await user.click(row("整理 0.10.1 发布说明"));
  await screen.findByRole("heading", {
    name: "整理 0.10.1 发布说明",
    level: 1,
  });
  const second = container.querySelector(".sf-chat-page-transition");
  expect(second).not.toBe(first);
  expect(second).toHaveAttribute("data-page-transition", "forward");
});

it("renames, pins and marks the same chat unread from actual row actions", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const originalTitle = "检查侧栏键盘焦点";
  const newTitle = "侧栏回归记录";
  fireEvent.contextMenu(row(originalTitle));
  await user.click(menu().getByRole("menuitem", { name: "重命名聊天" }));
  const rename = within(screen.getByRole("dialog", { name: "重命名聊天" }));
  const title = rename.getByRole("textbox", { name: "聊天标题" });
  expect(title).toHaveFocus();
  await user.clear(title);
  await user.type(title, newTitle);
  await user.click(rename.getByRole("button", { name: "保存" }));
  await user.click(row(newTitle));
  expect(
    screen.getByRole("heading", { name: newTitle, level: 1 }),
  ).toBeVisible();

  await user.click(
    sidebar().getByRole("button", { name: `${newTitle}的聊天操作` }),
  );
  await user.click(menu().getByRole("menuitem", { name: "置顶聊天" }));
  const pinned = within(sidebar().getByRole("region", { name: "已置顶" }));
  expect(
    pinned.getByRole("button", { name: new RegExp(`^${newTitle}，`) }),
  ).toHaveAttribute("aria-current", "page");
  await user.click(
    pinned.getByRole("button", { name: `${newTitle}的聊天操作` }),
  );
  await user.click(menu().getByRole("menuitem", { name: "标为未读" }));
  expect(row(newTitle)).toHaveAttribute("data-unread");

  await user.click(
    pinned.getByRole("button", { name: `${newTitle}的聊天操作` }),
  );
  expect(menu().getByRole("menuitem", { name: "归档聊天" })).toBeVisible();
  expect(menu().getByRole("menuitem", { name: "永久删除" })).toBeVisible();
  await user.keyboard("{Escape}");
  await user.click(sidebar().getByRole("button", { name: "聊天侧栏选项" }));
  expect(menu().queryByRole("menuitem", { name: "筛选" })).toBeNull();
  expect(menu().getByRole("menuitem", { name: "选择聊天" })).toBeVisible();
});

it("shows a populated archived group and restores an archived chat", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const title = "旧版登录流程排查";
  const archived = within(sidebar().getByRole("region", { name: "已归档" }));
  expect(
    archived.getByRole("button", { name: new RegExp(`^${title}，`) }),
  ).toBeVisible();
  await user.click(
    archived.getByRole("button", { name: `${title}的聊天操作` }),
  );
  expect(menu().getByRole("menuitem", { name: "恢复聊天" })).toBeVisible();
  expect(menu().queryByRole("menuitem", { name: "归档聊天" })).toBeNull();
  await user.click(menu().getByRole("menuitem", { name: "恢复聊天" }));
  const restoredArchivedRegion = sidebar().getByRole("region", {
    name: "已归档",
  });
  const restoredArchived = within(restoredArchivedRegion);
  expect(
    restoredArchived.queryByRole("button", { name: new RegExp(`^${title}，`) }),
  ).not.toBeInTheDocument();
  expect(restoredArchivedRegion).toHaveTextContent("暂无已归档聊天");
  expect(row(title)).toBeVisible();
});

it("archives a chat from its row menu and restores it from the archived group", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const title = "整理聊天体验反馈";
  await user.click(
    sidebar().getByRole("button", { name: `${title}的聊天操作` }),
  );
  expect(menu().getByRole("menuitem", { name: "归档聊天" })).toBeVisible();
  await user.click(menu().getByRole("menuitem", { name: "归档聊天" }));

  let archived = within(sidebar().getByRole("region", { name: "已归档" }));
  expect(
    archived.getByRole("button", { name: new RegExp(`^${title}(?:，|$)`) }),
  ).toBeVisible();
  await user.click(
    archived.getByRole("button", { name: `${title}的聊天操作` }),
  );
  expect(menu().getByRole("menuitem", { name: "恢复聊天" })).toBeVisible();
  await user.click(menu().getByRole("menuitem", { name: "恢复聊天" }));

  archived = within(sidebar().getByRole("region", { name: "已归档" }));
  expect(
    archived.queryByRole("button", { name: new RegExp(`^${title}(?:，|$)`) }),
  ).not.toBeInTheDocument();
  expect(row(title)).toBeVisible();
});

it("opens another conversation after archiving the current chat", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const title = "修复输入框的换行布局";
  expect(
    screen.getByRole("heading", { name: title, level: 1 }),
  ).toBeVisible();
  await user.click(
    sidebar().getByRole("button", { name: `${title}的聊天操作` }),
  );
  await user.click(menu().getByRole("menuitem", { name: "归档聊天" }));

  const archived = within(sidebar().getByRole("region", { name: "已归档" }));
  expect(
    archived.getByRole("button", { name: new RegExp(`^${title}，`) }),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", {
      name: "修复 WSL AUS Agent 构建失败",
      level: 1,
    }),
  ).toBeVisible();
});

it("bulk archives and restores the selected chats", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const first = "检查侧栏键盘焦点";
  const second = "优化移动端会话入口";
  fireEvent.click(row(first), { ctrlKey: true });
  fireEvent.click(row(second), { ctrlKey: true });
  await user.click(sidebar().getByRole("button", { name: "批量操作" }));
  expect(menu().getByRole("menuitem", { name: "归档聊天" })).toBeVisible();
  await user.click(menu().getByRole("menuitem", { name: "归档聊天" }));

  let archived = within(sidebar().getByRole("region", { name: "已归档" }));
  for (const title of [first, second]) {
    expect(
      archived.getByRole("button", {
        name: new RegExp(`^${title}(?:，|$)`),
      }),
    ).toBeVisible();
  }

  fireEvent.click(row(first), { ctrlKey: true });
  fireEvent.click(row(second), { ctrlKey: true });
  await user.click(sidebar().getByRole("button", { name: "批量操作" }));
  expect(menu().getByRole("menuitem", { name: "恢复聊天" })).toBeVisible();
  await user.click(menu().getByRole("menuitem", { name: "恢复聊天" }));

  archived = within(sidebar().getByRole("region", { name: "已归档" }));
  for (const title of [first, second]) {
    expect(
      archived.queryByRole("button", {
        name: new RegExp(`^${title}(?:，|$)`),
      }),
    ).not.toBeInTheDocument();
    expect(row(title)).toBeVisible();
  }
});
function rowIfPresent(title: string) {
  return sidebar()
    .queryAllByRole("button")
    .some(
      (button) =>
        button.classList.contains("sf-chat-session-select") &&
        button.querySelector("strong")?.textContent === title,
    );
}

it("switches layouts from the branded menu and adds a project from its section", async () => {
  const user = userEvent.setup();
  const { container } = render(<ChatExample />);
  const projects = sidebar().getByRole("region", { name: "项目" });
  const recent = sidebar().getByRole("region", { name: "昨天" });
  expect(projects).toContainElement(row("检查侧栏键盘焦点"));
  expect(within(projects).queryByRole("region", { name: "new-api" })).toBeNull();
  expect(rowIfPresent("排查 Codex 流式断连")).toBe(false);
  expect(recent).toContainElement(row("整理聊天体验反馈"));
  expect(container.querySelector(".sf-chat-history-sidebar-footer")).toBeNull();

  await user.click(within(projects).getByRole("button", { name: "添加项目" }));
  const add = within(screen.getByRole("dialog", { name: "添加项目" }));
  await user.type(add.getByRole("textbox", { name: "项目名称" }), "组件验证");
  await user.click(add.getByRole("button", { name: "添加" }));
  expect(within(projects).getByRole("region", { name: "组件验证" })).toBeVisible();

  const switcher = sidebar().getByRole("button", { name: "切换 SelfUI 工作台视图" });
  await user.click(switcher);
  await user.click(menu().getByRole("menuitemradio", { name: "聊天列表" }));
  expect(sidebar().queryByRole("region", { name: "项目" })).toBeNull();
  expect(
    sidebar().getByRole("region", { name: "今天" }),
  ).toContainElement(row("检查侧栏键盘焦点"));
  expect(
    sidebar().getByRole("region", { name: "昨天" }),
  ).toContainElement(row("整理聊天体验反馈"));
  await user.click(switcher);
  await user.click(menu().getByRole("menuitemradio", { name: "项目工作台" }));
  expect(sidebar().getByRole("region", { name: "组件验证" })).toBeVisible();
});

it("creates a blank chat in the selected project and inserts it in history only after sending", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  await user.click(sidebar().getByRole("button", { name: "docs-site选项" }));
  await user.click(menu().getByRole("menuitem", { name: "在项目中新建聊天" }));
  expect(
    screen.getByRole("heading", { name: "接下来要做什么？" }),
  ).toBeVisible();
  expect(rowIfPresent("新会话")).toBe(false);
  typeDraft("在指定项目开始的第一条消息");
  fireEvent.keyDown(editor(), { key: "Enter" });
  expect(message("在指定项目开始的第一条消息")).toBeVisible();
  const project = within(sidebar().getByRole("region", { name: "docs-site" }));
  expect(
    project.getByRole("button", {
      name: /^在指定项目开始的第一条消息，docs-site/,
    }),
  ).toHaveAttribute("aria-current", "page");
});

it("shares the composer control layout between a new and active chat without submitting menu choices or doubling drops", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  await user.click(sidebar().getByRole("button", { name: "新聊天" }));
  const field = editor();
  const form = field.closest("form")!;
  expect(form.querySelector(".sf-chat-composer-start")).toContainElement(
    screen.getByRole("button", { name: "权限" }),
  );
  expect(form.querySelector(".sf-chat-composer-options")).toContainElement(
    screen.getByRole("button", { name: /^模型和推理强度/ }),
  );
  expect(form).not.toContainElement(screen.getByRole("button", { name: "选择项目" }));
  await user.click(screen.getByRole("button", { name: "选择项目" }));
  await user.click(menu().getByRole("menuitemradio", { name: "docs-site" }));
  await user.click(screen.getByRole("button", { name: "权限" }));
  const permissionMenu = menu();
  expect(permissionMenu.getByText("应如何批准操作？")).toBeVisible();
  expect(
    permissionMenu.getByRole("menuitemradio", { name: /^请求批准/ }),
  ).toHaveAttribute("aria-checked", "true");
  expect(
    permissionMenu.getByRole("menuitemradio", { name: /^替我审批/ }),
  ).toBeVisible();
  expect(
    permissionMenu.getByRole("menuitemradio", { name: /^完全访问/ }),
  ).toBeVisible();
  expect(permissionMenu.queryByText(/config\.toml|自定义/)).toBeNull();
  expect(screen.getByRole("menu")).toHaveClass("sf-chat-permissions-menu");
  await user.click(
    permissionMenu.getByRole("menuitemradio", { name: /^完全访问/ }),
  );
  const access = screen.getByRole("button", { name: "权限" });
  expect(access).toHaveTextContent("完全访问");
  expect(access).toHaveClass("sf-chat-composer-control-warning");
  expect(screen.getByRole("heading", { name: "接下来要做什么？" })).toBeVisible();

  typeDraft("拖放附件并保留草稿");
  fireEvent.drop(form, { dataTransfer: { types: ["Files"], files: [new File(["demo"], "layout.txt")] } });
  expect(within(form).getAllByText("layout.txt")).toHaveLength(1);
  expect(form).toHaveAttribute("data-layout", "panel");
  expect(editor()).toBe(field);
  expect(field).toHaveValue("拖放附件并保留草稿");
  fireEvent.submit(form);
  expect(message("拖放附件并保留草稿")).toBeVisible();
  expect(screen.queryByRole("button", { name: "选择项目" })).toBeNull();
  expect(editor().closest("form")).toHaveAttribute("data-layout", "panel");
  expect(editor().closest("form")).toContainElement(screen.getByRole("button", { name: "权限" }));
});

it("sends queued work once, steers the active turn without stopping it, and resumes explicitly after stop", async () => {
  vi.useFakeTimers();
  render(<ChatExample initialScenario="replay" />);
  typeDraft("随当前回复一起处理");
  fireEvent.click(screen.getByRole("button", { name: "消息排队" }));
  const queueRegion = () => screen.getByRole("region", { name: "排队消息" });
  const queue = () => within(queueRegion());
  expect(queueRegion()).toHaveAttribute("data-layout", "dock");
  expect(queueRegion().parentElement?.nextElementSibling).toBe(editor().closest("form"));
  expect(screen.getByRole("img", { name: /^上下文用量/ })).toBeVisible();
  expect(
    queue().getByRole("button", { name: /随当前回复一起处理/ }),
  ).toBeVisible();
  fireEvent.click(queue().getByRole("button", { name: "引导" }));
  expect(screen.getByText("引导消息")).toBeVisible();
  expect(message("随当前回复一起处理")).toBeVisible();
  expect(screen.queryByRole("region", { name: "排队消息" })).toBeNull();
  expect(screen.getByRole("button", { name: "停止" })).toBeVisible();

  typeDraft("稍后执行一");
  fireEvent.submit(editor().closest("form")!);
  typeDraft("稍后执行二");
  fireEvent.submit(editor().closest("form")!);
  fireEvent.click(screen.getByRole("button", { name: "停止" }));
  act(() => vi.advanceTimersByTime(60_000));
  expect(queue().getByRole("status")).toHaveTextContent("队列因回复中断而暂停");
  expect(screen.getAllByLabelText("当前对话")).toHaveLength(1);
  expect(screen.queryByLabelText("先前的对话")).toBeNull();

  fireEvent.click(queue().getByRole("button", { name: "继续发送" }));
  expect(message("稍后执行一")).toBeVisible();
  act(() => vi.advanceTimersByTime(20_000));
  expect(message("稍后执行二")).toBeVisible();
  expect(screen.getAllByLabelText("先前的对话")).toHaveLength(2);
  expect(screen.queryByRole("region", { name: "排队消息" })).toBeNull();
});

it("keeps the queued message instead of consuming it while it is being edited", () => {
  vi.useFakeTimers();
  render(<ChatExample initialScenario="replay" />);
  typeDraft("排队的草稿");
  fireEvent.submit(editor().closest("form")!);
  fireEvent.keyDown(
    screen.getByRole("button", { name: "第 1 条排队消息的操作" }),
    { key: "Enter" },
  );
  fireEvent.click(menu().getByRole("menuitem", { name: "编辑排队消息" }));
  const edit = within(screen.getByRole("dialog", { name: "编辑排队消息" }));
  const field = edit.getByRole("textbox", { name: "编辑排队消息" });
  fireEvent.change(field, { target: { value: "保存后的排队消息" } });
  act(() => vi.advanceTimersByTime(20_000));
  expect(field).toHaveValue("保存后的排队消息");
  expect(message(initialPrompt)).toBeInTheDocument();
  fireEvent.click(edit.getByRole("button", { name: "保存" }));
  act(() => vi.advanceTimersByTime(100));
  expect(message("保存后的排队消息")).toBeVisible();
  expect(screen.queryByText("排队的草稿")).toBeNull();
});

it("continues a running conversation in the background and marks its completion as unread", () => {
  vi.useFakeTimers();
  render(<ChatExample />);
  typeDraft("在第一个聊天后台运行");
  fireEvent.submit(editor().closest("form")!);
  fireEvent.click(row("检查侧栏键盘焦点"));
  typeDraft("第二个聊天的草稿");
  act(() => vi.advanceTimersByTime(20_000));
  expect(editor()).toHaveValue("第二个聊天的草稿");
  const running = row("修复输入框的换行布局");
  expect(running).toHaveAttribute("data-unread");
  fireEvent.click(running);
  expect(row("修复输入框的换行布局")).not.toHaveAttribute("data-unread");
  expect(message("在第一个聊天后台运行")).toBeVisible();
  expect(screen.queryByRole("button", { name: "停止" })).toBeNull();
});

it("finds inside the current chat from its header without repurposing global search", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const header = within(
    screen.getByRole("heading", { level: 1 }).closest("header")!,
  );
  const findButton = header.getByRole("button", { name: "在此聊天中查找" });
  const diffButton = header.getByRole("button", { name: "查看文件差异" });
  const menuButton = header.getByRole("button", { name: "聊天操作" });
  expect(header.getAllByRole("button").slice(-3)).toEqual([
    findButton,
    diffButton,
    menuButton,
  ]);
  expect(diffButton).toBeEnabled();
  await user.click(findButton);
  const find = screen.getByRole("textbox", { name: "在此聊天中查找" });
  expect(findButton).toHaveAttribute("aria-expanded", "true");
  expect(find).toHaveFocus();
  fireEvent.change(find, { target: { value: initialPrompt } });
  const counter = screen.getByText(/^1 \/ [1-9]\d*$/);
  const findForm = find.closest("form");
  expect(counter).toBeVisible();
  expect(counter.closest("output")).toHaveAttribute("data-visible");
  expect(findForm).toHaveAttribute("data-open");
  // Pressing the same shortcut again should focus the existing search, not lose its query.
  await user.click(editor());
  expect(editor()).toHaveFocus();
  await user.keyboard("{Control>}f{/Control}");
  expect(find).toHaveFocus();
  expect(find).toHaveValue(initialPrompt);
  await user.keyboard("{Escape}");
  expect(findButton).toHaveAttribute("aria-expanded", "false");
  expect(findButton).toHaveFocus();
  expect(findForm).not.toHaveAttribute("data-open");
  expect(screen.queryByRole("textbox", { name: "在此聊天中查找" })).toBeNull();

  await user.click(menuButton);
  expect(
    menu().queryByRole("menuitem", {
      name: /在此聊天中查找|搜索聊天|查看更改|文件审阅|切换.*外观/,
    }),
  ).toBeNull();
  expect(menu().getByRole("menuitem", { name: "重命名聊天" })).toBeVisible();
  await user.keyboard("{Escape}");
  expect(sidebar().getByRole("button", { name: "搜索聊天" })).toBeVisible();
});

it("handles slash commands, runs no tools in plan mode and finds text in the transcript", () => {
  render(<ChatExample />);
  typeDraft("/plan");
  expect(screen.getByRole("option", { name: /开启计划模式/ })).toBeVisible();
  fireEvent.keyDown(editor(), {
    key: "Enter",
    isComposing: true,
    keyCode: 229,
  });
  expect(editor()).toHaveValue("/plan");
  fireEvent.keyDown(editor(), { key: "Enter" });
  expect(editor()).toHaveValue("");
  expect(screen.getByRole("button", { name: "计划" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.queryByLabelText("先前的对话")).toBeNull();
  typeDraft("拟定布局回归方案");
  fireEvent.keyDown(editor(), { key: "Enter" });
  const current = within(screen.getByLabelText("当前对话"));
  expect(current.getByRole("region", { name: "建议计划" })).toBeVisible();
  expect(current.queryByRole("region", { name: "命令输出" })).toBeNull();
  editor().focus();
  fireEvent.keyDown(editor(), { ctrlKey: true, key: "f" });
  const find = screen.getByRole("textbox", { name: "在此聊天中查找" });
  expect(find).toHaveFocus();
  fireEvent.change(find, { target: { value: "布局回归" } });
  expect(screen.getByText("1 / 1")).toBeVisible();
  fireEvent.keyDown(find, { key: "Escape" });
  expect(editor()).toHaveFocus();
  fireEvent.click(current.getByRole("button", { name: "实施此计划" }));
  expect(message("请实施此计划。")).toBeVisible();
  expect(screen.getByRole("button", { name: "停止" })).toBeVisible();
});

it("forks chat history into an independent chat and edits an earlier turn only after confirmation", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  typeDraft("第二轮仍留在原聊天");
  fireEvent.submit(editor().closest("form")!);
  fireEvent.click(screen.getByRole("button", { name: "停止" }));
  await user.click(screen.getByRole("button", { name: "聊天操作" }));
  await user.click(menu().getByRole("menuitem", { name: "分支聊天" }));
  expect(
    screen.getByRole("heading", { level: 1, name: /（分支）$/ }),
  ).toBeVisible();
  const first = within(screen.getByLabelText("先前的对话"));
  await user.click(first.getByRole("button", { name: "编辑消息" }));
  fireEvent.change(first.getByRole("textbox", { name: "编辑消息" }), {
    target: { value: "从旧消息重新开始" },
  });
  await user.click(first.getByRole("button", { name: "发送" }));
  expect(message("第二轮仍留在原聊天")).toBeInTheDocument();
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "重新发送",
    }),
  );
  expect(message("从旧消息重新开始")).toBeVisible();
  expect(screen.queryByText("第二轮仍留在原聊天")).toBeNull();
  fireEvent.click(row("修复输入框的换行布局"));
  expect(message("第二轮仍留在原聊天")).toBeVisible();
});

it("reorders pinned chats and deletes only the selected range after confirmation", async () => {
  const user = userEvent.setup();
  render(<ChatExample />);
  const a = "修复输入框的换行布局";
  const b = "整理 0.10.1 发布说明";
  await user.click(sidebar().getByRole("button", { name: `${b}的聊天操作` }));
  await user.click(menu().getByRole("menuitem", { name: "置顶聊天" }));
  await user.click(sidebar().getByRole("button", { name: `${b}的聊天操作` }));
  await user.click(menu().getByRole("menuitem", { name: "下移聊天" }));
  const pinned = within(sidebar().getByRole("region", { name: "已置顶" }));
  expect(
    pinned
      .getAllByRole("listitem")
      .map((item) => item.querySelector("strong")?.textContent),
  ).toEqual([a, b]);

  const c = "检查侧栏键盘焦点";
  const d = "优化移动端会话入口";
  fireEvent.click(row(c), { ctrlKey: true });
  fireEvent.click(row(d), { shiftKey: true });
  expect(row(c)).toHaveAttribute("aria-pressed", "true");
  expect(row(d)).toHaveAttribute("aria-pressed", "true");
  await user.click(sidebar().getByRole("button", { name: "批量操作" }));
  expect(menu().getByRole("menuitem", { name: "归档聊天" })).toBeVisible();
  await user.click(menu().getByRole("menuitem", { name: "永久删除" }));
  const confirmation = () =>
    within(screen.getByRole("alertdialog", { name: "永久删除聊天？" }));
  expect(confirmation().getByText(/永久删除 2 个聊天/)).toBeVisible();
  await user.click(confirmation().getByRole("button", { name: "取消" }));
  expect(rowIfPresent(c)).toBe(true);
  expect(rowIfPresent(d)).toBe(true);
  await user.click(sidebar().getByRole("button", { name: "批量操作" }));
  await user.click(menu().getByRole("menuitem", { name: "永久删除" }));
  await user.click(confirmation().getByRole("button", { name: "删除" }));
  expect(rowIfPresent(c)).toBe(false);
  expect(rowIfPresent(d)).toBe(false);
  expect(rowIfPresent(a)).toBe(true);
  expect(rowIfPresent(b)).toBe(true);
});
