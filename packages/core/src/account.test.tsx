import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AccountSettings, type AccountSettingsProps } from "./account";

function props(): AccountSettingsProps {
  return {
    identity: {
      name: "Feia",
      username: "feia",
      email: "feia@example.test",
      role: "管理员",
      authMethod: "password",
    },
    password: {
      enabled: true,
      canChange: true,
      hint: "至少 8 位",
      validate: (value) => (value.length < 8 ? "密码太短" : undefined),
      onSubmit: vi.fn(async () => {}),
    },
    oauth: { enabled: true, bound: false, onBind: vi.fn(async () => {}) },
    loggingOut: false,
    onLogout: vi.fn(async () => {}),
  };
}
afterEach(cleanup);
it("uses a compact account layout without empty session or technical-detail panels", () => {
  render(<AccountSettings {...props()} />);
  expect(screen.getAllByRole("heading", { name: "账户" })).toHaveLength(1);
  expect(screen.getByRole("region", { name: "账户信息" })).toHaveTextContent(
    "本次登录：密码",
  );
  expect(screen.getByText("feia@example.test")).toBeInTheDocument();
  for (const text of [
    "当前会话",
    "账户会话",
    "连接详情",
    "身份 ID",
    "注册时间",
    "最近登录",
  ])
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "退出登录" })).toBeEnabled();
  expect(
    screen.queryByRole("button", { name: "退出全部应用" }),
  ).not.toBeInTheDocument();
});
it.each([undefined, "", "session", "unexpected"])(
  "hides an unknown login method (%s) without inferring it from binding",
  (method) => {
    const data = props();
    data.identity.authMethod = method;
    data.oauth!.bound = true;
    render(<AccountSettings {...data} />);
    expect(screen.getByText("已绑定")).toBeInTheDocument();
    expect(screen.queryByText(/本次登录/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "绑定账户" }),
    ).not.toBeInTheDocument();
  },
);
it("keeps password login distinct from a bound OAuth account", () => {
  const data = props();
  data.oauth!.bound = true;
  render(<AccountSettings {...data} />);
  expect(screen.getByText("本次登录：密码")).toBeInTheDocument();
  expect(screen.queryByText("本次登录：OAuth")).not.toBeInTheDocument();
});
it("renders a recorded OAuth login without inventing a provider", () => {
  const data = props();
  data.identity.authMethod = "oauth";
  render(<AccountSettings {...data} />);
  expect(screen.getByText("本次登录：OAuth")).toBeInTheDocument();
  expect(screen.queryByText(/本次登录：Wen/)).not.toBeInTheDocument();
});
it("shows API key access without password, binding or global logout actions", () => {
  render(<AccountSettings {...props()} keyAccess={{ scopes: ["读取文件"] }} />);
  expect(screen.getByText("访问方式：API Key")).toBeInTheDocument();
  expect(screen.getByText("读取文件")).toBeInTheDocument();
  expect(screen.getByText("退出不会撤销集成密钥。")).toBeInTheDocument();
  for (const name of ["修改密码", "绑定账户", "退出全部应用"])
    expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
});
it("never marks a failed profile refresh as unbound and disables sensitive actions", () => {
  render(
    <AccountSettings
      {...props()}
      profileState="error"
      profileError="资料读取失败"
      onRetry={vi.fn()}
    />,
  );
  expect(screen.getByText("状态待确认")).toBeInTheDocument();
  expect(screen.queryByText("未绑定")).not.toBeInTheDocument();
  for (const name of ["修改密码", "绑定账户"])
    expect(screen.getByRole("button", { name })).toBeDisabled();
  expect(
    screen.queryByRole("button", { name: "退出全部应用" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "退出登录" })).toBeEnabled();
});
it.each(["oauth", "password", "api_key"])(
  "has one direct logout action for %s sessions, without a separate global-logout dialog",
  async (method) => {
    const data = props();
    data.identity.authMethod = method;
    if (method === "api_key") data.keyAccess = { scopes: ["读取文件"] };
    render(<AccountSettings {...data} />);
    const exit = within(screen.getByLabelText("退出操作"));
    expect(exit.getAllByRole("button")).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "退出全部应用" }),
    ).not.toBeInTheDocument();
    await userEvent.click(exit.getByRole("button", { name: "退出登录" }));
    expect(data.onLogout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  },
);
it("retains logout failures and allows an explicit retry", async () => {
  const data = props();
  data.onLogout = vi
    .fn()
    .mockRejectedValueOnce(new Error("退出未完成"))
    .mockResolvedValue(undefined);
  render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "退出登录" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("退出未完成");
  await userEvent.click(screen.getByRole("button", { name: "退出登录" }));
  expect(data.onLogout).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
it("requires confirmation before binding and deduplicates authorization requests", async () => {
  let finish!: () => void;
  const data = props();
  data.oauth!.onBind = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "绑定账户" }));
  expect(data.oauth!.onBind).not.toHaveBeenCalled();
  const dialog = within(screen.getByRole("dialog", { name: "绑定账户" }));
  expect(dialog.getByText(/先在身份服务中切换账号/)).toBeInTheDocument();
  const button = dialog.getByRole("button", { name: "继续绑定" });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(data.oauth!.onBind).toHaveBeenCalledTimes(1);
  expect(dialog.getByRole("button", { name: "取消" })).toBeDisabled();
  await act(async () => finish());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("retains password input on errors, blocks duplicate saves and locks dismissal while pending", async () => {
  const data = props();
  let reject!: (error: Error) => void;
  data.password!.onSubmit = vi.fn(
    () =>
      new Promise<void>((_, fail) => {
        reject = fail;
      }),
  );
  render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "修改密码" }));
  expect(screen.getByRole("dialog", { name: "修改密码" })).toHaveClass(
    "ui-account-password-dialog",
  );
  const dialog = within(screen.getByRole("dialog", { name: "修改密码" }));
  expect(dialog.getByLabelText("当前密码")).toHaveAttribute(
    "autocomplete",
    "current-password",
  );
  await userEvent.type(dialog.getByLabelText("当前密码"), "OldPassword123");
  await userEvent.type(
    dialog.getByLabelText("新密码", { exact: true }),
    "NewPassword456",
  );
  await userEvent.type(dialog.getByLabelText("确认新密码"), "NewPassword456");
  const form = dialog.getByLabelText("当前密码").closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(data.password!.onSubmit).toHaveBeenCalledTimes(1);
  expect(dialog.getByRole("button", { name: "关闭面板" })).toBeDisabled();
  expect(dialog.getByRole("button", { name: "保存" })).toBeDisabled();
  await act(async () => reject(new Error("当前密码不正确")));
  expect(dialog.getByRole("alert")).toHaveTextContent("当前密码不正确");
  expect(dialog.getByLabelText("新密码", { exact: true })).toHaveValue(
    "NewPassword456",
  );
  expect(dialog.getByRole("button", { name: "保存" })).toBeEnabled();
});

