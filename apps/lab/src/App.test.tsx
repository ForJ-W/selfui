import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { componentDocs, docsForCollection } from "./docs";
import { applications } from "./applications/registry";
import { chatPreviewChannel } from "./applications/ai-agent/chat/chat-preview-channel";
import { applicationTemplateCatalog } from "./features/ApplicationTemplates";

// Lazy routes cold-load large documentation and preview catalogs on the P60 executor.
// Wait for the real route, without mocking imports or extending testTimeout.
const lazyRouteWait = { timeout: 5_000 };

let scrollTo = vi.fn();

beforeEach(() => {
  window.history.replaceState(null, "", "#/home");
  scrollTo = vi.fn();
  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    value: scrollTo,
  });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockReturnValue({
      matches: false,
      media: "(min-width: 900px)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
});

function openStudio() {
  window.history.replaceState(null, "", "#/studio");
}

async function findStudio() {
  await screen.findByRole("tab", { name: "组件" }, lazyRouteWait);
}

it("renders a documentation-first homepage without the canvas builder", async () => {
  const user = userEvent.setup();
  const { container } = render(<App />);

  expect(
    screen.getByRole("heading", {
      level: 1,
      name: /^SelfUI$/,
    }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "SelfUI 首页" })).toBeVisible();
  expect(screen.getByRole("link", { name: "llms.txt" })).toHaveAttribute(
    "href",
    "/llms.txt",
  );
  const carousel = screen.getByRole("region", { name: "应用效果轮播" });
  expect(within(carousel).getByRole("button", { name: "AI 对话" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(
    within(carousel).getByTitle("应用预览：AI-Agent / Chat"),
  ).toHaveAttribute("src", "?lab-preview=chat");
  expect(within(carousel).getByRole("link", { name: /查看示例/ })).toHaveAttribute(
    "href",
    "#/application/ai-agent/chat",
  );
  await user.click(within(carousel).getByRole("button", { name: "登录认证" }));
  expect(
    within(carousel).getByTitle("应用预览：Authentication / SignIn"),
  ).toHaveAttribute("src", "?lab-preview=auth");
  expect(within(carousel).getByRole("link", { name: /查看示例/ })).toHaveAttribute(
    "href",
    "#/application/authentication/sign-in",
  );
  await user.click(within(carousel).getByRole("button", { name: "OIDC 设置" }));
  expect(
    within(carousel).getByTitle("应用预览：Authentication / Settings"),
  ).toHaveAttribute("src", "?lab-preview=settings");
  expect(within(carousel).getByRole("link", { name: /查看示例/ })).toHaveAttribute(
    "href",
    "#/application/authentication/settings",
  );
  await user.click(within(carousel).getByRole("button", { name: "账户中心" }));
  expect(
    within(carousel).getByTitle("应用预览：Account / Settings"),
  ).toHaveAttribute("src", "?lab-preview=account");
  expect(within(carousel).getByRole("link", { name: /查看示例/ })).toHaveAttribute(
    "href",
    "#/application/account/settings",
  );
  expect(container.querySelector(".selfui-home")).not.toBeNull();
  expect(container.querySelector(".selfui-home-scroll")).toHaveClass(
    "ui-scroll-area-vertical",
  );
  expect(container.querySelector(".selfui-home-scroll")).not.toHaveClass(
    "ui-scroll-area-both",
  );
  expect(container.querySelector(".studio-workspace")).toBeNull();
  expect(container.querySelector("[data-canvas-block]")).toBeNull();
  expect(document.body).not.toHaveClass("studio-page-active");
});

it("builds a prototype canvas with direct drag, resize, overlap, and layers", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  expect(container.querySelector(".studio-route-view")).toHaveClass(
    "ui-page-transition",
  );
  expect(container.querySelector(".studio-route-view-scroll")).toHaveClass(
    "ui-scroll-area",
    "ui-scroll-area-both",
  );
  expect(screen.queryByText("SELFUI STUDIO")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "原型画板" }),
  ).not.toBeInTheDocument();
  expect(container.querySelectorAll("[data-canvas-block]")).toHaveLength(0);
  expect(container.querySelector("[data-page-template]")).toBeNull();
  expect(screen.getAllByRole("tab")).toHaveLength(2);
  expect(screen.getByRole("tab", { name: "组件" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByRole("tab", { name: "模板" })).toHaveAttribute(
    "aria-selected",
    "false",
  );
  expect(screen.queryByText("管理系统")).not.toBeInTheDocument();
  expect(screen.queryByText("个人信息")).not.toBeInTheDocument();
  expect(screen.queryByText("商品详情")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "添加 按钮 到画布" }));
  const buttonBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="button"]',
  )!;
  expect(buttonBlock).not.toBeNull();
  expect(container.querySelector(".studio-block-toolbar")).toBeNull();
  expect(container.querySelector(".studio-drag-handle")).toBeNull();
  expect(buttonBlock).toHaveAttribute("data-x");
  expect(buttonBlock).toHaveAttribute("data-y");
  expect(buttonBlock).toHaveAttribute("data-w");
  expect(buttonBlock).toHaveAttribute("data-h");
  expect(
    within(buttonBlock).getByRole("button", { name: "主要操作" }),
  ).toBeInTheDocument();

  const initialRect = {
    x: Number(buttonBlock.dataset.x),
    y: Number(buttonBlock.dataset.y),
    w: Number(buttonBlock.dataset.w),
    h: Number(buttonBlock.dataset.h),
  };

  fireEvent.pointerDown(buttonBlock, {
    button: 0,
    pointerId: 1,
    clientX: 120,
    clientY: 120,
  });
  fireEvent.pointerMove(window, {
    pointerId: 1,
    clientX: 200,
    clientY: 180,
  });
  fireEvent.pointerUp(window, { pointerId: 1 });

  await waitFor(() => {
    expect(Number(buttonBlock.dataset.x)).toBeGreaterThan(initialRect.x);
    expect(Number(buttonBlock.dataset.y)).toBeGreaterThan(initialRect.y);
  });

  const resizeLabels = [
    "从上方缩放",
    "从右侧缩放",
    "从下方缩放",
    "从左侧缩放",
    "从左上角缩放",
    "从右上角缩放",
    "从右下角缩放",
    "从左下角缩放",
  ];
  for (const label of resizeLabels) {
    expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
  }

  const beforeSideResize = {
    w: Number(buttonBlock.dataset.w),
    h: Number(buttonBlock.dataset.h),
  };
  fireEvent.pointerDown(screen.getByRole("button", { name: "从右侧缩放" }), {
    button: 0,
    pointerId: 2,
    clientX: 200,
    clientY: 200,
  });
  fireEvent.pointerMove(window, {
    pointerId: 2,
    clientX: 290,
    clientY: 200,
  });
  fireEvent.pointerUp(window, { pointerId: 2 });
  await waitFor(() =>
    expect(Number(buttonBlock.dataset.w)).toBeGreaterThan(beforeSideResize.w),
  );

  fireEvent.pointerDown(screen.getByRole("button", { name: "从下方缩放" }), {
    button: 0,
    pointerId: 3,
    clientX: 200,
    clientY: 200,
  });
  fireEvent.pointerMove(window, {
    pointerId: 3,
    clientX: 200,
    clientY: 270,
  });
  fireEvent.pointerUp(window, { pointerId: 3 });
  await waitFor(() =>
    expect(Number(buttonBlock.dataset.h)).toBeGreaterThan(beforeSideResize.h),
  );

  const buttonLabel = screen.getByLabelText("按钮文字");
  fireEvent.change(buttonLabel, { target: { value: "保存更改" } });
  expect(
    within(buttonBlock).getByRole("button", { name: "保存更改" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "添加 输入框 到画布" }));
  const inputBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="input"]',
  )!;
  expect(inputBlock).not.toBeNull();
  const fieldLabel = screen.getByLabelText("字段标签");
  fireEvent.change(fieldLabel, { target: { value: "电子邮箱" } });
  expect(within(inputBlock).getByLabelText("电子邮箱")).toBeInTheDocument();

  const buttonRect = {
    x: Number(buttonBlock.dataset.x),
    y: Number(buttonBlock.dataset.y),
    w: Number(buttonBlock.dataset.w),
    h: Number(buttonBlock.dataset.h),
  };
  const inputRect = {
    x: Number(inputBlock.dataset.x),
    y: Number(inputBlock.dataset.y),
    w: Number(inputBlock.dataset.w),
    h: Number(inputBlock.dataset.h),
  };
  fireEvent.pointerDown(inputBlock, {
    button: 0,
    pointerId: 4,
    clientX: 240,
    clientY: 240,
  });
  fireEvent.pointerMove(window, {
    pointerId: 4,
    clientX: 240 + ((buttonRect.x - inputRect.x) / 100) * 1120,
    clientY: 240 + buttonRect.y - inputRect.y,
  });
  fireEvent.pointerUp(window, { pointerId: 4 });

  await waitFor(() => {
    const movedButton = {
      x: Number(buttonBlock.dataset.x),
      y: Number(buttonBlock.dataset.y),
      w: Number(buttonBlock.dataset.w),
      h: Number(buttonBlock.dataset.h),
    };
    const movedInput = {
      x: Number(inputBlock.dataset.x),
      y: Number(inputBlock.dataset.y),
      w: Number(inputBlock.dataset.w),
      h: Number(inputBlock.dataset.h),
    };
    const overlaps =
      movedInput.x < movedButton.x + movedButton.w &&
      movedInput.x + movedInput.w > movedButton.x &&
      movedInput.y < movedButton.y + movedButton.h &&
      movedInput.y + movedInput.h > movedButton.y;
    expect(overlaps).toBe(true);
  });

  fireEvent.change(screen.getByLabelText("组件圆角"), {
    target: { value: "18" },
  });
  await waitFor(() =>
    expect(
      container
        .querySelector<HTMLElement>(".studio-page")!
        .style.getPropertyValue("--radius"),
    ).toBe("18px"),
  );
  fireEvent.change(screen.getByLabelText("主色"), {
    target: { value: "#2f7d68" },
  });
  await waitFor(() =>
    expect(
      container
        .querySelector<HTMLElement>(".studio-page")!
        .style.getPropertyValue("--accent"),
    ).toBe("#2f7d68"),
  );

  await user.click(buttonBlock);
  await user.click(screen.getByRole("button", { name: "上移一层" }));
  await waitFor(() =>
    expect(buttonBlock).toHaveAttribute("data-layer-index", "1"),
  );

  await user.click(screen.getByRole("button", { name: "预览页面" }));
  expect(container.querySelector(".studio-page")).toHaveClass("is-previewing");
  expect(container.querySelector(".studio-workspace")).toHaveClass(
    "is-preview",
  );
  expect(container.querySelectorAll("[data-resize-handle]")).toHaveLength(0);
  const previewToolbar = screen.getByRole("toolbar", {
    name: "页面预览工具",
  });
  const previewSizes = within(previewToolbar).getByRole("group", {
    name: "预览尺寸",
  });
  const desktopPreview = within(previewSizes).getByRole("button", {
    name: "切换到桌面尺寸",
  });
  const tabletPreview = within(previewSizes).getByRole("button", {
    name: "切换到平板尺寸",
  });
  const mobilePreview = within(previewSizes).getByRole("button", {
    name: "切换到手机尺寸",
  });
  const previewViewport = container.querySelector(".studio-canvas-viewport")!;

  expect(desktopPreview).toHaveAttribute("aria-pressed", "true");
  expect(previewViewport).toHaveClass("studio-canvas-device-desktop");
  await user.click(tabletPreview);
  expect(previewViewport).toHaveClass("studio-canvas-device-tablet");
  expect(tabletPreview).toHaveAttribute("aria-pressed", "true");
  await user.click(mobilePreview);
  expect(previewViewport).toHaveClass("studio-canvas-device-mobile");
  expect(mobilePreview).toHaveAttribute("aria-pressed", "true");
  expect(within(previewToolbar).getAllByRole("button")).toHaveLength(4);
  expect(previewToolbar).not.toHaveTextContent("页面预览 ·");
  expect(container.querySelector(".studio-browser-chrome")).toBeNull();
  await user.click(
    within(previewToolbar).getByRole("button", { name: "退出预览" }),
  );

  await user.click(screen.getByRole("button", { name: "清空" }));
  expect(container.querySelectorAll("[data-canvas-block]")).toHaveLength(0);
});
it("locks page-level scrolling only while the studio is mounted", async () => {
  openStudio();
  const { unmount } = render(<App />);
  await findStudio();

  expect(document.body).toHaveClass("studio-page-active");

  unmount();

  expect(document.body).not.toHaveClass("studio-page-active");
});

