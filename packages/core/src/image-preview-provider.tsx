import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { downloadBlob, downloadResource } from "./browser-download";
import { isZeroMotionDuration } from "./collapse-motion";
import { Button } from "./index";

export type ImagePreviewItem = {
  src?: string;
  blob?: Blob;
  originalSrc?: string;
  alt?: string;
  filename?: string;
  contentType?: string;
  fileExtension?: string;
};

export type ImagePreviewOpenOptions = {
  items: readonly ImagePreviewItem[];
  initialIndex?: number;
  title?: string;
  onDownload?: (item: ImagePreviewItem, index: number) => void | Promise<void>;
  onClose?: () => void;
};

export type ImagePreviewController = {
  open: (options: ImagePreviewOpenOptions) => void;
  close: () => void;
};

const registered: ImagePreviewController[] = [];
const context = createContext<ImagePreviewController | null>(null);
const active = () => registered.at(-1);

export const imagePreview: ImagePreviewController = {
  open: (options) => active()?.open(options),
  close: () => active()?.close(),
};

export function useImagePreview(): ImagePreviewController {
  const controller = useContext(context);
  if (!controller) {
    throw new Error("useImagePreview requires ImagePreviewProvider");
  }
  return controller;
}

type ResolvedItem = ImagePreviewItem & { resolvedSrc: string };

const MIN_SCALE = 0.5;
const MAX_SCALE = 4;
const SCALE_STEP = 0.25;

