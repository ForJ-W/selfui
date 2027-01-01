import { Trash2 } from "lucide-react";
import type { DragEventHandler } from "react";
import { cn } from "./cn";
import { usePresence } from "./presence";

export type DropTrashZoneProps = {
  visible: boolean;
  active?: boolean;
  label?: string;
  activeLabel?: string;
  onDragOver?: DragEventHandler<HTMLDivElement>;
  onDragLeave?: DragEventHandler<HTMLDivElement>;
  onDrop?: DragEventHandler<HTMLDivElement>;
  contained?: boolean;
  className?: string;
};

export function DropTrashZone({
  visible,
  active = false,
  label = "拖拽到此处删除",
  activeLabel = "释放删除",
  onDragOver,
  onDragLeave,
  onDrop,
  contained = false,
  className,
}: DropTrashZoneProps) {
  const presence = usePresence(visible);
  if (!presence.mounted) return null;
  return (
    <div
      ref={presence.ref}
      className={cn("ui-drop-trash-zone", className)}
      data-state={presence.state}
      data-active={active ? "true" : "false"}
      data-contained={contained ? "true" : undefined}
      role="region"
      aria-label={active ? activeLabel : label}
      onAnimationEnd={presence.onAnimationEnd}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <Trash2 aria-hidden="true" />
      <span className="ui-drop-trash-label">
        {active ? activeLabel : label}
      </span>
    </div>
  );
}
