import { useLayoutEffect, useRef, useState } from "react";

export type SlidingBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

function measureOffsetBox(
  container: HTMLElement,
  target: HTMLElement,
): SlidingBox | null {
  if (target.offsetWidth <= 0 || target.offsetHeight <= 0) {
    return null;
  }
  let left = 0;
  let top = 0;
  let node: HTMLElement | null = target;
  while (node && node !== container) {
    left += node.offsetLeft;
    top += node.offsetTop;
    const parent = node.offsetParent as HTMLElement | null;
    if (parent && parent !== container) {
      left += parent.clientLeft;
      top += parent.clientTop;
    }
    node = parent;
  }
  if (node !== container) {
    return null;
  }
  return {
    left,
    top,
    width: target.offsetWidth,
    height: target.offsetHeight,
  };
}

/**
 * Measures the active child of a positioned container so a highlight can glide
 * between the options instead of jumping.
 *
 * Returns a ref for the container and the box the indicator should cover. The
 * measurement repeats whenever the active value changes and whenever the
 * container resizes, so a control that shrinks with the window keeps its
 * highlight on the right button.
 */
export function useSlidingHighlight<T extends HTMLElement>(
  activeKey: string | number | null | undefined,
  selector = '[aria-pressed="true"]',
) {
  const ref = useRef<T | null>(null);
  const [box, setBox] = useState<SlidingBox | null>(null);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    let observedTarget: HTMLElement | null = null;
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure());

    const measure = () => {
      const target = container.querySelector<HTMLElement>(selector);
      if (observer && target !== observedTarget) {
        if (observedTarget) observer.unobserve(observedTarget);
        observedTarget = target;
        if (observedTarget) observer.observe(observedTarget);
      }
      if (!target) {
        setBox(null);
        return;
      }
      const offsetBox = measureOffsetBox(container, target);
      // An absolutely positioned highlight is laid out against the padding box,
      // so measure from the inner edge of the border rather than from the card.
      const styles = getComputedStyle(container);
      const borderLeft = Number.parseFloat(styles.borderLeftWidth) || 0;
      const borderTop = Number.parseFloat(styles.borderTopWidth) || 0;
      const origin = container.getBoundingClientRect();
      const active = target.getBoundingClientRect();
      const rectBox: SlidingBox | null =
        active.width > 0 && active.height > 0
          ? {
              left: active.left - origin.left - borderLeft + container.scrollLeft,
              top: active.top - origin.top - borderTop + container.scrollTop,
              width: active.width,
              height: active.height,
            }
          : null;
      let next: SlidingBox | null = null;
      if (offsetBox && rectBox) {
        const agrees =
          Math.abs(rectBox.left - offsetBox.left) < 1.5 &&
          Math.abs(rectBox.top - offsetBox.top) < 1.5 &&
          Math.abs(rectBox.width - offsetBox.width) < 1.5 &&
          Math.abs(rectBox.height - offsetBox.height) < 1.5;
        next = agrees ? rectBox : offsetBox;
      } else {
        next = offsetBox ?? rectBox;
      }
      if (!next) {
        return;
      }
      setBox((current) =>
        current &&
        current.left === next.left &&
        current.top === next.top &&
        current.width === next.width &&
        current.height === next.height
          ? current
          : next,
      );
    };

    measure();
    observer?.observe(container);
    window.addEventListener("resize", measure);
    const rafId =
      typeof requestAnimationFrame === "function" ? requestAnimationFrame(measure) : null;
    return () => {
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [activeKey, selector]);

  return { ref, box };
}
