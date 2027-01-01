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
import { ArrowLeft, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
  AppShellAccountPanel,
  type AppShellAccount,
  type AppShellAccountPanelProps,
  type AppShellThemeControl,
  type AppShellThemeMode,
} from "./app-shell-account";
export {
  AppShellAccountPanel,
  type AppShellAccount,
  type AppShellAccountPanelProps,
  type AppShellThemeControl,
  type AppShellThemeMode,
} from "./app-shell-account";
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
  Tooltip,
  cn,
  type ActionMenuItem,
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
export type AppShellNavigation = "sidebar" | "rail" | "topbar" | "floating";
export type AppShellSurface = "flat" | "inset" | "contrast";
export type AppShellDensity = "comfortable" | "compact";
export type AppShellAccountPlacement = "sidebar" | "header";

export type AppShellLink = {
  href: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  current?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type AppShellSection = {
  id?: string;
  label?: string;
  items: readonly AppShellLink[];
};

/** The same narrow-screen navigation sheet can be opened from a content header. */
export type AppShellSlots = { mobileNavigation: ReactNode };

export function AppShell({
  brand,
  brandSubtitle,
  logo,
  layout = "standard",
  navigation = "sidebar",
  surface = "flat",
  density = "comfortable",
  colorMode,
  content = "page",
  showBrandName = false,
  logoShape = "auto",
  homeHref,
  user,
  userMeta,
  userRole,
  avatar,
  links = [],
  sections,
  secondaryLinks,
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  currentHref,
  accountLink,
  accountItems,
  accountPlacement,
  theme,
  contextPanel,
  contextPanelTitle,
  headerLeading,
  headerActions,
  navigationHeader,
  navigationFooter,
  accountActions,
  onLogout,
  children,
}: {
  brand: string;
  brandSubtitle?: string;
  logo: string;
  layout?: "standard" | "chat";
  navigation?: AppShellNavigation;
  surface?: AppShellSurface;
  density?: AppShellDensity;
  colorMode?: "light" | "dark";
  content?: "page" | "workspace" | "contained-workspace";
  showBrandName?: boolean;
  logoShape?: "auto" | "square";
  homeHref?: string;
  user?: string;
  userMeta?: string;
  userRole?: string;
  avatar?: string;
  links?: AppShellLink[];
  sections?: readonly AppShellSection[];
  secondaryLinks?: readonly AppShellLink[];
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  currentHref?: string;
  accountLink?: AppShellAccount;
  accountItems?: readonly ActionMenuItem[];
  accountPlacement?: AppShellAccountPlacement;
  theme?: AppShellThemeControl;
  contextPanel?: ReactNode;
  contextPanelTitle?: ReactNode;
  headerLeading?: ReactNode;
  headerActions?: ReactNode;
  navigationHeader?: ReactNode;
  navigationFooter?: ReactNode;
  accountActions?: ReactNode;
  onLogout?: () => Promise<void>;
  children: ReactNode | ((slots: AppShellSlots) => ReactNode);
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [localCollapsed, setLocalCollapsed] = useState(defaultCollapsed),
    mainScrollRef = useRef<HTMLDivElement | null>(null);
  const previous = useRef(currentHref ?? "");
  const isCollapsed =
    navigation === "sidebar" && collapsible
      ? (collapsedProp ?? localCollapsed)
      : false;
  const toggleCollapsed = () => {
    const next = !isCollapsed;
    if (collapsedProp === undefined) setLocalCollapsed(next);
    onCollapsedChange?.(next);
  };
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
  const resolvedSections: readonly AppShellSection[] = sections?.length
    ? sections
    : links.length
      ? [{ items: links }]
      : [];
  const hasSecondaryLinks = Boolean(secondaryLinks?.length);
  const hasPrimaryNav =
    resolvedSections.some((section) => section.items.length > 0) ||
    hasSecondaryLinks;
  const firstLinkHref =
    resolvedSections.flatMap((section) => section.items)[0]?.href ??
    secondaryLinks?.[0]?.href ??
    "#";
  const hasAccountPanel = Boolean(
    (user && user.trim()) || theme || accountActions || onLogout,
  );
  const resolvedAccountPlacement: AppShellAccountPlacement =
    navigation === "topbar" || navigation === "floating"
      ? "header"
      : (accountPlacement ?? "sidebar");
  const menuClassName =
    colorMode === "dark" ? "sf-account-menu-dark" : undefined;
  const accountBase = {
    user,
    userMeta,
    userRole,
    avatar,
    accountLink,
    currentHref,
    accountItems,
    theme,
    accountActions,
    menuClassName,
    busy,
    onLogout: logout,
  };
  const inlineNavigation = typeof children === "function";
  const hasContextPanel = Boolean(
    contextPanel || navigationHeader || navigationFooter,
  );
  const showDesktopHeader =
    (navigation === "sidebar" || navigation === "rail") &&
    !inlineNavigation &&
    Boolean(
      headerLeading ||
        headerActions ||
        (hasAccountPanel && resolvedAccountPlacement === "header"),
    );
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
  const renderLink = (
    l: AppShellLink,
    iconOnly: boolean,
    closeSheet: boolean,
  ) => {
    const active = Boolean(l.current ?? currentHref === l.href);
    const anchor = (
      <a
        key={l.href}
        href={l.href}
        aria-current={active ? "page" : undefined}
        aria-label={iconOnly ? l.label : undefined}
        onClick={(event) => {
          l.onClick?.(event);
          if (closeSheet) setOpen(false);
        }}
      >
        {l.icon && (
          <span className="sf-nav-icon" aria-hidden="true">
            {l.icon}
          </span>
        )}
        {!iconOnly && <span className="sf-nav-label">{l.label}</span>}
        {l.badge != null && (
          <span
            className={cn("sf-nav-badge", iconOnly && "sf-nav-badge-dot")}
            aria-hidden={iconOnly ? true : undefined}
          >
            {iconOnly ? null : l.badge}
          </span>
        )}
      </a>
    );
    return iconOnly ? (
      <Tooltip key={l.href} content={l.label}>
        {anchor}
      </Tooltip>
    ) : (
      anchor
    );
  };
  const renderVerticalNav = (iconOnly: boolean, closeSheet: boolean) => (
    <nav
      className={cn("sf-nav", iconOnly && "sf-nav-rail")}
      aria-label="主导航"
    >
      {resolvedSections.map((section, sectionIndex) => (
        <div
          key={section.id ?? section.label ?? sectionIndex}
          className="sf-nav-section"
        >
          {section.label && !iconOnly && (
            <div className="sf-nav-section-label">{section.label}</div>
          )}
          {iconOnly && sectionIndex > 0 && (
            <div className="sf-nav-rail-divider" aria-hidden="true" />
          )}
          <div className="sf-nav-items">
            {section.items.map((l) => renderLink(l, iconOnly, closeSheet))}
          </div>
        </div>
      ))}
      {hasSecondaryLinks && (
        <div className="sf-nav-section sf-nav-secondary">
          {iconOnly && (
            <div className="sf-nav-rail-divider" aria-hidden="true" />
          )}
          <div className="sf-nav-items">
            {secondaryLinks!.map((l) => renderLink(l, iconOnly, closeSheet))}
          </div>
        </div>
      )}
    </nav>
  );
  const renderHorizontalNav = (floating: boolean) => (
    <nav
      className={cn(
        "sf-nav sf-nav-horizontal",
        floating && "sf-nav-floating",
      )}
      aria-label="主导航"
    >
      {resolvedSections.map((section, sectionIndex) => (
        <div
          key={section.id ?? section.label ?? sectionIndex}
          className="sf-nav-hgroup"
        >
          {sectionIndex > 0 && (
            <span className="sf-nav-divider" aria-hidden="true" />
          )}
          {section.items.map((l) => renderLink(l, false, false))}
        </div>
      ))}
      {hasSecondaryLinks && (
        <div className="sf-nav-hgroup">
          <span className="sf-nav-divider" aria-hidden="true" />
          {secondaryLinks!.map((l) => renderLink(l, false, false))}
        </div>
      )}
    </nav>
  );
  const brandLink = (hideText = false) => (
    <a href={homeHref ?? firstLinkHref} className="sf-brand">
      <img src={logo} alt={brand} />
      {showBrandName && !hideText && (
        <span className="sf-brand-copy" aria-hidden="true">
          <span className="sf-brand-name">{brand}</span>
          {brandSubtitle && (
            <span className="sf-brand-subtitle">{brandSubtitle}</span>
          )}
        </span>
      )}
    </a>
  );
  const sidebarNavigation = (
    <div className="sf-navigation-content" data-layout={layout}>
      {navigationHeader && !isCollapsed && (
        <div className="sf-navigation-header">{navigationHeader}</div>
      )}
      {hasPrimaryNav && renderVerticalNav(isCollapsed, true)}
      {navigationFooter && !isCollapsed && (
        <div className="sf-navigation-footer">{navigationFooter}</div>
      )}
    </div>
  );
  const mobileNavigationContent = (
    <div className="sf-navigation-content" data-layout={layout}>
      {navigationHeader && (
        <div className="sf-navigation-header">{navigationHeader}</div>
      )}
      {hasPrimaryNav && renderVerticalNav(false, true)}
      {contextPanel && (
        <div className="sf-mobile-context-panel">{contextPanel}</div>
      )}
      {navigationFooter && (
        <div className="sf-navigation-footer">{navigationFooter}</div>
      )}
    </div>
  );
  const collapseButton = collapsible && navigation === "sidebar" && (
    <Tooltip content={isCollapsed ? "展开侧栏" : "收起侧栏"}>
      <Button
        size="icon"
        variant="ghost"
        className="sf-collapse-toggle"
        aria-label={isCollapsed ? "展开侧栏" : "收起侧栏"}
        aria-expanded={!isCollapsed}
        onClick={toggleCollapsed}
      >
        {isCollapsed ? (
          <PanelLeftOpen size={16} aria-hidden="true" />
        ) : (
          <PanelLeftClose size={16} aria-hidden="true" />
        )}
      </Button>
    </Tooltip>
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
        data-navigation={navigation}
        data-surface={surface}
        data-density={density}
        data-collapsed={
          navigation === "sidebar" && isCollapsed ? "true" : undefined
        }
        data-has-context={
          navigation === "rail" && hasContextPanel ? "true" : undefined
        }
        data-mode={colorMode}
        data-content={content}
        data-logo-shape={logoShape}
        data-mobile-navigation={inlineNavigation ? "inline" : undefined}
      >
        {navigation === "sidebar" && (
          <aside className="sf-sidebar" aria-label="应用侧栏">
            <div className="sf-sidebar-head">
              {brandLink(isCollapsed)}
              {collapseButton}
            </div>
            <ScrollArea
              className="sf-navigation-scroll"
              axis="vertical"
              tabIndex={-1}
            >
              {sidebarNavigation}
            </ScrollArea>
            {hasAccountPanel && resolvedAccountPlacement === "sidebar" && (
              <AppShellAccountPanel
                {...accountBase}
                variant={isCollapsed ? "rail" : "sidebar"}
                menuSide={isCollapsed ? "right" : "top"}
                menuAlign={isCollapsed ? "end" : "start"}
              />
            )}
          </aside>
        )}
        {navigation === "rail" && (
          <>
            <aside className="sf-rail" aria-label="应用侧栏">
              <div className="sf-rail-head">{brandLink(true)}</div>
              <ScrollArea
                className="sf-navigation-scroll"
                axis="vertical"
                tabIndex={-1}
              >
                <div className="sf-navigation-content" data-layout={layout}>
                  {hasPrimaryNav && renderVerticalNav(true, true)}
                </div>
              </ScrollArea>
              {hasAccountPanel && resolvedAccountPlacement === "sidebar" && (
                <AppShellAccountPanel
                  {...accountBase}
                  variant="rail"
                  menuSide="right"
                  menuAlign="end"
                />
              )}
            </aside>
            {hasContextPanel && (
              <aside className="sf-context-panel" aria-label="上下文面板">
                {contextPanelTitle && (
                  <div className="sf-context-panel-head">
                    {contextPanelTitle}
                  </div>
                )}
                <ScrollArea
                  className="sf-context-scroll"
                  axis="vertical"
                  tabIndex={-1}
                >
                  <div className="sf-context-body">
                    {navigationHeader && (
                      <div className="sf-navigation-header">
                        {navigationHeader}
                      </div>
                    )}
                    {contextPanel}
                    {navigationFooter && (
                      <div className="sf-navigation-footer">
                        {navigationFooter}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </aside>
            )}
          </>
        )}
        <div className="sf-main">
          {!inlineNavigation && (
            <header className="sf-topbar">
              {mobileNavigation}
              <img className="sf-mobile-logo" src={logo} alt={brand} />
            </header>
          )}
          {navigation === "topbar" && (
            <>
              <header className="sf-desktop-topbar">
                <div className="sf-topbar-brand">{brandLink(false)}</div>
                {hasPrimaryNav && renderHorizontalNav(false)}
                <div className="sf-topbar-utilities">
                  {headerActions}
                  {hasAccountPanel && (
                    <AppShellAccountPanel
                      {...accountBase}
                      variant="compact"
                      menuSide="bottom"
                      menuAlign="end"
                    />
                  )}
                </div>
              </header>
              {navigationHeader && (
                <div className="sf-subbar">{navigationHeader}</div>
              )}
            </>
          )}
          {navigation === "floating" && (
            <div className="sf-floating-wrap">
              <header className="sf-floating-dock">
                <div className="sf-topbar-brand">{brandLink(false)}</div>
                {hasPrimaryNav && renderHorizontalNav(true)}
                <div className="sf-topbar-utilities">
                  {headerActions}
                  {hasAccountPanel && (
                    <AppShellAccountPanel
                      {...accountBase}
                      variant="compact"
                      menuSide="bottom"
                      menuAlign="end"
                    />
                  )}
                </div>
              </header>
            </div>
          )}
          {showDesktopHeader && (
            <header className="sf-header">
              <div className="sf-header-leading">{headerLeading}</div>
              <div className="sf-header-actions">
                {headerActions}
                {hasAccountPanel && resolvedAccountPlacement === "header" && (
                  <AppShellAccountPanel
                    {...accountBase}
                    variant="compact"
                    menuSide="bottom"
                    menuAlign="end"
                  />
                )}
              </div>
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
              {...accountBase}
              variant="sidebar"
              menuSide="top"
              menuAlign="start"
              menuModal
              error={error}
              onNavigate={() => setOpen(false)}
            />
          ) : undefined
        }
      >
        {mobileNavigationContent}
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
  ChatFloatingDock,
  type ChatFloatingDockMode,
  type ChatFloatingDockProps,
  type ChatFloatingDockStatus,
} from "./chat-floating-dock";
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
