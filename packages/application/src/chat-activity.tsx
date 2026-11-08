import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  Check,
  TriangleAlert,
  ChevronRight,
  FileCode2,
  Pencil,
  FileText,
  LoaderCircle,
  Search,
  ShieldCheck,
  Terminal,
  Wrench,
  WrapText,
  X,
} from "lucide-react";
import { Button, CopyValue, ScrollArea, cn } from "@selfui/core";

export type ChatActivityStatus =
  "running" | "complete" | "error" | "waiting" | "stopped";

/** Follows new content only while the reader remains at the end of the transcript. */
export function ChatThread({
  children,
  className,
  initialPosition = "end",
  ...props
}: ComponentProps<"div"> & { initialPosition?: "start" | "end" }) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const following = useRef(initialPosition === "end");
  const [away, setAway] = useState(false);
  const sync = () => {
    const area = viewport.current;
    if (!area) return;
    if (following.current) area.scrollTop = area.scrollHeight;
    setAway(area.scrollHeight - area.clientHeight - area.scrollTop > 48);
  };
  useLayoutEffect(sync, [children]);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    if (content.current) observer.observe(content.current);
    if (viewport.current) observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div {...props} className={cn("sf-chat-transcript", className)}>
      <ScrollArea
        ref={viewport}
        className="sf-chat-transcript-scroll"
        aria-label="聊天记录"
        onScroll={(event) => {
          const area = event.currentTarget;
          following.current =
            area.scrollHeight - area.clientHeight - area.scrollTop <= 48;
          setAway(!following.current);
        }}
      >
        <div ref={content} className="sf-chat-transcript-content">
          {children}
        </div>
      </ScrollArea>
      {away && (
        <Button
          className="sf-chat-jump"
          size="icon"
          variant="secondary"
          aria-label="回到最新内容"
          onClick={() => {
            following.current = true;
            sync();
          }}
        >
          <ArrowDown aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

type DisclosureState = {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function ActivityDisclosure({
  label,
  expandedLabel,
  divider,
  children,
  className,
  status = "complete",
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  icon,
  indicator,
  meta,
}: DisclosureState & {
  label: ReactNode;
  expandedLabel?: ReactNode;
  divider?: boolean;
  children: ReactNode;
  className: string;
  status?: ChatActivityStatus;
  icon?: ReactNode;
  indicator?: ReactNode;
  meta?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const open = controlledOpen ?? expanded;
  const id = useId();
  return (
    <section className={className} data-status={status}>
      <button
        type="button"
        className="sf-chat-disclosure"
        aria-expanded={open}
        aria-controls={id}
        aria-labelledby={`${id}-label`}
        aria-describedby={meta ? `${id}-meta` : undefined}
        onClick={() => {
          if (controlledOpen === undefined) setExpanded(!open);
          onOpenChange?.(!open);
        }}
      >
        {icon ??
          (status === "running" && (
            <LoaderCircle className="sf-chat-spinner" aria-hidden="true" />
          ))}
        {indicator}
        <span id={`${id}-label`} className="sf-chat-disclosure-label">
          {open && expandedLabel ? (
            <>
              <span className="sf-chat-tool-title-wide">{expandedLabel}</span>
              <span className="sf-chat-tool-title-narrow">{label}</span>
            </>
          ) : (
            label
          )}
        </span>
        {meta && (
          <span id={`${id}-meta`} className="sf-chat-disclosure-meta">
            {meta}
          </span>
        )}
        <ChevronRight className="sf-chat-chevron" aria-hidden="true" />
      </button>
      {divider && <div className="sf-chat-activity-rule" aria-hidden="true" />}
      <div id={id} className="sf-chat-disclosure-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}

export function ChatActivity({
  status = "complete",
  defaultOpen = status !== "complete",
  ...props
}: DisclosureState & {
  label: string;
  meta?: ReactNode;
  status?: ChatActivityStatus;
  children: ReactNode;
}) {
  return (
    <ActivityDisclosure
      {...props}
      className="sf-chat-activity"
      divider
      status={status}
      defaultOpen={defaultOpen}
    />
  );
}

export function ChatToolCall({
  label,
  kind = "command",
  status,
  meta,
  patch,
  icon,
  ...props
}: DisclosureState & {
  label: ReactNode;
  expandedLabel?: ReactNode;
  kind?: "command" | "search" | "edit" | "tool";
  status?: ChatActivityStatus;
  meta?: ReactNode;
  patch?: readonly ChatDiffLine[];
  icon?: ReactNode;
  children: ReactNode;
}) {
  const Icon = {
    command: Terminal,
    search: Search,
    edit: Pencil,
    tool: Wrench,
  }[kind];
  const StatusIcon = {
    running: LoaderCircle,
    complete: Check,
    error: TriangleAlert,
    waiting: ShieldCheck,
    stopped: X,
  }[status ?? "complete"];
  return (
    <ActivityDisclosure
      {...props}
      className="sf-chat-tool"
      label={label}
      status={status}
      icon={
        <span className="sf-chat-tool-icon" aria-hidden="true">
          {icon ?? <Icon />}
        </span>
      }
      indicator={
        status && (
          <StatusIcon
            className={cn(
              "sf-chat-tool-status",
              status === "running" && "sf-chat-spinner",
            )}
            aria-hidden="true"
          />
        )
      }
      meta={
        patch || meta ? (
          <>
            {patch && <ChatDiffCounts lines={patch} />}
            {meta}
          </>
        ) : undefined
      }
    />
  );
}

const outputStatusLabels: Record<ChatActivityStatus, string> = {
  running: "运行中",
  waiting: "等待继续",
  complete: "已完成",
  error: "执行失败",
  stopped: "已停止",
};

/** A terminal transcript, not a shell. Content is always inert text. */
export function ChatCommandOutput({
  command,
  output,
  exitCode,
  directory,
  status,
}: {
  command: string;
  output: string;
  exitCode?: number;
  directory?: string;
  status?: ChatActivityStatus;
}) {
  const [wrap, setWrap] = useState(false);
  const state =
    exitCode === undefined ? status : exitCode === 0 ? "complete" : "error";
  const active = !state || state === "running" || state === "waiting";
  return (
    <section className="sf-chat-command" aria-label="命令输出">
      <header className="sf-chat-command-heading">
        <Terminal aria-hidden="true" />
        <span className="sf-chat-shell-title">Shell</span>
        <span className="sf-chat-terminal-title">Terminal</span>
        {directory && <code title={directory}>{directory}</code>}
        <div className="sf-chat-command-actions">
          <Button
            size="icon"
            variant="ghost"
            aria-label="命令输出自动换行"
            aria-pressed={wrap}
            onClick={() => setWrap(!wrap)}
          >
            <WrapText aria-hidden="true" />
          </Button>
          {output && (
            <CopyValue value={output} label="复制命令输出" display="action" />
          )}
        </div>
      </header>
      <div className="sf-chat-command-line">
        <code>
          <span className="sf-chat-command-prompt" aria-hidden="true">$ </span>
          {command}
        </code>
        <CopyValue value={command} label="复制命令" display="action" />
      </div>
      <ScrollArea
        axis="both"
        className="sf-chat-command-scroll"
        aria-label="命令和输出文本"
      >
        <pre data-wrap={wrap}>
          {output || (active ? "等待输出…" : "无输出")}
        </pre>
      </ScrollArea>
      {state && (
        <div
          className="sf-chat-exit"
          data-status={state}
          data-error={state === "error"}
        >
          <span>{outputStatusLabels[state]}</span>
          {exitCode !== undefined && (
            <span data-error={exitCode !== 0}>退出码 {exitCode}</span>
          )}
        </div>
      )}
    </section>
  );
}

export type ChatDiffLine = {
  kind: "context" | "add" | "remove";
  text: string;
  oldLine?: number;
  newLine?: number;
};
// Kept internal so the summary and review always count the same patch.
export function ChatDiffCounts({ lines }: { lines: readonly ChatDiffLine[] }) {
  const added = lines.filter((line) => line.kind === "add").length;
  const removed = lines.filter((line) => line.kind === "remove").length;
  return (
    <span
      className="sf-chat-diff-counts"
      role="group"
      aria-label={`新增 ${added} 行，删除 ${removed} 行`}
    >
      <span className="sf-chat-added">+{added}</span>
      <span className="sf-chat-removed">−{removed}</span>
    </span>
  );
}

export function ChatFileDiff({
  filename,
  lines,
  showHeader = true,
  onOpenFile,
}: {
  filename: string;
  lines: readonly ChatDiffLine[];
  showHeader?: boolean;
  onOpenFile?: (filename: string) => void;
}) {
  return (
    <section className="sf-chat-diff" aria-label={`${filename} 文件差异`}>
      {showHeader && (
        <header>
          <FileCode2 aria-hidden="true" />
          {onOpenFile ? (
            <button
              type="button"
              className="sf-chat-diff-file"
              title={filename}
              onClick={() => onOpenFile(filename)}
            >
              {filename}
            </button>
          ) : (
            <strong>{filename}</strong>
          )}
          <ChatDiffCounts lines={lines} />
        </header>
      )}
      <ScrollArea axis="both" className="sf-chat-diff-scroll">
        <pre>
          {lines.map((line, index) => (
            <span
              className="sf-chat-diff-line"
              data-kind={line.kind}
              key={index}
            >
              <span className="sf-chat-line-number" aria-hidden="true">
                {line.oldLine ?? ""}
              </span>
              <span className="sf-chat-line-number" aria-hidden="true">
                {line.newLine ?? ""}
              </span>
              <span>
                {line.kind === "add" ? "+" : line.kind === "remove" ? "−" : " "}
              </span>
              <code>{line.text || " "}</code>
            </span>
          ))}
        </pre>
      </ScrollArea>
    </section>
  );
}

export type ChatApprovalDecision = "allow-once" | "allow-session" | "deny";
/** Display and callbacks only: permission policy, persistence and execution remain host-owned. */
export function ChatApproval({
  title = "允许执行这条命令？",
  description,
  command,
  details,
  allowSession = true,
  allowOnceLabel = "允许一次",
  allowOnceDisabled = false,
  disabled = false,
  onDecision,
}: {
  title?: string;
  description: string;
  command?: string;
  details?: ReactNode;
  allowSession?: boolean;
  allowOnceLabel?: string;
  allowOnceDisabled?: boolean;
  disabled?: boolean;
  onDecision: (decision: ChatApprovalDecision) => void | Promise<void>;
}) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const id = useId();
  const decide = async (decision: ChatApprovalDecision) => {
    if (pending.current || disabled) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await onDecision(decision);
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <section className="sf-chat-approval" aria-labelledby={id} aria-busy={busy}>
      <h3 id={id}>
        <ShieldCheck aria-hidden="true" />
        {title}
      </h3>
      <p>{description}</p>
      {command !== undefined && <pre>{command}</pre>}
      {details}
      <div className="sf-chat-approval-actions">
        <Button
          variant="primary"
          disabled={busy || disabled || allowOnceDisabled}
          onClick={() => void decide("allow-once")}
        >
          {allowOnceLabel}
        </Button>
        {allowSession && (
          <Button
            disabled={busy || disabled}
            onClick={() => void decide("allow-session")}
          >
            本次会话允许
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={busy || disabled}
          onClick={() => void decide("deny")}
        >
          拒绝
        </Button>
      </div>
      {error && <p role="alert">未能提交决定，请重试；未确认允许执行。</p>}
    </section>
  );
}

export type ChatAttachment = {
  id: string;
  name: string;
  detail?: string;
  /** Host-owned decorative thumbnail; the component never reads or uploads files. */
  thumbnail?: ReactNode;
};
export function ChatAttachments({
  items,
  onRemove,
}: {
  items: readonly ChatAttachment[];
  onRemove?: (id: string) => void;
}) {
  return (
    <ul className="sf-chat-attachments" aria-label="附件">
      {items.map((item) => (
        <li key={item.id}>
          <span className="sf-chat-attachment-thumbnail" aria-hidden="true">
            {item.thumbnail ?? <FileText />}
          </span>
          <span className="sf-chat-attachment-info">
            <strong title={item.name}>{item.name}</strong>
            {item.detail && <small title={item.detail}>{item.detail}</small>}
          </span>
          {onRemove && (
            <Button
              size="icon"
              variant="ghost"
              aria-label={`移除 ${item.name}`}
              onClick={() => onRemove(item.id)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ChatMessageActions(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      role="group"
      aria-label={props["aria-label"] ?? "回复操作"}
      className={cn("sf-chat-message-actions", props.className)}
    />
  );
}
