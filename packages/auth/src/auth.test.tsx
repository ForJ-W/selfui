import type { FormEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Button, ErrorNotice, Field } from "@selfui/core";
import { AuthError, AuthLayout, AuthProgress, PasswordInput } from "./auth";

it("renders one accessible login heading and accepts host styling", () => {
  render(
    <AuthLayout
      name="Example"
      logo="/logo.svg"
      title="登录"
      className="host-login"
    >
      <p>表单</p>
    </AuthLayout>,
  );
  expect(screen.getAllByRole("heading", { name: "登录" })).toHaveLength(1);
  expect(screen.getByRole("main")).toHaveClass("sf-login", "host-login");
  expect(screen.getByRole("region", { name: "登录" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "密码登录" })).toBeNull();
});

it("toggles password visibility with keyboard without submitting or losing input", async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  const user = userEvent.setup();
  render(
    <form onSubmit={onSubmit}>
      <Field label="密码" htmlFor="password">
        <PasswordInput id="password" name="password" />
      </Field>
      <Button type="submit">登录</Button>
    </form>,
  );
  await user.type(screen.getByLabelText("密码"), "TestOnly123");
  await user.tab();
  expect(screen.getByRole("button", { name: "显示密码" })).toHaveFocus();
  await user.keyboard(" ");
  expect(screen.getByLabelText("密码")).toHaveAttribute("type", "text");
  expect(screen.getByLabelText("密码")).toHaveValue("TestOnly123");
  expect(onSubmit).not.toHaveBeenCalled();
  await user.keyboard(" ");
  expect(screen.getByLabelText("密码")).toHaveAttribute("type", "password");
});

it("masks and disables a visible password during submission", async () => {
  const user = userEvent.setup();
  const view = render(
    <PasswordInput aria-label="密码" defaultValue="TestOnly123" />,
  );
  await user.click(screen.getByRole("button", { name: "显示密码" }));
  view.rerender(
    <PasswordInput aria-label="密码" defaultValue="TestOnly123" disabled />,
  );
  expect(screen.getByLabelText("密码")).toHaveAttribute("type", "password");
  expect(screen.getByRole("button", { name: "显示密码" })).toBeDisabled();
});

it("announces auth progress without exposing an input form", () => {
  const onLocal = vi.fn();
  render(
    <AuthLayout name="Example" logo="/logo.svg" title="登录中">
      <AuthProgress label="登录中" onLocal={onLocal} />
    </AuthLayout>,
  );
  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(screen.getByRole("status")).toHaveTextContent("登录中");
  const dots = screen
    .getByRole("status")
    .querySelector(".sf-auth-progress-dots");
  expect(dots).toHaveAttribute("aria-hidden", "true");
  expect(dots?.children).toHaveLength(3);
  expect(screen.getByRole("status").querySelector("svg")).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("button", { name: "密码登录" })).toHaveAttribute(
    "type",
    "button",
  );
});

it("keeps login errors inside the card with keyboard-operable retry", async () => {
  const onRetry = vi.fn();
  const user = userEvent.setup();
  render(
    <AuthLayout name="Example" logo="/logo.svg" title="登录">
      <ErrorNotice message="服务暂不可用，请重试。" onRetry={onRetry} />
    </AuthLayout>,
  );
  const card = screen.getByRole("region", { name: "登录" });
  const alert = screen.getByRole("alert");
  const retry = screen.getByRole("button", { name: "重试" });
  expect(card).toContainElement(alert);
  expect(alert.querySelector(".ui-error-action")).toContainElement(retry);
  expect(screen.getAllByRole("heading", { name: "登录" })).toHaveLength(1);
  expect(card.querySelector("form")).toBeNull();
  await user.tab();
  expect(retry).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it("offers explicit keyboard-operable password recovery", async () => {
  const password = vi.fn();
  const retry = vi.fn();
  const user = userEvent.setup();
  render(
    <AuthLayout name="Example" logo="/logo.svg" title="登录">
      <AuthError
        message="单点会话服务暂不可用"
        onRetry={retry}
        onPasswordLogin={password}
      />
    </AuthLayout>,
  );
  const alert = screen.getByRole("alert");
  const local = screen.getByRole("button", { name: "密码登录" });
  const retryButton = screen.getByRole("button", { name: "重试" });
  const actions = local.closest(".sf-auth-error-actions");
  expect(alert).not.toContainElement(local);
  expect(alert).not.toContainElement(retryButton);
  expect(alert.querySelector(".ui-error-action")).toBeNull();
  expect(actions).toContainElement(retryButton);
  expect(local).toHaveClass("ui-button-primary");
  expect(retryButton).toHaveClass("ui-button-ghost");
  expect(local.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  expect(retryButton.querySelector("svg")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await user.tab();
  expect(local).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(password).toHaveBeenCalledTimes(1);
  await user.tab();
  expect(retryButton).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(retry).toHaveBeenCalledTimes(1);
});

it("does not invent password recovery when setup capabilities are unknown", () => {
  render(<AuthError message="无法连接服务" onRetry={() => {}} />);
  expect(screen.getByRole("button", { name: "重试" })).toHaveClass(
    "ui-button-secondary",
  );
  expect(screen.queryByRole("button", { name: "密码登录" })).toBeNull();
  expect(screen.getByRole("alert").querySelector("button")).toBeNull();
});

it("supports a static layout, host tools, description and busy state without owning theme state", () => {
  const view = render(<AuthLayout name="Example" logo="/logo.svg" title="初始化" plain busy
    description="创建第一个账户" tools={<Button aria-label="主题">主题</Button>}><p>表单</p></AuthLayout>);
  expect(screen.getByRole("main")).toHaveAttribute("data-plain", "true");
  expect(view.container.querySelector(".sf-login-art")).toBeNull();
  expect(view.container.querySelector("section")).toHaveAttribute("aria-busy", "true");
  expect(screen.getByText("创建第一个账户")).toBeVisible();
  expect(screen.getByRole("button", {name:"主题"})).toBeVisible();
});
