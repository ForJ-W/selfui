import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollArea } from "./scroll-area";
import { measureScrollViewport } from "./scroll-viewport";

afterEach(() => vi.unstubAllGlobals());

describe("native scroll viewport measurement", () => {
  it("reads geometry without writing layout or scroll state", () => {
    const viewport = document.createElement("div");
    const write = vi.fn();
    Object.defineProperties(viewport, {
      clientHeight: { value: 400 },
      clientWidth: { value: 600 },
      scrollHeight: { value: 2000 },
      scrollWidth: { value: 1200 },
      scrollTop: { get: () => 120, set: write },
      scrollLeft: { get: () => 80, set: write },
    });
    const setProperty = vi.spyOn(viewport.style, "setProperty");

    expect(measureScrollViewport(viewport)).toEqual({
      clientHeight: 400,
      clientWidth: 600,
      scrollHeight: 2000,
      scrollWidth: 1200,
      scrollTop: 120,
      scrollLeft: 80,
    });
    expect(setProperty).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });

  it("keeps the overlay outside the native scroll viewport", () => {
    const view = render(
      <ScrollArea className="custom-scroll" aria-label="内容">
        <div>可滚动内容</div>
      </ScrollArea>,
    );
    const root = view.container.firstElementChild as HTMLElement;
    const viewport = root.querySelector<HTMLElement>(
      ".ui-scroll-area-viewport",
    )!;
    const rail = root.querySelector<HTMLElement>(".ui-scroll-area-rail")!;
    expect(viewport.parentElement).toBe(root);
    expect(root).toContainElement(rail);
    expect(viewport).not.toContainElement(rail);
    expect(viewport).toHaveAttribute("aria-label", "内容");
    expect(viewport).toHaveAttribute("tabindex", "0");
    expect(root).toHaveClass("custom-scroll");
  });

  it("forwards the viewport ref and scroll event target", () => {
    const ref = createRef<HTMLDivElement>();
    const onScroll = vi.fn();
    let currentTarget: EventTarget | null = null;
    const view = render(
      <ScrollArea
        ref={ref}
        onScroll={(event) => {
          currentTarget = event.currentTarget;
          onScroll();
        }}
      >
        <div>内容</div>
      </ScrollArea>,
    );
    const viewport = view.container.querySelector<HTMLElement>(
      ".ui-scroll-area-viewport",
    )!;
    expect(ref.current).toBe(viewport);
    fireEvent.scroll(viewport);
    expect(onScroll).toHaveBeenCalledOnce();
    expect(currentTarget).toBe(viewport);
  });

  it("drags both flush thumbs using the same travel that positions them", async () => {
    const view = render(
      <ScrollArea axis="both" aria-label="双向滚动">
        <div>内容</div>
      </ScrollArea>,
    );
    const root = view.container.firstElementChild as HTMLElement;
    const viewport = view.getByLabelText("双向滚动");
    Object.defineProperties(viewport, {
      clientWidth: { value: 308 },
      clientHeight: { value: 208 },
      scrollWidth: { value: 616 },
      scrollHeight: { value: 832 },
    });
    await waitFor(() => {
      expect(root).toHaveAttribute("data-overflow-y");
      expect(root).toHaveAttribute("data-overflow-x");
    });
    const vertical = root.querySelector<HTMLElement>(".ui-scroll-area-thumb-y")!;
    const horizontal = root.querySelector<HTMLElement>(".ui-scroll-area-thumb-x")!;
    expect(vertical.style.height).toBe("50px");
    expect(horizontal.style.width).toBe("150px");
    expect(horizontal.style.top).toBe("");

    for (const thumb of [vertical, horizontal]) {
      const capture = vi.fn();
      const release = vi.fn();
      Object.defineProperties(thumb, {
        setPointerCapture: { value: capture },
        hasPointerCapture: { value: () => true },
        releasePointerCapture: { value: release },
      });
      fireEvent.pointerDown(thumb, { pointerId: 1, button: 0 });
      fireEvent.pointerMove(thumb, { pointerId: 1, clientX: 150, clientY: 150 });
      fireEvent.pointerUp(thumb, { pointerId: 1, clientX: 150, clientY: 150 });
      expect(capture).toHaveBeenCalledWith(1);
      expect(release).toHaveBeenCalledWith(1);
    }
    expect(viewport.scrollTop).toBe(624);
    expect(viewport.scrollLeft).toBe(308);
    expect(vertical.style.transform).toBe("translate3d(0, 150px, 0)");
    expect(horizontal.style.transform).toBe("translate3d(150px, 0, 0)");
  });

  it("updates the thumb from cached geometry and tracks replaced content", async () => {
    const instances: Array<{
      callback: () => void;
      observe: ReturnType<typeof vi.fn>;
      unobserve: ReturnType<typeof vi.fn>;
      disconnect: ReturnType<typeof vi.fn>;
    }> = [];
    class ResizeObserverFixture {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(readonly callback: () => void) {
        instances.push(this);
      }
    }
    vi.stubGlobal("ResizeObserver", ResizeObserverFixture);
    const view = render(
      <ScrollArea>
        <div data-testid="content">long</div>
      </ScrollArea>,
    );
    const root = view.container.firstElementChild as HTMLElement;
    const viewport = root.querySelector<HTMLElement>(
      ".ui-scroll-area-viewport",
    )!;
    const rail = root.querySelector<HTMLElement>(".ui-scroll-area-rail")!;
    const thumb = root.querySelector<HTMLElement>(".ui-scroll-area-thumb-y")!;
    const content = view.getByTestId("content");
    let height = 2000;
    const readScrollHeight = vi.fn(() => height);
    Object.defineProperties(viewport, {
      clientHeight: { value: 400 },
      clientWidth: { value: 600 },
      scrollHeight: { configurable: true, get: readScrollHeight },
      scrollWidth: { value: 600 },
      scrollTop: { value: 0, writable: true },
      scrollLeft: { value: 0, writable: true },
    });
    const observer = instances[0];
    expect(observer.observe).toHaveBeenCalledWith(root);
    expect(observer.observe).toHaveBeenCalledWith(viewport);
    expect(observer.observe).toHaveBeenCalledWith(content);
    expect(observer.observe).not.toHaveBeenCalledWith(rail);
    act(() => observer.callback());
    await waitFor(() => expect(root).toHaveAttribute("data-overflow-y"));

    readScrollHeight.mockClear();
    viewport.scrollTop = 800;
    const setProperty = vi.spyOn(rail.style, "setProperty");
    fireEvent.scroll(viewport);
    expect(readScrollHeight).not.toHaveBeenCalled();
    expect(setProperty).not.toHaveBeenCalled();
    expect(thumb.style.transform).not.toBe("translate3d(0, 0px, 0)");

    height = 200;
    act(() => observer.callback());
    await waitFor(() => expect(root).not.toHaveAttribute("data-overflow-y"));
    view.rerender(
      <ScrollArea>
        <section data-testid="replacement">short</section>
      </ScrollArea>,
    );
    await waitFor(() =>
      expect(observer.unobserve).toHaveBeenCalledWith(content),
    );
    expect(observer.observe).toHaveBeenCalledWith(
      view.getByTestId("replacement"),
    );
    view.unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });
});
