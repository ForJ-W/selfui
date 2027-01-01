import { Pin } from "lucide-react";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { cn } from "./cn";

export type ContentCardDragState =
  | "idle"
  | "dragging"
  | "over-before"
  | "over-after"
  | "over-before-vertical"
  | "over-after-vertical";

export type ContentCardProps = {
  itemId?: string;
  tintIndex?: number;
  pinned?: boolean;
  onPinToggle?: () => void;
  pinLabel?: string;
  dragState?: ContentCardDragState;
  dragOffset?: { x: number; y: number } | null;
  animationDelayMs?: number;
  header?: ReactNode;
  meta?: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
};

export function ContentCard({
  itemId,
  tintIndex,
  pinned = false,
  onPinToggle,
  pinLabel,
  dragState = "idle",
  dragOffset,
  animationDelayMs = 0,
  header,
  meta,
  body,
  children,
  onClick,
  className,
}: ContentCardProps) {
  const shellStyle: CSSProperties | undefined =
    animationDelayMs > 0 ? { animationDelay: `${animationDelayMs}ms` } : undefined;
  const cardStyle: CSSProperties | undefined =
    dragState === "dragging" && dragOffset
      ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
      : undefined;
  const safeTint =
    typeof tintIndex === "number" && Number.isFinite(tintIndex)
      ? Math.abs(Math.floor(tintIndex)) % 6
      : undefined;

  return (
    <div className={cn("ui-content-card-shell", className)} style={shellStyle}>
      <article
        className="ui-content-card"
        data-item-id={itemId}
        data-tint={safeTint !== undefined ? String(safeTint) : undefined}
        data-drag-state={dragState}
        style={cardStyle}
        onClick={onClick}
      >
        {header && <div className="ui-content-card-header">{header}</div>}
        {meta && <div className="ui-content-card-meta">{meta}</div>}
        {(body || children) && <div className="ui-content-card-body">{body ?? children}</div>}
      </article>
      {onPinToggle && (
        <button
          type="button"
          className="ui-content-card-pin"
          aria-pressed={pinned}
          aria-label={pinLabel ?? (pinned ? "取消固定" : "固定到当前位置")}
          title={pinLabel ?? (pinned ? "取消固定" : "固定到当前位置")}
          onClick={(event) => {
            event.stopPropagation();
            onPinToggle();
          }}
        >
          <Pin size={16} fill={pinned ? "currentColor" : "none"} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