it("edits real prototype content and selects covered layers", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  await user.click(
    screen.getByRole("button", { name: "添加 图片占位 到画布" }),
  );
  const imageBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="image"]',
  )!;
  fireEvent.change(screen.getByLabelText("图片说明"), {
    target: { value: "Aster 客厅主视觉" },
  });
  fireEvent.change(screen.getByLabelText("图片地址"), {
    target: { value: "https://example.com/aster-chair.jpg" },
  });
  expect(
    within(imageBlock).getByRole("img", { name: "Aster 客厅主视觉" }),
  ).toHaveAttribute("src", "https://example.com/aster-chair.jpg");

  await user.click(
    screen.getByRole("button", { name: "添加 数据表格 到画布" }),
  );
  const tableBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="table"]',
  )!;
  fireEvent.change(screen.getByLabelText("行名称（用 · 分隔）"), {
    target: { value: "Aurora 官网改版·移动端重构" },
  });
  expect(within(tableBlock).getByText("Aurora 官网改版")).toBeInTheDocument();
  expect(within(tableBlock).getByText("移动端重构")).toBeInTheDocument();

  const layerPanel = screen.getByRole("region", { name: "图层" });
  await user.click(
    within(layerPanel).getByRole("button", { name: /Aster 客厅主视觉/ }),
  );
  expect(screen.getByLabelText("图片地址")).toBeInTheDocument();
  expect(screen.getByLabelText("水平居中")).toBeInTheDocument();
});
it("searches, configures, and changes canvas size without preset pages", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  const search = screen.getByLabelText("搜索组件");
  fireEvent.change(search, { target: { value: "分页" } });
  expect(
    screen.getByRole("button", { name: "添加 分页 到画布" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "添加 按钮 到画布" }),
  ).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: "" } });

  await user.click(
    screen.getByRole("button", { name: "添加 顶部导航 到画布" }),
  );
  const topNavBlock = container.querySelector<HTMLElement>(
    '[data-block-kind="top-nav"]',
  )!;
  expect(
    within(topNavBlock).getByRole("navigation", { name: "品牌名称导航" }),
  ).toBeInTheDocument();

  const brandInput = screen.getByLabelText("品牌名称");
  fireEvent.change(brandInput, { target: { value: "项目空间" } });
  expect(
    within(topNavBlock).getByRole("navigation", { name: "项目空间导航" }),
  ).toBeInTheDocument();
  const navDescription = screen.getByLabelText("导航项目（用 · 分隔）");
  fireEvent.change(navDescription, {
    target: { value: "首页 · 产品 · 文档" },
  });
  expect(
    within(topNavBlock).getByRole("button", { name: "产品" }),
  ).toBeInTheDocument();

  await user.click(
    screen.getByRole("button", { name: "添加 状态标签 到画布" }),
  );
  const badgeBlock = container.querySelector<HTMLElement>(
    '[data-block-kind="badge"]',
  )!;
  const badgeLabel = screen.getByLabelText("标签文字");
  fireEvent.change(badgeLabel, { target: { value: "等待处理" } });
  await user.click(screen.getByRole("combobox", { name: "语义色" }));
  await user.click(screen.getByRole("option", { name: "危险" }));
  expect(within(badgeBlock).getByText("等待处理")).toHaveClass(
    "ui-badge-danger",
  );

  await user.click(
    screen.getByRole("button", { name: "添加 分类标签 到画布" }),
  );
  const tagBlock = container.querySelector<HTMLElement>(
    '[data-block-kind="tag"]',
  )!;
  const tagLabel = screen.getByLabelText("标签文字");
  fireEvent.change(tagLabel, { target: { value: "设计系统" } });
  await user.click(screen.getByRole("combobox", { name: "语义色" }));
  await user.click(screen.getByRole("option", { name: "信息" }));
  const renderedTag = tagBlock.querySelector(".ui-tag");
  expect(renderedTag).toHaveTextContent("设计系统");
  expect(renderedTag).toHaveAttribute("data-tone", "info");

  await user.click(
    screen.getByRole("button", { name: "添加 信息卡片 到画布" }),
  );
  const cardBlock = container.querySelector<HTMLElement>(
    '[data-block-kind="card"]',
  )!;
  await user.click(screen.getByLabelText("显示主操作"));
  expect(
    within(cardBlock).getByRole("button", { name: "查看详情" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "手机画布" }));
  expect(screen.getByRole("button", { name: "手机画布" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(container.querySelector(".studio-canvas-viewport")).toHaveClass(
    "studio-canvas-device-mobile",
  );

  await user.click(screen.getByRole("button", { name: "平板画布" }));
  expect(container.querySelector(".studio-canvas-viewport")).toHaveClass(
    "studio-canvas-device-tablet",
  );

  expect(container.querySelector("[data-page-template]")).toBeNull();
  expect(screen.getAllByRole("tab")).toHaveLength(2);
});
it("expands every application template into independently editable canvas blocks", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  expect(
    screen.queryByRole("button", { name: "使用 账户中心 模板" }),
  ).not.toBeInTheDocument();
  await user.click(screen.getByRole("tab", { name: "模板" }));

  for (const template of applicationTemplateCatalog) {
    expect(
      screen.getByRole("button", {
        name: `使用 ${template.label} 模板`,
      }),
      template.id,
    ).toBeInTheDocument();
  }

  const templateSearch = screen.getByLabelText("搜索模板");
  fireEvent.change(templateSearch, { target: { value: "OAuth" } });
  expect(
    screen.getByRole("button", { name: "使用 账户中心 模板" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "使用 OAuth 账户绑定 模板" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "使用 应用外壳 模板" }),
  ).not.toBeInTheDocument();
  fireEvent.change(templateSearch, { target: { value: "" } });

  await user.click(screen.getByRole("button", { name: "使用 账户中心 模板" }));
  const expandedBlocks = container.querySelectorAll<HTMLElement>(
    "[data-canvas-block]",
  );
  expect(expandedBlocks).toHaveLength(5);
  expect(
    container.querySelector('[data-block-kind^="selfui-application:"]'),
  ).toBeNull();
  const accountSurface = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-template-part="account-surface"]',
  )!;
  const accountSections = container.querySelectorAll<HTMLElement>(
    '[data-canvas-block][data-template-part="account-section"]',
  );
  expect(accountSurface).not.toBeNull();
  expect(
    accountSurface.querySelector(".builder-template-account-settings"),
  ).not.toBeNull();
  expect(accountSections).toHaveLength(4);
  expect(
    within(accountSurface).getByRole("heading", { name: "账户设置" }),
  ).toBeInTheDocument();
  expect(
    within(accountSurface).getByRole("img", { name: "Example User的头像" }),
  ).toBeInTheDocument();
  expect(within(accountSections[0]).getByText("个人资料")).toBeInTheDocument();
  expect(within(accountSections[1]).getByText("密码安全")).toBeInTheDocument();

  const title = screen.getByLabelText("页面标题");
  fireEvent.change(title, { target: { value: "我的账户" } });
  expect(
    within(accountSurface).getByRole("heading", { name: "我的账户" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "查看对应文档" }),
  ).toBeInTheDocument();

  const layerPanel = screen.getByRole("region", { name: "图层" });
  await user.click(
    within(layerPanel).getByRole("button", { name: /个人资料/ }),
  );
  expect(screen.getByLabelText("功能名称")).toHaveValue("个人资料");
  fireEvent.change(screen.getByLabelText("功能名称"), {
    target: { value: "我的资料" },
  });
  expect(within(accountSections[0]).getByText("我的资料")).toBeInTheDocument();
  expect(
    within(accountSurface).getByRole("heading", { name: "我的账户" }),
  ).toBeInTheDocument();
});

