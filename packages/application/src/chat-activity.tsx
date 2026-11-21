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
  Layers2,
  ListChecks,
  LoaderCircle,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { Button, CopyValue, ScrollArea, cn } from "@selfui/core";
import { ChatTranscriptFind } from "./chat-transcript-find";
import {
  ChatAttachmentPreview,
  type ChatAttachment,
} from "./chat-attachments";

function ChatTerminalActivityIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path d="M11 8.97461c.2897.00027.5254.23561.5254.52539-.0002.28962-.2358.5251-.5254.5254H8.667c-.28983 0-.5252-.23561-.52539-.5254 0-.28994.23544-.52539.52539-.52539H11Z" />
      <path d="M4.79493 6.12891a.5252.5252 0 0 1 .74218 0l1.38184 1.38184a.6909.6909 0 0 1 0 .97851L5.53711 9.8711a.5252.5252 0 0 1-.74218-.74219L5.92383 8 4.79493 6.8711a.5252.5252 0 0 1 0-.74219Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.1065 1.80762c.3762 0 .6258-.00115.8427.0332 1.1373.1803 2.0289 1.07261 2.209 2.20997.0343.21679.0332.46585.0332.84179v6.21392c0 .3762.0012.6258-.0332.8427-.1803 1.1372-1.0718 2.0287-2.209 2.209-.2169.0344-.4665.0332-.8427.0332H4.89258c-.37594 0-.625 0-.84179-.0332-1.13736-.1799-2.02967-1.0717-2.20997-2.209-.03435-.2169-.0332-.4665-.0332-.8427V4.89258c0-.37591-.00109-.62501.0332-.84179.18017-1.13748 1.07249-2.0298 2.20997-2.20997.21677-.03429.46588-.0332.84179-.0332h6.21392ZM4.89258 2.8584c-.41601 0-.56305.00138-.67773.01953-.68819.109-1.22792.64873-1.33692 1.33692-.01815.11468-.01953.26172-.01953.67773v6.21392c0 .4158.00142.563-.01669.6777.109 1.13736.64873 1.67702 1.33692 1.78606.11469.0182.26166.0205.67773.0205h6.21392c.4159 0 .563-.0024.6777-.0205.6882-.109 1.2279-.6487 1.3369-1.3369.0181-.1147.0205-.2618.0205-.6777V4.89258c0-.41607-.0023-.56304-.0205-.67773-.109-.68819-.6487-1.22792-1.3369-1.33692-.1147-.01811-.2619-.01953-.6777-.01953H4.89258Z"
      />
    </svg>
  );
}

function ChatImageActivityIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path d="M8.71391 8c0 .65814-.53352 1.19167-1.19166 1.19167S6.33058 8.65814 6.33058 8s.53353-1.19167 1.19167-1.19167S8.71391 7.34186 8.71391 8Z" />
      <path d="M3.14069 10.4101c.72845-.96667 2.10276-1.15982 3.06945-.43137l4.12846 3.11097-.3169.4193-.31569.4191-4.12841-3.111c-.50356-.3794-1.21911-.2788-1.59855.2247l-1.33898 1.7769-.41913-.3159-.41926-.3168 1.33911-1.7759Z" />
      <path d="M9.67747 6.75463c-.10334-.73353-.78173-1.24414-1.51535-1.14103L3.27654 6.30022c-.73338.10332-1.24399.78093-1.14116 1.51438l.68662 4.8856c.1031.7336.78092 1.245 1.51451 1.1421l4.88559-.6866c.73377-.1031 1.2451-.7817 1.142-1.5155l-.68663-4.88557Zm1.72623 4.73947c.1838 1.308-.7275 2.5173-2.0355 2.7012l-4.88558.6866c-1.30785.1836-2.51736-.7276-2.70117-2.0355L1.09482 7.96084c-.183534-1.3077.72785-2.51715 2.03548-2.70117l4.88558-.68663c1.30788-.18381 2.51712.7277 2.70122 2.03548l.6866 4.88558Z" />
      <path d="m13.5112 9.53359.6866-4.88558c.1029-.7336-.4085-1.41141-1.1421-1.51452l-4.8856-.68662c-.73345-.10283-1.41106.40779-1.51438 1.14117l-.3024 2.1517-1.04056-.14624.3024-2.1517c.18403-1.30764 1.39347-2.21902 2.70118-2.03548l4.88556.68662c1.3079.18381 2.2191 1.39332 2.0355 2.70117l-.6866 4.88558c-.1839 1.30801-1.3932 2.21931-2.7012 2.03551l-1.5666-.2202.1461-1.0396 1.5666.2202c.7338.1031 1.4124-.4082 1.5155-1.14101Z" />
    </svg>
  );
}

function ChatFileActivityIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 10.1406C10.2899 10.1406 10.5254 10.3761 10.5254 10.666C10.5254 10.956 10.2899 11.1914 10 11.1914H6C5.71005 11.1914 5.47461 10.956 5.47461 10.666C5.47461 10.3761 5.71005 10.1406 6 10.1406H10Z" />
      <path d="M8.66699 7.47461C8.95679 7.47478 9.19141 7.71016 9.19141 8C9.19141 8.28984 8.95679 8.52522 8.66699 8.52539H6C5.71005 8.52539 5.47461 8.28995 5.47461 8C5.47461 7.71005 5.71005 7.47461 6 7.47461H8.66699Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.50488 1.80762C10.1745 1.80762 10.8165 2.07433 11.29 2.54785L12.7852 4.04297C13.2587 4.5165 13.5254 5.15846 13.5254 5.82812V11.666C13.5254 13.0605 12.3945 14.1914 11 14.1914H5C3.60548 14.1914 2.47461 13.0605 2.47461 11.666V4.33301C2.47461 2.93849 3.60548 1.80762 5 1.80762H9.50488ZM5 2.8584C4.18538 2.8584 3.52539 3.51839 3.52539 4.33301V11.666C3.52539 12.4806 4.18538 13.1416 5 13.1416H11C11.8146 13.1416 12.4746 12.4806 12.4746 11.666V6.85938H10.666C9.64006 6.85907 8.80779 6.02697 8.80762 5.00098V2.8584H5ZM9.8584 5.00098C9.85857 5.44707 10.22 5.80829 10.666 5.80859H12.4736C12.4686 5.42447 12.315 5.05716 12.043 4.78516L10.5479 3.29004C10.3563 3.09845 10.1171 2.96616 9.8584 2.90234V5.00098Z"
      />
    </svg>
  );
}

function ChatEditActivityIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.41506 2.54535C10.5566 1.516 12.2884 1.57105 13.3399 2.64105C14.4597 3.72222 14.4959 5.5405 13.3467 6.68988L7.75588 12.2797C7.18583 12.8809 6.45561 13.2881 5.6924 13.4653H5.69045L2.59767 14.1762L2.5967 14.1743C2.4644 14.2058 2.19674 14.2328 1.98342 14.02C1.76937 13.8062 1.79632 13.5371 1.82814 13.4047L2.5381 10.3188C2.71723 9.5224 3.12639 8.8269 3.68752 8.26703L9.30568 2.64887L9.41506 2.54535ZM4.4297 9.01019C3.99658 9.44234 3.69398 9.96492 3.56252 10.5512L3.56154 10.5541L2.99513 13.0063L5.45607 12.4418C6.02206 12.3102 6.56957 12.0068 6.99513 11.558L7.00392 11.5483L11.5254 7.02582L8.96877 4.46918L4.4297 9.01019ZM12.5986 3.38422C11.9258 2.69135 10.7787 2.66298 10.0479 3.39203L10.0469 3.39105L9.71193 3.72602L12.2686 6.28266L12.6045 5.94769C13.3406 5.21146 13.3067 4.06829 12.6113 3.39691L12.5986 3.38422Z"
      />
    </svg>
  );
}

export type ChatToolKind =
  | "command"
  | "file"
  | "search"
  | "edit"
  | "tool"
  | "image"
  | "network"
  | "approval";

