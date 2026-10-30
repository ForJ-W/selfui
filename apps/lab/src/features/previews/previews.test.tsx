import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ToastProvider } from "@selfui/core";
import { componentDocs } from "../../docs";
import { LivePreview } from ".";
import { previewControls } from "./playground";

beforeEach(() => {
  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    value: vi.fn(),
  });
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockReturnValue({
      matches: false,
      media: "(min-width: 900px)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

it("renders a non-empty live preview for every documented capability", () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  for (const doc of componentDocs) {
    const view = render(
      <ToastProvider>
        <LivePreview id={doc.id} />
      </ToastProvider>,
    );

    expect(view.container.innerHTML, `${doc.name} preview`).not.toBe("");
    view.unmount();
  }

  expect(consoleError).not.toHaveBeenCalled();
});

it("offers dynamic controls for every documented capability", () => {
  for (const doc of componentDocs) {
    expect(
      previewControls[doc.id]?.length ?? 0,
      `${doc.name} preview controls`,
    ).toBeGreaterThan(0);
  }
});

it("offers live size adjustment for every visual core control", () => {
  for (const id of [
    "button",
    "input",
    "select",
    "checkbox",
    "switch",
    "badge",
    "search-field",
    "toolbar",
    "empty-state",
    "loading-rows",
    "page-header",
    "pagination",
    "error-notice",
    "tabs",
    "key-value",
    "copy-value",
    "tag",
    "avatar",
    "card",
    "resource-list",
    "statistic",
    "timeline",
    "progress",
    "meter",
    "code-block",
    "checkbox-field",
    "checkbox-group",
  ]) {
    expect(
      previewControls[id]?.some((control) => control.key === "size"),
      `${id} size control`,
    ).toBe(true);
  }
});
it("removes interactive Tag examples independently and restores them", async () => {
  const user = userEvent.setup();
  render(
    <ToastProvider>
      <LivePreview id="tag" />
    </ToastProvider>,
  );

  await user.click(screen.getByRole("button", { name: "移除 设计系统" }));
  expect(screen.queryByText("设计系统")).not.toBeInTheDocument();
  expect(screen.getByText("前端")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "移除前端" }));
  expect(screen.queryByText("前端")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "恢复标签" }));
  expect(screen.getByText("设计系统")).toBeInTheDocument();
  expect(screen.getByText("前端")).toBeInTheDocument();
});
