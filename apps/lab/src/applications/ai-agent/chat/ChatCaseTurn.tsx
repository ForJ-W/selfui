import {
  ChatExploration,
  ChatImageActivity,
  ChatMessage,
  ChatReplyActions,
  ChatResponse,
  ChatRunNotice,
  ChatTaskRun,
  ChatToolCall,
  ChatToolDetails,
  type ChatAttachment,
  type ChatReplyTimestamp,
} from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { chatCaseMessages, type ChatCaseScenario } from "./chat-demo-cases";

// A broken thumbnail can still open its original. A broken original remains in
// the gallery and exposes the public viewer's error/retry state instead of vanishing.
const invalidImage = "data:image/png;base64,invalid-image-example";
const imageStates: readonly ChatAttachment[] = [
  chatAttachmentExamples[0],
  {
    id: "broken-thumbnail",
    name: "thumbnail-unavailable.png",
    image: {
      src: chatAttachmentExamples[1].image!.src,
      thumbnailSrc: invalidImage,
    },
  },
  {
    id: "broken-original",
    name: "original-unavailable.png",
    image: {
      src: invalidImage,
      thumbnailSrc: chatAttachmentExamples[1].image!.src,
    },
  },
];

/** Additional display-only fixtures, composed entirely from public Chat parts. */
export function ChatCaseTurn({
  scenario,
  timestamp,
  current,
  onFork,
}: {
  scenario: ChatCaseScenario;
  timestamp?: ChatReplyTimestamp;
  current: boolean;
  onFork?: () => void;
}) {
  const denied = scenario === "denied";
  return (
    <ChatMessage speaker="assistant" aria-label="助手回复">
      <ChatTaskRun
        label={denied ? "操作已拒绝" : "用时 1 秒"}
        status={denied ? "stopped" : "complete"}
        defaultOpen
      >
        {(scenario === "images" || scenario === "image-states") && (
          <ChatImageActivity
            items={scenario === "images" ? chatAttachmentExamples : imageStates}
            imageCount={scenario === "image-states" ? 4 : undefined}
            defaultOpen
          />
        )}
        {scenario === "search" && (
          <ChatToolCall
            label="已搜索代码并读取文件"
            kind="search"
            status="complete"
            defaultOpen
          >
            <ChatExploration
              steps={[
                { kind: "search", query: "ComposerLayout|measuredLineCount" },
                { kind: "read", path: "src/chat/composer.tsx" },
              ]}
            />
          </ChatToolCall>
        )}
        {scenario === "mcp" && (
          <>
            <ChatToolCall
              label="已检索文档"
              kind="network"
              status="complete"
              defaultOpen
            >
              <ChatToolDetails
                sections={[
                  {
                    label: "查询",
                    value: "React layout effects",
                    format: "text",
                  },
                  {
                    label: "结果",
                    value: "2 条示例结果（本地夹具，不发送网络请求）",
                  },
                ]}
              />
            </ChatToolCall>
            <ChatToolCall
              label="docs · lookup"
              kind="tool"
              status="complete"
              defaultOpen
            >
              <ChatToolDetails
                sections={[
                  {
                    label: "参数",
                    value: '{"query":"composer layout"}',
                    format: "code",
                  },
                  {
                    label: "响应",
                    value: '{"matches":["ComposerLayout","useComposerLayout"]}',
                    format: "code",
                  },
                ]}
                metadata={[
                  { label: "服务器", value: "示例 docs" },
                  { label: "用时", value: "120ms" },
                ]}
              />
            </ChatToolCall>
          </>
        )}
        {denied && (
          <ChatToolCall
            label="已拒绝 git push origin main"
            kind="approval"
            status="stopped"
            defaultOpen
          >
            <p>没有执行该命令，不会将拒绝记录显示为成功。</p>
          </ChatToolCall>
        )}
      </ChatTaskRun>
      {denied ? (
        <ChatRunNotice status="stopped">
          {chatCaseMessages[scenario]}
        </ChatRunNotice>
      ) : (
        <ChatResponse>
          <p>{chatCaseMessages[scenario]}</p>
        </ChatResponse>
      )}
      <ChatReplyActions
        copy={chatCaseMessages[scenario]}
        onFork={onFork}
        timestamp={timestamp}
        revealOnHover={!current}
      />
    </ChatMessage>
  );
}
