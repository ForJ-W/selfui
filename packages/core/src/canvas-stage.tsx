import type {
  CSSProperties,
  MouseEventHandler,
  PointerEvent as ReactPointerEvent,
  PointerEventHandler,
  ReactNode,
  RefObject,
  WheelEventHandler,
} from "react";
import { cn } from "./cn";
import { useScrollArea } from "./scroll-area";

export type CanvasGuide = {
  axis: "x" | "y";
  position: number;
};

export type CanvasRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CanvasResizeHandle =
  | "nw"
  | "n"
  | "ne"
  | "e"
  | "se"
  | "s"
  | "sw"
  | "w";

export type CanvasStageProps = {
  width: number;
  height: number;
  scale?: number;
  pan?: { x: number; y: number };
  showGrid?: boolean;
  gridSize?: number;
  readonly?: boolean;
  background?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderStyle?: string;
  borderWidth?: number;
  borderRadius?: number | string;
  showBorder?: boolean;
  zIndex?: number;
  marquee?: CanvasRect | null;
  guides?: readonly CanvasGuide[];
  panning?: boolean;
  viewportRef?: RefObject<HTMLDivElement | null>;
  artboardRef?: RefObject<HTMLDivElement | null>;
  onPointerDown?: PointerEventHandler<HTMLDivElement>;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
  onPointerUp?: PointerEventHandler<HTMLDivElement>;
  onWheel?: WheelEventHandler<HTMLDivElement>;
  onContextMenu?: MouseEventHandler<HTMLDivElement>;
  label?: string;
  className?: string;
  children: ReactNode;
};

const CANVAS_HANDLES: readonly CanvasResizeHandle[] = [
  "nw",
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
];

function toCssLength(value: number | string | undefined): string | undefined {
  if (typeof value === "number") return `${value}px`;
  return value;
}

