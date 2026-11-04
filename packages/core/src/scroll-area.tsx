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
const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));
function assignRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export function useScrollArea(axis: ScrollAreaAxis = "vertical") {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLSpanElement | null>(null);
  const verticalThumbRef = useRef<HTMLSpanElement | null>(null);
  const horizontalThumbRef = useRef<HTMLSpanElement | null>(null);
  const dragRef = useRef<ScrollAreaDrag | null>(null);
  const pointerInside = useRef(false);
  const scrollingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const updateScrollbarVisibility = () => {
    const area = areaRef.current;
    if (!area) return;
    const activeElement = document.activeElement;
    const focusOwner =
      activeElement instanceof Element
        ? activeElement.closest(".ui-scroll-area")
        : null;
    // A pointer click also focuses the scroll host (tabIndex=0). Keep the
    // scrollbar visible for keyboard focus, but let a pointer leave hide it
    // after a click just like it does before the click.
    const focusVisible =
      activeElement instanceof Element &&
      activeElement.matches(":focus-visible");
    const visible =
      pointerInside.current ||
      area.dataset.scrolling === "true" ||
      (focusOwner === area && focusVisible);
    area.toggleAttribute("data-scroll-visible", visible);
  };
  const markScrolling = () => {
    const area = areaRef.current;
    if (!area) return;
    area.dataset.scrolling = "true";
    area.dataset.scrollVisible = "true";
    clearTimeout(scrollingTimer.current);
    scrollingTimer.current = setTimeout(() => {
      delete area.dataset.scrolling;
      updateScrollbarVisibility();
    }, 1200);
  };
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const rail = railRef.current;
      const verticalThumb = verticalThumbRef.current;
      const horizontalThumb = horizontalThumbRef.current;
      if (!rail || !verticalThumb || !horizontalThumb) return;
      const viewport = measureScrollViewport(area, rail);
      rail.style.transform = `translate3d(${viewport.scrollLeft}px, ${viewport.scrollTop}px, 0)`;
      const verticalOverflow =
        axis !== "horizontal" && viewport.scrollHeight > viewport.clientHeight + 1;
      const horizontalOverflow =
        axis !== "vertical" && viewport.scrollWidth > viewport.clientWidth + 1;
      area.toggleAttribute("data-overflow-y", verticalOverflow);
      area.toggleAttribute("data-overflow-x", horizontalOverflow);
      if (verticalOverflow) {
        const metrics = scrollMetrics(viewport.clientHeight, viewport.scrollHeight, horizontalOverflow, viewport.scrollTop);
        verticalThumb.style.height = `${metrics.size}px`;
        verticalThumb.style.transform = `translate3d(0, ${metrics.offset}px, 0)`;
      }
      if (horizontalOverflow) {
        const metrics = scrollMetrics(viewport.clientWidth, viewport.scrollWidth, verticalOverflow, viewport.scrollLeft);
        horizontalThumb.style.width = `${metrics.size}px`;
        horizontalThumb.style.top = `${Math.max(2, viewport.clientHeight - 10)}px`;
        horizontalThumb.style.transform = `translate3d(${metrics.offset}px, 0, 0)`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const onScroll = () => {
      sync();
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
      if (!(target instanceof Node && area.contains(target))) {
        pointerInside.current = false;
        updateScrollbarVisibility();
      }
    };
    const onFocusIn = () => updateScrollbarVisibility();
    const onFocusOut = () => {
      requestAnimationFrame(updateScrollbarVisibility);
    };
    area.addEventListener("scroll", onScroll, { passive: true });
    area.addEventListener("pointerenter", onPointerEnter);
    area.addEventListener("pointerleave", onPointerLeave);
    area.addEventListener("pointerup", onPointerUp);
    area.addEventListener("focusin", onFocusIn);
    area.addEventListener("focusout", onFocusOut);
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    resizeObserver?.observe(area);
    const observedContent = new Set<Element>();
    const observeContent = () => {
      if (!resizeObserver) return;
      for (const child of observedContent) {
        if (child.parentElement === area) continue;
        resizeObserver.unobserve(child);
        observedContent.delete(child);
      }
      for (const child of area.children) {
        if (child === railRef.current || observedContent.has(child)) continue;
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
    mutationObserver?.observe(area, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    schedule();
    return () => {
      area.removeEventListener("scroll", onScroll);
      area.removeEventListener("pointerenter", onPointerEnter);
      area.removeEventListener("pointerleave", onPointerLeave);
      area.removeEventListener("pointerup", onPointerUp);
      area.removeEventListener("focusin", onFocusIn);
      area.removeEventListener("focusout", onFocusOut);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(scrollingTimer.current);
      delete area.dataset.scrolling;
      delete area.dataset.scrollVisible;
      pointerInside.current = false;
    };
  }, [axis]);
  const startDrag =
    (dragAxis: "vertical" | "horizontal") =>
    (event: ReactPointerEvent<HTMLSpanElement>) => {
      if (event.button !== 0) return;
      const area = areaRef.current;
      if (!area) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      const vertical = dragAxis === "vertical";
      dragRef.current = {
        axis: dragAxis,
        pointerId: event.pointerId,
        startPointer: vertical ? event.clientY : event.clientX,
        startScroll: vertical ? area.scrollTop : area.scrollLeft,
        thumbSize: vertical
          ? event.currentTarget.offsetHeight
          : event.currentTarget.offsetWidth,
        trackSize: vertical
          ? area.clientHeight - (area.hasAttribute("data-overflow-x") ? 14 : 4)
          : area.clientWidth - (area.hasAttribute("data-overflow-y") ? 14 : 4),
        maxScroll: vertical
          ? area.scrollHeight - area.clientHeight
          : area.scrollWidth - area.clientWidth,
      };
      markScrolling();
    };
  const moveDrag = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    const area = areaRef.current;
    if (!drag || !area || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const vertical = drag.axis === "vertical";
    const delta =
      (vertical ? event.clientY : event.clientX) - drag.startPointer;
    const maximum = vertical
      ? area.scrollHeight - area.clientHeight
      : area.scrollWidth - area.clientWidth;
    const travel = Math.max(1, drag.trackSize - drag.thumbSize);
    const scrollBy = (delta / travel) * Math.min(maximum, drag.maxScroll);
    if (vertical) area.scrollTop = drag.startScroll + scrollBy;
    else area.scrollLeft = drag.startScroll + scrollBy;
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
  return { areaRef, rail };
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea(
    { axis = "vertical", className, children, tabIndex = 0, ...props },
    forwardedRef,
  ) {
    const { areaRef, rail } = useScrollArea(axis);
    return (
      <div
        {...props}
        ref={(node) => {
          areaRef.current = node;
          assignRef(forwardedRef, node);
        }}
        tabIndex={tabIndex}
        className={cn("ui-scroll-area", `ui-scroll-area-${axis}`, className)}
        data-ui-scroll-area=""
        data-scroll-axis={axis}
      >
        {rail}
        {children}
      </div>
    );
  },
);
