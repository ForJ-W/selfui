import { useEffect, useState } from "react";
import type {
  ChatAttachment,
  ChatHistoryPreferences,
} from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { getChatDemo, stopChatDemo } from "./chat-demo";
import {
  createArchivedChatPreviewSample,
  removeRetiredChatPreviewSamples,
  type DemoWorkspace,
} from "./chat-demo-workspace";

export type SavedChatPreview = {
  workspace: DemoWorkspace;
  preferences: ChatHistoryPreferences;
  /** Version of optional Lab-only content migrations. */
  sampleRevision?: 1 | 2;
};

// The preview persists text and attachment names, never user-selected file bytes or blob URLs.
// A reload must not silently resume any unfinished work or dispatch a queued message.
export function snapshotChatPreview(
  workspace: DemoWorkspace,
  preferences: ChatHistoryPreferences,
): SavedChatPreview {
  const sanitize = (attachments: readonly ChatAttachment[]): ChatAttachment[] =>
    attachments.map(({ id, name, detail }) => ({ id, name, detail }));
  return {
    preferences,
    sampleRevision: 2,
    workspace: {
      ...workspace,
      sessions: workspace.sessions.map((chat) => ({
        ...chat,
        queueEditingId: undefined,
        draft: { ...chat.draft, attachments: sanitize(chat.draft.attachments) },
        queuePaused: chat.queue.length > 0,
        queue: chat.queue.map((message) => ({
          ...message,
          attachments: sanitize(message.attachments),
        })),
        turns: chat.turns.map((turn) => {
          const paused = getChatDemo(turn.snapshot).busy;
          const snapshot = paused
            ? {
                ...stopChatDemo(turn.snapshot),
                elapsedMs: Math.floor(turn.snapshot.elapsedMs / 500) * 500,
              }
            : turn.snapshot;
          return {
            ...turn,
            snapshot,
            attachments: sanitize(turn.attachments),
            steers: turn.steers.map((message) => ({
              ...message,
              attachments: sanitize(message.attachments),
            })),
          };
        }),
      })),
    },
  };
}

// Older snapshots may predate archive and project-grouping defaults; read them compatibly.
type StoredChatPreview = SavedChatPreview;

export function restoreChatPreview(saved: StoredChatPreview): SavedChatPreview {
  const restore = (attachments: readonly ChatAttachment[]) =>
    attachments.map((item) => {
      const attachment =
        chatAttachmentExamples.find(
          ({ id, name }) => id === item.id && name === item.name,
        ) ?? item;
      return {
        ...attachment,
        detail: attachment.detail?.replace(/ · 仅本地$/, ""),
      };
    });
  const workspace = removeRetiredChatPreviewSamples({
    ...saved.workspace,
    projects: saved.workspace.projects.map((project) =>
      project.connection === "示例远程连接"
        ? { ...project, connection: "远程连接" }
        : project,
    ),
    sessions: saved.workspace.sessions.map(
      (chat) => ({
        ...chat,
        title: chat.title === "本地演示" ? "当前任务" : chat.title,
        description:
          chat.description === "已结束的历史会话，用于演示已归档分组和恢复入口。"
            ? "已结束的历史会话，可在归档中恢复。"
            : chat.description,
        settings: {
          ...chat.settings,
          permissions:
            (chat.settings.permissions as string) === "session"
              ? "full-access"
              : chat.settings.permissions,
        },
        draft: { ...chat.draft, attachments: restore(chat.draft.attachments) },
        queue: chat.queue.map((message) => ({
          ...message,
          attachments: restore(message.attachments),
        })),
        turns: chat.turns.map((turn) => ({
          ...turn,
          attachments: restore(turn.attachments),
          steers: turn.steers.map((message) => ({
            ...message,
            attachments: restore(message.attachments),
          })),
        })),
      }),
    ),
  });
  const savedRevision = saved.sampleRevision ?? 0;
  const needsArchivedSample =
    savedRevision < 1 &&
    !workspace.sessions.some(
      (chat) => chat.archived || chat.id === "archived-login-flow",
    );
  const archivedSample = needsArchivedSample
    ? createArchivedChatPreviewSample()
    : undefined;
  return {
    ...saved,
    sampleRevision: 2,
    preferences:
      savedRevision < 2
        ? { ...saved.preferences, activity: false, grouping: "project" }
        : saved.preferences,
    workspace: {
      ...workspace,
      sessions: archivedSample
        ? [...workspace.sessions, archivedSample]
        : workspace.sessions,
    },
  };
}

type RecordV1 = { revision: number; data: StoredChatPreview };
type ChatStore = {
  initial: SavedChatPreview | undefined;
  write: (data: SavedChatPreview) => Promise<void>;
  close: () => void;
};
const databaseName = "selfui-lab-chat-v1";
const storeName = "preview";
const key = "workspace";

function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function openStorage(): Promise<ChatStore> {
  const request = indexedDB.open(databaseName, 1);
  let abandoned = false;
  const connection = await new Promise<IDBDatabase>((resolve, reject) => {
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => {
      if (abandoned) request.result.close();
      else resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      abandoned = true;
      reject(new Error("本地聊天存储被其他预览占用。"));
    };
  });
  try {
    const record = await read<RecordV1 | undefined>(
      connection
        .transaction(storeName, "readonly")
        .objectStore(storeName)
        .get(key),
    );
    let revision = record?.revision ?? 0;
    let writes = Promise.resolve();
    connection.onversionchange = () => connection.close();
    return {
      initial: record && restoreChatPreview(record.data),
      write: (data) => {
        writes = writes.then(
          () =>
            new Promise<void>((resolve, reject) => {
              const tx = connection.transaction(storeName, "readwrite");
              const store = tx.objectStore(storeName);
              const current = store.get(key);
              let conflict = false;
              current.onsuccess = () => {
                if ((current.result?.revision ?? 0) !== revision) {
                  conflict = true;
                  tx.abort();
                  return;
                }
                store.put(
                  { revision: revision + 1, data } satisfies RecordV1,
                  key,
                );
              };
              tx.oncomplete = () => {
                revision++;
                resolve();
              };
              tx.onabort = () =>
                reject(
                  new Error(
                    conflict
                      ? "另一个预览已更新本地聊天数据。此窗口不会覆盖它，请刷新以加载已保存记录。"
                      : "无法保存本地聊天数据；本窗口的改动仅保留在内存中。",
                  ),
                );
            }),
        );
        return writes;
      },
      close: () => connection.close(),
    };
  } catch (error) {
    connection.close();
    throw error;
  }
}

/** The standalone Lab iframe is optional storage. Component consumers own their own persistence. */
export function useChatPreviewStorage(enabled: boolean) {
  const [store, setStore] = useState<ChatStore | null | undefined>(undefined);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!enabled || typeof indexedDB === "undefined") return;
    let active = true;
    let opened: ChatStore | undefined;
    void openStorage().then(
      (result) => {
        if (active) {
          opened = result;
          setStore(result);
        } else result.close();
      },
      () => {
        if (active) {
          setStore(null);
          setError("无法读取本地聊天数据；本窗口的改动仅保留在内存中。");
        }
      },
    );
    return () => {
      active = false;
      opened?.close();
    };
  }, [enabled]);
  return {
    ready: !enabled || typeof indexedDB === "undefined" || store !== undefined,
    store,
    error,
    setError,
  };
}
