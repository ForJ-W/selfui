import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "./cn";
import { useControlSize } from "./control-context";
import { usePresence } from "./presence";
import type { ControlSize } from "./types";

// Dates are handled as local calendar days. Comparing them through timestamps
// would break on DST boundaries, so every derived day is built from parts.
const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) =>
  new Date(date.getFullYear(), date.getMonth() + months, 1);
const sameDay = (left: Date, right: Date) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate();
const dayKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
const pad = (value: number) => String(value).padStart(2, "0");
const formatDay = (date: Date | null) =>
  date
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : "";
/** Reads the ISO calendar day out of a typed value, or null when it is not one. */
export function parseDay(value: string): Date | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  )
    return null;
  return date;
}
const weekStartIndex = (weekStartsOn: number) =>
  ((weekStartsOn % 7) + 7) % 7;
const startOfWeek = (date: Date, weekStartsOn: number) =>
  addDays(date, -((date.getDay() - weekStartIndex(weekStartsOn) + 7) % 7));
const inRange = (date: Date, min?: Date, max?: Date) =>
  (!min || startOfDay(date).getTime() >= startOfDay(min).getTime()) &&
  (!max || startOfDay(date).getTime() <= startOfDay(max).getTime());

export type DateFieldLabels = {
  calendar: string;
  today: string;
  clear: string;
  previousMonth: string;
  nextMonth: string;
};
export type DateFieldProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "size" | "min" | "max"
> & {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  min?: Date;
  max?: Date;
  size?: ControlSize;
  weekStartsOn?: number;
  locale?: Intl.LocalesArgument;
  clearable?: boolean;
  labels?: Partial<DateFieldLabels>;
  ref?: Ref<HTMLInputElement>;
};

/**
 * A text field with a calendar popover. The calendar is rendered by the library
 * rather than by the browser, so its look and its keyboard model are the same
 * on every platform.
 */
