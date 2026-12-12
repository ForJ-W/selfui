import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Check, ChevronDown, RefreshCw, Save, ShieldCheck } from "lucide-react";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  CopyValue,
  ErrorNotice,
  Field,
  Input,
  LoadingRows,
  Select,
  useCollapseMotion,
  useToast,
} from "@selfui/core";
import { PasswordInput } from "./auth";

export type AuthenticationConfig = {
  enabled: boolean;
  ssoEnabled: boolean;
  wellKnownUrl: string;
  clientId: string;
  redirectUrl: string;
  clientAuth: "post" | "basic";
  scopes: string;
  pkceMethod: "s256" | "none";
  userIdField: string;
  usernameField: string;
  displayNameField: string;
  emailField: string;
  sessionTimeoutSeconds: number;
};
export type AuthenticationSettingsView = AuthenticationConfig & {
  version: number;
  updatedAt?: string;
  hasClientSecret: boolean;
  passwordRecoveryEnabled: boolean;
  persistent: boolean;
};
export type AuthenticationSettingsInput = AuthenticationConfig & {
  version: number;
  clientSecret?: string;
  clearClientSecret?: boolean;
};
export type AuthenticationProbe = {
  issuer: string;
  avatarSupported: boolean;
  ssoSupported: boolean;
  message: string;
  warnings?: string[];
};
export type AuthenticationSettingsActions = {
  load: (signal: AbortSignal) => Promise<AuthenticationSettingsView>;
  save: (
    value: AuthenticationSettingsInput,
  ) => Promise<AuthenticationSettingsView>;
  test: (value: AuthenticationConfig) => Promise<AuthenticationProbe>;
  onSaved?: (value: AuthenticationSettingsView) => void;
};
const fields = [
  "enabled",
  "ssoEnabled",
  "wellKnownUrl",
  "clientId",
  "redirectUrl",
  "clientAuth",
  "scopes",
  "pkceMethod",
  "userIdField",
  "usernameField",
  "displayNameField",
  "emailField",
  "sessionTimeoutSeconds",
] as const;
const configOf = (v: AuthenticationSettingsView): AuthenticationConfig => ({
  enabled: v.enabled,
  ssoEnabled: v.ssoEnabled,
  wellKnownUrl: v.wellKnownUrl,
  clientId: v.clientId,
  redirectUrl: v.redirectUrl,
  clientAuth: v.clientAuth,
  scopes: v.scopes,
  pkceMethod: v.pkceMethod,
  userIdField: v.userIdField,
  usernameField: v.usernameField,
  displayNameField: v.displayNameField,
  emailField: v.emailField,
  sessionTimeoutSeconds: v.sessionTimeoutSeconds,
});
function parseView(value: AuthenticationSettingsView) {
  if (
    !value ||
    !Number.isSafeInteger(value.version) ||
    value.version < 0 ||
    typeof value.enabled !== "boolean" ||
    typeof value.ssoEnabled !== "boolean" ||
    typeof value.hasClientSecret !== "boolean" ||
    typeof value.passwordRecoveryEnabled !== "boolean" ||
    typeof value.persistent !== "boolean" ||
    typeof value.wellKnownUrl !== "string" ||
    typeof value.clientId !== "string" ||
    typeof value.redirectUrl !== "string" ||
    !["post", "basic"].includes(value.clientAuth) ||
    typeof value.scopes !== "string" ||
    !["s256", "none"].includes(value.pkceMethod) ||
    typeof value.userIdField !== "string" ||
    typeof value.usernameField !== "string" ||
    typeof value.displayNameField !== "string" ||
    typeof value.emailField !== "string" ||
    !Number.isInteger(value.sessionTimeoutSeconds)
  )
    throw new Error("认证配置响应不完整，请确认前后端版本一致");
  return value;
}
const message = (error: unknown) =>
  error instanceof Error ? error.message : "操作失败，请重试";
