import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavGroup } from "./nav-group";

const coreStyles = readFileSync(resolve("packages/core/src/styles.css"), "utf8");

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

  it("does not reveal a nested collapsed panel when its ancestor is expanded", async () => {
    const user = userEvent.setup();
    const style = document.createElement("style");
    style.textContent = coreStyles;
    document.head.append(style);
    try {
      render(
        <NavGroup label="应用" defaultExpanded>
          <NavGroup label="包含的组件">
            <a href="#/public/components/chat-composer">ChatComposer</a>
          </NavGroup>
        </NavGroup>,
      );
      const nested = screen.getByRole("button", { name: "包含的组件" });
      const panel = document.getElementById(nested.getAttribute("aria-controls")!)!;
      expect(panel).toHaveAttribute("inert");
      expect(getComputedStyle(panel).visibility).toBe("hidden");
      await user.click(nested);
      expect(panel).not.toHaveAttribute("inert");
      expect(getComputedStyle(panel).visibility).toBe("visible");
      expect(screen.getByRole("link", { name: "ChatComposer" })).toBeVisible();
      await user.click(nested);
      expect(getComputedStyle(panel).visibility).toBe("hidden");
      expect(screen.queryByRole("link", { name: "ChatComposer" })).toBeNull();
    } finally {
      style.remove();
    }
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
