import { ChatMarkdown } from "@selfui/application";
import { demoReplyText, type SampleReplyProps } from "./chat-demo-reply";

export function SampleReply({
  streaming,
  ...props
}: SampleReplyProps & { streaming: boolean }) {
  return <ChatMarkdown text={demoReplyText(props)} streaming={streaming} />;
}
