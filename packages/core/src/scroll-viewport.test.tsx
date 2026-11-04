import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollArea } from "./scroll-area";
import { measureScrollViewport } from "./scroll-viewport";

afterEach(() => vi.unstubAllGlobals());

function nativeViewport() {
  const area = document.createElement("div");
  const rail = document.createElement("span");
  area.append(rail);
  let top = 5642;
  let left = 700;
  Object.defineProperties(area, {
    clientHeight: { configurable: true, get: () => 358 },
    clientWidth: { get: () => 500 },
    scrollHeight: { get: () => {
      if (rail.style.display !== "none") return 6000;
      top = 0;
      return 358;
    } },
    scrollWidth: { get: () => {
      if (rail.style.display !== "none") return 1200;
      left = 0;
      return 500;
    } },
    scrollTop: { get: () => top },
    scrollLeft: { get: () => left },
  });
  return { area, rail };
}

describe("overlay-independent native scroll extent", () => {
  it("removes both phantom extents and reads the browser-clamped offsets", () => {
    const { area, rail } = nativeViewport();
    rail.style.transform = "translate3d(700px, 5642px, 0)";
    expect(measureScrollViewport(area, rail)).toEqual({
      clientHeight: 358, clientWidth: 500, scrollHeight: 358,
      scrollWidth: 500, scrollTop: 0, scrollLeft: 0,
    });
    expect(rail.style.display).toBe("");
    expect(rail.style.transform).toBe("translate3d(700px, 5642px, 0)");
  });

  it("does not write scroll offsets or reset a valid position", () => {
    const area = document.createElement("div"), rail = document.createElement("span");
    const write = vi.fn();
    Object.defineProperties(area, {
      clientHeight: { value: 400 }, clientWidth: { value: 600 },
      scrollHeight: { value: 2000 }, scrollWidth: { value: 1200 },
      scrollTop: { get: () => 120, set: write },
      scrollLeft: { get: () => 80, set: write },
    });
    expect(measureScrollViewport(area, rail)).toMatchObject({ scrollTop: 120, scrollLeft: 80 });
    expect(write).not.toHaveBeenCalled();
  });

  it("restores the exact inline display and priority even after a failed measurement", () => {
    const { area, rail } = nativeViewport();
    rail.style.setProperty("display", "block", "important");
    Object.defineProperty(area, "clientHeight", { configurable: true, get: () => { throw new Error("detached measurement"); } });
    expect(() => measureScrollViewport(area, rail)).toThrow("detached measurement");
    expect(rail.style.display).toBe("block");
    expect(rail.style.getPropertyPriority("display")).toBe("important");
  });

  it("recomputes after content-only resize and releases replaced observation targets", async () => {
    const instances: Array<{ callback: () => void; observe: ReturnType<typeof vi.fn>; unobserve: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }> = [];
    class ResizeObserverFixture {
      observe = vi.fn(); unobserve = vi.fn(); disconnect = vi.fn();
      constructor(readonly callback: () => void) { instances.push(this); }
    }
    vi.stubGlobal("ResizeObserver", ResizeObserverFixture);
    const view = render(<ScrollArea><div data-testid="content">long</div></ScrollArea>);
    const area = view.container.firstElementChild as HTMLElement;
    const content = view.getByTestId("content");
    let height = 2000;
    Object.defineProperties(area, { clientHeight: { value: 400 }, clientWidth: { value: 600 }, scrollHeight: { get: () => height }, scrollWidth: { value: 600 } });
    const observer = instances[0];
    expect(observer.observe).toHaveBeenCalledWith(area);
    expect(observer.observe).toHaveBeenCalledWith(content);
    expect(observer.observe).not.toHaveBeenCalledWith(area.querySelector(".ui-scroll-area-rail"));
    act(() => observer.callback());
    await waitFor(() => expect(area).toHaveAttribute("data-overflow-y"));
    height = 200;
    act(() => observer.callback());
    await waitFor(() => expect(area).not.toHaveAttribute("data-overflow-y"));
    view.rerender(<ScrollArea><section data-testid="replacement">short</section></ScrollArea>);
    await waitFor(() => expect(observer.unobserve).toHaveBeenCalledWith(content));
    expect(observer.observe).toHaveBeenCalledWith(view.getByTestId("replacement"));
    view.unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });
});
