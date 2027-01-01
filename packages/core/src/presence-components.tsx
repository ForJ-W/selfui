import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "./cn";
import { useCollapseMotion } from "./collapse-motion";
import { usePresence } from "./presence";

export type PresenceMotion =
  | "fade"
  | "scale"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "none";

export type PresenceProps = {
  open: boolean;
  motion?: PresenceMotion;
  keepMounted?: boolean;
  fallbackMs?: number;
  onExitComplete?: () => void;
  className?: string;
  children: ReactNode;
};

export function Presence({
  open,
  motion = "fade",
  keepMounted = false,
  fallbackMs,
  onExitComplete,
  className,
  children,
}: PresenceProps) {
  const presence = usePresence(open, undefined, fallbackMs);
  const onExitCompleteRef = useRef(onExitComplete);
  useEffect(() => {
    onExitCompleteRef.current = onExitComplete;
  }, [onExitComplete]);
  const prevMountedRef = useRef(presence.mounted);
  useEffect(() => {
    const wasMounted = prevMountedRef.current;
    prevMountedRef.current = presence.mounted;
    if (wasMounted && !presence.mounted && !open) {
      onExitCompleteRef.current?.();
    }
  }, [open, presence.mounted]);

  if (!keepMounted && !presence.mounted) return null;

  return (
    <div
      ref={presence.ref}
      className={cn("ui-presence", className)}
      data-sf-component="presence"
      data-state={presence.state}
      data-motion={motion}
      hidden={keepMounted && !presence.mounted ? true : undefined}
      aria-hidden={!open ? true : undefined}
      inert={!open ? true : undefined}
      onAnimationEnd={presence.onAnimationEnd}
      onTransitionEnd={presence.onTransitionEnd}
    >
      {children}
    </div>
  );
}

export type CollapseTransitionProps = {
  open: boolean;
  className?: string;
  children: ReactNode;
};

export function CollapseTransition({
  open,
  className,
  children,
}: CollapseTransitionProps) {
  const motion = useCollapseMotion(open);
  if (!motion.mounted) return null;

  return (
    <div
      ref={motion.ref}
      className={cn("ui-collapse-motion", className)}
      data-sf-component="collapse-transition"
      data-open={motion.open ? "true" : "false"}
      aria-hidden={motion.open ? undefined : true}
      inert={motion.open ? undefined : true}
      onTransitionEnd={motion.onTransitionEnd}
    >
      <div className="ui-collapse-motion-inner">{children}</div>
    </div>
  );
}
