import {
  cloneElement,
  useEffect,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { Button, Dialog } from "./index";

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
  const showing =
    content != null &&
    typeof content !== "boolean" &&
    content !== "" &&
    (hovered || focused) &&
    !dismissed;
  useEffect(() => {
    if (!showing) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setDismissed(true);
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [showing]);
  return (
    <span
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
      {showing && (
        <span
          id={id}
          role="tooltip"
          className={cn("ui-catalogue-tooltip", className)}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export type PopoverProps = {
  trigger: ReactElement;
  children: ReactNode;
  label?: string;
  className?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function Popover({
  trigger,
  children,
  label = "更多信息",
  className,
  open,
  defaultOpen,
  onOpenChange,
}: PopoverProps) {
  return (
    <span className="ui-catalogue-anchor ui-catalogue-inline-anchor">
      <DialogPrimitive.Root
        modal={false}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn("ui-catalogue-popover", className)}
        >
          <DialogPrimitive.Title className="ui-catalogue-visually-hidden">
            {label}
          </DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Content>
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
  if (!image) return <p>暂无图片</p>;
  const previous = () => setIndex(Math.max(0, current - 1));
  const next = () => setIndex(Math.min(images.length - 1, current + 1));
  return (
    <div
      className="ui-catalogue-gallery"
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        (event.key === "ArrowLeft" ? previous : next)();
      }}
    >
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
      {open && <Gallery images={images} initialIndex={initialIndex} />}
    </Dialog>
  );
}
