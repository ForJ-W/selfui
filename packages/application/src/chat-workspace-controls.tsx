import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ActionMenu, Button, type ActionMenuItem } from "@selfui/core";
import { Ellipsis, FileDiff, PanelLeft, Search } from "lucide-react";
import { useChatSidebarWide } from "./chat";
import type { ChatReviewFile } from "./chat-review";

type Toggle = { open: boolean; onToggle: () => void };
type FileReview = {
  conversationId: string;
  file: ChatReviewFile;
  files?: readonly ChatReviewFile[];
};

/** View state only. The host still creates and loads conversations and provides review data. */
export function useChatWorkspaceControls({
  conversationId,
  canFind = false,
  onCreate,
}: {
  conversationId: string;
  canFind?: boolean;
  onCreate?: () => void;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [findChat, setFindChat] = useState<string>();
  const [review, setReview] = useState<FileReview | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const findInputRef = useRef<HTMLInputElement>(null);
  const sidebarId = useId();
  const wide = useChatSidebarWide();
  const toggleSidebar = () =>
    wide
      ? setSidebarCollapsed((value) => !value)
      : setSidebarOpen((value) => !value);
  const findOpen = canFind && findChat === conversationId;
  const closeFind = () => setFindChat(undefined);
  const closeReview = () => setReview(null);
  const activeReview =
    review?.conversationId === conversationId ? review : null;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      !event.currentTarget.contains(event.target as Node) ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229 ||
      !(event.ctrlKey || event.metaKey) ||
      event.altKey
    )
      return;
    const key = event.key.toLowerCase();
    const shift = event.shiftKey;
    if (key === "k" && !shift) {
      event.preventDefault();
      setSearchOpen(true);
    } else if (key === "f" && !shift && canFind) {
      event.preventDefault();
      if (findOpen) findInputRef.current?.focus({ preventScroll: true });
      else setFindChat(conversationId);
    } else if (
      onCreate &&
      ((key === "n" && !shift) || (key === "o" && shift))
    ) {
      event.preventDefault();
      onCreate();
    } else if ((key === "b" && !shift) || (key === "s" && shift)) {
      event.preventDefault();
      toggleSidebar();
    }
  };
  return {
    pageProps: {
      sidebarOpen,
      sidebarCollapsed,
      sidebarId,
      onSidebarOpenChange: setSidebarOpen,
      onKeyDown,
    },
    sidebarProps: {
      searchOpen,
      onSearchOpenChange: setSearchOpen,
      onClose: () => setSidebarOpen(false),
    },
    sidebarToggle: {
      sidebarId,
      open: wide ? !sidebarCollapsed : sidebarOpen,
      onToggle: toggleSidebar,
    },
    find: { open: findOpen, onClose: closeFind, inputRef: findInputRef },
    findToggle: canFind
      ? {
          open: findOpen,
          onToggle: () =>
            setFindChat((id) =>
              id === conversationId ? undefined : conversationId,
            ),
        }
      : undefined,
    reviewOpen: activeReview !== null,
    reviewProps: {
      file: activeReview?.file ?? null,
      files: activeReview?.files,
      onSelectFile: (path: string) =>
        setReview((current) => {
          if (current?.conversationId !== conversationId) return current;
          const file = current.files?.find((item) => item.path === path);
          return file ? { ...current, file } : current;
        }),
      onClose: closeReview,
    },
    openReview: (file: ChatReviewFile, files?: readonly ChatReviewFile[]) =>
      setReview({ conversationId, file, files }),
    closeReview,
    reset: () => {
      setSidebarOpen(false);
      closeFind();
      closeReview();
    },
    composerRef,
    focusComposer: (afterRender = false) => {
      const focus = () => composerRef.current?.focus();
      if (afterRender) requestAnimationFrame(focus);
      else focus();
    },
  };
}

export function ChatSidebarToggle({
  sidebarId,
  open,
  onToggle,
}: Toggle & { sidebarId: string }) {
  const label = open ? "关闭会话导航" : "打开会话导航";
  return (
    <Button
      className="sf-chat-sidebar-trigger"
      size="icon"
      variant="ghost"
      aria-label={label}
      title={label}
      aria-controls={sidebarId}
      aria-expanded={open}
      onClick={onToggle}
    >
      <PanelLeft aria-hidden="true" />
    </Button>
  );
}

export function ChatHeaderActions({
  find,
  review,
  items,
}: {
  find?: Toggle;
  review?: Toggle & { disabled?: boolean; label?: string };
  items?: readonly ActionMenuItem[];
}) {
  return (
    <>
      {find && (
        <Button
          size="icon"
          variant="ghost"
          aria-label="在此聊天中查找"
          title="在此聊天中查找"
          aria-keyshortcuts="Control+F Meta+F"
          aria-expanded={find.open}
          onClick={find.onToggle}
        >
          <Search aria-hidden="true" />
        </Button>
      )}
      {review && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={review.label ?? "查看更改"}
          title="查看更改"
          disabled={review.disabled}
          aria-expanded={review.open}
          onClick={review.onToggle}
        >
          <FileDiff aria-hidden="true" />
        </Button>
      )}
      {Boolean(items?.length) && (
        <ActionMenu
          contentClassName="sf-chat-action-menu"
          label="聊天操作"
          trigger={<Ellipsis aria-hidden="true" />}
          modal={false}
          items={items!}
        />
      )}
    </>
  );
}

export function ChatPageNotice({
  children,
  status = "status",
}: {
  children: ReactNode;
  status?: "status" | "error";
}) {
  return (
    <p
      className="sf-chat-page-notice"
      role={status === "error" ? "alert" : "status"}
      data-tone={status}
    >
      {children}
    </p>
  );
}
