import { useCallback, useEffect, useState } from "react";
import type {
  ChatAttachment,
  ChatComposerReference,
  ChatConversation,
  ChatConversationCommands,
  ChatConversationProject,
  ChatSubmitMode,
} from "@selfui/application";
import { chatAttachmentExamples } from "../../../fixtures/chat-attachments";
import {
  advanceChatDemo,
  demoTickMs,
  getChatDemo,
  initialPrompt,
  startChatDemo,
  stopChatDemo,
  type ChatDemoSnapshot,
  type ChatScenario,
} from "./chat-demo";

export type DemoPermissionMode = "ask" | "approve" | "full-access";

export type DemoChatSettings = {
  model: string;
  effort: string;
  location: "Local" | "Worktree";
  permissions: DemoPermissionMode;
  plan: boolean;
  speed: "Standard" | "Fast" | "Ultrafast";
};
const defaultSettings: DemoChatSettings = {
  model: "SelfUI",
  effort: "High",
  location: "Local",
  permissions: "ask",
  plan: false,
  speed: "Standard",
};
type DemoDraft = {
  text: string;
  attachments: ChatAttachment[];
  conversationReferences?: ChatComposerReference[];
};
const emptyDraft = (): DemoDraft => ({
  text: "",
  attachments: [],
  conversationReferences: [],
});
type DemoMessage = DemoDraft & {
  id: string;
  settings: DemoChatSettings;
  createdAt?: number;
};
export type DemoTurn = DemoMessage & {
  snapshot: ChatDemoSnapshot;
  revision: number;
  steers: DemoMessage[];
  planOnly?: boolean;
};
export type DemoSession = ChatConversation & {
  draft: DemoDraft;
  turns: DemoTurn[];
  queue: DemoMessage[];
  queuePaused: boolean;
  queueEditingId?: string;
  queueFollowUps: boolean;
  settings: DemoChatSettings;
  transient?: boolean;
};
type DemoSeed = ChatConversation & { prompt: string; scenario: ChatScenario };

function createDemoSeeds(
  currentTitle: string,
  currentScenario: ChatScenario,
): DemoSeed[] {
  return [
    {
      id: "release-agent-build",
      title: "构建流水线排查示例",
      description:
        "演示如何排查构建环境与依赖校验失败的日志输出。",
      scenario: "replay",
      prompt:
        "排查示例项目的构建失败日志，并核对依赖校验步骤。",
      projectId: "web",
      unread: true,
    },
    {
      id: "current",
      title: currentTitle,
      description:
        "演示多行输入框切换布局、草稿保留与附件状态。",
      scenario: currentScenario,
      prompt: initialPrompt,
      projectId: "web",
      pinned: true,
    },
    {
      id: "keyboard-review",
      title: "键盘焦点顺序检查",
      description:
        "核对抽屉打开、Escape 关闭以及选中会话后的焦点恢复。",
      scenario: "rich",
      prompt:
        "检查示例会话侧栏的键盘焦点顺序，确认选中项与新建会话互不干扰。",
      projectId: "web",
    },
    {
      id: "mobile-navigation",
      title: "窄屏会话抽屉适配",
      description: "窄屏下用左侧抽屉承载示例会话列表，并保留草稿与附件状态。",
      scenario: "files",
      prompt:
        "检查示例聊天页在窄屏下的左侧抽屉交互，确保保留草稿与附件状态。",
      projectId: "web",
    },
    {
      id: "release-notes",
      title: "版本变更说明草稿",
      description: "汇总示例组件的界面与交互调整，按影响范围整理变更说明。",
      scenario: "complete",
      prompt:
        "汇总示例项目的近期改动，按影响范围整理一份版本变更说明。",
      projectId: "web",
    },
    {
      id: "object-storage-cleanup",
      title: "文档站资源清单核对",
      description:
        "核对示例文档站点的静态资源引用与未使用文件清单。",
      scenario: "files",
      prompt:
        "核对示例文档站点的静态资源清单，整理未被引用的示例文件。",
      projectId: "docs",
    },
    {
      id: "login-error",
      title: "表单校验状态演示",
      description:
        "演示登录表单提交失败时的错误提示与重试恢复流程。",
      scenario: "rich",
      prompt:
        "排查示例登录表单的校验状态提示，确认重试后可正常恢复。",
      projectId: "docs",
    },
    {
      id: "chat-notes",
      title: "日常会话记录示例",
      description: "演示未归属到具体项目的独立会话记录。",
      scenario: "complete",
      prompt: "整理这份独立示例会话的待办事项与验证清单。",
    },
    {
      id: "archived-login-flow",
      title: "已归档会话示例",
      description: "已结束的历史示例会话，可在归档分组中恢复。",
      scenario: "complete",
      prompt: "回顾这份已归档示例会话的处理结论并保留记录。",
      projectId: "docs",
      archived: true,
    },
  ];
}

