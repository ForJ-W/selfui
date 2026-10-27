import { useState } from "react";
import { HardDrive, Link2, RefreshCw, ShieldOff } from "lucide-react";
import {
  Badge,
  Button,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  KeyValue,
  PageHeader,
  SearchField,
  Toolbar,
  useToast,
} from "@selfui/core";
import { useDemo, useDemoList, useRefresh } from "../../data/context";
import { formatSize, type ShareRecord } from "../../data/types";
import { CapacityMeter } from "../../components/CapacityMeter";
import { QueryBoundary, useParamsState } from "../../shared";
export function NodesPage() {
  const query = useDemoList("nodes"),
    refresh = useRefresh("nodes"),
    { params, setParam } = useParamsState(),
    q = params.get("q") || "",
    nodes = query.data || [],
    selected = nodes.find((n) => n.id === params.get("detail"));
  const visible = nodes.filter((n) => `${n.name} ${n.region}`.includes(q));
  return (
    <>
      <PageHeader title="存储节点" />
      <Toolbar className="surface standalone-toolbar">
        <SearchField
          label="搜索节点"
          value={q}
          onChange={(v) => setParam("q", v)}
          placeholder="搜索名称或地区"
        />
        <span className="toolbar-spacer" />
        <Button
          variant="ghost"
          size="icon"
          aria-label="刷新节点"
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
        <div className="site-grid expanded-sites">
          {visible.map((n) => (
            <section className="surface site-card" key={n.id}>
              <div className="section-top">
                <span className="resource-icon icon-accent">
                  <HardDrive />
                </span>
                <Badge dot tone={n.online ? "success" : "neutral"}>
                  {n.online ? "在线" : "离线"}
                </Badge>
              </div>
              <button
                className="site-title"
                onClick={() => setParam("detail", n.id, false)}
              >
                {n.name}
              </button>
              <p className="site-subline">
                {n.region} · {n.enabled ? "接受上传" : "已停用"}
              </p>
              <div className="capacity-stack">
                <CapacityMeter
                  label="已用空间"
                  value={n.used}
                  total={n.capacity}
                  display={`${formatSize(n.used)} / ${formatSize(n.capacity)}`}
                />
              </div>
              <div className="site-card-footer">
                <span>{n.files.toLocaleString()} 个文件</span>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => setParam("detail", n.id, false)}
                >
                  详情
                </Button>
              </div>
            </section>
          ))}
        </div>
        {!visible.length && (
          <EmptyState title={q ? "没有匹配的节点" : "暂无节点"} />
        )}
      </QueryBoundary>
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setParam("detail", "", false);
        }}
        title={selected?.name || "节点详情"}
        size="sheet"
      >
        {selected && (
          <>
            <div className="detail-meta">
              <Badge tone={selected.online ? "success" : "neutral"}>
                {selected.online ? "在线" : "离线"}
              </Badge>
              <code>{selected.id}</code>
            </div>
            <KeyValue
              items={[
                { label: "地区", value: selected.region },
                {
                  label: "可用空间",
                  value: formatSize(selected.capacity - selected.used),
                },
                { label: "文件数量", value: selected.files },
                {
                  label: "上传调度",
                  value:
                    selected.enabled && selected.online ? "可用" : "不可用",
                },
                { label: "传输方式", value: "浏览器直连节点" },
              ]}
            />
            <h3 className="section-heading">节点地址</h3>
            <CopyValue value={selected.url} />
          </>
        )}
      </Dialog>
    </>
  );
}
export function SharesPage() {
  const query = useDemoList("shares"),
    refresh = useRefresh("shares"),
    { repository, scenario } = useDemo(),
    [revoke, setRevoke] = useState<ShareRecord | null>(null),
    { params, setParam } = useParamsState(),
    q = params.get("q") || "",
    toast = useToast();
  return (
    <>
      <PageHeader title="分享管理" />
      <section className="surface">
        <Toolbar>
          <SearchField
            label="搜索分享"
            placeholder="搜索文件名"
            value={q}
            onChange={(v) => setParam("q", v)}
          />
          <span className="toolbar-spacer" />
          <Button
            size="icon"
            variant="ghost"
            aria-label="刷新分享"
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
          {query.data?.filter((s) => s.name.includes(q)).length ? (
            <div className="share-list">
              {query.data
                .filter((s) => s.name.includes(q))
                .map((s) => (
                  <div className="share-row" key={s.id}>
                    <span className="resource-icon icon-accent">
                      <Link2 />
                    </span>
                    <div className="share-file">
                      <strong>{s.name}</strong>
                      <small>到期 {s.expires}</small>
                    </div>
                    <Badge tone={s.enabled ? "success" : "neutral"}>
                      {s.enabled ? "有效" : "已撤销"}
                    </Badge>
                    <Button
                      size="small"
                      variant="ghost"
                      disabled={!s.enabled || scenario !== "normal"}
                      onClick={() => setRevoke(s)}
                    >
                      <ShieldOff />
                      撤销
                    </Button>
                  </div>
                ))}
            </div>
          ) : (
            <EmptyState title="暂无分享" />
          )}
        </QueryBoundary>
      </section>
      <ConfirmDialog
        open={!!revoke}
        onOpenChange={(v) => {
          if (!v) setRevoke(null);
        }}
        title="撤销分享"
        description={`「${revoke?.name || ""}」的此分享链接将立即失效。`}
        confirmLabel="撤销链接"
        onConfirm={async () => {
          if (revoke) await repository.revokeShare(revoke.id);
          toast("分享已撤销");
        }}
      />
    </>
  );
}
