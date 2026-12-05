import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button, cn } from "@selfui/core";

export function RecordList(props: ComponentProps<"ul">) {
  return <ul {...props} className={cn("sf-record-list", props.className)} />;
}
export type RecordRowProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  status?: ReactNode;
  updatedAt?: ReactNode;
  actions?: ReactNode;
  label: string;
  onOpen: () => void;
};
export function RecordRow({
  title,
  description,
  icon,
  status,
  updatedAt,
  actions,
  label,
  onOpen,
}: RecordRowProps) {
  return (
    <li className="sf-record-row">
      <Button
        variant="ghost"
        className="sf-record-main"
        onClick={onOpen}
        aria-label={label}
      >
        {icon && (
          <span className="sf-record-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="sf-record-name">
          <strong>{title}</strong>
          {description && <code>{description}</code>}
        </span>
        <ArrowUpRight className="sf-detail-arrow" aria-hidden="true" />
      </Button>
      {status}
      <div className="sf-record-time">{updatedAt}</div>
      {actions}
    </li>
  );
}
