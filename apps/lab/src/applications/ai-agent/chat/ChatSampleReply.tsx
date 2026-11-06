import { Fragment } from "react";
import { CodeBlock } from "@selfui/core";
import { ChatResponse } from "@selfui/application";
import {
  customReplyNote,
  richReplyQuote,
  richReplyRows,
  visibleBlocks,
  type SampleReplyProps,
} from "./chat-demo-reply";

export function SampleReply({ rich, custom, visibleChars }: SampleReplyProps) {
  return (
    <ChatResponse>
      {custom && <p>{customReplyNote}</p>}
      {visibleBlocks(visibleChars).map((block, index) => {
        switch (block.kind) {
          case "heading":
            return <h2 key={index}>{block.text}</h2>;
          case "list":
            return (
              <ul key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            );
          case "code":
            return (
              <CodeBlock
                key={index}
                code={block.text}
                language={block.language}
                size="small"
                variant="snippet"
              />
            );
          case "paragraph":
            return (
              <p key={index}>
                {block.segments.map(({ text, format }, i) =>
                  !text ? null : format === "strong" ? (
                    <strong key={i}>{text}</strong>
                  ) : format === "code" ? (
                    <code key={i}>{text}</code>
                  ) : (
                    <Fragment key={i}>{text}</Fragment>
                  ),
                )}
              </p>
            );
        }
      })}
      {visibleChars === 0 && <p>正在生成演示回复…</p>}
      {rich && (
        <>
          <table>
            <caption className="sr-only">布局回归检查示例</caption>
            <thead>
              <tr>
                <th scope="col">场景</th>
                <th scope="col">预期行为</th>
              </tr>
            </thead>
            <tbody>
              {richReplyRows.map(([scene, result]) => (
                <tr key={scene}>
                  <td>{scene}</td>
                  <td>{result}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <blockquote>{richReplyQuote}</blockquote>
        </>
      )}
    </ChatResponse>
  );
}
