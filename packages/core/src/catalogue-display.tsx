import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type Key,
  type ReactNode,
  type Ref,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Info,
  LoaderCircle,
  XCircle,
} from "lucide-react";
import { cn } from "./cn";
import { Disclosure } from "./disclosure";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./controls";
import { Button } from "./index";
import { useScrollArea } from "./scroll-area";

export type AffixProps = ComponentProps<"div"> & { offset?: number | string };
export function Affix({ offset = 0, className, style, ...props }: AffixProps) {
  return (
    <div
      {...props}
      className={cn("ui-catalogue-affix", className)}
      style={{ insetBlockStart: offset, ...style }}
    />
  );
}

export type SurfaceProps = ComponentProps<"div"> & {
  tone?: "neutral" | "muted" | "raised";
  padding?: "none" | "small" | "default" | "large";
};
export function Surface({
  tone = "neutral",
  padding = "default",
  className,
  ...props
}: SurfaceProps) {
  return (
    <div
      {...props}
      className={cn("ui-catalogue-surface", className)}
      data-tone={tone}
      data-padding={padding}
    />
  );
}

export function GradientText({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} className={cn("ui-catalogue-gradient", className)} />;
}

export type IconProps = ComponentProps<"span"> & { label?: string };
export function Icon({ label, className, ...props }: IconProps) {
  const named = label || props["aria-label"] || props["aria-labelledby"];
  return (
    <span
      {...props}
      className={cn("ui-catalogue-icon", className)}
      role={named ? "img" : undefined}
      aria-label={label ?? props["aria-label"]}
      aria-hidden={named ? undefined : true}
    />
  );
}

export type SpinnerProps = Omit<ComponentProps<"span">, "children"> & {
  label?: string;
  size?: number;
};
export function Spinner({
  label,
  size = 20,
  className,
  style,
  ...props
}: SpinnerProps) {
  const spinnerStyle = {
    ...style,
    "--ui-spinner-size": `${size}px`,
  } as CSSProperties;
  return (
    <span
      {...props}
      style={spinnerStyle}
      className={cn("ui-catalogue-spinner", className)}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      <LoaderCircle
        aria-hidden="true"
        size={size}
        style={{ width: size, height: size }}
        className="ui-spin"
      />
      {label && <span className="ui-catalogue-visually-hidden">{label}</span>}
    </span>
  );
}

export type SkeletonProps = Omit<ComponentProps<"span">, "children"> & {
  width?: number | string;
  height?: number | string;
  label?: string;
};
export function Skeleton({
  width,
  height,
  label,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <span
      {...props}
      style={{ width, height, ...style }}
      className={cn("ui-catalogue-skeleton", className)}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      {label && <span className="ui-catalogue-visually-hidden">{label}</span>}
    </span>
  );
}

export type PageLoadingProps = Omit<ComponentProps<"div">, "children"> & {
  label?: string;
};
export function PageLoading({
  label = "正在加载…",
  className,
  ...props
}: PageLoadingProps) {
  return (
    <div
      {...props}
      className={cn("ui-catalogue-page-loading", className)}
      role="status"
    >
      <Spinner size={28} />
      {label}
    </div>
  );
}

export type FeedbackTone =
  "neutral" | "info" | "success" | "warning" | "danger";
