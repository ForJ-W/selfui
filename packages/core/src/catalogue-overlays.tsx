import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { Button, Dialog } from "./index";
import { usePresence } from "./presence";

export type TooltipProps = {
  content: ReactNode;
  children: ReactElement<{ "aria-describedby"?: string }>;
  className?: string;
};
export function Tooltip({ content, children, className }: TooltipProps) {
  const id = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [tooltipEl, setTooltipEl] = useState<HTMLSpanElement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, positioned: false });
  const showing =
    content != null &&
    typeof content !== "boolean" &&
    content !== "" &&
    (hovered || focused) &&
    !dismissed;
  const presence = usePresence(showing, content);

  const setTooltipNode = useCallback(
    (node: HTMLSpanElement | null) => {
      presence.ref(node);
      setTooltipEl(node);
    },
    [presence.ref],
  );

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor || !tooltipEl) return;
    const triggerRect = anchor.getBoundingClientRect();
    const tooltipRect = tooltipEl.getBoundingClientRect();
    const width = tooltipEl.offsetWidth || tooltipRect.width;
    const height = tooltipEl.offsetHeight || tooltipRect.height;
    const edge = 8;
    const gap = 6;
    const rawLeft = triggerRect.left + (triggerRect.width - width) / 2;
    const left = Math.max(
      edge,
      Math.min(rawLeft, Math.max(edge, window.innerWidth - width - edge)),
    );
    const aboveTop = triggerRect.top - height - gap;
    const belowTop = triggerRect.bottom + gap;
    const top =
      aboveTop >= edge
        ? aboveTop
        : Math.max(
            edge,
            Math.min(belowTop, Math.max(edge, window.innerHeight - height - edge)),
          );
    setCoords((prev) =>
      prev.positioned && prev.top === top && prev.left === left
        ? prev
        : { top, left, positioned: true },
    );
  }, [tooltipEl]);

  useLayoutEffect(() => {
    if (!presence.mounted) {
      setCoords((prev) => (prev.positioned ? { top: 0, left: 0, positioned: false } : prev));
      return;
    }
    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && tooltipEl) {
      observer = new ResizeObserver(updatePosition);
      observer.observe(tooltipEl);
    }
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [presence.mounted, tooltipEl, updatePosition]);

  useEffect(() => {
    if (!showing) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setDismissed(true);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [showing]);

  const tooltipNode =
    presence.mounted && typeof document !== "undefined"
      ? createPortal(
          <span
            ref={setTooltipNode}
            id={id}
            role="tooltip"
            className={cn("ui-catalogue-tooltip", className)}
            data-state={presence.state}
            data-positioned={coords.positioned ? "true" : "false"}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              visibility: coords.positioned ? "visible" : "hidden",
            }}
            onAnimationEnd={presence.onAnimationEnd}
          >
            {presence.value}
          </span>,
          document.body,
        )
      : null;

  return (
    <span
      ref={anchorRef}
      className="ui-catalogue-anchor ui-catalogue-inline-anchor"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") {
          setHovered(true);
          setDismissed(false);
        }
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <Slot
        onFocus={() => {
          setFocused(true);
          setDismissed(false);
        }}
        onBlur={() => setFocused(false)}
      >
        {cloneElement(children, {
          "aria-describedby":
            [children.props["aria-describedby"], showing ? id : undefined]
              .filter(Boolean)
              .join(" ") || undefined,
        })}
      </Slot>
      {tooltipNode}
    </span>
  );
}

export type PopoverProps = {
  trigger: ReactElement;
  children: ReactNode;
  label?: string;
  align?: "start" | "end";
  className?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function Popover({
  trigger,
  children,
  label = "更多信息",
  align = "start",
  className,
  open,
  defaultOpen,
  onOpenChange,
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(Boolean(defaultOpen));
  const isOpen = open ?? uncontrolledOpen;
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [contentEl, setContentEl] = useState<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const triggerRect = anchor.getBoundingClientRect();
    const contentWidth = contentEl
      ? contentEl.offsetWidth || contentEl.getBoundingClientRect().width
      : 0;
    const contentHeight = contentEl
      ? contentEl.offsetHeight || contentEl.getBoundingClientRect().height
      : 0;
    const edge = 12;
    const gap = 6;
    let top = triggerRect.bottom + gap;
    if (
      top + contentHeight > window.innerHeight - edge &&
      triggerRect.top - gap - contentHeight >= edge
    ) {
      top = triggerRect.top - contentHeight - gap;
    } else {
      top = Math.max(
        edge,
        Math.min(top, Math.max(edge, window.innerHeight - contentHeight - edge)),
      );
    }
    const rawLeft =
      align === "end" ? triggerRect.right - contentWidth : triggerRect.left;
    const left = Math.max(
      edge,
      Math.min(rawLeft, Math.max(edge, window.innerWidth - contentWidth - edge)),
    );
    setCoords((prev) =>
      prev.top === top && prev.left === left ? prev : { top, left },
    );
  }, [align, contentEl]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && contentEl) {
      observer = new ResizeObserver(updatePosition);
      observer.observe(contentEl);
    }
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, contentEl, updatePosition]);

  return (
    <span
      ref={anchorRef}
      className="ui-catalogue-anchor ui-catalogue-inline-anchor"
    >
      <DialogPrimitive.Root
        modal={false}
        open={isOpen}
        onOpenChange={handleOpenChange}
      >
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Content
            ref={setContentEl}
            aria-describedby={undefined}
            data-align={align}
            className={cn("ui-catalogue-popover", className)}
            style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
          >
            <DialogPrimitive.Title className="ui-catalogue-visually-hidden">
              {label}
            </DialogPrimitive.Title>
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </span>
  );
}

export type ViewerImage = { src: string; alt: string };
export type ImageViewerProps = {
  images: readonly ViewerImage[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  initialIndex?: number;
};
function Gallery({
  images,
  initialIndex,
}: Pick<ImageViewerProps, "images" | "initialIndex">) {
  const [index, setIndex] = useState(
    Number.isInteger(initialIndex) ? initialIndex! : 0,
  );
  const current = Math.max(0, Math.min(images.length - 1, index));
  const image = images[current];
  useEffect(() => {
    if (images.length <= 1) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      setIndex((prev) => {
        const clamped = Math.max(0, Math.min(images.length - 1, prev));
        return event.key === "ArrowLeft"
          ? Math.max(0, clamped - 1)
          : Math.min(images.length - 1, clamped + 1);
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [images.length]);
  if (!image) return <p>暂无图片</p>;
  const previous = () => setIndex(Math.max(0, current - 1));
  const next = () => setIndex(Math.min(images.length - 1, current + 1));
  return (
    <div className="ui-catalogue-gallery">
      <img src={image.src} alt={image.alt} />
      {images.length > 1 && (
        <div className="ui-catalogue-gallery-nav">
          <Button
            size="icon"
            aria-label="上一张"
            onClick={previous}
            disabled={current === 0}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <span aria-live="polite">
            {current + 1} / {images.length}
          </span>
          <Button
            size="icon"
            aria-label="下一张"
            onClick={next}
            disabled={current >= images.length - 1}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}
export function ImageViewer({
  open,
  onOpenChange,
  title = "图片预览",
  images,
  initialIndex,
}: ImageViewerProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="ui-catalogue-viewer"
    >
      <Gallery images={images} initialIndex={initialIndex} />
    </Dialog>
  );
}
