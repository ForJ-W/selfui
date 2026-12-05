import { useRef, useState, type ReactNode } from "react";
import {
  ActionMenu,
  Button,
  CopyValue,
  type ActionMenuItem,
} from "@selfui/core";
import {
  Ellipsis,
  GitFork,
  Pencil,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { ChatMessage } from "./chat";
import { ChatAttachments, type ChatAttachment } from "./chat-attachments";
import {
  ChatComposerReferences,
  type ChatComposerReference,
} from "./chat-composer-references";
import { ChatInlineMessageEdit } from "./chat-composer-interaction";
import {
  ChatMessageActions,
  ChatPlan,
  type ChatPlanItem,
} from "./chat-activity";

export function ChatTurn({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="sf-chat-turn" aria-label={label}>
      {children}
    </section>
  );
}

/** Editing is local UI state; the host decides how a submitted edit affects history. */
export function ChatUserMessage({
  text,
  attachments = [],
  references = [],
  onEdit,
  allowEditing = true,
  steeringLabel,
  timestamp,
}: {
  text: string;
  attachments?: readonly ChatAttachment[];
  references?: readonly ChatComposerReference[];
  onEdit?: (text: string) => void;
  allowEditing?: boolean;
  steeringLabel?: string;
  timestamp?: ChatReplyTimestamp;
}) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setEditing(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };
  const files = attachments.length > 0 && (
    <ChatAttachments items={attachments} />
  );
  const referenced =
    references.length > 0 ? (
      <ChatComposerReferences items={references} />
    ) : null;
  const message =
    editing && onEdit && allowEditing ? (
      <article className="sf-chat-request">
        <ChatInlineMessageEdit
          initialValue={text}
          allowEmpty={attachments.length > 0 || references.length > 0}
          onCancel={close}
          onSubmit={(value) => {
            close();
            onEdit(value);
          }}
        >
          {referenced}
          {files}
        </ChatInlineMessageEdit>
      </article>
    ) : (
      <ChatMessage
        speaker="user"
        actions={
          (timestamp || text || onEdit) && (
            <ChatMessageActions aria-label="用户消息操作">
              {timestamp && (
                <time
                  className="sf-chat-message-time sf-chat-request-time"
                  dateTime={timestamp.dateTime}
                  title={timestamp.title}
                >
                  {timestamp.label}
                </time>
              )}
              {text && (
                <CopyValue value={text} display="action" label="复制用户消息" />
              )}
              {onEdit && (
                <Button
                  ref={trigger}
                  size="icon"
                  variant="ghost"
                  aria-label="编辑消息"
                  disabled={!allowEditing}
                  onClick={() => setEditing(true)}
                >
                  <Pencil aria-hidden="true" />
                </Button>
              )}
            </ChatMessageActions>
          )
        }
      >
        {referenced}
        {text}
        {files}
      </ChatMessage>
    );
  return steeringLabel ? (
    <div className="sf-chat-steering">
      <span>{steeringLabel}</span>
      {message}
    </div>
  ) : (
    message
  );
}

export function ChatPlanProposal({
  items,
  label = "建议计划",
  note,
  onApply,
  applyDisabled,
  applyLabel = "实施此计划",
}: {
  items: readonly ChatPlanItem[];
  label?: string;
  note?: ReactNode;
  onApply?: () => void;
  applyDisabled?: boolean;
  applyLabel?: string;
}) {
  return (
    <ChatMessage speaker="assistant" aria-label={label}>
      <ChatPlan label={label} items={items} />
      {note && <p className="sf-chat-plan-note">{note}</p>}
      {onApply && (
        <Button
          size="small"
          variant="primary"
          disabled={applyDisabled}
          onClick={onApply}
        >
          {applyLabel}
        </Button>
      )}
    </ChatMessage>
  );
}

export function ChatRetryButton({
  label = "重试",
  iconOnly = false,
  onRetry,
}: {
  label?: string;
  iconOnly?: boolean;
  onRetry: () => void;
}) {
  return (
    <Button
      size={iconOnly ? "icon" : "small"}
      variant={iconOnly ? "ghost" : undefined}
      aria-label={iconOnly ? label : undefined}
      onClick={onRetry}
    >
      <RotateCcw aria-hidden="true" />
      {!iconOnly && label}
    </Button>
  );
}

export type ChatReplyFeedback = "up" | "down" | null;
export type ChatReplyTimestamp = {
  label: ReactNode;
  dateTime?: string;
  title?: string;
};
export function ChatReplyActions({
  copy,
  allowFeedback,
  feedback: controlledFeedback,
  onFeedbackChange,
  onRetry,
  retryLabel = "重新生成回复",
  onFork,
  onRestorePrompt,
  onReview,
  revealOnHover = false,
  timestamp,
}: {
  copy?: string;
  allowFeedback?: boolean;
  feedback?: ChatReplyFeedback;
  onFeedbackChange?: (value: ChatReplyFeedback) => void;
  onRetry?: () => void;
  retryLabel?: string;
  onFork?: () => void;
  onRestorePrompt?: () => void;
  onReview?: () => void;
  /** Reveal the footer only while its reply is hovered or focused. */
  revealOnHover?: boolean;
  timestamp?: ChatReplyTimestamp;
}) {
  const [localFeedback, setLocalFeedback] = useState<ChatReplyFeedback>(null);
  const feedback =
    controlledFeedback === undefined ? localFeedback : controlledFeedback;
  const toggleFeedback = (choice: "up" | "down") => {
    const next = feedback === choice ? null : choice;
    if (controlledFeedback === undefined) setLocalFeedback(next);
    onFeedbackChange?.(next);
  };
  const items: ActionMenuItem[] = [];
  if (onFork)
    items.push({
      label: "从这里分支聊天",
      icon: <GitFork aria-hidden="true" />,
      onSelect: onFork,
    });
  if (onRestorePrompt)
    items.push({ label: "把当前问题放入输入框", onSelect: onRestorePrompt });
  if (onReview) items.push({ label: "查看更改", onSelect: onReview });
  if (!copy && !allowFeedback && !onRetry && !items.length && !timestamp)
    return null;
  return (
    <ChatMessageActions data-reveal={revealOnHover ? "hover" : undefined}>
      {copy && <CopyValue value={copy} label="复制回复" display="action" />}
      {allowFeedback && (
        <>
          <Button
            size="icon"
            variant="ghost"
            aria-label="有帮助"
            aria-pressed={feedback === "up"}
            onClick={() => toggleFeedback("up")}
          >
            <ThumbsUp aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="没有帮助"
            aria-pressed={feedback === "down"}
            onClick={() => toggleFeedback("down")}
          >
            <ThumbsDown aria-hidden="true" />
          </Button>
        </>
      )}
      {onRetry && (
        <ChatRetryButton label={retryLabel} iconOnly onRetry={onRetry} />
      )}
      {items.length > 0 && (
        <ActionMenu
          contentClassName="sf-chat-action-menu"
          trigger={<Ellipsis aria-hidden="true" />}
          label="更多回复操作"
          items={items}
        />
      )}
      {timestamp && (
        <time
          className="sf-chat-message-time sf-chat-reply-time"
          dateTime={timestamp.dateTime}
          title={timestamp.title}
        >
          {timestamp.label}
        </time>
      )}
    </ChatMessageActions>
  );
}
