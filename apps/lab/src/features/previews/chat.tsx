import { chatDocs } from "../../docs/chat";
import { chatAttachmentExamples } from "../../fixtures/chat-attachments";
import { extraChatChangeExamples } from "../../fixtures/chat-changes";
import { useState, type ReactNode } from "react";
import { Button } from "@selfui/core";
import {
  ChatPage,
  ChatHeader,
  ChatWorkspace,
  ChatThread,
  ChatMessage,
  ChatContent,
  ChatResponse,
  ChatComposer,
  ChatActivity,
  ChatPlan,
  ChatToolCall,
  ChatCommandOutput,
  ChatFileDiff,
  ChatExploration,
  ChatToolDetails,
  ChatChangeSummary,
  ChatFileReview,
  type ChatReviewFile,
  ChatApproval,
  ChatAttachments,
  ChatAttachmentPreview,
  ChatMessageActions,
  ChatArtifactPanel,
  SandboxPreview,
  ChatSessionNavigation,
  ChatHistorySidebar,
  ChatRunNotice,
  ChatFileList,
  ChatFollowUps,
} from "@selfui/application";
import { ArrowLeft, MoreHorizontal, ThumbsUp } from "lucide-react";
import { previewString, type PreviewValues } from "./playground";
import "./chat.css";