it("preserves a template composition while keeping its regions independent", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  await user.click(screen.getByRole("tab", { name: "模板" }));
  await user.click(screen.getByRole("button", { name: "使用 应用外壳 模板" }));

  const sidebar = container.querySelector<HTMLElement>(
    '[data-template-part="app-shell-sidebar"]',
  )!;
  const header = container.querySelector<HTMLElement>(
    '[data-template-part="app-shell-header"]',
  )!;
  const metrics = container.querySelectorAll<HTMLElement>(
    '[data-template-part="app-shell-metric"]',
  );

  expect(
    sidebar.querySelector(".builder-template-part-sidebar"),
  ).not.toBeNull();
  expect(header.querySelector(".builder-template-part-header")).not.toBeNull();
  expect(metrics).toHaveLength(3);
  expect(
    within(header).getByRole("heading", { name: "工作区概览" }),
  ).toBeInTheDocument();
  expect(within(metrics[0]).getByText("活跃成员")).toBeInTheDocument();
  expect(within(metrics[1]).getByText("待处理")).toBeInTheDocument();
  expect(within(metrics[2]).getByText("服务状态")).toBeInTheDocument();

  const layerPanel = screen.getByRole("region", { name: "图层" });
  await user.click(
    within(layerPanel).getByRole("button", { name: /活跃成员/ }),
  );
  fireEvent.change(screen.getByLabelText("指标名称"), {
    target: { value: "在线成员" },
  });
  expect(within(metrics[0]).getByText("在线成员")).toBeInTheDocument();
  expect(within(metrics[1]).getByText("待处理")).toBeInTheDocument();
});

