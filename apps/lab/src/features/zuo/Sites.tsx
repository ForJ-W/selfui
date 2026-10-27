import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Copy,
  Cpu,
  HardDrive,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  SquareTerminal,
} from "lucide-react";
import {
  Badge,
  Button,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  Field,
  Input,
  KeyValue,
  PageHeader,
  SearchField,
  Select,
  Tabs,
  Toolbar,
  useToast,
  type Tone,
} from "@selfui/core";
import { useDemo, useDemoList, useRefresh } from "../../data/context";
import { siteStatusText, type SiteRecord } from "../../data/types";
import { QueryBoundary, useParamsState } from "../../shared";
import { CapacityMeter } from "../../components/CapacityMeter";
const tones: Record<SiteRecord["status"], Tone> = {
  ALLOCATABLE: "success",
  ISOLATION_LIMITED: "warning",
  DISCOVERED: "neutral",
  OFFLINE: "danger",
  DRAINING: "warning",
};
export function SitesPage() {
  const query = useDemoList("sites"),
    apps = useDemoList("apps"),
    refresh = useRefresh("sites"),
    { repository, scenario } = useDemo(),
    { params, setParam, setValues } = useParamsState(),
    navigate = useNavigate(),
    toast = useToast();
  const [create, setCreate] = useState(false),
    [name, setName] = useState(""),
    [region, setRegion] = useState(""),
    [instance, setInstance] = useState("亚太接入"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [mode, setMode] = useState("CONTAINER"),
    [drain, setDrain] = useState<SiteRecord | null>(null);
  const sites = query.data || [],
    selected = sites.find((x) => x.id === params.get("detail")),
    tab = params.get("tab") || "overview",
    q = params.get("q") || "";
  const visible = sites.filter((s) => `${s.name} ${s.region}`.includes(q));
  useEffect(() => {
    setMode(selected?.runtime || "CONTAINER");
  }, [selected?.id, selected?.runtime]);
  return (
    <>
      <PageHeader
        title="站点"
        actions={
          <Button
            variant="primary"
            disabled={scenario !== "normal"}
            onClick={() => {
              setName("");
              setRegion("");
              setError("");
              setCreate(true);
            }}
          >
            <Plus />
            添加站点
          </Button>
        }
      />
      <Toolbar className="surface standalone-toolbar">
        <SearchField
          label="搜索站点"
          placeholder="搜索站点名称或地区"
          value={q}
          onChange={(v) => setParam("q", v)}
        />
        <span className="toolbar-spacer" />
        <Button
          size="icon"
          variant="ghost"
          busy={query.isFetching}
          onClick={refresh}
          aria-label="刷新站点"
        >
          <RefreshCw />
        </Button>
      </Toolbar>
      <QueryBoundary
        pending={query.isPending}
        error={query.error}
        retry={refresh}
      >
        <div className="site-grid expanded-sites">
          {visible.map((s) => (
            <section className="surface site-card" key={s.id}>
              <div className="section-top">
                <span className="resource-icon icon-accent">
                  <Server />
                </span>
                <Badge tone={tones[s.status]} dot>
                  {siteStatusText[s.status]}
                </Badge>
              </div>
              <button
                className="site-title"
                onClick={() =>
                  setValues({ detail: s.id, tab: "overview" }, false)
                }
              >
                {s.name}
              </button>
              <p className="site-subline">
                {s.runtime === "CONTAINER"
                  ? "Docker"
                  : s.runtime === "HOST"
                    ? "Linux · 可信专属"
                    : "未绑定执行器"}{" "}
                · {s.instance}
              </p>
              {s.runtime ? (
                <div className="capacity-stack">
                  <CapacityMeter
                    label="CPU 配额"
                    value={s.cpuUsed}
                    total={s.cpu}
                    display={`${s.cpuUsed / 1000} / ${s.cpu / 1000} 核`}
                  />
                  <CapacityMeter
                    label="内存配额"
                    value={s.memoryUsed}
                    total={s.memory}
                    display={`${(s.memoryUsed / 1024).toFixed(1)} / ${s.memory / 1024} GiB`}
                  />
                </div>
              ) : (
                <div className="awaiting-site">
                  <SquareTerminal />
                  <span>等待 Agent 接入</span>
                </div>
              )}
              <div className="site-card-footer">
                <span>
                  {apps.data?.filter((a) => a.siteId === s.id).length || 0}{" "}
                  个应用
                </span>
                <Button
                  size="small"
                  variant="ghost"
                  onClick={() =>
                    setValues(
                      {
                        detail: s.id,
                        tab: s.runtime ? "overview" : "install",
                      },
                      false,
                    )
                  }
                >
                  {s.runtime ? "查看详情" : "接入站点"}
                  <ArrowRight />
                </Button>
              </div>
            </section>
          ))}
        </div>
        {!visible.length && (
          <EmptyState title={q ? "没有匹配的站点" : "暂无站点"} />
        )}
      </QueryBoundary>
      <Dialog
        open={create}
        onOpenChange={setCreate}
        title="添加站点"
        busy={busy}
        footer={
          <>
            <Button disabled={busy} onClick={() => setCreate(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              busy={busy}
              type="submit"
              form="site-create"
            >
              创建站点
            </Button>
          </>
        }
      >
        <form
          id="site-create"
          className="form-stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              const id = await repository.createSite({
                name,
                region,
                instance,
              });
              setCreate(false);
              setValues({ detail: id, tab: "install" }, false);
              toast("站点已登记");
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field htmlFor="site-name" label="站点名称">
            <Input
              id="site-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={64}
            />
          </Field>
          <div className="form-two">
            <Field htmlFor="site-region" label="地区（可选）">
              <Input
                id="site-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              />
            </Field>
            <Field htmlFor="site-instance" label="接入实例">
              <Select
                id="site-instance"
                value={instance}
                onValueChange={setInstance}
              >
                <option>亚太接入</option>
                <option>内网接入</option>
              </Select>
            </Field>
          </div>
          {error && (
            <p role="alert" className="ui-field-error">
              {error}
            </p>
          )}
        </form>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setValues({ detail: "", tab: "" }, false);
        }}
        title={selected?.name || "站点详情"}
        size="sheet"
        footer={
          selected && (
            <>
              <Button onClick={() => setValues({ detail: "", tab: "" }, false)}>
                关闭
              </Button>
              {selected.runtime && (
                <Button
                  onClick={() =>
                    navigate(
                      `/zuo/apps?site=${encodeURIComponent(selected.name)}`,
                    )
                  }
                >
                  查看应用
                  <ArrowRight />
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <>
            <div className="detail-meta">
              <Badge tone={tones[selected.status]} dot>
                {siteStatusText[selected.status]}
              </Badge>
              <code>{selected.id}</code>
            </div>
            <Tabs
              value={tab}
              onValueChange={(v) => setParam("tab", v)}
              tabs={[
                { value: "overview", label: "状态与容量" },
                { value: "install", label: "接入配置" },
              ]}
            >
              {tab === "overview" ? (
                <>
                  <KeyValue
                    items={[
                      { label: "接入实例", value: selected.instance },
                      {
                        label: "执行方式",
                        value: selected.runtime || "待接入",
                      },
                      { label: "最近心跳", value: selected.heartbeat },
                      {
                        label: "信任状态",
                        value: !selected.runtime
                          ? "待验证"
                          : selected.runtime === "HOST"
                            ? "可信专属主机"
                            : "独立容器网络",
                      },
                    ]}
                  />
                  {selected.runtime && (
                    <>
                      <div className="capacity-stack">
                        <CapacityMeter
                          label="CPU 配额"
                          value={selected.cpuUsed}
                          total={selected.cpu}
                          display={`${selected.cpuUsed / 1000} / ${selected.cpu / 1000} 核`}
                        />
                        <CapacityMeter
                          label="内存配额"
                          value={selected.memoryUsed}
                          total={selected.memory}
                          display={`${selected.memoryUsed} / ${selected.memory} MiB`}
                        />
                      </div>
                      {selected.runtime === "HOST" && (
                        <p className="compact-warning">
                          HOST 为进程级隔离；配额是预算，不是内核硬限制。
                        </p>
                      )}
                      <Button
                        disabled={scenario !== "normal"}
                        onClick={() => setDrain(selected)}
                      >
                        {selected.status === "DRAINING"
                          ? "恢复调度"
                          : "进入排水"}
                      </Button>
                    </>
                  )}
                </>
              ) : (
                <div className="form-stack">
                  <div className="segmented" aria-label="安装方式">
                    {[
                      ["CONTAINER", "Docker"],
                      ["HOST", "Linux"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        className={mode === value ? "active" : ""}
                        aria-pressed={mode === value}
                        disabled={
                          !!selected.runtime && selected.runtime !== value
                        }
                        onClick={() => setMode(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="small-muted">
                    {selected.runtime
                      ? "已绑定执行器，重新安装不能切换方式。"
                      : "首次 Agent 注册后绑定执行器。"}
                  </p>
                  <ol className="install-steps">
                    <li>
                      <span>1</span>
                      <div>
                        <strong>站点登记</strong>
                        <small>{selected.id}</small>
                      </div>
                      <CheckState />
                    </li>
                    <li>
                      <span>2</span>
                      <div>
                        <strong>
                          安装{" "}
                          {mode === "HOST" ? "Linux Agent" : "Docker Agent"}
                        </strong>
                        <small>连接 {selected.instance}</small>
                      </div>
                    </li>
                    <li>
                      <span>3</span>
                      <div>
                        <strong>验证心跳与运行能力</strong>
                        <small>通过后加入调度池</small>
                      </div>
                    </li>
                  </ol>
                  <CopyValue
                    value={`# 接入配置示意 · 不可执行
# site: ${selected.id}
# executor: ${mode}
# token: DEMO_ONLY_NOT_VALID`}
                  />
                  {mode === "HOST" && (
                    <p className="compact-warning">
                      仅支持可信 Linux 专属主机，需校验独立 ELF 制品。
                    </p>
                  )}
                </div>
              )}
            </Tabs>
          </>
        )}
      </Dialog>
      <ConfirmDialog
        open={!!drain}
        onOpenChange={(v) => {
          if (!v) setDrain(null);
        }}
        title={drain?.status === "DRAINING" ? "恢复站点调度" : "进入排水模式"}
        description={
          drain?.status === "DRAINING"
            ? "该站点将重新接受新部署。"
            : "不再接受新部署，已运行的应用不受影响。"
        }
        confirmLabel="确认"
        danger={false}
        onConfirm={async () => {
          if (drain) await repository.toggleDrain(drain.id);
          toast("调度状态已更新");
        }}
      />
    </>
  );
}
function CheckState() {
  return <ShieldCheck className="success-text" />;
}
