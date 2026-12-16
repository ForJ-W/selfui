import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@selfui/core";
import { componentDocs } from "../../docs";
import DocsIndexPage from "../DocsIndexPage";
import { CatalogPreview } from "./CatalogPreview";

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
});

function preview(id: string) {
  return render(
    <ToastProvider>
      <CatalogPreview id={id} />
    </ToastProvider>,
  );
}

function gallery(onOpenDoc = vi.fn()) {
  return {
    ...render(
      <ToastProvider>
        <DocsIndexPage scope="all" previewPlatform="web" onOpenDoc={onOpenDoc} onOpenPage={vi.fn()} />
      </ToastProvider>,
    ),
    onOpenDoc,
  };
}

describe("interactive catalog examples", () => {
  it("covers every registered doc without hidden demos, prop editors, or duplicate IDs", () => {
    const { container } = gallery();
    const cards = container.querySelectorAll(".docs-index-card");
    expect(cards).toHaveLength(componentDocs.length);
    expect([...cards].map((card) => card.getAttribute("data-doc-id"))).toEqual(
      componentDocs.map((doc) => doc.id),
    );
    for (const card of cards) {
      const heading = card.querySelector(".docs-index-card-heading")!;
      const summary = heading.querySelector(".docs-index-card-summary")!;
      const output = card.querySelector(".docs-index-card-preview")!;
      expect(summary).toBeInTheDocument();
      expect(
        Boolean(
          summary.compareDocumentPosition(output) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ).toBe(true);
      expect(output).not.toHaveAttribute("aria-hidden");
      expect(output).toHaveAttribute("role", "group");
      expect(
        output.children.length,
        card.getAttribute("data-doc-id")!,
      ).toBeGreaterThan(0);
      expect(
        within(card as HTMLElement).getByRole("link", {
          name: "详情",
        }),
      ).toBeInTheDocument();
    }
    expect(container.querySelector(".docs-index-card-meta")).toBeNull();
    expect(container.querySelector(".docs-playground")).toBeNull();
    expect(screen.queryByText("查看文档")).toBeNull();
    const ids = [...container.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    const buttonCard = container.querySelector('[data-doc-id="button"]')!;
    const selectCard = container.querySelector('[data-doc-id="select"]')!;
    const switchCard = container.querySelector('[data-doc-id="switch"]')!;
    expect(
      within(buttonCard as HTMLElement).getAllByRole("button"),
    ).toHaveLength(2);
    expect(
      within(selectCard as HTMLElement).getAllByRole("combobox"),
    ).toHaveLength(1);
    expect(
      within(switchCard as HTMLElement).getAllByRole("switch"),
    ).toHaveLength(1);
  });

  it("lets controls change state without navigating away, and keeps details a separate action", async () => {
    const user = userEvent.setup();
    const { container, onOpenDoc } = gallery();
    const card = container.querySelector<HTMLElement>(
      '[data-doc-id="button"]',
    )!;
    await user.click(within(card).getByRole("button", { name: "点击试试" }));
    expect(
      within(card).getByRole("button", { name: "已点击 1 次" }),
    ).toBeInTheDocument();
    expect(onOpenDoc).not.toHaveBeenCalled();
    await user.click(
      within(card).getByRole("link", { name: "详情" }),
    );
    expect(onOpenDoc).toHaveBeenCalledWith("button");
  });

  it("opens the dropdown and selects an option", async () => {
    const user = userEvent.setup();
    preview("select");
    const select = screen.getByRole("combobox", { name: "运行策略" });
    await user.click(select);
    await user.click(await screen.findByRole("option", { name: "快速模式" }));
    expect(select).toHaveTextContent("快速模式");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("supports keyboard operation of the single switch", async () => {
    const user = userEvent.setup();
    preview("switch");
    const control = screen.getByRole("switch", { name: "自动保存" });
    expect(control).toBeChecked();
    await user.tab();
    expect(control).toHaveFocus();
    await user.keyboard(" ");
    expect(control).not.toBeChecked();
  });

  it("validates the field using actual input rather than a permanently broken example", async () => {
    const user = userEvent.setup();
    preview("field");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.clear(screen.getByLabelText("工作区名称"));
    expect(screen.getByRole("alert")).toHaveTextContent("名称不能为空");
    await user.type(screen.getByLabelText("工作区名称"), "my-space");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("opens and closes a dialog from its card", async () => {
    const user = userEvent.setup();
    preview("dialog");
    await user.click(screen.getByRole("button", { name: "打开对话框" }));
    const dialog = await screen.findByRole("dialog", { name: "对话框示例" });
    expect(within(dialog).getByLabelText("名称")).toHaveValue("我的项目");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps embedded application navigation inside the card without scrolling the host", async () => {
    const user = userEvent.setup();
    const scroll = vi.fn();
    Object.defineProperty(window, "scrollTo", {
      configurable: true,
      value: scroll,
    });
    preview("app-shell");
    await user.click(screen.getByRole("link", { name: "成员" }));
    expect(
      screen.getByRole("heading", { name: "工作区成员" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "成员" }),
    ).toHaveAttribute("aria-current", "page");
    expect(scroll).not.toHaveBeenCalled();
  });

  it("opens a real application form and handles local submission", async () => {
    const user = userEvent.setup();
    preview("form-dialog");
    await user.click(screen.getByRole("button", { name: "创建项目" }));
    const dialog = await screen.findByRole("dialog", { name: "创建示例项目" });
    await user.type(within(dialog).getByLabelText(/项目名称/), "我的演示");
    await user.click(
      within(dialog).getByRole("button", { name: "保存" }),
    );
    expect(await screen.findByText("已创建 我的演示")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("formats utility output from its basic input", () => {
    preview("format-bytes");
    fireEvent.change(screen.getByLabelText("字节数"), {
      target: { value: "1048576" },
    });
    expect(
      screen.getByRole("status", { name: "字节数处理结果" }),
    ).toHaveTextContent("1 MiB");
  });

  it("filters the wall from the search field at the top of the page", async () => {
    const user = userEvent.setup();
    const { container } = gallery();
    const search = screen.getByRole("textbox", { name: "搜索能力" });
    const cardIds = () =>
      [...container.querySelectorAll(".docs-index-card")].map((card) =>
        card.getAttribute("data-doc-id"),
      );

    await user.type(search, "date");
    expect(cardIds().length).toBeGreaterThan(0);
    expect(cardIds().length).toBeLessThan(componentDocs.length);
    expect(cardIds()).toContain("date-field");
    expect(container.querySelector(".docs-index-summary small")).toHaveTextContent(
      `${cardIds().length} 项`,
    );

    await user.clear(search);
    expect(cardIds()).toHaveLength(componentDocs.length);

    await user.type(search, "zzz-not-a-document");
    expect(screen.getByText("没有匹配的能力")).toBeInTheDocument();
    expect(container.querySelector(".docs-index-grid")).toBeNull();

    await user.click(screen.getByRole("button", { name: "清除搜索" }));
    expect(cardIds()).toHaveLength(componentDocs.length);
  });
});


it("copies the component name from a catalog card without following its document link", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  const { container, onOpenDoc } = gallery();
  const card = container.querySelector<HTMLElement>(
    '[data-doc-id="password-input"]',
  )!;
  await user.click(
    within(card).getByRole("button", { name: "复制 PasswordInput 组件名" }),
  );
  expect(writeText).toHaveBeenCalledWith("PasswordInput");
  expect(within(card).getByRole("status")).toHaveTextContent("已复制");
  expect(onOpenDoc).not.toHaveBeenCalled();
  expect(
    within(card).getByRole("link", { name: "PasswordInput" }),
  ).toHaveAttribute("href", "#/public/components/password-input");
  await user.click(within(card).getByRole("link", { name: "详情" }));
  expect(onOpenDoc).toHaveBeenCalledWith("password-input");
});