it("renders every application template with its dedicated visual composition", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  await user.click(screen.getByRole("tab", { name: "模板" }));

  for (const template of applicationTemplateCatalog) {
    await user.click(
      screen.getByRole("button", { name: `使用 ${template.label} 模板` }),
    );
    expect(
      container.querySelectorAll("[data-canvas-block]").length,
      template.id,
    ).toBeGreaterThan(0);
    expect(
      container.querySelector(
        '.studio-canvas [class*="builder-template-part-"], .studio-canvas [data-template-part="whole"] .builder-app-template',
      ),
      template.id,
    ).not.toBeNull();
    await user.click(screen.getByRole("button", { name: "清空" }));
  }
});

it("separates the all-directory overview into public capabilities and application features", async () => {
  window.history.replaceState(null, "", "#/docs");
  const { container } = render(<App />);
  await screen.findByRole("heading", { level: 1, name: "全部" }, lazyRouteWait);
  expect(container.querySelector('.lab-directory-card[href="#/public/components"]')).not.toBeNull();
  expect(container.querySelector('.lab-directory-card[href="#/public/tools"]')).not.toBeNull();
  expect(container.querySelectorAll("[data-application-id]")).toHaveLength(applications.length);
  expect(screen.getByRole("link", { name: "打开 AI-Agent / Chat" })).toHaveAttribute("href", "#/application/ai-agent/chat");
  expect(container.querySelector(".docs-index-card")).toBeNull();
});

it("shows every capability independently in the public index", async () => {
  window.history.replaceState(null, "", "#/public");
  const { container } = render(<App />);
  // render starts the real cold import. Settle that work and React's retry
  // before spending the bounded DOM-query budget on the rendered route.
  await act(() => vi.dynamicImportSettled());
  await screen.findByText("独立定义的公共组件、hooks 与工具；应用只引用这些能力", {}, lazyRouteWait);
  expect(container.querySelectorAll(".docs-index-card")).toHaveLength(componentDocs.length);
  expect(container.querySelector('[data-doc-id="chat-composer"] [role="region"][aria-label="SelfUI Chat"]')).toBeNull();
  expect(container.querySelector('[data-doc-id="chat-composer"] [data-public-capability="chat-composer"]')).not.toBeNull();
  expect(screen.getByRole("link", { name: "ChatComposer" })).toHaveAttribute("href", "#/public/components/chat-composer");
});

it("switches public and application indexes without treating UI packages as apps", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/components");
  const { container } = render(<App />);
  await screen.findByRole("region", { name: "组件" }, lazyRouteWait);
  expect(container.querySelectorAll(".docs-index-card")).toHaveLength(docsForCollection("components").length);
  const primary = screen.getByRole("navigation", { name: "主要导航" });
  expect(within(primary).getByRole("link", { name: /^公共/ })).toHaveAttribute("aria-current", "page");
  await user.click(within(primary).getByRole("link", { name: /^应用/ }));
  await screen.findByRole("heading", { level: 1, name: "应用" }, lazyRouteWait);
  expect(container.querySelectorAll("[data-application-id]")).toHaveLength(3);
  expect(container.querySelector(".docs-index-card")).toBeNull();
  expect(screen.queryByRole("heading", { name: "AppShell" })).toBeNull();
});

it.each([
  ["#/auth", "Authentication / SignIn", "auth"],
  ["#/settings", "Authentication / Settings", "settings"],
  ["#/account", "Account / Settings", "account"],
])("uses the shared inline device viewport for %s", async (hash, name, kind) => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", hash);
  render(<App />);
  const frame = await screen.findByTitle(`应用预览：${name}`, {}, lazyRouteWait);
  expect(frame).toHaveAttribute("src", `?lab-preview=${kind}`);
  const devices = screen.getByRole("group", { name: "预览设备" });
  expect(within(devices).getByRole("button", { name: "自适应" })).toHaveAttribute("aria-pressed", "true");
  await user.click(within(devices).getByRole("button", { name: "平板" }));
  expect(frame).toHaveStyle({ width: "768px", height: "1024px" });
  expect(screen.getByTitle(`应用预览：${name}`)).toBe(frame);
});

it("derives public and application totals from their separate canonical registries", async () => {
  window.history.replaceState(null, "", "#/docs");
  render(<App />);
  await screen.findByRole("heading", { level: 1, name: "全部" }, lazyRouteWait);
  const primary = screen.getByRole("navigation", { name: "主要导航" });
  expect(within(primary).getByRole("link", { name: /^公共/ })).toHaveTextContent(String(componentDocs.length));
  expect(within(primary).getByRole("link", { name: /^应用/ })).toHaveTextContent(String(applications.length));
  expect(document.querySelector(".lab-brand-version")?.parentElement).toContainElement(document.querySelector(".lab-brand .selfui-wordmark"));
});

