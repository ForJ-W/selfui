import { useState } from "react";
import { act, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { AppShell, ChatHeader, ChatPage, ChatWorkspace, type AppShellThemeMode } from "./index";

const props = {
  brand: "Example",
  logo: "/logo.svg",
  user: "Xfei",
  avatar: "https://images.example.test/xfei.png",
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

it("keeps one page title and consolidates account link, theme, and logout into one account menu", async () => {
  const user = userEvent.setup();
  const onModeChange = vi.fn();
  function Wrapper() {
    const [mode, setMode] = useState<AppShellThemeMode>("system");
    return (
      <AppShell
        {...props}
        userMeta="@xfei"
        userRole="管理员"
        theme={{
          mode,
          onModeChange: (next) => {
            onModeChange(next);
            setMode(next);
          },
        }}
        accountItems={[{ label: "快捷键", onSelect: vi.fn() }]}
      >
        <h1>用户管理</h1>
      </AppShell>
    );
  }
  render(<Wrapper />);
  expect(screen.getAllByText("用户管理")).toHaveLength(2);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(
    within(screen.getByRole("navigation")).queryByRole("link", {
      name: "账户",
    }),
  ).not.toBeInTheDocument();
  // No exposed logout button or hardcoded gear link in the sidebar footer.
  expect(
    screen.queryByRole("button", { name: "退出登录" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "账户设置" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Xfei的头像" })).toHaveAttribute(
    "src",
    props.avatar,
  );

  await user.click(screen.getByRole("button", { name: "Xfei，账户菜单" }));
  const menu = await screen.findByRole("menu");
  expect(within(menu).getByText("@xfei")).toBeVisible();
  expect(within(menu).getByText("管理员")).toBeVisible();
  expect(
    within(menu).getByRole("menuitem", { name: "账户设置" }),
  ).toHaveAttribute("href", "#/account");
  expect(
    within(menu).getByRole("menuitem", { name: "快捷键" }),
  ).toBeVisible();
  expect(
    within(menu).getByRole("menuitem", { name: "退出登录" }),
  ).toHaveClass("danger");

  const darkOption = within(menu).getByRole("radio", { name: "深色" });
  await user.click(darkOption);
  expect(onModeChange).toHaveBeenCalledWith("dark");
  expect(darkOption).toHaveAttribute("aria-checked", "true");
  expect(screen.getByRole("menu")).toBeVisible();
});

it("uses the same unified account menu in the mobile drawer and closes it on selection", async () => {
  const user = userEvent.setup();
  render(
    <AppShell {...props}>
      <h1>用户管理</h1>
    </AppShell>,
  );
  await user.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(drawer.getByRole("img", { name: "Xfei的头像" })).toHaveAttribute(
    "src",
    props.avatar,
  );
  await user.click(drawer.getByRole("button", { name: "Xfei，账户菜单" }));
  const menu = await screen.findByRole("menu");
  await user.click(within(menu).getByRole("menuitem", { name: "账户设置" }));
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

it.each([true, false])(
  "pins a shared account trigger outside navigation, account link: %s",
  async (withAccountLink) => {
    const user = "很长的用户名-".repeat(12);
    render(
      <AppShell
        {...props}
        user={user}
        accountLink={withAccountLink ? props.accountLink : undefined}
        navigationHeader={<span>Find resources</span>}
        navigationFooter={<span>Connection status</span>}
        accountActions={<button type="button">Security</button>}
      >
        <h1>Resources</h1>
      </AppShell>,
    );
    const sidebar = screen.getByRole("complementary", { name: "应用侧栏" });
    const navigation = sidebar.querySelector<HTMLElement>(
      ".sf-navigation-scroll",
    )!;
    const account = sidebar.querySelector<HTMLElement>(".sf-account")!;
    expect(navigation).not.toBeNull();
    expect(navigation).toContainElement(
      within(sidebar).getByRole("navigation"),
    );
    expect(navigation).toContainElement(
      within(sidebar).getByText("Connection status"),
    );
    expect(navigation).not.toContainElement(account);
    expect(
      account.querySelector<HTMLElement>(".sf-account-trigger"),
    ).not.toBeNull();
    expect(within(account).getByText(user)).toHaveAttribute("title", user);

    await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
    const dialog = screen.getByRole("dialog", { name: "导航" });
    const footer = dialog.querySelector<HTMLElement>(".ui-dialog-footer")!;
    expect(footer).not.toBeNull();
    expect(
      dialog.querySelector<HTMLElement>(".ui-dialog-body"),
    ).not.toContainElement(footer);
    expect(
      footer.querySelector<HTMLElement>(".sf-account-trigger"),
    ).not.toBeNull();
    expect(within(footer).getByText(user)).toHaveAttribute("title", user);
    expect(
      within(footer).getByRole("button", { name: "Security" }),
    ).toBeVisible();
    await userEvent.click(
      within(footer).getByRole("button", { name: `${user}，账户菜单` }),
    );
    const menu = await screen.findByRole("menu");
    expect(
      within(menu).getByRole("menuitem", { name: "退出登录" }),
    ).toBeVisible();
    if (withAccountLink) {
      expect(
        within(menu).getByRole("menuitem", { name: "账户设置" }),
      ).toBeVisible();
    } else {
      expect(
        within(menu).queryByRole("menuitem", { name: "账户设置" }),
      ).not.toBeInTheDocument();
    }
  },
);

it("keeps a failed mobile logout visible and permits retry without duplicate pending calls", async () => {
  let reject!: (error: Error) => void;
  const pending = new Promise<void>((_, rejectPromise) => {
    reject = rejectPromise;
  });
  const onLogout = vi
    .fn()
    .mockImplementationOnce(() => pending)
    .mockResolvedValue(undefined);
  render(
    <AppShell {...props} onLogout={onLogout}>
      <h1>Resources</h1>
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  await userEvent.click(drawer.getByRole("button", { name: "Xfei，账户菜单" }));
  await userEvent.click(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "退出登录",
    }),
  );
  expect(onLogout).toHaveBeenCalledOnce();
  await userEvent.click(drawer.getByRole("button", { name: "Xfei，正在退出" }));
  const pendingMenu = await screen.findByRole("menu");
  const pendingLogout = within(pendingMenu).getByRole("menuitem", {
    name: "正在退出…",
  });
  expect(pendingLogout).toHaveAttribute("data-disabled");
  await userEvent.keyboard("{Escape}");
  expect(onLogout).toHaveBeenCalledOnce();
  reject(new Error("Network unavailable"));
  expect(await drawer.findByRole("alert")).toHaveTextContent(
    "退出未完成：Network unavailable",
  );
  await userEvent.click(drawer.getByRole("button", { name: "Xfei，账户菜单" }));
  await userEvent.click(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "退出登录",
    }),
  );
  expect(onLogout).toHaveBeenCalledTimes(2);
  await waitFor(() =>
    expect(drawer.queryByRole("alert")).not.toBeInTheDocument(),
  );
});

it("clears a previous desktop logout error before retrying", async () => {
  let resolve!: () => void;
  const pending = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  const onLogout = vi
    .fn()
    .mockRejectedValueOnce(new Error("Try again"))
    .mockImplementationOnce(() => pending);
  render(
    <AppShell {...props} onLogout={onLogout}>
      <h1>Resources</h1>
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Xfei，账户菜单" }));
  await userEvent.click(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "退出登录",
    }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "退出未完成：Try again",
  );
  await userEvent.click(screen.getByRole("button", { name: "Xfei，账户菜单" }));
  await userEvent.click(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "退出登录",
    }),
  );
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Xfei，正在退出" }),
  ).toHaveAttribute("data-busy", "true");
  resolve();
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: "Xfei，账户菜单" }),
    ).toBeInTheDocument(),
  );
});