export function ImagePreviewProvider({ children }: { children: ReactNode }) {
  const [openState, setOpenState] = useState(false);
  const [session, setSession] = useState<ImagePreviewOpenOptions | null>(null);
  const [resolvedItems, setResolvedItems] = useState<ResolvedItem[]>([]);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openStateRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const blobUrlsRef = useRef<string[]>([]);
  const onCloseRef = useRef<(() => void) | undefined>(undefined);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const clearExitTimer = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const revokeUrls = useCallback(() => {
    for (const url of blobUrlsRef.current) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore stale object URL revocation failures.
      }
    }
    blobUrlsRef.current = [];
  }, []);

  const finalizeClose = useCallback(() => {
    clearExitTimer();
    revokeUrls();
    dragRef.current = null;
    setDragging(false);
    setSession(null);
    setResolvedItems([]);
    setIndex(0);
    setScale(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, [clearExitTimer, revokeUrls]);

  const close = useCallback(() => {
    const callback = onCloseRef.current;
    onCloseRef.current = undefined;
    openStateRef.current = false;
    setOpenState(false);
    clearExitTimer();
    if (isZeroMotionDuration(contentRef.current)) {
      finalizeClose();
    } else {
      exitTimerRef.current = window.setTimeout(() => {
        if (!openStateRef.current) finalizeClose();
      }, 280);
    }
    callback?.();
  }, [clearExitTimer, finalizeClose]);

  const open = useCallback(
    (options: ImagePreviewOpenOptions) => {
      clearExitTimer();
      revokeUrls();
      if (!options.items.length) {
        openStateRef.current = false;
        setOpenState(false);
        return;
      }
      const createdUrls: string[] = [];
      const nextItems: ResolvedItem[] = options.items.map((item) => {
        if (item.blob) {
          const url = URL.createObjectURL(item.blob);
          createdUrls.push(url);
          return { ...item, resolvedSrc: url };
        }
        return { ...item, resolvedSrc: item.src || item.originalSrc || "" };
      });
      blobUrlsRef.current = createdUrls;
      const safeIndex = Math.max(
        0,
        Math.min(nextItems.length - 1, options.initialIndex ?? 0),
      );
      onCloseRef.current = options.onClose;
      dragRef.current = null;
      setDragging(false);
      openStateRef.current = true;
      setOpenState(true);
      setSession(options);
      setResolvedItems(nextItems);
      setIndex(safeIndex);
      setScale(1);
      setRotation(0);
      setPan({ x: 0, y: 0 });
    },
    [clearExitTimer, revokeUrls],
  );

  useEffect(
    () => () => {
      clearExitTimer();
      revokeUrls();
    },
    [clearExitTimer, revokeUrls],
  );

  const controller = useMemo<ImagePreviewController>(
    () => ({ open, close }),
    [open, close],
  );

  useEffect(() => {
    registered.push(controller);
    return () => {
      const idx = registered.indexOf(controller);
      if (idx >= 0) registered.splice(idx, 1);
    };
  }, [controller]);

  const currentItem = resolvedItems[index];
  const total = resolvedItems.length;

  const goPrev = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setIndex((cur) => Math.max(0, cur - 1));
    setScale(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);

  const goNext = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setIndex((cur) => Math.min(total - 1, cur + 1));
    setScale(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, [total]);

  const zoomIn = useCallback(
    () => setScale((cur) => Math.min(MAX_SCALE, Number((cur + SCALE_STEP).toFixed(2)))),
    [],
  );
  const zoomOut = useCallback(
    () =>
      setScale((cur) => {
        const next = Math.max(MIN_SCALE, Number((cur - SCALE_STEP).toFixed(2)));
        if (next <= 1) {
          dragRef.current = null;
          setDragging(false);
          setPan({ x: 0, y: 0 });
        }
        return next;
      }),
    [],
  );
  const resetTransform = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setScale(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!stageEl) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.deltaY < 0) zoomIn();
      else if (event.deltaY > 0) zoomOut();
    };
    stageEl.addEventListener("wheel", onWheel, { passive: false });
    return () => stageEl.removeEventListener("wheel", onWheel);
  }, [stageEl, zoomIn, zoomOut]);

  const handleDownload = async () => {
    if (!currentItem) return;
    if (session?.onDownload) {
      await session.onDownload(currentItem, index);
      return;
    }
    if (currentItem.blob) {
      downloadBlob(currentItem.blob, currentItem.filename || "image.png");
      return;
    }
    const target = currentItem.originalSrc || currentItem.resolvedSrc;
    if (target) {
      downloadResource({ url: target, filename: currentItem.filename || "image.png" });
    }
  };

  useEffect(() => {
    if (!openState || !session) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && total > 1) {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight" && total > 1) {
        event.preventDefault();
        goNext();
      } else if (event.key === "+") {
        zoomIn();
      } else if (event.key === "-") {
        zoomOut();
      } else if (event.key === "0") {
        event.preventDefault();
        resetTransform();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openState, session, total, goPrev, goNext, zoomIn, zoomOut, resetTransform]);

  const endDrag = (pointerId?: number) => {
    if (!dragRef.current) return;
    if (pointerId !== undefined && dragRef.current.pointerId !== pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const imgTransform =
    pan.x !== 0 || pan.y !== 0
      ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale}) rotate(${rotation}deg)`
      : `scale(${scale}) rotate(${rotation}deg)`;

  return (
    <context.Provider value={controller}>
      {children}
      <DialogPrimitive.Root
        open={openState && Boolean(session && currentItem)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) close();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="ui-preview-lightbox-overlay" />
          <DialogPrimitive.Content
            ref={contentRef}
            aria-describedby={undefined}
            className="ui-preview-lightbox-content"
            onAnimationEnd={(event) => {
              if (!openStateRef.current && event.target === event.currentTarget) {
                finalizeClose();
              }
            }}
          >
            <div className="ui-preview-lightbox-header">
              <DialogPrimitive.Title className="ui-preview-lightbox-title">
                {currentItem?.alt || session?.title || "图片预览"}
              </DialogPrimitive.Title>
              <Button
                size="icon"
                variant="ghost"
                className="ui-preview-lightbox-close"
                aria-label="关闭预览"
                onClick={close}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <div
              ref={setStageEl}
              className="ui-preview-lightbox-stage"
              onClick={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              {total > 1 && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="ui-preview-lightbox-nav ui-preview-lightbox-prev"
                  aria-label="上一张"
                  disabled={index === 0}
                  onClick={goPrev}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
              )}
              {currentItem && (
                <img
                  src={currentItem.resolvedSrc}
                  alt={currentItem.alt || "预览图片"}
                  draggable={false}
                  className="ui-preview-lightbox-img"
                  data-zoomed={scale > 1 ? "true" : undefined}
                  data-dragging={dragging ? "true" : undefined}
                  style={{
                    transform: imgTransform,
                  }}
                  onPointerDown={(event) => {
                    if (scale <= 1 || event.button !== 0) return;
                    event.preventDefault();
                    event.currentTarget.setPointerCapture?.(event.pointerId);
                    dragRef.current = {
                      pointerId: event.pointerId,
                      startX: event.clientX,
                      startY: event.clientY,
                      originX: pan.x,
                      originY: pan.y,
                    };
                    setDragging(true);
                  }}
                  onPointerMove={(event) => {
                    const drag = dragRef.current;
                    if (!drag || drag.pointerId !== event.pointerId) return;
                    setPan({
                      x: drag.originX + (event.clientX - drag.startX),
                      y: drag.originY + (event.clientY - drag.startY),
                    });
                  }}
                  onPointerUp={(event) => endDrag(event.pointerId)}
                  onPointerCancel={(event) => endDrag(event.pointerId)}
                  onLostPointerCapture={(event) => endDrag(event.pointerId)}
                />
              )}
              {total > 1 && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="ui-preview-lightbox-nav ui-preview-lightbox-next"
                  aria-label="下一张"
                  disabled={index >= total - 1}
                  onClick={goNext}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
              )}
            </div>
            <div className="ui-preview-lightbox-toolbar" role="toolbar" aria-label="图片操作">
              <Button
                size="icon"
                variant="ghost"
                aria-label="缩小"
                disabled={scale <= MIN_SCALE}
                onClick={zoomOut}
              >
                <ZoomOut aria-hidden="true" />
              </Button>
              <span className="ui-preview-lightbox-counter">{Math.round(scale * 100)}%</span>
              <Button
                size="small"
                variant="ghost"
                className="ui-preview-lightbox-reset"
                aria-label="重置缩放"
                title="重置缩放 (1:1)"
                onClick={resetTransform}
              >
                1:1
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="放大"
                disabled={scale >= MAX_SCALE}
                onClick={zoomIn}
              >
                <ZoomIn aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="向左旋转"
                onClick={() => setRotation((deg) => deg - 90)}
              >
                <RotateCcw aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="向右旋转"
                onClick={() => setRotation((deg) => deg + 90)}
              >
                <RotateCw aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="下载图片"
                onClick={() => void handleDownload()}
              >
                <Download aria-hidden="true" />
              </Button>
              {total > 1 && (
                <span className="ui-preview-lightbox-counter" aria-live="polite">
                  {index + 1} / {total}
                </span>
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </context.Provider>
  );
}
