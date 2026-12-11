import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { chatHistoryDefaults } from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import { useChatDemoWorkspace } from "./chat-demo-workspace";
import {
  restoreChatPreview,
  snapshotChatPreview,
  useChatPreviewStorage,
} from "./chat-preview-store";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("round trips drafts and queued messages without saving blob URLs or resuming work", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() =>
    useChatDemoWorkspace("测试聊天", "replay", 1),
  );
  const image = {
    id: "private-image",
    name: "local.png",
    image: { src: "blob:http://localhost/secret", alt: "local.png" },
  };
  act(() => result.current.setAttachments(() => [image]));
  act(() => result.current.setDraft("一条待发送的消息"));
  act(() => result.current.submit());
  act(() => result.current.setDraft("保留的新草稿"));
  act(() => result.current.setAttachments(() => [...chatAttachmentExamples]));
  const { state } = result.current;
  const preferences = { ...chatHistoryDefaults, grouping: "list" as const };
  const serialized = JSON.stringify(snapshotChatPreview(state, preferences));
  expect(serialized).not.toContain("blob:");
  expect(serialized).not.toContain('"image"');
  const restored = restoreChatPreview(JSON.parse(serialized));
  expect(restored.preferences.grouping).toBe("list");
  const conversation = restored.workspace.sessions.find(
    ({ id }) => id === state.activeId,
  )!;
  expect(conversation.draft.text).toBe("保留的新草稿");
  expect(conversation.draft.attachments[0].image?.src).toBe(
    chatAttachmentExamples[0].image?.src,
  );
  expect(conversation.queue[0].text).toBe("一条待发送的消息");
  expect(conversation.queue[0].attachments[0]).toEqual({
    id: "private-image",
    name: "local.png",
  });
  expect(conversation.turns.at(-1)?.snapshot.scenario).toBe("stopped");
  expect(conversation.queuePaused).toBe(true);
  const loaded = renderHook(() =>
    useChatDemoWorkspace("unused", "complete", 1, restored.workspace),
  );
  act(() => vi.advanceTimersByTime(60_000));
  expect(loaded.result.current.session.queue).toHaveLength(1);
  expect(loaded.result.current.session.turns).toHaveLength(1);
  act(() => loaded.result.current.resumeQueue());
  expect(loaded.result.current.session.turns.at(-1)?.text).toBe(
    "一条待发送的消息",
  );
});

it("preserves archived conversations with their history and draft", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useChatDemoWorkspace("测试聊天", "complete", 1));
  const id = "keyboard-review";
  act(() => result.current.open(id));
  act(() => result.current.setDraft("保留这条草稿"));
  const saved = snapshotChatPreview(result.current.state, chatHistoryDefaults);
  const sessions = saved.workspace.sessions.map((chat) =>
    chat.id === id ? { ...chat, archived: true } : chat,
  );
  const restored = restoreChatPreview({ ...saved, workspace: { ...saved.workspace, sessions } });
  const loaded = renderHook(() => useChatDemoWorkspace("unused", "complete", 1, restored.workspace));
  expect(loaded.result.current.chats.map((chat) => chat.id)).toContain(id);
  const { session } = loaded.result.current;
  expect(session.id).toBe(id);
  expect(session.archived).toBe(true);
  expect(session.turns).toEqual(sessions.find((chat) => chat.id === id)?.turns);
  expect(session.draft.text).toBe("保留这条草稿");
  act(() => loaded.result.current.setDraft("可以接着编辑"));
  expect(loaded.result.current.session.draft.text).toBe("可以接着编辑");
});