it("retains chat navigation slots in the scroll region and marks the active account", async () => {
  render(
    <AppShell
      {...props}
      layout="chat"
      links={[]}
      currentHref={props.accountLink.href}
      navigationFooter={
        <nav aria-label="Session history">
          {Array.from({ length: 40 }, (_, index) => (
            <a key={index} href={`#session-${index}`}>
              Session {index}
            </a>
          ))}
        </nav>
      }
    >
      <h1>Chat</h1>
    </AppShell>,
  );
  expect(
    screen.queryByRole("navigation", { name: "主导航" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Xfei，账户菜单" }),
  ).toHaveAttribute("data-current", "true");
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const dialog = screen.getByRole("dialog", { name: "导航" });
  expect(
    dialog.querySelector<HTMLElement>(
      '.sf-navigation-content[data-layout="chat"]',
    ),
  ).not.toBeNull();
  expect(dialog.querySelector<HTMLElement>(".ui-dialog-body")).toContainElement(
    within(dialog).getByRole("navigation", { name: "Session history" }),
  );
  expect(
    within(dialog).queryByRole("navigation", { name: "主导航" }),
  ).not.toBeInTheDocument();
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Xfei，账户菜单" }),
  );
  expect(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "账户设置",
    }),
  ).toHaveAttribute("aria-current", "page");
});

