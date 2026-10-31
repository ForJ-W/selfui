import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavGroup } from "./nav-group";

describe("NavGroup", () => {
  it("opens and closes from the header itself", async () => {
    const user = userEvent.setup();
    render(
      <NavGroup label="基础组件" meta="@selfui/core" count={41}>
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    const head = screen.getByRole("button", { name: /基础组件/ });
    expect(head).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("@selfui/core")).toBeInTheDocument();
    expect(screen.getByText("41")).toBeInTheDocument();

    await user.click(head);
    expect(head).toHaveAttribute("aria-expanded", "true");
    expect(
      document.getElementById(head.getAttribute("aria-controls") as string),
    ).toContainElement(screen.getByRole("link", { name: "Button" }));

    await user.click(head);
    expect(head).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the group's own page as a row inside the panel", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn((event) => event.preventDefault());
    render(
      <NavGroup
        label="基础组件"
        href="#/components/core"
        current
        overviewLabel="查看全部 41 项"
        defaultExpanded
        onNavigate={onNavigate}
      >
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    const overview = screen.getByRole("link", { name: /查看全部 41 项/ });
    expect(overview).toHaveAttribute("href", "#/components/core");
    expect(overview).toHaveAttribute("aria-current", "page");
    await user.click(overview);
    expect(onNavigate).toHaveBeenCalledTimes(1);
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

    const head = screen.getByRole("button", { name: /组件/ });
    await user.click(head);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(head).toHaveAttribute("aria-expanded", "false");
  });

  it("moves focus to the header when a link inside is hidden by the collapse", async () => {
    const user = userEvent.setup();
    render(
      <NavGroup label="基础组件" defaultExpanded>
        <a href="#/docs/button">Button</a>
      </NavGroup>,
    );

    screen.getByRole("link", { name: "Button" }).focus();
    await user.click(screen.getByRole("button", { name: /基础组件/ }));
    expect(screen.getByRole("button", { name: /基础组件/ })).toHaveFocus();
  });
});
