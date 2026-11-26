import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type FormEventHandler,
  type ReactNode,
} from "react";
import { CodeBlock, PageTransition, Textarea, cn } from "@selfui/core";
import { ChatMarkdown } from "./chat-markdown";

const sidebarDesktopMedia = "(min-width: 900px)";
const getWideSidebar = () =>
  globalThis.matchMedia?.(sidebarDesktopMedia).matches ?? false;
const subscribeWideSidebar = (notify: () => void) => {
  const media = globalThis.matchMedia?.(sidebarDesktopMedia);
  media?.addEventListener?.("change", notify);
  return () => media?.removeEventListener?.("change", notify);
};
export function useChatSidebarWide() {
  return useSyncExternalStore(
    subscribeWideSidebar,
    getWideSidebar,
    () => false,
  );
}

export function ChatPage({
  appearance,
  sidebar,
  sidebarOpen = false,
  sidebarCollapsed,
  sessionKey,
  sidebarId,
  onSidebarOpenChange,
  sidebarCloseLabel = "关闭会话导航",
  notice,
  ...props
}: ComponentProps<"div"> & {
  appearance?: "agent";
  sidebar?: ReactNode;
  sidebarOpen?: boolean;
  /** When provided, allows a desktop rail to be collapsed independently of the narrow drawer. */
  sidebarCollapsed?: boolean;
  /** Remounts the workspace with the shared page motion when the active chat changes. */
  sessionKey?: string;
  sidebarId?: string;
  onSidebarOpenChange?: (open: boolean) => void;
  sidebarCloseLabel?: string;
  notice?: ReactNode;
}) {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const onSidebarChange = useRef(onSidebarOpenChange);
  useLayoutEffect(() => {
    onSidebarChange.current = onSidebarOpenChange;
  }, [onSidebarOpenChange]);
  const wide = useChatSidebarWide();
  const drawer = Boolean(sidebar && sidebarOpen && !wide);
  useEffect(() => {
    if (!drawer || !sidebarRef.current) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const panel = sidebarRef.current;
    const focusable = () =>
      [
        ...panel.querySelectorAll<HTMLElement>(
          "button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])",
        ),
      ].filter(
        (item) => item.tabIndex >= 0 && !item.closest("[hidden], [inert]"),
      );
    (
      panel.querySelector<HTMLElement>("[aria-current='page']") ??
      panel.querySelector<HTMLElement>("[data-sidebar-initial-focus]") ??
      focusable()[0]
    )?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      const inDrawer =
        event.target instanceof Node && panel.contains(event.target);
      if (
        event.key === "Escape" &&
        (inDrawer ||
          event.target === document ||
          event.target === document.body)
      ) {
        event.preventDefault();
        onSidebarChange.current?.(false);
      } else if (event.key === "Tab" && inDrawer) {
        const tabs = focusable();
        const first = tabs[0];
        const last = tabs.at(-1);
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previous?.focus({ preventScroll: true });
    };
  }, [drawer]);
  const content =
    sessionKey === undefined ? (
      props.children
    ) : (
      <PageTransition
        transitionKey={sessionKey}
        className="sf-chat-page-transition"
      >
        {props.children}
      </PageTransition>
    );
  return (
    <div
      {...props}
      data-appearance={appearance}
      data-sidebar={sidebar ? "" : undefined}
      data-sidebar-open={drawer ? "" : undefined}
      data-sidebar-collapsible={
        sidebar && sidebarCollapsed !== undefined ? "" : undefined
      }
      data-sidebar-collapsed={sidebar && sidebarCollapsed ? "" : undefined}
      className={cn("sf-chat-page", props.className)}
    >
      {notice}
      {sidebar ? (
        <>
          <div
            ref={sidebarRef}
            id={sidebarId}
            className="sf-chat-page-sidebar"
            role={drawer ? "dialog" : undefined}
            aria-modal={drawer ? true : undefined}
            aria-label={drawer ? "会话导航" : undefined}
          >
            {sidebar}
          </div>
          <button
            type="button"
            tabIndex={-1}
            className="sf-chat-page-sidebar-scrim"
            aria-label={sidebarCloseLabel}
            aria-hidden={!drawer}
            data-visible={drawer ? "" : undefined}
            onClick={() => onSidebarOpenChange?.(false)}
          />
          <div className="sf-chat-page-main" inert={drawer}>
            {content}
          </div>
        </>
      ) : (
        content
      )}
    </div>
  );
}

