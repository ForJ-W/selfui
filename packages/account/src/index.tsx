import { useId, useRef, useState, type ReactNode } from "react";
import { KeyRound, Link2, LogOut, ShieldCheck } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  ErrorNotice,
  Field,
  Input,
  PageHeader,
  useCollapseMotion,
  useToast,
} from "@selfui/core";

function AccountCollapse({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  const motion = useCollapseMotion(open, open ? children : undefined);
  if (!motion.mounted) return null;
  return (
    <div
      ref={motion.ref}
      className="ui-collapse-motion"
      data-open={motion.open ? "true" : "false"}
      aria-hidden={motion.open ? undefined : true}
      inert={motion.open ? undefined : true}
      onTransitionEnd={motion.onTransitionEnd}
    >
      <div className="ui-collapse-motion-inner">{motion.value}</div>
    </div>
  );
}

export type AccountPasswordInput = { oldPassword: string; newPassword: string };
export type AccountSettingsProps = {
  identity: {
    name: string;
    username?: string;
    email?: string;
    avatarUrl?: string;
    role: string;
    authMethod?: string;
  };
  profileState?: "ready" | "loading" | "error";
  profileError?: string;
  onRetry?: () => void;
  password?: {
    enabled?: boolean;
    canChange: boolean;
    hint: string;
    validate: (value: string) => string | undefined;
    onSubmit: (input: AccountPasswordInput) => Promise<void>;
  };
  oauth?: {
    enabled: boolean;
    bound?: boolean;
    identities?: { key: string; provider?: string; name?: string }[];
    onBind?: () => Promise<void>;
    canUnbind?: boolean;
    onUnbind?: (password: string) => Promise<void>;
  };
  keyAccess?: { scopes: string[] };
  securityContent?: ReactNode;
  loggingOut: boolean;
  onLogout: () => Promise<void>;
};

// Authentication method describes this login, never the account's OAuth binding.
export function accountAccessLabel(method?: string) {
  if (method === "password") return "本次登录：密码";
  if (method === "oauth") return "本次登录：OAuth";
  if (method === "api_key") return "访问方式：API Key";
  return undefined;
}

export function AccountSettings({
  identity,
  profileState = "ready",
  profileError,
  onRetry,
  password,
  oauth,
  keyAccess,
  securityContent,
  loggingOut,
  onLogout,
}: AccountSettingsProps) {
  const headingId = useId();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [oauthDialog, setOAuthDialog] = useState<"bind" | "unbind" | null>(
    null,
  );
  const [operation, setOperation] = useState<
    "bind" | "unbind" | "logout" | null
  >(null);
  const [bindError, setBindError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const pending = useRef(false);
  const toast = useToast();
  const ready = profileState === "ready";
  const busy = loggingOut || operation !== null;
  const accessLabel = accountAccessLabel(
    keyAccess ? "api_key" : identity.authMethod,
  );
  const bound = ready ? oauth?.bound : undefined;
  async function perform(kind: "bind" | "logout", action: () => Promise<void>) {
    if (pending.current || loggingOut) return;
    pending.current = true;
    setOperation(kind);
    const report = kind === "bind" ? setBindError : setLogoutError;
    report("");
    try {
      await action();
    } catch (error) {
      report(error instanceof Error ? error.message : "操作失败，请重试。");
    } finally {
      pending.current = false;
      setOperation(null);
    }
  }
  return (
    <div className="ui-account">
      <PageHeader title="账户" />
      <AccountCollapse open={profileState === "error" && Boolean(onRetry)}>
        {onRetry ? (
          <ErrorNotice
            message={profileError || "账户资料读取失败，请重试。"}
            onRetry={onRetry}
          />
        ) : null}
      </AccountCollapse>
      <section
        className="ui-account-card ui-account-identity"
        aria-label="账户信息"
      >
        <Avatar
          className="ui-account-avatar"
          name={identity.name}
          src={identity.avatarUrl}
        />
        <div className="ui-account-name">
          <h2>{identity.name}</h2>
          {identity.username && <p>@{identity.username}</p>}
        </div>
        <div className="ui-account-role">
          <Badge>
            <ShieldCheck aria-hidden="true" />
            {identity.role}
          </Badge>
        </div>
        {(identity.email || accessLabel) && (
          <div className="ui-account-meta">
            {identity.email && <span>{identity.email}</span>}
            {accessLabel && <span>{accessLabel}</span>}
          </div>
        )}
      </section>
      <section
        className="ui-account-card ui-account-security"
        aria-labelledby={headingId}
      >
        <h2 id={headingId}>{keyAccess ? "密钥权限" : "登录与安全"}</h2>
        {keyAccess ? (
          <div className="ui-account-row">
            <span className="ui-account-icon">
              <KeyRound aria-hidden="true" />
            </span>
            <div className="ui-account-row-copy">
              <h3>API Key</h3>
              <p>{keyAccess.scopes.join(" · ") || "无文件操作权限"}</p>
              <p>退出不会撤销集成密钥。</p>
            </div>
          </div>
        ) : (
          <>
            {password && (
              <div className="ui-account-row">
                <span className="ui-account-icon">
                  <KeyRound aria-hidden="true" />
                </span>
                <div className="ui-account-row-copy">
                  <h3>本地密码</h3>
                  {ready && password.enabled !== undefined && (
                    <p>{password.enabled ? "已设置" : "未设置"}</p>
                  )}
                </div>
                {password.canChange && (
                  <Button
                    className="ui-account-action"
                    disabled={busy || !ready}
                    onClick={() => setPasswordOpen(true)}
                  >
                    修改密码
                  </Button>
                )}
              </div>
            )}
            {oauth && (
              <div className="ui-account-row">
                <span className="ui-account-icon">
                  <Link2 aria-hidden="true" />
                </span>
                <div className="ui-account-row-copy">
                  <div className="ui-account-row-title">
                    <h3>统一登录</h3>
                    <Badge tone={bound ? "success" : "neutral"}>
                      {!ready || bound === undefined
                        ? "状态待确认"
                        : bound
                          ? "已绑定"
                          : oauth.enabled
                            ? "未绑定"
                            : "未启用"}
                    </Badge>
                  </div>
                  {profileState === "loading" && (
                    <p role="status">正在读取绑定信息</p>
                  )}
                  {bound &&
                    oauth.identities?.map((binding) => (
                      <p key={binding.key} className="ui-account-binding">
                        {binding.provider && (
                          <strong>{binding.provider}</strong>
                        )}
                        {binding.name && <span>{binding.name}</span>}
                      </p>
                    ))}
                  {bound && !oauth.enabled && <p>授权登录未启用</p>}
                  <AccountCollapse open={Boolean(bindError)}>
                    {bindError ? (
                      <p role="alert" className="ui-field-error">
                        {bindError}
                      </p>
                    ) : null}
                  </AccountCollapse>
                </div>
                {bound && oauth.onUnbind && (
                  <div className="ui-account-unbind">
                    <Button
                      className="ui-account-action"
                      variant="danger"
                      disabled={busy || !ready || !oauth.canUnbind}
                      onClick={() => setOAuthDialog("unbind")}
                    >
                      解除绑定
                    </Button>
                    {!oauth.canUnbind && (
                      <p className="ui-field-hint">
                        没有本地密码，不能解除唯一登录方式。
                      </p>
                    )}
                  </div>
                )}
                {oauth.enabled && bound !== true && oauth.onBind && (
                  <Button
                    className="ui-account-action"
                    busy={operation === "bind"}
                    disabled={busy || !ready || bound !== false}
                    onClick={() => setOAuthDialog("bind")}
                  >
                    绑定账户
                  </Button>
                )}
              </div>
            )}
            {securityContent}
          </>
        )}
      </section>
      <footer className="ui-account-exit" aria-label="退出操作">
        <AccountCollapse open={Boolean(logoutError)}>
          {logoutError ? (
            <p role="alert" className="ui-field-error">
              {logoutError}
            </p>
          ) : null}
        </AccountCollapse>
        <div className="ui-account-exit-actions">
          <Button
            busy={loggingOut || operation === "logout"}
            disabled={operation === "bind" || operation === "unbind"}
            title="退出登录"
            onClick={() => void perform("logout", onLogout)}
          >
            <LogOut aria-hidden="true" />
            退出登录
          </Button>
        </div>
      </footer>
      {oauthDialog && oauth && !keyAccess && (
        <AccountOAuthDialog
          kind={oauthDialog}
          onClose={() => setOAuthDialog(null)}
          onSubmit={async (localPassword) => {
            if (
              !ready ||
              busy ||
              (oauthDialog === "unbind" &&
                (!bound || !oauth.canUnbind || !oauth.onUnbind)) ||
              (oauthDialog === "bind" &&
                (bound !== false || !oauth.enabled || !oauth.onBind))
            )
              throw new Error("账户状态已变更，请刷新后重试。");
            setOperation(oauthDialog);
            try {
              if (oauthDialog === "unbind") {
                await oauth.onUnbind!(localPassword);
                toast("已解除当前应用的 OAuth 绑定");
              } else await oauth.onBind!();
              setOAuthDialog(null);
            } finally {
              setOperation(null);
            }
          }}
        />
      )}
      {passwordOpen && password && !keyAccess && (
        <AccountPasswordDialog
          hint={password.hint}
          validate={password.validate}
          onClose={() => setPasswordOpen(false)}
          onSubmit={async (input) => {
            if (!ready || !password.canChange || loggingOut)
              throw new Error("账户状态已变更，请刷新后重试。");
            await password.onSubmit(input);
            setPasswordOpen(false);
            toast("密码已更新，其他设备会话已失效");
          }}
        />
      )}
    </div>
  );
}

export function AccountPasswordDialog({
  onClose,
  onSubmit,
  validate,
  hint,
}: {
  onClose: () => void;
  onSubmit: (input: AccountPasswordInput) => Promise<void>;
  validate: (value: string) => string | undefined;
  hint: string;
}) {
  const id = useId();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Dialog
      open
      className="ui-account-password-dialog"
      title="修改密码"
      description="修改后，其他设备需重新登录。"
      onOpenChange={(open) => !open && onClose()}
      busy={busy}
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button type="submit" form={id} variant="primary" busy={busy}>
            保存
          </Button>
        </>
      }
    >
      <form
        id={id}
        className="ui-account-password"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending.current) return;
          const data = new FormData(event.currentTarget);
          const oldPassword = String(data.get("oldPassword") || "");
          const newPassword = String(data.get("newPassword") || "");
          const invalid = !oldPassword
            ? "请输入当前密码"
            : validate(newPassword) ||
              (newPassword !== data.get("confirm")
                ? "两次密码不一致"
                : undefined);
          setError(invalid || "");
          if (invalid) return;
          pending.current = true;
          setBusy(true);
          try {
            await onSubmit({ oldPassword, newPassword });
          } catch (error) {
            setError(
              error instanceof Error ? error.message : "修改失败，请重试。",
            );
          } finally {
            pending.current = false;
            setBusy(false);
          }
        }}
      >
        <Field label="当前密码" htmlFor={id + "-old"}>
          <Input
            id={id + "-old"}
            name="oldPassword"
            type="password"
            autoComplete="current-password"
            required
            disabled={busy}
          />
        </Field>
        <Field label="新密码" htmlFor={id + "-new"} hint={hint}>
          <Input
            id={id + "-new"}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            disabled={busy}
          />
        </Field>
        <Field label="确认新密码" htmlFor={id + "-confirm"}>
          <Input
            id={id + "-confirm"}
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            disabled={busy}
          />
        </Field>
        <AccountCollapse open={Boolean(error)}>
          {error ? (
            <p role="alert" className="ui-field-error">
              {error}
            </p>
          ) : null}
        </AccountCollapse>
      </form>
    </Dialog>
  );
}

