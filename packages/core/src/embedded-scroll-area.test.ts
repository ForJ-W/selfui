import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error jsdom is a test-only dependency without bundled types.
import { JSDOM } from "jsdom";
import {
  embeddedScrollAreaScript as script,
  embeddedScrollAreaStyles as styles,
} from "./embedded-scroll-area";
import { scrollMetrics } from "./scroll-metrics";
const documents: Array<{ window: Window & { close(): void } }> = [];
afterEach(() => {
  for (const dom of documents.splice(0)) dom.window.close();
});

function scrollingPage(width = 600, height = 1200) {
  // Only checked-in chrome is executed here, never model/user-supplied HTML.
  const dom = new JSDOM("<!doctype html><body><main>内容</main></body>", {
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  documents.push(dom);
  const root = dom.window.document.documentElement as HTMLElement;
  const size = { width, height };
  Object.defineProperty(dom.window.document, "scrollingElement", {
    value: root,
  });
  Object.defineProperties(root, {
    clientWidth: { get: () => 600 },
    clientHeight: { get: () => 400 },
    scrollWidth: { get: () => size.width },
    scrollHeight: { get: () => size.height },
  });
  dom.window.eval(script);
  return { dom, root, size };
}

function pointer(
  dom: ReturnType<typeof scrollingPage>["dom"],
  type: string,
  coordinate: number,
) {
  const event = new dom.window.MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    clientX: coordinate,
    clientY: coordinate,
  });
  Object.defineProperty(event, "pointerId", { value: 1 });
  return event;
}

describe("embedded shared scroll area", () => {
  it("uses draggable six-pixel overlay chrome while leaving the page scrollable", () => {
    const { dom, root } = scrollingPage();
    const rail = root.querySelector<HTMLElement>(
      "[data-preview-scrollbar-rail]",
    )!;
    const thumb = rail.querySelector<HTMLElement>(
      '[data-preview-scrollbar-thumb="y"]',
    )!;
    expect(rail).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("data-preview-scrollbars");
    expect(thumb.style.display).toBe("block");
    expect(parseFloat(thumb.style.height)).toBeCloseTo(132);
    thumb.dispatchEvent(pointer(dom, "pointerdown", 0));
    thumb.dispatchEvent(pointer(dom, "pointermove", 264));
    thumb.dispatchEvent(pointer(dom, "pointerup", 264));
    expect(root.scrollTop).toBe(800);
    expect(thumb.style.transform).toContain("264px");
    root.scrollTop = 200;
    root.ownerDocument.dispatchEvent(new dom.window.Event("scroll"));
    expect(root.scrollTop).toBe(200);
    expect(thumb.style.transform).toContain("66px");
  });

  it("does not show a scrollbar when content fits", () => {
    const { root } = scrollingPage(600, 400);
    for (const thumb of root.querySelectorAll<HTMLElement>(
      "[data-preview-scrollbar-thumb]",
    )) {
      expect(thumb.style.display).toBe("none");
    }
  });

  it("handles horizontal overflow without blocking vertical scrolling", () => {
    const { dom, root } = scrollingPage(1800, 400);
    const thumb = root.querySelector<HTMLElement>(
      '[data-preview-scrollbar-thumb="x"]',
    )!;
    expect(thumb.style.display).toBe("block");
    thumb.dispatchEvent(pointer(dom, "pointerdown", 0));
    thumb.dispatchEvent(pointer(dom, "pointermove", 1000));
    thumb.dispatchEvent(pointer(dom, "pointerup", 1000));
    expect(root.scrollLeft).toBe(1200);
    expect(root.scrollTop).toBe(0);
  });

  it("updates geometry after content and viewport changes", async () => {
    const { dom, root, size } = scrollingPage(600, 400);
    size.height = 1600;
    root.ownerDocument.body.append(root.ownerDocument.createElement("p"));
    dom.window.dispatchEvent(new dom.window.Event("resize"));
    await new Promise<void>((resolve) =>
      dom.window.requestAnimationFrame(() => resolve()),
    );
    const thumb = root.querySelector<HTMLElement>(
      '[data-preview-scrollbar-thumb="y"]',
    )!;
    expect(thumb.style.display).toBe("block");
    expect(parseFloat(thumb.style.height)).toBeCloseTo(99);
  });
  it("keeps an accessible static/forced-colors fallback and reduced motion", () => {
    expect(styles).toContain("scrollbar-width: thin");
    expect(styles).toContain("forced-colors: active");
    expect(styles).toContain("prefers-reduced-motion: reduce");
  });
  it("uses one bounded geometry calculation for both adapters", () => {
    expect(scrollMetrics(400, 1200, false, 800)).toEqual({
      maximum: 800,
      size: 132,
      travel: 264,
      offset: 264,
    });
    expect(scrollMetrics(10, 1200, true, -5)).toEqual({
      maximum: 1190,
      size: 0,
      travel: 0,
      offset: 0,
    });
    expect(scrollMetrics(400, 400, false, 900).offset).toBe(0);
  });
});
