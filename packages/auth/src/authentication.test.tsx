import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  AuthenticationSettings,
  type AuthenticationSettingsActions,
  type AuthenticationSettingsView,
} from "./authentication";
const view: AuthenticationSettingsView = {
  enabled: false,
  ssoEnabled: true,
  wellKnownUrl: "https://identity.example.test/discovery",
  clientId: "selfui-web",
  redirectUrl: "https://api.test/oauth/callback",
  clientAuth: "post",
  scopes: "openid profile email",
  pkceMethod: "s256",
  userIdField: "sub",
  usernameField: "preferred_username",
  displayNameField: "name",
  emailField: "email",
  sessionTimeoutSeconds: 604800,
  version: 2,
  hasClientSecret: true,
  passwordRecoveryEnabled: true,
  persistent: true,
};
function actions(
  overrides: Partial<AuthenticationSettingsActions> = {},
): AuthenticationSettingsActions {
  return {
    load: vi.fn(async () => ({ ...view })),
    save: vi.fn(async (input) => ({ ...view, ...input, version: 3 })),
    test: vi.fn(async () => ({
      issuer: "https://identity.example.test",
      avatarSupported: true,
      ssoSupported: true,
      message: "仅检查发现文档",
    })),
    ...overrides,
  };
}
afterEach(cleanup);
it("shows a write-only secret, editable scopes and one admin section", async () => {
  render(<AuthenticationSettings actions={actions()} />);
  await screen.findByRole("heading", { name: "统一认证" });
  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(screen.getByLabelText("客户端密钥")).toHaveValue("");
  expect(screen.getByLabelText("授权范围")).toHaveValue("openid profile email");
  expect(screen.getByLabelText("PKCE")).toHaveTextContent("S256");
  expect(screen.getByLabelText("登录有效期（小时）")).toHaveValue(168);
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
});
it("omits an empty secret on save, clears typed secrets after success and blocks duplicate saves", async () => {
  let resolve!: (v: AuthenticationSettingsView) => void;
  const a = actions({
    save: vi.fn(
      () =>
        new Promise<AuthenticationSettingsView>((r) => {
          resolve = r;
        }),
    ),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端 ID");
  fireEvent.change(screen.getByLabelText("客户端 ID"), {
    target: { value: "changed" },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  expect(a.save).toHaveBeenCalledWith(
    expect.objectContaining({ version: 2, clientId: "changed" }),
  );
  expect(vi.mocked(a.save).mock.calls[0][0]).not.toHaveProperty("clientSecret");
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  await act(async () => resolve({ ...view, clientId: "changed", version: 3 }));
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.change(screen.getByLabelText("客户端密钥"), {
    target: { value: "new-example" },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await act(async () => resolve({ ...view, version: 4 }));
  expect(screen.getByLabelText("客户端密钥")).toHaveValue("");
});
it("retains the draft after conflict and requires confirmation before reload", async () => {
  const error = Object.assign(new Error("配置冲突"), { status: 409 });
  const a = actions({
    save: vi.fn(async () => {
      throw error;
    }),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端 ID");
  fireEvent.change(screen.getByLabelText("客户端 ID"), {
    target: { value: "my-draft" },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await screen.findByRole("alert");
  expect(screen.getByLabelText("客户端 ID")).toHaveValue("my-draft");
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
  await screen.findByRole("alertdialog");
  fireEvent.click(screen.getByRole("button", { name: "取消" }));
  expect(a.load).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("客户端 ID")).toHaveValue("my-draft");
});
it("validates callbacks before any write and never sends a secret to the connectivity test", async () => {
  const a = actions();
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端 ID");
  fireEvent.change(screen.getByLabelText("回调地址"), {
    target: { value: "https://api.test/api/settings/auth" },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await screen.findByText(
    "请使用独立回调路径，不含参数或编码，不占用 API／静态资源路径",
  );
  expect(a.save).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("客户端密钥"), {
    target: { value: "example-secret" },
  });
  fireEvent.click(screen.getByRole("button", { name: "测试连接" }));
  await screen.findByText("发现文档可用");
  expect(vi.mocked(a.test).mock.calls[0][0]).not.toHaveProperty("clientSecret");
  expect(a.save).not.toHaveBeenCalled();
});
it("disables settings without a recovery password and warns about memory storage", async () => {
  const a = actions({
    load: vi.fn(async () => ({
      ...view,
      passwordRecoveryEnabled: false,
      persistent: false,
    })),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端 ID");
  expect(screen.getByLabelText("客户端 ID")).toBeDisabled();
  expect(screen.getByText(/重启会丢失配置/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
});
it("preserves a failed-save draft and does not automatically retry", async () => {
  const a = actions({
    save: vi.fn(async () => {
      throw new Error("保存失败");
    }),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端密钥");
  await userEvent.type(
    screen.getByLabelText("客户端密钥"),
    "example-new-secret",
  );
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await screen.findByText("保存失败");
  expect(screen.getByLabelText("客户端密钥")).toHaveValue("example-new-secret");
  expect(a.save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "保存" })).toBeEnabled();
});
it("rejects a partial response instead of inferring defaults", async () => {
  const a = actions({
    load: vi.fn(async () => ({ enabled: true }) as AuthenticationSettingsView),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByRole("alert");
  expect(screen.queryByLabelText("客户端密钥")).not.toBeInTheDocument();
});

it("discards a hidden clear-secret choice when authentication is re-enabled", async () => {
  const a = actions();
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("客户端 ID");
  fireEvent.click(screen.getByLabelText("清除已保存的密钥"));
  fireEvent.click(screen.getByLabelText("启用统一认证"));
  expect(screen.queryByLabelText("清除已保存的密钥")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await waitFor(() => expect(a.save).toHaveBeenCalledTimes(1));
  expect(vi.mocked(a.save).mock.calls[0][0]).toMatchObject({ enabled: true });
  expect(vi.mocked(a.save).mock.calls[0][0]).not.toHaveProperty(
    "clearClientSecret",
  );
});

it("saves exact edited scopes, nested mappings, PKCE and a custom callback", async () => {
  const a = actions();
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("授权范围");
  fireEvent.change(screen.getByLabelText("授权范围"), {
    target: { value: "profile custom:read" },
  });
  fireEvent.change(screen.getByLabelText("回调地址"), {
    target: { value: "https://api.test/sign-in/app-return" },
  });
  fireEvent.click(screen.getByText("高级配置"));
  for (const [label, value] of [
    ["用户 ID 字段", "user.id"],
    ["用户名字段", "user.login"],
    ["显示名称字段", "user.name"],
    ["邮箱字段", "user.email"],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  await userEvent.click(screen.getByLabelText("PKCE"));
  await userEvent.click(
    await screen.findByRole("option", { name: "关闭 PKCE" }),
  );
  expect(screen.getByText(/授权码保护会减弱/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await waitFor(() => expect(a.save).toHaveBeenCalledTimes(1));
  expect(vi.mocked(a.save).mock.calls[0][0]).toMatchObject({
    scopes: "profile custom:read",
    pkceMethod: "none",
    redirectUrl: "https://api.test/sign-in/app-return",
    userIdField: "user.id",
    usernameField: "user.login",
    displayNameField: "user.name",
    emailField: "user.email",
  });
});
it("reveals invalid advanced fields before focusing and retains their draft", async () => {
  const a = actions();
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("授权范围");
  fireEvent.change(screen.getByLabelText("用户 ID 字段"), {
    target: { value: "user..id" },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await screen.findByText("请输入字段名或点分路径，如 user.id");
  expect(screen.getByRole("button", { name: "高级配置" })).toHaveAttribute(
    "aria-expanded", "true",
  );
  expect(screen.getByLabelText("用户 ID 字段")).toHaveFocus();
  expect(a.save).not.toHaveBeenCalled();
});
it.each(["", 'profile bad"scope', "profile bad\\scope"])(
  "rejects invalid scopes %s before saving",
  async (scopes) => {
    const a = actions();
    render(<AuthenticationSettings actions={a} />);
    await screen.findByLabelText("授权范围");
    fireEvent.change(screen.getByLabelText("授权范围"), {
      target: { value: scopes },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    await screen.findByText("请填写有效授权范围，以空格分隔（最多 64 个）");
    expect(a.save).not.toHaveBeenCalled();
  },
);
it.each([
  "https://api.test/healthz",
  "https://api.test/oauth/%63allback",
  "https://api.test/a/../return",
  "https://api.test/return?",
  "https://api.test/return#",
])(
  "rejects reserved or normalized callback aliases %s",
  async (redirectUrl) => {
    const a = actions();
    render(<AuthenticationSettings actions={a} />);
    await screen.findByLabelText("回调地址");
    fireEvent.change(screen.getByLabelText("回调地址"), {
      target: { value: redirectUrl },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存" }));
    await screen.findByText(
      "请使用独立回调路径，不含参数或编码，不占用 API／静态资源路径",
    );
    expect(a.save).not.toHaveBeenCalled();
  },
);
it("probes the selected scopes and PKCE without secret and displays capability warnings", async () => {
  const a = actions({
    test: vi.fn(async () => ({
      issuer: "https://identity.example.test",
      avatarSupported: true,
      ssoSupported: true,
      message: "仅检查发现文档",
      warnings: ["该范围未声明"],
    })),
  });
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("授权范围");
  fireEvent.change(screen.getByLabelText("授权范围"), {
    target: { value: "profile custom:read" },
  });
  fireEvent.click(screen.getByRole("button", { name: "测试连接" }));
  await screen.findByText("该范围未声明");
  expect(a.test).toHaveBeenCalledWith(
    expect.objectContaining({
      scopes: "profile custom:read",
      pkceMethod: "s256",
      userIdField: "sub",
    }),
  );
  expect(vi.mocked(a.test).mock.calls[0][0]).not.toHaveProperty("clientSecret");
});


it("animates a mounted advanced panel with keyboard access and preserves its fields", async () => {
  const a = actions();
  const user = userEvent.setup();
  const { container } = render(<AuthenticationSettings actions={a} />);
  const toggle = await screen.findByRole("button", { name: "高级配置" });
  const panel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  expect(toggle).toHaveAttribute("type", "button");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(panel).toHaveAttribute("inert");
  expect(panel).toHaveAttribute("aria-hidden", "true");
  expect(
    container.querySelector(".ui-authentication-advanced-inner"),
  ).toBeInTheDocument();

  toggle.focus();
  await user.keyboard("{Enter}");
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(panel).not.toHaveAttribute("inert");
  expect(panel).not.toHaveAttribute("aria-hidden");
  const mapping = screen.getByLabelText("用户 ID 字段");
  await user.clear(mapping);
  await user.type(mapping, "user.id");
  toggle.focus();
  await user.keyboard(" ");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(panel).toHaveAttribute("inert");
  expect(mapping).toHaveValue("user.id");
  await user.keyboard(" ");
  expect(screen.getByLabelText("用户 ID 字段")).toBe(mapping);
  expect(mapping).toHaveValue("user.id");
  expect(a.save).not.toHaveBeenCalled();
});

it("reveals a collapsed invalid mapping before focusing it during connection testing", async () => {
  const a = actions();
  render(<AuthenticationSettings actions={a} />);
  await screen.findByLabelText("授权范围");
  fireEvent.change(screen.getByLabelText("邮箱字段"), {
    target: { value: "user..email" },
  });
  fireEvent.click(screen.getByRole("button", { name: "测试连接" }));
  expect(screen.getByRole("button", { name: "高级配置" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  expect(screen.getByLabelText("邮箱字段")).toHaveFocus();
  expect(a.test).not.toHaveBeenCalled();
});