export function DateField({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  size,
  weekStartsOn = 1,
  locale,
  clearable = true,
  labels,
  className,
  disabled,
  id,
  name,
  form,
  placeholder = "YYYY-MM-DD",
  ref,
  ...props
}: DateFieldProps) {
  const resolvedSize = useControlSize(size);
  const words: DateFieldLabels = {
    calendar: "选择日期",
    today: "今天",
    clear: "清除",
    previousMonth: "上个月",
    nextMonth: "下个月",
    ...labels,
  };
  const controlled = value !== undefined;
  const [inner, setInner] = useState<Date | null>(
    () => (controlled ? (value ?? null) : (defaultValue ?? null)),
  );
  const selected = controlled ? (value ?? null) : inner;
  const [draft, setDraft] = useState(() => formatDay(selected));
  const [open, setOpen] = useState(false);
  const [activeDay, setActiveDay] = useState<Date>(() =>
    startOfDay(selected ?? new Date()),
  );
  const [view, setView] = useState<Date>(() => addMonths(selected ?? new Date(), 0));
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const popoverPresence = usePresence(open);
  const setPopoverNode = useCallback(
    (node: HTMLDivElement | null) => {
      popoverRef.current = node;
      popoverPresence.ref(node);
    },
    [popoverPresence.ref],
  );
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const commit = useCallback(
    (next: Date | null) => {
      if (!controlled) setInner(next);
      setDraft(formatDay(next));
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );

  // Keep the visible text in step with a value the host changes from outside.
  const lastValue = useRef(selected);
  useEffect(() => {
    if (lastValue.current === selected) return;
    lastValue.current = selected;
    setDraft(formatDay(selected));
  }, [selected]);

  // Typed text is reconciled on blur or Enter, never per keystroke: a
  // half-typed day such as "2027-02-3" is already a valid date.
  const commitDraft = (): Date | null => {
    const parsed = parseDay(draft);
    if (parsed && inRange(parsed, min, max)) {
      commit(parsed);
      return parsed;
    }
    if (draft.trim()) {
      commit(selected);
      return selected;
    }
    commit(null);
    return null;
  };

  const openCalendar = () => {
    const base =
      draft !== formatDay(selected)
        ? (commitDraft() ?? new Date())
        : (selected ?? new Date());
    setActiveDay(startOfDay(base));
    setView(addMonths(base, 0));
    setOpen(true);
  };

  const close = useCallback(
    (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) inputRef.current?.focus();
    },
    [],
  );

  const choose = useCallback(
    (day: Date) => {
      if (!inRange(day, min, max)) return;
      commit(startOfDay(day));
      close();
    },
    [close, commit, max, min],
  );

  // Place the popover under the field, flipping above it and clamping to the
  // viewport when the card sits near an edge.
  const reposition = useCallback(() => {
    const field = fieldRef.current?.getBoundingClientRect();
    const popover = popoverRef.current;
    const width = popover?.offsetWidth ?? 272;
    const height = popover?.offsetHeight ?? 344;
    if (!field) return;
    const margin = 10;
    let left = field.left;
    if (left + width > window.innerWidth - margin)
      left = window.innerWidth - width - margin;
    left = Math.max(margin, left);
    const below = field.bottom + 6;
    const above = field.top - height - 6;
    const placement =
      below + height > window.innerHeight - margin && above > margin
        ? above
        : Math.max(margin, Math.min(below, window.innerHeight - height - margin));
    setPosition({ top: placement, left });
  }, []);

  useLayoutEffect(() => {
    if (!popoverPresence.mounted) return;
    reposition();
    const frame = requestAnimationFrame(reposition);
    return () => cancelAnimationFrame(frame);
  }, [popoverPresence.mounted, reposition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (
        fieldRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      )
        return;
      close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    const onViewport = () => reposition();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onViewport);
    window.addEventListener("scroll", onViewport, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onViewport);
      window.removeEventListener("scroll", onViewport, true);
    };
  }, [close, open, reposition]);

  // Only the active day is tabbable; the grid moves through the rest.
  useEffect(() => {
    if (!open) return;
    dayRefs.current.get(dayKey(activeDay))?.focus();
  }, [activeDay, open]);

  const moveActive = (day: Date) => {
    setActiveDay(day);
    if (day.getMonth() !== view.getMonth() || day.getFullYear() !== view.getFullYear())
      setView(addMonths(day, 0));
  };

  // A month shift keeps the day-of-month unless the target month is shorter.
  const keepDay = (monthStart: Date, from: Date) => {
    const lastDay = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth() + 1,
      0,
    ).getDate();
    return new Date(
      monthStart.getFullYear(),
      monthStart.getMonth(),
      Math.min(from.getDate(), lastDay),
    );
  };

  // The nav buttons move the visible month and the focused day together, so the
  // keyboard never lands on a day that is no longer rendered.
  const shiftMonth = (months: number) => {
    setView(addMonths(view, months));
    const next = keepDay(addMonths(activeDay, months), activeDay);
    if (inRange(next, min, max)) setActiveDay(next);
  };

  const onGridKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const key = event.key;
    let next: Date | null = null;
    if (key === "ArrowLeft") next = addDays(activeDay, -1);
    else if (key === "ArrowRight") next = addDays(activeDay, 1);
    else if (key === "ArrowUp") next = addDays(activeDay, -7);
    else if (key === "ArrowDown") next = addDays(activeDay, 7);
    else if (key === "Home") next = startOfWeek(activeDay, weekStartsOn);
    else if (key === "End") next = addDays(startOfWeek(activeDay, weekStartsOn), 6);
    else if (key === "PageUp") next = keepDay(addMonths(activeDay, -1), activeDay);
    else if (key === "PageDown") next = keepDay(addMonths(activeDay, 1), activeDay);
    else if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(activeDay);
      return;
    } else if (key === "Tab") {
      close(false);
      return;
    } else return;
    event.preventDefault();
    moveActive(next);
  };

  const monthLabel = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  }).format(view);
  const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const firstWeekday = startOfWeek(view, weekStartsOn);
  const weeks: Date[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const row: Date[] = [];
    for (let day = 0; day < 7; day += 1)
      row.push(addDays(firstWeekday, week * 7 + day));
    weeks.push(row);
  }
  const today = startOfDay(new Date());
  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    weekdayFormat.format(addDays(firstWeekday, index)),
  );

  return (
    <div
      className={cn("ui-date-field", className)}
      data-sf-component="date-field"
      data-size={resolvedSize}
      data-disabled={disabled ? "" : undefined}
      data-open={open ? "" : undefined}
      ref={fieldRef}
    >
      <div className="ui-date-input-shell">
        <input
          {...props}
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          id={id}
          form={form}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          className="ui-input ui-date-input"
          data-size={resolvedSize}
          disabled={disabled}
          value={draft}
          placeholder={placeholder}
          aria-invalid={props["aria-invalid"]}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="dialog"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && !open) {
              event.preventDefault();
              openCalendar();
            }
            if (event.key === "Enter") {
              // Typed dates commit on Enter or blur, never per keystroke: a
              // half-typed day such as "2027-02-3" is already a valid date.
              event.preventDefault();
              commitDraft();
            }
            props.onKeyDown?.(event);
          }}
          onBlur={commitDraft}
        />
        <button
          type="button"
          className="ui-date-trigger"
          aria-label={words.calendar}
          aria-expanded={open}
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => (open ? close(false) : openCalendar())}
        >
          <CalendarDays aria-hidden="true" />
        </button>
      </div>
      {popoverPresence.mounted &&
        createPortal(
          <div
            ref={setPopoverNode}
            className="ui-date-popover"
            data-state={popoverPresence.state}
            role="dialog"
            aria-label={words.calendar}
            style={{
              top: position.top,
              left: position.left,
              pointerEvents: popoverPresence.state === "closed" ? "none" : "auto",
            }}
            onAnimationEnd={popoverPresence.onAnimationEnd}
            onMouseDown={(event) => event.preventDefault()}
          >
            <div className="ui-date-head">
              <button
                type="button"
                className="ui-date-nav"
                aria-label={words.previousMonth}
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <span className="ui-date-title" aria-live="polite">
                {monthLabel}
              </span>
              <button
                type="button"
                className="ui-date-nav"
                aria-label={words.nextMonth}
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
            <div className="ui-date-weekdays" aria-hidden="true">
              {weekdayLabels.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>
            <div className="ui-date-grid" role="group" onKeyDown={onGridKeyDown}>
              {weeks.flat().map((day) => {
                const key = dayKey(day);
                const outside = day.getMonth() !== view.getMonth();
                const isToday = sameDay(day, today);
                const isSelected = !!selected && sameDay(day, selected);
                const blocked = !inRange(day, min, max);
                return (
                  <button
                    key={key}
                    type="button"
                    ref={(node) => {
                      if (node) dayRefs.current.set(key, node);
                      else dayRefs.current.delete(key);
                    }}
                    className="ui-date-day"
                    data-outside={outside ? "" : undefined}
                    data-today={isToday ? "" : undefined}
                    data-selected={isSelected ? "" : undefined}
                    aria-pressed={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={`${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`}
                    tabIndex={activeDay.getTime() === day.getTime() ? 0 : -1}
                    disabled={blocked}
                    onClick={() => choose(day)}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
            <div className="ui-date-foot">
              <button
                type="button"
                className="ui-date-link"
                disabled={!inRange(today, min, max)}
                onClick={() => choose(today)}
              >
                {words.today}
              </button>
              {clearable && selected && (
                <button
                  type="button"
                  className="ui-date-link"
                  onClick={() => {
                    commit(null);
                    close();
                  }}
                >
                  <X aria-hidden="true" />
                  {words.clear}
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={formatDay(selected)}
          disabled={disabled}
        />
      )}
    </div>
  );
}
