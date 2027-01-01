import { useState, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";
import { useCollapseMotion } from "./collapse-motion";

export type DisclosureProps = Omit<ComponentProps<"details">, "children"> & {
  summary: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  variant?: "default" | "activity";
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
};
/** Disclosure with smooth height collapse while preserving summary keyboard semantics. */
export function Disclosure({
  summary,
  icon,
  meta,
  variant = "default",
  open,
  defaultOpen,
  onOpenChange,
  className,
  children,
  ...props
}: DisclosureProps) {
  const controlled = open !== undefined && onOpenChange !== undefined;
  const [innerOpen, setInnerOpen] = useState(
    () => defaultOpen ?? Boolean(open),
  );
  const isOpen = controlled ? Boolean(open) : innerOpen;
  const collapse = useCollapseMotion(isOpen);

  const toggle = () => {
    const next = !isOpen;
    if (!controlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  return (
    <details
      {...props}
      open={isOpen || collapse.mounted}
      data-open={isOpen ? "true" : "false"}
      className={cn("ui-disclosure", className)}
      data-variant={variant}
    >
      <summary
        aria-expanded={isOpen}
        onClick={(e) => {
          e.preventDefault();
          toggle();
        }}
      >
        {icon}
        <span>{summary}</span>
        {meta}
        <ChevronDown aria-hidden="true" />
      </summary>
      {collapse.mounted && (
        <div
          ref={collapse.ref}
          className="ui-collapse-motion"
          data-open={collapse.open ? "true" : "false"}
          aria-hidden={!collapse.open || undefined}
          inert={!collapse.open || undefined}
          onTransitionEnd={collapse.onTransitionEnd}
        >
          <div className="ui-collapse-motion-inner">
            <div className="ui-disclosure-content">{children}</div>
          </div>
        </div>
      )}
    </details>
  );
}
