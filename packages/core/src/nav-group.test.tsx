import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavGroup } from "./nav-group";

describe("NavGroup", () => {
  it("keeps the label a link and the disclosure a separate button", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(
      <NavGroup
        label="基础组件"
        meta="@selfui/core"
        count={41}
        href="#/components/core"
        current
        onNavigate={onNavigate}
      >
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    const link = screen.getByRole("link", { name: /基础组件/ });
    expect(link).toHaveAttribute("href", "#/components/core");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("@selfui/core")).toBeInTheDocument();
    expect(screen.getByText("41")).toBeInTheDocument();

    await user.click(link);
    expect(onNavigate).toHaveBeenCalledTimes(1);

    const toggle = screen.getByRole("button", { name: "展开 基础组件" });
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "收起 基础组件" })).toBe(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("announces the panel it controls and starts expanded when asked", () => {
    render(
      <NavGroup label="账户中心" defaultExpanded>
        <a href="#/docs/account-settings">AccountSettings</a>
      </NavGroup>,
    );

    const toggle = screen.getByRole("button", { name: "收起 账户中心" });
    const panel = document.getElementById(
      toggle.getAttribute("aria-controls") as string,
    );
    expect(panel).not.toBeNull();
    expect(panel).toContainElement(
      screen.getByRole("link", { name: "AccountSettings" }),
    );
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("waits for the host when the expansion is controlled", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <NavGroup
        label="组件"
        expanded={false}
        onExpandedChange={onExpandedChange}
      >
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    const toggle = screen.getByRole("button", { name: "展开 组件" });
    await user.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("moves focus to the toggle when a link inside is hidden by the collapse", async () => {
    const user = userEvent.setup();
    render(
      <NavGroup label="基础组件" defaultExpanded>
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    const inner = screen.getByRole("link", { name: "Button" });
    inner.focus();
    await user.click(screen.getByRole("button", { name: "收起 基础组件" }));
    expect(screen.getByRole("button", { name: "展开 基础组件" })).toHaveFocus();
  });

  it("renders a plain header when the group has no page of its own", () => {
    render(
      <NavGroup label="工作区" count={3}>
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );
    expect(screen.queryByRole("link", { name: /工作区/ })).toBeNull();
    expect(screen.getByRole("button", { name: "展开 工作区" })).toBeInTheDocument();
  });
});
