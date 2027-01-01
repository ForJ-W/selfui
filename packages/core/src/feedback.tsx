import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { InlineAlert, type FeedbackTone } from "./catalogue-display";
import { Button, Dialog } from "./index";
import { usePresence } from "./presence";

export type FeedbackHandle = { destroy: () => void };
export type NotificationOptions = {
  title?: ReactNode;
  content?: ReactNode;
  tone?: FeedbackTone;
  duration?: number;
  closable?: boolean;
};
export type FeedbackDialogOptions = {
  title: string;
  content?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
  danger?: boolean;
};
export type FeedbackController = {
  notify: (notice: NotificationOptions) => FeedbackHandle;
  confirm: (dialog: FeedbackDialogOptions) => FeedbackHandle;
};
type Notice = NotificationOptions & { id: number; closing?: boolean };
type Request = FeedbackDialogOptions & { id: number };

// An imperative host can opt into the currently mounted provider, while
// component code can bind to its own subtree with useFeedback(). Calls made
// before mounting are deliberately not retained across navigation or roots.
const registered: FeedbackController[] = [];
const inactive = () => ({ destroy() {} });
const context = createContext<FeedbackController | null>(null);
const active = () => registered.at(-1);
export function useFeedback() {
  const api = useContext(context);
  if (!api) throw new Error("useFeedback requires FeedbackProvider");
  return api;
}
export type FeedbackMessageOptions = {
  duration?: number;
  closable?: boolean;
};
const message = (
  content: ReactNode,
  tone: FeedbackTone,
  options?: FeedbackMessageOptions,
) =>
  active()?.notify({
    content,
    tone,
    duration: options?.duration ?? 3500,
    closable: options?.closable ?? false,
  }) ?? inactive();
export const feedbackMessage = {
  info: (content: ReactNode, options?: FeedbackMessageOptions) =>
    message(content, "info", options),
  success: (content: ReactNode, options?: FeedbackMessageOptions) =>
    message(content, "success", options),
  warning: (content: ReactNode, options?: FeedbackMessageOptions) =>
    message(content, "warning", options),
  error: (content: ReactNode, options?: FeedbackMessageOptions) =>
    message(content, "danger", options),
};
export const feedbackNotification = {
  create: (options: NotificationOptions) =>
    active()?.notify(options) ?? inactive(),
};
export const feedbackDialog = {
  show: (options: FeedbackDialogOptions) =>
    active()?.confirm(options) ?? inactive(),
};

function NoticeView({
  notice,
  onRemove,
}: {
  notice: Notice;
  onRemove: (id: number) => void;
}) {
  const [closing, setClosing] = useState(false);
  const isOpen = !closing && !notice.closing;
  const presence = usePresence(isOpen);
  const duration = notice.duration ?? 6000;
  useEffect(() => {
    if (!isOpen || !Number.isFinite(duration) || duration <= 0) return;
    const timer = window.setTimeout(
      () => setClosing(true),
      Math.min(duration, 2 ** 31 - 1),
    );
    return () => window.clearTimeout(timer);
  }, [duration, isOpen]);
  useEffect(() => {
    if (!presence.mounted) onRemove(notice.id);
  }, [notice.id, onRemove, presence.mounted]);
  if (!presence.mounted) return null;
  return (
    <li
      ref={presence.ref}
      data-state={presence.state}
      onAnimationEnd={presence.onAnimationEnd}
      onTransitionEnd={presence.onTransitionEnd}
    >
      <InlineAlert
        title={notice.title}
        tone={notice.tone}
        role="status"
        action={
          notice.closable !== false && (
            <Button
              variant="ghost"
              size="icon"
              className="ui-catalogue-notice-close"
              aria-label="关闭通知"
              onClick={() => setClosing(true)}
            >
              <X aria-hidden="true" size={14} />
            </Button>
          )
        }
      >
        {notice.content}
      </InlineAlert>
    </li>
  );
}

function RequestView({
  request,
  dismiss,
}: {
  request: Request;
  dismiss: (id: number) => void;
}) {
  const confirming = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(true);
  async function choose(ok: boolean) {
    if (confirming.current) return;
    confirming.current = true;
    setBusy(true);
    setFailed(false);
    try {
      await (ok ? request.onConfirm?.() : request.onCancel?.());
      setDialogOpen(false);
    } catch {
      // The host retains its own detailed errors. Keep this request at the
      // front of the queue and let the user retry or cancel.
      setFailed(true);
    } finally {
      confirming.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={dialogOpen}
      busy={busy}
      onOpenChange={(open) => {
        if (!open) void choose(false);
      }}
      onExitComplete={() => dismiss(request.id)}
      title={request.title}
      footer={
        <div className="ui-catalogue-confirm-actions">
          <Button disabled={busy} onClick={() => void choose(false)}>
            {request.cancelLabel ?? "取消"}
          </Button>
          <Button
            variant={request.danger ? "danger" : "primary"}
            busy={busy}
            onClick={() => void choose(true)}
          >
            {request.confirmLabel ?? "确定"}
          </Button>
        </div>
      }
    >
      {request.content}
      {failed && <InlineAlert tone="danger">操作未完成，请重试。</InlineAlert>}
    </Dialog>
  );
}

export type FeedbackProviderProps = { children: ReactNode };
export function FeedbackProvider({ children }: FeedbackProviderProps) {
  const nextId = useRef(0);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const markNoticeClosing = useCallback(
    (id: number) =>
      setNotices((all) =>
        all.map((item) => (item.id === id ? { ...item, closing: true } : item)),
      ),
    [],
  );
  const removeNotice = useCallback(
    (id: number) => setNotices((all) => all.filter((item) => item.id !== id)),
    [],
  );
  const dismissRequest = useCallback(
    (id: number) => setRequests((all) => all.filter((item) => item.id !== id)),
    [],
  );
  const controller = useMemo<FeedbackController>(
    () => ({
      notify(notice) {
        const id = ++nextId.current;
        setNotices((all) => [...all, { ...notice, id }]);
        return { destroy: () => markNoticeClosing(id) };
      },
      confirm(request) {
        const id = ++nextId.current;
        setRequests((all) => [...all, { ...request, id }]);
        return { destroy: () => dismissRequest(id) };
      },
    }),
    [markNoticeClosing, dismissRequest],
  );
  useEffect(() => {
    registered.push(controller);
    return () => {
      const index = registered.indexOf(controller);
      if (index >= 0) registered.splice(index, 1);
    };
  }, [controller]);
  const request = requests[0];
  const noticeList =
    notices.length > 0 ? (
      <ul className="ui-catalogue-notices" aria-label="通知">
        {notices.map((notice) => (
          <NoticeView
            key={notice.id}
            notice={notice}
            onRemove={removeNotice}
          />
        ))}
      </ul>
    ) : null;
  return (
    <context.Provider value={controller}>
      {children}
      {noticeList &&
        (typeof document !== "undefined"
          ? createPortal(noticeList, document.body)
          : noticeList)}
      {request && (
        <RequestView
          key={request.id}
          request={request}
          dismiss={dismissRequest}
        />
      )}
    </context.Provider>
  );
}
