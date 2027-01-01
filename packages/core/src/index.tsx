import { downloadResource } from "./browser-download";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type RefObject,
} from "react";
import { Slot } from "@radix-ui/react-slot";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as AlertPrimitive from "@radix-ui/react-alert-dialog";
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Inbox,
  LoaderCircle,
  MoreHorizontal,
  Search,
  WrapText,
  X,
} from "lucide-react";
import { cn } from "./cn";
import { ScrollArea } from "./scroll-area";
import { Select } from "./select";
import {
  getMaxMotionDurationMs,
  isZeroTransitionDuration,
  useCollapseMotion,
} from "./collapse-motion";
import { ensureFocusModalityTracker } from "./focus-modality";
import { useSlidingHighlight } from "./sliding-highlight";
import { useTabContentMotion } from "./tab-content-motion";
import {
  ControlSizeContext,
  useControlSize,
  useFormLayout,
  type FormLabelAlign,
  type FormLayout,
} from "./control-context";
import type { ControlSize } from "./types";

if (typeof document !== "undefined") {
  ensureFocusModalityTracker();
}
export { cn } from "./cn";
export {
  ScrollArea,
  type ScrollAreaAxis,
  type ScrollAreaProps,
} from "./scroll-area";
export type { ControlSize } from "./types";
const buttonStyle = cva("ui-button", {
  variants: {
    variant: {
      primary: "ui-button-primary",
      secondary: "ui-button-secondary",
      ghost: "ui-button-ghost",
      danger: "ui-button-danger",
    },
    size: {
      default: "",
      small: "ui-button-small",
      large: "ui-button-large",
      icon: "ui-button-icon",
    },
  },
  defaultVariants: { variant: "secondary", size: "default" },
});
export function Button({
  className,
  variant,
  size,
  busy,
  disabled,
  asChild,
  children,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonStyle> & { busy?: boolean; asChild?: boolean }) {
  const inheritedSize = useControlSize();
  const resolvedSize = size ?? inheritedSize;
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(!asChild ? { type: "button" } : {})}
      {...props}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      data-sf-component="button"
      data-variant={variant ?? "secondary"}
      data-size={resolvedSize}
      className={cn(buttonStyle({ variant, size: resolvedSize }), className)}
    >
      {busy ? (
        <>
          <LoaderCircle className="ui-spin" aria-hidden="true" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}
export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  size?: ControlSize;
  /** Directory picker attribute supported by Chromium/WebKit file inputs. */
  webkitdirectory?: string;
};
export function Input({ className, size, ...props }: InputProps) {
  const resolvedSize = useControlSize(size);
  return (
    <input
      data-sf-component="input"
      {...props}
      data-size={resolvedSize}
      className={cn("ui-input", className)}
    />
  );
}
export { Select, type SelectProps } from "./select";
export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
  size,
  layout,
  labelWidth,
  labelAlign,
  required,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
  size?: ControlSize;
  layout?: FormLayout;
  labelWidth?: number | string;
  labelAlign?: FormLabelAlign;
  required?: boolean;
  className?: string;
}) {
  const formCtx = useFormLayout();
  const resolvedSize = size ?? formCtx.size;
  const resolvedLayout = layout ?? formCtx.layout;
  const resolvedAlign = labelAlign ?? formCtx.labelAlign;
  const errorMotion = useCollapseMotion(Boolean(error), error);
  const style: CSSProperties | undefined =
    labelWidth !== undefined
      ? ({
          ["--sf-field-label-width" as string]:
            typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth,
        } as CSSProperties)
      : undefined;
  return (
    <div
      className={cn("ui-field", className)}
      style={style}
      data-sf-component="field"
      data-size={resolvedSize !== "default" ? resolvedSize : undefined}
      data-control-size={resolvedSize}
      data-layout={resolvedLayout !== "vertical" ? resolvedLayout : undefined}
      data-label-align={resolvedLayout === "horizontal" ? resolvedAlign : undefined}
      data-required={required ? "true" : undefined}
    >
      <label htmlFor={htmlFor}>{label}</label>
      <ControlSizeContext.Provider value={resolvedSize}>
        {children}
      </ControlSizeContext.Provider>
      {errorMotion.mounted && (
        <div
          ref={errorMotion.ref}
          className="ui-collapse-motion"
          data-open={errorMotion.open ? "true" : "false"}
          aria-hidden={errorMotion.open ? undefined : true}
          inert={errorMotion.open ? undefined : true}
          onTransitionEnd={errorMotion.onTransitionEnd}
        >
          <div className="ui-collapse-motion-inner">
            <p
              role={errorMotion.open ? "alert" : undefined}
              id={htmlFor ? `${htmlFor}-error` : undefined}
              className="ui-field-error"
            >
              {errorMotion.value}
            </p>
          </div>
        </div>
      )}
      {!error && !errorMotion.mounted && hint && (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="ui-field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
export function Checkbox({
  label,
  indeterminate,
  size,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label: string;
  indeterminate?: boolean;
  size?: ControlSize;
}) {
  const resolvedSize = useControlSize(size);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label
      className="ui-checkbox-target"
      data-sf-component="checkbox"
      data-size={resolvedSize}
    >
      <input
        {...props}
        ref={ref}
        type="checkbox"
        aria-label={label}
        data-size={resolvedSize}
        className="ui-checkbox"
      />
    </label>
  );
}
export type CheckboxFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label: string;
  description?: ReactNode;
  error?: ReactNode;
  indeterminate?: boolean;
  size?: ControlSize;
  className?: string;
};
export function CheckboxField({
  label,
  description,
  error,
  indeterminate,
  size = "default",
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  ...props
}: CheckboxFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `selfui-checkbox-${generatedId.replaceAll(":", "")}`;
  const titleId = `${inputId}-title`;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [ariaDescribedBy, description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div
      className={cn("ui-checkbox-field", className)}
      data-size={size}
      data-invalid={error ? true : undefined}
    >
      <Checkbox
        {...props}
        id={inputId}
        label={label}
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        indeterminate={indeterminate}
        size={size}
      />
      <span className="ui-checkbox-field-copy">
        <label id={titleId} htmlFor={inputId}>
          {label}
        </label>
        {description && (
          <span id={descriptionId} className="ui-checkbox-field-description">
            {description}
          </span>
        )}
        {error && (
          <span id={errorId} className="ui-field-error" role="alert">
            {error}
          </span>
        )}
      </span>
    </div>
  );
}
export type CheckboxGroupOption = {
  value: string;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
};
export function CheckboxGroup({
  label,
  hideLabel = false,
  description,
  error,
  options,
  value,
  defaultValue = [],
  onChange,
  name,
  orientation = "vertical",
  size = "default",
  disabled = false,
  required = false,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  options: CheckboxGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  name?: string;
  orientation?: "vertical" | "horizontal";
  size?: ControlSize;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}) {
  const generatedId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selected = value ?? internalValue;
  const groupId = `selfui-checkbox-group-${generatedId.replaceAll(":", "")}`;
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;
  const describedBy =
    [description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(" ") || undefined;
  const update = (next: string[]) => {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };
  return (
    <fieldset
      className={cn("ui-checkbox-group", className)}
      data-size={size}
      data-orientation={orientation}
      data-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      disabled={disabled}
    >
      <legend className={hideLabel ? "ui-visually-hidden" : undefined}>{label}</legend>
      {description && (
        <p id={descriptionId} className="ui-checkbox-group-description">
          {description}
        </p>
      )}
      <div className="ui-checkbox-group-options">
        {options.map((option) => (
          <CheckboxField
            key={option.value}
            name={name ?? groupId}
            value={option.value}
            label={option.label}
            description={option.description}
            checked={selected.includes(option.value)}
            disabled={disabled || option.disabled}
            size={size}
            onChange={(event) => {
              const next = event.currentTarget.checked
                ? [...selected, option.value]
                : selected.filter((item) => item !== option.value);
              update(next);
            }}
          />
        ))}
      </div>
      {error && (
        <p id={errorId} className="ui-field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
export function Switch({
  label,
  className,
  disabled,
  id,
  size,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label: string;
  size?: ControlSize;
}) {
  const resolvedSize = useControlSize(size);
  const generatedId = useId();
  const inputId = id ?? `selfui-switch-${generatedId.replaceAll(":", "")}`;
  return (
    <label
      className={cn("ui-switch", className)}
      data-sf-component="switch"
      data-size={resolvedSize}
      htmlFor={inputId}
    >
      <input
        {...props}
        id={inputId}
        type="checkbox"
        role="switch"
        aria-checked={props.checked !== undefined ? Boolean(props.checked) : props["aria-checked"]}
        disabled={disabled}
        data-size={resolvedSize}
        className="ui-switch-input"
      />
      <span className="ui-switch-track" aria-hidden="true">
        <span className="ui-switch-thumb" />
      </span>
      <span className="ui-switch-label">{label}</span>
    </label>
  );
}
export type Tone = "success" | "warning" | "danger" | "neutral" | "info";
export function Badge({
  children,
  tone = "neutral",
  dot = false,
  size = "default",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <span
      className={cn(`ui-badge ui-badge-${tone}`, className)}
      data-sf-component="badge"
      data-size={size}
    >
      {dot && <span className="ui-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
export type CapabilityStatus = "OK" | "DEGRADED" | "UNAVAILABLE";
export type CapabilityStatusItem = {
  name: string;
  status: string;
  detail?: ReactNode;
};
export type CapabilityStatusListProps = {
  items: readonly CapabilityStatusItem[];
  label?: string;
  empty?: ReactNode;
  statusLabels?: Partial<Record<CapabilityStatus, string>>;
  className?: string;
};
const capabilityStatusPresentation: Record<
  CapabilityStatus,
  { label: string; tone: Tone }
> = {
  OK: { label: "正常", tone: "success" },
  DEGRADED: { label: "降级", tone: "warning" },
  UNAVAILABLE: { label: "不可用", tone: "danger" },
};
export function CapabilityStatusList({
  items,
  label = "能力状态",
  empty = "暂无能力信息",
  statusLabels,
  className,
}: CapabilityStatusListProps) {
  return (
    <div className={cn("ui-capability-status-list", className)}>
      {items.length === 0 ? (
        <p className="ui-capability-status-empty" role="status">
          {empty}
        </p>
      ) : (
        <ul aria-label={label}>
          {items.map((item, index) => {
            const knownStatus = Object.prototype.hasOwnProperty.call(
              capabilityStatusPresentation,
              item.status,
            )
              ? capabilityStatusPresentation[item.status as CapabilityStatus]
              : undefined;
            const presentation = knownStatus ?? {
              label: item.status || "未知",
              tone: "neutral" as const,
            };
            const customLabel =
              statusLabels &&
              Object.prototype.hasOwnProperty.call(statusLabels, item.status)
                ? statusLabels[item.status as CapabilityStatus]
                : undefined;
            const statusLabel = customLabel ?? presentation.label;

            return (
              <li key={`${item.name}-${index}`} data-status={item.status}>
                <div className="ui-capability-status-row">
                  <code className="ui-capability-status-name">{item.name}</code>
                  <Badge tone={presentation.tone} size="small" dot>
                    {statusLabel}
                  </Badge>
                </div>
                {item.detail !== undefined &&
                item.detail !== null &&
                item.detail !== "" ? (
                  <p className="ui-capability-status-detail">{item.detail}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
export type TagVariant = "soft" | "outline";
export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  children: ReactNode;
  tone?: Tone;
  variant?: TagVariant;
  size?: ControlSize;
  icon?: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
};
export function Tag({
  children,
  tone = "neutral",
  variant = "soft",
  size = "default",
  icon,
  onRemove,
  removeLabel = "移除标签",
  disabled = false,
  className,
  ...props
}: TagProps) {
  return (
    <span
      {...props}
      className={cn("ui-tag", className)}
      data-sf-component="tag"
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      data-disabled={disabled || undefined}
    >
      {icon && (
        <span className="ui-tag-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ui-tag-label">{children}</span>
      {onRemove && (
        <button
          type="button"
          className="ui-tag-remove"
          aria-label={removeLabel}
          disabled={disabled}
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
export type CardProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  tags?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  size?: ControlSize;
  children?: ReactNode;
};
export function Card({
  title,
  description,
  tags,
  status,
  actions,
  footer,
  size = "default",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <article
      {...props}
      className={cn("ui-card", className)}
      data-sf-component="card"
      data-size={size}
    >
      {(title || description || status || actions) && (
        <header className="ui-card-header">
          <div className="ui-card-heading">
            {(title || status) && (
              <div className="ui-card-title-row">
                {title && <h3>{title}</h3>}
                {status && <span className="ui-card-status">{status}</span>}
              </div>
            )}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="ui-card-actions">{actions}</div>}
        </header>
      )}
      {tags && <div className="ui-card-tags">{tags}</div>}
      {children && <div className="ui-card-body">{children}</div>}
      {footer && <footer className="ui-card-footer">{footer}</footer>}
    </article>
  );
}
export type ResourceListItem = {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  tags?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};
export function ResourceList({
  items,
  layout = "grid",
  columns = 3,
  size = "default",
  label = "资源列表",
  empty,
  className,
}: {
  items: ResourceListItem[];
  layout?: "grid" | "list";
  columns?: 1 | 2 | 3;
  size?: ControlSize;
  label?: string;
  empty?: ReactNode;
  className?: string;
}) {
  if (!items.length) return <>{empty}</>;
  return (
    <div className={cn("ui-resource-list-shell", className)}>
      <ul
        className="ui-resource-list"
        data-layout={layout}
        data-columns={columns}
        data-size={size}
        aria-label={label}
      >
        {items.map((item, index) => (
          <li key={item.id ?? index}>
            <Card
              title={item.title}
              description={item.description}
              tags={item.tags}
              status={item.status}
              actions={item.actions}
              footer={item.footer}
              size={size}
            >
              {item.children}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
export function Statistic({
  label,
  value,
  unit,
  hint,
  trend,
  trendTone = "neutral",
  icon,
  size = "default",
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
  trend?: ReactNode;
  trendTone?: Tone;
  icon?: ReactNode;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <section
      className={cn("ui-statistic", className)}
      data-size={size}
      aria-label={label}
    >
      <div className="ui-statistic-heading">
        <span>{label}</span>
        {icon && (
          <span className="ui-statistic-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div className="ui-statistic-value">
        <strong>{value}</strong>
        {unit && <span>{unit}</span>}
      </div>
      {(trend || hint) && (
        <div className="ui-statistic-footer">
          {trend && (
            <span className="ui-statistic-trend" data-tone={trendTone}>
              {trend}
            </span>
          )}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </section>
  );
}
export type TimelineItem = {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  state?: "complete" | "active" | "pending" | "error";
  icon?: ReactNode;
  actions?: ReactNode;
};
const timelineStateLabels = {
  complete: "已完成",
  active: "进行中",
  pending: "待处理",
  error: "失败",
} as const;
export function Timeline({
  items,
  label = "时间线",
  size = "default",
  orientation = "vertical",
  className,
}: {
  items: TimelineItem[];
  label?: string;
  size?: ControlSize;
  orientation?: "vertical" | "horizontal";
  className?: string;
}) {
  return (
    <ol
      className={cn("ui-timeline", className)}
      data-size={size}
      data-orientation={orientation}
      aria-label={label}
    >
      {items.map((item, index) => {
        const state = item.state ?? "pending";
        return (
          <li
            key={item.id ?? index}
            data-state={state}
            className="ui-timeline-item"
          >
            <span className="ui-timeline-marker" aria-hidden="true">
              {item.icon ?? <span />}
            </span>
            <div className="ui-timeline-content">
              <div className="ui-timeline-heading">
                <h3>{item.title}</h3>
                {item.time && <span>{item.time}</span>}
              </div>
              <span className="sr-only">{timelineStateLabels[state]}</span>
              {item.description && <p>{item.description}</p>}
              {item.actions && (
                <div className="ui-timeline-actions">{item.actions}</div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
export function Progress({
  label,
  value,
  max = 100,
  valueText,
  tone = "info",
  showLabel = true,
  showValue = true,
  size = "default",
  className,
}: {
  label: string;
  value: number;
  max?: number;
  valueText?: string;
  tone?: Tone;
  showLabel?: boolean;
  showValue?: boolean;
  size?: ControlSize;
  className?: string;
}) {
  const numericMax = Number.isFinite(max) ? max : 100;
  const safeMax = numericMax > 0 ? numericMax : 100;
  const numericValue = Number.isFinite(value) ? value : 0;
  const safeValue = Math.min(Math.max(numericValue, 0), safeMax);
  const percentage = Math.round((safeValue / safeMax) * 100);
  return (
    <div
      className={cn("ui-progress", className)}
      data-size={size}
      data-tone={tone}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      aria-valuetext={valueText ?? `${percentage}%`}
    >
      {(showLabel || showValue) && (
        <div className="ui-progress-heading">
          {showLabel && <span>{label}</span>}
          {showValue && <strong>{valueText ?? `${percentage}%`}</strong>}
        </div>
      )}
      <div className="ui-progress-track" aria-hidden="true">
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
export function Meter({
  label,
  used,
  total,
  unit = "",
  tone = "info",
  showValue = true,
  formatValue = (value) => String(value),
  size = "default",
  className,
}: {
  label: string;
  used: number;
  total: number;
  unit?: string;
  tone?: Tone;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  size?: ControlSize;
  className?: string;
}) {
  const safeTotal = Number.isFinite(total) ? Math.max(total, 0) : 0;
  const numericUsed = Number.isFinite(used) ? used : 0;
  const safeUsed =
    safeTotal > 0 ? Math.min(Math.max(numericUsed, 0), safeTotal) : 0;
  const percentage =
    safeTotal > 0 ? Math.round((safeUsed / safeTotal) * 100) : 0;
  const displayValue = `${formatValue(safeUsed)}${unit} / ${formatValue(safeTotal)}${unit}`;
  return (
    <div
      className={cn("ui-meter", className)}
      data-size={size}
      data-tone={tone}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={safeUsed}
      aria-valuetext={displayValue}
    >
      <div className="ui-meter-heading">
        <span>{label}</span>
        {showValue && <strong>{displayValue}</strong>}
      </div>
      <div className="ui-meter-track" aria-hidden="true">
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
/** Writes text as part of a user action; the caller owns success and failure feedback. */
export async function copyText(value: string) {
  const clipboard = globalThis.navigator?.clipboard;
  if (clipboard?.writeText) {
    try {
      await clipboard.writeText(value);
      return;
    } catch {
      // Fall back to execCommand when Clipboard API is blocked or fails.
    }
  }
  if (
    typeof document !== "undefined" &&
    typeof document.execCommand === "function"
  ) {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    const activeElement = document.activeElement as HTMLElement | null;
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      textarea.remove();
      activeElement?.focus?.();
    }
    if (copied) return;
  }
  throw new Error("当前环境无法访问剪贴板。");
}
function useCopyFeedback(value: string) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);
  useEffect(() => {
    clearTimeout(timeout.current);
    setCopied(false);
    setError(false);
  }, [value]);
  const copy = async () => {
    clearTimeout(timeout.current);
    try {
      await copyText(value);
      setCopied(true);
      setError(false);
      timeout.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      clearTimeout(timeout.current);
      setCopied(false);
      setError(true);
    }
  };
  return { copied, error, copy };
}
function downloadFilenameFor(
  filename: string | undefined,
  language: string | undefined,
) {
  const basename = filename?.split(/[\\/]/).filter(Boolean).at(-1);
  if (basename) return basename;
  const extension = language?.trim().toLowerCase();
  return `snippet.${extension && /^[a-z0-9]+$/u.test(extension) ? extension : "txt"}`;
}
export type CodeBlockProps = {
  code: string;
  filename?: string;
  language?: string;
  wrap?: boolean;
  actions?: ReactNode;
  downloadFilename?: string;
  size?: ControlSize;
  variant?: "panel" | "snippet";
  className?: string;
};
export function CodeBlock({
  code,
  filename,
  language,
  wrap = false,
  actions,
  downloadFilename,
  size = "default",
  variant = "panel",
  className,
}: CodeBlockProps) {
  const [wrapped, setWrapped] = useState(wrap);
  const [downloadError, setDownloadError] = useState(false);
  const { copied, error, copy } = useCopyFeedback(code);
  const downloadName = downloadFilenameFor(
    downloadFilename ?? filename,
    language,
  );
  useEffect(() => setWrapped(wrap), [wrap]);
  useEffect(() => setDownloadError(false), [code, downloadName]);
  const download = () => {
    try {
      setDownloadError(false);
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      downloadResource({ url, filename: downloadName });
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // The download has already started; cleanup failure is non-fatal.
        }
      }, 0);
    } catch {
      setDownloadError(true);
    }
  };
  return (
    <section
      className={cn("ui-code-block", className)}
      data-size={size}
      data-variant={variant === "snippet" ? variant : undefined}
      aria-label={filename ? `${filename} 代码块` : "代码块"}
    >
      <header className="ui-code-block-header">
        <div className="ui-code-block-identity">
          {filename && (
            <span className="ui-code-block-filename">{filename}</span>
          )}
          {variant === "snippet" ? (
            <span className="ui-code-block-language">
              {language || (filename ? null : "text")}
            </span>
          ) : (
            language && (
              <Badge size={size} tone="neutral">
                {language}
              </Badge>
            )
          )}
        </div>
        <div className="ui-code-block-actions">
          {actions}
          <Button
            className="ui-code-block-tool ui-code-block-wrap"
            size="icon"
            variant="ghost"
            aria-label={wrapped ? "关闭自动换行" : "开启自动换行"}
            aria-pressed={wrapped}
            onClick={() => setWrapped((current) => !current)}
          >
            <WrapText aria-hidden="true" />
          </Button>
          <Button
            className="ui-code-block-tool"
            size="icon"
            variant="ghost"
            aria-label={copied ? "代码已复制" : "复制代码"}
            onClick={copy}
          >
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
          </Button>
          {(variant === "panel" || downloadFilename) && (
            <Button
              className="ui-code-block-tool"
              size="icon"
              variant="ghost"
              aria-label={`下载 ${downloadName}`}
              onClick={download}
            >
              <Download aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>
      <ScrollArea className="ui-code-block-scroll" axis="both" tabIndex={-1}>
        <pre className="ui-code-block-pre" data-wrap={wrapped}>
          <code>{code}</code>
        </pre>
      </ScrollArea>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "代码已复制" : ""}
      </span>
      {(error || downloadError) && (
        <p className="ui-code-block-error" role="alert">
          {error
            ? "浏览器未允许复制，请手动选中代码。"
            : "浏览器未能创建下载文件。"}
        </p>
      )}
    </section>
  );
}
export function SearchField({
  value,
  onChange,
  placeholder = "搜索",
  label = "搜索",
  size,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  size?: ControlSize;
  className?: string;
}) {
  const resolvedSize = useControlSize(size);
  return (
    <div
      className={cn("ui-search", className)}
      data-sf-component="search-field"
      data-size={resolvedSize}
    >
      <Search aria-hidden="true" />
      <Input
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        size={resolvedSize}
      />
      {value && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={`清空${label}`}
          onClick={() => onChange("")}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  size = "default",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <header className={cn("ui-page-header", className)} data-size={size}>
      <div>
        {eyebrow && <div className="ui-eyebrow">{eyebrow}</div>}
        <h1 tabIndex={-1}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="ui-header-actions">{actions}</div>}
    </header>
  );
}
type PaginationItem = number | "ellipsis";
function paginationItems(
  page: number,
  pageCount: number,
  siblingCount: number,
): PaginationItem[] {
  const middleCount = siblingCount * 2 + 1;
  if (pageCount <= middleCount + 4)
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  const start = Math.max(
    2,
    Math.min(page - siblingCount, pageCount - middleCount),
  );
  const end = start + middleCount - 1;
  return [
    1,
    ...(start > 2 ? (["ellipsis"] as const) : []),
    ...Array.from({ length: end - start + 1 }, (_, index) => start + index),
    ...(end < pageCount - 1 ? (["ellipsis"] as const) : []),
    pageCount,
  ];
}
export type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  siblingCount?: number;
  disabled?: boolean;
  label?: string;
  size?: ControlSize;
  className?: string;
};
export function Pagination({
  page,
  pageCount,
  onPageChange,
  totalItems,
  pageSize,
  pageSizeOptions = [10, 25, 50],
  onPageSizeChange,
  siblingCount = 1,
  disabled = false,
  label = "分页",
  size = "default",
  className,
}: PaginationProps) {
  const safePageCount = Math.max(1, Math.trunc(pageCount) || 1);
  const currentPage = Math.min(
    safePageCount,
    Math.max(1, Math.trunc(page) || 1),
  );
  const safeSiblingCount = Math.max(0, Math.trunc(siblingCount));
  const items = paginationItems(currentPage, safePageCount, safeSiblingCount);
  /** How far an ellipsis jumps, so the gap is skippable in one click. */
  const jumpStep = 5;
  // Only the numbers between the two gaps change when the page turns; the
  // first and last page never do, so they must not roll with them.
  const gaps = items.flatMap((item, index) =>
    item === "ellipsis" ? [index] : [],
  );
  const rollFrom = gaps.length === 2 ? gaps[0] : -1;
  const rollTo = gaps.length === 2 ? gaps[1] : -1;
  const safeTotal =
    totalItems === undefined ? undefined : Math.max(0, Math.trunc(totalItems));
  const safePageSize =
    pageSize && pageSize > 0 ? Math.trunc(pageSize) : undefined;
  const start =
    safeTotal && safePageSize ? (currentPage - 1) * safePageSize + 1 : 0;
  const end =
    safeTotal && safePageSize
      ? Math.min(safeTotal, currentPage * safePageSize)
      : 0;
  const summary =
    safeTotal === undefined
      ? `第 ${currentPage} / ${safePageCount} 页`
      : safeTotal === 0
        ? "共 0 项"
        : safePageSize
          ? `第 ${start.toLocaleString("zh-CN")}–${end.toLocaleString("zh-CN")} 项，共 ${safeTotal.toLocaleString("zh-CN")} 项`
          : `共 ${safeTotal.toLocaleString("zh-CN")} 项`;
  const go = (nextPage: number) => {
    if (
      !disabled &&
      nextPage !== currentPage &&
      nextPage >= 1 &&
      nextPage <= safePageCount
    )
      onPageChange(nextPage);
  };

  // Roll the middle window in place; glide the chip at either edge, including
  // jumps to the first/last page. Reset instead of sliding on geometry changes.
  const rolling = gaps.length === 2;
  const geometryKey = `${size}:${safePageCount}:${safeSiblingCount}`;
  const highlightKey = `${geometryKey}:${items.join(",")}`;
  const { ref: numbersRef, box: highlight } =
    useSlidingHighlight<HTMLDivElement>(
      `${highlightKey}:${currentPage}`,
      '[aria-current="page"]',
    );
  const lastHighlight = useRef<{
    page: number;
    key: string;
    geometry: string;
  } | null>(null);
  const [slideHighlight, setSlideHighlight] = useState(false);
  useLayoutEffect(() => {
    const previous = lastHighlight.current;
    if (previous?.key === highlightKey && previous.page === currentPage) return;
    setSlideHighlight(
      !!previous && previous.geometry === geometryKey && !rolling,
    );
    lastHighlight.current = {
      page: currentPage,
      key: highlightKey,
      geometry: geometryKey,
    };
  }, [currentPage, geometryKey, highlightKey, rolling]);
  const hasHighlight = !!highlight && highlight.width > 0;
  const [roll, setRoll] = useState<"next" | "prev" | null>(null);
  const lastPage = useRef(currentPage);
  useEffect(() => {
    if (lastPage.current === currentPage) return;
    const direction = currentPage > lastPage.current ? "next" : "prev";
    lastPage.current = currentPage;
    if (!rolling) {
      setRoll(null);
      return;
    }
    setRoll(null);
    const frame = requestAnimationFrame(() => setRoll(direction));
    const timer = window.setTimeout(() => setRoll(null), 360);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [currentPage, rolling]);

  return (
    <nav
      className={cn("ui-pagination", className)}
      data-size={size}
      aria-label={label}
    >
      <span className="ui-pagination-summary" aria-live="polite">
        {summary}
      </span>
      <div className="ui-pagination-controls">
        {safePageSize && onPageSizeChange && (
          <div className="ui-pagination-size">
            <span>每页</span>
            <Select
              aria-label="每页项数"
              // The size picker is a secondary control: it should not out-shout
              // the page numbers beside it.
              size={size === "large" ? "default" : "small"}
              value={String(safePageSize)}
              disabled={disabled}
              onValueChange={(value) => {
                const nextSize = Number(value);
                if (!Number.isInteger(nextSize) || nextSize <= 0) return;
                onPageSizeChange(nextSize);
                if (currentPage !== 1) onPageChange(1);
              }}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} 项
                </option>
              ))}
            </Select>
          </div>
        )}
        <div className="ui-pagination-pages">
          <Button
            className="ui-pagination-arrow"
            size="icon"
            variant="ghost"
            aria-label="上一页"
            disabled={disabled || currentPage === 1}
            onClick={() => go(currentPage - 1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <div
            ref={numbersRef}
            className="ui-pagination-numbers"
            data-roll={roll ?? undefined}
            data-sliding={hasHighlight ? "" : undefined}
            data-highlight-motion={slideHighlight ? "slide" : "snap"}
          >
            <span
              className="ui-pagination-highlight"
              aria-hidden="true"
              style={
                highlight
                  ? {
                      transform: `translateX(${highlight.left}px)`,
                      top: highlight.top,
                      width: highlight.width,
                      height: highlight.height,
                      opacity: hasHighlight ? (disabled ? 0.5 : 1) : 0,
                    }
                  : { opacity: 0 }
              }
            >
              {/* A clipped inverse-colour copy keeps every numeral legible
                  under the moving chip, without two filled buttons fading. */}
              <span
                className="ui-pagination-highlight-labels"
                style={{
                  transform: `translateX(${-(highlight?.left ?? 0)}px)`,
                }}
              >
                {items.map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className={
                      item === "ellipsis"
                        ? "ui-pagination-highlight-gap"
                        : "ui-pagination-highlight-label"
                    }
                  >
                    {item === "ellipsis" ? <MoreHorizontal /> : item}
                  </span>
                ))}
              </span>
            </span>
            {items.map((item, index) =>
              item === "ellipsis" ? (
                <button
                  // The first gap sits right after page 1, so it steps back.
                  type="button"
                  className="ui-pagination-ellipsis"
                  aria-label={
                    index === 1
                      ? `向前跳 ${jumpStep} 页`
                      : `向后跳 ${jumpStep} 页`
                  }
                  title={
                    index === 1
                      ? `向前跳 ${jumpStep} 页`
                      : `向后跳 ${jumpStep} 页`
                  }
                  disabled={disabled}
                  onClick={() =>
                    go(currentPage + (index === 1 ? -jumpStep : jumpStep))
                  }
                  key={`ellipsis-${index}`}
                >
                  <MoreHorizontal aria-hidden="true" />
                </button>
              ) : (
                <Button
                  className="ui-pagination-page"
                  size={size}
                  variant={item === currentPage ? "primary" : "ghost"}
                  // Only the numbers inside the two gaps take part in the roll.
                  data-roll-item={
                    rolling &&
                    index > rollFrom &&
                    index < rollTo &&
                    item !== currentPage
                      ? ""
                      : undefined
                  }
                  aria-label={
                    item === currentPage
                      ? `第 ${item} 页，当前页`
                      : `第 ${item} 页`
                  }
                  aria-current={item === currentPage ? "page" : undefined}
                  disabled={disabled}
                  onClick={() => go(item)}
                  key={item}
                >
                  {item}
                </Button>
              ),
            )}
          </div>
          <span className="ui-pagination-mobile-page">
            {currentPage} / {safePageCount}
          </span>
          <Button
            className="ui-pagination-arrow"
            size="icon"
            variant="ghost"
            aria-label="下一页"
            disabled={disabled || currentPage === safePageCount}
            onClick={() => go(currentPage + 1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
export function Toolbar({
  children,
  className,
  size = "default",
}: {
  children: ReactNode;
  className?: string;
  size?: ControlSize;
}) {
  return (
    <div className={cn("ui-toolbar", className)} data-size={size}>
      {children}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
  icon,
  size = "default",
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <div className={cn("ui-empty", className)} data-size={size}>
      <div className="ui-empty-icon">{icon || <Inbox />}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
export function LoadingRows({
  label = "正在加载",
  size = "default",
  className,
}: {
  label?: string;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <div
      className={cn("ui-skeleton-list", className)}
      data-size={size}
      role="status"
      aria-label={label}
    >
      <span className="sr-only">{label}</span>
      {[0, 1, 2, 3].map((n) => (
        <div className="ui-skeleton-row" key={n}>
          <div className="ui-skeleton ui-skeleton-icon" />
          <div className="ui-skeleton-lines">
            <div className="ui-skeleton" />
            <div className="ui-skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}
export function ErrorNotice({
  message,
  onRetry,
  busy,
  action,
  size = "default",
  className,
}: {
  message: string;
  onRetry?: () => void;
  busy?: boolean;
  action?: ReactNode;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <div className={cn("ui-error", className)} data-size={size} role="alert">
      <AlertCircle aria-hidden="true" />
      <div className="ui-error-content">
        <strong>暂时无法加载</strong>
        <p>{message}</p>
      </div>
      {(onRetry || action) && (
        <div className="ui-error-action">
          {onRetry && (
            <Button size={size} onClick={onRetry} busy={busy}>
              重试
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

// A menu item disappears when it opens a dialog. Restore to the persistent
// menu trigger instead of retaining that soon-to-be-detached menu item.
function dialogReturnTarget() {
  const active = document.activeElement as HTMLElement | null;
  const labelledBy = active
    ?.closest('[role="menu"]')
    ?.getAttribute("aria-labelledby");
  return (labelledBy && document.getElementById(labelledBy)) || active;
}

export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "dialog" | "sheet";
  sheetSide?: "left" | "right";
  width?: "compact" | "default" | "wide" | "full";
  placement?: "center" | "top";
  busy?: boolean;
  dismissible?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsidePointer?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  titleExtra?: ReactNode;
  headerActions?: ReactNode;
  className?: string;
  initialFocus?: RefObject<HTMLElement | null>;
  onExitComplete?: () => void;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "dialog",
  sheetSide = "right",
  width = "default",
  placement = "center",
  busy = false,
  dismissible = true,
  closeOnEscape,
  closeOnOutsidePointer,
  onEscapeKeyDown,
  titleExtra,
  headerActions,
  className,
  initialFocus,
  onExitComplete,
}: DialogProps) {
  const effectiveCloseOnEscape = closeOnEscape ?? dismissible;
  const effectiveCloseOnOutsidePointer = closeOnOutsidePointer ?? dismissible;
  const returnFocus = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(open);
  const wasOpenRef = useRef(open);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const onExitCompleteRef = useRef(onExitComplete);

  useEffect(() => {
    onExitCompleteRef.current = onExitComplete;
  }, [onExitComplete]);

  useEffect(
    () => () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    },
    [],
  );

  useLayoutEffect(() => {
    openRef.current = open;
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (open) {
      wasOpenRef.current = true;
      exitingRef.current = false;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    exitingRef.current = true;
    const durationMs = getMaxMotionDurationMs(contentRef.current);
    if (durationMs <= 0) {
      exitingRef.current = false;
      onExitCompleteRef.current?.();
      return;
    }
    exitTimerRef.current = window.setTimeout(
      () => {
        exitTimerRef.current = null;
        if (!openRef.current && exitingRef.current) {
          exitingRef.current = false;
          onExitCompleteRef.current?.();
        }
      },
      Math.max(durationMs + 60, 320),
    );
  }, [open]);

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(value) => {
        if (!busy && (value || dismissible)) onOpenChange(value);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-overlay" />
        <DialogPrimitive.Content
          ref={contentRef}
          data-sf-component="dialog"
          {...(!description ? { "aria-describedby": undefined } : {})}
          data-placement={size === "sheet" ? undefined : placement}
          data-sheet-side={size === "sheet" ? sheetSide : undefined}
          data-width={size === "dialog" && width !== "default" ? width : undefined}
          className={cn("ui-dialog", size === "sheet" && "ui-sheet", className)}
          onAnimationEnd={(event) => {
            if (
              !openRef.current &&
              exitingRef.current &&
              event.target === contentRef.current
            ) {
              if (exitTimerRef.current !== null) {
                window.clearTimeout(exitTimerRef.current);
                exitTimerRef.current = null;
              }
              exitingRef.current = false;
              onExitCompleteRef.current?.();
            }
          }}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            if (
              !effectiveCloseOnEscape ||
              busy ||
              document.querySelector(
                ".ui-date-popover, .ui-catalogue-options, .ui-search-select-menu, .ui-dynamic-tags-input-wrap",
              )
            ) {
              event.preventDefault();
            }
          }}
          onPointerDownOutside={(event) => {
            if (
              !effectiveCloseOnOutsidePointer ||
              busy ||
              (event.target instanceof Element &&
                event.target.closest(
                  '.ui-date-popover, .ui-catalogue-popover, .ui-search-select-menu, .ui-rich-editor-bubble, .ui-suggestion-menu, [data-sf-floating="true"], [data-sf-devtools="true"]',
                ))
            ) {
              event.preventDefault();
            }
          }}
          onInteractOutside={(event) => {
            if (
              !effectiveCloseOnOutsidePointer ||
              busy ||
              (event.target instanceof Element &&
                event.target.closest(
                  '.ui-date-popover, .ui-catalogue-popover, .ui-search-select-menu, .ui-rich-editor-bubble, .ui-suggestion-menu, [data-sf-floating="true"], [data-sf-devtools="true"]',
                ))
            ) {
              event.preventDefault();
            }
          }}
          onFocusOutside={(event) => {
            if (
              event.target instanceof Element &&
              event.target.closest('[data-sf-devtools="true"]')
            ) {
              event.preventDefault();
            }
          }}
          onOpenAutoFocus={(event) => {
            returnFocus.current = dialogReturnTarget();
            event.preventDefault();
            const target = initialFocus?.current;
            if (
              target &&
              target.isConnected &&
              !(
                "disabled" in target &&
                Boolean((target as HTMLButtonElement).disabled)
              )
            ) {
              target.focus({ preventScroll: true });
              return;
            }
            contentRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const target = returnFocus.current;
            if (target?.isConnected && target !== document.body) target.focus();
            else document.querySelector<HTMLElement>("main h1")?.focus();
          }}
        >
          <div className="ui-dialog-heading">
            <div className="ui-dialog-heading-main">
              <div className="ui-dialog-title-row">
                <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
                {titleExtra}
              </div>
              {description && (
                <DialogPrimitive.Description>
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {(headerActions || dismissible) && (
              <div className="ui-dialog-heading-actions">
                {headerActions}
                {dismissible && (
                  <DialogPrimitive.Close asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={busy}
                      aria-label="关闭面板"
                    >
                      <X />
                    </Button>
                  </DialogPrimitive.Close>
                )}
              </div>
            )}
          </div>
          <ScrollArea className="ui-dialog-body" tabIndex={-1}>
            {children}
          </ScrollArea>
          {footer && <div className="ui-dialog-footer">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "确认",
  onConfirm,
  danger = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
  danger?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) setError("");
  }, [open]);
  return (
    <AlertPrimitive.Root
      open={open}
      onOpenChange={(v) => {
        if (!busy) onOpenChange(v);
      }}
    >
      <AlertPrimitive.Portal>
        <AlertPrimitive.Overlay className="ui-overlay" />
        <AlertPrimitive.Content
          data-sf-component="confirm-dialog"
          className="ui-dialog ui-confirm"
          onEscapeKeyDown={(event) => {
            if (busy || event.repeat) event.preventDefault();
          }}
          onOpenAutoFocus={() => {
            returnFocus.current = dialogReturnTarget();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const target = returnFocus.current;
            if (target?.isConnected && target !== document.body) target.focus();
            else document.querySelector<HTMLElement>("main h1")?.focus();
          }}
        >
          <ScrollArea className="ui-confirm-body" tabIndex={-1}>
            <div className="ui-confirm-head">
              <div className={cn("ui-confirm-mark", !danger && "info")} aria-hidden="true">
                <AlertCircle size={18} />
              </div>
              <div className="ui-confirm-copy">
                <AlertPrimitive.Title>{title}</AlertPrimitive.Title>
                <AlertPrimitive.Description className="ui-confirm-description">
                  {description}
                </AlertPrimitive.Description>
                {error && (
                  <p className="ui-field-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            </div>
          </ScrollArea>
          <div className="ui-confirm-actions">
            <AlertPrimitive.Cancel asChild>
              <Button disabled={busy}>取消</Button>
            </AlertPrimitive.Cancel>
            <Button
              variant={danger ? "danger" : "primary"}
              busy={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  await onConfirm();
                  onOpenChange(false);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "操作失败，请重试");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertPrimitive.Content>
      </AlertPrimitive.Portal>
    </AlertPrimitive.Root>
  );
}
export type ActionMenuOption = {
  value: string;
  label: string;
  description?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
};

export type ActionMenuItem =
  | {
      kind?: "item";
      label: string;
      description?: ReactNode;
      trailing?: ReactNode;
      icon?: ReactNode;
      href?: string;
      current?: boolean;
      onClick?: MouseEventHandler<HTMLAnchorElement>;
      onSelect?: () => void;
      danger?: boolean;
      disabled?: boolean;
    }
  | {
      kind: "checkbox";
      label: string;
      checked: boolean;
      onCheckedChange: (checked: boolean) => void;
      disabled?: boolean;
    }
  | {
      kind: "radio-group";
      label: string;
      value: string;
      onValueChange: (value: string) => void;
      options: readonly ActionMenuOption[];
    }
  | {
      kind: "custom";
      content: ReactNode;
      className?: string;
    }
  | { kind: "separator" }
  | {
      kind: "submenu";
      label: string;
      icon?: ReactNode;
      items: readonly ActionMenuItem[];
      disabled?: boolean;
    }
  | {
      kind: "label";
      label: ReactNode;
      action?: {
        label: string;
        icon?: ReactNode;
        onSelect: () => void;
      };
    };

function menuAccessibleLabel(
  label: string,
  description?: ReactNode,
  trailing?: ReactNode,
) {
  return [
    label,
    typeof description === "string" ? description : undefined,
    typeof trailing === "string" ? trailing : undefined,
  ]
    .filter(Boolean)
    .join(" ");
}
export function ActionMenu({
  trigger,
  triggerProps,
  label,
  items,
  align = "end",
  side,
  sideOffset = 6,
  contentClassName,
  open,
  onOpenChange,
  modal,
}: {
  trigger: ReactNode;
  triggerProps?: Pick<
    ComponentProps<typeof Button>,
    | "className"
    | "disabled"
    | "ref"
    | "size"
    | "title"
    | "variant"
    | "aria-current"
  > & {
    "data-current"?: string;
    "data-variant"?: string;
    "data-busy"?: string;
  };
  label: string;
  items: readonly ActionMenuItem[];
  align?: "start" | "center" | "end";
  side?: ComponentProps<typeof MenuPrimitive.Content>["side"];
  sideOffset?: number;
  contentClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
}) {
  const renderItems = (entries: readonly ActionMenuItem[]): ReactNode =>
    entries.map((item, index) => {
      if (item.kind === "radio-group") {
        return (
          <MenuPrimitive.RadioGroup
            key={`radio-${index}`}
            aria-label={item.label}
            value={item.value}
            onValueChange={item.onValueChange}
          >
            {item.options.map((option) => (
              <MenuPrimitive.RadioItem
                key={option.value}
                className="ui-menu-item ui-menu-radio"
                value={option.value}
                aria-label={menuAccessibleLabel(
                  option.label,
                  option.description,
                  option.trailing,
                )}
                disabled={option.disabled}
              >
                <span className="ui-menu-item-copy">
                  <span className="ui-menu-item-title">{option.label}</span>
                  {option.description != null && (
                    <span className="ui-menu-item-description">
                      {option.description}
                    </span>
                  )}
                </span>
                <span className="ui-menu-item-end">
                  {option.trailing != null && (
                    <span className="ui-menu-item-trailing">
                      {option.trailing}
                    </span>
                  )}
                  <MenuPrimitive.ItemIndicator className="ui-menu-check-indicator">
                    <Check aria-hidden="true" />
                  </MenuPrimitive.ItemIndicator>
                </span>
              </MenuPrimitive.RadioItem>
            ))}
          </MenuPrimitive.RadioGroup>
        );
      }
      if (item.kind === "custom") {
        return (
          <div
            className={cn("ui-menu-custom", item.className)}
            key={`custom-${index}`}
          >
            {item.content}
          </div>
        );
      }
      if (item.kind === "submenu") {
        return (
          <MenuPrimitive.Sub key={`sub-${index}-${item.label}`}>
            <MenuPrimitive.SubTrigger
              className="ui-menu-item ui-menu-submenu"
              disabled={item.disabled}
            >
              {item.icon}
              <span>{item.label}</span>
              <ChevronRight aria-hidden="true" />
            </MenuPrimitive.SubTrigger>
            <MenuPrimitive.Portal>
              <MenuPrimitive.SubContent
                className={cn("ui-menu", contentClassName)}
                sideOffset={4}
                collisionPadding={12}
              >
                {renderItems(item.items)}
              </MenuPrimitive.SubContent>
            </MenuPrimitive.Portal>
          </MenuPrimitive.Sub>
        );
      }
      if (item.kind === "separator") {
        return (
          <MenuPrimitive.Separator
            className="ui-menu-separator"
            key={`separator-${index}`}
          />
        );
      }
      if (item.kind === "label") {
        return (
          <div className="ui-menu-label" key={`label-${index}`}>
            <span>{item.label}</span>
            {item.action && (
              <MenuPrimitive.Item
                className="ui-menu-label-action"
                aria-label={item.action.label}
                title={item.action.label}
                onSelect={item.action.onSelect}
              >
                {item.action.icon}
              </MenuPrimitive.Item>
            )}
          </div>
        );
      }
      if (item.kind === "checkbox") {
        return (
          <MenuPrimitive.CheckboxItem
            className="ui-menu-item ui-menu-checkbox"
            key={`checkbox-${index}`}
            checked={item.checked}
            disabled={item.disabled}
            onCheckedChange={item.onCheckedChange}
            onSelect={(event) => event.preventDefault()}
          >
            <span>{item.label}</span>
            <MenuPrimitive.ItemIndicator className="ui-menu-check-indicator">
              <Check aria-hidden="true" />
            </MenuPrimitive.ItemIndicator>
          </MenuPrimitive.CheckboxItem>
        );
      }
      const itemContent = (
        <>
          {item.icon}
          <span className="ui-menu-item-copy">
            <span className="ui-menu-item-title">{item.label}</span>
            {item.description != null && (
              <span className="ui-menu-item-description">
                {item.description}
              </span>
            )}
          </span>
          {item.trailing != null && (
            <span className="ui-menu-item-trailing">{item.trailing}</span>
          )}
        </>
      );
      if (item.href && !item.disabled) {
        return (
          <MenuPrimitive.Item
            asChild
            className={cn("ui-menu-item", item.danger && "danger")}
            key={`item-${index}-${item.label}`}
            aria-label={menuAccessibleLabel(
              item.label,
              item.description,
              item.trailing,
            )}
            onSelect={item.onSelect}
          >
            <a
              href={item.href}
              aria-current={item.current ? "page" : undefined}
              onClick={item.onClick}
            >
              {itemContent}
            </a>
          </MenuPrimitive.Item>
        );
      }
      return (
        <MenuPrimitive.Item
          className={cn("ui-menu-item", item.danger && "danger")}
          key={`item-${index}-${item.label}`}
          aria-label={menuAccessibleLabel(
            item.label,
            item.description,
            item.trailing,
          )}
          disabled={item.disabled}
          onSelect={item.onSelect}
        >
          {itemContent}
        </MenuPrimitive.Item>
      );
    });
  return (
    <MenuPrimitive.Root open={open} onOpenChange={onOpenChange} modal={modal}>
      <MenuPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon" {...triggerProps} aria-label={label}>
          {trigger}
        </Button>
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          className={cn("ui-menu", contentClassName)}
          side={side}
          sideOffset={sideOffset}
          collisionPadding={12}
          align={align}
        >
          {renderItems(items)}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}

export function Tabs({
  value,
  onValueChange,
  tabs,
  children,
  actions,
  size = "default",
  className,
  "aria-label": ariaLabel,
}: {
  value: string;
  onValueChange: (value: string) => void;
  tabs: { value: string; label: string }[];
  children: ReactNode;
  actions?: ReactNode;
  size?: ControlSize;
  className?: string;
  "aria-label"?: string;
}) {
  const hasActions = actions != null;
  // The action bar changes the available width; measure it before painting.
  const { ref: listRef, box } = useSlidingHighlight<HTMLDivElement>(
    `${hasActions}:${value}`,
    '[data-state="active"]',
  );
  const contentRef = useTabContentMotion(value);
  const list = (
    <TabsPrimitive.List
      ref={listRef}
      className={cn("ui-tabs", className)}
      data-size={size}
      data-sliding={box ? "" : undefined}
      aria-label={ariaLabel ?? "标签页"}
    >
      <span
        aria-hidden="true"
        className="ui-tabs-indicator"
        style={
          box
            ? {
                transform: `translateX(${box.left}px)`,
                width: box.width,
                opacity: 1,
              }
            : { opacity: 0 }
        }
      />
      {tabs.map((tab) => (
        <TabsPrimitive.Trigger
          key={tab.value}
          value={tab.value}
          className="ui-tab"
        >
          {tab.label}
        </TabsPrimitive.Trigger>
      ))}
    </TabsPrimitive.List>
  );
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      data-sf-component="tabs"
    >
      <div
        className={hasActions ? "ui-tabs-bar" : "ui-tabs-plain"}
        data-size={size}
      >
        {list}
        {hasActions && <div className="ui-tabs-actions">{actions}</div>}
      </div>
      <TabsPrimitive.Content
        ref={contentRef}
        value={value}
        className="ui-tab-content"
      >
        {children}
      </TabsPrimitive.Content>
    </TabsPrimitive.Root>
  );
}

export function KeyValue({
  items,
  size,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  size?: ControlSize;
  className?: string;
}) {
  const resolvedSize = useControlSize(size);
  return (
    <dl
      className={cn("ui-key-values", className)}
      data-sf-component="key-value"
      data-size={resolvedSize}
    >
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
export type PageTransitionDirection = "forward" | "backward";
export function PageTransition({
  transitionKey,
  direction = "forward",
  className,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  transitionKey: string;
  direction?: PageTransitionDirection;
  children: ReactNode;
}) {
  return (
    <div
      {...props}
      key={transitionKey}
      className={cn("ui-page-transition", className)}
      data-page-transition={direction}
    >
      {children}
    </div>
  );
}
export function CopyValue({
  value,
  label = "复制",
  secret = false,
  multiline = false,
  size = "default",
  display = "field",
  className,
}: {
  value: string;
  label?: string;
  secret?: boolean;
  multiline?: boolean;
  size?: ControlSize;
  display?: "field" | "action";
  className?: string;
}) {
  const { copied, error, copy } = useCopyFeedback(value);
  const action = (
    <Button
      className="ui-copy-action"
      size="icon"
      variant="ghost"
      aria-label={copied ? "已复制" : label}
      onClick={copy}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
  const status = (
    <>
      <span className="sr-only" role="status">
        {copied ? "已复制" : ""}
      </span>
      {error && (
        <p className="ui-field-error" role="alert">
          浏览器未允许复制，请手动选中上方内容。
        </p>
      )}
    </>
  );
  if (display === "action") {
    return (
      <div
        className={cn("ui-copy-wrap", "ui-copy-wrap-action", className)}
        data-size={size}
        data-display="action"
      >
        {action}
        {status}
      </div>
    );
  }
  return (
    <div
      className={cn("ui-copy-wrap", className)}
      data-size={size}
      data-display="field"
    >
      <div
        className={cn(
          "ui-copy",
          multiline && "ui-copy-multiline",
          secret && "ui-copy-secret",
        )}
      >
        {multiline ? (
          <ScrollArea className="ui-copy-scroll" axis="both">
            <code>{value}</code>
          </ScrollArea>
        ) : (
          <div className="ui-copy-scroll">
            <code>{value}</code>
          </div>
        )}
        {action}
      </div>
      {status}
    </div>
  );
}
const ToastContext = createContext<(message: string) => void>(() => {});
export function ToastProvider({
  children,
  position = "top",
}: {
  children: ReactNode;
  position?: "top" | "bottom";
}) {
  const [toast, setToast] = useState("");
  const [rendered, setRendered] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toastRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (toast) {
      setRendered(toast);
      return;
    }
    if (!rendered) return;
    if (isZeroTransitionDuration(toastRef.current)) {
      setRendered("");
      return;
    }
    const clear = window.setTimeout(() => setRendered(""), 320);
    return () => window.clearTimeout(clear);
  }, [toast, rendered]);
  return (
    <ToastContext.Provider
      value={(message) => {
        setToast(message);
        if (message) setRendered(message);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(""), 3800);
      }}
    >
      {children}
      <div
        ref={toastRef}
        className={cn("ui-toast", !toast && "ui-toast-hidden")}
        role="status"
        aria-live="polite"
        data-position={position}
        onTransitionEnd={(event) => {
          if (
            !toast &&
            event.target === toastRef.current &&
            event.propertyName === "opacity"
          ) {
            setRendered("");
          }
        }}
      >
        {rendered && (
          <>
            <Check />
            {rendered}
          </>
        )}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast() {
  return useContext(ToastContext);
}
export function useFieldId(prefix: string) {
  return `${prefix}-${useId().replaceAll(":", "")}`;
}

export { Avatar, avatarSource } from "./avatar";
export {
  Carousel,
  type CarouselItem,
  type CarouselProps,
} from "./carousel";
export {
  useCollapseMotion,
  type CollapseMotionResult,
} from "./collapse-motion";
export {
  usePresence,
  type PresenceResult,
  type PresenceState,
} from "./presence";
export { useSlidingHighlight, type SlidingBox } from "./sliding-highlight";
export { NavGroup, type NavGroupProps } from "./nav-group";
export {
  DateField,
  parseDay,
  type DateFieldLabels,
  type DateFieldProps,
} from "./date-field";

export {
  Textarea, CodeEditor, type TextareaProps,
  SegmentedControl, type SegmentedOption,
  Breadcrumbs, type BreadcrumbItem,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption,
} from "./controls";

export { Disclosure, type DisclosureProps } from "./disclosure";

export { downloadResource, downloadBlob, copyImageBlob } from "./browser-download";
export { applyAccentPalette, resetAccentPalette } from "./accent-theme";
export {
  LongPressTrigger,
  type LongPressTriggerProps,
} from "./long-press-trigger";
export { DropTrashZone, type DropTrashZoneProps } from "./drop-trash-zone";
export {
  DanmakuStage,
  type DanmakuPlayState,
  type DanmakuStageHandle,
  type DanmakuStageProps,
} from "./danmaku-stage";
export {
  ImageCropperDialog,
  type ImageCropperDialogProps,
} from "./image-cropper-dialog";
export {
  ThemeSceneToggle,
  type ThemeSceneToggleProps,
} from "./theme-scene-toggle";
export {
  AccentSwatchPicker,
  type AccentSwatchOption,
  type AccentSwatchPickerProps,
} from "./accent-swatch-picker";
export {
  ImagePreviewProvider,
  imagePreview,
  useImagePreview,
  type ImagePreviewController,
  type ImagePreviewItem,
  type ImagePreviewOpenOptions,
} from "./image-preview-provider";
export {
  MasonryGrid,
  type MasonryGridProps,
} from "./masonry-grid";
export {
  ContentCard,
  type ContentCardDragState,
  type ContentCardProps,
} from "./content-card";
export {
  RichEditorShell,
  type RichEditorShellProps,
} from "./rich-editor-shell";
export {
  MediaFrame,
  type MediaFrameHandle,
  type MediaFrameProps,
} from "./media-frame";
export {
  ColorPalettePopover,
  type ColorPalettePopoverProps,
} from "./color-palette-popover";
export {
  CanvasItem,
  CanvasStage,
  type CanvasGuide,
  type CanvasItemProps,
  type CanvasRect,
  type CanvasResizeHandle,
  type CanvasStageProps,
} from "./canvas-stage";
export {
  DynamicTags,
  type DynamicTagsProps,
} from "./dynamic-tags";
export {
  SearchSelect,
  type SearchSelectOption,
  type SearchSelectProps,
  type SearchSelectRenderOptionState,
  type SearchSelectRenderTagActions,
} from "./search-select";

export {
  Form,
  FormRow,
  Stack,
  Inline,
  ControlSizeContext,
  FormLayoutContext,
  useControlSize,
  useFormLayout,
  type FormProps,
  type FormRowProps,
  type StackProps,
  type InlineProps,
  type FormLayout,
  type FormLabelAlign,
  type FormLayoutContextValue,
} from "./control-context";
export {
  Presence,
  CollapseTransition,
  type PresenceMotion,
  type PresenceProps,
  type CollapseTransitionProps,
} from "./presence-components";

export * from "./catalogue-fields";
export * from "./catalogue-files";
export * from "./catalogue-display";
export * from "./catalogue-overlays";
export * from "./feedback";