export function AccountOAuthDialog({
  kind,
  onClose,
  onSubmit,
}: {
  kind: "bind" | "unbind";
  onClose: () => void;
  onSubmit: (password: string) => Promise<void>;
}) {
  const id = useId();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const unbind = kind === "unbind";
  return (
    <Dialog
      open
      className={`ui-account-password-dialog${!unbind && !error ? " ui-account-oauth-confirm" : ""}`}
      title={unbind ? "解除绑定" : "绑定账户"}
      description={
        unbind
          ? "仅解除当前应用的绑定并撤销其 OAuth 会话，不影响本地账户、数据和其他应用。"
          : "将使用身份服务中当前登录的账户。如需更换，请先在身份服务中切换账号，再继续。"
      }
      busy={busy}
      onOpenChange={(open) => !open && onClose()}
      footer={
        <>
          <Button disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button
            type="submit"
            form={id}
            variant={unbind ? "danger" : "primary"}
            busy={busy}
          >
            {unbind ? "确认解除" : "继续绑定"}
          </Button>
        </>
      }
    >
      <form
        id={id}
        className="ui-account-password"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending.current) return;
          const password = String(
            new FormData(event.currentTarget).get("password") || "",
          );
          if (unbind && !password) {
            setError("请输入本地密码");
            return;
          }
          pending.current = true;
          setBusy(true);
          setError("");
          try {
            await onSubmit(password);
          } catch (error) {
            setError(
              error instanceof Error ? error.message : "操作失败，请重试。",
            );
          } finally {
            pending.current = false;
            setBusy(false);
          }
        }}
      >
        {unbind && (
          <Field
            label="本地密码"
            htmlFor={id + "-password"}
            hint="使用 OAuth 登录的设备将退出，请使用本地密码重新登录。"
          >
            <Input
              id={id + "-password"}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={busy}
            />
          </Field>
        )}
        <AccountCollapse open={Boolean(error)}>
          {error ? (
            <p role="alert" className="ui-field-error">
              {error}
            </p>
          ) : null}
        </AccountCollapse>
      </form>
    </Dialog>
  );
}