it("switches public documents directly from the sidebar", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/button");
  render(<App />);
  await screen.findByRole(
    "heading",
    { level: 1, name: "Button" },
    lazyRouteWait,
  );
  const nav = screen.getByRole("navigation", { name: "文档导航" });
  expect(within(nav).getByRole("button", { name: /Authentication/ })).toBeInTheDocument();
  await user.click(within(nav).getByRole("link", { name: /^Input/ }));
  await screen.findByRole(
    "heading",
    { level: 1, name: "Input" },
    lazyRouteWait,
  );
  expect(window.location.hash).toBe("#/public/components/input");
});

it("keeps category breadcrumbs inside the public hierarchy", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/button");
  const { container } = render(<App />);
  await screen.findByRole(
    "heading",
    { level: 1, name: "Button" },
    lazyRouteWait,
  );
  const breadcrumb = container.querySelector(".docs-breadcrumb") as HTMLElement;
  const back = within(breadcrumb).getByRole("link", {
    name: "返回基础组件",
  });
  expect(back).toBe(breadcrumb.firstElementChild);
  expect(back).toHaveAttribute(
    "href",
    "#/public/components/category/core",
  );
  expect(back.querySelector("svg")).not.toBeNull();
  expect(
    within(breadcrumb).getByRole("link", { name: "公共" }).querySelector("svg"),
  ).toBeNull();
  expect(
    within(breadcrumb).getByRole("link", { name: "组件" }).querySelector("svg"),
  ).toBeNull();
  expect(
    within(breadcrumb)
      .getByRole("link", { name: "基础组件" })
      .querySelector("svg"),
  ).toBeNull();
  expect(within(breadcrumb).getByText("Button")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await user.click(within(breadcrumb).getByRole("link", { name: "基础组件" }));
  await screen.findByText("交互原语、表单、反馈与弹层。", {}, lazyRouteWait);
  expect(window.location.hash).toBe("#/public/components/category/core");
  expect(container.querySelectorAll(".docs-index-card")).toHaveLength(componentDocs.filter((doc) => doc.category === "core" && doc.kind === "component").length);
  expect(container.querySelector(".docs-breadcrumb")).toHaveTextContent(/组件\s*\/\s*基础组件/);
  const categoryBreadcrumb = container.querySelector(
    ".docs-breadcrumb",
  ) as HTMLElement;
  const categoryBack = within(categoryBreadcrumb).getByRole("link", {
    name: "返回组件",
  });
  expect(categoryBack).toBe(categoryBreadcrumb.firstElementChild);
  expect(categoryBack).toHaveAttribute("href", "#/public/components");
  expect(categoryBack.querySelector("svg")).not.toBeNull();
  expect(within(categoryBreadcrumb).getByText("基础组件")).toHaveAttribute(
    "aria-current",
    "page",
  );
  await user.click(categoryBack);
  await waitFor(() => {
    expect(window.location.hash).toBe("#/public/components");
  });
  expect(container.querySelector('.docs-index-card[data-doc-kind="hook"]')).toBeNull();
});

it("keeps a tool category separate from components owned by the same package", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/use-field-id");
  const { container } = render(<App />);
  await screen.findByRole("heading", { level: 1, name: "useFieldId" }, lazyRouteWait);
  await user.click(within(container.querySelector(".docs-breadcrumb") as HTMLElement).getByRole("link", { name: "基础工具" }));
  await screen.findByRole("textbox", { name: "搜索工具" }, lazyRouteWait);
  expect(window.location.hash).toBe("#/public/tools/category/core");
  expect(container.querySelectorAll(".docs-index-card")).toHaveLength(componentDocs.filter((doc) => doc.category === "core" && doc.kind !== "component").length);
  expect(container.querySelector('.docs-index-card[data-doc-kind="component"]')).toBeNull();
});

it("collapses a public category without leaving the document", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/button");
  render(<App />);
  await screen.findByRole(
    "heading",
    { level: 1, name: "Button" },
    lazyRouteWait,
  );
  const nav = screen.getByRole("navigation", { name: "文档导航" });
  expect(within(nav).getByRole("link", { name: /^Input/ })).toBeInTheDocument();
  await user.click(within(nav).getByRole("button", { name: /^基础组件/ }));
  expect(within(nav).queryByRole("link", { name: /^Input/ })).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "Button" })).toBeInTheDocument();
});

it("keeps the Chat browsing context when switching tabs and devices, including on the old preview link", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/application/ai-agent/chat/preview");
  render(<App />);
  const title = "应用预览：AI-Agent / Chat";
  const frame = await screen.findByTitle(title, {}, lazyRouteWait);
  const src = frame.getAttribute("src");
  const view = frame.closest("[data-feature-preview]");
  expect(screen.getByRole("navigation", { name: "功能路径" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /独立预览/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: "手机" }));
  expect(frame).toHaveStyle({ width: "390px", height: "844px" });
  await user.click(screen.getByRole("tab", { name: "组成组件 / 工具" }));
  expect(view).toHaveAttribute("hidden");
  await user.click(screen.getByRole("tab", { name: "完整预览" }));
  expect(view).not.toHaveAttribute("hidden");
  expect(screen.getByTitle(title)).toBe(frame);
  expect(frame).toHaveAttribute("src", src);
  expect(screen.getByRole("button", { name: "手机" })).toHaveAttribute("aria-pressed", "true");

  const child = (frame as HTMLIFrameElement).contentWindow!;
  const post = vi.spyOn(child, "postMessage").mockImplementation(() => {});
  const origin = window.location.origin;
  const sendState = (source: Window, eventOrigin: string) => act(() => {
    window.dispatchEvent(new MessageEvent("message", {
      source, origin: eventOrigin,
      data: { channel: chatPreviewChannel, type: "state", scenario: "complete", canPause: false, paused: false, speed: 1, dark: false },
    }));
  });
  const controls = screen.getByRole("group", { name: "预览控制" });
  expect(controls).toBeInTheDocument();
  const replay = within(controls).getByRole("button", { name: "完整回放" });
  expect(replay).toBeDisabled();
  sendState(window, origin);
  sendState(child, "https://example.test");
  expect(replay).toBeDisabled();

  await user.click(screen.getByRole("tab", { name: "状态与交互" }));
  await user.click(screen.getByRole("button", { name: "等待批准" }));
  expect(post).not.toHaveBeenCalled();
  sendState(child, origin);
  expect(post).toHaveBeenCalledExactlyOnceWith({
    channel: chatPreviewChannel, type: "command", action: "select", scenario: "approval",
  }, origin);
  expect(screen.getByTitle(title)).toBe(frame);
  expect(frame).toHaveAttribute("src", "?lab-preview=chat");
  expect(frame).toHaveStyle({ width: "390px", height: "844px" });
  expect(replay).toBeEnabled();
  post.mockRestore();
});

