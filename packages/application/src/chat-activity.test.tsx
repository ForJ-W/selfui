import { createRef, useState } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "@selfui/core";
import {
  ChatActivity,
  ChatApproval,
  ChatAttachments,
  ChatCommandOutput,
  ChatComposer,
  ChatContent,
  ChatExploration,
  ChatToolDetails,
  ChatFileDiff,
  ChatPlan,
  ChatThread,
  ChatToolCall,
} from "./index";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("agent conversation presentation", () => {
  it("separates activity and tool disclosures with accessible state", () => {
    render(
      <ChatActivity label="Worked for 42s">
        <ChatToolCall label="Ran tests">
          <p>Output</p>
        </ChatToolCall>
      </ChatActivity>,
    );
    const activity = screen.getByRole("button", { name: "Worked for 42s" });
    expect(activity).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "Ran tests" }),
    ).not.toBeInTheDocument();
    fireEvent.click(activity);
    const tool = screen.getByRole("button", { name: "Ran tests" });
    expect(tool).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(tool);
    expect(screen.getByText("Output")).toBeVisible();
    fireEvent.click(activity);
    expect(screen.getByText("Output")).not.toBeVisible();
  });

  it("renders an expandable workflow plan with progress and explicit step status", () => {
    const onOpenChange = vi.fn();
    render(
      <ChatPlan
        items={[
          { id: "inspect", title: "检查输入测量", status: "complete" },
          {
            id: "verify",
            title: "验证窄屏布局",
            detail: "只更新宿主状态",
            status: "running",
          },
          { id: "report", title: "整理结果", status: "pending" },
        ]}
        onOpenChange={onOpenChange}
      />,
    );
    const summary = screen.getByRole("button", { name: /执行计划/ });
    expect(summary).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("progressbar", { name: "执行计划进度" }),
    ).toHaveAttribute("aria-valuenow", "1");
    const region = screen.getByRole("region", { name: "执行计划" });
    const activeTitle = screen.getByText("验证窄屏布局");
    expect(region).toHaveTextContent("检查输入测量");
    expect(region).toHaveTextContent("只更新宿主状态");
    expect(screen.getByText("进行中", { exact: false })).toBeInTheDocument();
    fireEvent.click(summary);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(summary).toHaveAttribute("aria-expanded", "false");
    expect(activeTitle).not.toBeVisible();
  });

  it("keeps tool timing separate from the disclosure name and retains the narrow summary", () => {
    const { container } = render(
      <ChatActivity label="Working" status="running">
        <ChatToolCall
          label={
            <>
              Ran <code>pnpm test</code>
            </>
          }
          expandedLabel="Ran command"
          meta="in 3s"
          status="complete"
        >
          <ChatCommandOutput
            command="pnpm test"
            output="passed"
            directory="/workspace"
            exitCode={0}
          />
        </ChatToolCall>
      </ChatActivity>,
    );
    const row = screen.getByRole("button", { name: "Ran pnpm test" });
    expect(row).toHaveAccessibleDescription("in 3s");
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(row).toHaveAccessibleDescription("in 3s");
    expect(
      container.querySelector(".sf-chat-tool-title-wide"),
    ).toHaveTextContent("Ran command");
    expect(
      container.querySelector(".sf-chat-tool-title-narrow"),
    ).toHaveTextContent("Ran pnpm test");
    const output = screen.getByRole("region", { name: "命令输出" });
    expect(output).toHaveTextContent("/workspace");
    expect(output).toHaveTextContent("退出码 0");
  });

  it("renders command and diff contents as inert text and preserves failure exit codes", () => {
    const unsafe = '<img src=x onerror="alert(1)">';
    const { container } = render(
      <>
        <ChatCommandOutput command="tool" output={unsafe} exitCode={1} />
        <ChatFileDiff
          filename="a.ts"
          lines={[
            { kind: "remove", text: unsafe, oldLine: 1 },
            { kind: "add", text: "safe", newLine: 1 },
          ]}
        />
      </>,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getAllByText(unsafe)).toHaveLength(2);
    expect(screen.getByText("退出码 1")).toHaveAttribute("data-error", "true");
    expect(screen.getByText("+1")).toBeInTheDocument();
    expect(screen.getByText("−1")).toBeInTheDocument();
  });

  it("wraps or copies only the terminal output and shows stopped without inventing an exit code", async () => {
    const output = "first line\nsecond line with long text";
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const { container } = render(
      <ChatCommandOutput
        command="check"
        output={output}
        directory="/tmp/example"
        status="stopped"
      />,
    );
    expect(screen.getByText("Terminal")).toBeVisible();
    expect(screen.getByText("/tmp/example")).toBeVisible();
    expect(screen.getByText("已停止")).toBeVisible();
    expect(screen.queryByText(/退出码/)).toBeNull();
    const wrap = screen.getByRole("button", { name: "命令输出自动换行" });
    expect(wrap).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(wrap);
    expect(container.querySelector("pre")).toHaveAttribute("data-wrap", "true");
    expect(wrap).toHaveAttribute("aria-pressed", "true");
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "复制命令输出" })),
    );
    expect(writeText).toHaveBeenCalledExactlyOnceWith(output);
    expect(screen.getByRole("button", { name: "已复制" })).toBeVisible();
  });

  it("gives tool rows ordered, inert search/read steps and one argument/result card", () => {
    const openFile = vi.fn();
    const unsafe = "<img src=x>";
    const { container } = render(
      <>
        <ChatExploration
          steps={[
            { kind: "search", query: unsafe },
            { kind: "read", path: "src/example.ts" },
          ]}
          onOpenFile={openFile}
        />
        <ChatToolDetails
          sections={[
            { label: "Arguments", value: unsafe, format: "code" },
            { label: "Response", value: "2 matches" },
          ]}
          metadata={[{ label: "server", value: "docs" }]}
        />
      </>,
    );
    const [search, read] = within(
      screen.getByRole("list", { name: "探索步骤" }),
    ).getAllByRole("listitem");
    expect(search).toHaveTextContent(`Searched for ${unsafe}`);
    fireEvent.click(within(read).getByRole("button", { name: "example.ts" }));
    expect(openFile).toHaveBeenCalledExactlyOnceWith("src/example.ts");
    const detail = screen.getByRole("region", { name: "工具调用详情" });
    expect(detail).toHaveTextContent("Arguments");
    expect(detail).toHaveTextContent("2 matches");
    expect(detail.querySelector("pre code")).toHaveTextContent(unsafe);
    expect(detail.querySelector(".ui-code-block-header")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("lays out plain and streamed reply paragraphs without double blank lines at fenced snippets", () => {
    const { container } = render(
      <ChatContent
        appearance="agent"
        text={"First\n\nSecond\n\n```tsx\nconst a = 1;\n```\n\nAfter"}
      />,
    );
    const prose = container.querySelector(".sf-chat-prose")!;
    expect(Array.from(prose.children, (element) => element.tagName)).toEqual([
      "P",
      "P",
      "SECTION",
      "P",
    ]);
    expect(
      Array.from(prose.querySelectorAll("p"), (element) => element.textContent),
    ).toEqual(["First", "Second", "After"]);
    expect(screen.getByRole("region", { name: "代码块" })).toHaveAttribute(
      "data-variant",
      "snippet",
    );
  });

  it("allows a host to collapse a finished activity without replacing the tool rows", () => {
    const onOpenChange = vi.fn();
    const show = (open: boolean) => (
      <ChatActivity label="Work" open={open} onOpenChange={onOpenChange}>
        <ChatToolCall label="Tool">
          <p>Details</p>
        </ChatToolCall>
      </ChatActivity>
    );
    const { rerender } = render(show(true));
    const tool = screen.getByRole("button", { name: "Tool" });
    fireEvent.click(tool);
    expect(screen.getByText("Details")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Work" }));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    rerender(show(false));
    expect(tool).not.toBeVisible();
    rerender(show(true));
    expect(screen.getByRole("button", { name: "Tool" })).toBe(tool);
    expect(screen.getByText("Details")).toBeVisible();
  });

  it("passes explicit approval decisions once, disables pending actions and reports errors without claiming approval", async () => {
    let reject!: (reason: Error) => void;
    const decide = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_, no) => {
            reject = no;
          }),
      )
      .mockResolvedValue(undefined);
    render(
      <ChatApproval
        description="Requires approval"
        command="git push"
        onDecision={decide}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "允许一次" }));
    expect(decide).toHaveBeenCalledExactlyOnceWith("allow-once");
    expect(screen.getByRole("button", { name: "拒绝" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "允许一次" }));
    expect(decide).toHaveBeenCalledTimes(1);
    await act(async () => reject(new Error("offline")));
    expect(screen.getByRole("alert")).toHaveTextContent("未确认允许执行");
    expect(screen.getByRole("button", { name: "拒绝" })).toBeEnabled();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "拒绝" })),
    );
    expect(decide).toHaveBeenLastCalledWith("deny");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not execute anything when an approval is rendered and supports session decisions", async () => {
    const decide = vi.fn();
    render(
      <ChatApproval
        description="Host owns policy"
        command="git push"
        onDecision={decide}
      />,
    );
    expect(decide).not.toHaveBeenCalled();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: "本次会话允许" })),
    );
    expect(decide).toHaveBeenCalledExactlyOnceWith("allow-session");
  });

  it("keeps attachment names inert and removes only the requested id", () => {
    const remove = vi.fn();
    render(
      <ChatAttachments
        items={[{ id: "a", name: "<file>.txt", detail: "1 KB" }]}
        onRemove={remove}
      />,
    );
    expect(screen.getByText("<file>.txt")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "移除 <file>.txt" }));
    expect(remove).toHaveBeenCalledExactlyOnceWith("a");
  });

  it("keeps the same editor and forwarded ref through line and attachment layout changes", () => {
    const ref = createRef<HTMLTextAreaElement>();
    function Composer() {
      const [value, setValue] = useState("");
      const [attached, setAttached] = useState(false);
      return (
        <>
          <ChatComposer
            ref={ref}
            layout="adaptive"
            aria-label="Draft"
            value={value}
            onValueChange={setValue}
            onSubmit={(event) => event.preventDefault()}
            attachments={attached ? <span>attachment</span> : undefined}
          />
          <Button onClick={() => setAttached(!attached)}>Attach</Button>
        </>
      );
    }
    const { container } = render(<Composer />);
    const input = screen.getByRole("textbox", { name: "Draft" });
    expect(ref.current).toBe(input);
    fireEvent.change(input, { target: { value: "one\ntwo" } });
    expect(container.querySelector("form")).toHaveAttribute(
      "data-layout",
      "expanded",
    );
    fireEvent.click(screen.getByRole("button", { name: "Attach" }));
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("one\ntwo");
    fireEvent.change(input, { target: { value: "" } });
    expect(container.querySelector("form")).toHaveAttribute(
      "data-layout",
      "expanded",
    );
    fireEvent.click(screen.getByRole("button", { name: "Attach" }));
    expect(container.querySelector("form")).toHaveAttribute(
      "data-layout",
      "compact",
    );
  });

  it("detects natural wrapping, shrinks again, and restores a host height when adaptive sizing is disabled", () => {
    const props = {
      onSubmit: vi.fn(),
      onValueChange: vi.fn(),
      style: { height: "64px" },
      "aria-label": "Draft",
    };
    const { container, rerender } = render(
      <ChatComposer {...props} layout="adaptive" value="short" />,
    );
    const input = screen.getByRole("textbox");
    let height = 96;
    Object.defineProperty(input, "scrollHeight", {
      configurable: true,
      get: () => height,
    });
    rerender(
      <ChatComposer
        {...props}
        layout="adaptive"
        value="a long line that wraps naturally"
      />,
    );
    expect(input.style.height).toBe("96px");
    expect(container.querySelector("form")).toHaveAttribute(
      "data-layout",
      "expanded",
    );
    height = 24;
    rerender(<ChatComposer {...props} layout="adaptive" value="" />);
    expect(container.querySelector("form")).toHaveAttribute(
      "data-layout",
      "compact",
    );
    rerender(<ChatComposer {...props} layout="stacked" value="" />);
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input.style.height).toBe("64px");
  });

  it("defers and coalesces observer sizing, then cancels it when adaptive sizing stops", () => {
    let notify: ResizeObserverCallback = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          notify = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const frames: FrameRequestCallback[] = [];
    const request = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((callback) => {
        frames.push(callback);
        return frames.length - 1;
      });
    const cancel = vi
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation(() => {});
    const props = {
      value: "preserved draft",
      "aria-label": "Draft",
      style: { height: "64px" },
      onValueChange: vi.fn(),
      onSubmit: vi.fn(),
    };
    const { container, rerender, unmount } = render(
      <ChatComposer {...props} layout="adaptive" />,
    );
    const input = screen.getByRole("textbox");
    const form = container.querySelector("form")!;
    Object.defineProperty(form, "clientWidth", { value: 366 });
    Object.defineProperty(input, "scrollHeight", { get: () => 24 });
    const resize = () => notify([], {} as ResizeObserver);
    act(() => {
      resize();
      resize();
    });
    expect(form).toHaveAttribute("data-layout", "compact");
    expect(request).toHaveBeenCalledTimes(1);
    act(() => frames[0](0));
    expect(form).toHaveAttribute("data-layout", "expanded");
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("preserved draft");
    act(resize);
    expect(request).toHaveBeenCalledTimes(2);
    rerender(<ChatComposer {...props} layout="stacked" />);
    expect(cancel).toHaveBeenCalledWith(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(input.style.height).toBe("64px");
    rerender(<ChatComposer {...props} layout="adaptive" />);
    act(resize);
    expect(request).toHaveBeenCalledTimes(3);
    unmount();
    expect(cancel).toHaveBeenCalledWith(2);
    expect(disconnect).toHaveBeenCalledTimes(2);
  });

  it("measures the same compact width even when expanded, and responds to viewport resizing", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { container } = render(
      <ChatComposer
        layout="adaptive"
        value="a wrapped line"
        aria-label="Draft"
        leading={<button>Attach</button>}
        options={<button>Model</button>}
        trailing={<button>Send</button>}
        onValueChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    const form = container.querySelector("form")!;
    let width = 660;
    Object.defineProperty(form, "clientWidth", { get: () => width });
    for (const [slot, size] of [
      ["start", 32],
      ["options", 192],
      ["end", 36],
    ] as const) {
      Object.defineProperty(
        container.querySelector(`.sf-chat-composer-${slot}`),
        "offsetWidth",
        { value: size },
      );
    }
    Object.defineProperty(input, "scrollHeight", {
      get: () =>
        input.style.width && Number.parseFloat(input.style.width) < 450
          ? 48
          : 24,
    });
    const resize = () => act(() => window.dispatchEvent(new Event("resize")));
    resize();
    expect(form).toHaveAttribute("data-layout", "expanded");
    expect(input.style.width).toBe("");
    resize();
    expect(form).toHaveAttribute("data-layout", "expanded");
    width = 768;
    resize();
    expect(form).toHaveAttribute("data-layout", "compact");
    width = 366;
    resize();
    expect(form).toHaveAttribute("data-layout", "expanded");
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("a wrapped line");
  });

  it("blocks busy Enter and form submission, and does not intercept IME, Shift+Enter or a host-cancelled key", () => {
    const submit = vi.fn((event) => event.preventDefault());
    const props = {
      onSubmit: submit,
      onValueChange: vi.fn(),
      "aria-label": "Draft",
    };
    const { container, rerender } = render(
      <ChatComposer {...props} submitDisabled />,
    );
    const request = vi
      .spyOn(container.querySelector("form")!, "requestSubmit")
      .mockImplementation(() => {});
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.submit(container.querySelector("form")!);
    expect(submit).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    rerender(<ChatComposer {...props} />);
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(request).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(request).toHaveBeenCalledTimes(1);
    rerender(
      <ChatComposer {...props} onKeyDown={(event) => event.preventDefault()} />,
    );
    fireEvent.keyDown(input, { key: "Enter" });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("follows the end but preserves a reader's scroll position until they jump back", () => {
    const { rerender } = render(
      <ChatThread>
        <p>First</p>
      </ChatThread>,
    );
    const area = screen.getByLabelText("聊天记录");
    Object.defineProperties(area, {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 200 },
    });
    rerender(
      <ChatThread>
        <p>Next</p>
      </ChatThread>,
    );
    expect(area.scrollTop).toBe(1000);
    area.scrollTop = 100;
    fireEvent.scroll(area);
    rerender(
      <ChatThread>
        <p>Streaming update</p>
      </ChatThread>,
    );
    expect(area.scrollTop).toBe(100);
    fireEvent.click(screen.getByRole("button", { name: "回到最新内容" }));
    expect(area.scrollTop).toBe(1000);
    expect(
      screen.queryByRole("button", { name: "回到最新内容" }),
    ).not.toBeInTheDocument();
  });
});

it("supports host one-shot approval policy without session permission or premature execution", async () => {
  const onDecision = vi.fn();
  const { rerender } = render(
    <ChatApproval
      title="核对本次操作"
      description="需要业务确认"
      allowSession={false}
      allowOnceLabel="核对并审批"
      allowOnceDisabled
      details={<p>固定快照</p>}
      onDecision={onDecision}
    />,
  );
  expect(
    screen.queryByRole("button", { name: "本次会话允许" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "核对并审批" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "拒绝" })).toBeEnabled();
  rerender(
    <ChatApproval
      title="核对本次操作"
      description="需要业务确认"
      allowSession={false}
      allowOnceLabel="核对并审批"
      details={<p>固定快照</p>}
      onDecision={onDecision}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "核对并审批" }));
  await waitFor(() =>
    expect(onDecision).toHaveBeenCalledExactlyOnceWith("allow-once"),
  );
  expect(screen.getByText("固定快照")).toBeInTheDocument();
});
