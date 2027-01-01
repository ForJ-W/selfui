import { StrictMode, useRef, useState } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ActionMenu,
  Badge,
  Button,
  CapabilityStatusList,
  Card,
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  CodeBlock,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  ErrorNotice,
  Field,
  Input,
  Meter,
  PageHeader,
  PageTransition,
  Pagination,
  Progress,
  ResourceList,
  ScrollArea,
  Select,
  Statistic,
  Switch,
  Tabs,
  Tag,
  Timeline,
  ToastProvider,
  useToast,
} from "./index";
describe("shared interactive primitives", () => {
  it("renders capability results as a compact named list with semantic status tones", () => {
    render(
      <CapabilityStatusList
        label="站点能力"
        items={[
          { name: "runtime:docker", status: "OK" },
          {
            name: "network:bridge",
            status: "DEGRADED",
            detail: "桥接网络不可用，已回退到默认网络。",
          },
          {
            name: "transport:secure-tunnel",
            status: "UNAVAILABLE",
            detail: "未安装传输组件。",
          },
        ]}
      />,
    );

    const list = screen.getByRole("list", { name: "站点能力" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(within(list).getByText("runtime:docker")).toBeInTheDocument();
    expect(within(list).getByText("正常")).toHaveClass("ui-badge-success");
    expect(within(list).getByText("降级")).toHaveClass("ui-badge-warning");
    expect(within(list).getByText("不可用")).toHaveClass("ui-badge-danger");
    expect(within(list).getByText("未安装传输组件。")).toBeInTheDocument();
    expect(list.querySelector(".ui-alert")).toBeNull();
  });

  it("supports custom status labels, unknown states, and an empty message", () => {
    const { rerender } = render(
      <CapabilityStatusList
        items={[
          { name: "custom:probe", status: "PENDING" },
          { name: "runtime:docker", status: "OK" },
        ]}
        statusLabels={{ OK: "可用" }}
      />,
    );

    expect(screen.getByText("PENDING")).toHaveClass("ui-badge-neutral");
    expect(screen.getByText("可用")).toHaveClass("ui-badge-success");
    rerender(<CapabilityStatusList items={[]} empty="没有探测结果" />);
    expect(screen.getByRole("status")).toHaveTextContent("没有探测结果");
  });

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
    const dialog = screen.getByRole("dialog", { name: "详情" });
    expect(dialog).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "关闭面板" }),
    ).not.toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it("focuses an enabled initialFocus target and falls back to the dialog container when disabled", async () => {
    const user = userEvent.setup();
    function EnabledHarness() {
      const [open, setOpen] = useState(false);
      const inputRef = useRef<HTMLInputElement | null>(null);
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开输入</Button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="指定焦点"
            initialFocus={inputRef}
          >
            <Input ref={inputRef} aria-label="目标输入" />
          </Dialog>
        </>
      );
    }
    function DisabledHarness() {
      const [open, setOpen] = useState(false);
      const disabledRef = useRef<HTMLButtonElement | null>(null);
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开禁用</Button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="禁用回退"
            initialFocus={disabledRef}
          >
            <Button ref={disabledRef} disabled>
              禁用按钮
            </Button>
          </Dialog>
        </>
      );
    }
    render(
      <>
        <EnabledHarness />
        <DisabledHarness />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "打开输入" }));
    expect(screen.getByRole("textbox", { name: "目标输入" })).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "关闭面板" }),
    ).not.toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );

    await user.click(screen.getByRole("button", { name: "打开禁用" }));
    expect(screen.getByRole("dialog", { name: "禁用回退" })).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "关闭面板" }),
    ).not.toHaveFocus();
  });
  it("exposes top placement while retaining the shared scroll body", () => {
    render(
      <Dialog title="搜索" placement="top" open onOpenChange={() => {}}>
        <span>内容</span>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "搜索" });
    expect(dialog).toHaveAttribute("data-placement", "top");
    expect(dialog.querySelector(".ui-dialog-body")).toHaveClass(
      "ui-scroll-area",
    );
  });
  it("keeps long dialog content in the shared scroll viewport above the footer", () => {
    render(
      <Dialog
        title="长表单"
        open
        onOpenChange={() => {}}
        footer={<span>固定操作区</span>}
      >
        <div>
          {Array.from({ length: 40 }, (_, index) => (
            <p key={index}>第 {index + 1} 行内容</p>
          ))}
        </div>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "长表单" });
    const body = dialog.querySelector(".ui-dialog-body");
    const footer = dialog.querySelector(".ui-dialog-footer");
    const viewport = body?.querySelector("[data-ui-scroll-area-viewport]");
    expect(body).toHaveClass("ui-scroll-area", "ui-scroll-area-vertical");
    expect(viewport).toContainElement(screen.getByText("第 40 行内容"));
    expect(viewport).not.toContainElement(screen.getByText("固定操作区"));
    expect(footer).toContainElement(screen.getByText("固定操作区"));
  });
  it("keeps long confirmation content above the fixed action row", () => {
    const description =
      "这是一段需要在窄屏中完整浏览的确认说明，".repeat(20);
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="确认执行"
        description={description}
        confirmLabel="执行"
        onConfirm={async () => {}}
      />,
    );
    const dialog = screen.getByRole("alertdialog", { name: "确认执行" });
    const body = dialog.querySelector(".ui-confirm-body");
    const actions = dialog.querySelector(".ui-confirm-actions");
    expect(body).toHaveClass("ui-scroll-area", "ui-scroll-area-vertical");
    expect(body).toContainElement(screen.getByText(description));
    expect(actions).toContainElement(
      screen.getByRole("button", { name: "执行" }),
    );
    expect(actions).not.toContainElement(screen.getByText(description));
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
  it("supports closeOnEscape={false} and invokes onEscapeKeyDown while keeping the close button", async () => {
    const user = userEvent.setup();
    const onEscapeKeyDown = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="锁定弹窗"
          closeOnEscape={false}
          onEscapeKeyDown={onEscapeKeyDown}
        >
          <span>内容</span>
        </Dialog>
      );
    }
    render(<Harness />);
    await user.keyboard("{Escape}");
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", { name: "锁定弹窗" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "关闭面板" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "锁定弹窗" })).toBeNull(),
    );
  });
  it("renders optional titleExtra and headerActions inside the dialog heading", () => {
    render(
      <Dialog
        open
        onOpenChange={() => {}}
        title="随便写写吧"
        titleExtra={<span>已保存</span>}
        headerActions={<Button size="icon" aria-label="导入文件">↑</Button>}
      >
        <span>正文</span>
      </Dialog>,
    );
    const heading = document.querySelector(".ui-dialog-heading");
    expect(heading).toContainElement(screen.getByText("已保存"));
    expect(heading).toContainElement(screen.getByRole("button", { name: "导入文件" }));
    expect(heading).toContainElement(screen.getByRole("button", { name: "关闭面板" }));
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
    const viewport = area?.querySelector<HTMLElement>(
      ".ui-scroll-area-viewport",
    );
    expect(area).not.toBeNull();
    expect(area).toHaveClass(
      "ui-scroll-area",
      "ui-scroll-area-both",
      "custom-scroll",
    );
    expect(area).toHaveAttribute("data-scroll-axis", "both");
    expect(viewport).toHaveAttribute("tabindex", "0");
    expect(viewport).toHaveAccessibleName("双向内容");
    expect(area?.querySelector(".ui-scroll-area-rail")).toBeInTheDocument();
    expect(area?.querySelectorAll(".ui-scroll-area-thumb")).toHaveLength(2);
    viewport?.focus();
    expect(viewport).toHaveFocus();
  });

  it("allows hosts with inner controls to opt out of an extra tab stop", () => {
    const { container } = render(
      <ScrollArea tabIndex={-1}>
        <button type="button">内部按钮</button>
      </ScrollArea>,
    );
    expect(
      container.querySelector(".ui-scroll-area-viewport"),
    ).toHaveAttribute("tabindex", "-1");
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
    const content = listbox.closest(".ui-scroll-area");

    expect(content).toHaveAttribute("data-scroll-axis", "vertical");
    expect(content?.querySelector(".ui-scroll-area-rail")).toBeInTheDocument();
    expect(
      content?.querySelector(".ui-scroll-area-thumb-y"),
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
  it("slides one measured chip at either end and on anchor jumps, but snaps while the middle rolls", () => {
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const rects = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        if (this.matches(".ui-pagination-numbers"))
          return new DOMRect(100, 20, 300, 40);
        if (this.matches(".ui-pagination-page")) {
          const buttons = [...this.parentElement!.querySelectorAll("button")];
          const left = buttons
            .slice(0, buttons.indexOf(this as HTMLButtonElement))
            .reduce(
              (sum, button) =>
                sum +
                (button.classList.contains("ui-pagination-ellipsis")
                  ? 26
                  : 34) +
                3,
              100,
            );
          return new DOMRect(left, 20, 34, 40);
        }
        return originalRect.call(this);
      });
    try {
      function Harness() {
        const [page, setPage] = useState(2);
        return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
      }
      const view = render(
        <StrictMode>
          <Harness />
        </StrictMode>,
      );
      const strip = view.container.querySelector(".ui-pagination-numbers")!;
      const chip = strip.querySelector(".ui-pagination-highlight")!;
      expect(strip).toHaveAttribute("data-sliding");
      expect(strip).toHaveAttribute("data-highlight-motion", "snap");
      expect(chip).toHaveStyle({ transform: "translateX(37px)" });
      expect(chip).toHaveAttribute("aria-hidden", "true");
      expect(within(strip as HTMLElement).getAllByRole("button")).toHaveLength(
        6,
      );

      fireEvent.click(screen.getByRole("button", { name: "第 3 页" }));
      expect(strip).toHaveAttribute("data-highlight-motion", "slide");
      expect(chip).toHaveStyle({ transform: "translateX(74px)" });
      expect(chip.querySelector(".ui-pagination-highlight-labels")).toHaveStyle(
        { transform: "translateX(-74px)" },
      );
      expect(strip.querySelectorAll(".ui-pagination-highlight")).toHaveLength(
        1,
      );
      expect(strip.querySelectorAll('[aria-current="page"]')).toHaveLength(1);

      fireEvent.click(screen.getByRole("button", { name: "第 4 页" }));
      expect(strip).toHaveAttribute("data-highlight-motion", "snap");
      fireEvent.click(screen.getByRole("button", { name: "第 12 页" }));
      expect(strip).toHaveAttribute("data-highlight-motion", "slide");
      fireEvent.click(screen.getByRole("button", { name: "第 11 页" }));
      expect(strip).toHaveAttribute("data-highlight-motion", "slide");
      expect(chip).toHaveStyle({ transform: "translateX(140px)" });
    } finally {
      rects.mockRestore();
    }
  });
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
  it("jumps across a gap from the ellipsis", async () => {
    const user = userEvent.setup();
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

    await user.click(screen.getByRole("button", { name: "向后跳 5 页" }));
    expect(onPageChange).toHaveBeenLastCalledWith(12);
    await user.click(screen.getByRole("button", { name: "向前跳 5 页" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
  });
  it("rolls the numbers only between two gaps", async () => {
    function Harness() {
      const [page, setPage] = useState(5);
      return (
        <Pagination
          page={page}
          pageCount={12}
          totalItems={118}
          pageSize={10}
          onPageChange={setPage}
        />
      );
    }
    const view = render(<Harness />);
    const strip = () =>
      view.container.querySelector(".ui-pagination-numbers") as HTMLElement;

    fireEvent.click(screen.getByRole("button", { name: "第 6 页" }));
    await waitFor(() => expect(strip()).toHaveAttribute("data-roll", "next"));
    expect(strip()).toHaveAttribute("data-roll", "next");
    // The two anchors never change, so they stay out of the roll.
    expect(
      screen.getByRole("button", { name: "第 1 页" }),
    ).not.toHaveAttribute("data-roll-item");
    expect(
      screen.getByRole("button", { name: "第 12 页" }),
    ).not.toHaveAttribute("data-roll-item");
    expect(screen.getByRole("button", { name: "第 5 页" })).toHaveAttribute(
      "data-roll-item",
    );
    expect(screen.getByRole("button", { name: "第 7 页" })).toHaveAttribute(
      "data-roll-item",
    );

    // Page 2 sits against the left edge: no gap to roll in from, so the strip
    // never gets the roll attribute and the selection moves instead.
    function EdgeHarness() {
      const [page, setPage] = useState(2);
      return (
        <Pagination
          page={page}
          pageCount={12}
          totalItems={118}
          pageSize={10}
          onPageChange={setPage}
        />
      );
    }
    const edge = render(<EdgeHarness />);
    fireEvent.click(within(edge.container).getByRole("button", { name: "第 3 页" }));
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    expect(
      edge.container.querySelector(".ui-pagination-numbers"),
    ).not.toHaveAttribute("data-roll");
  });
});

describe("structured content components", () => {
  it("renders a card with distinct title, status, tags, actions and footer regions", () => {
    const { container } = render(
      <Card
        title="生产环境"
        description="Asia / Shanghai"
        status={<Badge tone="success">运行中</Badge>}
        tags={
          <>
            <Tag>API</Tag>
            <Tag variant="outline">v2</Tag>
          </>
        }
        actions={<Button size="small">管理</Button>}
        footer="最近更新于 2 分钟前"
      >
        <p>资源摘要</p>
      </Card>,
    );

    expect(
      screen.getByRole("heading", { name: "生产环境" }),
    ).toBeInTheDocument();
    expect(screen.getByText("运行中")).toBeInTheDocument();
    expect(screen.getByText("API")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "管理" })).toBeInTheDocument();
    expect(screen.getByText("最近更新于 2 分钟前")).toBeInTheDocument();
    expect(container.querySelector(".ui-card-footer")).not.toBeNull();
  });

  it("renders resource cards in a labelled responsive list", () => {
    const { container } = render(
      <ResourceList
        label="服务资源"
        layout="grid"
        columns={2}
        items={[
          {
            id: "api",
            title: "API 网关",
            status: <Badge tone="success">运行中</Badge>,
            actions: <Button size="small">管理</Button>,
          },
          { id: "db", title: "主数据库" },
        ]}
      />,
    );

    const list = screen.getByRole("list", { name: "服务资源" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelector(".ui-resource-list")).toHaveAttribute(
      "data-layout",
      "grid",
    );
    expect(container.querySelector(".ui-resource-list")).toHaveAttribute(
      "data-columns",
      "2",
    );
  });

  it("presents statistic values with their unit and trend", () => {
    render(
      <Statistic
        label="活跃成员"
        value="24"
        unit="人"
        trend="+3"
        trendTone="success"
        hint="较上周"
      />,
    );

    const statistic = screen.getByRole("region", { name: "活跃成员" });
    expect(statistic).toHaveTextContent("24");
    expect(statistic).toHaveTextContent("人");
    expect(statistic).toHaveTextContent("+3");
    expect(statistic).toHaveTextContent("较上周");
  });

  it("announces timeline state text instead of relying on marker colour", () => {
    render(
      <Timeline
        label="部署步骤"
        items={[
          { id: "build", title: "构建镜像", state: "complete" },
          { id: "deploy", title: "切换流量", state: "active" },
        ]}
      />,
    );

    const timeline = screen.getByRole("list", { name: "部署步骤" });
    expect(within(timeline).getByText("已完成")).toHaveClass("sr-only");
    expect(within(timeline).getByText("进行中")).toHaveClass("sr-only");
  });

  it("exposes progress and meter values through ARIA", () => {
    render(
      <>
        <Progress label="上传进度" value={2} max={5} valueText="2 / 5 项" />
        <Meter
          label="内存"
          used={6.4}
          total={16}
          unit=" GB"
          formatValue={(value) => value.toFixed(1)}
        />
      </>,
    );

    const progress = screen.getByRole("progressbar", { name: "上传进度" });
    expect(progress).toHaveAttribute("aria-valuemin", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "5");
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    expect(progress).toHaveAttribute("aria-valuetext", "2 / 5 项");

    const meter = screen.getByRole("meter", { name: "内存" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "16");
    expect(meter).toHaveAttribute("aria-valuenow", "6.4");
    expect(meter).toHaveAttribute("aria-valuetext", "6.4 GB / 16.0 GB");
  });
});

describe("checkbox fields and groups", () => {
  it("associates a visible label, description and error with one checkbox", () => {
    render(
      <CheckboxField
        label="启用通知"
        description="只在安全事件发生时发送邮件。"
        error="请确认通知地址"
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "启用通知" });
    expect(checkbox).toHaveAccessibleDescription(
      "只在安全事件发生时发送邮件。 请确认通知地址",
    );
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("请确认通知地址");
  });

  it("returns the complete selected set from an uncontrolled group", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <CheckboxGroup
        label="通知方式"
        defaultValue={["email"]}
        onChange={onChange}
        options={[
          { value: "email", label: "邮件" },
          { value: "webhook", label: "Webhook" },
        ]}
      />,
    );

    expect(screen.getByRole("group", { name: "通知方式" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "邮件" })).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: "Webhook" }));
    expect(onChange).toHaveBeenLastCalledWith(["email", "webhook"]);
    expect(screen.getByRole("checkbox", { name: "Webhook" })).toBeChecked();
  });

  it("marks a group with an error as invalid without changing its group name", () => {
    render(
      <CheckboxGroup
        label="通知方式"
        error="至少选择一种通知方式"
        options={[{ value: "email", label: "邮件" }]}
      />,
    );

    expect(screen.getByRole("group", { name: "通知方式" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});

describe("code and tabs accessibility", () => {
  it("keeps optional tab actions beside the tablist and before the panel in keyboard order", () => {
    const action = vi.fn();
    const change = vi.fn();
    render(
      <Tabs value="diff" onValueChange={change} tabs={[{ value: "diff", label: "差异" }]} actions={<button onClick={action}>复制</button>}>
        文件差异
      </Tabs>,
    );
    const tabs = screen.getByRole("tablist");
    const copy = screen.getByRole("button", { name: "复制" });
    expect(tabs.parentElement).toHaveClass("ui-tabs-bar");
    expect(tabs).not.toContainElement(copy);
    expect(tabs.nextElementSibling).toContainElement(copy);
    expect(tabs.parentElement?.nextElementSibling).toHaveAttribute("role", "tabpanel");
    fireEvent.click(copy);
    expect(action).toHaveBeenCalledOnce();
    expect(change).not.toHaveBeenCalled();
  });

  it("uses a neutral fallback tab list name when none is provided", () => {
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        if (this.matches(".ui-tabs")) return new DOMRect(0, 0, 240, 36);
        if (this.matches(".ui-tab")) return new DOMRect(0, 0, 80, 36);
        return originalRect.call(this);
      });
    try {
      render(
        <Tabs
          value="details"
          onValueChange={() => {}}
          tabs={[{ value: "details", label: "详情" }]}
        >
          详情内容
        </Tabs>,
      );

      expect(screen.getByRole("tablist", { name: "标签页" })).toBeInTheDocument();
      // The underline is one trailing element rather than a border on every tab.
      expect(
        document.querySelector(".ui-tabs .ui-tabs-indicator"),
      ).toHaveAttribute("aria-hidden", "true");
      expect(document.querySelector(".ui-tabs")).toHaveAttribute("data-sliding");
    } finally {
      rectSpy.mockRestore();
    }
  });

  it("uses the caller-provided tab list name", () => {
    render(
      <Tabs
        value="details"
        onValueChange={() => {}}
        aria-label="资源视图"
        tabs={[
          { value: "details", label: "详情" },
          { value: "access", label: "访问" },
        ]}
      >
        详情内容
      </Tabs>,
    );

    expect(
      screen.getByRole("tablist", { name: "资源视图" }),
    ).toBeInTheDocument();
  });

  it("replays panel motion without remounting content or resetting child state", async () => {
    const user = userEvent.setup();
    function Example() {
      const [value, setValue] = useState("details");
      return (
        <Tabs
          value={value}
          onValueChange={setValue}
          aria-label="内容"
          tabs={[
            { value: "details", label: "详情" },
            { value: "access", label: "访问" },
          ]}
        >
          <span>{value}</span>
          <input aria-label="草稿" defaultValue="" />
        </Tabs>
      );
    }
    const { container } = render(<Example />);
    const panel = container.querySelector(".ui-tab-content")!;
    const draft = screen.getByLabelText("草稿");
    await user.type(draft, "keep this draft");
    const motion = { animationName: "ui-tab-content-in", currentTime: 72, play: vi.fn() };
    const unrelated = { animationName: "other-effect", currentTime: 25, play: vi.fn() };
    const getAnimations = vi.fn(() => [motion, unrelated]);
    Object.defineProperty(panel, "getAnimations", { value: getAnimations });

    await user.click(screen.getByRole("tab", { name: "访问" }));
    expect(container.querySelector(".ui-tab-content")).toBe(panel);
    expect(panel).toHaveTextContent("access");
    expect(screen.getByLabelText("草稿")).toBe(draft);
    expect(draft).toHaveValue("keep this draft");
    expect(motion.currentTime).toBe(0);
    expect(motion.play).toHaveBeenCalledTimes(1);
    expect(unrelated.currentTime).toBe(25);
    expect(unrelated.play).not.toHaveBeenCalled();

    await user.click(screen.getByRole("tab", { name: "详情" }));
    expect(container.querySelector(".ui-tab-content")).toBe(panel);
    expect(draft).toHaveValue("keep this draft");
    expect(motion.play).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole("tab", { name: "详情" }));
    expect(motion.play).toHaveBeenCalledTimes(2);
  });

  it("toggles wrapping without changing copy or download source", async () => {
    const user = userEvent.setup();
    const code = 'const message = "保留完整原文";\nconsole.log(message);\n';
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
    const createObjectURL = vi.fn().mockReturnValue("blob:selfui-test");
    const revokeObjectURL = vi.fn();
    const originalCreate = Object.getOwnPropertyDescriptor(
      URL,
      "createObjectURL",
    );
    const originalRevoke = Object.getOwnPropertyDescriptor(
      URL,
      "revokeObjectURL",
    );
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    try {
      const { container } = render(
        <CodeBlock
          filename="src/example.ts"
          language="ts"
          code={code}
          downloadFilename="example.ts"
          actions={<Button size="small">自定义操作</Button>}
        />,
      );

      expect(screen.getByText("src/example.ts")).toBeInTheDocument();
      expect(screen.getByText("ts")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "自定义操作" }),
      ).toBeInTheDocument();
      expect(container.querySelector(".ui-code-block-pre")).toHaveAttribute(
        "data-wrap",
        "false",
      );

      await user.click(screen.getByRole("button", { name: "开启自动换行" }));
      expect(container.querySelector(".ui-code-block-pre")).toHaveAttribute(
        "data-wrap",
        "true",
      );

      await user.click(screen.getByRole("button", { name: "复制代码" }));
      expect(writeText).toHaveBeenCalledWith(code);

      await user.click(screen.getByRole("button", { name: "下载 example.ts" }));
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      const blob = createObjectURL.mock.calls[0][0] as Blob;
      await expect(blob.text()).resolves.toBe(code);
      expect(click).toHaveBeenCalledTimes(1);
    } finally {
      if (originalCreate) {
        Object.defineProperty(URL, "createObjectURL", originalCreate);
      } else {
        Reflect.deleteProperty(URL, "createObjectURL");
      }
      if (originalRevoke) {
        Object.defineProperty(URL, "revokeObjectURL", originalRevoke);
      } else {
        Reflect.deleteProperty(URL, "revokeObjectURL");
      }
      click.mockRestore();
    }
  });

  it("clears a previous copied state when the next copy fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText")
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("denied"));
    render(<CopyValue value="SELFUI_COPY_STATE" />);

    await user.click(screen.getByRole("button", { name: "复制" }));
    const copiedButton = await screen.findByRole("button", { name: "已复制" });
    await user.click(copiedButton);

    expect(
      await screen.findByRole("button", { name: "复制" }),
    ).toBeInTheDocument();
    expect(await screen.findByRole("alert")).toHaveTextContent("手动选中");
  });

  it("keeps checkbox menu options open and exposes section reset actions", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onRestoreDefaults = vi.fn();
    render(
      <ActionMenu
        label="视图选项"
        trigger={<span aria-hidden="true">…</span>}
        items={[
          {
            kind: "label",
            label: "显示",
            action: {
              label: "恢复默认设置",
              onSelect: onRestoreDefaults,
            },
          },
          {
            kind: "checkbox",
            label: "优先事项",
            checked: true,
            onCheckedChange,
          },
          { kind: "separator" },
          {
            label: "显示快捷键",
            description: "辅助说明",
            trailing: "⌘K",
            onSelect: vi.fn(),
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "视图选项" }));
    const priority = screen.getByRole("menuitemcheckbox", {
      name: "优先事项",
    });
    expect(priority).toHaveAttribute("aria-checked", "true");
    await user.click(priority);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("menu")).toBeVisible();
    const structured = screen.getByRole("menuitem", {
      name: /显示快捷键.*辅助说明.*⌘K/,
    });
    expect(within(structured).getByText("辅助说明")).toBeVisible();
    expect(within(structured).getByText("⌘K")).toBeVisible();

    await user.click(
      screen.getByRole("menuitem", { name: "恢复默认设置" }),
    );
    expect(onRestoreDefaults).toHaveBeenCalledOnce();
  });

  it("renders custom interactive menu content without dismissing the menu", async () => {
    const user = userEvent.setup();
    const onCustomAction = vi.fn();
    const onRangeChange = vi.fn();
    render(
      <ActionMenu
        label="自定义菜单"
        trigger={<span aria-hidden="true">…</span>}
        items={[
          {
            kind: "custom",
            className: "custom-menu-probe",
            content: (
              <div>
                <button type="button" onClick={onCustomAction}>
                  自定义动作
                </button>
                <label>
                  自定义强度
                  <input
                    type="range"
                    min={0}
                    max={2}
                    defaultValue={1}
                    onChange={onRangeChange}
                  />
                </label>
              </div>
            ),
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "自定义菜单" }));
    const menu = screen.getByRole("menu");
    expect(menu.querySelector(".ui-menu-custom.custom-menu-probe")).not.toBeNull();
    fireEvent.change(screen.getByRole("slider", { name: "自定义强度" }), {
      target: { value: "2" },
    });
    expect(onRangeChange).toHaveBeenCalledOnce();
    expect(screen.getByRole("menu")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "自定义动作" }));
    expect(onCustomAction).toHaveBeenCalledOnce();
    expect(screen.getByRole("menu")).toBeVisible();
  });
});

