import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AppLoadingScreen from "./AppLoadingScreen";

describe("AppLoadingScreen", () => {
  it("mirrors the public homepage before the App shell arrives", () => {
    const { container } = render(
      <AppLoadingScreen variant="home" label="正在加载官网" />,
    );
    const status = screen.getByRole("status", { name: "正在加载官网" });
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector(".app-loading-home-header")).not.toBeNull();
    expect(container.querySelector(".app-loading-home-hero")).not.toBeNull();
    expect(
      container.querySelector(".app-loading-home-specimen"),
    ).not.toBeNull();
    expect(
      container.querySelector(".app-loading-home-packages"),
    ).not.toBeNull();
    expect(container.querySelector(".app-loading-home-window")).toBeNull();
    expect(container.querySelector(".app-loading-workspace")).toBeNull();
    expect(container.querySelector(".ui-skeleton-row")).toBeNull();
  });

  it("keeps the Studio layout available on its explicit internal route", () => {
    const { container } = render(
      <AppLoadingScreen variant="studio" label="正在加载工作区" />,
    );
    const status = screen.getByRole("status", { name: "正在加载工作区" });
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(
      container.querySelector(".app-loading-studio-header"),
    ).not.toBeNull();
    expect(container.querySelectorAll(".app-loading-pane")).toHaveLength(3);
    expect(container.querySelector(".ui-skeleton-row")).toBeNull();
  });

  it("keeps the documentation shell during a cold docs load", () => {
    const { container } = render(
      <AppLoadingScreen variant="docs" label="正在加载文档" />,
    );
    const status = screen.getByRole("status", { name: "正在加载文档" });
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector(".app-loading-docs-sidebar")).not.toBeNull();
    expect(container.querySelector(".app-loading-docs-main")).not.toBeNull();
    expect(container.querySelectorAll(".app-loading-docs-card")).toHaveLength(
      10,
    );
    expect(container.querySelector(".app-loading-page-hero")).toBeNull();
  });

  it("uses natural content shapes for lazy documentation routes", () => {
    const { container } = render(
      <AppLoadingScreen variant="page" label="正在加载目录" />,
    );
    expect(container.querySelector(".app-loading-page-hero")).not.toBeNull();
    expect(container.querySelectorAll(".app-loading-page-card")).toHaveLength(
      3,
    );
    expect(container.querySelector(".ui-skeleton-row")).toBeNull();
  });

  it("matches the preview shell before the lazy feature has loaded", () => {
    const { container } = render(
      <AppLoadingScreen variant="chat" label="正在加载聊天" />,
    );
    expect(container.querySelector(".app-loading-chat-header")).not.toBeNull();
    expect(
      container.querySelector(".app-loading-chat-composer"),
    ).not.toBeNull();
    expect(container.querySelector(".app-loading-form-card")).toBeNull();
  });
});
