import type { ReactNode } from "react";
import { Button, cn } from "@selfui/core";
import { MessageCircle, X } from "lucide-react";

export type ChatComposerReference = {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
};

/** Compact context references rendered inside the composer, never as navigation. */
export function ChatComposerReferences({
  items,
  onRemove,
  className,
  label = "引用的会话",
}: {
  items: readonly ChatComposerReference[];
  onRemove?: (id: string) => void;
  className?: string;
  label?: string;
}) {
  if (!items.length) return null;
  return (
    <ul
      className={cn("sf-chat-composer-references", className)}
      aria-label={label}
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="sf-chat-composer-reference"
          data-reference-id={item.id}
        >
          <span className="sf-chat-composer-reference-icon" aria-hidden="true">
            {item.icon ?? <MessageCircle />}
          </span>
          <span className="sf-chat-composer-reference-copy">
            <strong title={item.title}>{item.title}</strong>
            {item.description && <small>{item.description}</small>}
          </span>
          {onRemove && (
            <Button
              className="sf-chat-composer-reference-remove"
              size="icon"
              variant="ghost"
              aria-label={`移除引用 ${item.title}`}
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