it("prunes retired new-api samples while preserving unrelated user chats", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() => useChatDemoWorkspace("测试聊天", "complete", 1));
  const saved = snapshotChatPreview(result.current.state, chatHistoryDefaults);
  const current = saved.workspace.sessions.find((chat) => chat.id === saved.workspace.activeId)!;
  const projectId = "new-api";
  const retired = ["request-plugin", "stream-disconnect", "compression-limit", "scheduled-route-audit"];
  const samples = retired.map((id) => ({
    ...current,
    id,
    projectId,
    turns: [{ ...current.turns[0], id: `${id}-seed` }],
  }));
  const workspace = {
    ...saved.workspace,
    activeId: samples[0].id,
    projects: [...saved.workspace.projects, { id: projectId, title: projectId }],
    sessions: [
      ...saved.workspace.sessions,
      ...samples.map((sample, index) =>
        index === 1
          ? { ...sample, draft: { text: "样例曾被打开过", attachments: [] } }
          : sample,
      ),
    ],
  };
  const restored = restoreChatPreview({ ...saved, workspace }).workspace;
  expect(restored.projects).toEqual(saved.workspace.projects);
  expect(restored.sessions.map((chat) => chat.id)).toEqual(saved.workspace.sessions.map((chat) => chat.id));
  expect(restored.sessions.some((chat) => chat.id === restored.activeId)).toBe(true);

  const onlySamples = restoreChatPreview({ ...saved, workspace: { ...workspace, sessions: samples } }).workspace;
  expect(onlySamples.sessions).toEqual([
    expect.objectContaining({ id: onlySamples.activeId, transient: true, turns: [] }),
  ]);

  const ownChat = { ...current, id: "chat-97", projectId, title: "我新建的聊天" };
  const withUserChats = restoreChatPreview({
    ...saved,
    workspace: {
      ...workspace,
      activeId: ownChat.id,
      sessions: [...saved.workspace.sessions, ownChat],
    },
  }).workspace;
  expect(withUserChats.projects).toContainEqual({ id: projectId, title: projectId });
  expect(withUserChats.sessions.filter((chat) => chat.projectId === projectId)).toEqual([ownChat]);
  expect(withUserChats.activeId).toBe(ownChat.id);
});it("adds one recoverable archived sample to legacy previews", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() =>
    useChatDemoWorkspace("测试聊天", "complete", 1),
  );
  const saved = snapshotChatPreview(result.current.state, chatHistoryDefaults);
  const legacy = {
    ...saved,
    sampleRevision: undefined,
    preferences: { ...chatHistoryDefaults, activity: true, grouping: "list" as const },
    workspace: {
      ...saved.workspace,
      sessions: saved.workspace.sessions.filter(
        (chat) => !chat.archived && chat.id !== "archived-login-flow",
      ),
    },
  };
  const restored = restoreChatPreview(legacy);
  const archived = restored.workspace.sessions.find(
    (chat) => chat.id === "archived-login-flow",
  );
  expect(archived).toEqual(
    expect.objectContaining({
      title: "已归档会话示例",
      archived: true,
    }),
  );
  expect(restored.sampleRevision).toBe(3);
  expect(restored.preferences).toMatchObject({ activity: false, grouping: "project" });
  const restoredAgain = restoreChatPreview(restored);
  expect(
    restoredAgain.workspace.sessions.filter(
      (chat) => chat.id === "archived-login-flow",
    ),
  ).toHaveLength(1);
});

it("migrates retired demo copy from saved chat labels and attachments", () => {
  vi.useFakeTimers();
  const { result } = renderHook(() =>
    useChatDemoWorkspace("测试聊天", "complete", 1),
  );
  const saved = snapshotChatPreview(result.current.state, chatHistoryDefaults);
  const session = saved.workspace.sessions[0];
  const restored = restoreChatPreview({
    ...saved,
    workspace: {
      ...saved.workspace,
      projects: saved.workspace.projects.map((project) =>
        project.id === "docs"
          ? { ...project, connection: "示例远程连接" }
          : project,
      ),
      sessions: saved.workspace.sessions.map((chat) =>
        chat.id === session.id
          ? {
              ...chat,
              title: "本地演示",
              description: "已结束的历史会话，用于演示已归档分组和恢复入口。",
              draft: {
                ...chat.draft,
                attachments: [
                  { id: "legacy-file", name: "notes.txt", detail: "12 B · 仅本地" },
                ],
              },
            }
          : chat,
      ),
    },
  });
  const migrated = restored.workspace.sessions.find(
    (chat) => chat.id === session.id,
  );
  expect(migrated).toMatchObject({
    title: "当前任务",
    description: "已结束的历史会话，可在归档中恢复。",
  });
  expect(migrated?.draft.attachments[0]?.detail).toBe("12 B");
  expect(
    restored.workspace.projects.find((project) => project.id === "docs")
      ?.connection,
  ).toBe("远程连接");

  const legacyNames = restoreChatPreview({
    ...saved,
    sampleRevision: 2,
    workspace: {
      ...saved.workspace,
      projects: [
        { id: "legacy-proj-a", title: "legacy-proj-a", connection: "本机" },
        { id: "legacy-proj-b", title: "legacy-proj-b", connection: "远程连接" },
      ],
      sessions: [
        {
          ...session,
          id: "release-agent-build",
          projectId: "legacy-proj-a",
          title: "旧项目任务标题 A",
        },
        {
          ...session,
          id: "archived-login-flow",
          projectId: "legacy-proj-b",
          title: "旧项目归档标题 B",
          archived: true,
        },
        {
          ...session,
          id: "custom-user-chat",
          projectId: "legacy-proj-a",
          title: "我的自定义会话",
        },
      ],
    },
  });
  expect(legacyNames.sampleRevision).toBe(3);
  expect(legacyNames.workspace.projects.map((p) => p.title)).toEqual([
    "web",
    "docs",
  ]);
  expect(
    legacyNames.workspace.sessions.map((s) => [s.projectId, s.title]),
  ).toEqual([
    ["web", "构建流水线排查示例"],
    ["docs", "已归档会话示例"],
    ["web", "我的自定义会话"],
  ]);
});

it("fails back to memory if the browser refuses local storage", async () => {
  vi.stubGlobal("indexedDB", {
    open: () => {
      throw new Error("blocked");
    },
  });
  const { result } = renderHook(() => useChatPreviewStorage(true));
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(result.current.store).toBeNull();
  expect(result.current.error).toContain("仅保留在内存中");
});
