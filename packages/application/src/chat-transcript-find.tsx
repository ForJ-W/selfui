import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Button, Input } from "@selfui/core";
import { ArrowDown, ArrowUp, Search, X } from "lucide-react";

function transcriptMatches(root: HTMLDivElement, query: string): Range[] {
  if (!query.trim()) return [];
  const terms = new RegExp(
    query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "giu",
  );
  const document = root.ownerDocument;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest(
        '[hidden], [inert], [aria-hidden="true"], .sr-only, button, input, textarea, script, style',
      )
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const pieces: { text: Text; start: number; end: number }[] = [];
  let body = "";
  let lastBlock: Element | null = null;
  for (
    let node = walker.nextNode() as Text | null;
    node;
    node = walker.nextNode() as Text | null
  ) {
    const block =
      node.parentElement?.closest(
        "p, li, pre, td, th, h1, h2, h3, h4, h5, h6, div, article, section",
      ) ?? null;
    if (body && block !== lastBlock) body += "\n";
    lastBlock = block;
    const start = body.length;
    body += node.data;
    pieces.push({ text: node, start, end: body.length });
  }
  const ranges: Range[] = [];
  let cursor = 0;
  for (const match of body.matchAll(terms)) {
    const end = match.index + match[0].length;
    while (cursor < pieces.length && pieces[cursor].end <= match.index)
      cursor++;
    const first = pieces[cursor];
    if (!first || first.start > match.index) continue;
    let last = cursor;
    while (last < pieces.length && pieces[last].end < end) last++;
    if (!pieces[last] || pieces[last].start >= end) continue;
    const range = document.createRange();
    range.setStart(first.text, match.index - first.start);
    range.setEnd(pieces[last].text, end - pieces[last].start);
    ranges.push(range);
  }
  return ranges;
}

export function ChatTranscriptFind({
  open,
  content,
  viewport,
  inputRef,
  onClose,
}: {
  open: boolean;
  content: RefObject<HTMLDivElement | null>;
  viewport: RefObject<HTMLDivElement | null>;
  inputRef?: RefObject<HTMLInputElement | null>;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<{ query: string; ranges: Range[] }>({
    query: "",
    ranges: [],
  });
  const localInput = useRef<HTMLInputElement>(null);
  const input = inputRef ?? localInput;
  const restoreFocus = useRef<HTMLElement | null>(null);
  const jump = useRef(false);
  useLayoutEffect(() => {
    if (!open) return;
    restoreFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    input.current?.focus({ preventScroll: true });
  }, [input, open]);
  useLayoutEffect(() => {
    if (open) return;
    const previous = restoreFocus.current;
    if (!previous) return;
    restoreFocus.current = null;
    if (previous.isConnected) previous.focus({ preventScroll: true });
  }, [open]);
  useLayoutEffect(() => {
    const root = content.current;
    if (!root) return;
    const rebuild = () =>
      setResults({ query, ranges: transcriptMatches(root, query) });
    rebuild();
    if (!query.trim()) return;
    const observer = new MutationObserver(rebuild);
    observer.observe(root, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-hidden", "inert"],
    });
    return () => observer.disconnect();
  }, [content, query]);
  const matches = results.query === query ? results.ranges : [];
  const current = Math.min(index, matches.length - 1);
  const selected = current < 0 ? undefined : matches[current];
  useEffect(() => {
    if (!open || !selected) return;
    const registry = globalThis.CSS?.highlights;
    const canHighlight = registry && typeof Highlight === "function";
    const mark = canHighlight ? new Highlight() : undefined;
    const currentMark = canHighlight ? new Highlight(selected) : undefined;
    const focused = selected.startContainer.parentElement;
    if (registry && mark && currentMark) {
      matches.forEach((range) => mark.add(range));
      currentMark.priority = 1;
      registry.set("sf-chat-find", mark);
      registry.set("sf-chat-find-current", currentMark);
    } else focused?.setAttribute("data-chat-find-current", "");
    return () => {
      if (registry?.get("sf-chat-find") === mark)
        registry?.delete("sf-chat-find");
      if (registry?.get("sf-chat-find-current") === currentMark)
        registry?.delete("sf-chat-find-current");
      if (!canHighlight) focused?.removeAttribute("data-chat-find-current");
    };
  }, [matches, open, selected]);
  useEffect(() => {
    if (!open || !selected || !viewport.current || !jump.current) return;
    jump.current = false;
    const bounds = viewport.current.getBoundingClientRect();
    const position = selected.getBoundingClientRect?.();
    if (position)
      viewport.current.scrollTop +=
        position.top - bounds.top - bounds.height / 3;
    else
      selected.startContainer.parentElement?.scrollIntoView?.({
        block: "center",
      });
  }, [open, query, selected, viewport]);
  const move = (offset: number) => {
    if (!matches.length) return;
    if (matches.length === 1) {
      selected?.startContainer.parentElement?.scrollIntoView?.({
        block: "center",
      });
      return;
    }
    jump.current = true;
    setIndex((current + offset + matches.length) % matches.length);
  };
  return (
    <form
      className="sf-chat-transcript-find"
      aria-label="在此聊天中查找"
      aria-hidden={!open}
      data-open={open ? "" : undefined}
      inert={!open}
      onSubmit={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <Search aria-hidden="true" />
      <Input
        ref={input}
        size="small"
        aria-label="在此聊天中查找"
        placeholder="在此聊天中查找…"
        value={query}
        onChange={(event) => {
          jump.current = true;
          setIndex(0);
          setQuery(event.target.value);
        }}
        onKeyDown={(event) => {
          if (
            event.key !== "Enter" ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229
          )
            return;
          event.preventDefault();
          move(event.shiftKey ? -1 : 1);
        }}
      />
      <output
        aria-live="polite"
        aria-atomic="true"
        aria-label={query.trim() && !matches.length ? "没有匹配的内容" : undefined}
        data-visible={query.trim() ? "" : undefined}
      >
        {query.trim() ? `${current + 1} / ${matches.length}` : ""}
      </output>
      <Button
        size="icon"
        variant="ghost"
        aria-label="上一处"
        disabled={!matches.length}
        onClick={() => move(-1)}
      >
        <ArrowUp aria-hidden="true" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="下一处"
        disabled={!matches.length}
        onClick={() => move(1)}
      >
        <ArrowDown aria-hidden="true" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="关闭查找"
        onClick={onClose}
      >
        <X aria-hidden="true" />
      </Button>
    </form>
  );
}
