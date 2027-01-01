import { chatDocs } from "../../docs/chat";
import {
  Button,
  Field,
  Input,
  Select,
  Switch,
  type ControlSize,
} from "@selfui/core";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

export type PreviewValue = string | number | boolean;
export type PreviewValues = Record<string, PreviewValue>;

type BaseControl = {
  key: string;
  label: string;
};

export type PreviewControl =
  | (BaseControl & {
      kind: "select";
      initial: string;
      options: { value: string; label: string }[];
    })
  | (BaseControl & { kind: "toggle"; initial: boolean })
  | (BaseControl & {
      kind: "text";
      initial: string;
      placeholder?: string;
    })
  | (BaseControl & {
      kind: "number";
      initial: number;
      min?: number;
      max?: number;
      step?: number;
    });

const select = (
  key: string,
  label: string,
  initial: string,
  options: [string, string][],
): PreviewControl => ({
  kind: "select",
  key,
  label,
  initial,
  options: options.map(([value, optionLabel]) => ({
    value,
    label: optionLabel,
  })),
});

const toggle = (
  key: string,
  label: string,
  initial = false,
): PreviewControl => ({ kind: "toggle", key, label, initial });

const text = (
  key: string,
  label: string,
  initial: string,
  placeholder?: string,
): PreviewControl => ({ kind: "text", key, label, initial, placeholder });

const number = (
  key: string,
  label: string,
  initial: number,
  min?: number,
  max?: number,
  step = 1,
): PreviewControl => ({ kind: "number", key, label, initial, min, max, step });

const sizeOptions: [string, string][] = [
  ["small", "小"],
  ["default", "默认"],
  ["large", "大"],
];

const toneOptions: [string, string][] = [
  ["neutral", "中性"],
  ["info", "信息"],
  ["success", "成功"],
  ["warning", "警告"],
  ["danger", "危险"],
];

