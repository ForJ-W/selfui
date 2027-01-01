import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "./cn";
import { Button, Progress } from "./index";

export type MediaFrameHandle = "nw" | "ne" | "sw" | "se" | "e" | "w";

export type MediaFrameProps = {
  width?: number | string;
  height?: number | string;
  aspectRatio?: number;
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  resizable?: boolean;
  selected?: boolean;
  inline?: boolean;
  align?: "left" | "center" | "right";
  uploading?: boolean;
  uploadProgress?: number;
  error?: string | null;
  onRetry?: () => void;
  onResize?: (size: { width: number; height?: number }) => void;
  onResizeEnd?: (size: { width: number; height?: number }) => void;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

const HANDLES: readonly MediaFrameHandle[] = ["nw", "ne", "sw", "se", "w", "e"];

function toCssSize(value: number | string | undefined): string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return `${value}px`;
  if (typeof value === "string" && value.trim()) return value.trim();
  return undefined;
}

export function MediaFrame({
  width,
  height,
  aspectRatio,
  minWidth = 80,
  maxWidth = 1200,
  minHeight = 60,
  resizable = false,
  selected = false,
  inline = false,
  align = "left",
  uploading = false,
  uploadProgress = 0,
  error = null,
  onRetry,
  onResize,
  onResizeEnd,
  actions,
  className,
  children,
}: MediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [resizingSize, setResizingSize] = useState<{
    width: number;
    height?: number;
  } | null>(null);

  const displayWidth = resizingSize
    ? `${Math.round(resizingSize.width)}px`
    : toCssSize(width);
  const displayHeight =
    resizingSize && typeof resizingSize.height === "number"
      ? `${Math.round(resizingSize.height)}px`
      : toCssSize(height);

  const frameStyle: CSSProperties = {
    width: displayWidth,
    height: displayHeight,
  };

  function startResize(
    handle: MediaFrameHandle,
    event: React.PointerEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();
    const element = frameRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const startX = event.clientX;
    const startY = event.clientY;
    const startWidth = rect.width || (typeof width === "number" ? width : 320);
    const startHeight =
      rect.height || (typeof height === "number" ? height : 180);
    const ratio =
      typeof aspectRatio === "number" && aspectRatio > 0
        ? aspectRatio
        : startHeight > 0
          ? startWidth / startHeight
          : undefined;
    const isLeft = handle.includes("w");
    const isCorner = handle.length === 2;

    const computeSize = (clientX: number, clientY: number) => {
      const dx = isLeft ? startX - clientX : clientX - startX;
      const dy = handle.startsWith("n") ? startY - clientY : clientY - startY;
      let nextWidth = Math.min(maxWidth, Math.max(minWidth, startWidth + dx));
      let nextHeight: number | undefined;
      if (isCorner && ratio) {
        nextHeight = Math.max(minHeight, Math.round(nextWidth / ratio));
      } else if (isCorner) {
        nextHeight = Math.max(minHeight, Math.round(startHeight + dy));
      }
      return { width: Math.round(nextWidth), height: nextHeight };
    };

    const handleMove = (moveEvent: PointerEvent) => {
      const next = computeSize(moveEvent.clientX, moveEvent.clientY);
      setResizingSize(next);
      onResize?.(next);
    };

    const handleUp = (upEvent: PointerEvent) => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      const finalSize = computeSize(upEvent.clientX, upEvent.clientY);
      setResizingSize(null);
      onResizeEnd?.(finalSize);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  }

  return (
    <div
      className={cn("ui-media-frame-wrap", className)}
      data-align={align}
      data-inline={inline ? "true" : undefined}
    >
      <div
        ref={frameRef}
        className="ui-media-frame"
        data-selected={selected ? "true" : undefined}
        data-resizing={resizingSize ? "true" : undefined}
        data-sized={displayWidth ? "true" : undefined}
        style={frameStyle}
      >
        {children}
        {actions && <div className="ui-media-frame-actions">{actions}</div>}
        {uploading && (
          <div className="ui-media-frame-overlay" aria-live="polite">
            <div className="ui-media-frame-progress">
              <Progress
                label="上传中"
                value={uploadProgress}
                size="small"
              />
            </div>
          </div>
        )}
        {error && !uploading && (
          <div className="ui-media-frame-overlay" role="alert">
            <span className="ui-media-frame-error-text">{error}</span>
            {onRetry && (
              <Button size="small" variant="secondary" onClick={onRetry}>
                <RotateCcw size={14} aria-hidden="true" />
                重试
              </Button>
            )}
          </div>
        )}
        {resizingSize && (
          <span className="ui-media-frame-size-badge" aria-live="polite">
            {resizingSize.height
              ? `${resizingSize.width} × ${resizingSize.height}`
              : `${resizingSize.width}px`}
          </span>
        )}
        {resizable &&
          !uploading &&
          HANDLES.map((handle) => (
            <button
              key={handle}
              type="button"
              className="ui-media-frame-handle"
              data-handle={handle}
              aria-label={`调整尺寸 (${handle})`}
              onPointerDown={(event) => startResize(handle, event)}
            />
          ))}
      </div>
    </div>
  );
}
