import { useState } from "react";
import {
  ActionMenu,
  Avatar,
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  CopyValue,
  Dialog,
  EmptyState,
  ErrorNotice,
  Field,
  Input,
  KeyValue,
  LoadingRows,
  PageHeader,
  Pagination,
  SearchField,
  Select,
  Tabs,
  Toolbar,
  useToast,
} from "@selfui/core";
import { formatBytes, formatDate, parseHttpUrl } from "@selfui/utils";
import {
  Check,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

export function ComponentsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tab, setTab] = useState("details");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const toast = useToast();
  const rows = ["Alpha", "Beta", "Gamma", "Delta"].filter((name) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        eyebrow="COMPONENTS / 0.2"
        title="产品中立的基础组件"
        description="基础包只包含交互原语、可访问性行为和稳定的展示模式，不包含具体产品页面。"
        actions={
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            <Plus aria-hidden="true" />
            新面板
          </Button>
        }
      />

      <div className="lab-grid">
        <section className="lab-card">
          <div className="lab-card-heading">
            <h2>操作与状态</h2>
            <Badge tone="success" dot>
              可用
            </Badge>
          </div>
          <div className="lab-row">
            <Button variant="primary" onClick={() => toast("操作已完成")}>
              主操作
            </Button>
            <Button>次操作</Button>
            <Button variant="ghost">幽灵按钮</Button>
            <Button variant="danger">危险操作</Button>
            <Button busy>提交中</Button>
            <Button disabled>不可用</Button>
          </div>
          <div className="lab-row">
            <Badge tone="neutral">默认</Badge>
            <Badge tone="info" dot>
              信息
            </Badge>
            <Badge tone="success" dot>
              成功
            </Badge>
            <Badge tone="warning" dot>
              警告
            </Badge>
            <Badge tone="danger" dot>
              失败
            </Badge>
          </div>
        </section>

        <section className="lab-card">
          <h2>表单控件</h2>
          <div className="lab-form-grid">
            <Field label="名称" htmlFor="lab-name" hint="支持说明和错误状态">
              <Input id="lab-name" placeholder="输入名称" />
            </Field>
            <Field label="运行策略" htmlFor="lab-policy">
              <Select id="lab-policy" defaultValue="balanced">
                <option value="balanced">均衡</option>
                <option value="fast">优先速度</option>
                <option value="safe">优先安全</option>
              </Select>
            </Field>
            <label className="lab-check">
              <Checkbox label="启用通知" defaultChecked />
              <span>启用通知</span>
            </label>
          </div>
        </section>

        <section className="lab-card lab-span-2">
          <div className="lab-card-heading">
            <div>
              <h2>工具栏与数据行</h2>
              <p>列表结构由宿主决定，分页、搜索、状态和操作仍使用统一组件。</p>
            </div>
            <ActionMenu
              label="更多操作"
              trigger={<MoreHorizontal aria-hidden="true" />}
              items={[
                {
                  label: "刷新",
                  icon: <RefreshCw aria-hidden="true" />,
                  onSelect: () => toast("已刷新"),
                },
                {
                  label: "删除",
                  icon: <Trash2 aria-hidden="true" />,
                  danger: true,
                  onSelect: () => setConfirmOpen(true),
                },
              ]}
            />
          </div>
          <Toolbar className="lab-toolbar">
            <SearchField
              label="搜索示例项"
              value={query}
              onChange={setQuery}
              placeholder="搜索示例项"
            />
            <span className="lab-spacer" />
            <Button size="small" onClick={() => toast("筛选器已重置")}>
              重置
            </Button>
          </Toolbar>
          <div className="lab-list" role="list" aria-label="示例数据行">
            {rows.length ? (
              rows.map((name, index) => (
                <div className="lab-list-row" role="listitem" key={name}>
                  <Avatar name={name} />
                  <div>
                    <strong>{name}</strong>
                    <span>
                      条目 {page} · 第 {index + 1} 行
                    </span>
                  </div>
                  <Badge tone={index % 2 ? "info" : "success"}>
                    {index % 2 ? "处理中" : "正常"}
                  </Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`编辑 ${name}`}
                    onClick={() => toast(`编辑 ${name}`)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                </div>
              ))
            ) : (
              <EmptyState
                title="没有匹配项"
                description="搜索条件由宿主管理，基础包只提供空状态表达。"
              />
            )}
          </div>
          <Pagination
            page={page}
            pageCount={6}
            totalItems={58}
            pageSize={pageSize}
            pageSizeOptions={[10, 25, 50]}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </section>

        <section className="lab-card">
          <h2>信息与标签页</h2>
          <Tabs
            value={tab}
            onValueChange={setTab}
            tabs={[
              { value: "details", label: "详情" },
              { value: "access", label: "访问" },
            ]}
          >
            {tab === "details" ? (
              <KeyValue
                items={[
                  { label: "标识", value: "resource-01" },
                  { label: "状态", value: <Badge tone="success">正常</Badge> },
                  { label: "更新时间", value: "刚刚" },
                ]}
              />
            ) : (
              <CopyValue value="https://example.com/resource-01" />
            )}
          </Tabs>
        </section>

        <section className="lab-card">
          <h2>格式化工具</h2>
          <KeyValue
            items={[
              { label: "容量", value: formatBytes(1572864, "zh-CN") },
              {
                label: "时间",
                value: formatDate("2026-10-28T10:30:00Z", {
                  locale: "zh-CN",
                  timeZone: "Asia/Shanghai",
                }),
              },
              {
                label: "HTTP URL",
                value: parseHttpUrl("https://example.com/docs") ?? "无效",
              },
            ]}
          />
        </section>

        <section className="lab-card">
          <h2>反馈状态</h2>
          <ErrorNotice
            message="示例请求失败，可由宿主决定重试策略。"
            onRetry={() => toast("已请求重试")}
          />
          <div className="lab-skeleton">
            <LoadingRows label="正在加载示例内容" />
          </div>
        </section>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="通用面板"
        description="焦点管理、关闭行为与遮罩由基础组件统一处理。"
        footer={
          <Button variant="primary" onClick={() => setDialogOpen(false)}>
            <Check aria-hidden="true" />
            完成
          </Button>
        }
      >
        <p>宿主只负责内容、数据和行为，不需要重新实现弹层交互。</p>
      </Dialog>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="删除示例项？"
        description="这个动作只影响实验台中的本地状态。"
        confirmLabel="确认删除"
        onConfirm={async () => toast("示例项已删除")}
      />
    </>
  );
}
