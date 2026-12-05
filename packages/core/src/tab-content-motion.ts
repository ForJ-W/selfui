import { useLayoutEffect, useRef } from "react";

/** Replay only this panel's CSS animation, without resetting its child state. */
export function useTabContentMotion(value: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = ref.current;
    // Reduced motion yields no CSS animation. Older hosts can keep the initial
    // CSS entrance effect without sacrificing the panel's DOM/lifecycle.
    if (!panel?.getAnimations) return;
    for (const animation of panel.getAnimations()) {
      if ("animationName" in animation && animation.animationName === "ui-tab-content-in") {
        animation.currentTime = 0;
        animation.play();
      }
    }
  }, [value]);
  return ref;
}