export function ChatHeader({
  title,
  status,
  subtitle,
  leading,
  actions,
  wideActions,
}: {
  title: string;
  status?: ReactNode;
  subtitle?: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  wideActions?: ReactNode;
}) {
  return (
    <header className="sf-chat-header">
      {leading}
      <div className="sf-chat-heading">
        <h1 title={title}>{title}</h1>
        {subtitle && <div className="sf-chat-subtitle">{subtitle}</div>}
        {status}
      </div>
      {(wideActions || actions) && (
        <div className="sf-chat-header-actions">
          {wideActions && (
            <div className="sf-chat-header-wide-actions">{wideActions}</div>
          )}
          {actions}
        </div>
      )}
    </header>
  );
}
export function ChatWorkspace({
  artifactOpen,
  artifact,
  children,
  onFilesDrop,
  onDragOver,
  onDrop,
  ...props
}: ComponentProps<"div"> & {
  artifactOpen?: boolean;
  artifact?: ReactNode;
  /** Files dropped outside the composer. A nested handler can claim the drop first. */
  onFilesDrop?: (files: readonly File[]) => void;
}) {
  return (
    <div
      {...props}
      className={cn("sf-chat-workspace", props.className)}
      data-source={artifactOpen ? "open" : undefined}
      onDragOver={onFilesDrop ? (event) => {
        onDragOver?.(event);
        if (!event.defaultPrevented && event.dataTransfer.types.includes("Files"))
          event.preventDefault();
      } : onDragOver}
      onDrop={onFilesDrop ? (event) => {
        onDrop?.(event);
        if (event.defaultPrevented || !event.dataTransfer.files.length) return;
        event.preventDefault();
        onFilesDrop(Array.from(event.dataTransfer.files));
      } : onDrop}
    >
      {artifact !== undefined ? (
        <>
          <div className="sf-chat-chat">{children}</div>
          {artifact}
        </>
      ) : (
        children
      )}
    </div>
  );
}