// Every catalogue example exposes at least one safe local state control so the
// public preview contract remains interactive even when its primary value is
// supplied by the host.
const catalogueControlIds = [
  "affix", "autocomplete", "code-editor", "collapse", "color-swatch-group", "data-table", "disclosure", "feedback-provider", "file-dropzone", "file-picker", "gradient-text", "icon", "image-viewer", "infinite-list", "inline-alert", "number-field", "page-loading", "popover", "radio-group", "result-state", "selected-files", "skeleton", "slider", "spinner", "surface", "tag-input", "text-field", "theme-mode-button", "toast-provider", "tooltip", "app-shell-account-panel", "data-workspace", "form-grid", "inline-note", "metadata-summary", "record-list", "record-row", "resource-browser-layout", "resource-icon", "resource-preview", "resource-workspace", "auth-loading-screen", "chat-activity-icon", "chat-composer-plan-button", "chat-composer-references", "chat-markdown", "chat-page-notice", "chat-retry-button", "chat-sidebar-toggle", "chat-turn", "chat-voice-start-icon",
] as const;
export const previewControls: Record<string, PreviewControl[]> = {
  ...Object.fromEntries(chatDocs.map((doc) => [doc.id, [text("label", "示例文案", doc.name)]])),
  "chat-floating-dock": [
    text("label", "标题", "检查桌面状态"),
    select("mode", "形态", "expanded", [
      ["pill", "胶囊收起 (pill)"],
      ["peek", "预览条 (peek)"],
      ["expanded", "向上展开 (expanded)"],
    ]),
    select("status", "状态", "running", [
      ["idle", "空闲"],
      ["running", "执行中"],
      ["complete", "已完成"],
      ["error", "异常"],
    ]),
  ],
  textarea: [select("size", "尺寸", "default", sizeOptions), toggle("disabled", "禁用"), toggle("readOnly", "只读")],
  form: [
    select("size", "尺寸", "default", sizeOptions),
    select("layout", "布局", "horizontal", [
      ["vertical", "垂直"],
      ["horizontal", "水平"],
    ]),
    select("labelAlign", "标签对齐", "left", [
      ["left", "左对齐"],
      ["right", "右对齐"],
    ]),
  ],
  "form-row": [number("columns", "列数", 2, 2, 4)],
  stack: [
    select("gap", "间距", "md", [
      ["xs", "xs"],
      ["sm", "sm"],
      ["md", "md"],
      ["lg", "lg"],
    ]),
  ],
  inline: [
    select("gap", "间距", "sm", [
      ["xs", "xs"],
      ["sm", "sm"],
      ["md", "md"],
      ["lg", "lg"],
    ]),
    toggle("wrap", "允许换行", true),
  ],
  presence: [
    select("motion", "过渡动画", "slide-up", [
      ["fade", "fade"],
      ["scale", "scale"],
      ["slide-up", "slide-up"],
      ["slide-down", "slide-down"],
      ["slide-left", "slide-left"],
      ["slide-right", "slide-right"],
      ["none", "none"],
    ]),
  ],
  "collapse-transition": [toggle("open", "默认展开", false)],
  "dynamic-tags": [
    select("size", "尺寸", "default", sizeOptions),
    toggle("showAddText", "显示添加文案", true),
    toggle("allowDuplicates", "允许重复", false),
  ],
  "search-select": [
    select("size", "尺寸", "default", sizeOptions),
    toggle("searchable", "可搜索", true),
    toggle("clearable", "可清空", true),
  ],
  "segmented-control": [select("size", "尺寸", "default", sizeOptions), toggle("disabled", "禁用")],
  breadcrumbs: [text("label", "当前位置", "当前目录")],
  table: [toggle("caption", "显示说明", true)],
  button: [
    text("label", "按钮文本", "保存更改"),
    select("variant", "操作层级", "primary", [
      ["primary", "主要"],
      ["secondary", "次要"],
      ["ghost", "幽灵"],
      ["danger", "危险"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
    toggle("busy", "忙碌状态"),
    toggle("disabled", "禁用状态"),
  ],
  input: [
    select("type", "输入类型", "email", [
      ["text", "文本"],
      ["email", "邮箱"],
      ["password", "密码"],
    ]),
    text("placeholder", "占位符", "name@example.com"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("disabled", "禁用状态"),
    toggle("readOnly", "只读状态"),
  ],
  select: [
    select("size", "尺寸", "default", sizeOptions),
    toggle("grouped", "分组选项", true),
    toggle("disabled", "禁用状态"),
  ],
  "date-field": [
    select("size", "尺寸", "default", sizeOptions),
    select("weekStartsOn", "每周起始日", "1", [
      ["1", "周一"],
      ["0", "周日"],
    ]),
    toggle("clearable", "允许清除", true),
    toggle("disabled", "禁用状态"),
  ],
  "nav-group": [
    text("label", "分组名称", "基础组件"),
    text("meta", "次要说明", "@selfui/core"),
    number("count", "计数", 3, 0, 99),
    toggle("expanded", "默认展开", true),
  ],
  carousel: [
    toggle("showArrows", "显示切换箭头", true),
    toggle("keepMounted", "保持已访问页挂载", false),
  ],
  field: [
    text("label", "标签", "工作区名称"),
    text("hint", "提示", "支持英文和中文"),
    toggle("error", "显示错误"),
  ],
  checkbox: [
    text("label", "标签", "启用通知"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("indeterminate", "半选状态"),
    toggle("disabled", "禁用状态"),
  ],
  switch: [
    text("label", "开关文字", "自动保存"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("disabled", "禁用状态"),
  ],
  badge: [
    text("label", "状态文本", "在线"),
    select("tone", "语义色", "success", toneOptions),
    select("size", "尺寸", "default", sizeOptions),
    toggle("dot", "显示圆点", true),
  ],
  "capability-status-list": [toggle("showUnavailable", "显示不可用项", true)],
  tag: [
    text("label", "标签文字", "设计系统"),
    select("tone", "语义色", "info", toneOptions),
    select("variant", "样式", "soft", [
      ["soft", "柔和"],
      ["outline", "描边"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showIcon", "显示图标", true),
    toggle("removable", "可移除", true),
    toggle("disabled", "禁用状态"),
  ],
  card: [
    text("title", "标题", "生产环境"),
    text("description", "说明", "Asia / Shanghai · 最近更新于 2 分钟前"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showStatus", "显示状态", true),
    toggle("showTags", "显示标签", true),
    toggle("showAction", "显示操作", true),
  ],
  "resource-list": [
    select("layout", "布局", "grid", [
      ["grid", "卡片网格"],
      ["list", "单列列表"],
    ]),
    select("columns", "最多列数", "3", [
      ["1", "1 列"],
      ["2", "2 列"],
      ["3", "3 列"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
  ],
  statistic: [
    text("label", "指标名称", "活跃成员"),
    number("value", "指标值", 24, 0),
    text("unit", "单位", "人"),
    text("trend", "趋势", "+3"),
    select("tone", "趋势语义", "success", toneOptions),
    select("size", "尺寸", "default", sizeOptions),
  ],
  timeline: [
    text("label", "可访问名称", "部署步骤"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showError", "切换失败状态"),
  ],
  progress: [
    text("label", "进度名称", "上传进度"),
    number("value", "当前值", 72, 0),
    number("max", "最大值", 100, 1),
    select("tone", "语义色", "success", toneOptions),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showValue", "显示数值", true),
  ],
  meter: [
    text("label", "容量名称", "内存"),
    number("used", "已用量", 6.4, 0, 64, 0.1),
    number("total", "总量", 16, 1, 64, 0.1),
    text("unit", "单位", " GB"),
    select("tone", "语义色", "warning", toneOptions),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showValue", "显示已用 / 总量", true),
  ],
  "code-block": [
    text(
      "code",
      "代码原文",
      'export const message = "完整原文不会被换行或下载改变";',
    ),
    text("filename", "文件名", "src/Example.tsx"),
    text("language", "语言", "tsx"),
    select("size", "尺寸", "default", sizeOptions),
    select("variant", "工具栏布局", "panel", [
      ["panel", "面板"],
      ["snippet", "正文片段"],
    ]),
    toggle("wrap", "默认自动换行"),
    toggle("showCustomAction", "显示自定义操作", true),
  ],
  "checkbox-field": [
    text("label", "可见标题", "启用通知"),
    text("description", "字段说明", "只在安全事件发生时发送邮件。"),
    text("error", "错误提示", "请确认通知地址"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showError", "显示错误"),
    toggle("disabled", "禁用状态"),
  ],
  "checkbox-group": [
    text("label", "组标题", "通知方式"),
    text("description", "组说明", "可以选择多种渠道。"),
    text("error", "组错误", "至少选择一种通知方式"),
    select("orientation", "排列方向", "vertical", [
      ["vertical", "纵向"],
      ["horizontal", "横向"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showError", "显示错误"),
  ],
  "search-field": [
    text("label", "可访问名称", "搜索示例成员"),
    text("placeholder", "占位符", "搜索成员"),
    select("size", "尺寸", "default", sizeOptions),
  ],
  toolbar: [
    select("size", "尺寸", "default", sizeOptions),
    toggle("showAdd", "显示添加按钮", true),
  ],
  "empty-state": [
    text("title", "标题", "还没有成员"),
    text("description", "说明", "邀请第一位成员后，他们会出现在这里。"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showAction", "显示恢复操作", true),
  ],
  "loading-rows": [
    text("label", "加载文案", "正在加载示例成员"),
    select("size", "尺寸", "default", sizeOptions),
  ],
  "page-header": [
    text("title", "页面标题", "工作区成员"),
    text("eyebrow", "分类文本", "WORKSPACE"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showAction", "显示页面操作", true),
  ],
  pagination: [
    select("pageSize", "每页项数", "10", [
      ["5", "5 项"],
      ["10", "10 项"],
      ["25", "25 项"],
    ]),
    select("siblingCount", "相邻页码", "1", [
      ["0", "0 个"],
      ["1", "1 个"],
      ["2", "2 个"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
    toggle("disabled", "禁用分页"),
  ],
  "error-notice": [
    text("message", "错误信息", "示例请求失败，重试不会连接真实服务。"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showRetry", "显示重试", true),
    toggle("busy", "重试忙碌"),
  ],
  dialog: [
    text("title", "标题", "编辑成员"),
    select("size", "弹层形态", "dialog", [
      ["dialog", "居中弹窗"],
      ["sheet", "侧滑面板"],
    ]),
    toggle("dismissible", "允许关闭", true),
    toggle("busy", "忙碌状态"),
  ],
  "confirm-dialog": [
    text("confirmLabel", "确认文案", "确认删除"),
    toggle("danger", "危险样式", true),
  ],
  "action-menu": [
    text("label", "菜单名称", "更多操作"),
    toggle("disableDelete", "禁用删除项"),
  ],
  tabs: [
    text("firstLabel", "首个标签", "详情"),
    text("aria-label", "标签栏名称", "资源视图"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showAccess", "显示访问标签", true),
  ],
  "key-value": [
    text("firstValue", "名称值", "Example workspace"),
    select("status", "状态", "success", toneOptions),
    select("size", "尺寸", "default", sizeOptions),
    toggle("showRegion", "显示区域", true),
  ],
  "page-transition": [
    select("direction", "动画方向", "forward", [
      ["forward", "前进"],
      ["backward", "返回"],
    ]),
  ],
  "scroll-area": [
    select("axis", "滚动方向", "vertical", [
      ["vertical", "纵向"],
      ["horizontal", "横向"],
      ["both", "双向"],
    ]),
  ],
  "copy-value": [
    text("value", "复制内容", "https://example.com/docs"),
    text("label", "复制按钮名称", "复制链接"),
    select("size", "尺寸", "default", sizeOptions),
    toggle("secret", "敏感值样式"),
    toggle("multiline", "多行代码模式"),
  ],
  avatar: [
    text("name", "名称", "Example User"),
    select("source", "图片来源", "none", [
      ["none", "文字首字母"],
      ["valid", "有效图片"],
      ["invalid", "无效图片"],
    ]),
    select("size", "尺寸", "default", sizeOptions),
  ],
  toast: [
    text("message", "消息内容", "这是一条来自 SelfUI ToastProvider 的消息"),
  ],
  "use-field-id": [text("prefix", "字段前缀", "account-email")],
  cn: [
    toggle("active", "条件类名", true),
    toggle("large", "尺寸类名"),
    text("custom", "调用方类名", "custom-theme"),
  ],
  "app-shell": [
    text("brand", "品牌", "SelfUI Console"),
    text("user", "当前用户", "Example User"),
    select("navigation", "导航形态", "sidebar", [
      ["sidebar", "侧栏"],
      ["rail", "双栏图标轨"],
      ["topbar", "顶栏"],
      ["floating", "悬浮胶囊"],
    ]),
    select("surface", "表面风格", "inset", [
      ["inset", "悬浮画布"],
      ["flat", "平铺"],
      ["contrast", "深色对比侧栏"],
    ]),
    select("accountPlacement", "账户位置", "sidebar", [
      ["sidebar", "侧栏底部"],
      ["header", "顶栏右侧"],
    ]),
    select("density", "导航密度", "comfortable", [
      ["comfortable", "舒适"],
      ["compact", "紧凑"],
    ]),
    toggle("collapsible", "可折叠侧栏", true),
    toggle("grouped", "分组导航", true),
    toggle("showHeader", "显示顶栏上下文", true),
    toggle("showThemeMenu", "菜单内外观切换", true),
    toggle("showAccount", "显示账户入口", true),
    toggle("showActions", "附加账户操作"),
    toggle("showNavigationSlots", "筛选与导航插槽"),
    toggle("longNavigation", "长导航列表"),
    select("layout", "外壳布局", "standard", [["standard", "标准"], ["chat", "聊天"]]),
    toggle("logoutFails", "模拟退出失败"),
  ],
  "form-dialog": [
    text("title", "标题", "创建示例资源"),
    toggle("includeNumber", "包含数值字段", true),
    toggle("requireConfirm", "包含确认字段", true),
    toggle("review", "提交前评审"),
  ],
  "secret-dialog": [
    text("title", "标题", "新访问密钥"),
    text("value", "一次性值", "DEMO_ONLY_7J5H3K2M9Q"),
  ],
  "load-state": [
    select("mode", "查询状态", "ready", [
      ["pending", "加载中"],
      ["error", "失败"],
      ["ready", "成功"],
    ]),
    text("errorMessage", "错误信息", "示例查询失败"),
  ],
  "error-boundary": [text("safeContent", "安全内容", "子组件渲染正常")],
  "auth-layout": [
    text("name", "品牌名", "Example"),
    text("title", "页面标题", "登录 Example"),
    select("logo", "品牌图片", "/favicon.svg", [
      ["/favicon.svg", "有效图片"],
      ["/missing-logo.svg", "缺失图片"],
    ]),
  ],
  "auth-divider": [
    text("passwordLabel", "主登录文案", "使用密码登录"),
    text("ssoLabel", "联合登录文案", "使用单点登录"),
  ],
  "password-input": [
    text("visibilityLabel", "可见性对象", "密码"),
    text("placeholder", "占位符", "输入密码"),
    toggle("disabled", "禁用状态"),
  ],
  "auth-progress": [
    text("label", "状态文案", "正在连接身份服务"),
    toggle("showLocal", "显示密码回退", true),
  ],
  "auth-error": [
    text("message", "错误信息", "身份服务暂不可用，请重试。"),
    toggle("showPassword", "显示密码登录", true),
  ],
  "authentication-settings": [
    toggle("enabled", "启用认证", true),
    toggle("ssoEnabled", "启用 SSO", true),
    toggle("passwordRecovery", "允许密码恢复", true),
  ],
  "long-press-trigger": [number("duration", "长按阈值 (ms)", 500, 100, 2000, 50)],
  "drop-trash-zone": [
    toggle("visible", "显示放置区", true),
    toggle("active", "激活删除态"),
  ],
  "danmaku-stage": [toggle("paused", "暂停弹幕")],
  "image-cropper-dialog": [
    select("shape", "裁剪形状", "circle", [
      ["circle", "圆形"],
      ["square", "方形"],
    ]),
  ],
  "theme-scene-toggle": [
    toggle("dark", "深色模式"),
    select("size", "尺寸", "default", sizeOptions),
  ],
  "accent-swatch-picker": [
    select("size", "尺寸", "default", sizeOptions),
  ],
  "image-preview-provider": [toggle("touched", "触发本地示例")],
  "masonry-grid": [number("columns", "列数", 2, 1, 4)],
  "content-card": [
    number("tintIndex", "色调索引", 1, 0, 5),
    toggle("pinned", "固定图钉"),
  ],
  "rich-editor-shell": [
    toggle("compact", "紧凑模式"),
    toggle("readonly", "只读模式"),
  ],
  "media-frame": [toggle("uploading", "模拟上传中")],
  "color-palette-popover": [toggle("touched", "触发本地示例")],
  "canvas-stage": [toggle("touched", "触发本地示例")],
  "canvas-item": [toggle("touched", "触发本地示例")],
  "account-settings": [
    text("name", "姓名", "Example User"),
    text("email", "邮箱", "user@example.test"),
    toggle("canChangePassword", "允许修改密码", true),
    toggle("oauthBound", "OAuth 已绑定"),
  ],
  "account-password-dialog": [
    text("hint", "密码提示", "至少 8 位字符"),
    number("minLength", "最小长度", 8, 4, 32),
  ],
  "account-oauth-dialog": [
    select("kind", "操作类型", "bind", [
      ["bind", "绑定 OAuth"],
      ["unbind", "解除绑定"],
    ]),
  ],
  "account-access-label": [
    select("method", "访问方式", "password", [
      ["password", "password"],
      ["oauth", "oauth"],
      ["api_key", "api_key"],
      ["unknown", "unknown"],
    ]),
  ],
  "format-bytes": [number("bytes", "字节数", 1572864, 0, 1073741824)],
  "format-date": [text("date", "日期值", "2026-10-28T10:30:00Z")],
  "parse-http-url": [text("url", "URL", "https://example.com/docs")],
  "get-error-message": [
    select("errorKind", "错误类型", "error", [
      ["error", "Error 实例"],
      ["unknown", "未知对象"],
    ]),
    text("fallback", "自定义 fallback", "无法完成操作"),
  ],
};
for (const id of catalogueControlIds) previewControls[id] ??= [{ key: "touched", label: "触发本地示例", kind: "toggle", initial: false }];

export function initialPreviewValues(id: string): PreviewValues {

  return Object.fromEntries(
    (previewControls[id] ?? []).map((control) => [
      control.key,
      control.initial,
    ]),
  );
}

export function usePreviewPlayground(id: string) {
  const controls = previewControls[id] ?? (catalogueControlIds.includes(id as (typeof catalogueControlIds)[number]) ? [{ key: "touched", label: "触发本地示例", kind: "toggle" as const, initial: false }] : []);
  const [values, setValues] = useState<PreviewValues>(() =>
    initialPreviewValues(id),
  );

  useEffect(() => {
    setValues(initialPreviewValues(id));
  }, [id]);

  return {
    controls,
    values,
    setValue: (key: string, value: PreviewValue) =>
      setValues((current) => ({ ...current, [key]: value })),
    reset: () => setValues(initialPreviewValues(id)),
  };
}

export function previewString(
  values: PreviewValues,
  key: string,
  fallback: string,
) {
  const value = values[key];
  return value === undefined ? fallback : String(value);
}

export function previewNumber(
  values: PreviewValues,
  key: string,
  fallback: number,
) {
  const value = Number(values[key]);
  return Number.isFinite(value) ? value : fallback;
}

export function previewBoolean(
  values: PreviewValues,
  key: string,
  fallback = false,
) {
  const value = values[key];
  return value === undefined ? fallback : Boolean(value);
}

export function previewControlSize(
  values: PreviewValues,
  key = "size",
  fallback: ControlSize = "default",
): ControlSize {
  const value = values[key];
  return value === "small" || value === "large" ? value : fallback;
}

export function PreviewControls({
  id,
  controls,
  values,
  onChange,
  onReset,
}: {
  id: string;
  controls: PreviewControl[];
  values: PreviewValues;
  onChange: (key: string, value: PreviewValue) => void;
  onReset: () => void;
}) {
  if (!controls.length) return null;

  return (
    <section className="docs-playground" aria-label="动态属性">
      <div className="docs-playground-heading">
        <strong>
          <SlidersHorizontal aria-hidden="true" />
          动态属性
        </strong>
        <Button size="small" variant="ghost" onClick={onReset}>
          <RotateCcw aria-hidden="true" />
          重置
        </Button>
      </div>
      <div className="docs-playground-grid">
        {controls.map((control) => {
          const value = values[control.key];
          const inputId = `preview-${id}-${control.key}`;
          if (control.kind === "toggle") {
            return (
              <Field key={control.key} label={control.label} htmlFor={inputId}>
                <Switch
                  id={inputId}
                  className="docs-playground-toggle"
                  label={control.label}
                  size="small"
                  checked={Boolean(value)}
                  onChange={(event) =>
                    onChange(control.key, event.target.checked)
                  }
                />
              </Field>
            );
          }
          if (control.kind === "select") {
            return (
              <Field key={control.key} label={control.label} htmlFor={inputId}>
                <Select
                  id={inputId}
                  size="small"
                  value={String(value)}
                  onValueChange={(next) => onChange(control.key, next)}
                >
                  {control.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            );
          }
          return (
            <Field key={control.key} label={control.label} htmlFor={inputId}>
              <Input
                id={inputId}
                size="small"
                type={control.kind === "number" ? "number" : "text"}
                value={String(value)}
                min={control.kind === "number" ? control.min : undefined}
                max={control.kind === "number" ? control.max : undefined}
                step={control.kind === "number" ? control.step : undefined}
                placeholder={
                  control.kind === "text" ? control.placeholder : undefined
                }
                onChange={(event) =>
                  onChange(
                    control.key,
                    control.kind === "number"
                      ? Number(event.target.value)
                      : event.target.value,
                  )
                }
              />
            </Field>
          );
        })}
      </div>
    </section>
  );
}
