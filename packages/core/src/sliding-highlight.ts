import { useLayoutEffect, useRef, useState } from "react";

export type SlidingBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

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
    const measure = () => {
      const target = container.querySelector<HTMLElement>(selector);
      if (!target) {
        setBox(null);
        return;
      }
      // An absolutely positioned highlight is laid out against the padding box,
      // so measure from the inner edge of the border rather than from the card.
      const styles = getComputedStyle(container);
      const borderLeft = Number.parseFloat(styles.borderLeftWidth) || 0;
      const borderTop = Number.parseFloat(styles.borderTopWidth) || 0;
      const origin = container.getBoundingClientRect();
      const active = target.getBoundingClientRect();
      const next = {
        left: active.left - origin.left - borderLeft,
        top: active.top - origin.top - borderTop,
        width: active.width,
        height: active.height,
      };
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
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [activeKey, selector]);

  return { ref, box };
}