/** The empty/new chat has its own composer, before any transcript exists. */
export function ChatLanding({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="sf-chat-home">
      <div className="sf-chat-welcome">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function ChatMessage({
  speaker,
  actions,
  children,
  ...props
}: ComponentProps<"article"> & {
  speaker: "user" | "assistant";
  actions?: ReactNode;
}) {
  if (speaker === "user" && actions) {
    return (
      <article {...props} className={cn("sf-chat-request", props.className)}>
        <div className="sf-chat-user-message">{children}</div>
        {actions}
      </article>
    );
  }
  return (
    <article
      {...props}
      className={cn(
        speaker === "user" ? "sf-chat-user-message" : "sf-chat-reply",
        props.className,
      )}
    >
      {children}
      {actions}
    </article>
  );
}
/** Plain/fenced text by default; opt into safe shared Markdown for model replies. */
export function ChatContent({
  text,
  appearance,
  format = "text",
  streaming = false,
}: {
  text: string;
  appearance?: "agent";
  format?: "text" | "markdown";
  /** Reveal newly received Markdown prose; plain text is unchanged. */
  streaming?: boolean;
}) {
  if (format === "markdown")
    return <ChatMarkdown text={text} streaming={streaming} />;
  const parts = text.split(/(```[^\n]*\n[\s\S]*?(?:```|$))/g);
  return (
    <div className="sf-chat-prose">
      {parts.map((part, index) => {
        const newline = part.indexOf("\n");
        if (part.startsWith("```") && newline >= 0) {
          return (
            <CodeBlock
              key={index}
              code={part.slice(newline + 1).replace(/```$/, "")}
              language={part.slice(3, newline).trim().slice(0, 20) || undefined}
              wrap={appearance !== "agent"}
              size="small"
              variant={appearance === "agent" ? "snippet" : undefined}
            />
          );
        }
        if (appearance === "agent") {
          // Blank lines delimit paragraphs; they must not also be painted as
          // preformatted whitespace beside the paragraph and snippet margins.
          return part.split(/\r?\n[ \t]*\r?\n/).map((paragraph, partIndex) => {
            const content = paragraph.trim();
            return content ? (
              <p key={`${index}:${partIndex}`} className="sf-chat-prose-text">
                {content}
              </p>
            ) : null;
          });
        }
        return part ? (
          <div key={index} className="sf-chat-prose-text">
            {part}
          </div>
        ) : null;
      })}
    </div>
  );
}
export type ChatComposerProps = Omit<
  ComponentProps<"textarea">,
  "onChange" | "onSubmit"
> & {
  onSubmit: FormEventHandler<HTMLFormElement>;
  onValueChange: (value: string) => void;
  /** Opt in to dropping files on the entire composer, not only the text field. */
  onFilesDrop?: (files: readonly File[]) => void;
  /** Optional background submit for Ctrl/Cmd+Enter; omitted falls back to the form. */
  onBackgroundSubmit?: () => void;
  /** Collect pasted files without discarding any accompanying plain text. */
  onFilesPaste?: (files: readonly File[]) => void;
  leading?: ReactNode;
  options?: ReactNode;
  wideOptions?: ReactNode;
  trailing?: ReactNode;
  /** Context references rendered above attachments and the prompt. */
  references?: ReactNode;
  attachments?: ReactNode;
  /** A queue above the editor; ChatMessageQueue in dock layout tucks under a panel. */
  queue?: ReactNode;
  before?: ReactNode;
  footer?: ReactNode;
  footerContext?: ReactNode;
  /** Panel keeps editing and actions on separate rows; adaptive can use a single row. */
  layout?: "stacked" | "adaptive" | "panel";
  submitDisabled?: boolean;
};
/** Shared composer owns IME-safe Enter/Shift+Enter and visual control treatment. */
export function ChatComposer({
  onSubmit,
  onValueChange,
  onFilesDrop,
  onBackgroundSubmit,
  onFilesPaste,
  onPaste,
  leading,
  options,
  wideOptions,
  trailing,
  references,
  attachments,
  queue,
  before,
  footer,
  footerContext,
  layout = "stacked",
  submitDisabled = false,
  onKeyDown,
  className,
  ref: forwardedRef,
  ...props
}: ChatComposerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileDragDepth = useRef(0);
  const [fileDragActive, setFileDragActive] = useState(false);
  useImperativeHandle(forwardedRef, () => inputRef.current!, []);
  const [expanded, setExpanded] = useState(false);
  const hasContext = Boolean(references || attachments);
  const measure = useCallback(() => {
    const input = inputRef.current;
    const form = formRef.current;
    if (!input || !form || layout === "stacked") return;

    if (layout === "panel") {
      const scrollTop = input.scrollTop;
      input.style.height = "0px";
      input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
      input.scrollTop = scrollTop;
      return;
    }

    const formStyle = getComputedStyle(form);
    const width = form.clientWidth;
    const compactWidth =
      width -
      (parseFloat(formStyle.paddingLeft) || 0) -
      (parseFloat(formStyle.paddingRight) || 0) -
      3 * (parseFloat(formStyle.columnGap) || 0) -
      (startRef.current?.offsetWidth ?? 0) -
      (optionsRef.current?.offsetWidth ?? 0) -
      (endRef.current?.offsetWidth ?? 0);
    const inputStyle = getComputedStyle(input);
    const line = parseFloat(inputStyle.lineHeight) || 24;
    const padding =
      (parseFloat(inputStyle.paddingTop) || 0) +
      (parseFloat(inputStyle.paddingBottom) || 0);
    const oneLine = line + padding;
    const originalWidth = input.style.width;
    const scrollTop = input.scrollTop;
    input.style.height = "0px";

    // Always test the hypothetical compact width, even from the expanded row.
    // Measuring only the wider expanded editor would make wrapped text flip back.
    const stacked =
      hasContext ||
      (width > 0 && (width < 540 || compactWidth < 180)) ||
      input.value.includes("\n");
    if (!stacked && compactWidth > 0) input.style.width = `${compactWidth}px`;
    const wraps = input.value.length > 0 && input.scrollHeight > oneLine + 2;
    input.style.width = originalWidth;
    const height = Math.max(oneLine, input.scrollHeight);
    input.style.height = `${Math.min(height, 180)}px`;
    input.scrollTop = scrollTop;
    setExpanded(stacked || wraps);
  }, [hasContext, layout]);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || layout === "stacked") return;
    const originalHeight = input.style.height;
    let frame: number | null = null;
    // Sizing mutates the observed form; defer it outside observer delivery.
    const scheduleMeasure = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        measure();
      });
    };
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(scheduleMeasure);
    if (observer) {
      for (const ref of [formRef, startRef, optionsRef, endRef]) {
        if (ref.current) observer.observe(ref.current);
      }
    } else {
      window.addEventListener("resize", measure);
    }
    return () => {
      observer?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
      if (!observer) window.removeEventListener("resize", measure);
      // Measured layouts are opt-in; restore the caller's height when leaving them.
      input.style.height = originalHeight;
    };
  }, [layout, measure]);
  useLayoutEffect(measure, [measure, props.value, expanded]);
  const editingBlocked = props.disabled || props.readOnly;
  const blocked = submitDisabled || editingBlocked;
  return (
    <div
      className="sf-chat-compose-stack"
      data-composer-layout={layout === "panel" ? layout : undefined}
    >
      {queue && <div className="sf-chat-compose-queue">{queue}</div>}
      {before && <div className="sf-chat-compose-before">{before}</div>}
      <form
        ref={formRef}
        onDragEnter={onFilesDrop && ((event) => {
          if (event.defaultPrevented || !event.dataTransfer.types.includes("Files"))
            return;
          event.preventDefault();
          if (!editingBlocked) {
            fileDragDepth.current++;
            setFileDragActive(true);
          }
        })}
        onDragOver={onFilesDrop && ((event) => {
          if (event.defaultPrevented || !event.dataTransfer.types.includes("Files"))
            return;
          event.preventDefault();
          event.dataTransfer.dropEffect = editingBlocked ? "none" : "copy";
        })}
        onDragLeave={onFilesDrop && (() => {
          fileDragDepth.current = Math.max(0, fileDragDepth.current - 1);
          if (!fileDragDepth.current) setFileDragActive(false);
        })}
        onDrop={onFilesDrop && ((event) => {
          fileDragDepth.current = 0;
          setFileDragActive(false);
          const files = Array.from(event.dataTransfer.files);
          if (event.defaultPrevented || !files.length) return;
          event.preventDefault();
          if (!editingBlocked) onFilesDrop(files);
        })}
        onSubmit={(event) => {
          if (blocked) {
            event.preventDefault();
            return;
          }
          onSubmit(event);
        }}
        className="sf-chat-composer"
        data-drag-active={
          onFilesDrop && !editingBlocked && fileDragActive ? "" : undefined
        }
        data-layout={
          layout === "adaptive"
            ? expanded || hasContext
              ? "expanded"
              : "compact"
            : layout === "panel"
              ? layout
              : undefined
        }
      >
        {references && (
          <div className="sf-chat-composer-references-slot">{references}</div>
        )}
        {attachments && (
          <div className="sf-chat-composer-attachments">{attachments}</div>
        )}
        <Textarea
          ref={inputRef}
          {...props}
          className={cn("sf-chat-prompt", className)}
          onPaste={onFilesPaste ? (event) => {
            onPaste?.(event);
            if (editingBlocked || event.defaultPrevented || !event.clipboardData.files.length) return;
            if (!event.clipboardData.getData("text/plain")) event.preventDefault();
            onFilesPaste(Array.from(event.clipboardData.files));
          } : onPaste}
          onChange={(event) => {
            onValueChange(event.target.value);
            measure();
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (
              !event.defaultPrevented &&
              !blocked &&
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing &&
              event.keyCode !== 229
            ) {
              event.preventDefault();
              if ((event.ctrlKey || event.metaKey) && onBackgroundSubmit)
                onBackgroundSubmit();
              else event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="sf-chat-composer-tools">
          <div className="sf-chat-composer-start" ref={startRef}>
            {leading}
          </div>
          {(layout !== "stacked" || options || wideOptions) && (
            <div className="sf-chat-composer-options" ref={optionsRef}>
              {options}
              {wideOptions && (
                <div className="sf-chat-composer-wide-options">
                  {wideOptions}
                </div>
              )}
            </div>
          )}
          <div className="sf-chat-composer-end" ref={endRef}>
            {trailing}
          </div>
        </div>
      </form>
      {(footerContext || footer) && (
        <div className="sf-chat-composer-footer">
          {footerContext && (
            <div className="sf-chat-composer-context">{footerContext}</div>
          )}
          {footer && <div>{footer}</div>}
        </div>
      )}
    </div>
  );
}
export function ChatArtifactPanel(props: ComponentProps<"aside">) {
  return (
    <aside {...props} className={cn("sf-chat-artifact", props.className)} />
  );
}
/** Opaque-origin frame. Hosts supply sanitized/CSP-bound srcDoc and explicit execution consent. */
export function SandboxPreview({
  executable = false,
  ...props
}: Pick<ComponentProps<"iframe">, "srcDoc" | "title" | "onLoad"> & {
  executable?: boolean;
}) {
  return (
    <iframe
      {...props}
      className="sf-chat-preview-frame"
      sandbox={executable ? "allow-scripts allow-forms" : ""}
      allow="camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'"
      referrerPolicy="no-referrer"
    />
  );
}
