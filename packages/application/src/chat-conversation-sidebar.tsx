import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  ActionMenu,
  Button,
  Dialog,
  ScrollArea,
  type ActionMenuItem,
} from "@selfui/core";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  CircleAlert,
  Clock3,
  Eraser,
  Folder,
  LoaderCircle,
  Pin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  SquarePen,
  X,
} from "lucide-react";
import { ChatActivityViewButton } from "./chat-activity-view-button";
import {
  ChatHistorySidebar,
  type ChatHistorySidebarProps,
  type ChatSessionGroup,
  type ChatSessionItem,
} from "./chat-parts";
import type {
  ChatConversation,
  ChatConversationActions,
  ChatConversationProject,
} from "./chat-conversation-actions";

type HistorySection = "pinned" | "projects" | "recent" | "archived";

export type ChatHistoryPreferences = {
  activity: boolean;
  showPriority: boolean;
  showPinned: boolean;
  showScheduled: boolean;
  showArchived?: boolean;
  grouping: "project" | "connection" | "list";
  order: "updated" | "created" | "manual";
  pinnedOrder: "updated" | "manual";
  /** Host-owned disclosure state for the history sections. */
  collapsedSections?: Partial<Record<HistorySection, boolean>>;
};
export const chatHistoryDefaults: ChatHistoryPreferences = {
  activity: false,
  showPriority: true,
  showPinned: true,
  showScheduled: true,
  showArchived: true,
  grouping: "project",
  order: "updated",
  pinnedOrder: "manual",
};

export type ChatConversationSidebarProps = {
  conversations: readonly ChatConversation[];
  projects?: readonly ChatConversationProject[];
  currentId?: string;
  actions: ChatConversationActions;
  preferences: ChatHistoryPreferences;
  onPreferencesChange: (next: ChatHistoryPreferences) => void;
  onSelect: (id: string) => void;
  onCreate?: (projectId?: string) => void;
  onCreateTemporary?: () => void;
  onAddProject?: () => void;
  brand?: ReactNode;
  brandMenu?: ChatHistorySidebarProps["brandMenu"];
  /** Opt in to the shared project/list view switcher; a supplied brandMenu takes precedence. */
  viewSwitcherLabel?: string;
  onClose?: () => void;
  searchOpen: boolean;
  onSearchOpenChange: (open: boolean) => void;
  extraActions?: (chat: ChatConversation) => readonly ActionMenuItem[];
  /** Optional reference time for relative-date groups. */
  now?: number;
};

const searchable = (value: string) =>
  value.normalize("NFKC").toLocaleLowerCase();
const matches = (query: string, ...fields: (string | undefined)[]) => {
  const terms = searchable(query.trim()).split(/\s+/).filter(Boolean);
  const index = searchable(fields.filter(Boolean).join(" "));
  return terms.every((term) => index.includes(term));
};

