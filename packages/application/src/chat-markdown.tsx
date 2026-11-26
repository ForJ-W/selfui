import { Children, isValidElement, memo, type ComponentProps } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock, ScrollArea } from "@selfui/core";
import { ChatResponse } from "./chat-parts";
import { streamSpan, useReplyReveal } from "./chat-streaming-text";

// Shared display policy, not an HTML preview or a model/transport runtime.
// Remote images must never turn a generated answer into a tracking request.
function safeUrl(value: string) {
  if (!value || /[\u0000-\u0020\u007f\\]/.test(value)) return "";
  try {
    const url = new URL(value, "https://selfui.invalid");
    if (url.username || url.password) return "";
    return ["https:", "http:", "mailto:"].includes(url.protocol) ? value : "";
  } catch {
    return "";
  }
}

// Module-level component identities preserve snippet wrap/copy state as tokens
// arrive. Completed, partial, stopped and restored answers use the same renderer.
const components: Components = {
  span: streamSpan,
  table({ children }) {
    return (
      <ScrollArea
        axis="horizontal"
        className="sf-chat-table-scroll"
        role="region"
        aria-label="回复表格"
      >
        <table>{children}</table>
      </ScrollArea>
    );
  },
  pre({ children }) {
    const child = Children.only(children);
    if (!isValidElement<ComponentProps<"code">>(child)) return null;
    const { children: content, className } = child.props;
    const language = /(?:^|\s)language-([^\s]+)/.exec(className || "")?.[1];
    return (
      <CodeBlock
        code={String(content ?? "").replace(/\n$/, "")}
        language={language?.slice(0, 30)}
        variant="snippet"
        size="small"
      />
    );
  },
  a({ href, children }) {
    return href ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ) : (
      <>{children}</>
    );
  },
  img({ alt }) {
    return <span>{alt ? `[图片：${alt}]` : "[图片]"}</span>;
  },
};
const plugins = [remarkGfm];
const MarkdownBody = memo(ReactMarkdown);

/** Safe CommonMark/GFM content using the same prose/snippet UI as ChatResponse. */
export function ChatMarkdown({
  text,
  streaming = false,
  ...props
}: Omit<ComponentProps<"div">, "children" | "dangerouslySetInnerHTML"> & {
  text: string;
  /** Pass cumulative text while receiving a reply; snapshots and history are static. */
  streaming?: boolean;
}) {
  const reveal = useReplyReveal(text, streaming);
  return (
    <ChatResponse {...props}>
      <MarkdownBody
        remarkPlugins={plugins}
        rehypePlugins={reveal}
        components={components}
        skipHtml
        urlTransform={safeUrl}
      >
        {text}
      </MarkdownBody>
    </ChatResponse>
  );
}
