import {
  useEffect,
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ActionMenu,
  Button,
  Dialog,
  Textarea,
  type ActionMenuItem,
} from "@selfui/core";
import {
  ArrowUp,
  CornerDownRight,
  Ellipsis,
  ListEnd,
  Send,
  Square,
  Trash2,
} from "lucide-react";
import { AttachmentThumbnail, type ChatAttachment } from "./chat-attachments";

export type ChatSubmitMode = "send" | "queue" | "steer";

/** Only emits the form submit/stop intents; the host decides what sending a draft means. */
export function ChatComposerRunActions({
  mode = "send",
  canSubmit,
  onStop,
  sendLabel = "发送消息",
  stopLabel = "停止当前回复",
}: {
  mode?: ChatSubmitMode;
  canSubmit: boolean;
  onStop?: () => void;
  sendLabel?: string;
  stopLabel?: string;
}) {
  const label =
    mode === "queue"
      ? "消息排队"
      : mode === "steer"
        ? "引导当前回复"
        : sendLabel;
  return (
    <>
      {onStop && (
        <Button
          className="sf-chat-composer-run-action"
          size="icon"
          variant={canSubmit ? "ghost" : "primary"}
          aria-label={stopLabel}
          title={stopLabel}
          onClick={onStop}
        >
          <Square
            aria-hidden="true"
            width={12}
            height={12}
            fill="currentColor"
          />
        </Button>
      )}
      {(!onStop || canSubmit) && (
        <Button
          className="sf-chat-composer-run-action"
          size="icon"
          variant="primary"
          type="submit"
          aria-label={label}
          title={label}
          disabled={!canSubmit}
        >
          {mode === "queue" ? (
            <ListEnd aria-hidden="true" />
          ) : mode === "steer" ? (
            <Send aria-hidden="true" />
          ) : (
            <ArrowUp aria-hidden="true" />
          )}
        </Button>
      )}
    </>
  );
}

export type ChatQueuedMessage = {
  id: string;
  text: string;
  attachments?: ReactNode;
  attachmentCount?: number;
  /** Optional representative file or image thumbnail for the docked row. */
  previewAttachment?: ChatAttachment;
  status?: "sending" | "error" | "unconfirmed";
};

/** A controlled queue. No messages are dispatched, dropped, retried or resumed on mount. */
export function ChatMessageQueue({
  items,
  layout = "inline",
  paused,
  onResume,
  onEdit,
  onEditingChange,
  onRemove,
  onSteer,
  onRetry,
}: {
  items: readonly ChatQueuedMessage[];
  layout?: "inline" | "dock";
  paused?: boolean;
  onResume?: () => void;
  onEdit?: (id: string, value: string) => void;
  /** Keep the item pending while its editor is open; a stable host callback is recommended. */
  onEditingChange?: (id: string | null) => void;
  onRemove?: (id: string) => void;
  onSteer?: (id: string) => void;
  onRetry?: (id: string) => void;
}) {
  const [dialog, setDialog] = useState<{
    id: string;
    kind: "preview" | "edit";
  } | null>(null);
  const active = dialog && items.find((item) => item.id === dialog.id);
  const editing = dialog?.kind === "edit" ? active?.id : undefined;
  useEffect(() => {
    if (!editing || !onEditingChange) return;
    onEditingChange(editing);
    return () => onEditingChange(null);
  }, [editing, onEditingChange]);
  if (!items.length) return null;
  return (
    <section
      className="sf-chat-queue"
      data-layout={layout === "dock" ? layout : undefined}
      aria-label="排队消息"
    >
      {paused && (
        <div className="sf-chat-queue-paused">
          <span role="status">队列因回复中断而暂停</span>
          {onResume && (
            <Button size="small" variant="ghost" onClick={onResume}>
              继续发送
            </Button>
          )}
        </div>
      )}
      <ol>
        {items.map((item, index) => {
          const working = item.status === "sending";
          const menu: ActionMenuItem[] = [];
          if (onEdit)
            menu.push({
              label: "编辑排队消息",
              disabled: working,
              onSelect: () => setDialog({ id: item.id, kind: "edit" }),
            });
          if (onRemove && layout === "inline")
            menu.push({
              label: "删除排队消息",
              disabled: working,
              danger: true,
              onSelect: () => onRemove(item.id),
            });
          const thumbnail = layout === "dock" ? item.previewAttachment : undefined;
          const attachmentLabel = item.attachmentCount
            ? ` · ${item.attachmentCount} 个附件`
            : "";
          return (
            <li key={item.id} data-status={item.status}>
              <ListEnd aria-hidden="true" className="sf-chat-queue-icon" />
              <button
                type="button"
                className="sf-chat-queue-preview"
                aria-label={`预览第 ${index + 1} 条排队消息：${item.text || "附件"}${attachmentLabel}`}
                aria-haspopup="dialog"
                onClick={() => setDialog({ id: item.id, kind: "preview" })}
              >
                {thumbnail && (
                  <span className="sf-chat-queue-thumbnail" aria-hidden="true">
                    <AttachmentThumbnail
                      key={thumbnail.image?.thumbnailSrc ?? thumbnail.image?.src ?? thumbnail.id}
                      item={thumbnail}
                    />
                  </span>
                )}
                <span className="sf-chat-queue-preview-text">
                  {item.text || "附件"}{!thumbnail && attachmentLabel}
                </span>
              </button>
              {item.status && (
                <span className="sf-chat-queue-status">
                  {working
                    ? "发送中"
                    : item.status === "unconfirmed"
                      ? "发送未确认"
                      : "发送失败"}
                </span>
              )}
              {item.status === "error" && onRetry && (
                <Button
                  size="small"
                  variant="ghost"
                  onClick={() => onRetry(item.id)}
                >
                  重试
                </Button>
              )}
              {!item.status && !paused && onSteer && (
                <Button
                  size="small"
                  variant="ghost"
                  onClick={() => onSteer(item.id)}
                >
                  {layout === "dock" && <CornerDownRight aria-hidden="true" />}
                  引导
                </Button>
              )}
              {layout === "dock" && onRemove && (
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`删除第 ${index + 1} 条排队消息`}
                  title="删除排队消息"
                  disabled={working}
                  onClick={() => onRemove(item.id)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              )}
              {menu.length > 0 && (
                <ActionMenu
                  trigger={<Ellipsis aria-hidden="true" />}
                  label={`第 ${index + 1} 条排队消息的操作`}
                  items={menu}
                  modal={false}
                />
              )}
            </li>
          );
        })}
      </ol>
      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        title={dialog?.kind === "edit" ? "编辑排队消息" : "排队消息预览"}
      >
        {active &&
          (dialog?.kind === "edit" && onEdit ? (
            <ChatInlineMessageEdit
              key={active.id}
              initialValue={active.text}
              label="编辑排队消息"
              confirmLabel="保存"
              allowEmpty={Boolean(active.attachmentCount)}
              onCancel={() => setDialog(null)}
              onSubmit={(text) => {
                onEdit(active.id, text);
                setDialog(null);
              }}
            >
              {active.attachments}
            </ChatInlineMessageEdit>
          ) : (
            <div className="sf-chat-queue-detail">
              <p>{active.text}</p>
              {active.attachments}
            </div>
          ))}
      </Dialog>
    </section>
  );
}

