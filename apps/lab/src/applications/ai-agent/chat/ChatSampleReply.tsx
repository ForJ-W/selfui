import { ChatMarkdown } from "@selfui/application";
import { demoReplyText, type SampleReplyProps } from "./chat-demo-reply";

export function SampleReply(props: SampleReplyProps) {
  return (
    <ChatMarkdown
      text={
        props.visibleChars === 0 ? "正在生成演示回复…" : demoReplyText(props)
      }
    />
  );
}