const demoProjects: ChatConversationProject[] = [
  { id: "web", title: "web", connection: "本机" },
  { id: "docs", title: "docs", connection: "远程连接" },
];

export type DemoWorkspace = {
  sessions: DemoSession[];
  projects: ChatConversationProject[];
  activeId: string;
  sequence: number;
};
const newSession = (
  id: string,
  time: number,
  projectId?: string,
  options: { temporary?: boolean } = {},
): DemoSession => ({
  id,
  projectId,
  title: options.temporary ? "临时聊天" : "新会话",
  transient: true,
  createdAt: time,
  updatedAt: time,
  draft: emptyDraft(),
  turns: [],
  queue: [],
  queuePaused: false,
  queueFollowUps: true,
  settings: { ...defaultSettings },
  ...options,
});
function seed(title: string, initialScenario: ChatScenario): DemoWorkspace {
  const now = Date.now();
  const yesterday = new Date(now);
  yesterday.setHours(12, 0, 0, 0);
  yesterday.setDate(yesterday.getDate() - 1);
  const sessions = createDemoSeeds(title, initialScenario).map(
    ({ prompt, scenario, ...chat }, index): DemoSession => {
      const time =
        index > 4 ? yesterday.getTime() - index * 60_000 : now - index * 100;
      return {
        ...newSession(chat.id, time, chat.projectId),
        ...chat,
        transient: false,
        unread: chat.id !== "current" && chat.unread,
        createdAt: time - (index % 3) * 86_400_000,
        archivedAt: chat.archived ? time - 60_000 : undefined,
        manualOrder: index,
        pinOrder: chat.id === "current" ? 0 : index + 1,
        draft: {
          ...emptyDraft(),
          attachments: scenario === "files" ? [...chatAttachmentExamples] : [],
        },
        turns: scenario === "empty" ? [] : [
          {
            id: `${chat.id}-seed`,
            text: prompt,
            attachments: [],
            conversationReferences: [],
            settings: defaultSettings,
            createdAt: time,
            snapshot: startChatDemo(scenario),
            planOnly: scenario === "plan",
            revision: 0,
            steers: [],
          },
        ],
      };
    },
  );
  return { sessions, projects: demoProjects, activeId: "current", sequence: 0 };
}

/** One-time demo migration for previews saved before the archived sample existed. */
export function createArchivedChatPreviewSample(): DemoSession | undefined {
  return seed("", "complete").sessions.find(
    (chat) => chat.id === "archived-login-flow",
  );
}

/** Built-in project and session seeds for migrating legacy demo workspaces. */
export function getBuiltInChatPreviewSamples(): {
  projects: readonly ChatConversationProject[];
  sessions: readonly DemoSession[];
} {
  const { projects, sessions } = seed("多行输入布局示例", "complete");
  return { projects, sessions };
}

export const latestTurn = (session: DemoSession) => session.turns.at(-1);
const phase = (session: DemoSession) => {
  const last = latestTurn(session);
  return last && getChatDemo(last.snapshot);
};
const isBusy = (session: DemoSession) => Boolean(phase(session)?.busy);
const canSteer = (session: DemoSession) =>
  isBusy(session) && phase(session)?.view !== "approval";
