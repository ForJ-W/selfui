import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import {
  ArrowDown,
  Check,
  Circle,
  TriangleAlert,
  ChevronRight,
  FileCode2,
  Globe,
  ListChecks,
  Pencil,
  LoaderCircle,
  Search,
  ShieldCheck,
  Terminal,
  Wrench,
  WrapText,
  X,
} from "lucide-react";
import { Button, CopyValue, ScrollArea, cn } from "@selfui/core";
import { ChatTranscriptFind } from "./chat-transcript-find";

export type ChatActivityStatus =
  "running" | "complete" | "error" | "waiting" | "stopped";
export type ChatPlanItemStatus = "pending" | "running" | "complete" | "blocked";
export type ChatPlanItem = {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  status?: ChatPlanItemStatus;
};

/** Follows new content only while the reader remains at the end of the transcript. */
export function ChatThread({
  children,
  className,
  initialPosition = "end",
  find,
  ...props
}: ComponentProps<"div"> & {
  initialPosition?: "start" | "end";
  find?: {
    open: boolean;
    onClose: () => void;
    inputRef?: RefObject<HTMLInputElement | null>;
  };
}) {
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
      {find?.open && (
        <ChatTranscriptFind
          content={content}
          viewport={viewport}
          inputRef={find.inputRef}
          onClose={find.onClose}
        />
      )}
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

type ActivityDisclosureState = DisclosureState & {
  /** Follow this suggestion until the user changes the disclosure. */
  autoOpen?: boolean;
};

function ActivityDisclosure({
  label,
  expandedLabel,
  divider,
  children,
  className,
  status = "complete",
  defaultOpen = false,
  autoOpen,
  open: controlledOpen,
  onOpenChange,
  icon,
  indicator,
  meta,
}: ActivityDisclosureState & {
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
  const initialOpen = useRef(defaultOpen);
  const [expanded, setExpanded] = useState<boolean>();
  const open = controlledOpen ?? expanded ?? autoOpen ?? initialOpen.current;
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

const planStatusLabel: Record<ChatPlanItemStatus, string> = {
  pending: "等待中",
  running: "进行中",
  complete: "已完成",
  blocked: "受阻",
};

/** Presentational workflow plan. Task state and execution remain host-owned. */
export function ChatPlan({
  items,
  label = "执行计划",
  className,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
}: DisclosureState & {
  items: readonly ChatPlanItem[];
  label?: string;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const open = controlledOpen ?? expanded;
  const id = useId();
  if (!items.length) return null;
  const completed = items.filter((item) => item.status === "complete").length;
  const running = items.some((item) => item.status === "running");
  const blocked = items.some((item) => item.status === "blocked");
  const allComplete = completed === items.length;
  const status = blocked
    ? "blocked"
    : running
      ? "running"
      : allComplete
        ? "complete"
        : "pending";
  return (
    <section
      className={cn("sf-chat-plan", className)}
      data-status={status}
      aria-label={label}
    >
      <button
        type="button"
        className="sf-chat-plan-summary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (controlledOpen === undefined) setExpanded(!open);
          onOpenChange?.(!open);
        }}
      >
        <ListChecks aria-hidden="true" />
        <span className="sf-chat-plan-label">{label}</span>
        <span className="sf-chat-plan-count" aria-hidden="true">
          {completed}/{items.length}
        </span>
        <span
          className="sf-chat-plan-progress"
          role="progressbar"
          aria-label={`${label}进度`}
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={completed}
        >
          <span
            style={{ width: `${(completed / items.length) * 100}%` }}
            aria-hidden="true"
          />
        </span>
        <ChevronRight className="sf-chat-chevron" aria-hidden="true" />
      </button>
      <div id={id} className="sf-chat-plan-body" hidden={!open}>
        <ol className="sf-chat-plan-list">
          {items.map((item, index) => {
            const itemStatus = item.status ?? "pending";
            const ItemIcon =
              itemStatus === "complete"
                ? Check
                : itemStatus === "running"
                  ? LoaderCircle
                  : itemStatus === "blocked"
                    ? TriangleAlert
                    : Circle;
            return (
              <li
                key={item.id}
                className="sf-chat-plan-item"
                data-status={itemStatus}
                aria-current={itemStatus === "running" ? "step" : undefined}
              >
                <span className="sf-chat-plan-marker" aria-hidden="true">
                  <ItemIcon
                    className={cn(
                      itemStatus === "running" && "sf-chat-spinner",
                    )}
                  />
                </span>
                <span className="sf-chat-plan-copy">
                  <span className="sf-chat-plan-title">{item.title}</span>
                  {item.detail && (
                    <span className="sf-chat-plan-detail">{item.detail}</span>
                  )}
                  <span className="sr-only">
                    {planStatusLabel[itemStatus]}
                    {index === items.length - 1 ? "，最后一步" : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function ChatActivity({
  status = "complete",
  defaultOpen = status !== "complete",
  announcement,
  ...props
}: ActivityDisclosureState & {
  label: string;
  meta?: ReactNode;
  announcement?: ReactNode;
  status?: ChatActivityStatus;
  children: ReactNode;
}) {
  return (
    <>
      <ActivityDisclosure
        {...props}
        className="sf-chat-activity"
        divider
        status={status}
        defaultOpen={defaultOpen}
      />
      {announcement !== undefined && (
        <span className="sr-only" role="status">{announcement}</span>
      )}
    </>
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
}: ActivityDisclosureState & {
  label: ReactNode;
  expandedLabel?: ReactNode;
  kind?: "command" | "search" | "edit" | "tool" | "network" | "approval";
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
    network: Globe,
    approval: ShieldCheck,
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

export function formatChatDuration(seconds: number) {
  const elapsed = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return elapsed >= 60 ? `${Math.floor(elapsed / 60)}m ${elapsed % 60}s` : `${elapsed}s`;
}

/** Command summary and expandable output. This never launches a process. */
export function ChatCommandActivity({ durationMs, status, ...props }: ComponentProps<typeof ChatCommandOutput> & {
  durationMs?: number;
}) {
  const state = props.exitCode === undefined ? status ?? "complete" : props.exitCode === 0 ? "complete" : "error";
  const verbs = { running: "Running", stopped: "Stopped", error: "Failed", complete: "Ran", waiting: "Waiting to run" };
  const verb = verbs[state];
  const prefix = state === "running" ? "for" : state === "stopped" ? "after" : "in";
  return (
    <ChatToolCall
      label={<>{verb} <code title={props.command}>{props.command}</code></>}
      expandedLabel={`${verb} command`}
      status={state}
      meta={durationMs === undefined ? undefined : `${prefix} ${formatChatDuration(durationMs / 1000)}`}
      autoOpen={state !== "complete"}
    >
      <ChatCommandOutput {...props} status={state} />
    </ChatToolCall>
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
