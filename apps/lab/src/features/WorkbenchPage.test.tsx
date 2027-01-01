import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@selfui/core";
import { componentDocs } from "../docs";
import { docHref } from "../navigation";
import WorkbenchPage from "./WorkbenchPage";

function renderWorkbench() {
  return render(
    <ToastProvider>
      <WorkbenchPage />
    </ToastProvider>,
  );
}

const totalComponents = componentDocs.filter(
  (doc) => doc.kind === "component",
).length;

afterEach(() => {
  document.documentElement.removeAttribute("data-density");
  document.documentElement.removeAttribute("data-motion");
  document.documentElement.removeAttribute("style");
});

describe("WorkbenchPage", () => {
  it("renders the four pure-Chinese tabs with 组件工坊 active by default", () => {
    const { container } = renderWorkbench();

    expect(
      screen.getByRole("heading", { level: 1, name: "设计 & 交互工坊" }),
    ).toBeInTheDocument();

    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      "组件工坊",
      "页面组合",
      "表单对齐",
      "动效曲线",
    ]);
    expect(screen.getByRole("tab", { name: "组件工坊" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText(`共 ${totalComponents} 个组件`)).toBeInTheDocument();

    const stages = container.querySelectorAll<HTMLElement>("[data-preset-id]");
    expect(stages).toHaveLength(3);
    expect(Array.from(stages).map((el) => el.dataset.presetId)).toEqual([
      "default",
      "linear-compact",
      "soft-calm",
    ]);
  });

  it("dispatches inspector toggle command from the clickable 样式检查 hero button", async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    window.addEventListener("selfui:inspector-command", handler);
    try {
      renderWorkbench();
      const button = screen.getByRole("button", { name: /样式检查/ });
      await user.click(button);
      expect(handler).toHaveBeenCalledTimes(1);
      const event = handler.mock.calls[0][0] as CustomEvent<{
        action?: string;
      }>;
      expect(event.detail?.action).toBe("toggle");
    } finally {
      window.removeEventListener("selfui:inspector-command", handler);
    }
  });

  it("switches components via quick-access pills and full Select, updating docs link and snippet", async () => {
    const user = userEvent.setup();
    renderWorkbench();

    const quickGroup = screen.getByRole("group", {
      name: "高频组件快捷切换",
    });
    const searchSelectDoc = componentDocs.find(
      (doc) => doc.id === "search-select",
    )!;
    await user.click(
      within(quickGroup).getByRole("button", { name: searchSelectDoc.name }),
    );

    expect(
      screen.getByRole("heading", { level: 3, name: searchSelectDoc.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /查看完整文档/ }),
    ).toHaveAttribute("href", docHref("search-select"));

    const select = screen.getByRole("combobox", { name: "选择组件" });
    await user.click(select);
    expect(screen.getAllByRole("option")).toHaveLength(totalComponents);
    const dynamicTagsDoc = componentDocs.find(
      (doc) => doc.id === "dynamic-tags",
    )!;
    await user.click(
      screen.getByRole("option", {
        name: `${dynamicTagsDoc.name} (${dynamicTagsDoc.id})`,
      }),
    );

    expect(
      screen.getByRole("heading", { level: 3, name: dynamicTagsDoc.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /查看完整文档/ }),
    ).toHaveAttribute("href", docHref("dynamic-tags"));
    expect(screen.getByText(`${dynamicTagsDoc.name}.tsx`)).toBeInTheDocument();
  });

  it("filters components by category and search query with clean empty fallback", async () => {
    const user = userEvent.setup();
    renderWorkbench();

    const authAccountCount = componentDocs.filter(
      (doc) =>
        doc.kind === "component" &&
        (doc.category === "auth" || doc.category === "account"),
    ).length;

    await user.click(screen.getByRole("button", { name: "认证与账户" }));
    expect(
      screen.getByText(`共 ${authAccountCount} 个组件`),
    ).toBeInTheDocument();

    const search = screen.getByLabelText("搜索组件");
    await user.type(search, "___non_existent_component___");
    expect(screen.getByText("共 0 个组件")).toBeInTheDocument();
    expect(screen.getByText("未找到匹配的组件")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(screen.getByText(`共 ${totalComponents} 个组件`)).toBeInTheDocument();
  });

  it("updates live props across all three preset stages simultaneously", async () => {
    const user = userEvent.setup();
    const { container } = renderWorkbench();

    const playground = screen.getByRole("region", { name: "动态属性" });
    const labelInput = within(playground).getByLabelText("按钮文本");
    await user.clear(labelInput);
    await user.type(labelInput, "立即发布");

    const stages = container.querySelectorAll<HTMLElement>("[data-preset-id]");
    expect(stages).toHaveLength(3);
    for (const stage of stages) {
      expect(
        within(stage).getByRole("button", { name: "立即发布" }),
      ).toBeInTheDocument();
    }

    await user.click(within(playground).getByRole("button", { name: "重置" }));
    for (const stage of stages) {
      expect(
        within(stage).getByRole("button", { name: "保存更改" }),
      ).toBeInTheDocument();
    }
  });

  it("applies and restores global presets from preset cards", async () => {
    const user = userEvent.setup();
    renderWorkbench();

    const applyButtons = screen.getAllByRole("button", { name: "应用到全局" });
    await user.click(applyButtons[1]);
    expect(document.documentElement.getAttribute("data-density")).toBe(
      "compact",
    );

    await user.click(screen.getByRole("button", { name: "恢复默认" }));
    expect(document.documentElement.getAttribute("data-density")).toBeNull();
  });

  it("renders composite mini-app comparison cards in 页面组合 tab", async () => {
    const user = userEvent.setup();
    const { container } = renderWorkbench();

    await user.click(screen.getByRole("tab", { name: "页面组合" }));
    expect(
      screen.getByRole("heading", { level: 2, name: "页面组合横向对照" }),
    ).toBeInTheDocument();

    const stages = container.querySelectorAll<HTMLElement>("[data-preset-id]");
    expect(stages).toHaveLength(3);
    expect(screen.getAllByRole("switch", { name: "自动同步" })).toHaveLength(3);
  });

  it("toggles the intentional mismatch comparison block in the 表单对齐 tab", async () => {
    const user = userEvent.setup();
    renderWorkbench();

    await user.click(screen.getByRole("tab", { name: "表单对齐" }));
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Form & Field 对齐实验室",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "错配对照示例" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "开启错配对照" }));
    const mismatch = screen.getByRole("region", { name: "错配对照示例" });
    expect(
      within(mismatch).getByPlaceholderText("外层 default，内层 small"),
    ).toBeInTheDocument();
    expect(
      within(mismatch).getByPlaceholderText("同行混用 large 输入框"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: "开启错配对照" }));
    expect(
      screen.queryByRole("region", { name: "错配对照示例" }),
    ).not.toBeInTheDocument();
  });

  it("switches Presence motion mode and toggles CollapseTransition in the 动效曲线 tab", async () => {
    const user = userEvent.setup();
    renderWorkbench();

    await user.click(screen.getByRole("tab", { name: "动效曲线" }));
    const motionSection = screen.getByRole("region", {
      name: "Presence & Collapse 进出场动效实验室",
    });

    await user.click(
      within(motionSection).getByRole("button", { name: "slide-up" }),
    );
    expect(within(motionSection).getByText("当前曲线：slide-up")).toBeVisible();

    await user.click(
      within(motionSection).getByRole("button", { name: "隐藏卡片" }),
    );
    expect(
      within(motionSection).getByRole("button", { name: "显示卡片" }),
    ).toBeInTheDocument();

    const collapseBtn = within(motionSection).getByRole("button", {
      name: "收起详情",
    });
    await user.click(collapseBtn);
    expect(
      within(motionSection).getByRole("button", { name: "展开详情" }),
    ).toHaveAttribute("aria-expanded", "false");
  });
});
