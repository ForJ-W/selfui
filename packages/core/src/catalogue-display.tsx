import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type Key,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Inbox, LoaderCircle } from "lucide-react";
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
  ...props
}: SpinnerProps) {
  return (
    <span
      {...props}
      className={cn("ui-catalogue-spinner", className)}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      <LoaderCircle aria-hidden="true" size={size} className="ui-spin" />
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
        <CheckCircle2 aria-hidden="true" size={18} />
      ) : (
        <AlertCircle aria-hidden="true" size={18} />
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
  const group = useId();
  return (
    <div {...props} className={cn("ui-catalogue-collapse", className)}>
      {items.map(({ value, title, children, defaultOpen }) => (
        <Disclosure
          key={value}
          name={multiple ? undefined : group}
          summary={title}
          open={defaultOpen}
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
};
export function InfiniteList({
  hasMore,
  onLoadMore,
  loading,
  loadLabel = "加载更多",
  onLoadError,
  className,
  onScroll,
  children,
  ...props
}: InfiniteListProps) {
  const inFlight = useRef(false);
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
  return (
    <div
      {...props}
      className={cn("ui-catalogue-infinite", className)}
      aria-busy={Boolean(loading || pending)}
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
      {failed && <InlineAlert tone="danger">加载失败，请重试。</InlineAlert>}
      {hasMore && (
        <Button onClick={() => void load()} busy={loading || pending}>
          {loadLabel}
        </Button>
      )}
    </div>
  );
}