it("puts the narrow navigation trigger into the chat header without a second top bar", async () => {
  const { container } = render(
    <AppShell {...props} layout="chat" content="workspace">
      {({ mobileNavigation }) => (
        <ChatPage appearance="agent">
          <ChatWorkspace artifact={null}>
            <ChatHeader title="当前会话" leading={mobileNavigation} />
          </ChatWorkspace>
        </ChatPage>
      )}
    </AppShell>,
  );
  expect(container.querySelector(".sf-shell")).toHaveAttribute(
    "data-mobile-navigation",
    "inline",
  );
  expect(container.querySelector(".sf-topbar")).toBeNull();
  const title = screen.getByRole("heading", { name: "当前会话" });
  const trigger = screen.getByRole("button", { name: "打开导航" });
  expect(title.closest("header")).toContainElement(trigger);
  trigger.focus();
  await userEvent.keyboard("{Enter}");
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(drawer.getByRole("button", { name: "Xfei，账户菜单" })).toBeVisible();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("closes on a route change and restores focus after Escape", async () => {
  const view = render(
    <AppShell {...props}>
      <h1 tabIndex={-1}>Resources</h1>
    </AppShell>,
  );
  const trigger = screen.getByRole("button", { name: "打开导航" });
  await userEvent.click(trigger);
  await userEvent.keyboard("{Escape}");
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(trigger).toHaveFocus();
  await userEvent.click(trigger);
  view.rerender(
    <AppShell {...props} currentHref="#/other">
      <h1 tabIndex={-1}>Other</h1>
    </AppShell>,
  );
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
});

it("closes the narrow drawer when the desktop breakpoint is entered and cleans up the listener", async () => {
  let update!: () => void;
  const query = {
    matches: false,
    addEventListener: vi.fn((_type, listener) => {
      update = listener;
    }),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("matchMedia", () => query);
  const view = render(
    <AppShell {...props}>
      <h1>Resources</h1>
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  expect(screen.getByRole("dialog", { name: "导航" })).toBeVisible();
  act(() => {
    query.matches = true;
    update();
  });
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  view.unmount();
  expect(query.removeEventListener).toHaveBeenCalledWith("change", update);
});

it("keeps a failed logout error accessible in main content after the sheet is closed", async () => {
  render(
    <AppShell
      {...props}
      onLogout={vi.fn().mockRejectedValue(new Error("Retry later"))}
    >
      <h1>Resources</h1>
    </AppShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  await userEvent.click(drawer.getByRole("button", { name: "Xfei，账户菜单" }));
  await userEvent.click(
    within(await screen.findByRole("menu")).getByRole("menuitem", {
      name: "退出登录",
    }),
  );
  expect(await drawer.findByRole("alert")).toHaveTextContent("Retry later");
  await userEvent.click(drawer.getByRole("button", { name: "关闭面板" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(screen.getByRole("alert")).toHaveTextContent(
    "退出未完成：Retry later",
  );
});

it("omits the account row and logout button when user and onLogout are not provided", async () => {
  render(
    <AppShell
      brand="Example"
      logo="/logo.svg"
      links={[{ href: "#overview", label: "概览", current: true }]}
      currentHref="#overview"
    >
      <h1>控制台</h1>
    </AppShell>,
  );
  const sidebar = screen.getByRole("complementary", { name: "应用侧栏" });
  expect(sidebar.querySelector(".sf-account")).toBeNull();
  expect(
    screen.queryByRole("button", { name: "退出登录" }),
  ).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(
    drawer.queryByRole("button", { name: "退出登录" }),
  ).not.toBeInTheDocument();
});

it("renders accountActions and theme switcher without avatar or logout when unauthenticated", async () => {
  const onModeChange = vi.fn();
  render(
    <AppShell
      brand="Example"
      logo="/logo.svg"
      links={[{ href: "#overview", label: "概览", current: true }]}
      currentHref="#overview"
      theme={{ mode: "light", onModeChange }}
      accountActions={<button type="button">切换主题</button>}
    >
      <h1>控制台</h1>
    </AppShell>,
  );
  const sidebar = screen.getByRole("complementary", { name: "应用侧栏" });
  const account = sidebar.querySelector(".sf-account");
  expect(account).not.toBeNull();
  expect(account?.querySelector(".sf-account-trigger")).toBeNull();
  expect(
    within(sidebar).getByRole("button", { name: "切换主题" }),
  ).toBeVisible();
  await userEvent.click(within(sidebar).getByRole("radio", { name: "深色" }));
  expect(onModeChange).toHaveBeenCalledWith("dark");
  expect(
    within(sidebar).queryByRole("button", { name: "退出登录" }),
  ).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "打开导航" }));
  const drawer = within(screen.getByRole("dialog", { name: "导航" }));
  expect(
    drawer.getByRole("button", { name: "切换主题" }),
  ).toBeVisible();
  expect(
    drawer.queryByRole("button", { name: "退出登录" }),
  ).not.toBeInTheDocument();
});

it("supports collapsible grouped sidebar, topbar, rail with context panel, and floating modes", async () => {
  const sections = [
    {
      label: "工作区",
      items: [{ href: "#overview", label: "概览", badge: "3", current: true }],
    },
    {
      label: "治理",
      items: [{ href: "#audit", label: "审计" }],
    },
  ];
  const { container, rerender } = render(
    <AppShell
      {...props}
      navigation="sidebar"
      surface="inset"
      density="compact"
      collapsible
      sections={sections}
      secondaryLinks={[{ href: "#settings", label: "系统设置" }]}
      headerLeading={<span>工作区 / 概览</span>}
      headerActions={<button type="button">快速搜索</button>}
    >
      <h1>概览</h1>
    </AppShell>,
  );
  const shell = container.querySelector(".sf-shell")!;
  expect(shell).toHaveAttribute("data-navigation", "sidebar");
  expect(shell).toHaveAttribute("data-surface", "inset");
  expect(shell).toHaveAttribute("data-density", "compact");
  expect(screen.getByText("工作区")).toBeVisible();
  expect(screen.getByText("3")).toBeVisible();
  expect(screen.getByRole("link", { name: "系统设置" })).toBeVisible();

  await userEvent.click(screen.getByRole("button", { name: "收起侧栏" }));
  expect(shell).toHaveAttribute("data-collapsed", "true");
  expect(
    screen.getByRole("button", { name: "展开侧栏" }),
  ).toHaveAttribute("aria-expanded", "false");

  rerender(
    <AppShell
      {...props}
      navigation="rail"
      surface="inset"
      sections={sections}
      contextPanel={<div>区域列表</div>}
      contextPanelTitle="管理区域"
    >
      <h1>区域</h1>
    </AppShell>,
  );
  expect(shell).toHaveAttribute("data-navigation", "rail");
  expect(shell).toHaveAttribute("data-has-context", "true");
  expect(screen.getByRole("complementary", { name: "上下文面板" })).toContainElement(
    screen.getByText("区域列表"),
  );

  rerender(
    <AppShell
      {...props}
      navigation="topbar"
      surface="flat"
      sections={sections}
      showBrandName
    >
      <h1>顶栏</h1>
    </AppShell>,
  );
  expect(shell).toHaveAttribute("data-navigation", "topbar");
  expect(container.querySelector(".sf-desktop-topbar")).not.toBeNull();
  expect(
    within(container.querySelector(".sf-desktop-topbar")!).getByRole("button", {
      name: "Xfei，账户菜单",
    }),
  ).toBeVisible();

  rerender(
    <AppShell
      {...props}
      navigation="floating"
      surface="inset"
      sections={sections}
    >
      <h1>悬浮</h1>
    </AppShell>,
  );
  expect(shell).toHaveAttribute("data-navigation", "floating");
  expect(container.querySelector(".sf-floating-dock")).not.toBeNull();
});
