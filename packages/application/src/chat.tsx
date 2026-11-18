import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEventHandler,
  type ReactNode,
} from "react";
import { CodeBlock, Textarea, cn } from "@selfui/core";
import { ChatMarkdown } from "./chat-markdown";

export function ChatPage({
  appearance,
  sidebar,
  ...props
}: ComponentProps<"div"> & {
  appearance?: "agent";
  sidebar?: ReactNode;
}) {
  return (
    <div
      {...props}
      data-appearance={appearance}
      data-sidebar={sidebar ? "" : undefined}
      className={cn("sf-chat-page", props.className)}
    >
      {sidebar ? (
        <>
          <div className="sf-chat-page-sidebar">{sidebar}</div>
          <div className="sf-chat-page-main">{props.children}</div>
        </>
      ) : (
        props.children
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
      {wideActions ? (
        <div className="sf-chat-header-actions">
          <div className="sf-chat-header-wide-actions">{wideActions}</div>
          {actions}
        </div>
      ) : (
        actions
      )}
    </header>
  );
}
export function ChatWorkspace({
  artifactOpen,
  artifact,
  children,
  ...props
}: ComponentProps<"div"> & {
  artifactOpen?: boolean;
  artifact?: ReactNode;
}) {
  return (
    <div
      {...props}
      className={cn("sf-chat-workspace", props.className)}
      data-source={artifactOpen ? "open" : undefined}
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
}: {
  text: string;
  appearance?: "agent";
  format?: "text" | "markdown";
}) {
  if (format === "markdown") return <ChatMarkdown text={text} />;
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
  leading?: ReactNode;
  options?: ReactNode;
  wideOptions?: ReactNode;
  trailing?: ReactNode;
  attachments?: ReactNode;
  footer?: ReactNode;
  footerContext?: ReactNode;
  layout?: "stacked" | "adaptive";
  submitDisabled?: boolean;
};
/** Shared composer owns IME-safe Enter/Shift+Enter and visual control treatment. */
export function ChatComposer({
  onSubmit,
  onValueChange,
  leading,
  options,
  wideOptions,
  trailing,
  attachments,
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
  useImperativeHandle(forwardedRef, () => inputRef.current!, []);
  const [expanded, setExpanded] = useState(false);
  const hasAttachments = Boolean(attachments);
  const measure = useCallback(() => {
    const input = inputRef.current;
    const form = formRef.current;
    if (!input || !form || layout !== "adaptive") return;

    const formStyle = getComputedStyle(form);
    const width = form.clientWidth;
    const compactWidth =
      width -
      (parseFloat(formStyle.paddingLeft) || 0) -
      (parseFloat(formStyle.paddingRight) || 0) -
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
      hasAttachments ||
      (width > 0 && (width < 540 || compactWidth < 180)) ||
      input.value.includes("\n");
    if (!stacked && compactWidth > 0) input.style.width = `${compactWidth}px`;
    const wraps = input.value.length > 0 && input.scrollHeight > oneLine + 2;
    input.style.width = originalWidth;
    const height = Math.max(oneLine, input.scrollHeight);
    input.style.height = `${Math.min(height, 180)}px`;
    input.scrollTop = scrollTop;
    setExpanded(stacked || wraps);
  }, [hasAttachments, layout]);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || layout !== "adaptive") return;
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
      // Adaptive sizing is opt-in; restore the caller's height when leaving it.
      input.style.height = originalHeight;
    };
  }, [layout, measure]);
  useLayoutEffect(measure, [measure, props.value, expanded]);
  const blocked = submitDisabled || props.disabled || props.readOnly;
  return (
    <div className="sf-chat-compose-stack">
      <form
        ref={formRef}
        onSubmit={(event) => {
          if (blocked) {
            event.preventDefault();
            return;
          }
          onSubmit(event);
        }}
        className="sf-chat-composer"
        data-layout={
          layout === "adaptive"
            ? expanded || hasAttachments
              ? "expanded"
              : "compact"
            : undefined
        }
      >
        {attachments && (
          <div className="sf-chat-composer-attachments">{attachments}</div>
        )}
        <Textarea
          ref={inputRef}
          {...props}
          className={cn("sf-chat-prompt", className)}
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
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="sf-chat-composer-tools">
          <div className="sf-chat-composer-start" ref={startRef}>
            {leading}
          </div>
          {(layout === "adaptive" || options || wideOptions) && (
            <div className="sf-chat-composer-options" ref={optionsRef}>
              {options}
              {wideOptions && (
                <div className="sf-chat-composer-wide-options">{wideOptions}</div>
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
