import { useId, type ComponentProps, type ReactNode } from "react";
import { Button, ScrollArea, cn } from "@selfui/core";
import { ArrowUpRight, FileText, MessageSquare, Plus } from "lucide-react";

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
  current?: boolean;
};
export function ChatSessionNavigation({
  items,
  onSelect,
  onCreate,
  createLabel = "新建会话",
}: {
  items: readonly ChatSessionItem[];
  onSelect: (id: string) => void;
  onCreate?: () => void;
  createLabel?: string;
}) {
  return (
    <nav className="sf-chat-session-navigation" aria-label="会话列表">
      {onCreate && (
        <Button className="sf-chat-new-chat" onClick={onCreate}>
          <Plus aria-hidden="true" />
          {createLabel}
        </Button>
      )}
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <Button
                variant="ghost"
                aria-current={item.current ? "page" : undefined}
                aria-label={`${item.title}${item.description ? ` ${item.description}` : ""}`}
                onClick={() => onSelect(item.id)}
              >
                <MessageSquare aria-hidden="true" />
                <span>
                  <strong>{item.title}</strong>
                  {item.description && <small>{item.description}</small>}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sf-chat-part-empty">暂无会话</p>
      )}
    </nav>
  );
}

export type ChatHistorySidebarProps = {
  items: readonly ChatSessionItem[];
  onSelect: (id: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  title?: string;
  description?: string;
  footer?: ReactNode;
  className?: string;
};

/** Desktop chat history rail; hosts compose it through ChatPage.sidebar. */
export function ChatHistorySidebar({
  items,
  onSelect,
  onCreate,
  createLabel,
  title = "聊天历史",
  description,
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
        <span>SelfUI Chat</span>
        <div>
          <h2 id={headingId}>{title}</h2>
          <small>{items.length} 个会话</small>
        </div>
        {description && <p>{description}</p>}
      </header>
      {onCreate && (
        <div className="sf-chat-history-sidebar-create">
          <Button className="sf-chat-new-chat" onClick={onCreate}>
            <Plus aria-hidden="true" />
            {createLabel ?? "新建会话"}
          </Button>
        </div>
      )}
      <ScrollArea
        className="sf-chat-history-sidebar-scroll"
        axis="vertical"
        tabIndex={-1}
      >
        <ChatSessionNavigation items={items} onSelect={onSelect} />
      </ScrollArea>
      {footer && (
        <footer className="sf-chat-history-sidebar-footer">{footer}</footer>
      )}
    </aside>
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
