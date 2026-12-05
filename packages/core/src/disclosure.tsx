import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

export type DisclosureProps = Omit<ComponentProps<"details">, "children"> & {
  summary: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  variant?: "default" | "activity";
  children: ReactNode;
};
/** Native disclosure: keyboard behavior, open state and semantics stay in the browser. */
export function Disclosure({
  summary,
  icon,
  meta,
  variant = "default",
  className,
  children,
  ...props
}: DisclosureProps) {
  return (
    <details
      {...props}
      className={cn("ui-disclosure", className)}
      data-variant={variant}
    >
      <summary>
        {icon}
        <span>{summary}</span>
        {meta}
        <ChevronDown aria-hidden="true" />
      </summary>
      <div className="ui-disclosure-content">{children}</div>
    </details>
  );
}
