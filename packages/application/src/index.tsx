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
import { LogOut, Menu, Settings } from "lucide-react";
import {
  Button,
  Avatar,
  Dialog,
  Field,
  Input,
  Textarea,
  Select,
  Checkbox,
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
              const props = {
                ...(f.type === "select" ? {} : form.register(f.name)),
                id: fieldId,
                "aria-invalid": !!message,
                "aria-describedby": message ? fieldId + "-error" : undefined,
                disabled: busy || f.disabled,
              };
              return f.type === "checkbox" ? (
                <div key={f.name}>
                  <Checkbox
                    label={f.label}
                    checked={Boolean(values[f.name])}
                    onChange={(e) => form.setValue(f.name, e.target.checked)}
                    disabled={busy || f.disabled}
                  />
                  <span>{f.label}</span>
                  {message && (
                    <p className="ui-field-error" role="alert">
                      {message}
                    </p>
                  )}
                  {f.hint && <small className="muted">{f.hint}</small>}
                </div>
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

export type AppShellAccount = {
  href: string;
  label?: string;
};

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
  user: string;
  avatar?: string;
  links: AppShellLink[];
  currentHref?: string;
  accountLink?: AppShellAccount;
  navigationHeader?: ReactNode;
  navigationFooter?: ReactNode;
  accountActions?: ReactNode;
  onLogout: () => Promise<void>;
  children: ReactNode;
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
      <div className="sf-shell" data-layout={layout} data-content={content} data-logo-shape={logoShape}>
        <ScrollArea
          className="sf-sidebar"
          role="complementary"
          aria-label="应用侧栏"
          axis="vertical"
          tabIndex={-1}
        >
          <a href={homeHref ?? links[0]?.href ?? "#"} className="sf-brand">
            <img src={logo} alt={brand} />
            {showBrandName && <span className="sf-brand-name" aria-hidden="true">{brand}</span>}
          </a>
          {navigationHeader && (
            <div className="sf-navigation-header">{navigationHeader}</div>
          )}
          {links.length > 0 && nav}
          {navigationFooter && (
            <div className="sf-navigation-footer">{navigationFooter}</div>
          )}
          <div className="sf-account">
            {accountLink ? (
              <a
                href={accountLink.href}
                aria-label={accountLink.label ?? "账户设置"}
                aria-current={
                  currentHref === accountLink.href ? "page" : undefined
                }
              >
                <Avatar name={user} src={avatar} />
                <span>{user}</span>
                <Settings aria-hidden="true" />
              </a>
            ) : (
              <span className="sf-account-current">
                <Avatar name={user} src={avatar} />
                <span>{user}</span>
              </span>
            )}
            {accountActions}
            <Button
              size="icon"
              variant="ghost"
              aria-label="退出登录"
              busy={busy}
              onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  await onLogout();
                } catch (e) {
                  setError("退出未完成：" + getErrorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <LogOut />
            </Button>
          </div>
        </ScrollArea>
        <div className="sf-main">
          <header className="sf-topbar">
            <Button
              className="sf-mobile-menu"
              size="icon"
              variant="ghost"
              aria-label="打开导航"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </Button>
            <img className="sf-mobile-logo" src={logo} alt={brand} />
          </header>
          <ScrollArea
            ref={mainScrollRef}
            className="sf-main-scroll"
            axis="vertical"
            tabIndex={-1}
            aria-label="主要内容"
          >
            <main id="main-content" tabIndex={-1} className="sf-content">
              {error && (
                <p role="alert" className="sf-alert">
                  {error}
                </p>
              )}
              {children}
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
      >
        {navigationHeader && (
          <div className="sf-navigation-header">{navigationHeader}</div>
        )}
        {nav}
        {navigationFooter && (
          <div className="sf-navigation-footer">{navigationFooter}</div>
        )}
        {accountLink ? (
          <a
            className="sf-account-link"
            href={accountLink.href}
            aria-label={accountLink.label ?? "账户设置"}
            aria-current={currentHref === accountLink.href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <Avatar name={user} src={avatar} />
            <span>{user}</span>
            <Settings aria-hidden="true" />
          </a>
        ) : (
          <span className="sf-account-link sf-account-current">
            <Avatar name={user} src={avatar} />
            <span>{user}</span>
          </span>
        )}
        {accountActions}
        <Button
          busy={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onLogout();
            } catch (e) {
              setError("退出未完成：" + getErrorMessage(e));
              setOpen(false);
            } finally {
              setBusy(false);
            }
          }}
        >
          退出登录
        </Button>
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

export { ChatPage, ChatHeader, ChatWorkspace, ChatMessage, ChatContent, ChatComposer, ChatArtifactPanel, SandboxPreview, type ChatComposerProps } from "./chat";
export { ResourceWorkspace, ResourceBrowserLayout, ResourceIcon, ResourcePreview } from "./resource-workspace";
export { RecordList, RecordRow, type RecordRowProps } from "./record-list";

export { DataWorkspace, FormGrid, InlineNote, MetadataSummary } from "./data-workspace";

export { ChatThread, ChatActivity, ChatToolCall, ChatCommandOutput, ChatFileDiff, ChatApproval, ChatAttachments, ChatMessageActions, type ChatActivityStatus, type ChatDiffLine, type ChatApprovalDecision, type ChatAttachment } from "./chat-activity";

export { ChatResponse, ChatSessionNavigation, ChatRunNotice, ChatFileList, type ChatSessionItem, type ChatFileItem } from "./chat-parts";

export { ChatChangeSummary, ChatFileReview, type ChatReviewFile } from "./chat-review";

export { ChatExploration, ChatToolDetails, type ChatExplorationStep, type ChatToolDetail } from "./chat-tool-details";

export { ChatMarkdown } from "./chat-markdown";