/** One inline editor for revising a sent message or the contents of a queued draft. */
export function ChatInlineMessageEdit({
  initialValue,
  label = "编辑消息",
  confirmLabel = "发送",
  children,
  onCancel,
  onSubmit,
  allowEmpty = false,
}: {
  initialValue: string;
  label?: string;
  confirmLabel?: string;
  children?: ReactNode;
  onCancel: () => void;
  onSubmit: (value: string) => void;
  allowEmpty?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  const text = value.trim();
  const valid = (allowEmpty || Boolean(text)) && text !== initialValue.trim();
  return (
    <form
      className="sf-chat-inline-edit"
      aria-label={label}
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onSubmit(text);
      }}
    >
      {children}
      <Textarea
        aria-label={label}
        rows={3}
        autoFocus
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <div className="sf-chat-dialog-actions">
        <Button variant="ghost" size="small" onClick={onCancel}>
          取消
        </Button>
        <Button variant="primary" type="submit" size="small" disabled={!valid}>
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}

export type ChatComposerCommand = {
  id: string;
  label: string;
  description?: string;
  onSelect: () => void;
};

/** An opt-in command picker. Selecting a command never submits the surrounding chat form. */
export function useChatComposerCommands(
  value: string,
  commands: readonly ChatComposerCommand[],
) {
  const id = useId();
  const [active, setActive] = useState({ value: "", index: 0 });
  const [dismissed, setDismissed] = useState<string | null>(null);
  const prefix = /^\/([^\s/]*)$/.exec(value)?.[1]?.toLocaleLowerCase();
  const open =
    prefix !== undefined && dismissed !== value && commands.length > 0;
  const options = open
    ? commands.filter(
        (item) =>
          item.id.toLocaleLowerCase().startsWith(prefix) ||
          item.label.toLocaleLowerCase().includes(prefix),
      )
    : [];
  const index =
    active.value === value ? Math.min(active.index, options.length - 1) : 0;
  const select = (item: ChatComposerCommand) => {
    setDismissed(value);
    item.onSelect();
  };
  return {
    reset: () => {
      setDismissed(null);
      setActive({ value: "", index: 0 });
    },
    editorProps: {
      "aria-controls": open ? id : undefined,
      "aria-activedescendant":
        open && options.length ? `${id}-${index}` : undefined,
      onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (!open || event.nativeEvent.isComposing || event.keyCode === 229)
          return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          setDismissed(value);
        } else if (
          (event.key === "ArrowDown" || event.key === "ArrowUp") &&
          options.length
        ) {
          event.preventDefault();
          setActive({
            value,
            index:
              (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length,
          });
        } else if (event.key === "Enter" && !event.shiftKey && options[index]) {
          event.preventDefault();
          select(options[index]);
        }
      },
    },
    picker: open ? (
      <div className="sf-chat-command-picker">
        {!options.length && <p role="status">没有匹配的命令</p>}
        <ul role="listbox" aria-label="斜杠命令" id={id}>
          {options.map((item, position) => (
            <li
              key={item.id}
              id={`${id}-${position}`}
              role="option"
              aria-selected={position === index}
            >
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive({ value, index: position })}
                onClick={() => select(item)}
              >
                <code>/{item.id}</code>
                <span>{item.label}</span>
                {item.description && <small>{item.description}</small>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    ) : null,
  };
}
