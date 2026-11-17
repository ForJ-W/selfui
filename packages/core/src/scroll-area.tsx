import {
  forwardRef,
  useEffect,
  useRef,
  type ForwardedRef,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "./cn";
import { scrollMetrics } from "./scroll-metrics";
import { measureScrollViewport } from "./scroll-viewport";

export type ScrollAreaAxis = "vertical" | "horizontal" | "both";
export type ScrollAreaProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  axis?: ScrollAreaAxis;
  children: ReactNode;
};
type ScrollAreaDrag = {
  axis: "vertical" | "horizontal";
  pointerId: number;
  startPointer: number;
  startScroll: number;
  thumbSize: number;
  trackSize: number;
  maxScroll: number;
};
type ScrollAreaGeometry = {
  clientWidth: number;
  clientHeight: number;
  scrollWidth: number;
  scrollHeight: number;
  verticalOverflow: boolean;
  horizontalOverflow: boolean;
  verticalSize: number;
  horizontalSize: number;
  verticalMaximum: number;
  horizontalMaximum: number;
  verticalTravel: number;
  horizontalTravel: number;
};
const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));
function assignRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export function useScrollArea(axis: ScrollAreaAxis = "vertical") {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLSpanElement | null>(null);
  const verticalThumbRef = useRef<HTMLSpanElement | null>(null);
  const horizontalThumbRef = useRef<HTMLSpanElement | null>(null);
  const geometryRef = useRef<ScrollAreaGeometry | null>(null);
  const dragRef = useRef<ScrollAreaDrag | null>(null);
  const pointerInside = useRef(false);
  const scrollingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const updateScrollbarVisibility = () => {
    const root = rootRef.current;
    if (!root) return;
    const activeElement = document.activeElement;
    const focusVisible =
      activeElement instanceof Element &&
      activeElement.matches(":focus-visible");
    const visible =
      pointerInside.current ||
      root.dataset.scrolling === "true" ||
      (activeElement instanceof Node &&
        root.contains(activeElement) &&
        focusVisible);
    root.toggleAttribute("data-scroll-visible", visible);
  };
  const markScrolling = () => {
    const root = rootRef.current;
    if (!root) return;
    root.dataset.scrolling = "true";
    root.dataset.scrollVisible = "true";
    clearTimeout(scrollingTimer.current);
    scrollingTimer.current = setTimeout(() => {
      delete root.dataset.scrolling;
      updateScrollbarVisibility();
    }, 1200);
  };
  const setThumbPosition = (
    dragAxis: "vertical" | "horizontal",
    position: number,
  ) => {
    const verticalThumb = verticalThumbRef.current;
    const horizontalThumb = horizontalThumbRef.current;
    const geometry = geometryRef.current;
    if (!verticalThumb || !horizontalThumb || !geometry) return;
    if (dragAxis === "vertical" && geometry.verticalOverflow) {
      const offset =
        geometry.verticalMaximum > 0
          ? (clamp(position, 0, geometry.verticalMaximum) *
              geometry.verticalTravel) /
            geometry.verticalMaximum
          : 0;
      verticalThumb.style.transform = `translate3d(0, ${offset}px, 0)`;
      return;
    }
    if (dragAxis === "horizontal" && geometry.horizontalOverflow) {
      const offset =
        geometry.horizontalMaximum > 0
          ? (clamp(position, 0, geometry.horizontalMaximum) *
              geometry.horizontalTravel) /
            geometry.horizontalMaximum
          : 0;
      horizontalThumb.style.transform = `translate3d(${offset}px, 0, 0)`;
    }
  };
  const syncThumbPosition = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const scrollTop = viewport.scrollTop;
    const scrollLeft = viewport.scrollLeft;
    setThumbPosition("vertical", scrollTop);
    setThumbPosition("horizontal", scrollLeft);
  };
  const measure = () => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    const rail = railRef.current;
    const verticalThumb = verticalThumbRef.current;
    const horizontalThumb = horizontalThumbRef.current;
    if (!root || !viewport || !rail || !verticalThumb || !horizontalThumb)
      return;
    const native = measureScrollViewport(viewport);
    // Complete every layout read before mutating the overlay so resizing the
    // content cannot turn this into a read/write/read layout thrash.
    const rootRect = root.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    const verticalOverflow =
      axis !== "horizontal" && native.scrollHeight > native.clientHeight + 1;
    const horizontalOverflow =
      axis !== "vertical" && native.scrollWidth > native.clientWidth + 1;
    const verticalMetrics = scrollMetrics(
      native.clientHeight,
      native.scrollHeight,
      horizontalOverflow,
    );
    const horizontalMetrics = scrollMetrics(
      native.clientWidth,
      native.scrollWidth,
      verticalOverflow,
    );
    geometryRef.current = {
      ...native,
      verticalOverflow,
      horizontalOverflow,
      verticalSize: verticalMetrics.size,
      horizontalSize: horizontalMetrics.size,
      verticalMaximum: verticalMetrics.maximum,
      horizontalMaximum: horizontalMetrics.maximum,
      verticalTravel: verticalMetrics.travel,
      horizontalTravel: horizontalMetrics.travel,
    };
    root.toggleAttribute("data-overflow-y", verticalOverflow);
    root.toggleAttribute("data-overflow-x", horizontalOverflow);
    if (verticalOverflow) {
      verticalThumb.style.height = `${verticalMetrics.size}px`;
    }
    if (horizontalOverflow) {
      horizontalThumb.style.width = `${horizontalMetrics.size}px`;
      horizontalThumb.style.top = `${Math.max(2, native.clientHeight - 10)}px`;
    }
    // The overlay is outside the scroll content. Align it with the native
    // viewport only when geometry changes, never during scroll updates.
    rail.style.left = `${Math.max(
      0,
      viewportRect.left - rootRect.left - root.clientLeft,
    )}px`;
    rail.style.top = `${Math.max(
      0,
      viewportRect.top - rootRect.top - root.clientTop,
    )}px`;
    rail.style.width = `${native.clientWidth}px`;
    rail.style.height = `${native.clientHeight}px`;
    syncThumbPosition();
  };
  useEffect(() => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!root || !viewport) return;
    let frame = 0;
    const schedule = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
    };
    const onScroll = () => {
      syncThumbPosition();
      markScrolling();
    };
    const onPointerEnter = () => {
      pointerInside.current = true;
      updateScrollbarVisibility();
    };
    const onPointerLeave = () => {
      pointerInside.current = false;
      updateScrollbarVisibility();
    };
    const onPointerUp = (event: PointerEvent) => {
      // A captured thumb can keep receiving pointer events after the pointer
      // has left the scroll host, so pointerleave is not always dispatched on
      // the host. Re-check the actual pointer position when the drag ends.
      const target = document.elementFromPoint?.(event.clientX, event.clientY);
      if (!(target instanceof Node && root.contains(target))) {
        pointerInside.current = false;
        updateScrollbarVisibility();
      }
    };
    const onFocusIn = () => updateScrollbarVisibility();
    const onFocusOut = () => {
      requestAnimationFrame(updateScrollbarVisibility);
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);
    root.addEventListener("pointerup", onPointerUp);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    resizeObserver?.observe(root);
    resizeObserver?.observe(viewport);
    const observedContent = new Set<Element>();
    const observeContent = () => {
      if (!resizeObserver) return;
      for (const child of observedContent) {
        if (child.parentElement === viewport) continue;
        resizeObserver.unobserve(child);
        observedContent.delete(child);
      }
      for (const child of viewport.children) {
        if (observedContent.has(child)) continue;
        resizeObserver.observe(child);
        observedContent.add(child);
      }
    };
    observeContent();
    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            observeContent();
            schedule();
          });
    mutationObserver?.observe(viewport, {
      subtree: true,
      childList: true,
    });
    schedule();
    return () => {
      viewport.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("pointerup", onPointerUp);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(scrollingTimer.current);
      delete root.dataset.scrolling;
      delete root.dataset.scrollVisible;
      pointerInside.current = false;
    };
  }, [axis]);
  const startDrag =
    (dragAxis: "vertical" | "horizontal") =>
    (event: ReactPointerEvent<HTMLSpanElement>) => {
      if (event.button !== 0) return;
      const viewport = viewportRef.current;
      if (!viewport) return;
      if (!geometryRef.current) measure();
      const geometry = geometryRef.current;
      if (!geometry) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      const vertical = dragAxis === "vertical";
      dragRef.current = {
        axis: dragAxis,
        pointerId: event.pointerId,
        startPointer: vertical ? event.clientY : event.clientX,
        startScroll: vertical ? viewport.scrollTop : viewport.scrollLeft,
        thumbSize: vertical ? geometry.verticalSize : geometry.horizontalSize,
        trackSize: vertical
          ? geometry.clientHeight - (geometry.horizontalOverflow ? 14 : 4)
          : geometry.clientWidth - (geometry.verticalOverflow ? 14 : 4),
        maxScroll: vertical
          ? geometry.verticalMaximum
          : geometry.horizontalMaximum,
      };
      markScrolling();
    };
  const moveDrag = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const vertical = drag.axis === "vertical";
    const delta =
      (vertical ? event.clientY : event.clientX) - drag.startPointer;
    const travel = Math.max(1, drag.trackSize - drag.thumbSize);
    const scrollBy = (delta / travel) * drag.maxScroll;
    const next = clamp(drag.startScroll + scrollBy, 0, drag.maxScroll);
    if (vertical) viewport.scrollTop = next;
    else viewport.scrollLeft = next;
    // The native scroll event confirms this position. Updating the thumb
    // immediately avoids a visible one-frame lag while dragging.
    setThumbPosition(drag.axis, next);
    markScrolling();
  };
  const endDrag = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    markScrolling();
  };
  const rail = (
    <span ref={railRef} className="ui-scroll-area-rail" aria-hidden="true">
      <span
        ref={verticalThumbRef}
        className="ui-scroll-area-thumb ui-scroll-area-thumb-y"
        onPointerDown={startDrag("vertical")}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      />
      <span
        ref={horizontalThumbRef}
        className="ui-scroll-area-thumb ui-scroll-area-thumb-x"
        onPointerDown={startDrag("horizontal")}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      />
    </span>
  );
  return { rootRef, viewportRef, rail };
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea(
    { axis = "vertical", className, children, tabIndex = 0, style, ...props },
    forwardedRef,
  ) {
    const { rootRef, viewportRef, rail } = useScrollArea(axis);
    return (
      <div
        ref={rootRef}
        style={style}
        className={cn("ui-scroll-area", `ui-scroll-area-${axis}`, className)}
        data-ui-scroll-area=""
        data-scroll-axis={axis}
      >
        <div
          {...props}
          ref={(node) => {
            viewportRef.current = node;
            assignRef(forwardedRef, node);
          }}
          tabIndex={tabIndex}
          className="ui-scroll-area-viewport"
          data-ui-scroll-area-viewport=""
          data-scroll-axis={axis}
        >
          {children}
        </div>
        {rail}
      </div>
    );
  },
);
