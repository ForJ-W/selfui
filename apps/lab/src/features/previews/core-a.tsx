import { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CapabilityStatusList,
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  CodeBlock,
  DateField,
  EmptyState,
  ErrorNotice,
  Field,
  Input,
  LoadingRows,
  Meter,
  PageHeader,
  Pagination,
  Progress,
  ResourceList,
  Statistic,
  SearchField,
  Select,
  Switch,
  Tag,
  Timeline,
  Toolbar,
  cn,
  useFieldId,
  type Tone,
} from "@selfui/core";
import { Check, Plus, RefreshCw, Tag as TagIcon, Trash2 } from "lucide-react";
import {
  previewBoolean,
  previewControlSize,
  previewNumber,
  previewString,
  type PreviewValues,
} from "./playground";

export function CorePreviewA({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(true);
  const [checkboxFieldChecked, setCheckboxFieldChecked] = useState(true);
  const [checkboxGroupValue, setCheckboxGroupValue] = useState(["email"]);
  const [switchEnabled, setSwitchEnabled] = useState(true);
  const [removedTags, setRemovedTags] = useState<string[]>([]);
  const [choice, setChoice] = useState("balanced");
  const [startDate, setStartDate] = useState<Date | null>(new Date(2026, 9, 15));
  const [error, setError] = useState(false);
  const fieldId = useFieldId("preview-name");
  const searchId = useFieldId("preview-search");
  const generatedId = useFieldId("generated-field");
  const fieldPrefix = previewString(values, "prefix", "generated-field");
  const controlledFieldId = useFieldId(fieldPrefix);
  const controlledPageSize = previewNumber(values, "pageSize", 10);

  useEffect(() => {
    if (id === "pagination") setPageSize(controlledPageSize);
  }, [controlledPageSize, id]);

  switch (id) {
    case "button": {
      const variant = previewString(values, "variant", "primary") as
        "primary" | "secondary" | "ghost" | "danger";
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-demo">
          <Button
            variant={variant}
            size={size}
            busy={previewBoolean(values, "busy")}
            disabled={previewBoolean(values, "disabled")}
          >
            {previewString(values, "label", "保存更改")}
          </Button>
          <p className="docs-preview-result">
            当前：{variant} / {size}
          </p>
          <div className="docs-preview-stack">
            <div className="docs-preview-row">
              <Button variant="primary">主操作</Button>
              <Button>次操作</Button>
              <Button variant="ghost">幽灵按钮</Button>
              <Button variant="danger">危险操作</Button>
            </div>
            <div className="docs-preview-row">
              <Button size="small">小尺寸</Button>
              <Button size="large">大尺寸</Button>
              <Button size="icon" aria-label="添加">
                <Plus aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      );
    }
    case "input": {
      const inputType = previewString(values, "type", "email") as
        "text" | "email" | "password";
      const disabled = previewBoolean(values, "disabled");
      const readOnly = previewBoolean(values, "readOnly");
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-form">
          <Field label="邮箱" htmlFor={fieldId} hint="不会向外部服务发送数据">
            <Input
              id={fieldId}
              type={inputType}
              size={size}
              placeholder={previewString(
                values,
                "placeholder",
                "name@example.com",
              )}
              disabled={disabled}
              readOnly={readOnly}
            />
          </Field>
          <Field label="禁用状态" htmlFor={`${fieldId}-disabled`}>
            <Input
              id={`${fieldId}-disabled`}
              size={size}
              disabled
              value="只读示例"
              readOnly
            />
          </Field>
        </div>
      );
    }
    case "select": {
      const grouped = previewBoolean(values, "grouped", true);
      return (
        <div className="docs-preview-form">
          <Field label="运行策略" htmlFor="preview-select-label">
            <Select
              id="preview-select-label"
              aria-label="运行策略"
              size={previewControlSize(values)}
              value={choice}
              onValueChange={setChoice}
              disabled={previewBoolean(values, "disabled")}
            >
              {grouped ? (
                <>
                  <optgroup label="速度">
                    <option value="fast">优先速度</option>
                  </optgroup>
                  <optgroup label="稳定性">
                    <option value="balanced">均衡</option>
                    <option value="safe">优先安全</option>
                  </optgroup>
                </>
              ) : (
                <>
                  <option value="balanced">均衡</option>
                  <option value="fast">优先速度</option>
                  <option value="safe">优先安全</option>
                </>
              )}
            </Select>
          </Field>
          <p className="docs-preview-result">当前值：{choice}</p>
        </div>
      );
    }
    case "date-field": {
      const dateId = `${fieldId}-date`;
      return (
        <div className="docs-preview-form">
          <Field label="开始日期" htmlFor={dateId} hint="点日历图标或直接键入">
            <DateField
              id={dateId}
              size={previewControlSize(values)}
              weekStartsOn={Number(previewString(values, "weekStartsOn", "1"))}
              clearable={previewBoolean(values, "clearable", true)}
              disabled={previewBoolean(values, "disabled")}
              value={startDate}
              onValueChange={setStartDate}
            />
          </Field>
          <p className="docs-preview-result" aria-live="polite">
            {startDate
              ? `已选择 ${startDate.getFullYear()} 年 ${startDate.getMonth() + 1} 月 ${startDate.getDate()} 日`
              : "尚未选择日期"}
          </p>
        </div>
      );
    }
    case "field": {
      const showError = previewBoolean(values, "error");
      return (
        <div className="docs-preview-form">
          <Field
            label={previewString(values, "label", "工作区名称")}
            htmlFor={`${fieldId}-valid`}
            hint={previewString(values, "hint", "支持英文和中文")}
            error={showError ? "名称已经被占用，请换一个" : undefined}
          >
            <Input
              id={`${fieldId}-valid`}
              aria-invalid={showError || undefined}
              defaultValue="workspace"
            />
          </Field>
          <p className="docs-preview-example-note">
            错误态示例：下方值故意无效，用于展示 HTTPS 路径校验提示。
          </p>
          <Field
            label="回调地址"
            htmlFor={`${fieldId}-error`}
            error="请输入独立的 HTTPS 回调路径"
          >
            <Input
              id={`${fieldId}-error`}
              aria-invalid="true"
              defaultValue="not-a-url"
            />
          </Field>
        </div>
      );
    }
    case "checkbox": {
      const label = previewString(values, "label", "启用通知");
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-stack">
          <label className="docs-preview-check">
            <Checkbox
              label={label}
              size={size}
              checked={selected}
              indeterminate={previewBoolean(values, "indeterminate")}
              disabled={previewBoolean(values, "disabled")}
              onChange={(event) => setSelected(event.target.checked)}
            />
            <span>{label}</span>
          </label>
          <label className="docs-preview-check">
            <Checkbox label="全选部分项目" size={size} indeterminate />
            <span>全选部分项目</span>
          </label>
          <p className="docs-preview-result">checked：{String(selected)}</p>
        </div>
      );
    }
    case "switch": {
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-stack">
          <div className="docs-preview-switches">
            <Switch
              label={previewString(values, "label", "自动保存")}
              size={size}
              checked={switchEnabled}
              disabled={previewBoolean(values, "disabled")}
              onChange={(event) => setSwitchEnabled(event.target.checked)}
            />
            <Switch label="发送使用统计" size={size} defaultChecked />
            <Switch label="保持登录" size={size} disabled />
          </div>
          <p className="docs-preview-result">
            状态：{switchEnabled ? "已开启" : "已关闭"}
          </p>
        </div>
      );
    }
    case "badge": {
      const currentTone = previewString(values, "tone", "success") as Tone;
      const size = previewControlSize(values);
      const tones: { tone: Tone; label: string }[] = [
        { tone: "neutral", label: "默认" },
        { tone: "info", label: "信息" },
        { tone: "success", label: "成功" },
        { tone: "warning", label: "警告" },
        { tone: "danger", label: "失败" },
      ];
      return (
        <div className="docs-preview-stack">
          <div className="docs-preview-row">
            <Badge
              tone={currentTone}
              size={size}
              dot={previewBoolean(values, "dot", true)}
            >
              {previewString(values, "label", "在线")}
            </Badge>
          </div>
          <div className="docs-preview-row">
            {tones.map((item) => (
              <Badge key={item.tone} tone={item.tone} size={size} dot>
                {item.label}
              </Badge>
            ))}
          </div>
        </div>
      );
    }
    case "capability-status-list": {
      const items = [
        { name: "runtime:docker", status: "OK" },
        {
          name: "network:bridge",
          status: "DEGRADED",
          detail: "桥接网络不可用，已回退到默认网络。",
        },
        ...(previewBoolean(values, "showUnavailable", true)
          ? [
              {
                name: "transport:secure-tunnel",
                status: "UNAVAILABLE",
                detail: "未安装传输组件。",
              },
            ]
          : []),
      ];
      return <CapabilityStatusList label="运行能力" items={items} />;
    }
    case "tag": {
      const currentTone = previewString(values, "tone", "info") as Tone;
      const currentVariant = previewString(values, "variant", "soft") as
        "soft" | "outline";
      const label = previewString(values, "label", "设计系统");
      const size = previewControlSize(values);
      const removable = previewBoolean(values, "removable", true);
      const disabled = previewBoolean(values, "disabled");
      const tones: { tone: Tone; label: string }[] = [
        { tone: "neutral", label: "默认" },
        { tone: "info", label: "信息" },
        { tone: "success", label: "成功" },
        { tone: "warning", label: "警告" },
        { tone: "danger", label: "危险" },
      ];
      return (
        <div className="docs-preview-stack">
          <div className="docs-preview-row">
            {removedTags.length > 0 && (
              <Button size="small" onClick={() => setRemovedTags([])}>
                恢复标签
              </Button>
            )}
            {!removedTags.includes("primary") && (
              <Tag
                tone={currentTone}
                variant={currentVariant}
                size={size}
                icon={
                  previewBoolean(values, "showIcon", true) ? (
                    <TagIcon />
                  ) : undefined
                }
                onRemove={
                  removable
                    ? () =>
                        setRemovedTags((current) =>
                          current.includes("primary")
                            ? current
                            : [...current, "primary"],
                        )
                    : undefined
                }
                removeLabel={`移除 ${label}`}
                disabled={disabled}
              >
                {label}
              </Tag>
            )}
            {!removedTags.includes("front") && (
              <Tag
                tone="neutral"
                variant={currentVariant}
                size={size}
                onRemove={() =>
                  setRemovedTags((current) =>
                    current.includes("front") ? current : [...current, "front"],
                  )
                }
                removeLabel="移除前端"
                disabled={disabled}
              >
                前端
              </Tag>
            )}
            <Tag tone="success" variant={currentVariant} size={size}>
              可用
            </Tag>
          </div>
          <div className="docs-preview-row">
            {tones.map((item) => (
              <Tag
                key={item.tone}
                tone={item.tone}
                variant={currentVariant}
                size={size}
              >
                {item.label}
              </Tag>
            ))}
          </div>
          <p className="docs-preview-result">
            {removedTags.length > 0
              ? "示例标签已移除，可恢复后继续测试。"
              : "切换样式、尺寸或执行移除操作。"}
          </p>
        </div>
      );
    }
    case "card": {
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-stack">
          <Card
            title={previewString(values, "title", "生产环境")}
            description={previewString(
              values,
              "description",
              "Asia / Shanghai · 最近更新于 2 分钟前",
            )}
            size={size}
            status={
              previewBoolean(values, "showStatus", true) ? (
                <Badge tone="success" size={size} dot>
                  运行中
                </Badge>
              ) : undefined
            }
            tags={
              previewBoolean(values, "showTags", true) ? (
                <>
                  <Tag size={size} tone="info">
                    API
                  </Tag>
                  <Tag size={size} variant="outline">
                    v2
                  </Tag>
                </>
              ) : undefined
            }
            actions={
              previewBoolean(values, "showAction", true) ? (
                <Button size="small">查看</Button>
              ) : undefined
            }
            footer="过去 24 小时可用性 99.99%"
          >
            <p className="docs-preview-copy">
              卡片正文可组合任意 SelfUI 内容，状态、标签和操作分别保持独立语义。
            </p>
          </Card>
        </div>
      );
    }
    case "resource-list": {
      const layout = previewString(values, "layout", "grid") as "grid" | "list";
      const columns = previewNumber(values, "columns", 3);
      const columnCount = columns >= 3 ? 3 : columns >= 2 ? 2 : 1;
      return (
        <ResourceList
          label="服务资源"
          layout={layout}
          columns={columnCount}
          size={previewControlSize(values)}
          items={[
            {
              id: "api",
              title: "API 网关",
              description: "ap-southeast-1",
              tags: <Tag size="small">公开入口</Tag>,
              status: (
                <Badge tone="success" size="small" dot>
                  运行中
                </Badge>
              ),
              actions: <Button size="small">管理</Button>,
            },
            {
              id: "database",
              title: "主数据库",
              description: "8 vCPU · 32 GB",
              tags: <Tag size="small">内部</Tag>,
              status: (
                <Badge tone="warning" size="small" dot>
                  维护中
                </Badge>
              ),
              actions: <Button size="small">查看</Button>,
            },
            {
              id: "storage",
              title: "对象存储",
              description: "1.8 TB / 5 TB",
              tags: <Tag size="small">归档</Tag>,
              status: (
                <Badge tone="info" size="small" dot>
                  同步中
                </Badge>
              ),
              actions: <Button size="small">详情</Button>,
            },
          ]}
        />
      );
    }
    case "statistic": {
      const size = previewControlSize(values);
      const trendTone = previewString(values, "tone", "success") as Tone;
      return (
        <div className="docs-preview-stat-grid">
          <Statistic
            label={previewString(values, "label", "活跃成员")}
            value={previewNumber(values, "value", 24)}
            unit={previewString(values, "unit", "人")}
            trend={previewString(values, "trend", "+3")}
            trendTone={trendTone}
            hint="较上周"
            size={size}
          />
          <Statistic
            label="部署成功率"
            value="99.8"
            unit="%"
            trend="+0.4%"
            trendTone="success"
            hint="最近 30 天"
            size={size}
          />
          <Statistic
            label="待处理告警"
            value="2"
            trend="需关注"
            trendTone="warning"
            hint="过去 24 小时"
            size={size}
          />
        </div>
      );
    }
    case "timeline": {
      const size = previewControlSize(values);
      return (
        <Timeline
          label={previewString(values, "label", "部署步骤")}
          size={size}
          items={[
            {
              id: "build",
              title: "构建镜像",
              description: "commit 82ad37c · linux/amd64",
              time: "10:20",
              state: "complete",
            },
            {
              id: "upload",
              title: "推送镜像",
              description: "镜像已推送到私有注册表。",
              time: "10:22",
              state: "complete",
            },
            {
              id: "deploy",
              title: "切换生产流量",
              description: "正在验证健康检查和真实请求。",
              time: "10:24",
              state: previewBoolean(values, "showError") ? "error" : "active",
              actions: (
                <Button size="small" variant="ghost">
                  查看日志
                </Button>
              ),
            },
            { id: "verify", title: "完成验收", state: "pending" },
          ]}
        />
      );
    }
    case "progress": {
      const value = previewNumber(values, "value", 72);
      const max = previewNumber(values, "max", 100);
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-stack">
          <Progress
            label={previewString(values, "label", "上传进度")}
            value={value}
            max={max}
            tone={previewString(values, "tone", "success") as Tone}
            showValue={previewBoolean(values, "showValue", true)}
            size={size}
          />
          <Progress
            label="数据迁移"
            value={2}
            max={5}
            valueText="2 / 5 项"
            tone="info"
            size={size}
          />
          <Progress label="等待处理" value={0} tone="neutral" size={size} />
        </div>
      );
    }
    case "meter": {
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-stack">
          <Meter
            label={previewString(values, "label", "内存")}
            used={previewNumber(values, "used", 6.4)}
            total={previewNumber(values, "total", 16)}
            unit={previewString(values, "unit", " GB")}
            tone={previewString(values, "tone", "warning") as Tone}
            showValue={previewBoolean(values, "showValue", true)}
            formatValue={(amount) => amount.toFixed(1)}
            size={size}
          />
          <Meter
            label="CPU"
            used={38}
            total={100}
            unit="%"
            tone="success"
            size={size}
          />
          <Meter
            label="存储"
            used={1.8}
            total={5}
            unit=" TB"
            tone="info"
            formatValue={(amount) => amount.toFixed(1)}
            size={size}
          />
        </div>
      );
    }
    case "code-block": {
      const code = previewString(
        values,
        "code",
        'export function Example() {\n  return <Button variant="primary">保存</Button>;\n}',
      );
      return (
        <CodeBlock
          filename={previewString(values, "filename", "src/Example.tsx")}
          language={previewString(values, "language", "tsx")}
          wrap={previewBoolean(values, "wrap")}
          size={previewControlSize(values)}
          code={code}
          variant={previewString(values, "variant", "panel") === "snippet" ? "snippet" : "panel"}
          actions={
            previewBoolean(values, "showCustomAction", true) ? (
              <Button size="small" variant="ghost">
                在编辑器中打开
              </Button>
            ) : undefined
          }
        />
      );
    }
    case "checkbox-field": {
      return (
        <CheckboxField
          label={previewString(values, "label", "启用通知")}
          description={previewString(
            values,
            "description",
            "只在安全事件发生时发送邮件。",
          )}
          error={
            previewBoolean(values, "showError")
              ? previewString(values, "error", "请确认通知地址")
              : undefined
          }
          size={previewControlSize(values)}
          checked={checkboxFieldChecked}
          disabled={previewBoolean(values, "disabled")}
          onChange={(event) => setCheckboxFieldChecked(event.target.checked)}
        />
      );
    }
    case "checkbox-group": {
      return (
        <CheckboxGroup
          label={previewString(values, "label", "通知方式")}
          description={previewString(
            values,
            "description",
            "可以选择多种渠道。",
          )}
          error={
            previewBoolean(values, "showError")
              ? previewString(values, "error", "至少选择一种通知方式")
              : undefined
          }
          orientation={
            previewString(values, "orientation", "vertical") as
              "vertical" | "horizontal"
          }
          size={previewControlSize(values)}
          required
          value={checkboxGroupValue}
          onChange={setCheckboxGroupValue}
          options={[
            {
              value: "email",
              label: "邮件",
              description: "发送到账户当前邮箱。",
            },
            {
              value: "webhook",
              label: "Webhook",
              description: "推送到自定义 HTTPS 地址。",
            },
            {
              value: "sms",
              label: "短信",
              disabled: true,
            },
          ]}
        />
      );
    }
    case "search-field":
      return (
        <div className="docs-preview-demo">
          <SearchField
            label={previewString(values, "label", "搜索示例成员")}
            size={previewControlSize(values)}
            value={query}
            onChange={setQuery}
            placeholder={previewString(values, "placeholder", "搜索成员")}
          />
          <p className="docs-preview-result" aria-live="polite">
            {query ? `正在搜索“${query}”` : "输入关键词开始搜索"}
          </p>
        </div>
      );
    case "page-header":
      return (
        <PageHeader
          size={previewControlSize(values)}
          eyebrow={previewString(values, "eyebrow", "WORKSPACE")}
          title={previewString(values, "title", "工作区成员")}
          description="管理团队成员、角色和访问状态。"
          actions={
            previewBoolean(values, "showAction", true) ? (
              <Button variant="primary">邀请成员</Button>
            ) : undefined
          }
        />
      );
    case "pagination": {
      // 118 items: the page count has to follow the page size control.
      const pageCount = Math.max(1, Math.ceil(118 / pageSize));
      return (
        <Pagination
          size={previewControlSize(values)}
          page={page}
          pageCount={pageCount}
          totalItems={118}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50]}
          siblingCount={previewNumber(values, "siblingCount", 1)}
          disabled={previewBoolean(values, "disabled")}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      );
    }
    case "toolbar": {
      const size = previewControlSize(values);
      return (
        <Toolbar className="docs-preview-toolbar" size={size}>
          <SearchField
            label="搜索成员"
            value={query}
            onChange={setQuery}
            placeholder="搜索成员"
            size={size}
          />
          <Button size={size}>筛选</Button>
          {previewBoolean(values, "showAdd", true) && (
            <Button size={size} variant="primary">
              <Plus aria-hidden="true" />
              添加
            </Button>
          )}
        </Toolbar>
      );
    }
    case "empty-state":
      return (
        <EmptyState
          size={previewControlSize(values)}
          title={previewString(values, "title", "还没有成员")}
          description={previewString(
            values,
            "description",
            "邀请第一位成员后，他们会出现在这里。",
          )}
          action={
            previewBoolean(values, "showAction", true) ? (
              <Button variant="primary">
                <Plus aria-hidden="true" />
                邀请成员
              </Button>
            ) : undefined
          }
        />
      );
    case "loading-rows":
      return (
        <div className="docs-preview-stack">
          <LoadingRows
            size={previewControlSize(values)}
            label={previewString(values, "label", "正在加载示例成员")}
          />
          <p className="docs-preview-result">
            aria-label：{previewString(values, "label", "正在加载示例成员")}
          </p>
        </div>
      );
    case "error-notice":
      return (
        <div className="docs-preview-demo">
          <ErrorNotice
            size={previewControlSize(values)}
            message={previewString(
              values,
              "message",
              "示例请求失败，重试不会连接真实服务。",
            )}
            onRetry={
              previewBoolean(values, "showRetry", true)
                ? () => setError(false)
                : undefined
            }
            busy={previewBoolean(values, "busy")}
          />
          <Button
            size={previewControlSize(values)}
            onClick={() => setError(!error)}
          >
            {error ? "正在重试" : "切换错误状态"}
          </Button>
        </div>
      );
    case "avatar": {
      const size = previewControlSize(values);
      return (
        <div className="docs-preview-row docs-preview-avatars">
          <Avatar
            name={previewString(values, "name", "Example User")}
            size={size}
          />
          <Avatar
            name={previewString(values, "name", "Example User")}
            size={size}
            src={
              previewString(values, "source", "none") === "valid"
                ? "/favicon.svg"
                : previewString(values, "source", "none") === "invalid"
                  ? "javascript:alert(1)"
                  : undefined
            }
          />
          <Avatar name="Team" size={size} src="/favicon.svg" />
        </div>
      );
    }
    case "use-field-id":
      return (
        <div className="docs-preview-form">
          <Field
            label={`生成的 ID：${controlledFieldId}`}
            htmlFor={controlledFieldId}
            hint="htmlFor 与 input id 完全一致"
          >
            <Input id={controlledFieldId} placeholder="输入内容" />
          </Field>
          <Field
            label="搜索字段"
            htmlFor={`${searchId}-field`}
            hint="同样适用于复杂表单布局"
          >
            <Input id={`${searchId}-field`} placeholder="可聚焦字段" />
          </Field>
        </div>
      );
    case "cn":
      return (
        <div className="docs-preview-demo">
          <div
            className={cn(
              "docs-cn-demo",
              previewBoolean(values, "active") && "docs-cn-demo-active",
              previewBoolean(values, "large") && "docs-cn-demo-large",
              previewString(values, "custom", "custom-theme"),
            )}
          >
            CSS class merge
          </div>
          <p className="docs-preview-result">
            条件状态、调用方 className 与基础类名被合并为稳定字符串。
          </p>
        </div>
      );
    default:
      return null;
  }
}

export const actionMenuIcons = {
  refresh: <RefreshCw aria-hidden="true" />,
  remove: <Trash2 aria-hidden="true" />,
  complete: <Check aria-hidden="true" />,
};
