import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { prefersReducedMotion } from "./collapse-motion";
import { useSlidingHighlight } from "./sliding-highlight";

export type CarouselItem = {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export type CarouselProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  items: readonly CarouselItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  label?: string;
  controlsLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  autoPlayMs?: number;
  pauseOnInteraction?: boolean;
  keepMounted?: boolean;
  showControls?: boolean;
  showArrows?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
  stageClassName?: string;
  stageRef?: RefObject<HTMLDivElement | null>;
};

export function Carousel({
  items,
  activeId,
  defaultActiveId,
  onActiveIdChange,
  label = "轮播展示",
  controlsLabel = "切换内容",
  previousLabel = "上一项",
  nextLabel = "下一项",
  autoPlayMs = 0,
  pauseOnInteraction = true,
  keepMounted = false,
  showControls = true,
  showArrows = true,
  header,
  footer,
  stageClassName,
  stageRef,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: CarouselProps) {
  const controlled = activeId !== undefined;
  const fallbackId = items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? "";
  const [localId, setLocalId] = useState(defaultActiveId ?? fallbackId);
  const currentId = controlled ? activeId : localId;
  const currentIndex = Math.max(
    0,
    items.findIndex((item) => item.id === currentId),
  );
  const current = items[currentIndex] ?? items[0];

  const [visitedIds, setVisitedIds] = useState<string[]>(() =>
    current ? [current.id] : [],
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const onChangeRef = useRef(onActiveIdChange);
  onChangeRef.current = onActiveIdChange;

  useEffect(() => {
    if (!current) return;
    setVisitedIds((existing) =>
      existing.includes(current.id) ? existing : [...existing, current.id],
    );
  }, [current]);

  const selectById = useCallback(
    (nextId: string) => {
      const target = items.find((item) => item.id === nextId);
      if (!target || target.disabled) return;
      if (!controlled) setLocalId(nextId);
      onChangeRef.current?.(nextId);
    },
    [controlled, items],
  );

  const step = useCallback(
    (delta: 1 | -1) => {
      if (items.length <= 1) return;
      for (let offset = 1; offset <= items.length; offset += 1) {
        const candidate =
          items[(currentIndex + delta * offset + items.length) % items.length];
        if (candidate && !candidate.disabled) {
          selectById(candidate.id);
          return;
        }
      }
    },
    [currentIndex, items, selectById],
  );

  const enabledCount = items.filter((item) => !item.disabled).length;
  const paused = pauseOnInteraction && (hovered || focused);

  useEffect(() => {
    if (autoPlayMs <= 0 || enabledCount <= 1 || paused) return;
    if (prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      step(1);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [autoPlayMs, enabledCount, paused, step]);

  const { ref: tabsRef, box: highlightBox } =
    useSlidingHighlight<HTMLDivElement>(current?.id, '[aria-pressed="true"]');

  const mountedItems = keepMounted
    ? items.filter((item) => item.id === current?.id || visitedIds.includes(item.id))
    : items;

  const focusTabByIndex = (index: number) => {
    const target = items[index];
    if (!target || target.disabled) return;
    selectById(target.id);
    tabButtonRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (!enabledIndices.length) return;
    const position = enabledIndices.indexOf(index);
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusTabByIndex(enabledIndices[(position + 1) % enabledIndices.length]);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusTabByIndex(
        enabledIndices[(position - 1 + enabledIndices.length) % enabledIndices.length],
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTabByIndex(enabledIndices[0]);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTabByIndex(enabledIndices[enabledIndices.length - 1]);
    }
  };

  return (
    <div
      {...props}
      className={cn("ui-carousel", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={(event) => {
        setHovered(true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setHovered(false);
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        const container = event.currentTarget;
        const relatedInside = container.contains(
          event.relatedTarget as Node | null,
        );
        const iframeFocused =
          typeof document !== "undefined" &&
          document.activeElement instanceof HTMLIFrameElement &&
          container.contains(document.activeElement);
        if (!relatedInside && !iframeFocused) {
          setFocused(false);
        }
        onBlur?.(event);
      }}
    >
      {header}
      {showControls && items.length > 0 && (
        <div className="ui-carousel-bar">
          <div
            ref={tabsRef}
            className="ui-carousel-tabs"
            role="group"
            aria-label={controlsLabel}
            data-sliding={highlightBox ? "" : undefined}
          >
            {highlightBox && (
              <span
                className="ui-carousel-indicator"
                style={{
                  left: highlightBox.left,
                  top: highlightBox.top,
                  width: highlightBox.width,
                  height: highlightBox.height,
                }}
                aria-hidden="true"
              />
            )}
            {items.map((item, idx) => {
              const active = item.id === current?.id;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabButtonRefs.current[idx] = node;
                  }}
                  type="button"
                  disabled={item.disabled}
                  className={cn("ui-carousel-tab", active && "is-active")}
                  aria-pressed={active}
                  onClick={() => selectById(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, idx)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {showArrows && enabledCount > 1 && (
            <div className="ui-carousel-arrows">
              <button
                type="button"
                className="ui-carousel-arrow"
                aria-label={previousLabel}
                onClick={() => step(-1)}
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ui-carousel-arrow"
                aria-label={nextLabel}
                onClick={() => step(1)}
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
      <div ref={stageRef} className={cn("ui-carousel-stage", stageClassName)}>
        {mountedItems.map((item) => {
          const active = item.id === current?.id;
          return (
            <div
              key={item.id}
              className="ui-carousel-slide"
              data-active={active ? "true" : "false"}
              aria-hidden={active ? undefined : true}
              inert={active ? undefined : true}
            >
              {item.content}
            </div>
          );
        })}
      </div>
      {footer}
    </div>
  );
}
