import { useEffect, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  EmptyState,
  ErrorNotice,
  Field,
  Input,
  LoadingRows,
  PageHeader,
  Pagination,
  SearchField,
  Select,
  Switch,
  Tag,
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
  const [switchEnabled, setSwitchEnabled] = useState(true);
  const [removedTags, setRemovedTags] = useState<string[]>([]);
  const [choice, setChoice] = useState("balanced");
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
    case "pagination":
      return (
        <Pagination
          size={previewControlSize(values)}
          page={page}
          pageCount={12}
          totalItems={118}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50]}
          siblingCount={previewNumber(values, "siblingCount", 1)}
          disabled={previewBoolean(values, "disabled")}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      );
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
