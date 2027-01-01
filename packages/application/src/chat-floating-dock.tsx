import {
  useCallback,
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronDown, Minus } from "lucide-react";
import { Button, Spinner, cn } from "@selfui/core";

export type ChatFloatingDockMode = "pill" | "peek" | "expanded";
export type ChatFloatingDockStatus = "idle" | "running" | "complete" | "error";

export interface ChatFloatingDockProps
  extends Omit<ComponentProps<"section">, "title"> {
  mode?: ChatFloatingDockMode;
  defaultMode?: ChatFloatingDockMode;
  onModeChange?: (mode: ChatFloatingDockMode) => void;
  /** Mode returned to when collapsing from expanded mode (defaults to "peek" when title/peekContent exists, else "pill"). */
  collapseTo?: Exclude<ChatFloatingDockMode, "expanded">;
  /** "overlay" anchors centered at bottom of a relative stage; "inline" renders in normal flow. */
  placement?: "overlay" | "inline";
  title?: ReactNode;
  subtitle?: ReactNode;
  status?: ChatFloatingDockStatus;
  statusLabel?: string;
  /** Optional extra controls on the right side of the header (before minimize/collapse). */
  headerActions?: ReactNode;
  /** Optional compact status/preview content shown in "peek" mode above the composer. */
  peekContent?: ReactNode;
  /** Optional banner (e.g. ChatApproval or error notice) pinned between transcript and composer in expanded mode. */
  banner?: ReactNode;
  /** Scrollable transcript body (e.g. ChatThread with full ChatTurn/ChatTaskRun/ChatToolCall details) rendered in "expanded" mode. */
  children?: ReactNode;
  /** Integrated composer slot (e.g. ChatComposer or compact input row) rendered at the bottom in all 3 modes. */
  composer: ReactNode;
  expandLabel?: string;
  collapseLabel?: string;
  minimizeLabel?: string;
}

/**
 * Codex-inspired 3-state floating chat dock:
 * pill -> peek (compact title/preview header) -> expanded (upward transcript card).
 * Preserves full nested ChatThread/ChatTaskRun/ChatToolCall details without a modal backdrop.
 */
export function ChatFloatingDock({
  mode,
  defaultMode,
  onModeChange,
  collapseTo,
  placement = "inline",
  title,
  subtitle,
  status = "idle",
  statusLabel,
  headerActions,
  peekContent,
  banner,
  children,
  composer,
  expandLabel = "展开对话",
  collapseLabel = "收起对话",
  minimizeLabel = "最小化为输入条",
  className,
  onKeyDown,
  ...props
}: ChatFloatingDockProps) {
  const hasHeader = title !== undefined || subtitle !== undefined;
  const hasPeek = hasHeader || peekContent !== undefined;
  const hasExpandable = hasPeek || children !== undefined;
  const resolvedCollapseTo: Exclude<ChatFloatingDockMode, "expanded"> =
    collapseTo ?? (hasPeek ? "peek" : "pill");
  const initialMode: ChatFloatingDockMode =
    defaultMode ?? (hasPeek ? "peek" : "pill");

  const [internalMode, setInternalMode] =
    useState<ChatFloatingDockMode>(initialMode);
  const currentMode = mode ?? internalMode;
  const bodyId = useId();

  const updateMode = useCallback(
    (next: ChatFloatingDockMode) => {
      if (mode === undefined) {
        setInternalMode(next);
      }
      onModeChange?.(next);
    },
    [mode, onModeChange],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.key !== "Escape" ||
      currentMode !== "expanded"
    ) {
      return;
    }
    const target = event.target as Element | null;
    if (target?.closest?.('[role="menu"], [role="listbox"], [role="dialog"]')) {
      return;
    }
    event.preventDefault();
    updateMode(resolvedCollapseTo);
  };

  const isExpanded = currentMode === "expanded";
  const showStatus = status !== "idle" || Boolean(statusLabel);

  const statusIndicator = showStatus ? (
    <span className="sf-chat-floating-status" data-status={status}>
      {status === "running" ? (
        <Spinner size={12} label={statusLabel ? undefined : "处理中"} />
      ) : (
        <span className="sf-chat-floating-status-dot" aria-hidden="true" />
      )}
      {statusLabel && <span>{statusLabel}</span>}
    </span>
  ) : null;

  return (
    <section
      {...props}
      data-mode={currentMode}
      data-placement={placement}
      data-status={status}
      className={cn("sf-chat-floating-dock", className)}
      onKeyDown={handleKeyDown}
    >
      <div className="sf-chat-floating-surface">
        {currentMode === "pill" ? (
          <div className="sf-chat-floating-pill-row">
            <div className="sf-chat-floating-pill-composer sf-chat-floating-composer">
              {composer}
            </div>
            {hasExpandable && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="sf-chat-floating-pill-trigger"
                aria-label={expandLabel}
                aria-expanded={false}
                title={expandLabel}
                onClick={() => updateMode(hasPeek ? "peek" : "expanded")}
              >
                {status === "running" ? (
                  <Spinner size={14} />
                ) : (
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className="sf-chat-floating-chevron"
                  />
                )}
              </Button>
            )}
          </div>
        ) : (
          <>
            {(hasHeader || headerActions || showStatus) && (
              <div className="sf-chat-floating-header">
                <button
                  type="button"
                  className="sf-chat-floating-title-trigger"
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? bodyId : undefined}
                  aria-label={
                    typeof title === "string"
                      ? undefined
                      : isExpanded
                        ? collapseLabel
                        : expandLabel
                  }
                  onClick={() =>
                    updateMode(isExpanded ? resolvedCollapseTo : "expanded")
                  }
                >
                  <span className="sf-chat-floating-title-copy">
                    {title !== undefined && (
                      <span className="sf-chat-floating-title-text">
                        {title}
                      </span>
                    )}
                    {subtitle !== undefined && (
                      <span className="sf-chat-floating-subtitle">
                        {subtitle}
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className="sf-chat-floating-chevron"
                  />
                </button>
                <div className="sf-chat-floating-header-end">
                  {statusIndicator}
                  {headerActions}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={isExpanded ? collapseLabel : minimizeLabel}
                    title={isExpanded ? collapseLabel : minimizeLabel}
                    onClick={() =>
                      updateMode(isExpanded ? resolvedCollapseTo : "pill")
                    }
                  >
                    <Minus size={14} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}

            {currentMode === "peek" && peekContent !== undefined && (
              <div className="sf-chat-floating-peek">{peekContent}</div>
            )}

            {isExpanded && (
              <>
                {children !== undefined && (
                  <div id={bodyId} className="sf-chat-floating-body">
                    {children}
                  </div>
                )}
                {banner !== undefined && (
                  <div className="sf-chat-floating-banner">{banner}</div>
                )}
              </>
            )}

            <div className="sf-chat-floating-composer">{composer}</div>
          </>
        )}
      </div>
    </section>
  );
}
