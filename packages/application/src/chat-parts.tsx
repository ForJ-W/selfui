import { useId, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { ActionMenu, Button, ScrollArea, cn, type ActionMenuItem } from "@selfui/core";
import { ArrowUpRight, ChevronDown, Ellipsis, FileText, SquarePen } from "lucide-react";

/** Rich React content supplied by a host, never raw HTML or a model runtime. */
export function ChatResponse(props: ComponentProps<"div">) {
  return <div {...props} className={cn("sf-chat-prose", props.className)} />;
}

export type ChatFollowUpItem = {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

/** Suggestions only invoke a host callback; they never send or execute a prompt. */
export function ChatFollowUps({
  items,
  onSelect,
  label = "继续追问",
  className,
}: {
  items: readonly ChatFollowUpItem[];
  onSelect: (id: string) => void;
  label?: string;
  className?: string;
}) {
  const id = useId();
  if (!items.length) return null;
  return (
    <section
      className={cn("sf-chat-follow-ups", className)}
      aria-labelledby={id}
    >
      <h3 id={id}>{label}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onSelect(item.id)}>
              {item.icon && (
                <span className="sf-chat-follow-up-icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className="sf-chat-follow-up-copy">
                <strong>{item.label}</strong>
                {item.description && <small>{item.description}</small>}
              </span>
              <ArrowUpRight aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type ChatSessionItem = {
  id: string;
  title: string;
  description?: string;
  context?: string;
  current?: boolean;
  unread?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  statusLabel?: string;
  actions?: readonly ActionMenuItem[];
  selected?: boolean;
  reorder?: { scope: string; onMoveTo: (sourceId: string) => void };
};

export type ChatSessionGroup = {
  id: string;
  title: string;
  icon?: ReactNode;
  actions?: ReactNode;
  emptyLabel?: ReactNode;
  collapsible?: boolean;
  /** Omit to let the navigation manage collapse state locally. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Optional summary shown only while the section is collapsed. */
  collapsedStatus?: ReactNode;
  /** Nested sections use IDs unique within the navigation. */
  groups?: readonly ChatSessionGroup[];
  items: readonly ChatSessionItem[];
  footer?: ReactNode;
};

const rowDragType = "application/x-selfui-chat-row";
function ChatSessionRow({
  item,
  onSelect,
}: {
  item: ChatSessionItem;
  onSelect: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropTarget, setDropTarget] = useState(false);
  const { actions, reorder } = item;
  const dragScope =
    reorder &&
    `${rowDragType}-${encodeURIComponent(reorder.scope).toLowerCase()}`;
  return (
    <li
      className="sf-chat-session-row"
      data-drop-target={dropTarget ? "" : undefined}
      onContextMenu={
        actions?.length
          ? (event) => {
              event.preventDefault();
              setMenuOpen(true);
            }
          : undefined
      }
      onDragOver={
        dragScope
          ? (event) => {
              if (!event.dataTransfer.types.includes(dragScope)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setDropTarget(true);
            }
          : undefined
      }
      onDragLeave={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        )
          setDropTarget(false);
      }}
      onDrop={
        dragScope
          ? (event) => {
              const sourceId = event.dataTransfer.getData(dragScope);
              if (!sourceId) return;
              event.preventDefault();
              setDropTarget(false);
              if (sourceId !== item.id) reorder.onMoveTo(sourceId);
            }
          : undefined
      }
    >
      <Button
        className="sf-chat-session-select"
        variant="ghost"
        data-unread={item.unread ? "" : undefined}
        aria-current={item.current ? "page" : undefined}
        aria-pressed={item.selected}
        aria-label={`${item.title}${item.context ? `，${item.context}` : ""}${item.description ? ` ${item.description}` : ""}${item.unread ? "，未读" : ""}${item.statusLabel ? `，${item.statusLabel}` : ""}`}
        onClick={(event) => onSelect(item.id, event)}
        draggable={dragScope ? true : undefined}
        onDragStart={
          dragScope
            ? (event) => {
                event.dataTransfer.setData(dragScope, item.id);
                event.dataTransfer.effectAllowed = "move";
              }
            : undefined
        }
        onDragEnd={() => setDropTarget(false)}
      >
        <span className="sf-chat-session-copy">
          <span className="sf-chat-session-title-line">
            {item.leading && (
              <span className="sf-chat-session-leading" aria-hidden="true">
                {item.leading}
              </span>
            )}
            <strong>{item.title}</strong>
            {item.context && (
              <span className="sf-chat-session-context">{item.context}</span>
            )}
          </span>
          {item.description && (
            <span className="sf-chat-session-description">
              {item.description}
            </span>
          )}
        </span>
        {item.trailing ? (
          <span className="sf-chat-session-trailing">{item.trailing}</span>
        ) : (
          item.unread && (
            <span className="sf-chat-session-unread" aria-hidden="true" />
          )
        )}
      </Button>
      {Boolean(actions?.length) && (
        <span
          className="sf-chat-session-row-actions"
          data-open={menuOpen ? "" : undefined}
        >
          <ActionMenu
            contentClassName="sf-chat-action-menu"
            label={`${item.title}的聊天操作`}
            trigger={<Ellipsis aria-hidden="true" />}
            triggerProps={{ className: "sf-chat-session-menu-trigger" }}
            items={actions!}
            open={menuOpen}
            onOpenChange={setMenuOpen}
            modal={false}
          />
        </span>
      )}
    </li>
  );
}
const hasSessionContent = (group: ChatSessionGroup): boolean =>
  Boolean(
    group.items.length ||
    group.actions ||
    group.emptyLabel ||
    group.groups?.some(hasSessionContent),
  );

type SessionSectionProps = {
  group: ChatSessionGroup;
  depth?: number;
  collapsedGroups: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onItemActivate: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
};
function ChatSessionSection({
  group,
  depth = 0,
  ...navigation
}: SessionSectionProps) {
  const id = useId();
  if (!hasSessionContent(group)) return null;
  const { collapsedGroups, onToggle, onItemActivate } = navigation;
  const collapsed =
    group.collapsible && (group.collapsed ?? collapsedGroups.has(group.id));
  const Heading = depth === 0 ? "h3" : depth === 1 ? "h4" : "h5";
  const contentId = `${id}-content`;
  const title = (
    <span className="sf-chat-session-group-name">{group.title}</span>
  );
  const icon = group.icon && (
    <span className="sf-chat-session-group-icon" aria-hidden="true">
      {group.icon}
    </span>
  );
  return (
    <section
      className="sf-chat-session-group"
      aria-labelledby={group.title ? `${id}-heading` : undefined}
    >
      {group.title && (
        <div className="sf-chat-session-group-header">
          <Heading
            id={`${id}-heading`}
            aria-label={group.title}
            className="sf-chat-session-group-title"
          >
            {group.collapsible ? (
              <button
                type="button"
                className="sf-chat-session-group-toggle"
                aria-label={`${collapsed ? "展开" : "折叠"}${group.title}`}
                aria-expanded={!collapsed}
                aria-controls={contentId}
                onClick={() => {
                  if (group.collapsed === undefined) onToggle(group.id);
                  group.onCollapsedChange?.(!collapsed);
                }}
              >
                {icon}
                {title}
                <ChevronDown
                  className="sf-chat-session-group-chevron"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <>
                {icon}
                {title}
              </>
            )}
          </Heading>
          {group.actions && (
            <div className="sf-chat-session-group-actions">{group.actions}</div>
          )}
          {collapsed && group.collapsedStatus && (
            <div className="sf-chat-session-group-status">
              {group.collapsedStatus}
            </div>
          )}
        </div>
      )}
      <div
        id={contentId}
        className="sf-chat-session-group-content"
        data-collapsed={collapsed ? "" : undefined}
        aria-hidden={collapsed || undefined}
        inert={collapsed || undefined}
      >
        <div className="sf-chat-session-group-content-inner">
          {group.items.length > 0 && (
            <ul>
              {group.items.map((item) => (
                <ChatSessionRow
                  key={item.id}
                  item={item}
                  onSelect={onItemActivate}
                />
              ))}
            </ul>
          )}
          {group.groups?.map((child) => (
            <ChatSessionSection
              key={child.id}
              group={child}
              depth={depth + 1}
              {...navigation}
            />
          ))}
          {!group.items.length &&
            !group.groups?.some(hasSessionContent) &&
            group.emptyLabel && (
              <p className="sf-chat-session-group-empty">
                {group.emptyLabel}
              </p>
            )}
          {group.footer}
        </div>
      </div>
    </section>
  );
}

export function ChatSessionNavigation({
  items,
  groups,
  onSelect,
  onItemActivate,
  onCreate,
  createLabel = "新建会话",
  label = "会话列表",
}: {
  items?: readonly ChatSessionItem[];
  groups?: readonly ChatSessionGroup[];
  onSelect: (id: string) => void;
  onItemActivate?: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
  onCreate?: () => void;
  createLabel?: string;
  label?: string;
}) {
  const [collapsedGroups, setCollapsedGroups] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const resolvedGroups: readonly ChatSessionGroup[] = groups ?? [
    { id: "recent", title: "", items: items ?? [] },
  ];
  const toggleGroup = (id: string) =>
    setCollapsedGroups((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  return (
    <nav className="sf-chat-session-navigation" aria-label={label}>
      {onCreate && (
        <Button className="sf-chat-new-chat" onClick={onCreate}>
          <SquarePen aria-hidden="true" />
          {createLabel}
        </Button>
      )}
      {resolvedGroups.some(hasSessionContent) ? (
        resolvedGroups.map((group) => (
          <ChatSessionSection
            key={group.id}
            group={group}
            collapsedGroups={collapsedGroups}
            onToggle={toggleGroup}
            onItemActivate={onItemActivate ?? ((id) => onSelect(id))}
          />
        ))
      ) : (
        <p className="sf-chat-part-empty">暂无会话</p>
      )}
    </nav>
  );
}

export type ChatHistorySidebarProps = {
  items?: readonly ChatSessionItem[];
  groups?: readonly ChatSessionGroup[];
  onSelect: (id: string) => void;
  onItemActivate?: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
  onCreate?: () => void;
  createLabel?: string;
  title?: string;
  brand?: ReactNode;
  /** Host-provided view destinations. Without these actions, the brand is static. */
  brandMenu?: { label: string; items: readonly ActionMenuItem[] };
  headerActions?: ReactNode;
  toolbar?: ReactNode;
  description?: string;
  footer?: ReactNode;
  className?: string;
};

/** Desktop chat history rail; hosts compose it through ChatPage.sidebar. */
export function ChatHistorySidebar({
  items,
  groups,
  onSelect,
  onItemActivate,
  onCreate,
  createLabel,
  title = "聊天历史",
  brand = "SelfUI",
  brandMenu,
  headerActions,
  toolbar,
  footer,
  className,
}: ChatHistorySidebarProps) {
  const headingId = useId();
  return (
    <aside
      className={cn("sf-chat-history-sidebar", className)}
      aria-labelledby={headingId}
    >
      <header className="sf-chat-history-sidebar-heading">
        <h2 id={headingId} className="sr-only">
          {title}
        </h2>
        <div className="sf-chat-history-sidebar-brand">
          {brandMenu?.items.length ? (
            <ActionMenu
              contentClassName="sf-chat-action-menu"
              label={brandMenu.label}
              items={brandMenu.items}
              align="start"
              modal={false}
              triggerProps={{ size: "small", className: "sf-chat-history-brand-trigger" }}
              trigger={<><span>{brand}</span><ChevronDown aria-hidden="true" /></>}
            />
          ) : brand}
        </div>
        {headerActions && (
          <div className="sf-chat-history-sidebar-heading-actions">
            {headerActions}
          </div>
        )}
      </header>
      {toolbar && (
        <div className="sf-chat-history-sidebar-toolbar">{toolbar}</div>
      )}
      {onCreate && (
        <div className="sf-chat-history-sidebar-create">
          <Button
            className="sf-chat-new-chat"
            variant="ghost"
            data-sidebar-initial-focus=""
            onClick={onCreate}
          >
            <SquarePen aria-hidden="true" />
            {createLabel ?? "新建会话"}
          </Button>
        </div>
      )}
      <ScrollArea
        className="sf-chat-history-sidebar-scroll"
        axis="vertical"
        tabIndex={-1}
      >
        <ChatSessionNavigation
          items={items}
          groups={groups}
          onSelect={onSelect}
          onItemActivate={onItemActivate}
        />
      </ScrollArea>
      {footer && (
        <footer className="sf-chat-history-sidebar-footer">{footer}</footer>
      )}
    </aside>
  );
}

/** A pending reply status, not a task, timer, or disclosure. The host owns its lifetime. */
export function ChatThinking({
  paused = false,
  label = "正在思考",
  pausedLabel = "已暂停思考",
  className,
}: {
  paused?: boolean;
  label?: string;
  pausedLabel?: string;
  className?: string;
}) {
  return (
    <p
      className={cn("sf-chat-thinking", className)}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-paused={paused ? "" : undefined}
    >
      <span className="sf-chat-thinking-label">
        {paused ? pausedLabel : label}
      </span>
    </p>
  );
}

export function ChatRunNotice({
  status = "info",
  children,
  action,
}: {
  status?: "info" | "error" | "stopped";
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      className="sf-chat-run-notice"
      data-status={status}
      role={status === "error" ? "alert" : "status"}
    >
      <p>{children}</p>
      {action}
    </div>
  );
}

export type ChatFileItem = { path: string; detail?: string };
export function ChatFileList({
  items,
  onSelect,
}: {
  items: readonly ChatFileItem[];
  onSelect?: (path: string) => void;
}) {
  return (
    <ul className="sf-chat-file-list" aria-label="文件列表">
      {items.map((item) => (
        <li key={item.path}>
          <FileText aria-hidden="true" />
          <span>
            {onSelect ? (
              <button type="button" onClick={() => onSelect(item.path)}>
                {item.path}
              </button>
            ) : (
              <span>{item.path}</span>
            )}
            {item.detail && <small>{item.detail}</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}
