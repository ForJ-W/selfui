import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
  type TransitionEvent,
} from "react";

export type CollapseMotionResult<T> = {
  mounted: boolean;
  open: boolean;
  value: T | undefined;
  ref: RefObject<HTMLDivElement | null>;
  onTransitionEnd: (event: TransitionEvent<HTMLDivElement>) => void;
};

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true
  );
}

export function parseMaxCssDurationMs(raw: string): number {
  if (!raw) return 0;
  return raw.split(",").reduce((max, part) => {
    const trimmed = part.trim();
    const numeric = Number.parseFloat(trimmed);
    if (!Number.isFinite(numeric)) return max;
    const ms = trimmed.endsWith("ms") ? numeric : numeric * 1000;
    return Math.max(max, ms);
  }, 0);
}

export function getMaxMotionDurationMs(element: HTMLElement | null): number {
  if (!element || typeof window === "undefined") return 0;
  if (prefersReducedMotion()) return 0;
  const style = window.getComputedStyle(element);
  return Math.max(
    parseMaxCssDurationMs(style.animationDuration),
    parseMaxCssDurationMs(style.transitionDuration),
  );
}

export function isZeroMotionDuration(element: HTMLElement | null): boolean {
  return getMaxMotionDurationMs(element) <= 0;
}

export function isZeroTransitionDuration(element: HTMLElement | null): boolean {
  if (!element || typeof window === "undefined") return true;
  if (prefersReducedMotion()) return true;
  const raw = window.getComputedStyle(element).transitionDuration;
  if (!raw) return true;
  const totalMs = raw.split(",").reduce((sum, part) => {
    const trimmed = part.trim();
    const numeric = Number.parseFloat(trimmed);
    if (!Number.isFinite(numeric)) return sum;
    return sum + (trimmed.endsWith("ms") ? numeric : numeric * 1000);
  }, 0);
  return totalMs <= 0;
}

/**
 * Animates conditional mount/unmount regions cleanly in both directions without
 * snap-disappearing on exit or delaying synchronous assertions in test runners.
 */
export function useCollapseMotion<T>(
  open: boolean,
  value?: T,
): CollapseMotionResult<T> {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(open);
  const retainedRef = useRef<T | undefined>(value);
  const ref = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  if (open && value !== undefined) {
    retainedRef.current = value;
  }
  if (open && !mounted) {
    setMounted(true);
  }

  useLayoutEffect(() => {
    if (open) {
      if (!mounted) {
        setMounted(true);
        return;
      }
      const element = ref.current;
      if (!element || isZeroTransitionDuration(element)) {
        setVisible(true);
        return;
      }
      if (visible) return;
      // Flush initial closed styles so the next frame cleanly interpolates 0fr -> 1fr.
      void element.getBoundingClientRect();
      const frame = window.requestAnimationFrame(() => {
        if (openRef.current) setVisible(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    if (visible) {
      setVisible(false);
    }
    if (!mounted) return;
    const element = ref.current;
    if (!element || isZeroTransitionDuration(element)) {
      setMounted(false);
      return;
    }
    const timer = window.setTimeout(() => {
      if (!openRef.current) setMounted(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [open, mounted, visible]);

  const onTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLDivElement>) => {
      if (
        !openRef.current &&
        event.target === ref.current &&
        event.propertyName === "grid-template-rows"
      ) {
        setMounted(false);
      }
    },
    [],
  );

  return {
    mounted,
    open: open && visible,
    value: open ? value : retainedRef.current,
    ref,
    onTransitionEnd,
  };
}