export function demoSubmitMode(session: DemoSession): ChatSubmitMode {
  const busy = isBusy(session);
  if (session.queue.length && (session.queuePaused || !busy)) return "queue";
  if (!busy) return "send";
  return session.queueFollowUps || !canSteer(session) ? "queue" : "steer";
}
const editLast = (
  session: DemoSession,
  update: (turn: DemoTurn) => DemoTurn,
): DemoSession => {
  const last = latestTurn(session);
  if (!last) return session;
  const next = update(last);
  return next === last
    ? session
    : { ...session, turns: [...session.turns.slice(0, -1), next] };
};
function appendTurn(
  session: DemoSession,
  message: DemoMessage,
  time: number,
): DemoSession {
  const { text, attachments, settings } = message;
  if (!text && !attachments.length) return session;
  const title = Array.from(text.replace(/\s+/g, " "));
  return {
    ...session,
    transient: false,
    title: session.transient
      ? title.length
        ? `${title.slice(0, 36).join("")}${title.length > 36 ? "…" : ""}`
        : attachments[0].name
      : session.title,
    description: session.transient
      ? text || attachments[0].name
      : session.description,
    updatedAt: time,
    unread: false,
    turns: [
      ...session.turns,
      {
        ...message,
        steers: [],
        revision: 0,
        planOnly: settings.plan,
        snapshot: startChatDemo(settings.plan ? "complete" : "replay"),
      },
    ],
  };
}
function dequeue(session: DemoSession, time: number) {
  if (
    !session.queue.length ||
    session.queuePaused ||
    session.queue[0].id === session.queueEditingId ||
    isBusy(session)
  )
    return session;
  return appendTurn(
    { ...session, queue: session.queue.slice(1) },
    session.queue[0],
    time,
  );
}
function tick(state: DemoWorkspace, time: number): DemoWorkspace {
  let changed = false;
  const sessions = state.sessions.map((session) => {
    const advanced = editLast(session, (turn) => {
      const snapshot = advanceChatDemo(turn.snapshot);
      return snapshot === turn.snapshot ? turn : { ...turn, snapshot };
    });
    const finished =
      advanced !== session && isBusy(session) && !isBusy(advanced);
    const next = dequeue(
      finished
        ? {
            ...advanced,
            updatedAt: time,
            unread: session.id !== state.activeId,
          }
        : advanced,
      time,
    );
    if (next !== session) changed = true;
    return next;
  });
  return changed ? { ...state, sessions } : state;
}
function afterRemoval(
  state: DemoWorkspace,
  sessions: DemoSession[],
  time: number,
  affected: readonly string[],
) {
  if (!affected.includes(state.activeId)) return { ...state, sessions };
  const remaining = [...sessions].sort(
    (a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0),
  );
  if (remaining.length) {
    const id = remaining[0].id;
    return {
      ...state,
      activeId: id,
      sessions: sessions.map((session) =>
        session.id === id ? { ...session, unread: false } : session,
      ),
    };
  }
  const id = `chat-${state.sequence + 1}`;
  return {
    ...state,
    sessions: [...sessions, newSession(id, time)],
    sequence: state.sequence + 1,
    activeId: id,
  };
}
const retiredSampleProject = "new-api";
const retiredSampleIds = new Set([
  "request-plugin",
  "stream-disconnect",
  "compression-limit",
  "scheduled-route-audit",
]);
const retiredSampleTitles = new Set(["排查 Codex 流式断连"]);

/** Drop known retired fixtures without touching unrelated user-created chats. */
export function removeRetiredChatPreviewSamples(
  state: DemoWorkspace,
): DemoWorkspace {
  const ids: string[] = [];
  const sessions = state.sessions.filter((chat) => {
    const isSample =
      retiredSampleIds.has(chat.id) ||
      (chat.projectId === retiredSampleProject &&
        retiredSampleTitles.has(chat.title));
    if (isSample) ids.push(chat.id);
    return !isSample;
  });
  const projects = sessions.some((chat) => chat.projectId === retiredSampleProject)
    ? state.projects
    : state.projects.filter((project) => project.id !== retiredSampleProject);
  return afterRemoval({ ...state, projects }, sessions, Date.now(), ids);
}
const prepared = (
  session: DemoSession,
  id: string,
  text = session.draft.text,
  createdAt = Date.now(),
): DemoMessage => ({
  id,
  text: text.trim(),
  attachments: session.draft.attachments,
  conversationReferences: session.draft.conversationReferences ?? [],
  settings: session.settings,
  createdAt,
});