function validURL(raw: string) {
  try {
    const u = new URL(raw);
    return (
      !u.username &&
      !u.password &&
      !u.hash &&
      (u.protocol === "https:" ||
        (u.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)))
    );
  } catch {
    return false;
  }
}
const mappingFields = [
  { key: "userIdField", label: "用户 ID 字段", placeholder: "sub" },
  {
    key: "usernameField",
    label: "用户名字段",
    placeholder: "preferred_username",
  },
  { key: "displayNameField", label: "显示名称字段", placeholder: "name" },
  { key: "emailField", label: "邮箱字段", placeholder: "email" },
] as const;
const reservedCallbackPaths = [
  "/api",
  "/auth",
  "/v1",
  "/internal",
  "/agent",
  "/assets",
  "/pub",
  "/s",
  "/verify",
  "/healthz",
  "/config.js",
  "/index.html",
  "/favicon.svg",
  "/favicon.ico",
  "/.well-known",
];
function validCallback(raw: string) {
  if (!validURL(raw) || raw.includes("?") || raw.includes("#")) return false;
  const u = new URL(raw);
  // Inspect the literal path too: URL normalizes dot segments before exposing
  // pathname. Never accept aliases that the server or state cookie won't use.
  const rawPath = raw.trim().match(/^https?:\/\/[^/]+(\/.*)$/)?.[1];
  if (!rawPath || rawPath !== u.pathname || /%/.test(rawPath)) return false;
  if (
    !rawPath
      .slice(1)
      .split("/")
      .every((p) => /^[A-Za-z0-9_~.-]+$/.test(p) && p !== "." && p !== "..")
  )
    return false;
  return !reservedCallbackPaths.some(
    (p) => rawPath === p || rawPath.startsWith(p + "/"),
  );
}
function validateProtocol(v: AuthenticationConfig) {
  const errors: Record<string, string> = {};
  const scopes = v.scopes.trim().split(/\s+/).filter(Boolean);
  if (
    !scopes.length ||
    new Set(scopes).size > 64 ||
    v.scopes.length > 2048 ||
    scopes.some((s) => !/^[\x21\x23-\x5B\x5D-\x7E]+$/.test(s))
  )
    errors.scopes = "请填写有效授权范围，以空格分隔（最多 64 个）";
  for (const field of mappingFields) {
    const value = v[field.key].trim();
    if (
      value.length > 128 ||
      !/^[A-Za-z_][A-Za-z0-9_-]*(\.[A-Za-z_][A-Za-z0-9_-]*)*$/.test(value)
    )
      errors[field.key] = "请输入字段名或点分路径，如 user.id";
  }
  return errors;
}
function validate(
  v: AuthenticationConfig,
  secret: string,
  hasSecret: boolean,
  clear: boolean,
) {
  const errors = validateProtocol(v);
  if (v.enabled && !v.clientId.trim()) errors.clientId = "请输入客户端 ID";
  if ((v.enabled || v.wellKnownUrl) && !validURL(v.wellKnownUrl))
    errors.wellKnownUrl = "请输入有效 HTTPS 发现地址（本机开发可用 HTTP）";
  if ((v.enabled || v.redirectUrl) && !validCallback(v.redirectUrl))
    errors.redirectUrl =
      "请使用独立回调路径，不含参数或编码，不占用 API／静态资源路径";
  if (v.enabled && !secret && (!hasSecret || clear))
    errors.clientSecret = "启用前请设置客户端密钥";
  if (
    !Number.isInteger(v.sessionTimeoutSeconds) ||
    v.sessionTimeoutSeconds < 3600 ||
    v.sessionTimeoutSeconds > 2592000
  )
    errors.sessionTimeoutSeconds = "有效期应为 1 小时至 30 天";
  return errors;
}
function AuthCollapse({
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

export function AuthenticationSettings({
  actions,
}: {
  actions: AuthenticationSettingsActions;
}) {
  const id = useId(),
    toast = useToast();
  const [saved, setSaved] = useState<AuthenticationSettingsView | null>(null),
    [draft, setDraft] = useState<AuthenticationConfig | null>(null),
    [secret, setSecret] = useState(""),
    [clear, setClear] = useState(false),
    [error, setError] = useState(""),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [phase, setPhase] = useState<"loading" | "ready" | "error">("loading"),
    [pending, setPending] = useState<"" | "save" | "test">(""),
    [probe, setProbe] = useState<AuthenticationProbe | null>(null),
    [conflict, setConflict] = useState(false),
    [reloadConfirm, setReloadConfirm] = useState(false),
    [loadVersion, setLoadVersion] = useState(0),
    [advancedExpanded, setAdvancedExpanded] = useState(false);
  const alive = useRef(true),
    operation = useRef(false),
    errorFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!errorFocus.current) return;
    document.getElementById(errorFocus.current)?.focus();
    errorFocus.current = null;
  });
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    setPhase("loading");
    setError("");
    actions
      .load(abort.signal)
      .then(parseView)
      .then((view) => {
        if (abort.signal.aborted) return;
        setSaved(view);
        setDraft(configOf(view));
        setSecret("");
        setClear(false);
        setConflict(false);
        setErrors({});
        setProbe(null);
        setPhase("ready");
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          setError(message(e));
          setPhase("error");
        }
      });
    return () => abort.abort();
  }, [actions, loadVersion]);
  const dirty = !!(
    saved &&
    draft &&
    (fields.some((key) => saved[key] !== draft[key]) || secret || clear)
  );
  // Do not silently discard an unsaved authentication draft on browser close.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  if (phase === "loading") return <LoadingRows label="正在加载认证配置" />;
  if (phase === "error" || !draft || !saved)
    return (
      <ErrorNotice
        message={error || "配置无法加载"}
        onRetry={() => setLoadVersion((v) => v + 1)}
      />
    );
  const busy = !!pending;
  function change<K extends keyof AuthenticationConfig>(
    key: K,
    value: AuthenticationConfig[K],
  ) {
    setDraft((v) => (v ? { ...v, [key]: value } : v));
    // A hidden clear-secret choice must not prevent re-enabling authentication.
    if (key === "enabled" && value === true) setClear(false);
    setErrors((v) => ({ ...v, [key]: "" }));
    setProbe(null);
    setError("");
  }
  const currentDraft = draft,
    currentSaved = saved;
  async function save(e: FormEvent) {
    e.preventDefault();
    if (operation.current) return;
    const result = validate(
      currentDraft,
      secret,
      currentSaved.hasClientSecret,
      clear,
    );
    setErrors(result);
    if (Object.keys(result).length) {
      const first = Object.keys(result)[0];
      if (mappingFields.some((f) => f.key === first)) setAdvancedExpanded(true);
      // Focus after React has removed inert from the newly opened panel.
      errorFocus.current = id + "-" + first;
      return;
    }
    operation.current = true;
    setPending("save");
    setError("");
    try {
      const value = parseView(
        await actions.save({
          ...currentDraft,
          version: currentSaved.version,
          ...(secret ? { clientSecret: secret } : {}),
          ...(clear ? { clearClientSecret: true } : {}),
        }),
      );
      if (!alive.current) return;
      setSaved(value);
      setDraft(configOf(value));
      setSecret("");
      setClear(false);
      setConflict(false);
      toast("认证配置已保存并生效");
      actions.onSaved?.(value);
    } catch (e) {
      if (alive.current) {
        setError(message(e));
        setConflict((e as { status?: number })?.status === 409);
      }
    } finally {
      operation.current = false;
      if (alive.current) setPending("");
    }
  }
  async function test() {
    if (operation.current) return;
    const result = validateProtocol(currentDraft);
    if (!validURL(currentDraft.wellKnownUrl))
      result.wellKnownUrl = "请输入有效的发现地址";
    if (Object.keys(result).length) {
      setErrors(result);
      const first = Object.keys(result)[0];
      if (mappingFields.some((f) => f.key === first)) setAdvancedExpanded(true);
      // Focus after React has removed inert from the newly opened panel.
      errorFocus.current = id + "-" + first;
      return;
    }
    operation.current = true;
    setPending("test");
    setError("");
    setProbe(null);
    try {
      const value = await actions.test(currentDraft);
      if (alive.current) setProbe(value);
    } catch (e) {
      if (alive.current) setError(message(e));
    } finally {
      operation.current = false;
      if (alive.current) setPending("");
    }
  }
  return (
    <section className="ui-authentication" aria-labelledby={id + "-title"}>
      <div className="ui-authentication-heading">
        <div>
          <h2 id={id + "-title"}>
            <ShieldCheck aria-hidden="true" />
            统一认证
          </h2>
          <p>保存后生效，无需重启。</p>
        </div>
        <Badge tone={saved.enabled ? "success" : "neutral"} dot>
          {saved.enabled ? "已启用" : "未启用"}
        </Badge>
      </div>
      {!saved.persistent && (
        <p className="ui-authentication-warning" role="status">
          当前使用内存存储，重启会丢失配置。生产环境请使用持久化存储。
        </p>
      )}
      {!saved.passwordRecoveryEnabled && (
        <p className="ui-authentication-warning" role="alert">
          请先设置本地密码，保留配置错误时的恢复入口。
        </p>
      )}
      <form onSubmit={save} noValidate>
        <fieldset
          disabled={busy || !saved.passwordRecoveryEnabled}
          className="ui-authentication-fields"
        >
          <div className="ui-authentication-switch">
            <Checkbox
              label="启用统一认证"
              checked={draft.enabled}
              onChange={(e) => change("enabled", e.target.checked)}
            />
            <span>启用统一认证</span>
          </div>
          <div className="ui-authentication-grid">
            <Field
              label="发现地址"
              htmlFor={id + "-wellKnownUrl"}
              error={errors.wellKnownUrl}
            >
              <Input
                id={id + "-wellKnownUrl"}
                type="url"
                value={draft.wellKnownUrl}
                onChange={(e) => change("wellKnownUrl", e.target.value)}
                placeholder="https://api.example.com/.well-known/openid-configuration"
                autoComplete="off"
                aria-invalid={!!errors.wellKnownUrl}
                aria-describedby={
                  errors.wellKnownUrl ? id + "-wellKnownUrl-error" : undefined
                }
              />
            </Field>
            <Field
              label="客户端 ID"
              htmlFor={id + "-clientId"}
              error={errors.clientId}
            >
              <Input
                id={id + "-clientId"}
                value={draft.clientId}
                onChange={(e) => change("clientId", e.target.value)}
                autoComplete="off"
                maxLength={128}
                aria-invalid={!!errors.clientId}
              />
            </Field>
            <Field
              label="客户端密钥"
              htmlFor={id + "-clientSecret"}
              hint={
                saved.hasClientSecret
                  ? "已保存；留空保留原密钥。"
                  : "密钥仅写入，不会回显。"
              }
              error={errors.clientSecret}
            >
              <PasswordInput
                id={id + "-clientSecret"}
                value={secret}
                onChange={(e) => {
                  setSecret(e.target.value);
                  setClear(false);
                  setErrors((v) => ({ ...v, clientSecret: "" }));
                }}
                autoComplete="new-password"
                placeholder={
                  saved.hasClientSecret ? "输入以替换密钥" : "输入客户端密钥"
                }
                maxLength={4096}
                aria-invalid={!!errors.clientSecret}
              />
            </Field>
            <Field
              label="回调地址"
              htmlFor={id + "-redirectUrl"}
              hint="指向本应用 API，在身份服务登记相同地址；路径可自定义。"
              error={errors.redirectUrl}
            >
              <Input
                id={id + "-redirectUrl"}
                type="url"
                value={draft.redirectUrl}
                onChange={(e) => change("redirectUrl", e.target.value)}
                autoComplete="off"
                aria-invalid={!!errors.redirectUrl}
              />
            </Field>
            <Field label="客户端认证方式" htmlFor={id + "-clientAuth"}>
              <Select
                id={id + "-clientAuth"}
                value={draft.clientAuth}
                disabled={busy || !saved.passwordRecoveryEnabled}
                onValueChange={(value) =>
                  change("clientAuth", value as "post" | "basic")
                }
              >
                <option value="post">POST（默认）</option>
                <option value="basic">HTTP Basic</option>
              </Select>
            </Field>
            <Field
              label="登录有效期（小时）"
              htmlFor={id + "-sessionTimeoutSeconds"}
              hint="1–720 小时，仅影响新会话。"
              error={errors.sessionTimeoutSeconds}
            >
              <Input
                id={id + "-sessionTimeoutSeconds"}
                type="number"
                inputMode="decimal"
                min={1}
                max={720}
                step="any"
                value={draft.sessionTimeoutSeconds / 3600}
                onChange={(e) =>
                  change("sessionTimeoutSeconds", Number(e.target.value) * 3600)
                }
                aria-invalid={!!errors.sessionTimeoutSeconds}
              />
            </Field>
          </div>
          <div className="ui-authentication-grid ui-authentication-protocol-grid">
            <Field
              label="授权范围"
              htmlFor={id + "-scopes"}
              hint="空格分隔，按所填范围申请，不自动追加。"
              error={errors.scopes}
            >
              <Input
                id={id + "-scopes"}
                value={draft.scopes}
                onChange={(e) => change("scopes", e.target.value)}
                maxLength={2048}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!errors.scopes}
                aria-describedby={
                  id + "-scopes-" + (errors.scopes ? "error" : "hint")
                }
              />
            </Field>
            <Field
              label="PKCE"
              htmlFor={id + "-pkceMethod"}
              hint={
                draft.pkceMethod === "s256"
                  ? "推荐 S256；不支持时不会自动降级。"
                  : "仅用于不支持 PKCE 的机密客户端，需客户端密钥。"
              }
            >
              <Select
                id={id + "-pkceMethod"}
                value={draft.pkceMethod}
                onValueChange={(v) =>
                  change("pkceMethod", v as "s256" | "none")
                }
                disabled={busy || !saved.passwordRecoveryEnabled}
                aria-describedby={id + "-pkceMethod-hint"}
              >
                <option value="s256">S256（推荐）</option>
                <option value="none">关闭 PKCE</option>
              </Select>
            </Field>
          </div>
          <AuthCollapse open={draft.pkceMethod === "none"}>
            <p role="status" className="ui-authentication-warning">
              PKCE 已关闭，授权码保护会减弱。身份服务支持时请使用 S256。
            </p>
          </AuthCollapse>
          <div
            className="ui-authentication-advanced"
            data-expanded={advancedExpanded ? "" : undefined}
          >
            <button
              type="button"
              className="ui-authentication-advanced-toggle"
              aria-expanded={advancedExpanded}
              aria-controls={id + "-advanced"}
              onClick={() => setAdvancedExpanded((expanded) => !expanded)}
            >
              高级配置 <ChevronDown aria-hidden="true" />
            </button>
            <div
              id={id + "-advanced"}
              className="ui-authentication-advanced-panel"
              inert={advancedExpanded ? undefined : true}
              aria-hidden={advancedExpanded ? undefined : true}
            >
              <div className="ui-authentication-advanced-inner">
                <p className="ui-field-hint">
                  UserInfo 字段映射，支持 user.id
                  等点分路径；不会改写本地管理员登录名。
                </p>
                <div className="ui-authentication-grid ui-authentication-mapping-grid">
                  {mappingFields.map((field) => (
                    <Field
                      key={field.key}
                      label={field.label}
                      htmlFor={id + "-" + field.key}
                      error={errors[field.key]}
                    >
                      <Input
                        id={id + "-" + field.key}
                        value={draft[field.key]}
                        onChange={(e) => change(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        maxLength={128}
                        autoComplete="off"
                        spellCheck={false}
                        aria-invalid={!!errors[field.key]}
                        aria-describedby={
                          errors[field.key]
                            ? id + "-" + field.key + "-error"
                            : undefined
                        }
                      />
                    </Field>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="ui-authentication-switch">
            <Checkbox
              label="单点登录与退出"
              checked={draft.ssoEnabled}
              onChange={(e) => change("ssoEnabled", e.target.checked)}
            />
            <div>
              单点登录与退出
              <span>统一认证启用时，登录与退出同步身份提供方会话。</span>
            </div>
          </div>
          <AuthCollapse open={saved.hasClientSecret && !draft.enabled}>
            <div className="ui-authentication-switch">
              <Checkbox
                label="清除已保存的密钥"
                checked={clear}
                onChange={(e) => {
                  setClear(e.target.checked);
                  setSecret("");
                }}
              />
              <span>清除已保存的密钥</span>
            </div>
          </AuthCollapse>
        </fieldset>
        <div className="ui-authentication-protocol">
          <span>Authorization Code</span>
        </div>
        {draft.redirectUrl && (
          <CopyValue value={draft.redirectUrl} label="复制回调地址" />
        )}
        <AuthCollapse open={Boolean(probe)}>
          {probe ? (
            <div className="ui-authentication-result" role="status">
              <Check aria-hidden="true" />
              <div>
                <strong>发现文档可用</strong>
                <p>{probe.issuer}</p>
                <p>
                  头像{probe.avatarSupported ? "可用" : "未提供"} · 单点登录
                  {probe.ssoSupported ? "可用" : "未提供"}
                </p>
                <p>{probe.message}</p>
                {probe.warnings?.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </div>
            </div>
          ) : null}
        </AuthCollapse>
        <AuthCollapse open={Boolean(error)}>
          {error ? (
            <p role="alert" className="ui-field-error">
              {error}
            </p>
          ) : null}
        </AuthCollapse>
        <AuthCollapse open={dirty}>
          <p className="ui-field-hint">
            认证配置变更会使旧 OAuth
            会话和未完成的授权失效；本地密码与集成密钥不受影响。
          </p>
        </AuthCollapse>
        <div className="ui-authentication-actions">
          <Button
            onClick={() =>
              dirty ? setReloadConfirm(true) : setLoadVersion((v) => v + 1)
            }
            disabled={busy}
          >
            <RefreshCw />
            重新加载
          </Button>
          <Button
            onClick={() => void test()}
            disabled={busy || !draft.wellKnownUrl}
            busy={pending === "test"}
          >
            测试连接
          </Button>
          <Button
            type="submit"
            variant="primary"
            busy={pending === "save"}
            disabled={
              !dirty || busy || conflict || !saved.passwordRecoveryEnabled
            }
          >
            <Save />
            保存
          </Button>
        </div>
        <AuthCollapse open={conflict}>
          <p role="status" className="ui-field-hint">
            当前草稿已保留，请重新加载最新配置后再修改。
          </p>
        </AuthCollapse>
      </form>
      <ConfirmDialog
        open={reloadConfirm}
        onOpenChange={setReloadConfirm}
        title="放弃未保存的修改？"
        description="重新加载将清除当前草稿和未保存的密钥。"
        confirmLabel="重新加载"
        onConfirm={async () => {
          setReloadConfirm(false);
          setLoadVersion((v) => v + 1);
        }}
      />
    </section>
  );
}
