import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  Field,
  Input,
  CopyValue,
  PageHeader,
  PageTransition,
  Pagination,
  ScrollArea,
  Select,
  Switch,
  Tag,
  EmptyState,
  ErrorNotice,
} from "./index";
describe("shared interactive primitives", () => {
  it("locks a busy action and exposes its state to assistive technology", async () => {
    const clicked = vi.fn();
    render(
      <Button busy onClick={clicked}>
        保存
      </Button>,
    );
    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(clicked).not.toHaveBeenCalled();
  });
  it("supports indeterminate bulk selection", () => {
    render(<Checkbox label="选择全部" indeterminate />);
    expect(
      (screen.getByRole("checkbox", { name: "选择全部" }) as HTMLInputElement)
        .indeterminate,
    ).toBe(true);
  });
  it("renders an accessible switch and toggles it", async () => {
    const user = userEvent.setup();
    render(<Switch label="自动保存" />);
    const toggle = screen.getByRole("switch", { name: "自动保存" });
    expect(toggle).not.toBeChecked();
    await user.click(toggle);
    expect(toggle).toBeChecked();
  });
  it("exposes the shared size token across compact and large controls", () => {
    const { container } = render(
      <>
        <Button size="large">大按钮</Button>
        <Input aria-label="小输入框" size="small" />
        <Select aria-label="小选择框" size="small">
          <option value="one">One</option>
        </Select>
        <Badge size="large">在线</Badge>
        <Switch label="小开关" size="small" />
      </>,
    );

    expect(screen.getByRole("button", { name: "大按钮" })).toHaveAttribute(
      "data-size",
      "large",
    );
    expect(screen.getByRole("textbox", { name: "小输入框" })).toHaveAttribute(
      "data-size",
      "small",
    );
    expect(screen.getByRole("combobox", { name: "小选择框" })).toHaveAttribute(
      "data-size",
      "small",
    );
    expect(screen.getByText("在线")).toHaveAttribute("data-size", "large");
    expect(container.querySelector(".ui-switch")).toHaveAttribute(
      "data-size",
      "small",
    );
    expect(screen.getByRole("switch", { name: "小开关" })).toHaveAttribute(
      "data-size",
      "small",
    );
  });
  it("keeps a disabled switch announced and locked", async () => {
    const user = userEvent.setup();
    render(<Switch label="保持登录" disabled />);
    const toggle = screen.getByRole("switch", { name: "保持登录" });
    expect(toggle).toBeDisabled();
    await user.click(toggle);
    expect(toggle).not.toBeChecked();
  });
  it("renders field errors with accessible associations", () => {
    render(
      <Field label="名称" htmlFor="name" error="请输入名称">
        <Input id="name" aria-invalid aria-describedby="name-error" />
      </Field>,
    );
    expect(
      screen.getByRole("textbox", { name: "名称" }),
    ).toHaveAccessibleDescription("请输入名称");
    expect(screen.getByRole("alert")).toHaveTextContent("请输入名称");
  });
  it("opens with focus inside and restores focus to the opener after Escape", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开</Button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="详情"
            description="详细说明"
          >
            <Input aria-label="输入" />
          </Dialog>
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "打开" });
    await user.click(opener);
    expect(screen.getByRole("dialog", { name: "详情" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it("keeps failed confirmations open and allows retry", async () => {
    const user = userEvent.setup();
    const confirm = vi.fn().mockRejectedValue(new Error("模拟失败"));
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="确认操作"
        description="不会修改真实记录"
        onConfirm={confirm}
      />,
    );
    await user.click(screen.getByRole("button", { name: "确认" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("模拟失败"),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认" })).toBeEnabled();
  });
  it("keeps a multiline copy action inside the bordered surface", () => {
    const { container } = render(
      <CopyValue multiline value={"--accent: #20252b;\n--surface: #fff;"} />,
    );
    const surface = container.querySelector(".ui-copy");
    const action = screen.getByRole("button", { name: "复制" });

    expect(surface).toHaveClass("ui-copy-multiline");
    expect(container.querySelector(".ui-copy-scroll")).toHaveTextContent(
      "--accent: #20252b;",
    );
    expect(action.parentElement).toBe(surface);
  });
  it("renders a standalone copy action without repeating the value surface", () => {
    const { container } = render(
      <CopyValue
        display="action"
        value="<Button>保存</Button>"
        label="复制代码"
      />,
    );

    expect(container.querySelector(".ui-copy")).toBeNull();
    expect(container.querySelector(".ui-copy-wrap-action")).not.toBeNull();
    expect(
      screen.getByRole("button", { name: "复制代码" }),
    ).toBeInTheDocument();
  });
  it("replays reusable page motion when the transition key changes", () => {
    const { container, rerender } = render(
      <PageTransition transitionKey="first" direction="backward">
        <span>第一页</span>
      </PageTransition>,
    );
    const firstSurface = container.firstElementChild;
    expect(firstSurface).toHaveClass("ui-page-transition");
    expect(firstSurface).toHaveAttribute("data-page-transition", "backward");

    rerender(
      <PageTransition transitionKey="second">
        <span>第二页</span>
      </PageTransition>,
    );
    const secondSurface = container.firstElementChild;
    expect(secondSurface).not.toBe(firstSurface);
    expect(secondSurface).toHaveAttribute("data-page-transition", "forward");
    expect(screen.getByText("第二页")).toBeInTheDocument();
  });
  it("shows manual-copy guidance when the clipboard is unavailable", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
      new Error("denied"),
    );
    render(<CopyValue value="DEMO_ONLY" />);
    await user.click(screen.getByRole("button", { name: "复制" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("手动选中");
  });
});

describe("tags", () => {
  it("renders semantic, outline tags with an accessible optional icon", () => {
    const { container } = render(
      <Tag
        tone="info"
        variant="outline"
        size="small"
        icon={<span data-testid="tag-icon">#</span>}
      >
        TypeScript
      </Tag>,
    );
    const tag = container.querySelector(".ui-tag");
    expect(tag).toHaveAttribute("data-tone", "info");
    expect(tag).toHaveAttribute("data-variant", "outline");
    expect(tag).toHaveAttribute("data-size", "small");
    expect(tag).toHaveTextContent("TypeScript");
    expect(screen.getByTestId("tag-icon").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("names and invokes the remove action", async () => {
    const remove = vi.fn();
    render(
      <Tag onRemove={remove} removeLabel="移除 TypeScript">
        TypeScript
      </Tag>,
    );
    const button = screen.getByRole("button", { name: "移除 TypeScript" });
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(button);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("disables removal without hiding the tag label", () => {
    render(
      <Tag disabled onRemove={() => {}} removeLabel="移除 TypeScript">
        TypeScript
      </Tag>,
    );
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "移除 TypeScript" }),
    ).toBeDisabled();
  });
});

describe("scroll areas", () => {
  it("forwards axis and focus semantics while preserving host classes", () => {
    const { container } = render(
      <ScrollArea axis="both" className="custom-scroll" aria-label="双向内容">
        <div>可滚动内容</div>
      </ScrollArea>,
    );
    const area = container.querySelector<HTMLElement>(".ui-scroll-area");
    expect(area).not.toBeNull();
    expect(area).toHaveClass(
      "ui-scroll-area",
      "ui-scroll-area-both",
      "custom-scroll",
    );
    expect(area).toHaveAttribute("data-scroll-axis", "both");
    expect(area).toHaveAttribute("tabindex", "0");
    expect(area).toHaveAccessibleName("双向内容");
    expect(area?.querySelector(".ui-scroll-area-rail")).toBeInTheDocument();
    expect(area?.querySelectorAll(".ui-scroll-area-thumb")).toHaveLength(2);
    area?.focus();
    expect(area).toHaveFocus();
  });

  it("allows hosts with inner controls to opt out of an extra tab stop", () => {
    const { container } = render(
      <ScrollArea tabIndex={-1}>
        <button type="button">内部按钮</button>
      </ScrollArea>,
    );
    expect(container.querySelector(".ui-scroll-area")).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("gives select menus the shared custom scrollbar", async () => {
    render(
      <Select aria-label="长选项">
        <option value="one">第一项</option>
        <option value="two">第二项</option>
        <option value="three">第三项</option>
      </Select>,
    );

    await userEvent.click(screen.getByRole("combobox", { name: "长选项" }));
    const listbox = await screen.findByRole("listbox");
    const viewport = listbox.querySelector(".ui-scroll-area");

    expect(viewport).toHaveAttribute("data-scroll-axis", "vertical");
    expect(viewport?.querySelector(".ui-scroll-area-rail")).toBeInTheDocument();
    expect(
      viewport?.querySelector(".ui-scroll-area-thumb-y"),
    ).toBeInTheDocument();
  });
});

describe("concise component copy", () => {
  it("omits optional page descriptions without leaving an empty paragraph", () => {
    const { container } = render(<PageHeader title="凭据" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("凭据");
    expect(container.querySelector("p")).toBeNull();
  });
  it("allows empty states without filler descriptions", () => {
    const { container } = render(<EmptyState title="暂无凭据" />);
    expect(screen.getByRole("heading")).toHaveTextContent("暂无凭据");
    expect(container.querySelector("p")).toBeNull();
  });
  it("keeps a title-only dialog accessible without a dangling description reference", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(
        <Dialog title="详情" open onOpenChange={() => {}}>
          <span>内容</span>
        </Dialog>,
      );
      expect(screen.getByRole("dialog", { name: "详情" })).not.toHaveAttribute(
        "aria-describedby",
      );
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});

describe("error notices", () => {
  it("can render feedback without an empty action area", () => {
    render(<ErrorNotice message="身份服务暂不可用" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("身份服务暂不可用");
    expect(alert.querySelector(".ui-error-action")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("keeps readable feedback and retry in separate layout regions", async () => {
    const onRetry = vi.fn();
    render(
      <ErrorNotice
        message="单点会话服务暂不可用，请重试或使用本地密码登录"
        onRetry={onRetry}
      />,
    );
    const alert = screen.getByRole("alert");
    const content = alert.querySelector(".ui-error-content");
    const action = alert.querySelector(".ui-error-action");
    const retry = screen.getByRole("button", { name: "重试" });
    expect(content).toHaveTextContent("暂时无法加载");
    expect(content).toHaveTextContent("单点会话服务暂不可用");
    expect(content).not.toContainElement(retry);
    expect(action).toContainElement(retry);
    expect(alert.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(retry).toHaveAttribute("type", "button");
    await userEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it("locks a busy retry without losing the error message", async () => {
    const onRetry = vi.fn();
    render(<ErrorNotice message="服务暂不可用" onRetry={onRetry} busy />);
    const retry = screen.getByRole("button", { name: "重试" });
    expect(retry).toBeDisabled();
    expect(retry).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("服务暂不可用");
    await userEvent.click(retry);
    expect(onRetry).not.toHaveBeenCalled();
  });
});
describe("pagination", () => {
  it("announces the visible range and navigates by page", async () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        page={7}
        pageCount={14}
        totalItems={137}
        pageSize={10}
        onPageChange={onPageChange}
      />,
    );
    expect(
      screen.getByRole("navigation", { name: "分页" }),
    ).toBeInTheDocument();
    expect(screen.getByText("第 61–70 项，共 137 项")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "第 7 页，当前页" }),
    ).toHaveAttribute("aria-current", "page");
    await userEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(onPageChange).toHaveBeenLastCalledWith(8);
    await userEvent.click(screen.getByRole("button", { name: "第 8 页" }));
    expect(onPageChange).toHaveBeenLastCalledWith(8);
  });
  it("handles empty and single-page states without enabling out-of-range navigation", () => {
    render(
      <Pagination
        page={1}
        pageCount={1}
        totalItems={0}
        pageSize={20}
        pageSizeOptions={[20, 50]}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
      />,
    );
    expect(screen.getByText("共 0 项")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上一页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "下一页" })).toBeDisabled();
    expect(
      screen.getByRole("combobox", { name: "每页项数" }),
    ).toHaveTextContent("20 项");
  });
});
