import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { AppShell } from "./index";
const props = {
  brand: "Example",
  logo: "/logo.svg",
  user: "Feia",
  avatar: "https://images.example.test/feia.png",
  links: [{ href: "#/users", label: "用户管理", current: true }],
  currentHref: "#/users",
  accountLink: { href: "#/account", label: "账户设置" },
  onLogout: vi.fn(async () => {}),
};
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  window.scrollTo = vi.fn();
});
afterEach(() => vi.unstubAllGlobals());
it("keeps one page title and only a settings shortcut outside the primary nav", () => {
  render(
    <AppShell {...props}>
      <h1>用户管理</h1>
    </AppShell>,
  );
  expect(screen.getAllByText("用户管理")).toHaveLength(2); // One nav label, one h1; no repeated toolbar title.
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(
    within(screen.getByRole("navigation")).queryByRole("link", {
      name: "账户",
    }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "账户设置" })).toHaveAttribute(
    "href",
    "#/account",
  );
  expect(screen.getByRole("img", { name: "Feia的头像" })).toHaveAttribute(
    "src",
    props.avatar,
  );
});
it("uses the same avatar/settings shortcut in the mobile drawer and closes it on selection", async () => {
  render(
    <AppShell {...props}>
      <h1>用户管理</h1>
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(drawer.getByRole("img", { name: "Feia的头像" })).toHaveAttribute(
    "src",
    props.avatar,
  );
  await userEvent.click(drawer.getByRole("link", { name: "账户设置" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
});

it("renders host navigation slots and actions in both layouts and delegates link clicks", async () => {
  const onClick = vi.fn((event) => event.preventDefault());
  render(
    <AppShell
      {...props}
      links={[{ href: "#resource", label: "Resource", onClick }]}
      navigationHeader={<span>Find resources</span>}
      navigationFooter={<span>Connection status</span>}
      accountActions={<button type="button">Security</button>}
    >
      <h1>Resources</h1>
    </AppShell>,
  );
  expect(screen.getByText("Find resources")).toBeVisible();
  expect(screen.getByText("Connection status")).toBeVisible();
  await userEvent.click(screen.getByRole("link", { name: "Resource" }));
  expect(onClick).toHaveBeenCalledOnce();
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(drawer.getByText("Find resources")).toBeVisible();
  expect(drawer.getByText("Connection status")).toBeVisible();
  expect(drawer.getByRole("button", { name: "Security" })).toBeVisible();
  await userEvent.click(drawer.getByRole("link", { name: "Resource" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(onClick).toHaveBeenCalledTimes(2);
});
