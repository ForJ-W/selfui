import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { Slider } from "./catalogue-fields";
import { Button, Dialog } from "./index";

export type ImageCropperDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  title?: string;
  tips?: string;
  shape?: "circle" | "square";
  viewportSize?: number;
  minEdge?: number;
  exportSize?: number;
  confirmLabel?: string;
  onConfirm: (file: File) => void | Promise<void>;
  onError?: (message: string) => void;
};

const MIME_PNG = "image/png";
const MIME_JPEG = "image/jpeg";
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.08;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getTouchDistance(touches: React.TouchList) {
  const first = touches[0];
  const second = touches[1];
  if (!first || !second) return 0;
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function getTouchCenter(touches: React.TouchList) {
  const first = touches[0];
  const second = touches[1];
  if (!first || !second) return { x: 0, y: 0 };
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
  };
}

export function ImageCropperDialog({
  open,
  onOpenChange,
  file,
  title = "裁剪图片",
  tips = "拖动调整位置，滚轮或双指缩放",
  shape = "circle",
  viewportSize = 260,
  minEdge = 512,
  exportSize = 512,
  confirmLabel = "保存并上传",
  onConfirm,
  onError,
}: ImageCropperDialogProps) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [baseScale, setBaseScale] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [confirming, setConfirming] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const touchState = useRef({
    mode: "none" as "none" | "drag" | "pinch",
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    pinchDistance: 0,
    pinchZoom: 1,
  });

  const currentScale = baseScale * zoom;
  const displayedWidth = naturalSize.width * currentScale;
  const displayedHeight = naturalSize.height * currentScale;
  const imageLeft = (viewportSize - displayedWidth) / 2 + offset.x;
  const imageTop = (viewportSize - displayedHeight) / 2 + offset.y;

  const isSourceValid =
    naturalSize.width > 0 &&
    naturalSize.height > 0 &&
    Math.min(naturalSize.width, naturalSize.height) >= minEdge;
  const canConfirm = Boolean(file && previewUrl && isSourceValid);

  const clampOffset = useCallback(
    (nextX: number, nextY: number, scale: number, natW: number, natH: number) => {
      const maxOffsetX = Math.max((natW * scale - viewportSize) / 2, 0);
      const maxOffsetY = Math.max((natH * scale - viewportSize) / 2, 0);
      return {
        x: clamp(nextX, -maxOffsetX, maxOffsetX),
        y: clamp(nextY, -maxOffsetY, maxOffsetY),
      };
    },
    [viewportSize],
  );

  const resetTransform = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const revokeActiveObjectUrl = useCallback(() => {
    const current = activeObjectUrlRef.current;
    if (!current) return;
    activeObjectUrlRef.current = null;
    try {
      URL.revokeObjectURL(current);
    } catch {
      // Ignore stale object URL revocation failures.
    }
  }, []);

  const handleExitComplete = useCallback(() => {
    if (openRef.current) return;
    revokeActiveObjectUrl();
    setNaturalSize({ width: 0, height: 0 });
    setPreviewUrl("");
    resetTransform();
  }, [resetTransform, revokeActiveObjectUrl]);

  useEffect(() => () => revokeActiveObjectUrl(), [revokeActiveObjectUrl]);

  useEffect(() => {
    if (!open) return;
    if (!file) {
      revokeActiveObjectUrl();
      setNaturalSize({ width: 0, height: 0 });
      setPreviewUrl("");
      resetTransform();
      return;
    }

    let cancelled = false;
    let promoted = false;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (cancelled) {
        URL.revokeObjectURL(objectUrl);
        return;
      }
      if (Math.min(img.naturalWidth, img.naturalHeight) < minEdge) {
        URL.revokeObjectURL(objectUrl);
        onError?.(`图片原图最短边需不小于 ${minEdge}px`);
        onOpenChange(false);
        return;
      }
      revokeActiveObjectUrl();
      activeObjectUrlRef.current = objectUrl;
      promoted = true;
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setBaseScale(
        Math.max(viewportSize / img.naturalWidth, viewportSize / img.naturalHeight),
      );
      resetTransform();
      setPreviewUrl(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      if (cancelled) return;
      onError?.("图片预览加载失败，请重新选择图片");
      onOpenChange(false);
    };
    img.src = objectUrl;

    return () => {
      cancelled = true;
      if (!promoted) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    file,
    minEdge,
    onError,
    onOpenChange,
    open,
    resetTransform,
    revokeActiveObjectUrl,
    viewportSize,
  ]);

  const applyZoom = useCallback(
    (nextZoom: number, anchorX?: number, anchorY?: number) => {
      if (!naturalSize.width || !naturalSize.height) return;
      const targetZoom = clamp(Math.round(nextZoom * 100) / 100, MIN_ZOOM, MAX_ZOOM);
      const beforeScale = baseScale * zoom || 1;
      const nextScale = baseScale * targetZoom || 1;
      const rect = viewportRef.current?.getBoundingClientRect();
      const localX =
        anchorX === undefined || !rect
          ? viewportSize / 2
          : clamp(anchorX - rect.left, 0, viewportSize);
      const localY =
        anchorY === undefined || !rect
          ? viewportSize / 2
          : clamp(anchorY - rect.top, 0, viewportSize);
      const relX = (localX - imageLeft) / beforeScale;
      const relY = (localY - imageTop) / beforeScale;
      const nextBaseLeft = (viewportSize - naturalSize.width * nextScale) / 2;
      const nextBaseTop = (viewportSize - naturalSize.height * nextScale) / 2;
      const nextOffset = clampOffset(
        localX - relX * nextScale - nextBaseLeft,
        localY - relY * nextScale - nextBaseTop,
        nextScale,
        naturalSize.width,
        naturalSize.height,
      );
      setZoom(targetZoom);
      setOffset(nextOffset);
    },
    [baseScale, clampOffset, imageLeft, imageTop, naturalSize, viewportSize, zoom],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canConfirm || !event.isPrimary || event.pointerType === "touch") return;
    const startX = event.clientX;
    const startY = event.clientY;
    const startOffsetX = offset.x;
    const startOffsetY = offset.y;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const onMove = (moveEvent: PointerEvent) => {
      setOffset(
        clampOffset(
          startOffsetX + moveEvent.clientX - startX,
          startOffsetY + moveEvent.clientY - startY,
          currentScale,
          naturalSize.width,
          naturalSize.height,
        ),
      );
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const handleWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (!canConfirm) return;
    applyZoom(zoom + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP), event.clientX, event.clientY);
  };

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!canConfirm) return;
    if (event.touches.length === 1) {
      const touch = event.touches[0]!;
      touchState.current = {
        ...touchState.current,
        mode: "drag",
        startX: touch.clientX,
        startY: touch.clientY,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
      };
    } else if (event.touches.length === 2) {
      const distance = getTouchDistance(event.touches);
      if (distance > 0) {
        touchState.current = {
          ...touchState.current,
          mode: "pinch",
          pinchDistance: distance,
          pinchZoom: zoom,
        };
      }
    }
  };

  const handleTouchMove = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!canConfirm) return;
    const state = touchState.current;
    if (state.mode === "drag" && event.touches.length === 1) {
      const touch = event.touches[0]!;
      setOffset(
        clampOffset(
          state.startOffsetX + touch.clientX - state.startX,
          state.startOffsetY + touch.clientY - state.startY,
          currentScale,
          naturalSize.width,
          naturalSize.height,
        ),
      );
    } else if (event.touches.length === 2 && state.pinchDistance > 0) {
      const distance = getTouchDistance(event.touches);
      const center = getTouchCenter(event.touches);
      if (distance > 0) {
        applyZoom(state.pinchZoom * (distance / state.pinchDistance), center.x, center.y);
      }
    }
  };

  const handleTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 0) {
      touchState.current.mode = "none";
    } else if (event.touches.length === 1) {
      const touch = event.touches[0]!;
      touchState.current = {
        ...touchState.current,
        mode: "drag",
        startX: touch.clientX,
        startY: touch.clientY,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
      };
    }
  };

  const handleConfirm = async () => {
    if (!canConfirm || confirming || !file || !imageRef.current) return;
    setConfirming(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = exportSize;
      canvas.height = exportSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        onError?.("图片导出失败，请重试");
        return;
      }
      const sourceX = -imageLeft / currentScale;
      const sourceY = -imageTop / currentScale;
      const sourceSize = viewportSize / currentScale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        imageRef.current,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        exportSize,
        exportSize,
      );
      const outputType = file.type === MIME_PNG ? MIME_PNG : MIME_JPEG;
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, outputType, outputType === MIME_JPEG ? 0.92 : undefined);
      });
      if (!blob) {
        onError?.("图片导出失败，请重试");
        return;
      }
      const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
      const outFile = new File(
        [blob],
        `${baseName}-crop.${outputType === MIME_PNG ? "png" : "jpg"}`,
        { type: outputType },
      );
      await onConfirm(outFile);
      onOpenChange(false);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onExitComplete={handleExitComplete}
      title={title}
      busy={confirming}
      footer={
        <>
          <Button variant="secondary" disabled={confirming} onClick={resetTransform}>
            重置
          </Button>
          <Button disabled={confirming} onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button
            variant="primary"
            disabled={!canConfirm}
            busy={confirming}
            onClick={() => void handleConfirm()}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="ui-image-cropper">
        <p className="ui-image-cropper-tips">{tips}</p>
        <div className="ui-image-cropper-shell">
          <div
            ref={viewportRef}
            className="ui-image-cropper-viewport"
            data-shape={shape}
            style={{ width: `${viewportSize}px`, height: `${viewportSize}px` }}
            onPointerDown={handlePointerDown}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            {previewUrl && (
              <img
                ref={imageRef}
                src={previewUrl}
                alt="裁剪预览"
                draggable={false}
                className="ui-image-cropper-image"
                style={{
                  width: `${displayedWidth}px`,
                  height: `${displayedHeight}px`,
                  left: `${imageLeft}px`,
                  top: `${imageTop}px`,
                }}
              />
            )}
            <div className="ui-image-cropper-mask" />
          </div>
        </div>
        <div className="ui-image-cropper-controls">
          <div className="ui-image-cropper-label-row">
            <span>缩放</span>
            <span>{Math.round(zoom * 100)}%</span>
          </div>
          <Slider
            aria-label="缩放"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            disabled={!canConfirm}
            onValueChange={(value) => applyZoom(value)}
          />
        </div>
      </div>
    </Dialog>
  );
}
