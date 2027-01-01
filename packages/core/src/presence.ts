import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type TransitionEvent,
} from "react";
import { getMaxMotionDurationMs } from "./collapse-motion";

export type PresenceState = "open" | "closed";

export type PresenceResult<T> = {
  mounted: boolean;
  state: PresenceState;
  value: T | undefined;
  ref: (node: HTMLElement | null) => void;
  onAnimationEnd: (event: AnimationEvent<HTMLElement>) => void;
  onTransitionEnd: (event: TransitionEvent<HTMLElement>) => void;
};

/**
 * Retains conditional elements/portals in the DOM until their CSS exit
 * animation or transition completes, while unmounting synchronously in jsdom,
 * reduced-motion, and data-motion="off" environments.
 */
export function usePresence<T = undefined>(
  open: boolean,
  value?: T,
  fallbackMs = 300,
): PresenceResult<T> {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<PresenceState>(open ? "open" : "closed");
  const [retained, setRetained] = useState<T | undefined>(value);
  const nodeRef = useRef<HTMLElement | null>(null);
  const openRef = useRef(open);

  if (open && !mounted) {
    setMounted(true);
  }
  if (open && state !== "open") {
    setState("open");
  } else if (!open && state !== "closed") {
    setState("closed");
  }
  if (open && value !== undefined && !Object.is(retained, value)) {
    setRetained(value);
  }

  useLayoutEffect(() => {
    openRef.current = open;
    const node = nodeRef.current;
    if (open || !mounted || state !== "closed") return;
    const durationMs = getMaxMotionDurationMs(node);
    if (durationMs <= 0) {
      setMounted(false);
      return;
    }
    const handleNativeEnd = (event: Event) => {
      if (!openRef.current && event.target === node) {
        setMounted(false);
      }
    };
    node?.addEventListener("animationend", handleNativeEnd);
    node?.addEventListener("transitionend", handleNativeEnd);
    const timer = window.setTimeout(
      () => {
        if (!openRef.current) setMounted(false);
      },
      Math.max(durationMs + 60, fallbackMs),
    );
    return () => {
      node?.removeEventListener("animationend", handleNativeEnd);
      node?.removeEventListener("transitionend", handleNativeEnd);
      window.clearTimeout(timer);
    };
  }, [fallbackMs, mounted, open, state]);

  const ref = useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);

  const finishIfMatching = useCallback((target: EventTarget | null) => {
    if (!openRef.current && target !== null && target === nodeRef.current) {
      setMounted(false);
    }
  }, []);

  const onAnimationEnd = useCallback(
    (event: AnimationEvent<HTMLElement>) => {
      finishIfMatching(event.target);
    },
    [finishIfMatching],
  );

  const onTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLElement>) => {
      finishIfMatching(event.target);
    },
    [finishIfMatching],
  );

  return {
    mounted,
    state: open ? "open" : state,
    value: open ? value : retained,
    ref,
    onAnimationEnd,
    onTransitionEnd,
  };
}
