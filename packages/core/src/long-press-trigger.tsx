import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "./cn";

export type LongPressTriggerProps = {
  duration?: number;
  disabled?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  className?: string;
  children: ReactNode;
};

export function LongPressTrigger({
  duration = 500,
  disabled = false,
  onClick,
  onLongPress,
  className,
  children,
}: LongPressTriggerProps) {
  const [pressing, setPressing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressedRef = useRef(false);
  const pointerActiveRef = useRef(false);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const start = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    clearTimer();
    pointerActiveRef.current = true;
    longPressedRef.current = false;
    setPressing(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      longPressedRef.current = true;
      setPressing(false);
      onLongPress?.();
    }, duration);
  };

  const end = () => {
    if (!pointerActiveRef.current) return;
    pointerActiveRef.current = false;
    const triggeredLongPress = longPressedRef.current;
    clearTimer();
    setPressing(false);
    if (!disabled && !triggeredLongPress) {
      onClick?.();
    }
  };

  const cancel = () => {
    pointerActiveRef.current = false;
    longPressedRef.current = false;
    clearTimer();
    setPressing(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.defaultPrevented || event.repeat) return;
    if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      className={cn("ui-long-press-trigger", className)}
      data-pressing={pressing ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      onPointerDown={start}
      onPointerUp={end}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={handleKeyDown}
    >
      <div className="ui-long-press-content">{children}</div>
    </div>
  );
}
