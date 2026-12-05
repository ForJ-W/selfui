import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
if (typeof window !== "undefined") {
  afterEach(cleanup);

  // jsdom has no pointer capture/layout; exercise the real Radix event paths.
  if (!window.PointerEvent)
    window.PointerEvent = MouseEvent as typeof PointerEvent;
  for (const name of [
    "hasPointerCapture",
    "setPointerCapture",
    "releasePointerCapture",
    "scrollIntoView",
  ] as const) {
    if (!HTMLElement.prototype[name])
      Object.defineProperty(HTMLElement.prototype, name, {
        configurable: true,
        value: name === "hasPointerCapture" ? () => false : () => {},
      });
  }
}

if (typeof window !== "undefined" && !window.IntersectionObserver) {
  class TestIntersectionObserver implements IntersectionObserver {
    readonly root = null; readonly rootMargin = ""; readonly scrollMargin = ""; readonly thresholds = [0];
    constructor(private callback: IntersectionObserverCallback) {}
    disconnect() {} observe(target: Element) { this.callback([{ isIntersecting: false, target } as IntersectionObserverEntry], this); }
    takeRecords() { return []; } unobserve() {}
  }
  window.IntersectionObserver = TestIntersectionObserver;
}
