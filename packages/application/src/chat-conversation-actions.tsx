import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  Button,
  ConfirmDialog,
  Dialog,
  Input,
  copyText,
  type ActionMenuItem,
} from "@selfui/core";
import {
  AppWindow,
  Archive,
  ArchiveRestore,
  Check,
  Clipboard,
  EyeOff,
  Folder,
  GitFork,
  Pencil,
  Pin,
  PinOff,
  Trash2,
  X,
} from "lucide-react";

export type ChatConversation = {
  id: string;
  title: string;
  description?: string;
  searchText?: string;
  projectId?: string;
  connection?: string;
  createdAt?: number;
  updatedAt?: number;
  manualOrder?: number;
  pinOrder?: number;
  unread?: boolean;
  pinned?: boolean;
  scheduled?: boolean;
  /** Temporary chats are intentionally outside the durable history view. */
  temporary?: boolean;
  archived?: boolean;
  archivedAt?: number;
  status?: "running" | "waiting" | "error";
};

export type ChatConversationProject = {
  id: string;
  title: string;
  connection?: string;
};
type Change = void | Promise<void>;

/** Commands are opt-in. A host must perform and authorize each change and publish the resulting data. */
export type ChatConversationCommands = {
  rename?: (id: string, title: string) => Change;
  fork?: (id: string) => Change;
  pin?: (id: string, pinned: boolean) => Change;
  setUnread?: (ids: readonly string[], unread: boolean) => Change;
  setArchived?: (ids: readonly string[], archived: boolean) => Change;
  openInNewWindow?: (id: string) => Change;
  delete?: (ids: readonly string[]) => Change;
  move?: (id: string, projectId: string | undefined) => Change;
  reorder?: (
    sourceId: string,
    targetId: string,
    scope: "pinned" | "manual",
  ) => Change;
};

type Intent =
  | { type: "rename"; id: string }
  | { type: "delete"; ids: readonly string[] };