export function CanvasStage({
  width,
  height,
  scale = 1,
  pan = { x: 0, y: 0 },
  showGrid = false,
  gridSize = 20,
  readonly = false,
  background,
  backgroundColor,
  borderColor,
  borderStyle,
  borderWidth,
  borderRadius,
  showBorder,
  zIndex,
  marquee,
  guides,
  panning = false,
  viewportRef,
  artboardRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onWheel,
  onContextMenu,
  label = "自由画布",
  className,
  children,
}: CanvasStageProps) {
  const { rootRef, viewportRef: scrollViewportRef, rail } = useScrollArea("both");
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const resolvedBg = backgroundColor ?? background;
  const viewportStyle: CSSProperties & Record<string, string | number> = {
    "--ui-canvas-scale": safeScale,
    "--ui-canvas-scaled-width": `${Math.ceil(width * safeScale)}px`,
    "--ui-canvas-scaled-height": `${Math.ceil(height * safeScale)}px`,
  };
  const artboardStyle: CSSProperties & Record<string, string | number> = {
    width: `${width}px`,
    height: `${height}px`,
    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${safeScale})`,
    "--ui-canvas-grid-size": `${gridSize}px`,
  };
  if (resolvedBg) artboardStyle["--ui-canvas-bg"] = resolvedBg;
  if (borderColor) artboardStyle["--ui-canvas-border-color"] = borderColor;
  if (showBorder === false) {
    artboardStyle["--ui-canvas-border-style"] = "none";
    artboardStyle["--ui-canvas-border-width"] = "0px";
  } else {
    if (borderStyle) artboardStyle["--ui-canvas-border-style"] = borderStyle;
    if (typeof borderWidth === "number")
      artboardStyle["--ui-canvas-border-width"] = `${borderWidth}px`;
  }
  const resolvedRadius = toCssLength(borderRadius);
  if (resolvedRadius) artboardStyle["--ui-canvas-border-radius"] = resolvedRadius;
  if (typeof zIndex === "number") artboardStyle["--ui-canvas-z-index"] = zIndex;

  const artboard = (
    <div
      ref={artboardRef}
      className="ui-canvas-artboard"
      data-grid={showGrid && !readonly ? "true" : undefined}
      data-readonly={readonly ? "true" : undefined}
      data-show-border={
        showBorder === undefined ? undefined : showBorder ? "true" : "false"
      }
      style={artboardStyle}
    >
      {children}
      {!readonly &&
        guides?.map((guide, index) => (
          <div
            key={`${guide.axis}-${guide.position}-${index}`}
            className="ui-canvas-guide"
            data-axis={guide.axis}
            style={
              guide.axis === "x"
                ? { left: `${guide.position}px` }
                : { top: `${guide.position}px` }
            }
            aria-hidden="true"
          />
        ))}
      {!readonly && marquee && (
        <div
          className="ui-canvas-marquee"
          style={{
            left: `${marquee.x}px`,
            top: `${marquee.y}px`,
            width: `${marquee.width}px`,
            height: `${marquee.height}px`,
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );

  if (readonly) {
    return (
      <div
        ref={viewportRef}
        className={cn("ui-canvas-viewport", className)}
        style={viewportStyle}
        data-panning={panning ? "true" : undefined}
        data-readonly="true"
        role="region"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={onWheel}
        onContextMenu={onContextMenu}
      >
        {artboard}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "ui-scroll-area ui-scroll-area-both ui-canvas-viewport-scroll",
        className,
      )}
      data-ui-scroll-area=""
      data-scroll-axis="both"
    >
      <div
        ref={(node) => {
          scrollViewportRef.current = node;
          if (viewportRef) viewportRef.current = node;
        }}
        className="ui-scroll-area-viewport ui-canvas-viewport"
        data-ui-scroll-area-viewport=""
        data-scroll-axis="both"
        data-panning={panning ? "true" : undefined}
        role="region"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={onWheel}
        onContextMenu={onContextMenu}
      >
        {artboard}
      </div>
      {rail}
    </div>
  );
}

export type CanvasItemProps = {
  id?: string;
  x: number;
  y: number;
  width?: number | string;
  height?: number | string;
  minHeight?: number | string;
  zIndex?: number;
  rotation?: number;
  opacity?: number;
  readonly?: boolean;
  background?: string;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: string;
  borderRadius?: number | string;
  showBorder?: boolean;
  boxShadow?: string;
  statusColor?: string;
  surfaceTone?: "light" | "dark";
  textAlign?: "left" | "center" | "right";
  selected?: boolean;
  locked?: boolean;
  resizable?: boolean;
  onResizeHandlePointerDown?: (
    handle: CanvasResizeHandle,
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => void;
  onPointerDown?: PointerEventHandler<HTMLDivElement>;
  onClick?: MouseEventHandler<HTMLDivElement>;
  onDoubleClick?: MouseEventHandler<HTMLDivElement>;
  onContextMenu?: MouseEventHandler<HTMLDivElement>;
  className?: string;
  children: ReactNode;
};

export function CanvasItem({
  id,
  x,
  y,
  width,
  height,
  minHeight,
  zIndex,
  rotation,
  opacity,
  readonly = false,
  background,
  backgroundColor,
  borderColor,
  borderWidth,
  borderStyle,
  borderRadius,
  showBorder,
  boxShadow,
  statusColor,
  surfaceTone,
  textAlign,
  selected = false,
  locked = false,
  resizable = false,
  onResizeHandlePointerDown,
  onPointerDown,
  onClick,
  onDoubleClick,
  onContextMenu,
  className,
  children,
}: CanvasItemProps) {
  const resolvedBg = backgroundColor ?? background;
  const resolvedWidth = toCssLength(width);
  const resolvedHeight = toCssLength(height);
  const resolvedMinHeight = toCssLength(minHeight);
  const resolvedRadius = toCssLength(borderRadius);
  const style: CSSProperties & Record<string, string | number | undefined> = {
    left: `${x}px`,
    top: `${y}px`,
    width: resolvedWidth,
    height: resolvedHeight,
    minHeight: resolvedMinHeight,
    opacity,
    boxShadow,
    transform:
      typeof rotation === "number" && rotation !== 0
        ? `rotate(${rotation}deg)`
        : undefined,
    "--ui-canvas-item-z-index": zIndex,
    "--ui-canvas-item-bg": resolvedBg,
    "--ui-canvas-item-border-color": borderColor,
    "--ui-canvas-item-border-width":
      showBorder === false
        ? "0px"
        : typeof borderWidth === "number"
          ? `${borderWidth}px`
          : undefined,
    "--ui-canvas-item-border-style":
      showBorder === false ? "none" : borderStyle,
    "--ui-canvas-item-border-radius": resolvedRadius,
    "--ui-canvas-item-status-color": statusColor,
  };
  if (textAlign) {
    style.textAlign = textAlign;
    style["--ui-canvas-item-justify"] =
      textAlign === "center"
        ? "center"
        : textAlign === "right"
          ? "flex-end"
          : "flex-start";
  }

  return (
    <div
      className={cn("ui-canvas-item", className)}
      data-item-id={id}
      data-readonly={readonly ? "true" : undefined}
      data-surface-tone={surfaceTone}
      data-show-border={
        showBorder === undefined ? undefined : showBorder ? "true" : "false"
      }
      data-align={textAlign}
      data-selected={!readonly && selected ? "true" : undefined}
      data-locked={!readonly && locked ? "true" : undefined}
      style={style}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      {children}
      {!readonly &&
        selected &&
        resizable &&
        !locked &&
        CANVAS_HANDLES.map((handle) => (
          <button
            key={handle}
            type="button"
            className="ui-canvas-handle"
            data-handle={handle}
            aria-label={`缩放元素 (${handle})`}
            onPointerDown={(event) => {
              event.stopPropagation();
              onResizeHandlePointerDown?.(handle, event);
            }}
          />
        ))}
    </div>
  );
}