describe("toasts", () => {
  function Trigger() {
    const toast = useToast();
    return <Button onClick={() => toast("已保存")}>保存</Button>;
  }
  it("lands at the top of the page by default and can be moved down", async () => {
    const user = userEvent.setup();
    const view = render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    expect(view.container.querySelector(".ui-toast")).toHaveAttribute(
      "data-position",
      "top",
    );
    expect(view.container.querySelector(".ui-toast")).toHaveClass(
      "ui-toast-hidden",
    );
    await user.click(screen.getByRole("button", { name: "保存" }));
    const toast = screen.getByRole("status");
    expect(toast).toHaveTextContent("已保存");
    expect(toast).not.toHaveClass("ui-toast-hidden");
    view.unmount();
    const bottom = render(
      <ToastProvider position="bottom">
        <Trigger />
      </ToastProvider>,
    );
    expect(bottom.container.querySelector(".ui-toast")).toHaveAttribute(
      "data-position",
      "bottom",
    );
  });
  it("omits Card header when no title, description, status, or actions are provided", () => {
    const view = render(<Card>纯内容卡片</Card>);
    expect(view.container.querySelector(".ui-card-header")).toBeNull();
    expect(view.container.querySelector(".ui-card-body")).toHaveTextContent(
      "纯内容卡片",
    );
  });
});
