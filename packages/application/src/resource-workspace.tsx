import type { ComponentProps, ReactNode } from "react";
import { cn } from "@selfui/core";

/** Product-neutral resource browser slots: hosts own paths, selection, APIs and permission checks. */
export function ResourceWorkspace(props: ComponentProps<"div">) {
  return (
    <div {...props} className={cn("sf-resource-workspace", props.className)} />
  );
}
export function ResourceBrowserLayout({
  inspector,
  ...props
}: ComponentProps<"div"> & { inspector?: boolean }) {
  return (
    <div
      {...props}
      className={cn(
        "sf-resource-layout",
        inspector && "with-inspector",
        props.className,
      )}
    />
  );
}
export function ResourceIcon({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "folder" | "image" | "archive";
  children: ReactNode;
}) {
  return (
    <span className={cn("sf-resource-icon", tone)} aria-hidden="true">
      {children}
    </span>
  );
}
export function ResourcePreview({
  text,
  ...props
}: ComponentProps<"div"> & { text?: boolean }) {
  return (
    <div
      {...props}
      className={cn("sf-resource-preview", text && "has-text", props.className)}
    />
  );
}
