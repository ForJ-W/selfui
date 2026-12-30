import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ToastProvider } from "@selfui/core";
import { ApplicationPreview } from "./application";
import { previewControls } from "./playground";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => vi.unstubAllGlobals());

it("offers reproducible navigation/account, layout presets, and logout error scenarios", () => {
  expect(previewControls["app-shell"].map((control) => control.key)).toEqual(
    expect.arrayContaining([
      "user",
      "navigation",
      "surface",
      "accountPlacement",
      "density",
      "collapsible",
      "grouped",
      "showHeader",
      "showThemeMenu",
      "showAccount",
      "showActions",
      "showNavigationSlots",
      "longNavigation",
      "layout",
      "logoutFails",
    ]),
  );
});

it("previews long resource navigation and an account without a link inside the unified menu", async () => {
  const name = "Long example user ".repeat(8);
  render(
    <ToastProvider>
      <ApplicationPreview
        id="app-shell"
        values={{
          user: name,
          showAccount: false,
          showActions: true,
          showNavigationSlots: true,
          longNavigation: true,
          logoutFails: true,
        }}
      />
    </ToastProvider>,
  );
  expect(
    within(screen.getByRole("navigation", { name: "主导航" })).getAllByRole(
      "link",
    ),
  ).toHaveLength(38);
  expect(screen.getByRole("textbox", { name: "查找资源" })).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const dialog = screen.getByRole("dialog", { name: "导航" });
  const footer = within(
    dialog.querySelector<HTMLElement>(".ui-dialog-footer")!,
  );
  expect(footer.queryByRole("link")).not.toBeInTheDocument();
  expect(footer.getByText(name.trim())).toHaveAttribute("title", name.trim());
  expect(footer.getByRole("button", { name: "安全设置" })).toBeVisible();
  await userEvent.click(
    footer.getByRole("button", { name: `${name.trim()}，账户菜单` }),
  );
  const menu = await screen.findByRole("menu");
  expect(
    within(menu).queryByRole("menuitem", { name: "账户设置" }),
  ).not.toBeInTheDocument();
  await userEvent.click(
    within(menu).getByRole("menuitem", { name: "退出登录" }),
  );
  expect(await footer.findByRole("alert")).toHaveTextContent(
    "示例连接不可用，请重试",
  );
});

it("previews a separately scrollable long chat history with an account menu", async () => {
  render(
    <ToastProvider>
      <ApplicationPreview
        id="app-shell"
        values={{
          layout: "chat",
          longNavigation: true,
          showNavigationSlots: true,
        }}
      />
    </ToastProvider>,
  );
  expect(
    within(screen.getByRole("navigation", { name: "会话列表" })).getAllByRole(
      "button",
    ),
  ).toHaveLength(40);
  const sidebar = screen.getByRole("complementary", { name: "应用侧栏" });
  const history = sidebar.querySelector<HTMLElement>(
    ".sf-chat-history-scroll",
  )!;
  expect(history).toHaveAttribute("data-scroll-axis", "vertical");
  expect(history).not.toContainElement(
    screen.getByRole("button", { name: "Example User，账户菜单" }),
  );
});

it("switches shell presets and toggles dark mode from the unified account menu", async () => {
  const { container } = render(
    <ToastProvider>
      <ApplicationPreview id="app-shell" values={{}} />
    </ToastProvider>,
  );
  const shell = container.querySelector(".sf-shell")!;
  expect(shell).toHaveAttribute("data-navigation", "sidebar");
  expect(shell).toHaveAttribute("data-surface", "inset");

  await userEvent.click(screen.getByRole("button", { name: "顶栏导航" }));
  expect(shell).toHaveAttribute("data-navigation", "topbar");

  await userEvent.click(screen.getByRole("button", { name: "双栏图标轨" }));
  expect(shell).toHaveAttribute("data-navigation", "rail");
  expect(shell).toHaveAttribute("data-has-context", "true");

  await userEvent.click(screen.getByRole("button", { name: "深色对比控制台" }));
  expect(shell).toHaveAttribute("data-surface", "contrast");

  await userEvent.click(
    screen.getByRole("button", { name: "Example User，账户菜单" }),
  );
  const menu = await screen.findByRole("menu");
  await userEvent.click(within(menu).getByRole("radio", { name: "深色" }));
  expect(shell).toHaveAttribute("data-mode", "dark");
});
