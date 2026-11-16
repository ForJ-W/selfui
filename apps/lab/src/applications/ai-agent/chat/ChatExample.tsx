import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { formatBytes } from "@selfui/utils";
import { ActionMenu, Button, CopyValue, Dialog, Select } from "@selfui/core";
import {
  ChatAttachments,
  ChatComposer,
  ChatFileReview,
  ChatHeader,
  ChatMessage,
  ChatMessageActions,
  ChatPage,
  ChatResponse,
  ChatSessionNavigation,
  ChatThread,
  ChatWorkspace,
  type ChatAttachment,
  type ChatReviewFile,
} from "@selfui/application";
import {
  ArrowLeft,
  ArrowUp,
  Ellipsis,
  FileDiff,
  GitBranch,
  Plus,
  Square,
  SquarePen,
} from "lucide-react";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { ChatDemoTurn, isDemoFinished } from "./ChatDemoTurn";
import { SampleReply } from "./ChatSampleReply";
import { useChatPreviewFrame } from "./chat-preview-channel";
import { useChatAttachmentImages } from "./use-chat-attachment-images";
import {
  demoFile,
  demoChangesFor,
  initialPrompt,
  useChatDemo,
  type ChatScenario,
} from "./chat-demo";
import "./chat-example.css";

type PastTurn = {
  id: number;
  prompt: string;
  attachments: ChatAttachment[];
  status: "failed" | "stopped" | "complete";
  rich: boolean;
  visibleChars?: number;
};

function UserRequest({
  prompt,
  attachments,
  onEdit,
}: {
  prompt: string;
  attachments: readonly ChatAttachment[];
  onEdit: () => void;
}) {
  return (
    <ChatMessage
      speaker="user"
      actions={
        <ChatMessageActions aria-label="用户消息操作">
          <CopyValue value={prompt} label="复制用户消息" display="action" />
          <Button
            size="icon"
            variant="ghost"
            aria-label="把用户消息放入输入框"
            onClick={onEdit}
          >
            <SquarePen aria-hidden="true" />
          </Button>
        </ChatMessageActions>
      }
    >
      {prompt}
      {attachments.length > 0 && <ChatAttachments items={attachments} />}
    </ChatMessage>
  );
}

