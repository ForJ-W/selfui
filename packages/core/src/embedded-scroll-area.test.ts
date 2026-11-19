import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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
    expect(parseFloat(thumb.style.height)).toBeCloseTo(400 / 3);
    thumb.dispatchEvent(pointer(dom, "pointerdown", 0));
    thumb.dispatchEvent(pointer(dom, "pointermove", 400));
    thumb.dispatchEvent(pointer(dom, "pointerup", 400));
    expect(root.scrollTop).toBe(800);
    expect(parseFloat(thumb.style.transform.split(",")[1])).toBeCloseTo(800 / 3);
    root.scrollTop = 200;
    root.ownerDocument.dispatchEvent(new dom.window.Event("scroll"));
    expect(root.scrollTop).toBe(200);
    expect(parseFloat(thumb.style.transform.split(",")[1])).toBeCloseTo(200 / 3);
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
    expect(parseFloat(thumb.style.height)).toBeCloseTo(100);
  });

  it("shares edge-origin paint without widening the hit box or importing frame assets", () => {
    const readStyle = (file: string) =>
      readFileSync(resolve("packages/core/src", file), "utf8").replace(
        /\r\n?/g,
        "\n",
      );
    const thumbStyles = readStyle("scrollbar-thumb.css");
    expect(readStyle("styles.css")).toContain('@import "./scrollbar-thumb.css";');
    expect(styles).toContain(thumbStyles);
    expect(styles).not.toMatch(/@import|url\s*\(/);
    expect(thumbStyles).toContain("--_scrollbar-origin: right center;");
    expect(thumbStyles).toContain("--_scrollbar-origin: center bottom;");
    expect(thumbStyles).toMatch(
      /radial-gradient\(\s*ellipse farthest-side at var\(--_scrollbar-origin\),\s*currentColor 12%,\s*transparent\s*\)/,
    );
    expect(thumbStyles).toMatch(/::before \{[^}]*pointer-events: none;/s);
    expect(thumbStyles).toContain("top: 0;\n  right: 0;\n  width: 6px;");
    expect(thumbStyles).toContain("bottom: 0;\n  left: 0;\n  height: 6px;");
  });

  it("keeps an accessible static/forced-colors fallback and reduced motion", () => {
    expect(styles).toContain("scrollbar-width: thin");
    expect(styles).toContain("forced-colors: active");
    expect(styles).toContain("prefers-reduced-motion: reduce");
  });
  it("uses one bounded geometry calculation for both adapters", () => {
    const single = scrollMetrics(400, 1200, false, 800);
    expect(single.maximum).toBe(800);
    expect(single.offset).toBeCloseTo(single.travel);
    expect(single.size + single.offset).toBeCloseTo(400);
    expect(scrollMetrics(400, 800, true, 400)).toEqual({
      maximum: 400,
      size: 196,
      travel: 196,
      offset: 196,
    });
    expect(scrollMetrics(10, 1200, true, 2)).toEqual({
      maximum: 1190,
      size: 2,
      travel: 0,
      offset: 0,
    });
    expect(scrollMetrics(6, 1200, true, -5)).toEqual({
      maximum: 1194,
      size: 0,
      travel: 0,
      offset: 0,
    });
    expect(scrollMetrics(400, 400, false, 900).offset).toBe(0);
  });
});