export type InlineAlertProps = Omit<ComponentProps<"div">, "title"> & {
  title?: ReactNode;
  message?: ReactNode;
  tone?: FeedbackTone;
  action?: ReactNode;
};
export function InlineAlert({
  title,
  message,
  tone = "info",
  action,
  children,
  className,
  role,
  ...props
}: InlineAlertProps) {
  return (
    <div
      {...props}
      className={cn("ui-catalogue-inline-alert", className)}
      data-tone={tone}
      role={
        role ?? (tone === "danger" || tone === "warning" ? "alert" : undefined)
      }
    >
      {tone === "success" ? (
        <CheckCircle2 aria-hidden="true" size={16} />
      ) : tone === "warning" ? (
        <AlertTriangle aria-hidden="true" size={16} />
      ) : tone === "danger" ? (
        <XCircle aria-hidden="true" size={16} />
      ) : (
        <Info aria-hidden="true" size={16} />
      )}
      <div>
        {title && <strong>{title}</strong>}
        {(children ?? message) && <div>{children ?? message}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export type ResultStateProps = Omit<ComponentProps<"div">, "title"> & {
  status?: FeedbackTone | "error" | "empty";
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
};
export function ResultState({
  status = "neutral",
  title,
  description,
  action,
  children,
  className,
  ...props
}: ResultStateProps) {
  const Glyph =
    status === "success"
      ? CheckCircle2
      : status === "warning"
        ? AlertTriangle
        : status === "error" || status === "danger"
          ? AlertCircle
          : Inbox;
  return (
    <div
      {...props}
      className={cn("ui-catalogue-result", className)}
      data-tone={status === "error" ? "danger" : status}
    >
      <Glyph aria-hidden="true" size={26} />
      <strong>{title}</strong>
      {description && <div>{description}</div>}
      {children}
      {action}
    </div>
  );
}

export type CollapseItem = {
  value: string;
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
};
export type CollapseProps = Omit<ComponentProps<"div">, "children"> & {
  items: readonly CollapseItem[];
  multiple?: boolean;
};
export function Collapse({
  items,
  multiple = false,
  className,
  ...props
}: CollapseProps) {
  const [openValues, setOpenValues] = useState<Set<string>>(
    () => new Set(items.filter((i) => i.defaultOpen).map((i) => i.value)),
  );
  return (
    <div {...props} className={cn("ui-catalogue-collapse", className)}>
      {items.map(({ value, title, children }) => (
        <Disclosure
          key={value}
          summary={title}
          open={openValues.has(value)}
          onOpenChange={(nextOpen) => {
            setOpenValues((prev) => {
              if (multiple) {
                const next = new Set(prev);
                if (nextOpen) next.add(value);
                else next.delete(value);
                return next;
              }
              return nextOpen ? new Set([value]) : new Set();
            });
          }}
        >
          {children}
        </Disclosure>
      ))}
    </div>
  );
}

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row, index: number) => ReactNode;
};
export type DataTableProps<Row> = Omit<
  ComponentProps<typeof Table>,
  "children"
> & {
  rows: readonly Row[];
  columns: readonly DataTableColumn<Row>[];
  caption?: ReactNode;
  rowKey?: (row: Row, index: number) => Key;
  empty?: ReactNode;
};
export function DataTable<Row>({
  rows,
  columns,
  caption,
  rowKey,
  empty = "暂无数据",
  ...props
}: DataTableProps<Row>) {
  return (
    <div className="ui-catalogue-table-viewport">
      <Table {...props}>
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.id}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row, index) => (
              <TableRow key={rowKey?.(row, index) ?? index}>
                {columns.map((column) => (
                  <TableCell key={column.id}>
                    {column.cell(row, index)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={Math.max(columns.length, 1)}>
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export type InfiniteListProps = ComponentProps<"div"> & {
  hasMore: boolean;
  onLoadMore: () => void | Promise<void>;
  loading?: boolean;
  loadLabel?: string;
  onLoadError?: (error: unknown) => void;
  viewportRef?: Ref<HTMLDivElement>;
  endMessage?: ReactNode;
};
export function InfiniteList({
  hasMore,
  onLoadMore,
  loading,
  loadLabel = "加载更多",
  onLoadError,
  viewportRef,
  endMessage,
  className,
  onScroll,
  children,
  ...props
}: InfiniteListProps) {
  const { rootRef, viewportRef: scrollViewportRef, rail } =
    useScrollArea("vertical");
  const inFlight = useRef(false);
  const lastAutofillHeightRef = useRef<number | null>(null);
  const checkAutofillRef = useRef<() => void>(() => {});
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function load() {
    if (!hasMore || loading || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFailed(false);
    try {
      await onLoadMore();
    } catch (error) {
      setFailed(true);
      onLoadError?.(error);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  checkAutofillRef.current = () => {
    if (!hasMore || loading || pending || failed || inFlight.current) return;
    const viewport = scrollViewportRef.current;
    if (!viewport) return;
    const { scrollHeight, clientHeight } = viewport;
    if (clientHeight <= 0 || scrollHeight > clientHeight + 4) return;
    if (
      lastAutofillHeightRef.current !== null &&
      scrollHeight <= lastAutofillHeightRef.current
    )
      return;
    lastAutofillHeightRef.current = scrollHeight;
    void load();
  };
  useEffect(() => {
    if (!hasMore) {
      lastAutofillHeightRef.current = null;
      return;
    }
    checkAutofillRef.current();
  }, [hasMore, loading, pending, failed, children]);
  useEffect(() => {
    const viewport = scrollViewportRef.current;
    if (!viewport) return;
    const handleResize = () => {
      checkAutofillRef.current();
    };
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleResize);
      observer.observe(viewport);
    }
    window.addEventListener("resize", handleResize);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [scrollViewportRef]);
  const assignBothRefs = (node: HTMLDivElement | null) => {
    scrollViewportRef.current = node;
    if (typeof viewportRef === "function") viewportRef(node);
    else if (viewportRef) viewportRef.current = node;
  };
  return (
    <div
      ref={rootRef}
      className={cn(
        "ui-scroll-area ui-scroll-area-vertical ui-catalogue-infinite",
        className,
      )}
      data-ui-scroll-area=""
      data-scroll-axis="vertical"
      aria-busy={Boolean(loading || pending)}
    >
      <div
        {...props}
        ref={assignBothRefs}
        className="ui-scroll-area-viewport ui-catalogue-infinite-viewport"
        data-ui-scroll-area-viewport=""
        data-scroll-axis="vertical"
        onScroll={(event) => {
          onScroll?.(event);
          if (
            event.defaultPrevented ||
            event.target !== event.currentTarget ||
            failed
          )
            return;
          const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
          if (
            scrollHeight > clientHeight &&
            scrollHeight - clientHeight - scrollTop <= 64
          )
            void load();
        }}
      >
        {children}
        <div className="ui-catalogue-infinite-footer">
          {failed && (
            <InlineAlert tone="danger">加载失败，请重试。</InlineAlert>
          )}
          {hasMore ? (
            <Button onClick={() => void load()} busy={loading || pending}>
              {loadLabel}
            </Button>
          ) : (
            !loading && endMessage
          )}
        </div>
      </div>
      {rail}
    </div>
  );
}