/** Title/summary work with no indexing; hosts can supply their own searchable conversation text. */
function ChatSearch({
  open,
  onOpenChange,
  chats,
  context,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chats: readonly ChatConversation[];
  context: (chat: ChatConversation) => string | undefined;
  onSelect: (id: string) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const results = chats.filter((chat) =>
    matches(
      query,
      chat.title,
      chat.description,
      context(chat),
      chat.searchText,
    ),
  );
  const current = Math.min(index, results.length - 1);
  const activeOption = current < 0 ? undefined : `${id}-result-${current}`;
  useEffect(() => {
    if (activeOption && open)
      list.current?.children
        .item(current)
        ?.scrollIntoView?.({ block: "nearest" });
  }, [activeOption, current, open]);
  const openResult = (result: ChatConversation) => {
    onOpenChange(false);
    onSelect(result.id);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="搜索聊天"
      placement="top"
      className="sf-chat-search-dialog"
      initialFocus={field}
    >
      <div className="sf-chat-search-panel">
        <div className="sf-chat-search-field">
          <Search aria-hidden="true" />
          <input
            role="combobox"
            aria-expanded={open}
            aria-controls={id}
            aria-activedescendant={activeOption}
            aria-autocomplete="list"
            aria-label="搜索聊天"
            ref={field}
            placeholder="搜索聊天…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || event.keyCode === 229)
                return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setIndex(
                  Math.max(
                    0,
                    Math.min(
                      results.length - 1,
                      current + (event.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
                );
              } else if (event.key === "Enter" && current >= 0) {
                event.preventDefault();
                openResult(results[current]);
              }
            }}
          />
          <Button
            variant="ghost"
            size="small"
            className="sf-chat-search-close"
            aria-label="关闭聊天搜索"
            onClick={() => onOpenChange(false)}
          >
            <kbd>Esc</kbd>
          </Button>
        </div>
        <ScrollArea
          ref={list}
          id={id}
          tabIndex={-1}
          className="sf-chat-search-results"
          role="listbox"
          aria-label="聊天搜索结果"
        >
          {results.map((chat, position) => (
            <button
              key={chat.id}
              id={`${id}-result-${position}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={position === current}
              className="sf-chat-search-result"
              onMouseEnter={() => setIndex(position)}
              onClick={() => openResult(chat)}
            >
              <span className="sf-chat-search-result-heading">
                <strong>{chat.title}</strong>
                <small>{context(chat)}</small>
              </span>
              {chat.description && (
                <span className="sf-chat-search-result-description">
                  {chat.description}
                </span>
              )}
            </button>
          ))}
        </ScrollArea>
        {!results.length && (
          <p className="sf-chat-search-empty">没有找到聊天</p>
        )}
        <div className="sf-chat-search-footer">
          <span role="status">{results.length} 个聊天</span>
          <span>↑↓ 选择 · Enter 打开</span>
        </div>
      </div>
    </Dialog>
  );
}

function newest(a: ChatConversation, b: ChatConversation) {
  return (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0);
}
function orderBy(order: ChatHistoryPreferences["order"], pinned = false) {
  if (order === "manual")
    return (a: ChatConversation, b: ChatConversation) => {
      const key = pinned ? "pinOrder" : "manualOrder";
      return (
        (a[key] ?? Number.MAX_SAFE_INTEGER) -
        (b[key] ?? Number.MAX_SAFE_INTEGER)
      );
    };
  if (order === "created")
    return (a: ChatConversation, b: ChatConversation) =>
      (b.createdAt ?? 0) - (a.createdAt ?? 0);
  return newest;
}
const weekdayLabel = new Intl.DateTimeFormat("zh-CN", {
  weekday: "long",
});
const startOfLocalDay = (at: number) => {
  const date = new Date(at);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};
function dateBucket(at: number | undefined, now: number) {
  if (at === undefined || !Number.isFinite(at))
    return { key: "undated", title: "更早" };
  const dayStart = startOfLocalDay(at);
  const todayStart = startOfLocalDay(now);
  if (dayStart === todayStart) return { key: `${dayStart}`, title: "今天" };
  const yesterday = new Date(todayStart);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dayStart === yesterday.getTime())
    return { key: `${dayStart}`, title: "昨天" };
  return {
    key: `${dayStart}`,
    title: weekdayLabel.format(new Date(dayStart)),
  };
}
function groupByDate(chats: readonly ChatConversation[], now: number) {
  const groups = new Map<
    string,
    { title: string; items: ChatConversation[] }
  >();
  for (const chat of chats) {
    const bucket = dateBucket(chat.updatedAt ?? chat.createdAt, now);
    const group = groups.get(bucket.key) ?? {
      title: bucket.title,
      items: [],
    };
    group.items.push(chat);
    groups.set(bucket.key, group);
  }
  return [...groups].map(([key, group]) => ({ key, ...group }));
}
const needsAttention = (chat: ChatConversation) =>
  chat.unread || chat.status === "waiting" || chat.status === "error";
const inPriority = (chat: ChatConversation) =>
  needsAttention(chat) || chat.status === "running";
type SidebarStatus = NonNullable<ChatConversation["status"]> | "unread";
const sidebarStatusLabels: Record<SidebarStatus, string> = {
  running: "运行中",
  waiting: "等待输入",
  error: "出错",
  unread: "有未读聊天",
};
function ChatRowStatus({
  status,
  summary = false,
}: {
  status: SidebarStatus;
  summary?: boolean;
}) {
  return (
    <span
      className="sf-chat-session-activity"
      data-status={status}
      role={summary ? "img" : undefined}
      aria-label={summary ? sidebarStatusLabels[status] : undefined}
      aria-hidden={!summary || undefined}
    >
      {status === "running" ? (
        <LoaderCircle className="ui-spin" aria-hidden="true" />
      ) : status === "waiting" ? (
        <Clock3 aria-hidden="true" />
      ) : status === "error" ? (
        <CircleAlert aria-hidden="true" />
      ) : (
        <span className="sf-chat-session-status-dot" />
      )}
    </span>
  );
}

function sectionStatus(chats: readonly ChatConversation[]) {
  const status =
    (["waiting", "error", "running"] as const).find((value) =>
      chats.some((chat) => chat.status === value),
    ) ?? (chats.some((chat) => chat.unread) ? "unread" : undefined);
  return status && <ChatRowStatus status={status} summary />;
}

function SidebarOptionsIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 4.5h6m4 0h2M2 11.5h2m4 0h6" />
      <circle cx="10" cy="4.5" r="2" />
      <circle cx="6" cy="11.5" r="2" />
    </svg>
  );
}

function rowsContaining(
  groups: readonly ChatSessionGroup[],
  id: string,
): readonly ChatSessionItem[] | undefined {
  for (const group of groups) {
    if (group.items.some((item) => item.id === id)) return group.items;
    const nested = group.groups && rowsContaining(group.groups, id);
    if (nested) return nested;
  }
}

/** The activity rail and project/history list share one host-provided collection. */
export function ChatConversationSidebar({
  conversations,
  projects = [],
  currentId,
  actions,
  preferences,
  onPreferencesChange,
  onSelect,
  onCreate,
  onCreateTemporary,
  onAddProject,
  brand,
  brandMenu,
  viewSwitcherLabel,
  onClose,
  searchOpen,
  onSearchOpenChange,
  extraActions,
  now = Date.now(),
}: ChatConversationSidebarProps) {
  const [hiddenRead, setHiddenRead] = useState<
    ReadonlyMap<string, number | undefined>
  >(new Map());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [selection, setSelection] = useState<ReadonlySet<string> | null>(null);
  const scopeId = useId();
  const anchor = useRef<string | null>(null);
  const projectById = new Map(projects.map((project) => [project.id, project]));
  const context = (chat: ChatConversation) =>
    chat.projectId
      ? (projectById.get(chat.projectId)?.title ?? chat.projectId)
      : undefined;
  const connection = (chat: ChatConversation) =>
    chat.connection ??
    (chat.projectId
      ? projectById.get(chat.projectId)?.connection
      : undefined) ??
    "本机";
  const archived = conversations
    .filter((chat) => chat.archived)
    .sort(newest);
  const activeConversations = conversations.filter((chat) => !chat.archived);
  const sorted = [...activeConversations].sort(orderBy(preferences.order));
  const priority = activeConversations
    .filter((chat) => !chat.pinned && !chat.scheduled && inPriority(chat))
    .sort(newest);
  const pinned = activeConversations
    .filter((chat) => chat.pinned)
    .sort(orderBy(preferences.pinnedOrder, true));
  const scheduled = activeConversations
    .filter((chat) => chat.scheduled && !chat.pinned)
    .sort(newest);
  const recent = activeConversations
    .filter((chat) => !chat.pinned && !chat.scheduled && !inPriority(chat))
    .sort(newest);
  const visibleRecent = recent.filter(
    (chat) =>
      !hiddenRead.has(chat.id) || hiddenRead.get(chat.id) !== chat.updatedAt,
  );
  const selectedIds = conversations
    .filter((chat) => selection?.has(chat.id))
    .map((chat) => chat.id);
  const selectedChats = conversations.filter((chat) => selection?.has(chat.id));
  const selectedActive = selectedChats.filter(
    (chat) => !chat.archived && !chat.temporary,
  );
  const selectedArchived = selectedChats.filter((chat) => chat.archived);
  const set = (next: Partial<ChatHistoryPreferences>) =>
    onPreferencesChange({ ...preferences, ...next });
  const clearSelection = () => {
    setSelection(null);
    anchor.current = null;
  };
  const disclosure = (section: HistorySection) => ({
    collapsible: true,
    collapsed: preferences.collapsedSections?.[section] ?? false,
    onCollapsedChange: (collapsed: boolean) =>
      set({ collapsedSections: { ...preferences.collapsedSections, [section]: collapsed } }),
  });
  const markRead = (ids: readonly string[], text = "已标为已读") => {
    if (actions.commands.setUnread)
      actions.run(() => actions.commands.setUnread!(ids, false), text);
  };
  const toggleExpanded = (key: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const group = ({
    id,
    title,
    items,
    icon,
    collapsible,
    options,
    emptyLabel,
    limit,
    reorder,
  }: {
    id: string;
    title: string;
    items: readonly ChatConversation[];
    icon?: ReactNode;
    collapsible?: boolean;
    options?: ReactNode;
    emptyLabel?: string;
    limit?: number;
    reorder?: "manual" | "pinned";
  }): ChatSessionGroup => {
    const showAll = expanded.has(id) || !limit;
    const currentAt = items.findIndex((chat) => chat.id === currentId);
    const visible =
      showAll || limit === undefined
        ? items
        : currentAt >= limit
          ? [...items.slice(0, limit - 1), items[currentAt]]
          : items.slice(0, limit);
    const ids = items.map((chat) => chat.id);
    const reorderRows = Boolean(reorder && actions.commands.reorder);
    const allowingReorder = (source: string, target: string) => {
      if (
        ids.includes(source) &&
        ids.includes(target) &&
        reorder &&
        actions.commands.reorder
      ) {
        actions.run(() => actions.commands.reorder!(source, target, reorder));
      }
    };
    return {
      id,
      title,
      icon,
      collapsible,
      emptyLabel,
      actions: options,
      footer:
        limit && items.length > limit ? (
          <Button
            className="sf-chat-history-more"
            size="small"
            variant="ghost"
            aria-expanded={showAll}
            onClick={() => toggleExpanded(id)}
          >
            {showAll ? "收起" : `显示更多 (${items.length - limit})`}
          </Button>
        ) : undefined,
      items: visible.map((chat): ChatSessionItem => {
        const index = ids.indexOf(chat.id);
        const menu = [
          ...(extraActions?.(chat) ?? []),
          ...actions.itemsFor(chat),
        ];
        if (reorderRows && items.length > 1) {
          menu.push(
            { kind: "separator" },
            {
              label: "上移聊天",
              icon: <ArrowUp aria-hidden="true" />,
              disabled: index === 0 || actions.busy,
              onSelect: () => allowingReorder(chat.id, items[index - 1].id),
            },
            {
              label: "下移聊天",
              icon: <ArrowDown aria-hidden="true" />,
              disabled: index === items.length - 1 || actions.busy,
              onSelect: () => allowingReorder(chat.id, items[index + 1].id),
            },
          );
        }
        return {
          id: chat.id,
          title: chat.title,
          context: context(chat),
          current: currentId === chat.id,
          selected: selection ? selection.has(chat.id) : undefined,
          unread: chat.unread,
          trailing: (
            <>
              {chat.temporary && (
                <span className="sf-chat-session-tag" data-kind="temporary">
                  临时
                </span>
              )}
              {chat.status && <ChatRowStatus status={chat.status} />}
            </>
          ),
          statusLabel: chat.status && sidebarStatusLabels[chat.status],
          actions: menu,
          reorder: reorderRows
            ? {
                scope: `${scopeId}:${id}`,
                onMoveTo: (source) => allowingReorder(source, chat.id),
              }
            : undefined,
        };
      }),
    };
  };
  const activityOptions: ActionMenuItem[] = [
    {
      kind: "label",
      label: "显示",
      action: {
        label: "恢复默认设置",
        icon: <RotateCcw aria-hidden="true" />,
        onSelect: () => {
          set({ showPriority: true, showPinned: true, showScheduled: true, showArchived: true });
          setHiddenRead(new Map());
        },
      },
    },
    {
      kind: "checkbox",
      label: "优先事项部分",
      checked: preferences.showPriority,
      onCheckedChange: (showPriority) => set({ showPriority }),
    },
    {
      kind: "checkbox",
      label: "已置顶",
      checked: preferences.showPinned,
      onCheckedChange: (showPinned) => set({ showPinned }),
    },
    {
      kind: "checkbox",
      label: "定时任务",
      checked: preferences.showScheduled,
      onCheckedChange: (showScheduled) => set({ showScheduled }),
    },
    {
      kind: "checkbox",
      label: "已归档",
      checked: preferences.showArchived ?? true,
      onCheckedChange: (showArchived) => set({ showArchived }),
    },
    ...(actions.commands.setUnread
      ? [
          { kind: "separator" as const },
          {
            label: "全部标为已读",
            disabled: actions.busy || !conversations.some((chat) => chat.unread),
            onSelect: () =>
              markRead(
                conversations.filter((chat) => chat.unread).map((chat) => chat.id),
                "所有聊天均已标为已读",
              ),
          },
        ]
      : []),
  ];
  const groupActions = (
    title: string,
    chats: readonly ChatConversation[],
    projectId?: string,
  ) => {
    const menu: ActionMenuItem[] = [];
    if (onCreate && projectId)
      menu.push({
        label: "在项目中新建聊天",
        icon: <Plus aria-hidden="true" />,
        onSelect: () => onCreate(projectId),
      });
    if (actions.commands.setUnread)
      menu.push({
        label: "全部标为已读",
        disabled: actions.busy || !chats.some((chat) => chat.unread),
        onSelect: () =>
          markRead(chats.filter((chat) => chat.unread).map((chat) => chat.id)),
      });
    return menu.length ? (
      <ActionMenu
        contentClassName="sf-chat-action-menu"
        label={`${title}选项`}
        trigger={<SidebarOptionsIcon />}
        items={menu}
        modal={false}
      />
    ) : undefined;
  };
  const pinnedGroup = (): ChatSessionGroup => ({
    ...group({
      id: "pinned",
      title: "已置顶",
      items: pinned,
      options: (
        <ActionMenu
          contentClassName="sf-chat-action-menu"
          label="置顶聊天选项"
          trigger={<SidebarOptionsIcon />}
          items={[
            {
              kind: "radio-group",
              label: "置顶排序",
              value: preferences.pinnedOrder,
              options: [
                { value: "manual", label: "手动顺序" },
                { value: "updated", label: "最近更新" },
              ],
              onValueChange: (pinnedOrder) =>
                set({
                  pinnedOrder: pinnedOrder === "manual" ? "manual" : "updated",
                }),
            },
          ]}
          modal={false}
        />
      ),
      reorder: preferences.pinnedOrder === "manual" ? "pinned" : undefined,
    }),
    ...disclosure("pinned"),
    collapsedStatus: sectionStatus(pinned),
  });
  const main = sorted.filter((chat) => !chat.pinned);
  const projectChats = main.filter((chat) => chat.projectId);
  const projectKeys = [
    ...new Set([
      ...projects.map(({ id }) => id),
      ...projectChats.flatMap((chat) =>
        chat.projectId ? [chat.projectId] : [],
      ),
    ]),
  ];
  const manual = preferences.order === "manual" ? "manual" : undefined;
  const byProject = () =>
    projectKeys.map((projectId) => {
      const contents = projectChats.filter(
        (chat) => chat.projectId === projectId,
      );
      const title = projectById.get(projectId)?.title ?? projectId;
      return {
        ...group({
          id: `project:${projectId}`,
          title,
          items: contents,
          collapsible: true,
          icon: <Folder aria-hidden="true" />,
          options: groupActions(title, contents, projectId),
          emptyLabel: "暂无聊天",
          limit: 6,
          reorder: manual,
        }),
        collapsedStatus: sectionStatus(contents),
      };
    });
  const byConnection = () =>
    [
      ...new Set([
        ...projects.map((project) => project.connection ?? "本机"),
        ...projectChats.map(connection),
      ]),
    ].map((name) => {
      const contents = projectChats.filter((chat) => connection(chat) === name);
      return {
        ...group({
          id: `connection:${name}`,
          title: name,
          items: contents,
          collapsible: true,
          emptyLabel: "暂无聊天",
          limit: 8,
          reorder: manual,
        }),
        collapsedStatus: sectionStatus(contents),
      };
    });
  const organize: ActionMenuItem = {
    kind: "submenu",
    label: "组织侧栏",
    items: [
      {
        kind: "radio-group",
        label: "分组方式",
        value: preferences.grouping,
        options: [
          { value: "project", label: "按项目" },
          { value: "connection", label: "按连接" },
          { value: "list", label: "在一个列表中" },
        ],
        onValueChange: (value) => {
          const grouping =
            value === "connection" || value === "list" ? value : "project";
          set({ grouping, activity: false });
          clearSelection();
        },
      },
    ],
  };
  const sort: ActionMenuItem = {
    kind: "submenu",
    label: "聊天排序",
    items: [
      {
        kind: "radio-group",
        label: "排序方式",
        value: preferences.order,
        options: [
          { value: "updated", label: "最近更新" },
          { value: "created", label: "创建时间" },
          { value: "manual", label: "手动顺序" },
        ],
        onValueChange: (value) =>
          set({
            order:
              value === "created" || value === "manual" ? value : "updated",
          }),
      },
    ],
  };
  const historyProjects: ChatSessionGroup = {
    id: "section:projects",
    title: preferences.grouping === "connection" ? "连接" : "项目",
    items: [],
    groups:
      preferences.grouping === "connection" ? byConnection() : byProject(),
    emptyLabel: preferences.grouping === "connection" ? "暂无连接" : "暂无项目",
    ...disclosure("projects"),
    collapsedStatus: sectionStatus(projectChats),
    actions: (
      <>
        <ActionMenu
          contentClassName="sf-chat-action-menu"
          label={
            preferences.grouping === "connection"
              ? "连接侧栏选项"
              : "项目侧栏选项"
          }
          trigger={<SidebarOptionsIcon />}
          items={[organize, sort]}
          modal={false}
        />
        {onAddProject && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="添加项目"
            title="添加项目"
            onClick={onAddProject}
          >
            <Plus aria-hidden="true" />
          </Button>
        )}
      </>
    ),
  };
  const recentChats =
    preferences.grouping === "list"
      ? main
      : main.filter((chat) => !chat.projectId);
  const recentOptions = (
    <>
      <ActionMenu
        contentClassName="sf-chat-action-menu"
        label="聊天侧栏选项"
        trigger={<SidebarOptionsIcon />}
        items={[
          organize,
          sort,
          ...(preferences.grouping === "list" && onAddProject
            ? [{ label: "添加项目", onSelect: onAddProject }]
            : []),
          ...(onCreateTemporary
            ? [{ label: "新建临时聊天", onSelect: onCreateTemporary }]
            : []),
          {
            label: "选择聊天",
            onSelect: () => {
              anchor.current = null;
              setSelection(new Set());
            },
          },
        ]}
        modal={false}
      />
      {onCreate && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="新建聊天"
          title="新聊天"
          onClick={() => onCreate()}
        >
          <SquarePen aria-hidden="true" />
        </Button>
      )}
    </>
  );
  const datedGroups = (
    chats: readonly ChatConversation[],
    prefix: string,
    limit: number,
  ) =>
    groupByDate(chats, now).map(({ key, title, items }, index) => {
      const dated = group({
        id: `${prefix}:${key}`,
        title,
        items,
        limit,
        reorder: manual,
        collapsible: true,
        options: index === 0 ? recentOptions : undefined,
      });
      return { ...dated, collapsedStatus: sectionStatus(items) };
    });

  const baseGroups: ChatSessionGroup[] = preferences.activity
    ? [
        group({
          id: "priority",
          title: "优先事项",
          items: preferences.showPriority ? priority : [],
          emptyLabel: "无需关注的内容",
          options: (
            <>
              <ActionMenu
                contentClassName="sf-chat-action-menu"
                label="活动视图选项"
                trigger={<SidebarOptionsIcon />}
                items={activityOptions}
                align="start"
                modal={false}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label="清除已读聊天"
                disabled={!visibleRecent.length}
                onClick={() => {
                  setHiddenRead(
                    (previous) =>
                      new Map([
                        ...previous,
                        ...recent.map(
                          (chat) => [chat.id, chat.updatedAt] as const,
                        ),
                      ]),
                  );
                }}
              >
                <Eraser aria-hidden="true" />
              </Button>
            </>
          ),
        }),
        ...(preferences.showPinned && pinned.length ? [pinnedGroup()] : []),
        ...(preferences.showScheduled
          ? [
              group({
                id: "scheduled",
                title: "定时任务",
                items: scheduled,
                icon: <Clock3 aria-hidden="true" />,
                collapsible: true,
              }),
            ]
          : []),
        ...datedGroups(visibleRecent, "activity-recent", 8),
      ]
    : [
        ...(pinned.length ? [pinnedGroup()] : []),
        ...(preferences.grouping === "list" ? [] : [historyProjects]),
        ...datedGroups(recentChats, "recent", 10),
      ];
  const archivedGroup: ChatSessionGroup | undefined =
    preferences.showArchived ?? true
      ? {
          ...group({
            id: "section:archived",
            title: "已归档",
            items: archived,
            emptyLabel: "暂无已归档聊天",
          }),
          ...disclosure("archived"),
        }
      : undefined;
  const groups = archivedGroup
    ? [...baseGroups, archivedGroup]
    : baseGroups;
  const onRowSelect = (id: string, event: MouseEvent<HTMLButtonElement>) => {
    if (!(selection || event.ctrlKey || event.metaKey || event.shiftKey)) {
      anchor.current = id;
      onSelect(id);
      return;
    }
    const order = rowsContaining(groups, id)?.map((item) => item.id) ?? [id];
    const start = anchor.current ? order.indexOf(anchor.current) : -1;
    const end = order.indexOf(id);
    setSelection((previous) => {
      const next = new Set(previous);
      if (event.shiftKey && start >= 0 && end >= 0)
        order
          .slice(Math.min(start, end), Math.max(start, end) + 1)
          .forEach((each) => next.add(each));
      else if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (!event.shiftKey || start < 0) anchor.current = id;
  };
  const selectionBar = selection && (
    <div className="sf-chat-history-selection" aria-label="所选聊天">
      <span role="status">已选 {selectedIds.length} 个</span>
      <ActionMenu
        contentClassName="sf-chat-action-menu"
        label="批量操作"
        trigger={<SlidersHorizontal aria-hidden="true" />}
        modal={false}
        items={[
          ...(actions.commands.setUnread
            ? [
                {
                  label: "标为已读",
                  disabled: !selectedIds.length || actions.busy,
                  onSelect: () => {
                    markRead(selectedIds);
                    clearSelection();
                  },
                },
              ]
            : []),
          ...(actions.commands.setArchived && selectedActive.length
            ? [
                {
                  label: "归档聊天",
                  icon: <Archive aria-hidden="true" />,
                  disabled: actions.busy,
                  onSelect: () => {
                    actions.setArchived(
                      selectedActive.map((chat) => chat.id),
                      true,
                    );
                    clearSelection();
                  },
                },
              ]
            : []),
          ...(actions.commands.setArchived && selectedArchived.length
            ? [
                {
                  label: "恢复聊天",
                  icon: <ArchiveRestore aria-hidden="true" />,
                  disabled: actions.busy,
                  onSelect: () => {
                    actions.setArchived(
                      selectedArchived.map((chat) => chat.id),
                      false,
                    );
                    clearSelection();
                  },
                },
              ]
            : []),
          ...(actions.commands.delete
            ? [
                {
                  label: "永久删除",
                  disabled: !selectedIds.length || actions.busy,
                  danger: true,
                  onSelect: () => actions.remove(selectedIds),
                },
              ]
            : []),
        ]}
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={clearSelection}
        aria-label="退出多选"
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  );
  return (
    <>
      <ChatHistorySidebar
        className="sf-chat-conversation-sidebar"
        groups={groups}
        onSelect={onSelect}
        onItemActivate={onRowSelect}
        onCreate={onCreate ? () => onCreate() : undefined}
        createLabel="新聊天"
        brandMenu={brandMenu ?? (viewSwitcherLabel ? {
          label: viewSwitcherLabel,
          items: [{
            kind: "radio-group",
            label: "工作台视图",
            value: preferences.grouping === "list" ? "list" : "project",
            options: [
              { value: "project", label: "项目工作台" },
              { value: "list", label: "聊天列表" },
            ],
            onValueChange: (value) => {
              clearSelection();
              set({ activity: false, grouping: value === "list" ? "list" : "project" });
            },
          }],
        } : undefined)}
        brand={brand}
        headerActions={
          <>
            <ChatActivityViewButton
              active={preferences.activity}
              needsAttention={activeConversations.some(needsAttention)}
              onActiveChange={(activity) => {
                clearSelection();
                set({ activity });
              }}
            />
            <Button
              size="icon"
              variant="ghost"
              aria-label="搜索聊天"
              aria-haspopup="dialog"
              title="搜索聊天"
              onClick={() => onSearchOpenChange(true)}
            >
              <Search aria-hidden="true" />
            </Button>
            {onClose && (
              <Button
                className="sf-chat-history-sidebar-close"
                size="icon"
                variant="ghost"
                aria-label="关闭会话导航"
                onClick={onClose}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </>
        }
        toolbar={
          (selectionBar || actions.status) && (
            <>
              {selectionBar}
              {actions.status}
            </>
          )
        }
      />
      {searchOpen && (
        <ChatSearch
          open={searchOpen}
          onOpenChange={onSearchOpenChange}
          chats={[...conversations].sort(newest)}
          context={context}
          onSelect={(id) => {
            clearSelection();
            onSelect(id);
          }}
        />
      )}
    </>
  );
}
