import {
  Component,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type MouseEventHandler,
} from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Menu } from "lucide-react";
import {
  AppShellAccountPanel,
  type AppShellAccount,
} from "./app-shell-account";
export { AppShellAccountPanel, type AppShellAccount } from "./app-shell-account";
import {
  Button,
  Dialog,
  Field,
  Input,
  Textarea,
  Select,
  CheckboxField,
  KeyValue,
  CopyValue,
  LoadingRows,
  ErrorNotice,
  ScrollArea,
} from "@selfui/core";
import { getErrorMessage } from "@selfui/utils";
export type FormValues = Record<string, string | boolean>;
type FormOption = { value: string; label: string; disabled?: boolean };
export type FormField = {
  name: string;
  label: string;
  type?:
    "text" | "password" | "number" | "url" | "select" | "checkbox" | "textarea";
  required?: boolean;
  value?: string | number | boolean;
  hint?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | "any";
  pattern?: RegExp;
  disabled?: boolean;
  options?: FormOption[] | ((values: FormValues) => FormOption[]);
  show?: (values: FormValues) => boolean;
};
const fieldOptions = (field: FormField, values: FormValues) =>
  typeof field.options === "function" ? field.options(values) : field.options;
export function FormDialog({
  title,
  fields,
  onClose,
  onSubmit,
  description,
  submitLabel = "保存",
  review = false,
  validate,
}: {
  title: string;
  fields: FormField[];
  onClose: () => void;
  onSubmit: (values: FormValues) => Promise<void>;
  description?: string;
  submitLabel?: string;
  review?: boolean;
  validate?: (values: FormValues) => string | undefined;
}) {
  const id = useId(),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState<FormValues | null>(null);
  const form = useForm<FormValues>({
    defaultValues: Object.fromEntries(
      fields.map((f) => [
        f.name,
        f.type === "checkbox" ? Boolean(f.value) : String(f.value ?? ""),
      ]),
    ),
  });
  const values = form.watch();
  const busy = form.formState.isSubmitting;
  const [invalidField, setInvalidField] = useState<string | null>(null);
  const { setFocus } = form;
  useEffect(() => {
    // Submission temporarily disables controls. Focus after they are enabled again.
    if (!busy && invalidField) {
      setFocus(invalidField);
      setInvalidField(null);
    }
  }, [busy, invalidField, setFocus]);
  const save = form.handleSubmit(async (values) => {
    setError("");
    // Disabled controls still retain their authoritative immutable values.
    for (const f of fields.filter((f) => f.disabled))
      values[f.name] =
        f.type === "checkbox" ? Boolean(f.value) : String(f.value ?? "");
    const shape: Record<string, z.ZodType> = {};
    for (const f of fields.filter((f) => !f.show || f.show(values))) {
      if (f.type === "checkbox") {
        shape[f.name] = f.required
          ? z.literal(true, { error: "请先确认此项" })
          : z.boolean();
        continue;
      }
      shape[f.name] = z.string().superRefine((v, c) => {
        const fail = (message: string) =>
          c.addIssue({ code: "custom", message });
        if (f.required && !v.trim()) fail("请填写" + f.label);
        if (!v.trim()) return;
        if (
          f.type === "number" &&
          (!Number.isFinite(Number(v)) ||
            (f.step !== "any" && !Number.isSafeInteger(Number(v))) ||
            (f.min !== undefined && Number(v) < f.min) ||
            (f.max !== undefined && Number(v) > f.max))
        )
          fail("数值超出允许范围");
        if (f.pattern && !f.pattern.test(v)) fail(f.hint || "格式不正确");
        const options = fieldOptions(f, values);
        if (options && !options.some((o) => o.value === v && !o.disabled))
          fail("请选择可用选项");
      });
    }
    const result = z.looseObject(shape).safeParse(values);
    if (!result.success) {
      for (const issue of result.error.issues)
        form.setError(String(issue.path[0]), { message: issue.message });
      const first = result.error.issues.find(
        (issue) => !fields.find((f) => f.name === issue.path[0])?.disabled,
      );
      setInvalidField(first ? String(first.path[0]) : null);
      return;
    }
    const invalid = validate?.(values);
    if (invalid) {
      setError(invalid);
      return;
    }
    if (review && !confirm) {
      setConfirm(values);
      return;
    }
    try {
      await onSubmit(values);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(v) => !v && onClose()}
      title={title}
      description={description}
      busy={busy}
      footer={
        <>
          <Button
            disabled={busy}
            onClick={() => (confirm ? setConfirm(null) : onClose())}
          >
            {confirm ? "上一步" : "取消"}
          </Button>
          <Button variant="primary" type="submit" form={id} busy={busy}>
            {review && !confirm ? "下一步" : submitLabel}
          </Button>
        </>
      }
    >
      <form id={id} onSubmit={save} noValidate className="sf-form">
        {confirm ? (
          <KeyValue
            items={fields
              .filter(
                (f) => f.type !== "password" && (!f.show || f.show(confirm)),
              )
              .map((f) => ({
                label: f.label,
                value:
                  f.type === "checkbox"
                    ? confirm[f.name]
                      ? "是"
                      : "否"
                    : fieldOptions(f, confirm)?.find(
                        (o) => o.value === confirm[f.name],
                      )?.label || String(confirm[f.name] || "—"),
              }))}
          />
        ) : (
          fields
            .filter((f) => !f.show || f.show(values))
            .map((f) => {
              const fieldId = id + "-" + f.name,
                message = String(form.formState.errors[f.name]?.message || "");
              const registration = form.register(f.name);
              const props = {
                ...(f.type === "select" ? {} : registration),
                id: fieldId,
                "aria-invalid": !!message,
                "aria-describedby": message ? fieldId + "-error" : undefined,
                disabled: busy || f.disabled,
              };
              return f.type === "checkbox" ? (
                <CheckboxField
                  key={f.name}
                  {...registration}
                  id={fieldId}
                  label={f.label}
                  description={f.hint}
                  error={message || undefined}
                  checked={Boolean(values[f.name])}
                  onChange={(event) =>
                    form.setValue(f.name, event.currentTarget.checked, {
                      shouldDirty: true,
                    })
                  }
                  disabled={busy || f.disabled}
                />
              ) : (
                <Field
                  key={f.name}
                  label={f.label}
                  htmlFor={fieldId}
                  error={message || undefined}
                  hint={f.hint}
                >
                  {f.type === "select" ? (
                    <Controller
                      control={form.control}
                      name={f.name}
                      render={({ field }) => (
                        <Select
                          {...props}
                          ref={field.ref}
                          name={field.name}
                          onBlur={field.onBlur}
                          value={String(field.value ?? "")}
                          onValueChange={field.onChange}
                          aria-required={f.required || undefined}
                        >
                          {fieldOptions(f, values)?.map((o) => (
                            <option
                              key={o.value}
                              value={o.value}
                              disabled={o.disabled}
                            >
                              {o.label}
                            </option>
                          ))}
                        </Select>
                      )}
                    />
                  ) : f.type === "textarea" ? (
                    <Textarea {...props} placeholder={f.placeholder} />
                  ) : (
                    <Input
                      {...props}
                      type={f.type || "text"}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      autoComplete={
                        f.type === "password" ? "new-password" : "off"
                      }
                      placeholder={f.placeholder}
                    />
                  )}
                </Field>
              );
            })
        )}
        {error && (
          <p className="ui-field-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}
export function SecretDialog({
  title,
  value,
  onClose,
}: {
  title: string;
  value: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={() => {}}
      title={title}
      description="仅本次显示，请复制并妥善保存。"
      dismissible={false}
      footer={
        <Button variant="primary" onClick={onClose}>
          我已保存
        </Button>
      }
    >
      <CopyValue secret value={value} />
    </Dialog>
  );
}
export function LoadState({
  query,
  children,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  children: ReactNode;
}) {
  if (query.isPending) return <LoadingRows />;
  if (query.isError)
    return (
      <ErrorNotice
        message={getErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
      />
    );
  return <>{children}</>;
}
export type AppShellLink = {
  href: string;
  label: string;
  icon?: ReactNode;
  current?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

/** The same narrow-screen navigation sheet can be opened from a content header. */
export type AppShellSlots = { mobileNavigation: ReactNode };

export function AppShell({
  brand,
  logo,
  layout = "standard",
  content = "page",
  showBrandName = false,
  logoShape = "auto",
  homeHref,
  user,
  avatar,
  links,
  currentHref,
  accountLink,
  navigationHeader,
  navigationFooter,
  accountActions,
  onLogout,
  children,
}: {
  brand: string;
  logo: string;
  layout?: "standard" | "chat";
  content?: "page" | "workspace" | "contained-workspace";
  showBrandName?: boolean;
  logoShape?: "auto" | "square";
  homeHref?: string;
  user?: string;
  avatar?: string;
  links: AppShellLink[];
  currentHref?: string;
  accountLink?: AppShellAccount;
  navigationHeader?: ReactNode;
  navigationFooter?: ReactNode;
  accountActions?: ReactNode;
  onLogout?: () => Promise<void>;
  children: ReactNode | ((slots: AppShellSlots) => ReactNode);
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    mainScrollRef = useRef<HTMLDivElement | null>(null);
  const previous = useRef(currentHref ?? "");
  useEffect(() => {
    setOpen(false);
    if (previous.current !== (currentHref ?? "")) {
      document.querySelector<HTMLElement>("main h1")?.focus();
      const mainScroll = mainScrollRef.current;
      if (mainScroll) {
        if (typeof mainScroll.scrollTo === "function")
          mainScroll.scrollTo({ top: 0, left: 0, behavior: "auto" });
        else {
          mainScroll.scrollTop = 0;
          mainScroll.scrollLeft = 0;
        }
      }
      previous.current = currentHref ?? "";
    }
  }, [currentHref]);
  useEffect(() => {
    const query = matchMedia("(min-width: 900px)");
    const update = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const logout = onLogout
    ? async () => {
        if (busy) return;
        setBusy(true);
        setError("");
        try {
          await onLogout();
        } catch (e) {
          setError("退出未完成：" + getErrorMessage(e));
        } finally {
          setBusy(false);
        }
      }
    : undefined;
  const hasAccountPanel = Boolean(
    (user && user.trim()) || accountActions || onLogout,
  );
  const account = {
    user,
    avatar,
    accountLink,
    currentHref,
    accountActions,
    busy,
    onLogout: logout,
  };
  const inlineNavigation = typeof children === "function";
  const NavigationIcon =
    inlineNavigation && layout === "chat" ? ArrowLeft : Menu;
  const mobileNavigation = (
    <Button
      className="sf-mobile-menu"
      size="icon"
      variant="ghost"
      aria-label="打开导航"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => setOpen(true)}
    >
      <NavigationIcon aria-hidden="true" />
    </Button>
  );
  const nav = (
    <nav className="sf-nav" aria-label="主导航">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          aria-current={
            (l.current ?? currentHref === l.href) ? "page" : undefined
          }
          onClick={(event) => {
            l.onClick?.(event);
            setOpen(false);
          }}
        >
          {l.icon}
          {l.label}
        </a>
      ))}
    </nav>
  );
  const navigation = (
    <div className="sf-navigation-content" data-layout={layout}>
      {navigationHeader && (
        <div className="sf-navigation-header">{navigationHeader}</div>
      )}
      {links.length > 0 && nav}
      {navigationFooter && (
        <div className="sf-navigation-footer">{navigationFooter}</div>
      )}
    </div>
  );
  return (
    <>
      <a
        className="sf-skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        跳到主要内容
      </a>
      <div
        className="sf-shell"
        data-layout={layout}
        data-content={content}
        data-logo-shape={logoShape}
        data-mobile-navigation={inlineNavigation ? "inline" : undefined}
      >
        <aside className="sf-sidebar" aria-label="应用侧栏">
          <a href={homeHref ?? links[0]?.href ?? "#"} className="sf-brand">
            <img src={logo} alt={brand} />
            {showBrandName && (
              <span className="sf-brand-name" aria-hidden="true">
                {brand}
              </span>
            )}
          </a>
          <ScrollArea
            className="sf-navigation-scroll"
            axis="vertical"
            tabIndex={-1}
          >
            {navigation}
          </ScrollArea>
          {hasAccountPanel && <AppShellAccountPanel {...account} />}
        </aside>
        <div className="sf-main">
          {!inlineNavigation && (
            <header className="sf-topbar">
              {mobileNavigation}
              <img className="sf-mobile-logo" src={logo} alt={brand} />
            </header>
          )}
          <ScrollArea
            ref={mainScrollRef}
            className="sf-main-scroll"
            axis="vertical"
            tabIndex={-1}
            aria-label="主要内容"
          >
            <main id="main-content" tabIndex={-1} className="sf-content">
              {error && !open && (
                <p role="alert" className="sf-alert">
                  {error}
                </p>
              )}
              {inlineNavigation ? children({ mobileNavigation }) : children}
            </main>
          </ScrollArea>
        </div>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="导航"
        size="sheet"
        className="sf-nav-dialog"
        footer={
          hasAccountPanel ? (
            <AppShellAccountPanel
              {...account}
              error={error}
              onNavigate={() => setOpen(false)}
            />
          ) : undefined
        }
      >
        {navigation}
      </Dialog>
    </>
  );
}
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="sf-auth">
        <h1>页面暂时无法显示</h1>
        <Button onClick={() => window.location.reload()}>重新加载</Button>
      </div>
    ) : (
      this.props.children
    );
  }
}

export {
  ChatPage,
  ChatHeader,
  ChatWorkspace,
  ChatMessage,
  ChatContent,
  ChatComposer,
  ChatArtifactPanel,
  SandboxPreview,
  type ChatComposerProps,
} from "./chat";
export {
  ResourceWorkspace,
  ResourceBrowserLayout,
  ResourceIcon,
  ResourcePreview,
} from "./resource-workspace";
export { RecordList, RecordRow, type RecordRowProps } from "./record-list";

export {
  DataWorkspace,
  FormGrid,
  InlineNote,
  MetadataSummary,
} from "./data-workspace";

export {
  ChatThread,
  ChatActivity,
  ChatTaskRun,
  ChatExecutionGroup,
  ChatPlan,
  ChatToolCall,
  ChatCommandOutput,
  ChatImageActivity,
  ChatActivityIcon,
  ChatFileDiff,
  ChatApproval,
  ChatMessageActions,
  formatChatTaskDuration,
  type ChatActivityStatus,
  type ChatPlanItem,
  type ChatPlanItemStatus,
  type ChatToolKind,
  type ChatDiffLine,
  type ChatApprovalDecision,
} from "./chat-activity";

export {
  ChatResponse,
  ChatFollowUps,
  ChatSessionNavigation,
  ChatHistorySidebar,
  ChatThinking,
  ChatRunNotice,
  ChatFileList,
  type ChatFollowUpItem,
  type ChatSessionItem,
  type ChatSessionGroup,
  type ChatHistorySidebarProps,
  type ChatFileItem,
} from "./chat-parts";
export {
  ChatConversationSidebar,
  chatHistoryDefaults,
  type ChatConversationSidebarProps,
  type ChatHistoryPreferences,
} from "./chat-conversation-sidebar";
export { ChatActivityViewButton } from "./chat-activity-view-button";
export {
  useChatConversationActions,
  type ChatConversationActions,
  type ChatConversationCommands,
  type ChatConversation,
  type ChatConversationProject,
} from "./chat-conversation-actions";
export { ChatLanding, useChatSidebarWide } from "./chat";
export {
  ChatComposerRunActions,
  ChatMessageQueue,
  ChatInlineMessageEdit,
  useChatComposerCommands,
  type ChatQueuedMessage,
  type ChatSubmitMode,
  type ChatComposerCommand,
  type ChatComposerVoiceAction,
  type ChatComposerEmptyAction,
} from "./chat-composer-interaction";
export {
  ChatComposerMenu,
  ChatComposerModelPicker,
  ChatComposerSpeedPicker,
  ChatComposerSelect,
  ChatComposerAttachmentsMenu,
  ChatComposerPlanButton,
  type ChatComposerMenuProps,
  type ChatComposerChoice,
  type ChatComposerModelChoice,
  type ChatComposerSpeedChoice,
  type ChatComposerModelPreset,
} from "./chat-composer-controls";
export {
  ChatComposerReferences,
  type ChatComposerReference,
} from "./chat-composer-references";
export {
  ChatHeaderActions,
  ChatPageNotice,
  ChatSidebarToggle,
  useChatWorkspaceControls,
} from "./chat-workspace-controls";
export {
  ChatTurn,
  ChatUserMessage,
  ChatPlanProposal,
  ChatReplyActions,
  ChatRetryButton,
  type ChatReplyFeedback,
  type ChatReplyTimestamp,
} from "./chat-message-controls";
export { ChatProjectDialog } from "./chat-project-dialog";
export { ChatCommandActivity, formatChatDuration } from "./chat-activity";
export {
  useChatAttachmentImages,
  useChatAttachmentPicker,
} from "./chat-attachment-interaction";

export {
  ChatChangeSummary,
  ChatFileReview,
  type ChatReviewFile,
} from "./chat-review";

export {
  ChatExploration,
  ChatToolDetails,
  type ChatExplorationStep,
  type ChatToolDetail,
} from "./chat-tool-details";

export { ChatMarkdown } from "./chat-markdown";
export {
  useChatComposerSuggestions,
  type ChatComposerMention,
  type ChatComposerMentionKind,
} from "./chat-composer-suggestions";

export {
  ChatAttachments,
  ChatAttachmentPreview,
  type ChatAttachment,
  type ChatAttachmentImage,
} from "./chat-attachments";
export {
  ChatVoiceSession,
  ChatVoiceButton,
  ChatVoiceStartIcon,
  ChatVoiceControls,
  ChatVoiceWaveform,
  ChatComposerDictationButton,
  useChatVoiceSession,
  useChatDictation,
  formatChatVoiceDuration,
  type ChatVoicePhase,
  type ChatVoiceAvailability,
  type ChatVoiceUnavailableCode,
  type ChatVoiceError,
  type ChatVoiceErrorCode,
  type ChatVoiceTranscriptItem,
  type ChatVoiceTranscriptUpdate,
  type ChatVoiceEventHandlers,
  type ChatVoiceTransport,
  type ChatVoiceSessionController,
  type ChatDictationPhase,
  type ChatDictationEventHandlers,
  type ChatDictationTransport,
} from "./chat-voice";