it("disables account mutations immediately while logout is pending", async () => {
  const data = props();
  let finish!: () => void;
  data.onLogout = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  render(<AccountSettings {...data} />);
  fireEvent.click(screen.getByRole("button", { name: "退出登录" }));
  expect(screen.getByRole("button", { name: "绑定账户" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "修改密码" })).toBeDisabled();
  await act(async () => finish());
});

it("requires a recovery password to unlink, retains errors, and deduplicates confirmation", async () => {
  const data = props();
  data.oauth!.bound = true;
  data.oauth!.canUnbind = true;
  let fail!: (error: Error) => void;
  data.oauth!.onUnbind = vi.fn(
    () =>
      new Promise<void>((_, reject) => {
        fail = reject;
      }),
  );
  render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "解除绑定" }));
  const dialog = within(screen.getByRole("dialog", { name: "解除绑定" }));
  await userEvent.click(dialog.getByRole("button", { name: "确认解除" }));
  expect(dialog.getByRole("alert")).toHaveTextContent("请输入本地密码");
  expect(data.oauth!.onUnbind).not.toHaveBeenCalled();
  await userEvent.type(dialog.getByLabelText("本地密码"), "WrongPassword123");
  const form = dialog.getByLabelText("本地密码").closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(data.oauth!.onUnbind).toHaveBeenCalledExactlyOnceWith(
    "WrongPassword123",
  );
  expect(dialog.getByRole("button", { name: "关闭面板" })).toBeDisabled();
  await act(async () => fail(new Error("当前密码不正确")));
  expect(dialog.getByRole("alert")).toHaveTextContent("当前密码不正确");
  expect(dialog.getByLabelText("本地密码")).toHaveValue("WrongPassword123");
  await userEvent.click(dialog.getByRole("button", { name: "取消" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
it("does not unlink an OAuth-only account or expose unlink to API keys", () => {
  const data = props();
  data.oauth!.bound = true;
  data.oauth!.canUnbind = false;
  data.oauth!.onUnbind = vi.fn();
  const view = render(<AccountSettings {...data} />);
  expect(screen.getByRole("button", { name: "解除绑定" })).toBeDisabled();
  expect(
    screen.getByText("没有本地密码，不能解除唯一登录方式。"),
  ).toBeInTheDocument();
  view.rerender(
    <AccountSettings {...data} keyAccess={{ scopes: ["读取文件"] }} />,
  );
  expect(
    screen.queryByRole("button", { name: "解除绑定" }),
  ).not.toBeInTheDocument();
});
it("keeps unlink disabled on stale profile data and makes cancellation a no-op", async () => {
  const data = props();
  data.oauth!.bound = true;
  data.oauth!.canUnbind = true;
  data.oauth!.onUnbind = vi.fn();
  const view = render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "解除绑定" }));
  await userEvent.click(
    screen.getByRole("dialog", { name: "解除绑定" }).querySelector("button")!,
  );
  expect(data.oauth!.onUnbind).not.toHaveBeenCalled();
  view.rerender(
    <AccountSettings {...data} profileState="error" onRetry={vi.fn()} />,
  );
  expect(
    screen.queryByRole("button", { name: "解除绑定" }),
  ).not.toBeInTheDocument();
});

