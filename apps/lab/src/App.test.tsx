import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "./App";

it("navigates between neutral component package demos", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "产品中立的基础组件" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /应用模式/ }));
  expect(
    await screen.findByRole("heading", { name: "应用外壳与结构化弹层" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /认证展示/ }));
  expect(
    await screen.findByText(
      "这里没有 OAuth 会话、重定向或本地存储逻辑；宿主负责认证运行时。",
    ),
  ).toBeInTheDocument();
  expect(screen.getByRole("main")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /认证设置/ }));
  expect(
    await screen.findByRole("heading", { name: "统一认证配置" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /账户展示/ }));
  expect(
    await screen.findByRole("heading", { name: "账户" }),
  ).toBeInTheDocument();
});
