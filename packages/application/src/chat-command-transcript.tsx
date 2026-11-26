import { useLayoutEffect, useRef, useState } from "react";
import { ScrollArea } from "@selfui/core";

// The host owns stdout/stderr. Decorate real appends only; a replacement (for
// example a rewritten progress line), restored snapshot or exit is immediately final.
function CommandText({ text, running }: { text: string; running: boolean }) {
  const [last, setLast] = useState({ text, running, starts: [] as number[] });
  let starts = last.starts;
  if (text !== last.text || running !== last.running) {
    const added = text.length - last.text.length;
    // Keep a bounded number of keyed chunks. Older text becomes one plain prefix;
    // repainting a new chunk never restarts the animation on its neighbours.
    starts =
      running && added > 0 && added <= 4096 && text.startsWith(last.text)
        ? [...last.starts.slice(-15), last.text.length]
        : [];
    setLast({ text, running, starts });
  }
  return (
    <>
      {text.slice(0, starts[0] ?? text.length)}
      {starts.map((start, index) => (
        <span className="sf-chat-command-delta" key={start}>
          {text.slice(start, starts[index + 1])}
        </span>
      ))}
    </>
  );
}

export function ChatCommandTranscript({
  output,
  running,
  empty,
}: {
  output: string;
  running: boolean;
  empty: string;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const wasRunning = useRef(running);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (node && following.current && (running || wasRunning.current)) {
      node.scrollTop = node.scrollHeight;
    }
    wasRunning.current = running;
  }, [output, running]);
  return (
    <ScrollArea
      axis="both"
      ref={viewport}
      className="sf-chat-command-scroll"
      aria-label="命令和输出文本"
      onScroll={({ currentTarget: node }) => {
        following.current =
          node.scrollHeight - node.clientHeight - node.scrollTop <= 4;
      }}
    >
      <pre>
        {!output && empty}
        <CommandText text={output} running={running} />
      </pre>
    </ScrollArea>
  );
}