it("links a feature to canonical public components without duplicating their docs", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/application/ai-agent/chat");
  const { container } = render(<App />);
  await screen.findByRole("heading", { level: 1, name: "Chat" }, lazyRouteWait);
  await user.click(screen.getByRole("tab", { name: "组成组件 / 工具" }));
  const reference = container.querySelector('[data-capability-ref="chat-composer"]') as HTMLElement;
  expect(reference).toHaveAttribute("href", "#/public/components/chat-composer");
  await user.click(reference);
  await screen.findByRole(
    "heading",
    { level: 1, name: "ChatComposer" },
    lazyRouteWait,
  );
  expect(container.querySelector('[role="region"][aria-label="SelfUI Chat"]')).toBeNull();
  expect(container.querySelector('[data-public-capability="chat-composer"]')).not.toBeNull();
  expect(screen.queryByRole("region", { name: "使用此公共能力的应用功能" })).toBeNull();
});

it("opens a public component document from a hash deep link", async () => {
  window.history.replaceState(null, "", "#/docs/button");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Button" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  expect(screen.getByText("主操作")).toBeInTheDocument();
  expect(screen.getByText("variant")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "预览" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByRole("tab", { name: "代码" })).toBeInTheDocument();
  expect(document.querySelector(".docs-preview-label")).toBeNull();
});
it("keeps Input documentation focused and property fields consistent", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/input");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Input" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  expect(screen.queryByText("稳定组件")).not.toBeInTheDocument();
  expect(screen.queryByText("实时预览与使用方式")).not.toBeInTheDocument();
  expect(screen.queryByText("LIVE + USAGE")).not.toBeInTheDocument();
  expect(screen.queryByText("能力边界与可访问性")).not.toBeInTheDocument();
  expect(document.querySelector(".docs-detail-intro")).toBeNull();
  expect(
    screen.getByRole("heading", { level: 2, name: "使用注意" }),
  ).toBeInTheDocument();

  expect(document.querySelector(".docs-preview-label")).toBeNull();
  expect(
    screen.queryByText("示例数据，不连接业务 API"),
  ).not.toBeInTheDocument();

  const playground = screen.getByRole("region", { name: "动态属性" });
  expect(within(playground).queryByText("PROPS PLAYGROUND")).toBeNull();
  const fields = playground.querySelectorAll(
    ".docs-playground-grid > .ui-field",
  );
  expect(fields).toHaveLength(5);
  expect(
    Array.from(fields, (field) => field.querySelector("label")?.textContent),
  ).toEqual(["输入类型", "占位符", "尺寸", "禁用状态", "只读状态"]);
  expect(within(playground).getAllByRole("switch")).toHaveLength(2);
  expect(within(playground).queryByRole("checkbox")).not.toBeInTheDocument();

  await user.click(screen.getByRole("tab", { name: "代码" }));
  expect(screen.getByRole("button", { name: "复制代码" })).toBeInTheDocument();
});

it("keeps Select property controls in consistently labeled fields", async () => {
  window.history.replaceState(null, "", "#/docs/select");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Select" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  const preview = document.querySelector<HTMLElement>(
    '[data-doc-preview="select"]',
  );
  const playground = screen.getByRole("region", { name: "动态属性" });
  const fields = playground.querySelectorAll(
    ".docs-playground-grid > .ui-field",
  );

  expect(preview).not.toBeNull();
  expect(fields).toHaveLength(3);
  expect(
    Array.from(fields, (field) => field.querySelector("label")?.textContent),
  ).toEqual(["尺寸", "分组选项", "禁用状态"]);
  expect(
    playground.querySelector(".docs-playground-grid > .ui-switch"),
  ).toBeNull();
  expect(within(playground).getAllByRole("switch")).toHaveLength(2);
});

it("documents Switch with a usable live preview", async () => {
  window.history.replaceState(null, "", "#/docs/switch");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Switch" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  const preview = document.querySelector<HTMLElement>(
    '[data-doc-preview="switch"]',
  );
  expect(preview).not.toBeNull();
  expect(
    within(preview!).getByRole("switch", { name: "自动保存" }),
  ).toBeChecked();
  expect(screen.getByRole("region", { name: "动态属性" })).toBeInTheDocument();
});

it("keeps code copy in the heading without repeating the snippet", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/button");
  render(<App />);

  await user.click(
    await screen.findByRole("tab", { name: "代码" }, lazyRouteWait),
  );
  const codeHeading = document.querySelector(".docs-code-heading");
  expect(codeHeading).not.toBeNull();
  expect(
    within(codeHeading as HTMLElement).getByRole("button", {
      name: "复制代码",
    }),
  ).toBeInTheDocument();
  expect(document.querySelectorAll(".docs-code-surface pre")).toHaveLength(1);
  expect(screen.queryByRole("combobox", { name: "快速切换文档" })).toBeNull();
});

it("updates a live preview from its property controls", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/docs/badge");
  render(<App />);

  const playground = await screen.findByRole(
    "region",
    { name: "动态属性" },
    lazyRouteWait,
  );
  const preview = document.querySelector<HTMLElement>(
    '[data-doc-preview="badge"]',
  );
  expect(preview).not.toBeNull();

  const label = within(playground).getByLabelText("状态文本");
  fireEvent.change(label, { target: { value: "维护中" } });
  expect(within(preview!).getByText("维护中")).toBeInTheDocument();

  await user.click(
    within(playground).getByRole("combobox", { name: "语义色" }),
  );
  await user.click(screen.getByRole("option", { name: "危险" }));
  expect(within(preview!).getByText("维护中").closest(".ui-badge")).toHaveClass(
    "ui-badge-danger",
  );

  await user.click(within(playground).getByRole("combobox", { name: "尺寸" }));
  await user.click(screen.getByRole("option", { name: "大" }));
  expect(
    within(preview!).getByText("维护中").closest(".ui-badge"),
  ).toHaveAttribute("data-size", "large");

  await user.click(within(playground).getByRole("button", { name: "重置" }));
  expect(within(playground).getByLabelText("状态文本")).toHaveValue("在线");
});

it("resets the page scroll position when a hash route changes", async () => {
  window.history.replaceState(null, "", "#/docs/button");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Button" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  scrollTo.mockClear();

  act(() => {
    window.history.replaceState(null, "", "#/docs/pagination");
    window.dispatchEvent(new Event("hashchange"));
  });

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Pagination" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  expect(scrollTo).toHaveBeenCalledWith({
    top: 0,
    left: 0,
    behavior: "auto",
  });
});

