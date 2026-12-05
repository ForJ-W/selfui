import { useMemo, useState } from "react";
import type {
  AllowElement,
  Components,
  ExtraProps,
  Options,
} from "react-markdown";

type MarkdownParent = NonNullable<Parameters<AllowElement>[2]>;
type Arrival = { from: number; to: number; time: number };
type Piece = { offset: number; text: string; enterAt?: number };
type MarkdownElement = NonNullable<ExtraProps["node"]>;
type StreamElement = MarkdownElement & { streamPieces?: Piece[] };
const settled: readonly Arrival[] = [];
// Keep only the live edge, even when a background host delivers a large snapshot.
const tailLimit = 2048;
const fadeMs = 700;
const maxStaggerMs = 96;
const words =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : undefined;

function revealText(source: string, arrivals: readonly Arrival[]) {
  const floor = Math.max(arrivals[0].from, source.length - tailLimit);
  function visit(parent: MarkdownParent) {
    for (const [i, child] of parent.children.entries()) {
      const end = child.position?.end.offset;
      if (end !== undefined && end <= floor) continue;
      if (child.type === "element") {
        // The snippet renderer needs its original literal code child. Its tools,
        // inline code and other non-prose UI must not pulse as tokens arrive.
        if (child.tagName !== "pre" && child.tagName !== "code") visit(child);
        continue;
      }
      if (child.type !== "text" || end === undefined || !words) continue;
      const value = child.value;
      const base = end - value.length;
      // Match from the end: escaped Markdown, entities and normalized newlines
      // can make DOM text shorter than its source. Never reinsert raw syntax.
      let cut = value.length;
      while (
        cut > 0 &&
        base + cut > floor &&
        value[cut - 1] === source[base + cut - 1]
      )
        cut--;
      if (cut === value.length) continue;
      if (cut > 0) {
        const crossing = words.segment(value).containing(cut);
        if (crossing && crossing.index < cut)
          cut = crossing.index + crossing.segment.length;
      }
      const pieces: Piece[] = [];
      let plain = 0;
      let batch = 0;
      for (const { index, segment } of words.segment(value.slice(cut))) {
        if (!segment.trim()) continue;
        const local = cut + index;
        const offset = base + local;
        while (
          batch + 1 < arrivals.length &&
          arrivals[batch + 1].from <= offset
        )
          batch++;
        const { from, time } = arrivals[batch];
        if (plain < local)
          pieces.push({
            offset: base + plain,
            text: value.slice(plain, local),
          });
        pieces.push({
          offset,
          text: segment,
          enterAt: time + Math.min(maxStaggerMs, (offset - from) * 3),
        });
        plain = local + segment.length;
      }
      if (!pieces.length) continue;
      if (plain < value.length)
        pieces.push({ offset: base + plain, text: value.slice(plain) });
      // Private AST metadata, not HTML attributes. Raw HTML is still skipped.
      const run: StreamElement = {
        type: "element",
        tagName: "span",
        properties: {},
        children: [child],
        streamPieces: pieces,
      };
      parent.children[i] = run;
    }
  }
  return visit;
}

function EnterWord({ text, enterAt }: { text: string; enterAt: number }) {
  // If a closing Markdown delimiter reparents this word, resume at its actual
  // age. An unrelated render must not reset the CSS animation's clock.
  const delay = useMemo(
    () => Math.round(enterAt - performance.now()),
    [enterAt],
  );
  return (
    <span
      className="sf-chat-stream-word"
      style={{ animationDelay: `${delay}ms` }}
    >
      {text}
    </span>
  );
}

export const streamSpan: Components["span"] = function StreamSpan({
  node,
  children,
  ...props
}) {
  const pieces = (node as StreamElement | undefined)?.streamPieces;
  if (!pieces) return <span {...props}>{children}</span>;
  return (
    <>
      {pieces.map(({ text, enterAt, offset }) =>
        enterAt === undefined ? (
          text
        ) : (
          <EnterWord key={offset} text={text} enterAt={enterAt} />
        ),
      )}
    </>
  );
};

/**
 * A mounted snapshot is already visible. Only subsequent appends have an
 * arrival time.
 */
export function useReplyReveal(
  text: string,
  streaming: boolean,
): Options["rehypePlugins"] {
  const [previous, setPrevious] = useState({
    text,
    streaming,
    arrivals: settled,
  });
  let arrivals = previous.arrivals;
  if (text !== previous.text || streaming !== previous.streaming) {
    arrivals = settled;
    if (
      streaming &&
      words &&
      text.length > previous.text.length &&
      text.startsWith(previous.text)
    ) {
      const time = performance.now();
      arrivals = [
        ...previous.arrivals.filter(
          (item) =>
            item.to > text.length - tailLimit &&
            time - item.time < fadeMs + maxStaggerMs,
        ),
        { from: previous.text.length, to: text.length, time },
      ];
    }
    setPrevious({ text, streaming, arrivals });
  }
  return useMemo(
    () => (arrivals.length ? [() => revealText(text, arrivals)] : undefined),
    [arrivals, text],
  );
}
