import { useEffect } from "react";

export const previewScrollChannel = "selfui.lab.preview-scroll.v1";
const maxDelta = 5000;

export type PreviewScrollMessage = {
  channel: typeof previewScrollChannel;
  type: "scroll";
  deltaX: number;
  deltaY: number;
};

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function clampDelta(value: number) {
  return Math.max(-maxDelta, Math.min(maxDelta, value));
}

/** Read only the bounded, same-origin scroll delta used by the Lab bridge. */
export function readPreviewScrollMessage(
  data: unknown,
): { deltaX: number; deltaY: number } | null {
  if (!data || typeof data !== "object") return null;
  const message = data as Record<string, unknown>;
  if (
    message.channel !== previewScrollChannel ||
    message.type !== "scroll" ||
    !finite(message.deltaX) ||
    !finite(message.deltaY)
  )
    return null;
  return {
    deltaX: clampDelta(message.deltaX),
    deltaY: clampDelta(message.deltaY),
  };
}

function scrollableOverflow(value: string) {
  return value === "auto" || value === "scroll" || value === "overlay";
}

function canScrollAxis(
  element: HTMLElement,
  axis: "x" | "y",
  delta: number,
) {
  if (!delta) return false;
  const style = getComputedStyle(element);
  const overflow = axis === "x" ? style.overflowX : style.overflowY;
  if (!scrollableOverflow(overflow)) {
    // The root scroller can report `visible` while still owning document scroll.
    if (
      element !== document.scrollingElement ||
      overflow === "hidden" ||
      overflow === "clip"
    )
      return false;
  }
  if (axis === "x") {
    const maximum = element.scrollWidth - element.clientWidth;
    return delta > 0
      ? element.scrollLeft < maximum - 0.5
      : element.scrollLeft > 0.5;
  }
  const maximum = element.scrollHeight - element.clientHeight;
  return delta > 0
    ? element.scrollTop < maximum - 0.5
    : element.scrollTop > 0.5;
}

/** Find the nearest local scroller that can still consume this wheel delta. */
export function findScrollableAncestor(
  target: EventTarget | null,
  deltaX: number,
  deltaY: number,
): HTMLElement | null {
  let element =
    target instanceof Element
      ? target
      : target instanceof Document
        ? target.scrollingElement
        : null;
  while (element) {
    if (
      element instanceof HTMLElement &&
      (canScrollAxis(element, "x", deltaX) ||
        canScrollAxis(element, "y", deltaY))
    )
      return element;
    element = element.parentElement;
  }
  const root = document.scrollingElement;
  if (root instanceof HTMLElement && root !== target) {
    if (
      canScrollAxis(root, "x", deltaX) ||
      canScrollAxis(root, "y", deltaY)
    )
      return root;
  }
  return null;
}

/** Respect deliberate containment such as portaled select and modal regions. */
export function hasScrollContainment(target: EventTarget | null) {
  if (document.body.hasAttribute("data-scroll-locked")) return true;
  let element = target instanceof Element ? target : null;
  while (element) {
    const style = getComputedStyle(element);
    if (
      style.overscrollBehavior === "contain" ||
      style.overscrollBehaviorX === "contain" ||
      style.overscrollBehaviorY === "contain"
    )
      return true;
    if (element.getAttribute("aria-modal") === "true") return true;
    element = element.parentElement;
  }
  return false;
}

function consumeAxis(element: HTMLElement, axis: "x" | "y", delta: number) {
  if (!canScrollAxis(element, axis, delta)) return delta;
  const property = axis === "x" ? "scrollLeft" : "scrollTop";
  const size = axis === "x" ? "clientWidth" : "clientHeight";
  const extent = axis === "x" ? "scrollWidth" : "scrollHeight";
  const maximum = Math.max(0, element[extent] - element[size]);
  const before = element[property];
  const next = Math.max(0, Math.min(maximum, before + delta));
  element[property] = next;
  return delta - (next - before);
}

/** Consume a forwarded delta on the iframe's ancestor chain, not its document. */
export function scrollPreviewAncestor(
  start: Element,
  deltaX: number,
  deltaY: number,
) {
  let remainingX = deltaX;
  let remainingY = deltaY;
  let element = start.parentElement;
  while (element) {
    if (element instanceof HTMLElement) {
      if (remainingX) remainingX = consumeAxis(element, "x", remainingX);
      if (remainingY) remainingY = consumeAxis(element, "y", remainingY);
    }
    if (Math.abs(remainingX) < 0.5 && Math.abs(remainingY) < 0.5)
      return true;
    element = element.parentElement;
  }
  return false;
}

function wheelPixels(delta: number, mode: number, viewport: number) {
  if (mode === 1) return delta * 16;
  if (mode === 2) return delta * viewport;
  return delta;
}

/** Bridge only wheel deltas that the iframe itself cannot consume. */
export function usePreviewScrollBridge() {
  useEffect(() => {
    if (window.parent === window) return;
    const forward = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented ||
        !event.cancelable
      )
        return;
      const deltaX = wheelPixels(
        event.deltaX,
        event.deltaMode,
        window.innerWidth,
      );
      const deltaY = wheelPixels(
        event.deltaY,
        event.deltaMode,
        window.innerHeight,
      );
      if (!deltaX && !deltaY) return;
      if (
        hasScrollContainment(event.target) ||
        findScrollableAncestor(event.target, deltaX, deltaY)
      )
        return;
      event.preventDefault();
      window.parent.postMessage(
        {
          channel: previewScrollChannel,
          type: "scroll",
          deltaX,
          deltaY,
        } satisfies PreviewScrollMessage,
        window.location.origin,
      );
    };
    window.addEventListener("wheel", forward, { passive: false });
    return () => window.removeEventListener("wheel", forward);
  }, []);
}
