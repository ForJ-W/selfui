import { useId } from "react";
import { Button } from "@selfui/core";

/** Controlled sidebar destination. The badge is a status signal, not another action. */
export function ChatActivityViewButton({
  active,
  needsAttention = false,
  onActiveChange,
  openLabel = "查看活动",
  closeLabel = "关闭活动视图",
  attentionLabel = "查看活动，有聊天需要处理",
}: {
  active: boolean;
  needsAttention?: boolean;
  onActiveChange: (active: boolean) => void;
  openLabel?: string;
  closeLabel?: string;
  attentionLabel?: string;
}) {
  const maskId = useId();
  return (
    <Button
      className="sf-chat-activity-view-button"
      variant="ghost"
      size="icon"
      aria-label={
        active ? closeLabel : needsAttention ? attentionLabel : openLabel
      }
      aria-pressed={active}
      title={active ? closeLabel : openLabel}
      onClick={() => onActiveChange(!active)}
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
        {needsAttention && (
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="16"
              height="16"
            >
              <rect width="16" height="16" fill="white" />
              <circle cx="12.67" cy="3.33" r="3.5" fill="black" />
            </mask>
          </defs>
        )}
        <g
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          mask={needsAttention ? `url(#${maskId})` : undefined}
        >
          <path d="M8 2a4.2 4.2 0 0 0-4.2 4.2v1.65c0 1.3-.45 2.27-1.15 3.02-.18.2-.06.44.2.44h10.3c.26 0 .38-.24.2-.44-.7-.75-1.15-1.72-1.15-3.02V6.2A4.2 4.2 0 0 0 8 2Z" />
          <path d="M6.5 13.15a1.7 1.7 0 0 0 3 0" />
        </g>
        {needsAttention && (
          <circle
            className="sf-chat-activity-view-dot"
            cx="12.67"
            cy="3.33"
            r="2.5"
          />
        )}
      </svg>
    </Button>
  );
}
