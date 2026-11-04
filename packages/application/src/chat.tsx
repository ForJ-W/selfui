import type { ComponentProps, FormEventHandler, ReactNode } from "react";
import { CodeBlock, Textarea, cn } from "@selfui/core";

export function ChatPage(props: ComponentProps<"div">) {
  return <div {...props} className={cn("sf-chat-page", props.className)} />;
}
export function ChatHeader({
  title,
  status,
}: {
  title: string;
  status?: ReactNode;
}) {
  return (
    <header className="sf-chat-header">
      <div className="sf-chat-heading">
        <h1 title={title}>{title}</h1>
        {status}
      </div>
    </header>
  );
}
export function ChatWorkspace({
  artifactOpen,
  ...props
}: ComponentProps<"div"> & { artifactOpen?: boolean }) {
  return (
    <div
      {...props}
      className={cn("sf-chat-workspace", props.className)}
      data-source={artifactOpen ? "open" : undefined}
    />
  );
}
export function ChatMessage({
  speaker,
  ...props
}: ComponentProps<"article"> & { speaker: "user" | "assistant" }) {
  return (
    <article
      {...props}
      className={cn(
        speaker === "user" ? "sf-chat-user-message" : "sf-chat-reply",
        props.className,
      )}
    />
  );
}
/** Text and fenced code only. Model output is never interpreted as HTML. */
export function ChatContent({ text }: { text: string }) {
  const parts = text.split(/(```[^\n]*\n[\s\S]*?(?:```|$))/g);
  return (
    <div className="sf-chat-prose">
      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          const newline = part.indexOf("\n");
          return (
            <CodeBlock
              key={index}
              code={part.slice(newline + 1).replace(/```$/, "")}
              language={part.slice(3, newline).trim().slice(0, 20) || undefined}
              wrap
              size="small"
            />
          );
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
  trailing?: ReactNode;
};
/** Shared composer owns IME-safe Enter/Shift+Enter and visual control treatment. */
export function ChatComposer({
  onSubmit,
  onValueChange,
  leading,
  trailing,
  onKeyDown,
  className,
  ...props
}: ChatComposerProps) {
  return (
    <div className="sf-chat-compose-stack">
      <form onSubmit={onSubmit} className="sf-chat-composer">
        <Textarea
          {...props}
          className={cn("sf-chat-prompt", className)}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (
              !event.defaultPrevented &&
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
          <div className="sf-chat-composer-start">{leading}</div>
          <div className="sf-chat-composer-end">{trailing}</div>
        </div>
      </form>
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
