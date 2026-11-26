import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ChatExample from "./ChatExample";
import {
  chatPreviewChannel,
  type ChatPreviewCommand,
} from "./chat-preview-channel";
import { initialPrompt } from "./chat-demo";

let host: HTMLIFrameElement | undefined;
function renderEmbedded(
  initialScenario?: Parameters<typeof ChatExample>[0]["initialScenario"],
) {
  host = document.createElement("iframe");
  document.body.append(host);
  const parent = host.contentWindow!;
  vi.stubGlobal("parent", parent);
  const post = vi.spyOn(parent, "postMessage").mockImplementation(() => {});
  const view = render(
    <ChatExample embeddedPreview initialScenario={initialScenario} />,
  );
  const dispatch = (
    command: ChatPreviewCommand | { action: string; scenario?: string },
    options: { origin?: string; source?: Window } = {},
  ) =>
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          origin: options.origin ?? window.location.origin,
          source: options.source ?? parent,
          data: { channel: chatPreviewChannel, type: "command", ...command },
        }),
      );
    });
  return { ...view, post, dispatch };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  host?.remove();
  host = undefined;
});

describe("local chat application", () => {
  it("uses SelfUI branding in the composer and demo model", () => {
    render(<ChatExample />);
    expect(screen.getByPlaceholderText("和 SelfUI 一起工作")).toBeVisible();
    expect(
      screen.getByRole("button", { name: /^模型和推理强度/ }),
    ).toHaveTextContent("SelfUI");
  });

  it("keeps the chat surface free of demo-only disclaimer copy", () => {
    render(<ChatExample />);
    expect(document.body).not.toHaveTextContent(
      /仅演示|不改变系统权限|不会调用模型|不会执行命令|演示消息|演示权限|本地演示|固定模拟/,
    );
    expect(
      screen.getByRole("textbox", { name: "输入消息" }),
    ).toBeVisible();
  });

  it("exposes all reasoning levels including xhigh and max", async () => {
    const user = userEvent.setup();
    render(<ChatExample />);
    const trigger = screen.getByRole("button", {
      name: /^模型和推理强度/,
    });
    await user.click(trigger);
    const slider = screen.getByRole("slider", { name: "推理强度" });
    expect(slider).toHaveAttribute("max", "4");
    fireEvent.change(slider, { target: { value: "3" } });
    expect(trigger).toHaveAccessibleName(/xhigh/);
    fireEvent.change(slider, { target: { value: "4" } });
    expect(trigger).toHaveAccessibleName(/max/);
  });

  it("offers real photo and file pickers without placeholder host sources", async () => {
    const user = userEvent.setup();
    render(<ChatExample />);
    const photoInput = screen.getByLabelText("选择照片");
    const fileInput = screen.getByLabelText("选择文件");
    const cameraInput = screen.getByLabelText("拍照");
    const openPhotos = vi.spyOn(photoInput, "click");
    const openFiles = vi.spyOn(fileInput, "click");
    expect(photoInput).toHaveAttribute("accept", "image/*");
    expect(photoInput).toHaveAttribute("multiple");
    expect(fileInput).not.toHaveAttribute("accept");
    expect(cameraInput).toHaveAttribute("accept", "image/*");
    expect(cameraInput).toHaveAttribute("capture", "environment");
    expect(cameraInput).not.toHaveAttribute("multiple");

    await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
    const menu = within(screen.getByRole("menu"));
    expect(menu.getByRole("menuitem", { name: "照片" })).toBeVisible();
    expect(menu.getByRole("menuitem", { name: "文件" })).toBeVisible();
    expect(menu.getByRole("menuitem", { name: "会话" })).toBeVisible();
    expect(menu.queryByRole("menuitem", { name: "拍照" })).toBeNull();
    for (const name of [
      "添加文件或图片",
      "添加文件夹",
      "截取屏幕",
      "截取应用窗口",
      "从远程连接添加文件",
      "排队后续消息",
      "计划模式",
    ]) {
      expect(menu.queryByRole("menuitem", { name })).not.toBeInTheDocument();
    }
    await user.click(menu.getByRole("menuitem", { name: "照片" }));
    expect(openPhotos).toHaveBeenCalledOnce();
    expect(openFiles).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
    await user.click(
      within(screen.getByRole("menu")).getByRole("menuitem", { name: "文件" }),
    );
    expect(openFiles).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "添加上下文和附件" }));
    const sessionMenu = within(screen.getByRole("menu")).getByRole("menuitem", {
      name: "会话",
    });
    expect(sessionMenu.querySelector(".lucide-message-circle")).toBeVisible();
    await user.hover(sessionMenu);
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "检查侧栏键盘焦点" }),
    );
    const references = screen.getByRole("list", { name: "引用的会话" });
    expect(
      within(references).getByText("检查侧栏键盘焦点"),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "修复输入框的换行布局",
      }),
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "检查侧栏键盘焦点" }),
    ).not.toBeInTheDocument();
    await user.click(
      within(references).getByRole("button", {
        name: "移除引用 检查侧栏键盘焦点",
      }),
    );
    expect(
      screen.queryByRole("list", { name: "引用的会话" }),
    ).not.toBeInTheDocument();
  });

  it("shows the reference layout, opt-in theme and compact reply actions", async () => {
    const { container, dispatch } = renderEmbedded("rich");
    const user = userEvent.setup();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(container.querySelector(".sf-chat-page")).toHaveAttribute(
      "data-appearance",
      "agent",
    );
    dispatch({ action: "theme" });
    expect(container.querySelector(".sf-chat-page")).toHaveAttribute(
      "data-theme",
      "dark",
    );
    expect(screen.getByRole("button", { name: "复制回复" })).toBeVisible();
    expect(screen.getByRole("button", { name: "更多回复操作" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "更多回复操作" }));
    const replyMenu = await screen.findByRole("menu");
    expect(
      within(replyMenu).getByRole("menuitem", { name: "从这里分支聊天" }),
    ).toBeVisible();
    expect(
      within(replyMenu).queryByRole("menuitem", {
        name: "把当前问题放入输入框",
      }),
    ).not.toBeInTheDocument();
    expect(
      within(replyMenu).queryByRole("menuitem", { name: "查看更改" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "有帮助" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "没有帮助" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "重新生成回复" }),
    ).not.toBeInTheDocument();
  });

  it("keeps only the latest reply footer persistent and hides older footers until hover", () => {
    render(<ChatExample initialScenario="complete" />);
    const first = screen.getByLabelText("当前对话");
    const replyActions = within(first).getByRole("group", { name: "回复操作" });
    expect(replyActions).not.toHaveAttribute("data-reveal");
    expect(
      within(replyActions).getByText(/^\d{1,2}:\d{2}$/),
    ).toHaveAttribute("dateTime");
    expect(
      within(
        within(first).getByRole("group", { name: "用户消息操作" }),
      ).getByText(/^\d{1,2}:\d{2}$/),
    ).toHaveAttribute("dateTime");

    const input = screen.getByRole("textbox", { name: "输入消息" });
    fireEvent.change(input, { target: { value: "继续检查回复操作" } });
    fireEvent.click(screen.getByRole("button", { name: "发送消息" }));
    const previous = screen.getByLabelText("先前的对话");
    expect(
      within(previous).getByRole("group", { name: "回复操作" }),
    ).toHaveAttribute("data-reveal", "hover");

    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    const current = screen.getByLabelText("当前对话");
    expect(
      within(current).getByRole("group", { name: "回复操作" }),
    ).not.toHaveAttribute("data-reveal");
    expect(
      within(previous).getByRole("group", { name: "回复操作" }),
    ).toHaveAttribute("data-reveal", "hover");
  });

  it("fills the draft from a follow-up suggestion without sending it", () => {
    render(<ChatExample />);
    const input = screen.getByRole("textbox", { name: "输入消息" });
    expect(input).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: /补充回归测试/ }));
    expect(input).toHaveFocus();
    expect(input).toHaveValue("请补充输入法状态和更多窄屏尺寸的回归测试。");
    expect(screen.queryByLabelText("先前的对话")).not.toBeInTheDocument();
  });

  it("retains a streaming prefix on stop and cancels future timers", () => {
    vi.useFakeTimers();
    render(<ChatExample initialScenario="streaming" />);
    const reply = screen.getByLabelText("助手回复");
    expect(reply.querySelector(".sf-chat-prose")).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(50));
    expect(reply.querySelector(".sf-chat-stream-word")).not.toBeNull();
    const before = reply.querySelector(".sf-chat-prose > p")!.textContent;
    expect(before!.length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    expect(reply.querySelector(".sf-chat-stream-word")).toBeNull();
    act(() => vi.advanceTimersByTime(60000));
    expect(reply.querySelector(".sf-chat-prose > p")).toHaveTextContent(
      before!,
    );
    expect(screen.getByText(/已停止，已生成的内容已保留/)).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "验证" }),
    ).not.toBeInTheDocument();
  });

  it("does not invent successful tool calls when stopped during thinking", () => {
    vi.useFakeTimers();
    const { container } = render(<ChatExample initialScenario="thinking" />);
    const thinking = screen.getByText("正在思考", {
      selector: ".sf-chat-thinking-label",
    });
    expect(thinking).toBeVisible();
    expect(thinking.closest(".sf-chat-task-run")).toBeNull();
    expect(thinking.closest("[aria-busy='true']")).toBeNull();
    expect(container.querySelector(".sf-chat-task-run")).toBeNull();
    expect(screen.queryByRole("group", { name: "回复操作" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    act(() => vi.advanceTimersByTime(60000));
    expect(thinking).not.toBeInTheDocument();
    expect(screen.getByText("已停止思考，尚未生成回复。")).toBeVisible();
    expect(container.querySelector(".sf-chat-task-run")).toBeNull();
    expect(screen.queryByRole("button", { name: "复制回复" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Ran pnpm/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("退出码 0")).not.toBeInTheDocument();
  });

  it("replays reads, shell, edits and verification on one pausable clock", () => {
    vi.useFakeTimers();
    const { dispatch, container } = renderEmbedded("replay");
    const rows = () =>
      Array.from(container.querySelectorAll(".sf-chat-tool > button"));
    const moving = () => [...container.querySelectorAll("button[data-live]")];
    const thinking = container.querySelector(".sf-chat-thinking");
    expect(thinking).toHaveTextContent(/^正在思考$/);
    expect(thinking).not.toHaveAttribute("data-paused");
    expect(container.querySelector(".sf-chat-task-run")).toBeNull();
    dispatch({ action: "pause" });
    act(() => vi.advanceTimersByTime(60000));
    expect(thinking).toHaveTextContent(/^已暂停思考$/);
    expect(thinking).toHaveAttribute("data-paused");
    expect(container.querySelector(".sf-chat-task-run")).toBeNull();
    expect(rows()).toHaveLength(0);
    dispatch({ action: "pause" });
    expect(thinking).toHaveTextContent(/^正在思考$/);
    expect(thinking).not.toHaveAttribute("data-paused");

    act(() => vi.advanceTimersByTime(1200));
    expect(thinking).not.toBeInTheDocument();
    expect(container.querySelector(".sf-chat-task-run")).not.toBeNull();
    expect(rows()).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "已查看 1 张图像" }),
    ).toBeVisible();
    const first = screen.getByRole("button", { name: "正在读取 composer.tsx" });
    expect(moving()).toEqual([first]);
    expect(first.querySelector(".sf-chat-turning-page")).not.toBeNull();
    expect(screen.queryByRole("region", { name: "命令输出" })).toBeNull();

    for (const file of ["useComposerLayout.ts", "composer.test.tsx"]) {
      act(() => vi.advanceTimersByTime(400));
      expect(moving()).toEqual([screen.getByRole("button", { name: `正在读取 ${file}` })]);
      expect(first).toHaveAccessibleName("已读取 composer.tsx");
      expect(first.querySelector(".sf-chat-turning-page")).not.toBeNull();
      expect(first.querySelector(".sf-chat-tool-icon-file")).not.toHaveAttribute("data-active");
    }
    act(() => vi.advanceTimersByTime(400));
    const command = () =>
      screen.getByRole("button", { name: /正在运行 pnpm test -- composer/ });
    expect(moving()).toEqual([command()]);
    expect(rows()).toHaveLength(5);
    const shell = screen.getByRole("region", { name: "命令输出" });
    expect(shell).not.toHaveTextContent("退出码");
    expect(shell).not.toHaveTextContent("4 passed");

    act(() => vi.advanceTimersByTime(1000));
    expect(command()).toHaveAccessibleDescription("用时 1 秒");
    expect(shell.querySelector(".sf-chat-command-delta")).not.toBeNull();
    const text = shell.textContent;
    dispatch({ action: "pause" });
    act(() => vi.advanceTimersByTime(60000));
    expect(container.querySelector(".sf-chat-page")).toHaveAttribute("data-paused", "true");
    expect(shell.textContent).toBe(text);
    dispatch({ action: "pause" });

    act(() => vi.advanceTimersByTime(2000));
    expect(rows()).toHaveLength(6);
    const edit = screen.getByRole("button", { name: "正在编辑 composer.tsx" });
    expect(moving()).toEqual([edit]);
    expect(container.querySelector(".sf-chat-diff")).toBeNull();
    const firstGroup = screen.getByRole("button", { name: "已读取文件运行了命令" });
    expect(firstGroup.parentElement).toHaveAttribute("data-status", "complete");

    act(() => vi.advanceTimersByTime(1200));
    expect(rows()).toHaveLength(7);
    expect(edit).toHaveAccessibleName("已编辑 composer.tsx");
    expect(moving()).toEqual([command()]);
    expect(firstGroup.parentElement).toHaveAttribute("data-status", "complete");
    expect(
      screen.queryByRole("heading", { name: "改动" }),
    ).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(moving()).toHaveLength(0);
  });

  it.each([
    [1650, "已停止读取 useComposerLayout.ts", 3],
    [5500, "已停止编辑 composer.tsx", 6],
  ] as const)("stopping at %ims settles only the started tools", (at, label, count) => {
    vi.useFakeTimers();
    const { container } = render(<ChatExample initialScenario="replay" />);
    act(() => vi.advanceTimersByTime(at));
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: label }).parentElement).toHaveAttribute("data-status", "stopped");
    expect(screen.getByRole("button", { name: "已读取 composer.tsx" }).parentElement).toHaveAttribute("data-status", "complete");
    expect(container.querySelectorAll(".sf-chat-tool")).toHaveLength(count);
    expect(container.querySelector("[data-live], .sf-chat-tool-icon[data-active], .sf-chat-diff")).toBeNull();
  });
  it("keeps the same heading, list and code block when a streamed reply finishes", () => {
    vi.useFakeTimers();
    render(<ChatExample initialScenario="streaming" />);
    act(() => vi.advanceTimersByTime(1700));
    const heading = screen.getByRole("heading", { name: "改动" });
    const list = within(
      heading.closest(".sf-chat-reply") as HTMLElement,
    ).getByRole("list");
    const codeBlock = screen.getByRole("region", { name: "代码块" });
    const code = codeBlock.querySelector("pre code")!;
    const before = code.textContent!;
    expect(before.length).toBeGreaterThan(0);
    expect(before).not.toContain("</ComposerLayout>");
    const wrap = within(codeBlock).getByRole("button", {
      name: "开启自动换行",
    });
    fireEvent.click(wrap);

    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("heading", { name: "改动" })).toBe(heading);
    expect(screen.getAllByRole("list")).toContain(list);
    expect(screen.getByRole("region", { name: "代码块" })).toBe(codeBlock);
    expect(code.textContent).toContain(before);
    expect(code.textContent).toContain("</ComposerLayout>");
    expect(codeBlock.querySelector("composerlayout")).toBeNull();
    expect(wrap).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "验证" })).toBeVisible();
  });

  it("keeps approval waiting until a decision, supports denial and never reaches a network", async () => {
    const fetch = vi.fn(() => {
      throw new Error("No network expected");
    });
    vi.stubGlobal("fetch", fetch);
    render(<ChatExample initialScenario="approval" />);
    expect(screen.getByRole("button", { name: "允许一次" })).toBeVisible();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "拒绝" })),
    );
    expect(screen.getByText(/已拒绝推送请求。命令未执行/)).toBeVisible();
    expect(screen.getByRole("button", { name: "已拒绝 git push origin main" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "命令输出" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "允许一次" }),
    ).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("offers an explicit retry after a command failure instead of claiming success", () => {
    render(<ChatExample initialScenario="failed" />);
    fireEvent.click(screen.getByRole("button", { name: /^运行失败/ }));
    expect(screen.getByText("退出码 1")).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent("命令执行失败");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(
      screen.getByText("正在思考", { selector: ".sf-chat-thinking-label" }),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: /正在处理/ })).toBeNull();
    expect(
      screen.queryByRole("heading", { name: "验证" }),
    ).not.toBeInTheDocument();
  });

  it("keeps a multiline draft and local attachments across display changes, then starts another turn", () => {
    const { dispatch, post, container } = renderEmbedded();
    const input = screen.getByRole("textbox", { name: "输入消息" });
    fireEvent.change(input, { target: { value: "第一行\n第二行" } });
    fireEvent.change(screen.getByLabelText("选择文件"), {
      target: {
        files: [new File(["test"], "notes.txt", { type: "text/plain" })],
      },
    });
    expect(screen.queryByRole("group", { name: "预览控制" })).toBeNull();
    dispatch({ action: "theme" }, { origin: "https://example.test" });
    dispatch({ action: "theme" }, { source: window });
    dispatch({ action: "select", scenario: "unknown" });
    expect(container.querySelector(".sf-chat-page")).toHaveAttribute(
      "data-theme",
      "light",
    );
    expect(
      screen.getByRole("button", { name: /^用时 23 分钟 15 秒$/ }),
    ).toBeVisible();
    dispatch({ action: "theme" });
    dispatch({ action: "select", scenario: "approval" });
    expect(
      screen.getByRole("heading", { name: "允许执行这条命令？" }),
    ).toBeVisible();
    expect(post).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: "state",
        dark: true,
        scenario: "approval",
      }),
      window.location.origin,
    );
    dispatch({ action: "select", scenario: "complete" });
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("第一行\n第二行");
    expect(
      screen.getByRole("button", { name: "移除 notes.txt" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "发送消息" }));
    expect(screen.getByLabelText("先前的对话")).toBeInTheDocument();
    const current = screen.getByLabelText("当前对话");
    expect(current).toHaveTextContent("第一行 第二行");
    expect(within(current).getByText("notes.txt")).toBeInTheDocument();
    expect(input).toHaveValue("");
    expect(screen.getByRole("button", { name: "停止" })).toBeVisible();
  });

  it("edits the displayed request in place without overwriting the composer, then reviews a fixture", async () => {
    render(<ChatExample />);
    const input = screen.getByRole("textbox", { name: "输入消息" });
    fireEvent.click(screen.getByRole("button", { name: "编辑消息" }));
    expect(screen.getByRole("textbox", { name: "编辑消息" })).toHaveValue(
      initialPrompt,
    );
    expect(input).toHaveValue("");
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.change(input, { target: { value: "保持草稿" } });
    fireEvent.click(screen.getByRole("button", { name: "查看更改" }));
    const review = await screen.findByRole("dialog", {
      name: /文件审阅：src\/chat\/composer/,
    });
    const sourceTab = within(review).getByRole("tab", { name: "文件" });
    fireEvent.mouseDown(sourceTab, { button: 0 });
    expect(sourceTab).toHaveAttribute("aria-selected", "true");
    expect(
      within(review).getByText(/const expanded = measuredLineCount/),
    ).toBeVisible();
    fireEvent.click(within(review).getByRole("button", { name: "关闭面板" }));
    expect(screen.getByRole("textbox", { name: "输入消息" })).toBe(input);
    expect(input).toHaveValue("保持草稿");
  });

  it("renders compact file, command and edit summaries in the public task timeline", () => {
    const { container } = render(<ChatExample initialScenario="tools" />);
    const tools = [...container.querySelectorAll(".sf-chat-tool > button")];
    expect(tools).toHaveLength(6);
    expect(tools[0]).toHaveTextContent("已查看 1 张图像");
    expect(tools[1]).toHaveTextContent("pnpm test -- composer");
    expect(tools[1]).not.toHaveTextContent("用时 5 秒");
    expect(tools[2]).toHaveTextContent("已读取 composer.tsx");
    expect(tools[3]).toHaveTextContent("已读取 useComposerLayout.ts");
    expect(tools[4]).toHaveTextContent("已读取 composer.test.tsx");
    expect(tools[5]).toHaveTextContent(/已编辑 composer.tsx.*\+4.*−2/);
    expect(
      screen.getByRole("button", { name: "已读取文件运行了命令" }),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "已编辑文件" })).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "运行了命令" }),
    ).not.toBeInTheDocument();
    expect(tools[1].querySelector(".sf-chat-tool-icon-command")).not.toBeNull();
    fireEvent.click(tools[2]);
    expect(
      screen.getByText(
        "已读取 src/chat/composer.tsx。",
      ),
    ).toBeVisible();
    const shell = screen.getByRole("region", { name: "命令输出" });
    expect(shell).toBeVisible();
    expect(shell).toHaveTextContent("成功");
    expect(
      screen.getByRole("region", { name: /composer\.tsx 文件差异/ }),
    ).toBeVisible();
    expect(screen.queryByRole("region", { name: "工具调用详情" })).toBeNull();
  });
  it("freezes the command transcript and does not append a success result after stopping", () => {
    vi.useFakeTimers();
    render(<ChatExample initialScenario="replay" />);
    act(() => vi.advanceTimersByTime(2400));
    const console = screen.getByLabelText("命令和输出文本");
    const output = console.textContent;
    expect(output).toContain("RUN composer.test.tsx");
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    act(() => vi.advanceTimersByTime(10000));
    expect(console.textContent).toBe(output);
    expect(screen.getByLabelText("命令输出")).toHaveTextContent("已停止");
    expect(screen.queryByText("退出码 0")).not.toBeInTheDocument();
  });

  it("retains the earlier successful command but does not invent verification results on stop", () => {
    vi.useFakeTimers();
    render(<ChatExample initialScenario="replay" />);
    act(() => vi.advanceTimersByTime(7100));
    const verification = screen.getByRole("region", { name: "命令输出" });
    const text =
      within(verification).getByLabelText("命令和输出文本").textContent;
    fireEvent.click(screen.getByRole("button", { name: "停止" }));
    act(() => vi.advanceTimersByTime(10000));
    expect(
      within(verification).getByLabelText("命令和输出文本").textContent,
    ).toBe(text);
    expect(verification).toHaveTextContent("已停止");
    expect(verification).not.toHaveTextContent("退出码");
    expect(screen.queryByRole("heading", { name: "验证" })).toBeNull();
  });

  it("keeps structured rendering when a rich reply becomes a previous turn", () => {
    render(<ChatExample initialScenario="rich" />);
    const original = screen.getByRole("table").textContent;
    fireEvent.change(screen.getByRole("textbox", { name: "输入消息" }), {
      target: { value: "下一条消息" },
    });
    fireEvent.click(screen.getByRole("button", { name: "发送消息" }));
    const previous = screen.getByRole("region", { name: "先前的对话" });
    expect(within(previous).getByRole("table").textContent).toBe(original);
    expect(
      within(previous).getByRole("heading", { name: "改动" }),
    ).toBeVisible();
    expect(
      within(previous).getByRole("region", { name: "代码块" }),
    ).toHaveAttribute("data-variant", "snippet");
  });

  it("switches recent sessions from the persistent history rail and creates a new chat", () => {
    render(<ChatExample />);
    const sidebar = screen.getByRole("complementary", { name: "聊天历史" });
    expect(
      within(sidebar).getByRole("navigation", { name: "会话列表" }),
    ).toBeVisible();

    fireEvent.click(
      within(sidebar).getByRole("button", { name: /^检查侧栏键盘焦点，/ }),
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "检查侧栏键盘焦点" }),
    ).toBeVisible();
    expect(
      within(sidebar).getByRole("button", { name: /^检查侧栏键盘焦点，/ }),
    ).toHaveAttribute("aria-current", "page");

    fireEvent.click(within(sidebar).getByRole("button", { name: "新聊天" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "新会话" }),
    ).toBeVisible();
    expect(
      within(sidebar).queryByRole("button", { name: /^新会话/ }),
    ).toBeNull();
    expect(
      screen.getByRole("heading", { name: "接下来要做什么？" }),
    ).toBeVisible();
    expect(screen.queryByLabelText("当前对话")).toBeNull();
  });

  it("opens the same history rail as a controlled drawer and closes it with Escape", () => {
    const { container } = render(<ChatExample />);
    const page = container.querySelector(".sf-chat-page");
    const trigger = screen.getByRole("button", { name: "打开会话导航" });

    expect(page).not.toHaveAttribute("data-sidebar-open");
    fireEvent.click(trigger);
    expect(page).toHaveAttribute("data-sidebar-open");
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(page).not.toHaveAttribute("data-sidebar-open");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("searches rich session titles, summaries and project context in a command palette", () => {
    render(<ChatExample />);
    const sidebar = screen.getByRole("complementary", { name: "聊天历史" });

    expect(
      within(sidebar).queryByText(/排查 WSL 构建机缺少 linux\/arm64 平台/),
    ).not.toBeInTheDocument();
    fireEvent.click(within(sidebar).getByRole("button", { name: "搜索聊天" }));
    const dialog = screen.getByRole("dialog", { name: "搜索聊天" });
    const results = within(dialog).getByRole("listbox", {
      name: "聊天搜索结果",
    });
    expect(dialog).toHaveAttribute("data-placement", "top");
    expect(results.closest(".ui-scroll-area")).toHaveClass(
      "sf-chat-search-results",
    );
    expect(results).toHaveAttribute("data-scroll-axis", "vertical");
    const search = within(dialog).getByRole("combobox", {
      name: "搜索聊天",
    });
    fireEvent.change(search, { target: { value: "linux/arm64" } });

    expect(
      within(dialog).getByRole("option", {
        name: /修复 WSL AUS Agent 构建失败/,
      }),
    ).toBeVisible();
    expect(
      within(dialog).queryByRole("option", { name: /检查侧栏键盘焦点/ }),
    ).toBeNull();

    fireEvent.keyDown(search, { key: "Enter" });
    expect(
      screen.queryByRole("dialog", { name: "搜索聊天" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "修复 WSL AUS Agent 构建失败",
      }),
    ).toBeVisible();
  });

  it("keeps activity controls reachable, updates filters and bulk-read state", async () => {
    const user = userEvent.setup();
    render(<ChatExample />);
    const sidebar = screen.getByRole("complementary", { name: "聊天历史" });
    await user.click(
      within(sidebar).getByRole("button", { name: /^查看活动/ }),
    );
    await user.click(
      within(sidebar).getByRole("button", { name: "活动视图选项" }),
    );

    const menu = screen.getByRole("menu");
    const priorityOption = within(menu).getByRole("menuitemcheckbox", {
      name: "优先事项部分",
    });
    expect(priorityOption).toHaveAttribute("aria-checked", "true");
    await user.click(priorityOption);
    expect(priorityOption).toHaveAttribute("aria-checked", "false");
    expect(within(sidebar).getByText("无需关注的内容")).toBeVisible();

    await user.click(
      within(screen.getByRole("menu")).getByRole("menuitem", {
        name: "恢复默认设置",
      }),
    );
    await user.click(
      within(sidebar).getByRole("button", { name: "活动视图选项" }),
    );
    expect(
      within(screen.getByRole("menu")).getByRole("menuitemcheckbox", {
        name: "优先事项部分",
      }),
    ).toHaveAttribute("aria-checked", "true");

    await user.click(
      within(screen.getByRole("menu")).getByRole("menuitem", {
        name: "全部标为已读",
      }),
    );
    expect(within(sidebar).getByRole("status")).toHaveTextContent(
      "所有聊天均已标为已读",
    );
  });

  it("clears read chats and keeps archived visibility in the activity controls", async () => {
    const user = userEvent.setup();
    render(<ChatExample />);
    const sidebar = screen.getByRole("complementary", { name: "聊天历史" });
    await user.click(
      within(sidebar).getByRole("button", { name: /^查看活动/ }),
    );

    await user.click(
      within(sidebar).getByRole("button", { name: "清除已读聊天" }),
    );
    expect(within(sidebar).queryByText("已从活动视图清除已读聊天")).toBeNull();
    expect(sidebar.querySelector(".sf-chat-history-sidebar-footer")).toBeNull();
    expect(
      within(sidebar).queryByRole("region", { name: "今天" }),
    ).not.toBeInTheDocument();

    await user.click(
      within(sidebar).getByRole("button", { name: "活动视图选项" }),
    );
    const options = within(screen.getByRole("menu"));
    expect(
      options.getByRole("menuitemcheckbox", { name: "已归档" }),
    ).toBeVisible();
    expect(
      options.getByRole("menuitem", { name: "全部标为已读" }),
    ).toBeVisible();
  });

  it("keeps drafts, attachments and turns isolated when sessions remount", () => {
    vi.useFakeTimers();
    render(<ChatExample />);
    const sidebar = screen.getByRole("complementary", { name: "聊天历史" });
    const editor = () => screen.getByRole("textbox");
    const current = within(sidebar).getByRole("button", { current: "page" });
    fireEvent.change(editor(), {
      target: { value: "First saved conversation turn" },
    });
    fireEvent.submit(editor().closest("form")!);
    act(() => vi.advanceTimersByTime(20_000));
    fireEvent.change(editor(), { target: { value: "Keep this draft" } });
    fireEvent.change(screen.getByLabelText("选择文件"), {
      target: { files: [new File(["contents"], "session-notes.txt")] },
    });

    fireEvent.click(current);
    expect(editor()).toHaveValue("Keep this draft");
    fireEvent.click(
      within(sidebar).getByRole("button", { name: /^检查侧栏键盘焦点，/ }),
    );
    expect(editor()).toHaveValue("");
    expect(
      screen.queryByText("First saved conversation turn"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "移除 session-notes.txt" }),
    ).not.toBeInTheDocument();

    fireEvent.click(current);
    expect(editor()).toHaveValue("Keep this draft");
    expect(screen.getByText("First saved conversation turn")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "移除 session-notes.txt" }),
    ).toBeVisible();
    expect(screen.getByText(initialPrompt)).toBeVisible();
  });

  it("does not render a standalone voice or dictation control", () => {
    const { container } = render(<ChatExample />);
    expect(
      screen.queryByRole("button", { name: "开始听写" }),
    ).not.toBeInTheDocument();
    expect(container.querySelector(".sf-chat-dictation-button")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "开始语音聊天" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "发送消息" })).toBeDisabled();
  });
  it("inserts public @ file mentions into the draft without sending", async () => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    const user = userEvent.setup();
    render(<ChatExample />);
    const editor = screen.getByRole("textbox", { name: "输入消息" });
    await user.type(editor, "请检查 @src");
    const option = screen.getByRole("option", { name: /@src\/app\.tsx/ });
    await user.click(within(option).getByRole("button"));
    expect(editor).toHaveValue("请检查 @src/app.tsx ");
    expect(screen.getByRole("button", { name: "发送消息" })).toBeVisible();
  });
});