/** Share the same commands and confirmation UI between a row and a chat header. */
export function useChatConversationActions({
  conversations,
  projects = [],
  commands,
  canFork,
  clipboard,
}: {
  conversations: readonly ChatConversation[];
  projects?: readonly ChatConversationProject[];
  commands: ChatConversationCommands;
  canFork?: (chat: ChatConversation) => boolean;
  clipboard?: { copyId?: boolean; getTranscript?: (chat: ChatConversation) => string };
}) {
  const [intent, setIntent] = useState<Intent | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    text: string;
    error?: boolean;
  }>();
  useEffect(() => {
    // Don't time-limit a commit error.
    if (!feedback || feedback.error) return;
    const timer = setTimeout(() => setFeedback(undefined), 3800);
    return () => clearTimeout(timer);
  }, [feedback]);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const close = () => {
    setIntent(null);
    setError("");
  };
  const execute = async (task: () => Change) => {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    try {
      await task();
      return true;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  const run = (task: () => Change, text?: string) => {
    void execute(task).then(
      (done) => {
        if (done) setFeedback(text ? { text } : undefined);
      },
      (cause) => setFeedback({ error: true, text: errorText(cause) }),
    );
  };
  const rename = (id: string) => {
    const original = conversations.find((chat) => chat.id === id);
    if (!original || !commands.rename || pending.current) return;
    setError("");
    setTitle(original.title);
    setIntent({ type: "rename", id });
  };
  const remove = (ids: readonly string[]) => {
    if (commands.delete && ids.length && !pending.current)
      setIntent({ type: "delete", ids: [...new Set(ids)] });
  };
  const setArchived = (ids: readonly string[], archived: boolean) => {
    if (!commands.setArchived || !ids.length || pending.current) return;
    run(
      () => commands.setArchived!([...new Set(ids)], archived),
      archived ? `已归档 ${ids.length} 个聊天` : `已恢复 ${ids.length} 个聊天`,
    );
  };
  const itemsFor = (chat: ChatConversation): ActionMenuItem[] => {
    const disabled = busy;
    const items: ActionMenuItem[] = [];
    if (!chat.archived && commands.pin)
      items.push({
        label: chat.pinned ? "取消置顶" : "置顶聊天",
        icon: chat.pinned ? (
          <PinOff aria-hidden="true" />
        ) : (
          <Pin aria-hidden="true" />
        ),
        disabled,
        onSelect: () => run(() => commands.pin!(chat.id, !chat.pinned)),
      });
    if (!chat.archived && commands.setUnread)
      items.push({
        label: chat.unread ? "标为已读" : "标为未读",
        icon: chat.unread ? (
          <Check aria-hidden="true" />
        ) : (
          <EyeOff aria-hidden="true" />
        ),
        disabled,
        onSelect: () => run(() => commands.setUnread!([chat.id], !chat.unread)),
      });
    if (!chat.archived && commands.rename)
      items.push({
        label: "重命名聊天",
        icon: <Pencil aria-hidden="true" />,
        disabled,
        onSelect: () => rename(chat.id),
      });
    if (
      !chat.archived &&
      commands.move &&
      (projects.some((project) => project.id !== chat.projectId) ||
        chat.projectId)
    ) {
      items.push({
        kind: "submenu",
        label: "移至项目",
        icon: <Folder aria-hidden="true" />,
        disabled,
        items: [
          ...projects
            .filter((project) => project.id !== chat.projectId)
            .map((project) => ({
              label: project.title,
              onSelect: () => run(() => commands.move!(chat.id, project.id)),
            })),
          ...(chat.projectId
            ? [
                {
                  label: "移出项目",
                  onSelect: () => run(() => commands.move!(chat.id, undefined)),
                },
              ]
            : []),
        ],
      });
    }
    if (commands.setArchived && chat.archived)
      items.push({
        label: "恢复聊天",
        icon: <ArchiveRestore aria-hidden="true" />,
        disabled,
        onSelect: () => setArchived([chat.id], false),
      });
    else if (commands.setArchived && !chat.temporary)
      items.push({
        label: "归档聊天",
        icon: <Archive aria-hidden="true" />,
        disabled,
        onSelect: () => setArchived([chat.id], true),
      });
    if (commands.delete)
      items.push({
        label: "永久删除",
        icon: <Trash2 aria-hidden="true" />,
        disabled,
        danger: true,
        onSelect: () => remove([chat.id]),
      });
    const shortcuts: ActionMenuItem[] = [];
    const fork = commands.fork;
    if (!chat.archived && fork && (canFork?.(chat) ?? true))
      shortcuts.push({
        label: "分支聊天",
        icon: <GitFork aria-hidden="true" />,
        disabled,
        onSelect: () => run(() => fork(chat.id)),
      });
    if (commands.openInNewWindow)
      shortcuts.push({
        label: "在新窗口打开",
        icon: <AppWindow aria-hidden="true" />,
        disabled,
        onSelect: () => run(() => commands.openInNewWindow!(chat.id)),
      });
    const copyItems: ActionMenuItem[] = [];
    if (clipboard?.copyId)
      copyItems.push({
        label: "复制聊天 ID",
        onSelect: () => run(() => copyText(chat.id), "已复制聊天 ID"),
      });
    const getTranscript = clipboard?.getTranscript;
    if (getTranscript)
      copyItems.push({
        label: "复制为 Markdown",
        onSelect: () => run(() => copyText(getTranscript(chat)), "已复制聊天内容"),
      });
    if (copyItems.length)
      shortcuts.push({
        kind: "submenu",
        label: "复制",
        icon: <Clipboard aria-hidden="true" />,
        disabled,
        items: copyItems,
      });
    if (shortcuts.length && items.length) shortcuts.push({ kind: "separator" });
    return [...shortcuts, ...items];
  };

  const renameChat =
    intent?.type === "rename"
      ? conversations.find((chat) => chat.id === intent.id)
      : undefined;
  const selected = intent?.type === "delete" ? intent : null;
  const targetChats = selected
    ? conversations.filter((chat) => selected.ids.includes(chat.id))
    : [];
  const renameForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newTitle = title.trim();
    if (!newTitle || !renameChat || !commands.rename) return;
    setError("");
    try {
      if (await execute(() => commands.rename!(renameChat.id, newTitle)))
        close();
    } catch (cause) {
      setError(errorText(cause));
    }
  };
  const dialogs = (
    <>
      <Dialog
        open={Boolean(renameChat)}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title="重命名聊天"
        description="使用简短、容易辨认的标题。"
        busy={busy}
        initialFocus={titleInput}
      >
        <form className="sf-chat-dialog-form" onSubmit={renameForm}>
          <label htmlFor={fieldId}>聊天标题</label>
          <Input
            id={fieldId}
            ref={titleInput}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={180}
            disabled={busy}
          />
          {error && <p role="alert">{error}</p>}
          <div className="sf-chat-dialog-actions">
            <Button disabled={busy} onClick={close}>
              取消
            </Button>
            <Button
              variant="primary"
              type="submit"
              busy={busy}
              disabled={!title.trim() || title.trim() === renameChat?.title}
            >
              保存
            </Button>
          </div>
        </form>
      </Dialog>
      <ConfirmDialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title="永久删除聊天？"
        description={`将永久删除 ${targetChats.length} 个聊天及其消息，无法撤销。`}
        confirmLabel="删除"
        danger
        onConfirm={async () => {
          if (!selected || !targetChats.length || !commands.delete) return;
          const ids = targetChats.map((chat) => chat.id);
          if (await execute(() => commands.delete!(ids))) {
            setFeedback({ text: `已删除 ${ids.length} 个聊天` });
          }
        }}
      />
    </>
  );
  const status = feedback && (
    <div className="sf-chat-history-feedback">
      <span role={feedback.error ? "alert" : "status"}>{feedback.text}</span>
      <Button
        className="sf-chat-history-feedback-close"
        size="icon"
        variant="ghost"
        aria-label="关闭操作提示"
        onClick={() => setFeedback(undefined)}
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
  return {
    commands,
    busy,
    itemsFor,
    rename,
    remove,
    setArchived,
    run,
    report: (text: string) => setFeedback({ text }),
    dialogs,
    status,
  };
}

function errorText(error: unknown) {
  return error instanceof Error && error.message
    ? error.message
    : "操作失败，请重试。";
}

export type ChatConversationActions = ReturnType<
  typeof useChatConversationActions
>;
