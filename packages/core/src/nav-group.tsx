import {
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

export type NavGroupToggleLabels = { expand: string; collapse: string };
export type NavGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The group name. It is also the accessible name of the toggle. */
  label: string;
  /** Secondary line, typically the owning package. */
  meta?: ReactNode;
  /** Badge on the right of the header. */
  count?: ReactNode;
  /** When set the label is a link, so the group is reachable without expanding it. */
  href?: string;
  current?: boolean;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  toggleLabels?: Partial<NavGroupToggleLabels>;
  children: ReactNode;
};

/**
 * A collapsible group of navigation links.
 *
 * The label is a link whenever `href` is given and the chevron is a separate
 * button, so a section can be entered and expanded independently: clicking the
 * title goes to the section page, clicking the chevron only opens the list.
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
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  toggleLabels,
  className,
  children,
  ...props
}: NavGroupProps) {
  const words = {
    expand: "展开",
    collapse: "收起",
    ...toggleLabels,
  };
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

  const text = (
    <span className="ui-nav-group-text">
      <strong>{label}</strong>
      {meta ? <small>{meta}</small> : null}
    </span>
  );

  return (
    <div
      {...props}
      className={cn("ui-nav-group", className)}
      data-expanded={expanded ? "" : undefined}
    >
      <div className="ui-nav-group-head">
        {href ? (
          <a
            className="ui-nav-group-label"
            href={href}
            aria-current={current ? "page" : undefined}
            onClick={onNavigate}
          >
            {text}
          </a>
        ) : (
          <span className="ui-nav-group-label">{text}</span>
        )}
        {count !== undefined && (
          <span className="ui-nav-group-count">{count}</span>
        )}
        <button
          ref={toggleRef}
          type="button"
          className="ui-nav-group-toggle"
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={`${expanded ? words.collapse : words.expand} ${label}`}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronDown aria-hidden="true" />
        </button>
      </div>
      <div
        id={panelId}
        ref={panelRef}
        className="ui-nav-group-panel"
        inert={expanded ? undefined : true}
        // The panel stays mounted so it can animate; both attributes keep the
        // hidden links out of the accessibility tree and the tab order.
        aria-hidden={expanded ? undefined : true}
      >
        <div className="ui-nav-group-inner">{children}</div>
      </div>
    </div>
  );
}