it("renders the AppShell preview without duplicate-key warnings", async () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  window.history.replaceState(null, "", "#/docs/app-shell");

  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "AppShell" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("navigation", { name: "主导航" }),
  ).toBeInTheDocument();
  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
});

it("adds the new structural components as independently editable canvas blocks", async () => {
  const user = userEvent.setup();
  openStudio();
  const { container } = render(<App />);
  await findStudio();

  await user.click(
    screen.getByRole("button", { name: "添加 资源列表 到画布" }),
  );
  const resourceBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="resource-list"]',
  )!;
  expect(resourceBlock).not.toBeNull();
  expect(
    within(resourceBlock).getByRole("list", { name: "服务资源" }),
  ).toBeInTheDocument();
  expect(within(resourceBlock).getAllByRole("listitem")).toHaveLength(3);

  await user.click(
    screen.getByRole("button", { name: "添加 概览统计 到画布" }),
  );
  const statisticBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="statistic"]',
  )!;
  expect(
    within(statisticBlock).getByRole("region", { name: "活跃成员" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "添加 代码块 到画布" }));
  const codeBlock = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="code-block"]',
  )!;
  expect(codeBlock.querySelector(".ui-code-block")).not.toBeNull();
  expect(
    within(codeBlock).getByRole("button", { name: "复制代码" }),
  ).toBeInTheDocument();

  await user.click(
    screen.getByRole("button", { name: "添加 复选框组 到画布" }),
  );
  const checkboxGroup = container.querySelector<HTMLElement>(
    '[data-canvas-block][data-block-kind="checkbox-group"]',
  )!;
  expect(
    within(checkboxGroup).getByRole("group", { name: "通知方式" }),
  ).toBeInTheDocument();
  expect(
    within(checkboxGroup).getByRole("checkbox", { name: "邮件" }),
  ).toBeChecked();
});


it("copies the detail-page component name separately from its import statement and code", async () => {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  window.history.replaceState(null, "", "#/docs/button");
  const { container } = render(<App />);
  const copy = await screen.findByRole(
    "button",
    { name: "复制 Button 组件名" },
    lazyRouteWait,
  );
  await user.click(copy);
  expect(writeText).toHaveBeenCalledWith("Button");
  expect(
    container.querySelector(".docs-component-header [role=status]"),
  ).toHaveTextContent("已复制");
  expect(
    screen.getByRole("heading", { level: 1, name: "Button" }),
  ).toBeInTheDocument();
  expect(window.location.hash).toBe("#/docs/button");
  expect(
    screen.getByRole("button", { name: "复制 Button 导入语句" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /下一篇\s*Input/ }));
  expect(
    await screen.findByRole(
      "button",
      { name: "复制 Input 组件名" },
      lazyRouteWait,
    ),
  ).toBeInTheDocument();
});

it("offers manual-selection guidance instead of reporting success when name copying is denied", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
    new Error("not allowed"),
  );
  window.history.replaceState(null, "", "#/docs/button");
  const { container } = render(<App />);
  await user.click(
    await screen.findByRole(
      "button",
      { name: "复制 Button 组件名" },
      lazyRouteWait,
    ),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "浏览器未允许复制",
  );
  expect(
    container.querySelector(".docs-component-header [role=status]"),
  ).toHaveTextContent("");
  expect(
    screen.getByRole("heading", { name: "Button", level: 1 }),
  ).toBeInTheDocument();
});

it("offers the same reference tree in the mobile directory and closes it after following a public link", async () => {
 const user = userEvent.setup();
 window.history.replaceState(null, "", "#/application/ai-agent/chat");
 const { container } = render(<App />);
 await screen.findByRole("heading", { level: 1, name: "Chat" }, lazyRouteWait);
 await user.click(screen.getByRole("button", { name: "目录" }));
 const dialog = screen.getByRole("dialog", { name: "全部目录" });
 await user.click(within(dialog).getByRole("button", { name: /^基础组件/ }));
 await user.click(within(dialog).getByRole("link", { name: "Button" }));
 await screen.findByRole("heading", { level: 1, name: "Button" }, lazyRouteWait);
 expect(screen.queryByRole("dialog", { name: "全部目录" })).toBeNull();
 const ids = [...container.querySelectorAll("[id]")].map((node) => node.id);
 expect(new Set(ids).size).toBe(ids.length);
});

