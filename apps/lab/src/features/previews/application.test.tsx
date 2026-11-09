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

it("offers reproducible navigation/account and logout error scenarios", () => {
  expect(previewControls["app-shell"].map((control) => control.key)).toEqual(
    expect.arrayContaining([
      "user",
      "showAccount",
      "showActions",
      "showNavigationSlots",
      "longNavigation",
      "layout",
      "logoutFails",
    ]),
  );
});

it("previews long resource navigation and an account without a link or authentication runtime", async () => {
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
  expect(footer.getByText(name.trim())).toHaveAttribute("title", name);
  expect(footer.getByRole("button", { name: "安全设置" })).toBeVisible();
  await userEvent.click(footer.getByRole("button", { name: "退出登录" }));
  expect(await footer.findByRole("alert")).toHaveTextContent(
    "示例连接不可用，请重试",
  );
});

it("previews a separately scrollable long chat history with an account link", () => {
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
    screen.getByRole("link", { name: "账户设置" }),
  );
});