it("keeps binding confirmation compact but makes authorization errors visible", async () => {
  const data = props();
  data.oauth!.onBind = vi
    .fn()
    .mockRejectedValueOnce(new Error("授权服务暂时不可用"))
    .mockResolvedValue(undefined);
  render(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "绑定账户" }));
  const dialog = screen.getByRole("dialog", { name: "绑定账户" });
  expect(dialog).toHaveClass("ui-account-oauth-confirm");
  await userEvent.click(
    within(dialog).getByRole("button", { name: "继续绑定" }),
  );
  expect(await within(dialog).findByRole("alert")).toHaveTextContent(
    "授权服务暂时不可用",
  );
  expect(dialog).not.toHaveClass("ui-account-oauth-confirm");
  expect(
    within(dialog).getByRole("button", { name: "继续绑定" }),
  ).toBeEnabled();
  await userEvent.click(
    within(dialog).getByRole("button", { name: "继续绑定" }),
  );
  expect(data.oauth!.onBind).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("blocks binding until its status is known, including an already open confirmation", async () => {
  const data = props();
  data.oauth!.bound = undefined;
  const view = render(<AccountSettings {...data} />);
  expect(screen.getByText("状态待确认")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "绑定账户" })).toBeDisabled();
  data.oauth!.bound = false;
  view.rerender(<AccountSettings {...data} />);
  await userEvent.click(screen.getByRole("button", { name: "绑定账户" }));
  data.oauth!.bound = undefined;
  view.rerender(<AccountSettings {...data} />);
  const dialog = within(screen.getByRole("dialog", { name: "绑定账户" }));
  await userEvent.click(dialog.getByRole("button", { name: "继续绑定" }));
  expect(data.oauth!.onBind).not.toHaveBeenCalled();
  expect(dialog.getByRole("alert")).toHaveTextContent(
    "账户状态已变更，请刷新后重试。",
  );
});

it("integrates product security rows before logout without a second account container", () => {
  render(
    <AccountSettings
      {...props()}
      securityContent={
        <div className="ui-account-row">
          <h3>API 密钥</h3>
          <a href="/keys">管理密钥</a>
        </div>
      }
    />,
  );
  const security = screen.getByRole("region", { name: "登录与安全" });
  const link = within(security).getByRole("link", { name: "管理密钥" });
  expect(
    link.compareDocumentPosition(screen.getByLabelText("退出操作")) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(document.querySelectorAll(".ui-account")).toHaveLength(1);
});

it("does not expose session security extensions in restricted key access mode", () => {
  render(
    <AccountSettings
      {...props()}
      keyAccess={{ scopes: ["读取文件"] }}
      securityContent={<a href="/keys">管理密钥</a>}
    />,
  );
  expect(
    screen.queryByRole("link", { name: "管理密钥" }),
  ).not.toBeInTheDocument();
});