it("keeps one keyboard-operable platform switch across the catalogue, docs and applications", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    new Response(
      JSON.stringify({
        schema: 1,
        platforms: {
          windows: {
            version: "1.1.28",
            toolkit: "WinUI 3",
            status: "verified",
            download: {
              label: "SelfUI WinUI Showcase",
              format: "WinUI 3 x64",
              href: "https://for.shenmo.club/ui/selfui/releases",
              requirements: "Windows 10 1809+ (x64)",
            },
            fixtures: {
              button: [
                {
                  id: "default",
                  label: "浅色默认",
                  theme: "light",
                  src: "windows/button-light.png",
                  width: 480,
                  height: 280,
                },
                {
                  id: "dark-default",
                  label: "深色默认",
                  theme: "dark",
                  src: "windows/button-dark.png",
                  width: 480,
                  height: 280,
                },
              ],
            },
          },
          android: {
            version: "1.1.28",
            toolkit: "Jetpack Compose",
            status: "verified",
            fixtures: {
              chat: [
                {
                  id: "default",
                  label: "浅色默认",
                  theme: "light",
                  src: "android/chat-light.png",
                  width: 480,
                  height: 848,
                },
              ],
            },
          },
          ios: {
            version: "1.1.28",
            toolkit: "SwiftUI",
            status: "pending-capture",
            fixtures: {},
          },
        },
      }),
      { headers: { "content-type": "application/json" } },
    ),
  );
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/public");
  const { container } = render(<App />);
  const preview = await screen.findByRole("group", { name: "Button 基础示例" }, lazyRouteWait);
  const platforms = screen.getByRole("group", { name: "预览平台" });
  expect(within(platforms).getAllByRole("button").map((button) => button.textContent)).toEqual([
    "Web", "Windows", "Android", "macOS", "iOS",
  ]);
  expect(preview.querySelector("button")).not.toBeNull();
  const web = within(platforms).getByRole("button", { name: "Web", pressed: true });
  web.focus();
  await user.tab();
  const windows = within(platforms).getByRole("button", { name: "Windows" });
  expect(windows).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(windows).toHaveAttribute("aria-pressed", "true");

  const card = screen.getByRole("article", { name: "Button" });
  const cardPreview = within(card).getByRole("group", { name: "Button 原生预览状态" });
  expect(
    await within(cardPreview).findByRole("img", { name: /Windows button 原生实机渲染快照/ }),
  ).toHaveAttribute("src", "/native-previews/windows/button-light.png");
  expect(container.querySelector("[data-doc-preview]")).toBeNull();

  await user.click(within(card).getByRole("link", { name: "详情" }));
  await screen.findByRole("heading", { level: 1, name: "Button" }, lazyRouteWait);
  expect(screen.getByRole("group", { name: "预览平台" })).toBe(platforms);
  expect(windows).toHaveAttribute("aria-pressed", "true");
  expect(
    await screen.findByRole("img", { name: /Windows button 原生实机渲染预览（浅色/ }),
  ).toHaveAttribute("src", "/native-previews/windows/button-light.png");
  await user.click(screen.getByRole("button", { name: "深色" }));
  expect(
    screen.getByRole("img", { name: /Windows button 原生实机渲染预览（深色/ }),
  ).toHaveAttribute("src", "/native-previews/windows/button-dark.png");
  expect(screen.getByRole("link", { name: /下载 SelfUI WinUI Showcase/ })).toBeVisible();
  expect(screen.queryByRole("region", { name: "动态属性" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("tab", { name: "代码" }));
  expect(screen.getByText("WinUI 3 · C#")).toBeVisible();
  expect(screen.getByRole("group", { name: "预览平台" })).toBe(platforms);
  await user.click(screen.getByRole("tab", { name: "预览" }));
  await user.click(web);
  expect(screen.getByRole("region", { name: "动态属性" })).toBeVisible();
  await user.click(within(platforms).getByRole("button", { name: "Android" }));

  const directory = screen.getByRole("navigation", { name: "主要导航" });
  await user.click(within(directory).getByRole("link", { name: /^应用/ }));
  await user.click(await screen.findByRole("link", { name: "打开 AI-Agent / Chat" }, lazyRouteWait));
  await screen.findByRole("heading", { level: 1, name: "Chat" }, lazyRouteWait);
  expect(screen.getByRole("group", { name: "预览平台" })).toBe(platforms);
  expect(within(platforms).getByRole("button", { name: "Android", pressed: true })).toBeInTheDocument();
  const previewTab = screen.getByRole("tab", { name: "完整预览", selected: true });
  const panel = screen.getByRole("tabpanel", { name: "完整预览" });
  expect(
    await within(panel).findByRole("img", { name: /Android chat 原生实机渲染预览/ }),
  ).toHaveAttribute("src", "/native-previews/android/chat-light.png");
  expect(screen.getByText(/切换演示项目、发送测试消息、批准或拒绝/)).toBeVisible();
  expect(container.querySelector("iframe")).toBeNull();
  expect(screen.queryByRole("group", { name: "预览控制" })).not.toBeInTheDocument();

  await user.click(web);
  expect(screen.getByRole("tab", { name: "完整预览", selected: true })).toBe(previewTab);
  expect(within(panel).getByTitle("应用预览：AI-Agent / Chat")).toBeVisible();
  fetchSpy.mockRestore();
});

it("unmounts the Web application preview and its state controls on a native platform", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    new Response(
      JSON.stringify({
        schema: 1,
        platforms: {
          ios: {
            version: "1.1.28",
            toolkit: "SwiftUI",
            status: "pending-capture",
            fixtures: {},
          },
        },
      }),
      { headers: { "content-type": "application/json" } },
    ),
  );
  const user = userEvent.setup();
  window.history.replaceState(null, "", "#/application/ai-agent/chat");
  const { container } = render(<App />);
  const title = "应用预览：AI-Agent / Chat";
  const frame = await screen.findByTitle(title, {}, lazyRouteWait);
  await user.click(screen.getByRole("tab", { name: "状态与交互" }));
  expect(screen.getByRole("button", { name: "等待批准" })).toBeVisible();

  const platforms = screen.getByRole("group", { name: "预览平台" });
  await user.click(within(platforms).getByRole("button", { name: "iOS" }));
  expect(screen.getByRole("tab", { name: "状态与交互", selected: true })).toBeInTheDocument();
  expect(await screen.findByRole("heading", { name: "iOS 原生快照待生成" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "等待批准" })).not.toBeInTheDocument();
  expect(container.querySelector("iframe")).toBeNull();

  await user.click(screen.getByRole("tab", { name: "组合代码" }));
  expect(screen.getByText(/SwiftUI 原生组合示例/)).toBeVisible();

  await user.click(within(platforms).getByRole("button", { name: "Web" }));
  await user.click(screen.getByRole("tab", { name: "状态与交互" }));
  expect(screen.getByRole("button", { name: "等待批准" })).toBeVisible();
  await user.click(screen.getByRole("tab", { name: "完整预览" }));
  const restored = screen.getByTitle(title);
  expect(restored).not.toBe(frame);
  expect(restored.closest("[data-feature-preview]")).not.toHaveAttribute("hidden");
  fetchSpy.mockRestore();
});

it("renders the single-screen homepage and streamlined capability docs", async () => {
  window.history.replaceState(null, "", "#/public/foundations");
  const { unmount } = render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: /^SelfUI$/ },
      lazyRouteWait,
    ),
  ).toBeVisible();
  expect(screen.queryByText(/界面基础，/)).toBeNull();
  expect(
    screen.queryByRole("heading", { level: 2, name: "设计基础" }),
  ).toBeNull();
  expect(screen.queryByText("01 / SYSTEM")).toBeNull();
  expect(screen.queryByText("02 / EXPLORE")).toBeNull();

  unmount();
  window.history.replaceState(null, "", "#/public/components/button");
  render(<App />);

  expect(
    await screen.findByRole(
      "heading",
      { level: 1, name: "Button" },
      lazyRouteWait,
    ),
  ).toBeVisible();
  expect(
    screen.getByRole("button", { name: "复制 Button 导入语句" }),
  ).toBeVisible();
  expect(screen.getByRole("tab", { name: "预览" })).toBeVisible();
  expect(
    screen.getByRole("heading", { level: 2, name: "属性与参数" }),
  ).toBeVisible();
  expect(
    screen.getByRole("heading", { level: 2, name: "使用注意" }),
  ).toBeVisible();

  expect(screen.queryByRole("navigation", { name: "本页章节" })).toBeNull();
  expect(
    screen.queryByRole("region", { name: "使用此公共能力的应用功能" }),
  ).toBeNull();
  for (const removedHeading of [
    "何时使用",
    "结构与状态",
    "交互与响应式",
    "多端实现",
    "组合配方",
    "安装与导入",
  ]) {
    expect(
      screen.queryByRole("heading", { level: 2, name: removedHeading }),
    ).toBeNull();
  }
});
