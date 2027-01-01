import type { CSSProperties, ReactNode } from "react";
import { cn } from "./cn";
import { ScrollArea } from "./scroll-area";

export type RichEditorShellProps = {
  toolbar?: ReactNode;
  toolbarTrailing?: ReactNode;
  subToolbar?: ReactNode;
  bubbleSlot?: ReactNode;
  bodyOverlay?: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
  readonly?: boolean;
  focused?: boolean;
  fullscreen?: boolean;
  minHeight?: number;
  maxHeight?: number;
  label?: string;
  className?: string;
  children: ReactNode;
};

export function RichEditorShell({
  toolbar,
  toolbarTrailing,
  subToolbar,
  bubbleSlot,
  bodyOverlay,
  footer,
  compact = false,
  readonly = false,
  focused = false,
  fullscreen = false,
  minHeight,
  maxHeight,
  label = "富文本编辑器",
  className,
  children,
}: RichEditorShellProps) {
  const vars: CSSProperties & Record<string, string | number> = {};
  if (typeof minHeight === "number" && Number.isFinite(minHeight)) {
    vars["--ui-editor-min-height"] = `${minHeight}px`;
  }
  if (typeof maxHeight === "number" && Number.isFinite(maxHeight)) {
    vars["--ui-editor-max-height"] = `${maxHeight}px`;
  }

  return (
    <div
      className={cn("ui-rich-editor", className)}
      data-compact={compact ? "true" : undefined}
      data-readonly={readonly ? "true" : undefined}
      data-focused={focused ? "true" : undefined}
      data-fullscreen={fullscreen ? "true" : undefined}
      role="region"
      aria-label={label}
      style={Object.keys(vars).length > 0 ? vars : undefined}
    >
      {(toolbar || toolbarTrailing) && !readonly && (
        <div
          className="ui-rich-editor-toolbar"
          role="toolbar"
          aria-label="编辑工具栏"
          data-has-trailing={toolbarTrailing ? "true" : undefined}
        >
          {toolbarTrailing ? (
            <>
              <div className="ui-rich-editor-toolbar-main">{toolbar}</div>
              <div className="ui-rich-editor-toolbar-trailing">{toolbarTrailing}</div>
            </>
          ) : (
            toolbar
          )}
        </div>
      )}
      {subToolbar && !readonly && subToolbar}
      <div className="ui-rich-editor-body-wrap">
        {readonly ? (
          <div className="ui-rich-editor-body">
            {children}
            {bubbleSlot}
          </div>
        ) : (
          <ScrollArea
            className="ui-rich-editor-body-scroll"
            axis="vertical"
            tabIndex={-1}
          >
            {children}
            {bubbleSlot}
          </ScrollArea>
        )}
        {bodyOverlay}
      </div>
      {footer && <div className="ui-rich-editor-footer">{footer}</div>}
    </div>
  );
}