/** Each public preview exercises one capability, never embeds the Chat application. */
export function ChatComponentPreview({
  id,
  values = {},
}: {
  id: string;
  values?: PreviewValues;
}) {
  const label = previewString(
    values,
    "label",
    chatDocs.find((doc) => doc.id === id)?.name ?? "独立组件示例",
  );
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState("one");
  const [expanded, setExpanded] = useState(false);
  const [count, setCount] = useState(2);
  const [removedAttachments, setRemovedAttachments] = useState<string[]>([]);
  const [previewAttachment, setPreviewAttachment] = useState<string | null>(
    null,
  );
  const [extraAttachmentCount, setExtraAttachmentCount] = useState(0);
  const [manyChanges, setManyChanges] = useState(false);
  const attachments = [
    ...chatAttachmentExamples,
    ...Array.from({ length: extraAttachmentCount }, (_, index) => ({
      ...chatAttachmentExamples[index % chatAttachmentExamples.length],
      id: `extra-image-${index}`,
      name: `example-${index + 3}.png`,
    })),
  ].filter((item) => !removedAttachments.includes(item.id));
  const [voted, setVoted] = useState(false);
  const file: ChatReviewFile = {
    path: "src/example.ts",
    lines: [
      { kind: "remove", text: "const ready = false;", oldLine: 1 },
      { kind: "add", text: "const ready = true;", newLine: 1 },
    ],
    source: "const ready = true;",
  };
  let preview: ReactNode;
  switch (id) {
    case "chat-page":
      preview = (
        <div className="lab-chat-public-page">
          <ChatHeader title={label} />
          <p>标题、内容与输入区域由调用方组合。</p>
        </div>
      );
      break;
    case "chat-header":
      preview = (
        <ChatHeader
          title={label}
          subtitle="project · main"
          leading={
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例返回"
              onClick={() => setNote("已选择返回操作")}
            >
              <ArrowLeft />
            </Button>
          }
          actions={
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例菜单"
              onClick={() => setNote("已选择菜单操作")}
            >
              <MoreHorizontal />
            </Button>
          }
        />
      );
      break;
    case "chat-workspace":
      preview = (
        <>
          <Button onClick={() => setExpanded(!expanded)}>
            {expanded ? "关闭产物面板" : "打开产物面板"}
          </Button>
          <ChatWorkspace
            artifactOpen={expanded}
            artifact={
              expanded ? <ChatArtifactPanel>产物内容</ChatArtifactPanel> : null
            }
          >
            <div>{label}</div>
          </ChatWorkspace>
        </>
      );
      break;
    case "chat-thread":
      preview = (
        <div className="lab-chat-public-thread">
          <ChatThread>
            {Array.from({ length: count }, (_, index) => (
              <ChatMessage
                key={index}
                speaker={index % 2 ? "assistant" : "user"}
              >
                {label} {index + 1}
              </ChatMessage>
            ))}
          </ChatThread>
          <Button onClick={() => setCount(count + 1)}>追加示例消息</Button>
        </div>
      );
      break;
    case "chat-message":
      preview = (
        <>
          <ChatMessage speaker={expanded ? "assistant" : "user"}>
            {label}
          </ChatMessage>
          <Button onClick={() => setExpanded(!expanded)}>切换消息角色</Button>
        </>
      );
      break;
    case "chat-content":
      preview = (
        <ChatContent
          appearance="agent"
          text={`${label}\n\n\`\`\`tsx\nconst safe = true;\n\`\`\``}
        />
      );
      break;
    case "chat-response":
      preview = (
        <ChatResponse>
          <h2>{label}</h2>
          <ul>
            <li>安全的 React 内容</li>
            <li>不解释原始 HTML</li>
          </ul>
          <blockquote>组件不包含模型运行时。</blockquote>
        </ChatResponse>
      );
      break;
    case "chat-plan":
      preview = (
        <>
          <ChatPlan
            label={label}
            items={[
              { id: "inspect", title: "检查输入测量", status: "complete" },
              {
                id: "adjust",
                title: "调整窄屏布局",
                detail: expanded
                  ? "尺寸与焦点检查完成"
                  : "只更新宿主提供的状态",
                status: expanded ? "complete" : "running",
              },
              {
                id: "verify",
                title: "运行回归测试",
                status: expanded ? "complete" : "pending",
              },
            ]}
          />
          <Button onClick={() => setExpanded(!expanded)}>
            {expanded ? "重置示例进度" : "标记当前步骤完成"}
          </Button>
        </>
      );
      break;
    case "chat-activity":
      preview = (
        <ChatActivity label={label} defaultOpen>
          <p>这一段内容可以独立折叠。</p>
          <p>实际状态由宿主提供。</p>
        </ChatActivity>
      );
      break;
    case "chat-tool-call":
      preview = (
        <ChatToolCall
          label={
            <>
              {label} <code title="npm test">npm test</code>
            </>
          }
          expandedLabel={`${label} command`}
          kind="command"
          status="complete"
          meta="in 0.2s"
        >
          <ChatCommandOutput
            command="example --check"
            output="Synthetic output only"
            exitCode={0}
          />
        </ChatToolCall>
      );
      break;
    case "chat-exploration":
      preview = (
        <ChatExploration
          steps={[
            { kind: "search", query: label },
            { kind: "read", path: "src/example.ts" },
          ]}
          onOpenFile={(path) => setNote(`选中 ${path}`)}
        />
      );
      break;
    case "chat-tool-details":
      preview = (
        <ChatToolDetails
          sections={[
            { label, format: "code", value: '{"limit": 2}' },
            { label: "结果", value: "找到 2 项（演示）" },
          ]}
          metadata={[{ label: "工具", value: "search" }]}
        />
      );
      break;
    case "chat-command-output":
      preview = (
        <ChatCommandOutput
          command={label}
          output="检查完成（静态展示，不执行命令）"
          directory="/workspace/example"
          exitCode={1}
        />
      );
      break;
    case "chat-file-diff":
      preview = (
        <ChatFileDiff
          filename={label}
          lines={[
            { kind: "remove", text: "const ready = false;", oldLine: 1 },
            { kind: "add", text: "const ready = true;", newLine: 1 },
          ]}
        />
      );
      break;
    case "chat-change-summary":
      preview = (
        <>
          <Button
            size="small"
            aria-pressed={manyChanges}
            onClick={() => setManyChanges((shown) => !shown)}
          >
            大量文件（32）
          </Button>
          <ChatChangeSummary
            files={[
              file,
              { ...file, path: "src/useComposerLayout.ts" },
              {
                ...file,
                path: "src/features/chat/attachments/useChatAttachmentImagePreviewLifecycle.ts",
              },
              { ...file, path: "tests/example.ts" },
              ...(manyChanges ? extraChatChangeExamples : []),
            ]}
            label={values.label ? label : undefined}
            onOpenFile={(path) => setNote(`选中 ${path}`)}
            action={
              <Button
                size="small"
                variant="ghost"
                onClick={() => setNote("本地审阅入口；不读取文件。")}
              >
                查看更改
              </Button>
            }
          />
        </>
      );
      break;
    case "chat-file-review":
      preview = (
        <>
          <Button onClick={() => setExpanded(true)}>打开只读文件审阅</Button>
          <ChatFileReview
            file={expanded ? file : null}
            onClose={() => setExpanded(false)}
          />
        </>
      );
      break;
    case "chat-approval":
      preview = (
        <ChatApproval
          title={label}
          description="本地批准回调示例，不执行任何命令。"
          command="example --apply"
          onDecision={(decision) =>
            setNote(`本地决定：${decision}；未执行命令。`)
          }
        />
      );
      break;
    case "chat-attachments":
      preview = (
        <>
          <Button
            disabled={extraAttachmentCount >= 10}
            onClick={() => setExtraAttachmentCount((count) => count + 1)}
          >
            添加示例图片
          </Button>
          {attachments.length ? (
            <ChatAttachments
              items={attachments}
              onRemove={(itemId) =>
                setRemovedAttachments((ids) => [...ids, itemId])
              }
            />
          ) : (
            <Button onClick={() => setRemovedAttachments([])}>
              恢复示例附件
            </Button>
          )}
        </>
      );
      break;
    case "chat-attachment-preview":
      preview = (
        <>
          <Button
            onClick={() => setPreviewAttachment(chatAttachmentExamples[0].id)}
          >
            打开图片预览
          </Button>
          <ChatAttachmentPreview
            items={chatAttachmentExamples}
            activeId={previewAttachment}
            onActiveIdChange={setPreviewAttachment}
          />
        </>
      );
      break;
    case "chat-follow-ups":
      preview = (
        <ChatFollowUps
          label={label}
          items={[
            {
              id: "tests",
              label: "补充回归测试",
              description: "覆盖输入法状态与窄屏触控",
            },
            {
              id: "explain",
              label: "解释修改差异",
              description: "按文件说明布局调整",
            },
          ]}
          onSelect={(choice) =>
            setNote("已选择“" + choice + "”；仅回调，不自动发送。")
          }
        />
      );
      break;
    case "chat-composer":
      preview = (
        <ChatComposer
          aria-label={label}
          layout="adaptive"
          value={draft}
          onValueChange={setDraft}
          onSubmit={(event) => {
            event.preventDefault();
            setNote(`本地提交：${draft}`);
            setDraft("");
          }}
          submitDisabled={!draft.trim()}
          footer="仅本地输入示例"
          trailing={
            <Button type="submit" disabled={!draft.trim()}>
              发送
            </Button>
          }
        />
      );
      break;
    case "chat-message-actions":
      preview = (
        <>
          <p>{label}</p>
          <ChatMessageActions>
            <Button
              size="icon"
              variant="ghost"
              aria-label="示例有帮助"
              aria-pressed={voted}
              onClick={() => setVoted(!voted)}
            >
              <ThumbsUp />
            </Button>
          </ChatMessageActions>
        </>
      );
      break;
    case "chat-artifact-panel":
      preview = (
        <div className="lab-chat-public-artifact">
          <ChatArtifactPanel aria-label={label}>
            <h2>{label}</h2>
            <p>独立的产物展示，不加载外部资源。</p>
          </ChatArtifactPanel>
        </div>
      );
      break;
    case "sandbox-preview":
      preview = (
        <SandboxPreview
          title={label}
          srcDoc={`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'"><p>静态隔离预览</p>`}
        />
      );
      break;
    case "chat-session-navigation":
      preview = (
        <ChatSessionNavigation
          items={Array.from({ length: count }, (_, index) => ({
            id: index === 0 ? "one" : `session-${index}`,
            title: `${label} ${index + 1}`,
            current: selected === (index === 0 ? "one" : `session-${index}`),
          }))}
          onSelect={setSelected}
          onCreate={() => setCount(count + 1)}
        />
      );
      break;
    case "chat-history-sidebar":
      preview = (
        <div className="lab-chat-public-history-sidebar">
          <ChatHistorySidebar
            title={label}
            description="选择最近会话，或开始一段新对话。"
            footer="历史仅保留在当前页面内存中"
            items={Array.from({ length: count }, (_, index) => {
              const id = index === 0 ? "one" : `session-${index}`;
              return {
                id,
                title: `${label} ${index + 1}`,
                description: index === 0 ? "刚刚" : "历史会话",
                current: selected === id,
              };
            })}
            onSelect={setSelected}
            onCreate={() => setCount(count + 1)}
          />
        </div>
      );
      break;
    case "chat-run-notice":
      preview = (
        <ChatRunNotice
          status="error"
          action={
            <Button onClick={() => setNote("已触发本地重试回调，不执行请求。")}>
              重试回调
            </Button>
          }
        >
          {label}
        </ChatRunNotice>
      );
      break;
    case "chat-file-list":
      preview = (
        <ChatFileList
          items={[
            { path: `${label}.tsx`, detail: "已检查" },
            { path: "example.test.tsx" },
          ]}
          onSelect={(path) => setNote(`已选择 ${path}`)}
        />
      );
      break;
    default:
      return null;
  }
  return (
    <div className="lab-chat-capability-preview" data-public-capability={id}>
      <ChatPage appearance="agent">{preview}</ChatPage>
      {note && (
        <p className="lab-chat-public-note" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
