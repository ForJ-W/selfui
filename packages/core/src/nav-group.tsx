import {
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cn } from "./cn";

export type NavGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The group name, and the accessible name of its toggle. */
  label: string;
  /** Secondary line, typically the owning package. */
  meta?: ReactNode;
  /** Badge on the right of the header. */
  count?: ReactNode;
  /**
   * The page this group stands for. It is offered as the first row inside the
   * panel, so the whole header can stay a plain expand/collapse control.
   */
  href?: string;
  current?: boolean;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  /** Text of that first row. */
  overviewLabel?: ReactNode;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  children: ReactNode;
};

/**
 * A collapsible group of navigation links.
 *
 * The header is one button: clicking anywhere on it opens or closes the group,
 * which is what a menu is expected to do. When the group also stands for a page
 * (`href`), that page is a row inside the panel — so opening the menu and
 * entering the section are still separate actions, without needing a second
 * hit target in the header.
 *
 * The panel stays mounted and animates its height, which keeps the transition
 * free of measurement code.
 */
export function NavGroup({
  label,
  meta,
  count,
  href,
  current,
  onNavigate,
  overviewLabel = "查看全部",
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
  children,
  ...props
}: NavGroupProps) {
  const controlled = expandedProp !== undefined;
  const [local, setLocal] = useState(defaultExpanded);
  const expanded = controlled ? expandedProp : local;
  const panelId = `ui-nav-group-${useId().replaceAll(":", "")}`;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setExpanded = (next: boolean) => {
    if (!controlled) setLocal(next);
    onExpandedChange?.(next);
    // A closing panel must not strand focus on a link it just hid.
    if (!next && panelRef.current?.contains(document.activeElement))
      toggleRef.current?.focus();
  };

  return (
    <div
      {...props}
      className={cn("ui-nav-group", className)}
      data-expanded={expanded ? "" : undefined}
    >
      <button
        ref={toggleRef}
        type="button"
        className="ui-nav-group-head"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="ui-nav-group-text">
          <strong>{label}</strong>
          {meta ? <small>{meta}</small> : null}
        </span>
        {count !== undefined && (
          <span className="ui-nav-group-count">{count}</span>
        )}
        <ChevronDown className="ui-nav-group-chevron" aria-hidden="true" />
      </button>
      <div
        id={panelId}
        ref={panelRef}
        className="ui-nav-group-panel"
        inert={expanded ? undefined : true}
        // The panel stays mounted so it can animate; both attributes keep the
        // hidden links out of the accessibility tree and the tab order.
        aria-hidden={expanded ? undefined : true}
      >
        <div className="ui-nav-group-inner">
          {href && (
            <a
              className="ui-nav-group-overview"
              href={href}
              aria-current={current ? "page" : undefined}
              onClick={onNavigate}
            >
              <span>{overviewLabel}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
