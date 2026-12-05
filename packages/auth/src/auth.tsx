import { useEffect, useId, useState, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff, RefreshCw } from "lucide-react";
import { Button, cn, ErrorNotice, Input, type InputProps } from "@selfui/core";

/** Shared presentation for a product-neutral authentication screen. */
export function AuthLayout({
  id = "main-content",
  name,
  logo,
  title,
  description,
  tools,
  plain = false,
  busy,
  children,
  className,
}: {
  id?: string;
  name: string;
  logo: string;
  title: string;
  description?: ReactNode;
  tools?: ReactNode;
  plain?: boolean;
  busy?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const titleId = useId();
  return (
    <main className={cn("sf-login", className)} data-plain={plain || undefined} id={id}>
      {tools && <div className="sf-login-tools">{tools}</div>}
      {!plain && <div className="sf-login-art" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>}
      <section className="sf-login-card" aria-labelledby={titleId} aria-busy={busy || undefined}>
        <div className="sf-login-brand">
          <img src={logo} alt="" />
          <span>{name}</span>
        </div>
        <h1 id={titleId}>{title}</h1>
        {description && <p className="sf-login-description">{description}</p>}
        {children}
      </section>
    </main>
  );
}

export function AuthDivider() {
  return (
    <div className="sf-login-divider">
      <span>或</span>
    </div>
  );
}

export function PasswordInput({
  disabled,
  visibilityLabel = "密码",
  ...props
}: Omit<InputProps, "type"> & {
  visibilityLabel?: string;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (disabled) setVisible(false);
  }, [disabled]);
  return (
    <div className="sf-password-input">
      <Input
        {...props}
        disabled={disabled}
        type={visible ? "text" : "password"}
      />
      <Button
        variant="ghost"
        size="icon"
        disabled={disabled}
        aria-label={`${visible ? "隐藏" : "显示"}${visibilityLabel}`}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </Button>
    </div>
  );
}

/** Keep OAuth loading distinct from an actionable local-password form. */
export function AuthProgress({
  label = "正在连接",
  onLocal,
}: {
  label?: string;
  onLocal?: () => void;
}) {
  return (
    <div className="sf-auth-progress">
      <div
        role="status"
        aria-live="polite"
        className="sf-auth-progress-indicator"
      >
        <span className="sf-auth-progress-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="sr-only">{label}</span>
      </div>
      {onLocal && (
        <Button variant="ghost" onClick={onLocal}>
          密码登录
        </Button>
      )}
    </div>
  );
}

/** Offer recovery only after the app confirms it is already initialized. */
export function AuthError({
  message,
  onRetry,
  onPasswordLogin,
}: {
  message: string;
  onRetry: () => void;
  onPasswordLogin?: () => void;
}) {
  return (
    <div className="sf-auth-error">
      <ErrorNotice message={message} />
      <div className="sf-auth-error-actions">
        {onPasswordLogin && (
          <Button
            variant="primary"
            className="sf-auth-error-password"
            onClick={onPasswordLogin}
          >
            <span>密码登录</span>
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        <Button
          variant={onPasswordLogin ? "ghost" : "secondary"}
          className="sf-auth-error-retry"
          onClick={onRetry}
        >
          <RefreshCw aria-hidden="true" />
          <span>重试</span>
        </Button>
      </div>
    </div>
  );
}

/** Shared full-page bootstrap presentation; the host owns session initialization. */
export function AuthLoadingScreen({ label = "正在加载…", onLocal }: { label?: string; onLocal?: () => void }) {
  return <main className="app-loading" id="main-content" aria-busy="true"><AuthProgress label={label} onLocal={onLocal} /></main>;
}
