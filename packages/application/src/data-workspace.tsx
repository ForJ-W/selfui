import type { ComponentProps } from "react";
import { cn } from "@selfui/core";

/** Structured-data workspace presentation. Schemas, revisions and save decisions belong to hosts. */
export function DataWorkspace(props: ComponentProps<"section">) {
  return <section {...props} className={cn("sf-surface", props.className)} />;
}
export function FormGrid(props: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("sf-data-form-grid", props.className)} />
  );
}
export function InlineNote(props: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("sf-data-create-note", props.className)} />
  );
}
export function MetadataSummary(props: ComponentProps<"section">) {
  return (
    <section {...props} className={cn("sf-data-summary", props.className)} />
  );
}
