import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Tabs } from "./index";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("remeasures optional actions without replacing the tablist, losing focus, or resetting panel state", () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
    },
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const width = this.matches(".ui-tab")
        ? this.closest(".ui-tabs-bar")
          ? 80
          : 120
        : 0;
      return new DOMRect(0, 0, width, 28);
    },
  );
  const example = (actions: boolean) => (
    <Tabs
      value="diff"
      onValueChange={() => {}}
      tabs={[{ value: "diff", label: "差异" }]}
      actions={actions ? <button type="button">复制</button> : undefined}
    >
      <input aria-label="草稿" defaultValue="" />
    </Tabs>
  );
  const { container, rerender } = render(example(false));
  const initialList = screen.getByRole("tablist");
  const panel = screen.getByRole("tabpanel");
  const draft = screen.getByLabelText("草稿");
  fireEvent.change(draft, { target: { value: "keep draft" } });
  expect(observe).toHaveBeenLastCalledWith(initialList);
  expect(container.querySelector(".ui-tabs-indicator")).toHaveStyle({
    width: "120px",
  });

  const tab = screen.getByRole("tab", { name: "差异" });
  act(() => tab.focus());
  expect(tab).toHaveFocus();
  rerender(example(true));
  const withActions = screen.getByRole("tablist");
  expect(withActions).toBe(initialList);
  expect(tab).toHaveFocus();
  expect(disconnect).toHaveBeenCalledOnce();
  expect(observe).toHaveBeenLastCalledWith(withActions);
  expect(container.querySelector(".ui-tabs-indicator")).toHaveStyle({
    width: "80px",
  });
  expect(screen.getByRole("tabpanel")).toBe(panel);
  expect(screen.getByLabelText("草稿")).toBe(draft);
  expect(draft).toHaveValue("keep draft");

  rerender(example(false));
  expect(tab).toHaveFocus();
  expect(screen.getByRole("tablist")).toBe(initialList);
  expect(disconnect).toHaveBeenCalledTimes(2);
  expect(observe).toHaveBeenLastCalledWith(screen.getByRole("tablist"));
  expect(container.querySelector(".ui-tabs-indicator")).toHaveStyle({
    width: "120px",
  });
  expect(screen.getByRole("tabpanel")).toBe(panel);
  expect(draft).toHaveValue("keep draft");
});
