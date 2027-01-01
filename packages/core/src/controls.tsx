import type { ComponentProps, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Button } from "./index";
import { cn } from "./cn";
import { useControlSize } from "./control-context";
import { useSlidingHighlight } from "./sliding-highlight";
import type { ControlSize } from "./types";

export type TextareaProps = ComponentProps<"textarea"> & {
  size?: ControlSize;
};
/** A native multiline input sharing the Input focus, validation and size tokens. */
export function Textarea({ className, size, rows = 4, ...props }: TextareaProps) {
  const resolvedSize = useControlSize(size);
  return <textarea {...props} rows={rows} data-sf-component="textarea" data-size={resolvedSize} className={cn("ui-input ui-textarea", className)} />;
}

export type SegmentedOption = { value: string; label: ReactNode; disabled?: boolean };
/** Independent filter buttons, not navigation tabs with missing tab panels. */
export function SegmentedControl({ value, onValueChange, options, label, size, disabled, fullWidth = false, className }: {
  value: string;
  onValueChange: (value: string) => void;
  options: SegmentedOption[];
  label: string;
  size?: ControlSize;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}) {
  const resolvedSize = useControlSize(size);
  const { ref, box } = useSlidingHighlight<HTMLDivElement>(value);
  return <div ref={ref} role="group" aria-label={label} className={cn("ui-segmented", className)} data-sf-component="segmented-control" data-size={resolvedSize}
    data-full-width={fullWidth ? "true" : undefined}
    data-sliding={box ? "" : undefined}>
    <span aria-hidden="true" className="ui-segmented-thumb"
      style={box
        ? { transform: `translateX(${box.left}px)`, width: box.width, top: box.top, height: box.height, bottom: "auto", opacity: 1 }
        : { opacity: 0 }} />
    {options.map(option => <Button key={option.value} variant="ghost" size={resolvedSize}
      disabled={disabled || option.disabled} aria-pressed={value === option.value}
      onClick={() => onValueChange(option.value)}>{option.label}</Button>)}
  </div>;
}

export type BreadcrumbItem = { id: string; label: ReactNode; icon?: ReactNode; onSelect?: () => void };
export function Breadcrumbs({ items, label = "当前位置", className }: {
  items: BreadcrumbItem[];
  label?: string;
  className?: string;
}) {
  return <nav aria-label={label} className={cn("ui-breadcrumbs", className)}><ol>
    {items.map((item, index) => <li key={item.id}>
      {index > 0 && <ChevronRight aria-hidden="true" />}
      {item.onSelect ? <Button variant="ghost" size="small" onClick={item.onSelect}
        aria-current={index === items.length - 1 ? "page" : undefined}>
        {item.icon}{item.label}
      </Button> : <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.icon}{item.label}</span>}
    </li>)}
  </ol></nav>;
}

export function Table({ className, minWidth = "auto", ...props }: ComponentProps<"table"> & { minWidth?: "auto" | "wide" }) {
  return <table {...props} className={cn("ui-table", className)} data-min-width={minWidth} />;
}
export function TableHeader(props: ComponentProps<"thead">) { return <thead {...props} />; }
export function TableBody(props: ComponentProps<"tbody">) { return <tbody {...props} />; }
export function TableRow(props: ComponentProps<"tr">) { return <tr {...props} />; }
export function TableHead({ scope = "col", width, ...props }: Omit<ComponentProps<"th">, "width"> & { width?: "title" | "compact" | "actions" }) { return <th {...props} scope={scope} data-width={width} />; }
export function TableCell(props: ComponentProps<"td">) { return <td {...props} />; }
export function TableCaption(props: ComponentProps<"caption">) { return <caption {...props} />; }

/** Plain-text code editing; no HTML execution or syntax highlighter dependency. */
export function CodeEditor({ className, rows = 18, spellCheck = false, ...props }: TextareaProps) {
  return <Textarea {...props} rows={rows} spellCheck={spellCheck} className={cn("ui-code-editor", className)} />;
}
