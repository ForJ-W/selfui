import { useState } from "react";
import {
  ArrowRight,
  Box,
  Check,
  Circle,
  Globe,
  Layers,
  LoaderCircle,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCw,
  Square,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import {
  ActionMenu,
  Badge,
  Button,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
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
import { statusText, type AppRecord } from "../../data/types";
import { QueryBoundary, useParamsState } from "../../shared";
import { CreateApp } from "./CreateApp";
const tones: Record<AppRecord["status"], Tone> = {
  RUNNING: "success",
  STOPPED: "neutral",
  FAILED: "danger",
  DEPLOYING: "info",
};
const envText = { DEV: "开发", TEST: "测试", PROD: "生产" };
export function AppsPage() {
  const query = useDemoList("apps"),
    refresh = useRefresh("apps"),
    { repository, scenario } = useDemo(),
    toast = useToast(),
    { params, setParam, setValues } = useParamsState();
  const [create, setCreate] = useState(false),
    [stop, setStop] = useState<AppRecord | null>(null),
    [redeploy, setRedeploy] = useState<AppRecord | null>(null);
  const q = params.get("q") || "",
    status = params.get("status") || "",
    site = params.get("site") || "",
    env = params.get("env") || "",
    tab = params.get("tab") || "overview";
  const apps = query.data || [],
    selected = apps.find((x) => x.id === params.get("detail"));
  const visible = apps.filter(
    (x) =>
      (!q || `${x.name} ${x.id}`.toLowerCase().includes(q.toLowerCase())) &&
      (!status || x.status === status) &&
      (!site || x.site === site) &&
      (!env || x.environment === env),
  );
  const open = (id: string, next = "overview") =>
    setValues({ detail: id, tab: next }, false);
  return (
    <>
      <PageHeader
        title="应用"
        actions={
          <Button
            variant="primary"
            disabled={scenario !== "normal"}
            onClick={() => setCreate(true)}
          >
            <Plus />
            创建应用
          </Button>
        }
      />
      <div className="status-filters" aria-label="应用状态">
        {[
          ["", "全部", apps.length],
          [
            "RUNNING",
            "运行中",
            apps.filter((x) => x.status === "RUNNING").length,
          ],
          [
            "FAILED",
            "需关注",
            apps.filter((x) => x.status === "FAILED").length,
          ],
          [
            "STOPPED",
            "已停止",
            apps.filter((x) => x.status === "STOPPED").length,
          ],
        ].map(([value, label, count]) => (
          <button
            key={value}
            className={status === value ? "active" : ""}
            aria-pressed={status === value}
            onClick={() => setParam("status", String(value))}
          >
            {label}
            <span>{query.isSuccess ? count : "—"}</span>
          </button>
        ))}
      </div>
      <section className="surface">
        <Toolbar>
          <SearchField
            value={q}
            onChange={(v) => setParam("q", v)}
            label="搜索应用"
            placeholder="搜索应用名称或 ID"
          />
          <Select
            aria-label="环境"
            value={env}
            onValueChange={(value) => setParam("env", value)}
          >
            <option value="">全部环境</option>
            {Object.entries(envText).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="运行站点"
            value={site}
            onValueChange={(value) => setParam("site", value)}
          >
            <option value="">全部站点</option>
            {[...new Set(apps.map((x) => x.site))].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <Button
            variant="ghost"
            size="icon"
            aria-label="刷新应用"
            busy={query.isFetching}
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
              <div className="resource-header app-columns">
                <span>应用</span>
                <span>状态</span>
                <span>运行站点</span>
                <span>更新于</span>
                <span />
              </div>
              {visible.map((app) => (
                <div className="resource-row app-columns" key={app.id}>
                  <button
                    className="resource-name"
                    onClick={() => open(app.id)}
                    aria-label={`查看 ${app.name}`}
                  >
                    <span
                      className={`resource-icon ${app.status === "FAILED" ? "icon-danger" : "icon-accent"}`}
                    >
                      <Box />
                    </span>
                    <span>
                      <strong>{app.name}</strong>
                      <small>
                        {envText[app.environment]} · {app.version}
                        <span className="mobile-only">
                          {" "}
                          · {app.site.split(" · ")[0]}
                        </span>
                      </small>
                    </span>
                  </button>
                  <div className="row-status">
                    <Badge tone={tones[app.status]} dot>
                      {statusText[app.status]}
                    </Badge>
                  </div>
                  <span className="desktop-only row-subtle">{app.site}</span>
                  <span className="desktop-only row-subtle mono">
                    {app.updated}
                  </span>
                  <ActionMenu
                    label={`${app.name}的更多操作`}
                    trigger={<MoreHorizontal />}
                    items={[
                      {
                        label: "查看详情",
                        icon: <Layers />,
                        onSelect: () => open(app.id),
                      },
                      {
                        label: "查看日志",
                        icon: <Terminal />,
                        onSelect: () => open(app.id, "logs"),
                      },
                      {
                        label: "重新部署",
                        icon: <RotateCw />,
                        disabled:
                          app.status === "DEPLOYING" || scenario !== "normal",
                        onSelect: () => setRedeploy(app),
                      },
                      {
                        label: "停止应用",
                        icon: <Square />,
                        danger: true,
                        disabled:
                          app.status !== "RUNNING" || scenario !== "normal",
                        onSelect: () => setStop(app),
                      },
                    ]}
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title={q || status || site || env ? "没有匹配的应用" : "暂无应用"}
              action={
                q || status || site || env ? (
                  <Button
                    onClick={() =>
                      setValues({ q: "", status: "", site: "", env: "" })
                    }
                  >
                    清除筛选
                  </Button>
                ) : undefined
              }
            />
          )}
        </QueryBoundary>
        <div className="list-footer">
          <span>
            {visible.length} / {apps.length} 个应用
          </span>
        </div>
      </section>
      <CreateApp
        open={create}
        onOpenChange={setCreate}
        onCreated={(id) => {
          open(id, "deployments");
          toast("模拟部署已开始");
        }}
      />
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setValues({ detail: "", tab: "" }, false);
        }}
        title={selected?.name || "应用详情"}
        size="sheet"
        className="application-sheet"
        footer={
          selected && (
            <>
              <Button onClick={() => setValues({ detail: "", tab: "" }, false)}>
                关闭
              </Button>
              <Button
                variant="primary"
                disabled={
                  selected.status === "DEPLOYING" || scenario !== "normal"
                }
                onClick={() => setRedeploy(selected)}
              >
                <RotateCw />
                重新部署
              </Button>
            </>
          )
        }
      >
        {selected && (
          <>
            <div className="detail-meta">
              <Badge tone={tones[selected.status]} dot>
                {statusText[selected.status]}
              </Badge>
              <Badge>{envText[selected.environment]}</Badge>
              <code>{selected.id}</code>
            </div>
            <Tabs
              value={tab}
              onValueChange={(v) => setParam("tab", v)}
              tabs={[
                { value: "overview", label: "概览" },
                { value: "deployments", label: "部署记录" },
                { value: "logs", label: "运行日志" },
              ]}
            >
              {tab === "overview" ? (
                <>
                  <KeyValue
                    items={[
                      { label: "运行站点", value: selected.site },
                      {
                        label: "应用来源",
                        value: <code>{selected.image}</code>,
                      },
                      { label: "当前版本", value: selected.version },
                      { label: "服务端口", value: selected.port },
                      {
                        label: "CPU / 内存",
                        value: `${selected.cpu} / ${selected.memory}`,
                      },
                      { label: "访问策略", value: "平台 SSO" },
                    ]}
                  />
                  {selected.domain !== "—" && (
                    <>
                      <h3 className="section-heading">
                        <Globe />
                        访问地址
                      </h3>
                      <CopyValue value={selected.domain} />
                    </>
                  )}
                  {selected.status === "FAILED" && (
                    <div className="warning-callout">
                      <TriangleAlert />
                      <div>
                        <strong>健康检查失败</strong>
                        <p>服务端口未响应。</p>
                        <Button
                          size="small"
                          onClick={() => setParam("tab", "logs")}
                        >
                          查看日志
                          <ArrowRight />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              ) : tab === "deployments" ? (
                <>
                  <div className="section-top">
                    <h3>{selected.version}</h3>
                    <Badge tone={tones[selected.status]}>
                      {statusText[selected.status]}
                    </Badge>
                  </div>
                  <ol className="deployment-steps">
                    {[
                      "检查运行环境",
                      "准备应用来源",
                      "启动应用",
                      "验证服务健康",
                    ].map((label, i) => (
                      <li
                        key={label}
                        className={
                          selected.deploymentStep > i
                            ? "complete"
                            : selected.deploymentStep === i &&
                                selected.status === "DEPLOYING"
                              ? "active"
                              : ""
                        }
                      >
                        <span className="step-icon">
                          {selected.deploymentStep > i ? (
                            <Check />
                          ) : selected.deploymentStep === i &&
                            selected.status === "DEPLOYING" ? (
                            <LoaderCircle className="ui-spin" />
                          ) : (
                            <Circle />
                          )}
                        </span>
                        <div>
                          <strong>{label}</strong>
                          <p>
                            {selected.deploymentStep > i
                              ? "已完成"
                              : selected.status === "FAILED" &&
                                  selected.deploymentStep === i
                                ? "失败"
                                : selected.deploymentStep === i &&
                                    selected.status === "DEPLOYING"
                                  ? "进行中"
                                  : "待执行"}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <pre className="log-view compact-log">
                    {selected.logs.slice(-2).join("\n")}
                  </pre>
                </>
              ) : (
                <>
                  <div className="section-top">
                    <h3>
                      <Terminal />
                      运行日志
                    </h3>
                    <Badge>示例</Badge>
                  </div>
                  <pre className="log-view">
                    {selected.logs.join("\n") || "暂无日志"}
                  </pre>
                </>
              )}
            </Tabs>
          </>
        )}
      </Dialog>
      <ConfirmDialog
        open={!!redeploy}
        onOpenChange={(v) => {
          if (!v) setRedeploy(null);
        }}
        title={`重新部署「${redeploy?.name || ""}」`}
        description="重新部署期间服务可能短暂中断。"
        confirmLabel="模拟部署"
        danger={false}
        onConfirm={async () => {
          if (redeploy) {
            await repository.deploy(redeploy.id);
            open(redeploy.id, "deployments");
            toast("模拟部署已开始");
          }
        }}
      />
      <ConfirmDialog
        open={!!stop}
        onOpenChange={(v) => {
          if (!v) setStop(null);
        }}
        title={`停止「${stop?.name || ""}」`}
        description="停止后应用将不可访问，数据保留。"
        confirmLabel="模拟停止"
        onConfirm={async () => {
          if (stop) await repository.stopApp(stop.id);
          toast("已停止");
        }}
      />
    </>
  );
}