/** The Lab host owns its data and runs only local, synthetic fixtures. No CLI or model is called. */
export function useChatDemoWorkspace(
  title: string,
  scenario: ChatScenario,
  speed: number,
  initial?: DemoWorkspace,
) {
  const [state, setState] = useState(() => initial ?? seed(title, scenario));
  const session = state.sessions.find(({ id }) => id === state.activeId)!;
  const ticking = state.sessions.some(
    (chat) =>
      (phase(chat)?.canPause && !phase(chat)?.paused) ||
      (!isBusy(chat) &&
        !chat.queuePaused &&
        chat.queue.length &&
        chat.queue[0].id !== chat.queueEditingId),
  );
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => {
      const now = Date.now();
      setState((current) => tick(current, now));
    }, demoTickMs / speed);
    return () => clearInterval(timer);
  }, [speed, ticking]);
  const editSessions = (update: (chat: DemoSession) => DemoSession) =>
    setState((current) => ({
      ...current,
      sessions: current.sessions.map(update),
    }));
  const editSession = (
    id: string,
    update: (chat: DemoSession) => DemoSession,
  ) => editSessions((chat) => (chat.id === id ? update(chat) : chat));
  const editActive = (update: (chat: DemoSession) => DemoSession) =>
    editSession(session.id, update);
  const setQueueEditing = useCallback(
    (id: string | null) =>
      setState((current) => ({
        ...current,
        sessions: current.sessions.map((chat) =>
          chat.id === session.id
            ? { ...chat, queueEditingId: id ?? undefined }
            : chat,
        ),
      })),
    [session.id],
  );
  const open = (id: string) =>
    setState((current) =>
      current.sessions.some((chat) => chat.id === id)
        ? {
            ...current,
            activeId: id,
            sessions: current.sessions.map((chat) =>
              chat.id === id ? { ...chat, unread: false } : chat,
            ),
          }
        : current,
    );
  const createTemporary = (projectId?: string) => {
    const time = Date.now();
    setState((current) => {
      const id = `temp-${current.sequence + 1}`;
      return {
        ...current,
        sessions: [
          ...current.sessions,
          newSession(id, time, projectId ?? session.projectId, {
            temporary: true,
          }),
        ],
        activeId: id,
        sequence: current.sequence + 1,
      };
    });
  };
  const create = (projectId?: string) => {
    const time = Date.now();
    setState((current) => {
      const draft = current.sessions.find((chat) => chat.transient);
      if (draft)
        return {
          ...current,
          activeId: draft.id,
          sessions:
            projectId === undefined
              ? current.sessions
              : current.sessions.map((chat) =>
                  chat.id === draft.id ? { ...chat, projectId } : chat,
                ),
        };
      const id = `chat-${current.sequence + 1}`;
      return {
        ...current,
        sessions: [
          ...current.sessions,
          newSession(id, time, projectId ?? session.projectId),
        ],
        activeId: id,
        sequence: current.sequence + 1,
      };
    });
  };
  const submit = (text?: string, implementation = false) => {
    const time = Date.now();
    setState((current) => {
      const chat = current.sessions.find((item) => item.id === session.id);
      if (!chat) return current;
      const sequence = current.sequence + 1;
      const id = `message-${sequence}`;
      const message = implementation
        ? {
            id,
            text: text!,
            attachments: [],
            conversationReferences: [],
            settings: { ...chat.settings, plan: false },
            createdAt: time,
          }
        : prepared(chat, id, text, time);
      if (
        !message.text &&
        !message.attachments.length &&
        !message.conversationReferences?.length
      )
        return current;
      const mode = demoSubmitMode(chat);
      if (implementation && mode !== "send") return current;
      const next = implementation
        ? { ...chat, settings: { ...chat.settings, plan: false } }
        : { ...chat, draft: emptyDraft() };
      const submitted =
        mode === "queue"
          ? { ...next, queue: [...next.queue, message] }
          : mode === "steer"
            ? editLast(next, (turn) => ({
                ...turn,
                steers: [...turn.steers, message],
              }))
            : appendTurn(next, message, time);
      return {
        ...current,
        sequence,
        sessions: current.sessions.map((item) =>
          item.id === chat.id ? submitted : item,
        ),
      };
    });
  };
  const stop = () =>
    editActive((chat) => {
      if (!isBusy(chat) || latestTurn(chat)?.id !== latestTurn(session)?.id)
        return chat;
      const next = editLast(chat, (turn) => ({
        ...turn,
        snapshot: stopChatDemo(turn.snapshot),
      }));
      return { ...next, queuePaused: next.queue.length > 0 };
    });
  const runAgain = (
    turnId: string,
    decision?: "allow-once" | "allow-session",
  ) =>
    editActive((chat) => {
      const last = latestTurn(chat);
      if (
        !last ||
        last.id !== turnId ||
        (isBusy(chat) && phase(chat)?.view !== "approval")
      )
        return chat;
      const settings =
        decision === "allow-session"
          ? { ...chat.settings, permissions: "full-access" as const }
          : chat.settings;
      return editLast({ ...chat, settings }, (turn) => ({
        ...turn,
        revision: turn.revision + 1,
        snapshot: startChatDemo("replay"),
        planOnly: false,
      }));
    });
  const deny = () =>
    editActive((chat) => {
      if (phase(chat)?.view !== "approval") return chat;
      const next = editLast(chat, (turn) => ({
        ...turn,
        revision: turn.revision + 1,
        snapshot: startChatDemo("denied"),
      }));
      return { ...next, queuePaused: next.queue.length > 0 };
    });
  const editTurn = (chatId: string, turnId: string, text: string) => {
    const time = Date.now();
    editSession(chatId, (chat) => {
      if (isBusy(chat)) return chat;
      const index = chat.turns.findIndex(({ id }) => id === turnId);
      if (index < 0) return chat;
      const turn = chat.turns[index];
      if (
        !text &&
        !turn.attachments.length &&
        !turn.conversationReferences?.length
      )
        return chat;
      const result = appendTurn(
        { ...chat, turns: chat.turns.slice(0, index) },
        {
          id: turn.id,
          text,
          attachments: turn.attachments,
          conversationReferences: turn.conversationReferences ?? [],
          settings: chat.settings,
          createdAt: turn.createdAt ?? time,
        },
        time,
      );
      return editLast(result, (edited) => ({
        ...edited,
        revision: turn.revision + 1,
      }));
    });
  };
  const fork = (chatId: string, turnId?: string) => {
    const time = Date.now();
    setState((current) => {
      const source = current.sessions.find((chat) => chat.id === chatId);
      if (!source) return current;
      const last = turnId
        ? source.turns.findIndex((turn) => turn.id === turnId)
        : source.turns.length - 1;
      if (last < 0) return current;
      const id = `chat-${current.sequence + 1}`;
      const chat: DemoSession = {
        ...newSession(id, time, source.projectId),
        transient: false,
        title: `${source.title}（分支）`,
        description: source.description,
        settings: { ...source.settings, permissions: "ask" },
        turns: source.turns
          .slice(0, last + 1)
          .map((turn) => ({ ...turn, snapshot: stopChatDemo(turn.snapshot) })),
      };
      return {
        ...current,
        sessions: [...current.sessions, chat],
        sequence: current.sequence + 1,
        activeId: id,
      };
    });
  };
  const addProject = (title: string) => {
    setState((current) => {
      if (
        current.projects.some(
          (project) =>
            project.title.toLocaleLowerCase() === title.toLocaleLowerCase(),
        )
      )
        return current;
      const id = `project-${current.sequence + 1}`;
      return {
        ...current,
        sequence: current.sequence + 1,
        projects: [...current.projects, { id, title, connection: "本机" }],
      };
    });
  };
  const commands: ChatConversationCommands = {
    rename: (id, title) => editSession(id, (chat) => ({ ...chat, title })),
    pin: (id, pinned) => {
      setState((current) => {
        const first = Math.min(
          0,
          ...current.sessions
            .filter((chat) => chat.pinned)
            .map((chat) => chat.pinOrder ?? 0),
        );
        return {
          ...current,
          sessions: current.sessions.map((chat) =>
            chat.id === id
              ? { ...chat, pinned, pinOrder: pinned ? first - 1 : undefined }
              : chat,
          ),
        };
      });
    },
    setUnread: (ids, unread) =>
      editSessions((chat) =>
        ids.includes(chat.id) ? { ...chat, unread } : chat,
      ),
    move: (id, projectId) =>
      editSession(id, (chat) => ({ ...chat, projectId })),
    reorder: (source, target, scope) => {
      setState((current) => {
        const key = scope === "pinned" ? "pinOrder" : "manualOrder";
        const ordered = current.sessions
          .filter(
            (chat) =>
              !chat.transient &&
              (scope === "pinned" ? chat.pinned : !chat.pinned),
          )
          .sort(
            (a, b) =>
              (a[key] ?? Number.MAX_SAFE_INTEGER) -
              (b[key] ?? Number.MAX_SAFE_INTEGER),
          );
        const from = ordered.findIndex((chat) => chat.id === source);
        const to = ordered.findIndex((chat) => chat.id === target);
        if (from < 0 || to < 0 || from === to) return current;
        ordered.splice(to, 0, ordered.splice(from, 1)[0]);
        const ranks = new Map(ordered.map((chat, index) => [chat.id, index]));
        return {
          ...current,
          sessions: current.sessions.map((chat) =>
            ranks.has(chat.id) ? { ...chat, [key]: ranks.get(chat.id) } : chat,
          ),
        };
      });
    },
    setArchived: (ids, archived) => {
      setState((current) => {
        const sessions = current.sessions.map((chat) =>
          ids.includes(chat.id)
            ? {
                ...chat,
                archived,
                archivedAt: archived ? Date.now() : undefined,
              }
            : chat,
        );
        if (!archived || !ids.includes(current.activeId))
          return { ...current, sessions };
        const fallback =
          sessions.find((chat) => !chat.transient && !chat.archived) ??
          sessions.find((chat) => !chat.archived);
        return { ...current, sessions, activeId: fallback?.id ?? current.activeId };
      });
    },
    openInNewWindow: () => undefined,
    delete: (ids) => {
      const time = Date.now();
      setState((current) =>
        afterRemoval(
          current,
          current.sessions.filter((chat) => !ids.includes(chat.id)),
          time,
          ids,
        ),
      );
    },
  };
  const chats: ChatConversation[] = state.sessions
    .filter((chat) => !chat.transient)
    .map((chat) => {
      const current = phase(chat);
      return {
        id: chat.id,
        title: chat.title,
        description: chat.description,
        projectId: chat.projectId,
        connection: chat.connection,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        manualOrder: chat.manualOrder,
        pinOrder: chat.pinOrder,
        unread: chat.unread,
        pinned: chat.pinned,
        scheduled: chat.scheduled,
        archived: chat.archived,
        archivedAt: chat.archivedAt,
        temporary: chat.temporary,
        status: current?.view === "approval"
          ? "waiting"
          : current?.busy
            ? "running"
            : current?.view === "failed"
              ? "error"
              : undefined,
        searchText: chat.turns
          .flatMap((turn) => [
            turn.text,
            ...turn.steers.map((followUp) => followUp.text),
          ])
          .join("\n"),
      };
    });
  const selectFixture = (scenario: ChatScenario) => {
    if (scenario === "empty") {
      create(); // Keep the previous conversation and its draft/history intact.
      return;
    }
    const time = Date.now();
    editActive((chat) => {
      const next =
        scenario === "files"
          ? {
              ...chat,
              draft: {
                ...chat.draft,
                attachments: [
                  ...chat.draft.attachments,
                  ...chatAttachmentExamples.filter(
                    (sample) =>
                      !chat.draft.attachments.some(
                        (attachment) => attachment.id === sample.id,
                      ),
                  ),
                ],
              },
            }
          : chat;
      if (!latestTurn(next))
        return {
          ...next,
          transient: false,
          title: "当前任务",
          turns: [
            {
              id: `${chat.id}-fixture`,
              text: initialPrompt,
              attachments: [],
              conversationReferences: [],
              settings: defaultSettings,
              createdAt: time,
              snapshot: startChatDemo(scenario),
              planOnly: scenario === "plan",
              revision: 0,
              steers: [],
            },
          ],
        };
      return editLast(next, (turn) => ({
        ...turn,
        snapshot: startChatDemo(scenario),
        revision: turn.revision + 1,
        planOnly: scenario === "plan",
      }));
    });
  };
  return {
    state,
    session,
    chats,
    commands,
    open,
    create,
    submit,
    stop,
    runAgain,
    deny,
    editTurn,
    fork,
    addProject,
    selectFixture,
    setQueueEditing,
    setSettings: (settings: Partial<DemoChatSettings>) =>
      editActive((chat) => ({
        ...chat,
        settings: { ...chat.settings, ...settings },
      })),
    setProject: (projectId?: string) =>
      editActive((chat) => (chat.transient ? { ...chat, projectId } : chat)),
    setDraft: (text: string) =>
      editActive((chat) => ({ ...chat, draft: { ...chat.draft, text } })),
    appendDraft: (text: string) =>
      editActive((chat) => ({
        ...chat,
        draft: { ...chat.draft, text: `${chat.draft.text}${text}` },
      })),
    setAttachments: (update: (list: ChatAttachment[]) => ChatAttachment[]) =>
      editActive((chat) => ({
        ...chat,
        draft: { ...chat.draft, attachments: update(chat.draft.attachments) },
      })),
    addConversationReference: (reference: ChatComposerReference) =>
      editActive((chat) => {
        const references = chat.draft.conversationReferences ?? [];
        if (references.some((item) => item.id === reference.id)) return chat;
        return {
          ...chat,
          draft: {
            ...chat.draft,
            conversationReferences: [...references, reference],
          },
        };
      }),
    removeConversationReference: (id: string) =>
      editActive((chat) => ({
        ...chat,
        draft: {
          ...chat.draft,
          conversationReferences: (chat.draft.conversationReferences ?? []).filter(
            (item) => item.id !== id,
          ),
        },
      })),
    togglePause: () =>
      editActive((chat) =>
        editLast(chat, (turn) => ({
          ...turn,
          snapshot: { ...turn.snapshot, paused: !turn.snapshot.paused },
        })),
      ),
    toggleQueue: () =>
      editActive((chat) => ({ ...chat, queueFollowUps: !chat.queueFollowUps })),
    editQueued: (id: string, text: string) =>
      editActive((chat) => ({
        ...chat,
        queue: chat.queue.map((item) =>
          item.id === id &&
          (text.trim() ||
            item.attachments.length ||
            item.conversationReferences?.length)
            ? { ...item, text: text.trim() }
            : item,
        ),
      })),
    removeQueued: (id: string) =>
      editActive((chat) => {
        const queue = chat.queue.filter((item) => item.id !== id);
        return {
          ...chat,
          queue,
          queuePaused: chat.queuePaused && queue.length > 0,
        };
      }),
    steerQueued: (id: string) =>
      editActive((chat) => {
        const message = chat.queue.find((item) => item.id === id);
        if (!message || chat.queuePaused || !canSteer(chat)) return chat;
        return editLast(
          { ...chat, queue: chat.queue.filter((item) => item.id !== id) },
          (turn) => ({ ...turn, steers: [...turn.steers, message] }),
        );
      }),
    resumeQueue: () => {
      const time = Date.now();
      editActive((chat) => dequeue({ ...chat, queuePaused: false }, time));
    },
    allAttachments: state.sessions.flatMap((chat) => [
      ...chat.draft.attachments,
      ...chat.turns.flatMap((turn) => [
        ...turn.attachments,
        ...turn.steers.flatMap((message) => message.attachments),
      ]),
      ...chat.queue.flatMap((item) => item.attachments),
    ]),
    canSteer: canSteer(session),
  };
}