export default function ChatExample({
  title = "修复输入框的换行布局",
  subtitle = "chat-ui · main",
  initialScenario = "complete",
  embeddedPreview = false,
}: {
  title?: string;
  subtitle?: string;
  initialScenario?: ChatScenario;
  embeddedPreview?: boolean;
}) {
  const demo = useChatDemo(initialScenario);
  const [draft, setDraft] = useState("");
  const [prompt, setPrompt] = useState(initialPrompt);
  const [attachments, setAttachments] = useState<ChatAttachment[]>(() =>
    initialScenario === "files" ? [...chatAttachmentExamples] : [],
  );
  const [sentAttachments, setSentAttachments] = useState<ChatAttachment[]>([]);
  const [history, setHistory] = useState<PastTurn[]>([]);
  const imageForFile = useChatAttachmentImages([
    ...attachments,
    ...sentAttachments,
    ...history.flatMap((turn) => turn.attachments),
  ]);
  const [dark, setDark] = useState(false);
  const [model, setModel] = useState("SelfUI");
  const [effort, setEffort] = useState("High");
  const [location, setLocation] = useState("Local");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [reviewFile, setReviewFile] = useState<ChatReviewFile | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const sequence = useRef(0);
  const finished = isDemoFinished(demo);
  const changedFiles = demoChangesFor(demo.scenario);
  const canSend =
    !demo.busy && (draft.trim().length > 0 || attachments.length > 0);
  const select = (scenario: ChatScenario) => {
    setReviewFile(null);
    if (scenario === "files") {
      // Explicitly restoring the fixture never replaces a user's draft/attachments.
      setAttachments((current) => [
        ...current,
        ...chatAttachmentExamples.filter(
          (sample) => !current.some((item) => item.id === sample.id),
        ),
      ]);
    }
    demo.select(scenario);
  };
  useChatPreviewFrame(
    embeddedPreview,
    {
      scenario: demo.scenario,
      canPause: demo.canPause,
      paused: demo.paused,
      speed: demo.speed,
      dark,
    },
    (command) => {
      switch (command.action) {
        case "select":
          select(command.scenario);
          break;
        case "pause":
          if (demo.canPause) demo.togglePause();
          break;
        case "speed":
          demo.cycleSpeed();
          break;
        case "theme":
          setDark((value) => !value);
          break;
      }
    },
  );
  useLayoutEffect(() => {
    if (!embeddedPreview || window.parent === window) return;
    // Same document for dropdowns/dialogs rendered via portals; never theme the parent Lab.
    const html = document.documentElement;
    const original = html.dataset.mode;
    html.dataset.mode = dark ? "dark" : "light";
    return () => {
      if (original === undefined) delete html.dataset.mode;
      else html.dataset.mode = original;
    };
  }, [dark, embeddedPreview]);

  const edit = (text: string, fromMenu = false) => {
    setDraft(text);
    if (fromMenu) requestAnimationFrame(() => editor.current?.focus());
    else editor.current?.focus();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) return;
    const turn: PastTurn = {
      id: ++sequence.current,
      prompt,
      attachments: sentAttachments,
      status:
        demo.view === "failed" || demo.view === "stopped"
          ? demo.view
          : "complete",
      rich: demo.view === "rich",
      visibleChars:
        demo.view === "stopped"
          ? demo.hasPartialReply
            ? demo.streamLength
            : 0
          : undefined,
    };
    setHistory((previous) => [...previous, turn]);
    setPrompt(draft.trim() || "请查看这些附件（仅本地预览，不上传文件）。");
    setSentAttachments(attachments);
    setAttachments([]);
    setDraft("");
    select("replay");
  };
  return (
    <section className="lab-chat-example" aria-label="编程聊天交互示例">
      <ChatPage
        appearance="agent"
        data-theme={dark ? "dark" : "light"}
        data-paused={demo.paused}
      >
        <ChatWorkspace
          artifactOpen={embeddedPreview && reviewFile !== null}
          artifact={
            <ChatFileReview
              file={reviewFile}
              files={demo.view === "files" ? changedFiles : undefined}
              onSelectFile={(path) => {
                const file = changedFiles.find((item) => item.path === path);
                if (file) setReviewFile(file);
              }}
              onClose={() => setReviewFile(null)}
              dock={embeddedPreview}
            />
          }
        >
          <ChatHeader
            title={title}
            subtitle={subtitle}
            leading={
              <Button
                size="icon"
                variant="ghost"
                aria-label="打开会话导航"
                onClick={() => setNavigationOpen(true)}
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
            }
            wideActions={
              <Button
                size="icon"
                variant="ghost"
                aria-label="查看演示文件差异"
                title="查看更改"
                disabled={!finished}
                aria-expanded={reviewFile !== null}
                onClick={() =>
                  setReviewFile((current) => (current ? null : demoFile))
                }
              >
                <FileDiff aria-hidden="true" />
              </Button>
            }
            actions={
              <ActionMenu
                trigger={<Ellipsis aria-hidden="true" />}
                label="会话菜单"
                items={[
                  {
                    label: "把当前问题放入输入框",
                    onSelect: () => edit(prompt, true),
                  },
                  {
                    label: `切换${dark ? "浅色" : "深色"}外观`,
                    onSelect: () => setDark(!dark),
                  },
                  {
                    label: "查看示例更改",
                    onSelect: () => setReviewFile(demoFile),
                    disabled: !finished,
                  },
                ]}
              />
            }
          />
          <ChatThread
            key={demo.run}
            initialPosition={demo.busy || demo.view === "files" ? "end" : "start"}
          >
            {history.map((turn) => (
              <section key={turn.id} aria-label="先前的对话">
                <UserRequest
                  prompt={turn.prompt}
                  attachments={turn.attachments}
                  onEdit={() => edit(turn.prompt)}
                />
                <ChatMessage speaker="assistant">
                  {turn.status !== "failed" && turn.visibleChars !== 0 && (
                    <SampleReply
                      custom={turn.prompt !== initialPrompt}
                      rich={turn.rich}
                      visibleChars={turn.visibleChars}
                    />
                  )}
                  {turn.status !== "complete" && (
                    <ChatResponse>
                      <p>
                        {turn.status === "failed"
                          ? "模拟命令执行失败，退出码 1。"
                          : "已停止，未继续执行。"}
                      </p>
                    </ChatResponse>
                  )}
                </ChatMessage>
              </section>
            ))}
            <section aria-label="当前对话">
              <UserRequest
                prompt={prompt}
                attachments={sentAttachments}
                onEdit={() => edit(prompt)}
              />
              <ChatDemoTurn
                demo={demo}
                prompt={prompt}
                changedFiles={changedFiles}
                openFile={setReviewFile}
                onRetry={() => select("replay")}
                onEdit={() => edit(prompt, true)}
                onSuggestion={(suggestion) => {
                  setDraft(suggestion);
                  editor.current?.focus();
                }}
              />
            </section>
          </ChatThread>
          <ChatComposer
            ref={editor}
            layout="adaptive"
            value={draft}
            rows={1}
            placeholder="Ask SelfUI to do anything"
            aria-label="输入演示消息"
            spellCheck={false}
            onValueChange={setDraft}
            onSubmit={submit}
            submitDisabled={!canSend}
            attachments={
              attachments.length > 0 ? (
                <ChatAttachments
                  items={attachments}
                  onRemove={(id) =>
                    setAttachments((items) =>
                      items.filter((item) => item.id !== id),
                    )
                  }
                />
              ) : undefined
            }
            leading={
              <Button
                size="icon"
                variant="ghost"
                aria-label="添加附件"
                onClick={() => fileInput.current?.click()}
              >
                <Plus aria-hidden="true" />
              </Button>
            }
            options={
              <>
                <Select
                  aria-label="选择演示模型"
                  size="small"
                  value={model}
                  onValueChange={setModel}
                >
                  <option value="SelfUI">SelfUI</option>
                  <option value="Assistant">Assistant</option>
                </Select>
                <Select
                  aria-label="选择演示推理强度"
                  size="small"
                  value={effort}
                  onValueChange={setEffort}
                >
                  {["Low", "Medium", "High"].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </Select>
              </>
            }
            wideOptions={
              <Select
                aria-label="选择演示执行位置"
                size="small"
                value={location}
                onValueChange={setLocation}
              >
                <option value="Local">Local</option>
                <option value="Worktree">Worktree</option>
              </Select>
            }
            trailing={
              demo.busy ? (
                <Button
                  size="icon"
                  variant="primary"
                  aria-label="停止当前演示"
                  onClick={demo.stop}
                >
                  <Square
                    aria-hidden="true"
                    width={12}
                    height={12}
                    fill="currentColor"
                  />
                </Button>
              ) : (
                <Button
                  size="icon"
                  variant="primary"
                  type="submit"
                  aria-label="发送演示消息"
                  disabled={!canSend}
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
              )
            }
            footerContext={
              <>
                <GitBranch aria-hidden="true" />
                <span>
                  main ·{" "}
                  {location === "Worktree"
                    ? "/workspace/chat-ui-worktree"
                    : "/workspace/chat-ui"}
                </span>
              </>
            }
            footer="本地演示 · 不连接模型、不执行命令"
          />
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            aria-label="选择本地附件"
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              if (files.length) {
                const added = files.map((file) => {
                  const { image, previewError } = imageForFile(file);
                  return {
                    id: `attachment-${++sequence.current}`,
                    name: file.name,
                    detail: previewError
                      ? "图片预览不可用 · 仅本地"
                      : `${formatBytes(file.size, "zh-CN")} · 仅本地`,
                    image,
                  };
                });
                setAttachments((previous) => [...previous, ...added]);
              }
              event.currentTarget.value = "";
            }}
          />
        </ChatWorkspace>
      </ChatPage>
      <Dialog
        open={navigationOpen}
        onOpenChange={setNavigationOpen}
        title="会话导航"
        description="所有内容仅保留在当前页面内存，不读取或修改真实项目。"
      >
        <ChatSessionNavigation
          items={[
            {
              id: "current",
              title,
              description: `当前会话 · ${history.length + 1} 轮`,
              current: true,
            },
          ]}
          onSelect={() => setNavigationOpen(false)}
          createLabel="重置本地示例会话"
          onCreate={() => {
            setHistory([]);
            setPrompt(initialPrompt);
            setSentAttachments([]);
            setDraft("");
            setAttachments([]);
            select("complete");
            setNavigationOpen(false);
          }}
        />
      </Dialog>
    </section>
  );
}
