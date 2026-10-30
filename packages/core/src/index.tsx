import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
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
  Inbox,
  LoaderCircle,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";
import { cn } from "./cn";
import { ScrollArea } from "./scroll-area";
import { Select } from "./select";
import type { ControlSize } from "./types";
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
}: ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonStyle> & { busy?: boolean; asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type="button"
      {...props}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      data-size={size ?? "default"}
      className={cn(buttonStyle({ variant, size }), className)}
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
export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: ControlSize;
};
export function Input({ className, size = "default", ...props }: InputProps) {
  return (
    <input {...props} data-size={size} className={cn("ui-input", className)} />
  );
}
export { Select, type SelectProps } from "./select";
export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  htmlFor: string;
}) {
  return (
    <div className="ui-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <p role="alert" id={`${htmlFor}-error`} className="ui-field-error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-hint`} className="ui-field-hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
export function Checkbox({
  label,
  indeterminate,
  size = "default",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label: string;
  indeterminate?: boolean;
  size?: ControlSize;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label className="ui-checkbox-target" data-size={size}>
      <input
        {...props}
        ref={ref}
        type="checkbox"
        aria-label={label}
        data-size={size}
        className="ui-checkbox"
      />
    </label>
  );
}
export function Switch({
  label,
  className,
  disabled,
  id,
  size = "default",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label: string;
  size?: ControlSize;
}) {
  const generatedId = useId();
  const inputId = id ?? `selfui-switch-${generatedId.replaceAll(":", "")}`;
  return (
    <label
      className={cn("ui-switch", className)}
      data-size={size}
      htmlFor={inputId}
    >
      <input
        {...props}
        id={inputId}
        type="checkbox"
        role="switch"
        disabled={disabled}
        data-size={size}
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
      data-size={size}
    >
      {dot && <span className="ui-badge-dot" aria-hidden="true" />}
      {children}
    </span>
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
export function SearchField({
  value,
  onChange,
  placeholder = "搜索",
  label = "搜索",
  size = "default",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <div className={cn("ui-search", className)} data-size={size}>
      <Search aria-hidden="true" />
      <Input
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        size={size}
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
              size={size}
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
          <div className="ui-pagination-numbers">
            {items.map((item, index) =>
              item === "ellipsis" ? (
                <span
                  className="ui-pagination-ellipsis"
                  aria-hidden="true"
                  key={`ellipsis-${index}`}
                >
                  <MoreHorizontal />
                </span>
              ) : (
                <Button
                  className="ui-pagination-page"
                  size={size}
                  variant={item === currentPage ? "primary" : "ghost"}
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

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "dialog",
  busy = false,
  dismissible = true,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "dialog" | "sheet";
  busy?: boolean;
  dismissible?: boolean;
  className?: string;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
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
          {...(!description ? { "aria-describedby": undefined } : {})}
          className={cn("ui-dialog", size === "sheet" && "ui-sheet", className)}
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
          <div className="ui-dialog-heading">
            <div>
              <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description>
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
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
          className="ui-dialog ui-confirm"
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
          <div className={cn("ui-confirm-mark", !danger && "info")}>
            <AlertCircle />
          </div>
          <AlertPrimitive.Title>{title}</AlertPrimitive.Title>
          <AlertPrimitive.Description>{description}</AlertPrimitive.Description>
          {error && (
            <p className="ui-field-error" role="alert">
              {error}
            </p>
          )}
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
export function ActionMenu({
  trigger,
  label,
  items,
}: {
  trigger: ReactNode;
  label: string;
  items: {
    label: string;
    icon?: ReactNode;
    onSelect: () => void;
    danger?: boolean;
    disabled?: boolean;
  }[];
}) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={label}>
          {trigger}
        </Button>
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          className="ui-menu"
          sideOffset={6}
          collisionPadding={12}
          align="end"
        >
          {items.map((item) => (
            <MenuPrimitive.Item
              className={cn("ui-menu-item", item.danger && "danger")}
              key={item.label}
              disabled={item.disabled}
              onSelect={item.onSelect}
            >
              {item.icon}
              {item.label}
            </MenuPrimitive.Item>
          ))}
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
  size = "default",
  className,
}: {
  value: string;
  onValueChange: (value: string) => void;
  tabs: { value: string; label: string }[];
  children: ReactNode;
  size?: ControlSize;
  className?: string;
}) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List
        className={cn("ui-tabs", className)}
        data-size={size}
        aria-label="详情分类"
      >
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
      <TabsPrimitive.Content value={value} className="ui-tab-content">
        {children}
      </TabsPrimitive.Content>
    </TabsPrimitive.Root>
  );
}
export function KeyValue({
  items,
  size = "default",
  className,
}: {
  items: { label: string; value: ReactNode }[];
  size?: ControlSize;
  className?: string;
}) {
  return (
    <dl className={cn("ui-key-values", className)} data-size={size}>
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
  const [copied, setCopied] = useState(false),
    [error, setError] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);
  useEffect(() => {
    setCopied(false);
    setError(false);
  }, [value]);
  const action = (
    <Button
      className="ui-copy-action"
      size="icon"
      variant="ghost"
      aria-label={copied ? "已复制" : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setError(false);
          clearTimeout(timeout.current);
          timeout.current = setTimeout(() => setCopied(false), 2000);
        } catch {
          setError(true);
        }
      }}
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
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider
      value={(message) => {
        setToast(message);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setToast(""), 3800);
      }}
    >
      {children}
      <div
        className={cn("ui-toast", !toast && "ui-toast-hidden")}
        role="status"
        aria-live="polite"
      >
        {toast && (
          <>
            <Check />
            {toast}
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
