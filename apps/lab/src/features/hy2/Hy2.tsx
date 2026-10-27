import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock3,
  KeyRound,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  ShieldOff,
  ShieldX,
  Terminal,
} from "lucide-react";
import {
  ActionMenu,
  Badge,
  Button,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  Field,
  Input,
  PageHeader,
  SearchField,
  Toolbar,
  useToast,
} from "@selfui/core";
import { useDemo, useDemoList, useRefresh } from "../../data/context";
import type { Credential } from "../../data/types";
import { QueryBoundary, useParamsState } from "../../shared";
export const credentialNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "请输入站点 ID")
    .max(64, "站点 ID 最多 64 个字符")
    .regex(
      /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/,
      "使用字母、数字、点、下划线或短横线，以字母或数字开头",
    ),
});
export const keyNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "请输入用途名称")
    .max(40, "用途名称最多 40 个字符"),
});
export function CredentialsPage({
  kind = "credential",
}: {
  kind?: Credential["kind"];
}) {
  const query = useDemoList("credentials"),
    refresh = useRefresh("credentials"),
    { repository, scenario } = useDemo(),
    toast = useToast();
  const { params, setParam, setValues } = useParamsState(),
    q = params.get("q") || "",
    status = params.get("status") || "all";
  const [create, setCreate] = useState(false),
    [issued, setIssued] = useState<{ name: string; value: string } | null>(
      null,
    );
  const [action, setAction] = useState<{
    item: Credential;
    action: "rotate" | "revoke" | "enable";
  } | null>(null);
  const isKey = kind === "api-key",
    items = (query.data || []).filter((x) => x.kind === kind);
  const visible = items.filter(
    (x) =>
      (status === "all" || (status === "active" ? x.enabled : !x.enabled)) &&
      (!q || x.name.toLowerCase().includes(q.toLowerCase())),
  );
  useEffect(() => {
    setCreate(false);
    setIssued(null);
    setAction(null);
  }, [kind]);
  const form = useForm<{ name: string }>({
    resolver: zodResolver(isKey ? keyNameSchema : credentialNameSchema),
    defaultValues: { name: "" },
  });
  function close() {
    setCreate(false);
    setIssued(null);
    form.reset();
  }
  return (
    <>
      <PageHeader
        eyebrow={isKey ? "INTEGRATION KEYS" : "ACCESS CREDENTIALS"}
        title={isKey ? "集成密钥" : "站点凭据"}
        description={
          isKey
            ? "每个集成独立管理，清晰地创建、轮换和撤销。"
            : "明确每个站点的访问状态，让敏感操作有据可循。"
        }
        actions={
          <Button
            variant="primary"
            disabled={scenario !== "normal"}
            onClick={() => {
              form.reset();
              setIssued(null);
              setCreate(true);
            }}
          >
            <Plus />
            {isKey ? "创建密钥" : "签发凭据"}
          </Button>
        }
      />
      <div className="credential-overview">
        <div className="credential-overview-icon">
          <ShieldCheck />
        </div>
        <div>
          <strong>
            {query.isSuccess ? items.filter((x) => x.enabled).length : "—"}{" "}
            个有效
            {isKey ? "密钥" : "凭据"}
          </strong>
          <p>
            {isKey
              ? "仅向可信的服务分发集成密钥。"
              : "按站点独立签发，撤销不会影响其他站点。"}
          </p>
        </div>
        <Badge tone="neutral">演示环境</Badge>
      </div>
      <section className="surface">
        <Toolbar>
          <div className="segmented" aria-label="凭据状态">
            {[
              ["all", "全部"],
              ["active", "有效"],
              ["revoked", "已撤销"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={status === value ? "active" : ""}
                aria-pressed={status === value}
                onClick={() => setParam("status", value)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="toolbar-spacer" />
          <SearchField
            value={q}
            onChange={(v) => setParam("q", v)}
            label={isKey ? "搜索密钥" : "搜索站点"}
            placeholder={isKey ? "搜索用途名称" : "搜索站点 ID"}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label="刷新凭据"
            busy={query.isFetching && !query.isPending}
            onClick={refresh}
          >
            <RefreshCw />
          </Button>
        </Toolbar>
        <QueryBoundary
          pending={query.isPending}
          error={query.error}
          retry={refresh}
        >
          {visible.length ? (
            <div className="resource-list">
              <div className="resource-header credential-columns">
                <span>{isKey ? "用途名称" : "站点 ID"}</span>
                <span>状态</span>
                <span>创建时间</span>
                <span>最后更新</span>
                <span />
              </div>
              {visible.map((item) => (
                <div key={item.id} className="resource-row credential-columns">
                  <div className="resource-name">
                    <span
                      className={`resource-icon ${item.enabled ? "icon-key" : "icon-neutral"}`}
                    >
                      {isKey ? <KeyRound /> : <ShieldCheck />}
                    </span>
                    <span>
                      <strong className={!isKey ? "mono" : ""}>
                        {item.name}
                      </strong>
                      <small className="desktop-only">
                        {isKey ? "独立集成权限" : "独立站点凭据"}
                      </small>
                      <small className="mobile-only">
                        更新于 {item.updated}
                      </small>
                    </span>
                  </div>
                  <Badge tone={item.enabled ? "success" : "neutral"} dot>
                    {item.enabled ? "有效" : "已撤销"}
                  </Badge>
                  <span className="desktop-only row-subtle mono">
                    {item.created}
                  </span>
                  <span className="desktop-only row-subtle mono">
                    {item.updated}
                  </span>
                  <ActionMenu
                    label={`${item.name}的更多操作`}
                    trigger={<MoreHorizontal />}
                    items={[
                      {
                        label: "轮换",
                        icon: <RotateCw />,
                        disabled: !item.enabled || scenario !== "normal",
                        onSelect: () => setAction({ item, action: "rotate" }),
                      },
                      {
                        label: item.enabled ? "撤销" : "重新启用",
                        icon: item.enabled ? <ShieldOff /> : <ShieldCheck />,
                        danger: item.enabled,
                        disabled: scenario !== "normal",
                        onSelect: () =>
                          setAction({
                            item,
                            action: item.enabled ? "revoke" : "enable",
                          }),
                      },
                    ]}
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<ShieldX />}
              title="没有符合条件的记录"
              description="更换筛选条件，或创建一条演示记录试试。"
              action={
                q || status !== "all" ? (
                  <Button onClick={() => setValues({ q: "", status: "" })}>
                    清空筛选
                  </Button>
                ) : undefined
              }
            />
          )}
        </QueryBoundary>
        <footer className="list-footer">
          <span>
            {query.isSuccess ? `${visible.length} 条记录` : "数据尚未加载"}
          </span>
          <span>完整值仅在签发或轮换后展示一次</span>
        </footer>
      </section>
      <div className="security-guidance">
        <KeyRound />
        <div>
          <strong>敏感值，不应一直留在界面上</strong>
          <p>
            结果关闭后即从展示状态中清除。样板生成的值带有 DEMO_ONLY
            标记，不能用于真实认证。
          </p>
        </div>
      </div>
      <Dialog
        open={create || !!issued}
        onOpenChange={(v) => {
          if (!v) close();
        }}
        title={
          issued
            ? "请保存这一次的签发结果"
            : isKey
              ? "创建集成密钥"
              : "签发站点凭据"
        }
        description={
          issued
            ? "关闭后不再显示完整值。这里仅生成不可用于认证的演示文本。"
            : isKey
              ? "为集成填写清晰的用途名称，方便日后识别和撤销。"
              : "使用稳定、唯一的站点 ID 标识访问来源。"
        }
        busy={form.formState.isSubmitting}
        footer={
          issued ? (
            <Button variant="primary" onClick={close}>
              已保存，关闭
            </Button>
          ) : (
            <>
              <Button onClick={close} disabled={form.formState.isSubmitting}>
                取消
              </Button>
              <Button
                type="submit"
                form="issue-form"
                variant="primary"
                busy={form.formState.isSubmitting}
              >
                {isKey ? "创建演示密钥" : "签发演示凭据"}
              </Button>
            </>
          )
        }
      >
        {issued ? (
          <div className="issued-result">
            <span className="issued-icon">
              <CheckCircle2 />
            </span>
            <h3>{issued.name}</h3>
            <Badge tone="warning">仅演示 · 不能用于真实认证</Badge>
            <CopyValue value={issued.value} label="复制演示值" secret />
            <div className="info-callout">
              <Clock3 />
              <p>关闭面板后会清除这段展示值；列表中只保留名称、状态与时间。</p>
            </div>
          </div>
        ) : (
          <form
            id="issue-form"
            className="form-stack"
            onSubmit={form.handleSubmit(async (values) => {
              try {
                setIssued(await repository.issue(kind, values.name));
                toast("已生成一次性演示值");
              } catch (e) {
                form.setError("root", { message: (e as Error).message });
              }
            })}
          >
            <Field
              htmlFor="credential-name"
              label={isKey ? "用途名称" : "站点 ID"}
              hint={
                isKey
                  ? "例如：部署自动化、节点初始化。"
                  : "例如：hk-edge-02。不能包含空格。"
              }
              error={form.formState.errors.name?.message}
            >
              <Input
                id="credential-name"
                autoComplete="off"
                spellCheck={false}
                placeholder={isKey ? "部署自动化" : "hk-edge-02"}
                {...form.register("name")}
                aria-invalid={!!form.formState.errors.name}
                aria-describedby={
                  form.formState.errors.name
                    ? "credential-name-error"
                    : "credential-name-hint"
                }
              />
            </Field>
            {form.formState.errors.root && (
              <p role="alert" className="ui-field-error">
                {form.formState.errors.root.message}
              </p>
            )}
            <div className="info-callout">
              <Terminal />
              <p>
                {isKey
                  ? "真实集成密钥可管理客户端凭据，应仅授予可信服务。"
                  : "正式迁移时保留后端签发流程；此处不会调用 /verify 或管理 API。"}
              </p>
            </div>
          </form>
        )}
      </Dialog>
      <ConfirmDialog
        open={!!action}
        onOpenChange={(v) => {
          if (!v) setAction(null);
        }}
        title={`${action?.action === "rotate" ? "轮换" : action?.action === "enable" ? "重新启用" : "撤销"}「${action?.item.name || ""}」？`}
        description={
          action?.action === "rotate"
            ? "真实环境中，旧值会立即失效，客户端需要更新配置。这里仅模拟更新与一次性展示。"
            : action?.action === "enable"
              ? "模拟恢复此记录的有效状态，不会改变真实权限。"
              : "真实环境中，该凭据将无法继续认证。这里只修改演示状态，不会断开实际连接。"
        }
        confirmLabel={
          action?.action === "rotate"
            ? "模拟轮换"
            : action?.action === "enable"
              ? "模拟启用"
              : "模拟撤销"
        }
        danger={action?.action !== "enable"}
        onConfirm={async () => {
          if (!action) return;
          const result = await repository.credentialAction(
            action.item.id,
            action.action,
          );
          if (result) {
            setIssued(result);
            setCreate(false);
          }
          toast("演示记录已更新");
        }}
      />
    </>
  );
}