/** The shared 14px Codex activity icon treatment for groups and tool rows. */
export function ChatActivityIcon({
  kind = "tool",
  className,
  children,
  ...props
}: ComponentProps<"span"> & { kind?: ChatToolKind }) {
  const Icon = {
    command: ChatTerminalActivityIcon,
    file: ChatFileActivityIcon,
    search: Search,
    edit: ChatEditActivityIcon,
    tool: Wrench,
    image: ChatImageActivityIcon,
    network: Globe,
    approval: ShieldCheck,
  }[kind];
  return (
    <span
      {...props}
      className={cn("sf-chat-tool-icon", `sf-chat-tool-icon-${kind}`, className)}
      aria-hidden="true"
    >
      {children ?? <Icon />}
    </span>
  );
}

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
      {find && (
        <ChatTranscriptFind
          open={find.open}
          content={content}
          viewport={viewport}
          inputRef={find.inputRef}
          onClose={find.onClose}
        />
      )}
      <Button
        className="sf-chat-jump"
        data-visible={away ? "" : undefined}
        size="icon"
        variant="secondary"
        aria-hidden={!away}
        tabIndex={away ? undefined : -1}
        aria-label="回到最新内容"
        onClick={() => {
          following.current = true;
          sync();
        }}
      >
        <ArrowDown aria-hidden="true" />
      </Button>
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
  showRunningSpinner = true,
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
  showRunningSpinner?: boolean;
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
          (showRunningSpinner && status === "running" && (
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
      <div
        id={id}
        className="sf-chat-disclosure-body"
        data-state={open ? "open" : "closed"}
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        <div className="sf-chat-disclosure-body-content">{children}</div>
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

/** Human-readable Chinese task duration without the status prefix. */
export function formatChatTaskDuration(durationMs: number) {
  const totalSeconds = Math.max(
    0,
    Math.floor(Number.isFinite(durationMs) ? durationMs / 1000 : 0),
  );
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} 小时`);
  if (minutes) parts.push(`${minutes} 分钟`);
  if (seconds || !parts.length) parts.push(`${seconds} 秒`);
  return parts.join(" ");
}

const taskStatusLabels: Record<ChatActivityStatus, string> = {
  running: "正在处理",
  complete: "用时",
  error: "执行失败",
  waiting: "等待操作",
  stopped: "已停止",
};

/**
 * Codex-style task header. Host-owned execution content is disclosed beneath a
 * compact duration label; this component never starts or observes work itself.
 */
export function ChatTaskRun({
  durationMs,
  status = "complete",
  label,
  children,
  ...props
}: ActivityDisclosureState & {
  durationMs?: number;
  status?: ChatActivityStatus;
  label?: ReactNode;
  children: ReactNode;
}) {
  const duration =
    durationMs === undefined
      ? undefined
      : formatChatTaskDuration(durationMs);
  const summary =
    label ??
    (duration
      ? status === "complete"
        ? `用时 ${duration}`
        : `${taskStatusLabels[status]} · ${duration}`
      : taskStatusLabels[status]);
  return (
    <ActivityDisclosure
      {...props}
      className="sf-chat-task-run"
      label={summary}
      status={status}
      showRunningSpinner={false}
    >
      {children}
    </ActivityDisclosure>
  );
}

/** Compact nested execution group such as reads, commands and edits. */
export function ChatExecutionGroup({
  label,
  status = "complete",
  kind = "tool",
  icon,
  children,
  ...props
}: ActivityDisclosureState & {
  label: ReactNode;
  status?: ChatActivityStatus;
  kind?: ChatToolKind;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ActivityDisclosure
      {...props}
      className="sf-chat-execution-group"
      label={label}
      status={status}
      icon={
        icon ?? (
          <ChatActivityIcon kind={kind}>
            {kind === "tool" ? <Layers2 /> : undefined}
          </ChatActivityIcon>
        )
      }
    >
      {children}
    </ActivityDisclosure>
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
  kind?: ChatToolKind;
  status?: ChatActivityStatus;
  meta?: ReactNode;
  patch?: readonly ChatDiffLine[];
  icon?: ReactNode;
  children: ReactNode;
}) {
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
        <ChatActivityIcon kind={kind}>{icon}</ChatActivityIcon>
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
export function ChatCommandActivity({
  durationMs,
  status,
  defaultOpen,
  ...props
}: ComponentProps<typeof ChatCommandOutput> & {
  durationMs?: number;
  defaultOpen?: boolean;
}) {
  const state =
    props.exitCode === undefined
      ? status ?? "complete"
      : props.exitCode === 0
        ? "complete"
        : "error";
  const verbs: Record<ChatActivityStatus, string> = {
    running: "正在运行",
    stopped: "已停止",
    error: "运行失败",
    complete: "已运行",
    waiting: "等待运行",
  };
  const verb = verbs[state];
  const command = <code title={props.command}>{props.command}</code>;
  const active = state === "running" || state === "waiting";
  return (
    <ChatToolCall
      label={state === "complete" ? command : <>{verb} {command}</>}
      expandedLabel={state === "complete" ? undefined : `${verb}命令`}
      status={state}
      meta={
        durationMs === undefined || !active
          ? undefined
          : `用时 ${formatChatTaskDuration(durationMs)}`
      }
      autoOpen={active ? true : undefined}
      defaultOpen={defaultOpen}
    >
      <ChatCommandOutput {...props} status={state} />
    </ChatToolCall>
  );
}

const outputStatusLabels: Record<ChatActivityStatus, string> = {
  running: "运行中",
  waiting: "等待运行",
  complete: "成功",
  error: "失败",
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
  const [commandExpanded, setCommandExpanded] = useState(false);
  const state =
    exitCode === undefined ? status : exitCode === 0 ? "complete" : "error";
  const active = !state || state === "running" || state === "waiting";
  return (
    <section className="sf-chat-command" aria-label="命令输出">
      <header className="sf-chat-command-heading" title={directory}>
        <span className="sf-chat-shell-title">Shell</span>
      </header>
      <div className="sf-chat-command-line">
        <button
          type="button"
          className="sf-chat-command-line-toggle"
          data-expanded={commandExpanded ? "" : undefined}
          aria-expanded={commandExpanded}
          aria-label={`命令：${command}`}
          onClick={() => setCommandExpanded(true)}
        >
          <code>
            <span className="sf-chat-command-prompt" aria-hidden="true">
              ${" "}
            </span>
            {command}
          </code>
        </button>
        <CopyValue value={command} label="复制命令" display="action" />
      </div>
      <div className="sf-chat-command-output-wrap">
        <ScrollArea
          axis="both"
          className="sf-chat-command-scroll"
          aria-label="命令和输出文本"
        >
          <pre>{output || (active ? "等待输出…" : "无输出")}</pre>
        </ScrollArea>
        {output && (
          <div className="sf-chat-command-output-actions">
            <CopyValue value={output} label="复制命令输出" display="action" />
          </div>
        )}
      </div>
      {state && (
        <div
          className="sf-chat-exit"
          data-status={state}
          data-error={state === "error"}
        >
          {state === "running" || state === "waiting" ? (
            <span className="sf-chat-exit-status" aria-live="polite" />
          ) : (
            <span className="sf-chat-exit-status" aria-live="polite">
              {state === "complete" && <Check aria-hidden="true" />}
              {state === "error" && exitCode !== undefined
                ? `退出码 ${exitCode}`
                : outputStatusLabels[state]}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function ChatImageActivityThumbnail({
  item,
  onOpen,
}: {
  item: ChatAttachment & { image: NonNullable<ChatAttachment["image"]> };
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className="sf-chat-image-activity-item">
      <button
        type="button"
        className="sf-chat-image-activity-frame"
        aria-label={`预览 ${item.name}`}
        title={item.name}
        onClick={onOpen}
      >
        <img
          src={item.image.thumbnailSrc ?? item.image.src}
          alt={item.image.alt ?? item.name}
          data-loaded={loaded ? "true" : undefined}
          decoding="async"
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </button>
    </div>
  );
}

/** A compact, host-owned image inspection activity matching the Codex timeline. */
export function ChatImageActivity({
  items,
  imageCount,
  label,
  status = "complete",
  ...props
}: ActivityDisclosureState & {
  items: readonly ChatAttachment[];
  imageCount?: number;
  label?: ReactNode;
  status?: ChatActivityStatus;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const images = items.filter(
    (item): item is ChatAttachment & {
      image: NonNullable<ChatAttachment["image"]>;
    } => Boolean(item.image?.src.trim()),
  );
  const count = imageCount ?? images.length;
  const summary =
    label ?? (count === 1 ? "已查看 1 张图像" : `已查看 ${count} 张图像`);
  return (
    <>
      <ChatToolCall
        {...props}
        kind="image"
        label={summary}
        status={status}
      >
        <div
          className="sf-chat-image-activity-gallery"
          role="group"
          aria-label="已查看的图像"
        >
          {images.map((item) => (
            <ChatImageActivityThumbnail
              key={item.id}
              item={item}
              onOpen={() => setActiveId(item.id)}
            />
          ))}
        </div>
      </ChatToolCall>
      <ChatAttachmentPreview
        items={images}
        activeId={activeId}
        onActiveIdChange={setActiveId}
      />
    </>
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
