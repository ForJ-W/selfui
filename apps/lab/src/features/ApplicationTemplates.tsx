import { lazy, Suspense, useId, type ReactNode } from "react";
import {
  Avatar,
  Badge,
  LoadingRows,
  Button,
  Input,
  KeyValue,
  Switch,
  type Tone,
} from "@selfui/core";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  KeyRound,
  LoaderCircle,
  MessagesSquare,
  LockKeyhole,
  LogIn,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";

const ChatExample = lazy(() => import("../applications/ai-agent/chat/ChatExample"));

export type ApplicationTemplateGroup = "功能模板" | "应用外壳" | "认证模板" | "账户模板";

export type ApplicationTemplateId =
  | "app-shell"
  | "chat-workspace"
  | "form-dialog"
  | "secret-dialog"
  | "load-state"
  | "error-boundary"
  | "auth-layout"
  | "auth-divider"
  | "password-input"
  | "auth-progress"
  | "auth-error"
  | "authentication-settings"
  | "account-settings"
  | "account-password-dialog"
  | "account-oauth-dialog"
  | "account-access-label";

export type ApplicationTemplateVariant =
  "primary" | "secondary" | "ghost" | "danger";

export type ApplicationTemplatePartId =
  | "whole"
  | "app-shell-sidebar"
  | "app-shell-header"
  | "app-shell-metric"
  | "dialog-shell"
  | "dialog-footer"
  | "form-field"
  | "secret-value"
  | "info-note"
  | "load-surface"
  | "load-status"
  | "load-steps"
  | "auth-art"
  | "auth-card"
  | "auth-status"
  | "settings-surface"
  | "setting-row"
  | "account-surface"
  | "account-section"
  | "oauth-flow";

export type ApplicationTemplateCatalogItem = {
  id: ApplicationTemplateId;
  docId: string;
  group: ApplicationTemplateGroup;
  label: string;
  summary: string;
  defaultWidth: "full" | "half" | "third";
  defaultHeight: number;
  icon: LucideIcon;
  defaultTitle: string;
  defaultDescription: string;
  defaultItems?: string;
  titleLabel: string;
  descriptionLabel: string;
  itemsLabel?: string;
  supportsAction?: boolean;
  defaultActionLabel?: string;
  defaultShowAction?: boolean;
  supportsVariant?: boolean;
};

export const APPLICATION_TEMPLATE_KIND_PREFIX = "selfui-application:";
export type ApplicationTemplateBlockKind =
  `${typeof APPLICATION_TEMPLATE_KIND_PREFIX}${ApplicationTemplateId}`;

export const applicationTemplateCatalog: readonly ApplicationTemplateCatalogItem[] =
  [
    {
      id: "chat-workspace",
      docId: "chat-page",
      group: "功能模板",
      label: "AI-Agent / Chat",
      summary: "编程对话、折叠过程、工具输出与自适应输入",
      defaultWidth: "full",
      defaultHeight: 640,
      icon: MessagesSquare,
      defaultTitle: "修复输入框的换行布局",
      defaultDescription: "chat-ui · main",
      titleLabel: "会话标题",
      descriptionLabel: "会话副标题",
    },
    {
      id: "app-shell",
      docId: "app-shell",
      group: "应用外壳",
      label: "应用外壳",
      summary: "品牌侧栏、主导航、账户与内容工作区",
      defaultWidth: "full",
      defaultHeight: 390,
      icon: ShieldCheck,
      defaultTitle: "Example",
      defaultDescription: "概览 · 成员 · 设置",
      defaultItems: "当前用户 · 运行正常",
      titleLabel: "品牌名称",
      descriptionLabel: "导航项目（用 · 分隔）",
      itemsLabel: "账户与状态（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "退出登录",
      defaultShowAction: true,
    },
    {
      id: "form-dialog",
      docId: "form-dialog",
      group: "应用外壳",
      label: "结构化表单",
      summary: "字段驱动的创建与编辑弹层",
      defaultWidth: "half",
      defaultHeight: 340,
      icon: BadgeCheck,
      defaultTitle: "创建资源",
      defaultDescription: "填写必要信息后提交，所有字段都会进入二次确认。",
      defaultItems: "名称 · 类型 · 副本数 · 确认创建",
      titleLabel: "弹窗标题",
      descriptionLabel: "说明文字",
      itemsLabel: "字段（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "创建资源",
      defaultShowAction: true,
    },
    {
      id: "secret-dialog",
      docId: "secret-dialog",
      group: "应用外壳",
      label: "一次性密钥",
      summary: "敏感值只显示一次并强制确认保存",
      defaultWidth: "half",
      defaultHeight: 280,
      icon: KeyRound,
      defaultTitle: "新访问密钥",
      defaultDescription: "关闭后无法再次查看，请立即保存到安全位置。",
      defaultItems: "sk_demo_7J5H3K2M9Q",
      titleLabel: "密钥标题",
      descriptionLabel: "安全说明",
      itemsLabel: "一次性值",
      supportsAction: true,
      defaultActionLabel: "我已安全保存",
      defaultShowAction: true,
    },
    {
      id: "load-state",
      docId: "load-state",
      group: "应用外壳",
      label: "加载状态",
      summary: "加载、成功与失败状态的统一容器",
      defaultWidth: "half",
      defaultHeight: 250,
      icon: LoaderCircle,
      defaultTitle: "正在加载工作区",
      defaultDescription: "正在同步权限、成员和应用配置。",
      defaultItems: "连接服务 · 校验权限 · 准备数据",
      titleLabel: "加载文案",
      descriptionLabel: "说明文字",
      itemsLabel: "加载步骤（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "重新加载",
      defaultShowAction: true,
    },
    {
      id: "error-boundary",
      docId: "error-boundary",
      group: "应用外壳",
      label: "错误边界",
      summary: "局部渲染失败时保留恢复路径",
      defaultWidth: "full",
      defaultHeight: 220,
      icon: ShieldAlert,
      defaultTitle: "页面暂时无法显示",
      defaultDescription: "当前区块渲染失败，其他内容仍可继续使用。",
      titleLabel: "错误标题",
      descriptionLabel: "错误说明",
      supportsAction: true,
      defaultActionLabel: "重新加载",
      defaultShowAction: true,
    },
    {
      id: "auth-layout",
      docId: "auth-layout",
      group: "认证模板",
      label: "登录页",
      summary: "品牌区、登录卡片与表单入口",
      defaultWidth: "half",
      defaultHeight: 390,
      icon: LogIn,
      defaultTitle: "登录 Example",
      defaultDescription: "使用你的工作账户继续。",
      defaultItems: "工作邮箱 · 密码",
      titleLabel: "登录标题",
      descriptionLabel: "欢迎说明",
      itemsLabel: "登录字段（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "登录",
      defaultShowAction: true,
    },
    {
      id: "auth-divider",
      docId: "auth-divider",
      group: "认证模板",
      label: "登录方式分隔",
      summary: "密码登录与联合登录的视觉分隔",
      defaultWidth: "full",
      defaultHeight: 150,
      icon: ShieldCheck,
      defaultTitle: "或",
      defaultDescription: "使用单点登录继续",
      defaultItems: "使用密码登录 · 使用单点登录",
      titleLabel: "分隔文案",
      descriptionLabel: "联合登录说明",
      itemsLabel: "登录方式（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "使用 SSO",
      defaultShowAction: true,
    },
    {
      id: "password-input",
      docId: "password-input",
      group: "认证模板",
      label: "密码输入",
      summary: "可见性切换与可访问密码字段",
      defaultWidth: "half",
      defaultHeight: 190,
      icon: Eye,
      defaultTitle: "密码",
      defaultDescription: "输入账户密码",
      defaultItems: "至少 8 位字符",
      titleLabel: "字段标签",
      descriptionLabel: "占位文字",
      itemsLabel: "密码提示",
      supportsAction: true,
      defaultActionLabel: "显示密码",
      defaultShowAction: true,
    },
    {
      id: "auth-progress",
      docId: "auth-progress",
      group: "认证模板",
      label: "认证进度",
      summary: "身份服务连接中与密码登录回退",
      defaultWidth: "half",
      defaultHeight: 210,
      icon: LoaderCircle,
      defaultTitle: "正在连接身份服务",
      defaultDescription: "正在建立安全会话，请稍候。",
      titleLabel: "进度文案",
      descriptionLabel: "说明文字",
      supportsAction: true,
      defaultActionLabel: "使用密码登录",
      defaultShowAction: true,
    },
    {
      id: "auth-error",
      docId: "auth-error",
      group: "认证模板",
      label: "认证错误",
      summary: "身份服务失败、重试与密码回退",
      defaultWidth: "half",
      defaultHeight: 250,
      icon: ShieldAlert,
      defaultTitle: "身份服务暂不可用",
      defaultDescription: "请稍后重试，或改用本地密码登录。",
      titleLabel: "错误标题",
      descriptionLabel: "错误说明",
      supportsAction: true,
      defaultActionLabel: "重试",
      defaultShowAction: true,
    },
    {
      id: "authentication-settings",
      docId: "authentication-settings",
      group: "认证模板",
      label: "认证设置",
      summary: "启用认证、SSO、密码恢复与保存",
      defaultWidth: "full",
      defaultHeight: 300,
      icon: BadgeCheck,
      defaultTitle: "认证设置",
      defaultDescription: "统一管理登录方式和企业身份服务。",
      defaultItems: "启用认证 · 单点登录 · 密码恢复",
      titleLabel: "设置标题",
      descriptionLabel: "设置说明",
      itemsLabel: "认证选项（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "保存设置",
      defaultShowAction: true,
    },
    {
      id: "account-settings",
      docId: "account-settings",
      group: "账户模板",
      label: "账户中心",
      summary: "身份资料、安全、OAuth 与 API 访问",
      defaultWidth: "full",
      defaultHeight: 360,
      icon: UserRound,
      defaultTitle: "账户设置",
      defaultDescription: "Example User · user@example.test",
      defaultItems: "个人资料 · 密码安全 · OAuth 绑定 · API 访问",
      titleLabel: "页面标题",
      descriptionLabel: "账户信息",
      itemsLabel: "账户栏目（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "保存资料",
      defaultShowAction: true,
    },
    {
      id: "account-password-dialog",
      docId: "account-password-dialog",
      group: "账户模板",
      label: "修改密码",
      summary: "旧密码校验与新密码确认弹层",
      defaultWidth: "half",
      defaultHeight: 310,
      icon: LockKeyhole,
      defaultTitle: "修改密码",
      defaultDescription: "至少 8 位字符，并包含字母和数字。",
      defaultItems: "当前密码 · 新密码 · 确认新密码",
      titleLabel: "弹窗标题",
      descriptionLabel: "密码规则",
      itemsLabel: "密码字段（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "更新密码",
      defaultShowAction: true,
    },
    {
      id: "account-oauth-dialog",
      docId: "account-oauth-dialog",
      group: "账户模板",
      label: "OAuth 账户绑定",
      summary: "绑定或解除当前应用的身份关联",
      defaultWidth: "half",
      defaultHeight: 280,
      icon: BadgeCheck,
      defaultTitle: "绑定 OAuth 账户",
      defaultDescription: "将当前身份服务账户与应用账户安全关联。",
      defaultItems: "身份服务账户 · 当前应用账户",
      titleLabel: "弹窗标题",
      descriptionLabel: "安全说明",
      itemsLabel: "绑定对象（用 · 分隔）",
      supportsAction: true,
      defaultActionLabel: "继续绑定",
      defaultShowAction: true,
    },
    {
      id: "account-access-label",
      docId: "account-access-label",
      group: "账户模板",
      label: "访问方式标签",
      summary: "把 password、OAuth 与 API Key 转成可读文本",
      defaultWidth: "half",
      defaultHeight: 190,
      icon: KeyRound,
      defaultTitle: "登录方式",
      defaultDescription: "本次访问来自密码登录",
      defaultItems: "password · oauth · api_key",
      titleLabel: "摘要标题",
      descriptionLabel: "当前访问方式",
      itemsLabel: "支持的访问方式（用 · 分隔）",
    },
  ];

export function applicationTemplateKind(
  id: ApplicationTemplateId,
): ApplicationTemplateBlockKind {
  return `${APPLICATION_TEMPLATE_KIND_PREFIX}${id}`;
}

export function applicationTemplateIdFromKind(
  kind: string,
): ApplicationTemplateId | undefined {
  if (!kind.startsWith(APPLICATION_TEMPLATE_KIND_PREFIX)) return undefined;
  const id = kind.slice(APPLICATION_TEMPLATE_KIND_PREFIX.length);
  return applicationTemplateCatalog.find((item) => item.id === id)?.id;
}

function splitItems(value: string) {
  return value
    .split("·")
    .map((item) => item.trim())
    .filter(Boolean);
}

function accessLabel(value: string) {
  if (value === "password") return "密码登录";
  if (value === "oauth") return "OAuth 登录";
  if (value === "api_key") return "API Key";
  return value;
}

function TemplateAction({
  show,
  label,
  variant,
  onAction,
  icon,
}: {
  show: boolean;
  label: string;
  variant: ApplicationTemplateVariant;
  onAction: () => void;
  icon?: ReactNode;
}) {
  if (!show || !label) return null;
  return (
    <Button size="small" variant={variant} onClick={onAction}>
      {icon}
      {label}
    </Button>
  );
}

function TemplateDialog({
  title,
  description,
  children,
  footer,
  className = "",
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`builder-template-dialog ${className}`.trim()}>
      <header>
        <div>
          <span>APP TEMPLATE</span>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        <span className="builder-template-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </header>
      <div className="builder-template-dialog-body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </div>
  );
}

function TemplateField({
  id,
  label,
  placeholder,
  type = "text",
}: {
  id: string;
  label: string;
  placeholder: string;
  type?: "text" | "email" | "password";
}) {
  return (
    <label className="builder-template-field" htmlFor={id}>
      <span>{label}</span>
      <Input
        id={id}
        size="small"
        type={type}
        placeholder={placeholder}
        autoComplete="off"
      />
    </label>
  );
}

export function ApplicationTemplatePartPreview({
  id,
  partId,
  title,
  description,
  items,
  actionLabel,
  showAction,
  tone,
  variant,
  onAction,
}: {
  id: ApplicationTemplateId;
  partId: ApplicationTemplatePartId;
  title: string;
  description: string;
  items: string;
  actionLabel: string;
  showAction: boolean;
  tone: Tone;
  variant: ApplicationTemplateVariant;
  onAction: () => void;
}) {
  const fieldId = useId().replaceAll(":", "");
  const values = splitItems(items);
  const navItems = splitItems(description);
  const action = (
    <TemplateAction
      show={showAction}
      label={actionLabel}
      variant={variant}
      onAction={onAction}
    />
  );

  if (partId === "whole") {
    return (
      <ApplicationTemplatePreview
        id={id}
        title={title}
        description={description}
        items={items}
        actionLabel={actionLabel}
        showAction={showAction}
        tone={tone}
        variant={variant}
        onAction={onAction}
      />
    );
  }

  if (id === "app-shell") {
    if (partId === "app-shell-sidebar") {
      return (
        <div className="builder-template-part-sidebar">
          <div className="builder-template-brand">
            <span aria-hidden="true">{title.trim().slice(0, 1) || "S"}</span>
            <strong>{title}</strong>
          </div>
          <nav aria-label={`${title}模板导航`}>
            {(navItems.length ? navItems : ["概览"]).map((item, index) => (
              <Button
                key={`${item}-${index}`}
                size="small"
                variant="ghost"
                className={index === 0 ? "is-active" : undefined}
                onClick={onAction}
              >
                {item}
              </Button>
            ))}
          </nav>
          <div className="builder-template-account">
            <Avatar name={values[0] || "当前用户"} size="small" />
            <span>
              <strong>{values[0] || "当前用户"}</strong>
              <small>{values[1] || "管理员"}</small>
            </span>
          </div>
        </div>
      );
    }
    if (partId === "app-shell-header") {
      return (
        <div className="builder-template-part-header">
          <div className="builder-template-workspace">
            <header>
              <div>
                <Badge tone={tone} dot>
                  {values[1] || "运行正常"}
                </Badge>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              {action}
            </header>
          </div>
        </div>
      );
    }
    if (partId === "app-shell-metric") {
      const [value, ...metadata] = description
        .split("·")
        .map((item) => item.trim())
        .filter(Boolean);
      return (
        <article className="builder-template-part-metric">
          <span>{title}</span>
          <strong>{value || "—"}</strong>
          <small>{metadata.join(" · ")}</small>
        </article>
      );
    }
  }

  if (id === "form-dialog" && partId === "dialog-shell") {
    return (
      <div className="builder-template-dialog builder-template-part-dialog-shell">
        <header>
          <div>
            <span>APP TEMPLATE</span>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
          <span className="builder-template-window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </header>
        <div className="builder-template-dialog-body builder-template-dialog-body--empty" />
        <div
          className="builder-template-dialog-footer-spacer"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (id === "secret-dialog" && partId === "dialog-shell") {
    return (
      <div className="builder-template-dialog builder-template-part-dialog-shell builder-template-part-dialog-shell--secret">
        <header>
          <div>
            <span>APP TEMPLATE</span>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
        </header>
        <div className="builder-template-dialog-body builder-template-dialog-body--empty" />
        <div
          className="builder-template-dialog-footer-spacer"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (
    (id === "account-password-dialog" || id === "account-oauth-dialog") &&
    partId === "dialog-shell"
  ) {
    return (
      <div className="builder-template-dialog builder-template-part-dialog-shell">
        <header>
          <div>
            <span>ACCOUNT DIALOG</span>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
          <span className="builder-template-window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </header>
        <div className="builder-template-dialog-body builder-template-dialog-body--empty" />
        <div
          className="builder-template-dialog-footer-spacer"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (partId === "dialog-footer") {
    return (
      <div className="builder-template-part-dialog-footer">
        <Button size="small" variant="ghost" onClick={onAction}>
          {description || "取消"}
        </Button>
        {showAction && (
          <Button size="small" variant={variant} onClick={onAction}>
            {actionLabel || title}
          </Button>
        )}
      </div>
    );
  }

  if (partId === "form-field") {
    return (
      <div className="builder-template-part-field">
        <TemplateField
          id={`${fieldId}-${id}-field`}
          label={title}
          placeholder={description}
          type={/密码/u.test(title) ? "password" : "text"}
        />
      </div>
    );
  }

  if (partId === "secret-value") {
    return (
      <div className="builder-template-secret builder-template-part-secret">
        <KeyRound aria-hidden="true" />
        <code>{values[0] || "sk_demo_7J5H3K2M9Q"}</code>
      </div>
    );
  }

  if (partId === "info-note") {
    return (
      <p className="builder-template-note builder-template-part-note">
        <ShieldCheck aria-hidden="true" />
        {description}
      </p>
    );
  }

  if (id === "load-state") {
    if (partId === "load-surface") {
      return (
        <div
          className="builder-app-template builder-template-part-load-surface"
          aria-hidden="true"
        />
      );
    }
    if (partId === "load-status") {
      return (
        <div className="builder-template-part-load-status">
          <div className="builder-template-status-icon is-loading">
            <LoaderCircle aria-hidden="true" />
          </div>
          <h3>{title}</h3>
          <p>{description}</p>
          <div className="builder-template-progress" aria-hidden="true">
            <span />
          </div>
        </div>
      );
    }
    if (partId === "load-steps") {
      return (
        <div className="builder-template-step-list builder-template-part-load-steps">
          {(values.length ? values : ["连接服务", "校验权限"]).map(
            (item, index) => (
              <span key={`${item}-${index}`}>
                <i className={index === 0 ? "is-active" : undefined} />
                {item}
              </span>
            ),
          )}
        </div>
      );
    }
  }

  if (id === "auth-layout") {
    if (partId === "auth-art") {
      return (
        <div className="builder-template-auth-art builder-template-part-auth-art">
          <span>{title.trim().slice(0, 1) || "S"}</span>
          <strong>{description || "Secure by SelfUI"}</strong>
        </div>
      );
    }
    if (partId === "auth-card") {
      return (
        <div className="builder-template-auth-card builder-template-part-auth-card">
          <div className="builder-template-brand">
            <span aria-hidden="true">{title.trim().slice(0, 1) || "S"}</span>
            <strong>{title.replace(/^登录\s*/u, "") || "Example"}</strong>
          </div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      );
    }
  }

  if (id === "auth-progress" && partId === "auth-status") {
    return (
      <div className="builder-template-auth-progress builder-template-part-auth-status">
        <span className="builder-template-spinner" aria-hidden="true">
          <LoaderCircle />
        </span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="builder-template-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
    );
  }

  if (id === "authentication-settings") {
    if (partId === "settings-surface") {
      return (
        <div className="builder-template-settings builder-template-part-settings-surface">
          <header>
            <div>
              <Badge tone="info" dot>
                统一认证
              </Badge>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </header>
        </div>
      );
    }
    if (partId === "setting-row") {
      return (
        <div className="builder-template-setting-row">
          <span>
            <strong>{title}</strong>
            <small>{description || "由身份服务统一管理和应用。"}</small>
          </span>
          <Switch
            label={`${title}示例`}
            size="small"
            defaultChecked={tone !== "neutral"}
          />
        </div>
      );
    }
  }

  if (id === "account-settings") {
    if (partId === "account-surface") {
      return (
        <div className="builder-template-account-settings builder-template-part-account-surface">
          <header>
            <Avatar name={values[0] || "Example User"} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </header>
        </div>
      );
    }
    if (partId === "account-section") {
      const Icon =
        variant === "secondary"
          ? LockKeyhole
          : variant === "ghost"
            ? BadgeCheck
            : variant === "danger"
              ? KeyRound
              : UserRound;
      return (
        <article
          className="builder-template-account-section"
          onClick={onAction}
        >
          <Icon aria-hidden="true" />
          <strong>{title}</strong>
          <small>{description}</small>
          <ArrowRight aria-hidden="true" />
        </article>
      );
    }
  }

  if (id === "account-oauth-dialog" && partId === "oauth-flow") {
    return (
      <div className="builder-template-oauth-flow builder-template-part-oauth-flow">
        {(values.length ? values : ["身份服务账户", "当前应用账户"]).map(
          (item, index) => (
            <div key={`${item}-${index}`}>
              <span>
                {index === 0 ? (
                  <ShieldCheck aria-hidden="true" />
                ) : (
                  <UserRound aria-hidden="true" />
                )}
              </span>
              <strong>{item}</strong>
              {index < values.length - 1 && <ArrowRight aria-hidden="true" />}
            </div>
          ),
        )}
      </div>
    );
  }

  return null;
}

export function ApplicationTemplatePreview({
  id,
  title,
  description,
  items,
  actionLabel,
  showAction,
  tone,
  variant,
  onAction,
}: {
  id: ApplicationTemplateId;
  title: string;
  description: string;
  items: string;
  actionLabel: string;
  showAction: boolean;
  tone: Tone;
  variant: ApplicationTemplateVariant;
  onAction: () => void;
}) {
  const fieldId = useId().replaceAll(":", "");
  const values = splitItems(items);
  const navItems = splitItems(description);
  const action = (
    <TemplateAction
      show={showAction}
      label={actionLabel}
      variant={variant}
      onAction={onAction}
    />
  );

  switch (id) {
    case "chat-workspace":
      return (
        <div className="builder-app-template builder-template-chat-workspace">
          <Suspense fallback={<LoadingRows label="正在加载 Chat 模板" />}>
            <ChatExample title={title} subtitle={description} />
          </Suspense>
        </div>
      );
    case "app-shell":
      return (
        <div className="builder-app-template builder-template-app-shell">
          <aside>
            <div className="builder-template-brand">
              <span aria-hidden="true">{title.trim().slice(0, 1) || "S"}</span>
              <strong>{title}</strong>
            </div>
            <nav aria-label={`${title}模板导航`}>
              {(navItems.length ? navItems : ["概览"]).map((item, index) => (
                <Button
                  key={`${item}-${index}`}
                  size="small"
                  variant="ghost"
                  className={index === 0 ? "is-active" : undefined}
                  onClick={onAction}
                >
                  {item}
                </Button>
              ))}
            </nav>
            <div className="builder-template-account">
              <Avatar name={values[0] || "当前用户"} size="small" />
              <span>
                <strong>{values[0] || "当前用户"}</strong>
                <small>{values[1] || "管理员"}</small>
              </span>
            </div>
          </aside>
          <section className="builder-template-workspace">
            <header>
              <div>
                <Badge tone={tone} dot>
                  {values[1] || "运行正常"}
                </Badge>
                <h3>工作区概览</h3>
                <p>AppShell 提供导航、账户和主内容区域。</p>
              </div>
              {action}
            </header>
            <div className="builder-template-metrics">
              <article>
                <span>活跃成员</span>
                <strong>24</strong>
                <small>本周 +3</small>
              </article>
              <article>
                <span>待处理</span>
                <strong>8</strong>
                <small>需要跟进</small>
              </article>
              <article>
                <span>服务状态</span>
                <strong>99.9%</strong>
                <small>运行稳定</small>
              </article>
            </div>
          </section>
        </div>
      );
    case "form-dialog":
      return (
        <div className="builder-template-stage">
          <TemplateDialog
            title={title}
            description={description}
            className="builder-template-form-dialog"
            footer={
              <>
                <Button size="small" variant="ghost" onClick={onAction}>
                  取消
                </Button>
                {action}
              </>
            }
          >
            <div className="builder-template-form-grid">
              {(values.length ? values : ["名称", "类型", "确认创建"])
                .slice(0, 4)
                .map((field, index) => (
                  <TemplateField
                    key={`${field}-${index}`}
                    id={`${fieldId}-form-${index}`}
                    label={field}
                    placeholder={`请输入${field}`}
                  />
                ))}
            </div>
          </TemplateDialog>
        </div>
      );
    case "secret-dialog":
      return (
        <div className="builder-template-stage">
          <TemplateDialog
            title={title}
            description={description}
            className="builder-template-secret-dialog"
            footer={action}
          >
            <div className="builder-template-secret">
              <KeyRound aria-hidden="true" />
              <code>{values[0] || "sk_demo_7J5H3K2M9Q"}</code>
            </div>
            <p className="builder-template-note">
              <ShieldCheck aria-hidden="true" />
              密钥关闭后将从界面移除。
            </p>
          </TemplateDialog>
        </div>
      );
    case "load-state":
      return (
        <div className="builder-app-template builder-template-load-state">
          <div className="builder-template-status-icon is-loading">
            <LoaderCircle aria-hidden="true" />
          </div>
          <h3>{title}</h3>
          <p>{description}</p>
          <div className="builder-template-progress" aria-hidden="true">
            <span />
          </div>
          <div className="builder-template-step-list">
            {(values.length ? values : ["连接服务", "校验权限"]).map(
              (item, index) => (
                <span key={`${item}-${index}`}>
                  <i className={index === 0 ? "is-active" : undefined} />
                  {item}
                </span>
              ),
            )}
          </div>
          {action}
        </div>
      );
    case "error-boundary":
      return (
        <div className="builder-app-template builder-template-error-boundary">
          <div className="builder-template-status-icon is-danger">
            <ShieldAlert aria-hidden="true" />
          </div>
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          {action}
        </div>
      );
    case "auth-layout":
      return (
        <div className="builder-app-template builder-template-auth-layout">
          <div className="builder-template-auth-art" aria-hidden="true">
            <span>{title.trim().slice(0, 1) || "S"}</span>
            <strong>Secure by SelfUI</strong>
          </div>
          <div className="builder-template-auth-card">
            <div className="builder-template-brand">
              <span aria-hidden="true">{title.trim().slice(0, 1) || "S"}</span>
              <strong>{title.replace(/^登录\s*/u, "") || "Example"}</strong>
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            <div className="builder-template-auth-fields">
              {(values.length ? values : ["工作邮箱", "密码"]).map(
                (field, index) => (
                  <TemplateField
                    key={`${field}-${index}`}
                    id={`${fieldId}-auth-${index}`}
                    label={field}
                    placeholder={`请输入${field}`}
                    type={field.includes("密码") ? "password" : "email"}
                  />
                ),
              )}
            </div>
            {action}
          </div>
        </div>
      );
    case "auth-divider":
      return (
        <div className="builder-app-template builder-template-auth-divider">
          <span className="builder-template-divider-line" />
          <strong>{title}</strong>
          <span className="builder-template-divider-line" />
          <p>{description}</p>
          {action}
        </div>
      );
    case "password-input":
      return (
        <div className="builder-app-template builder-template-password-input">
          <div className="builder-template-field-heading">
            <LockKeyhole aria-hidden="true" />
            <strong>{title}</strong>
          </div>
          <div className="builder-template-password-field">
            <Input
              size="small"
              type="password"
              aria-label={title}
              placeholder={description}
              defaultValue="demo-password"
            />
            <Button size="small" variant="ghost" onClick={onAction}>
              <Eye aria-hidden="true" />
              {actionLabel}
            </Button>
          </div>
          {values[0] && <small>{values[0]}</small>}
        </div>
      );
    case "auth-progress":
      return (
        <div className="builder-app-template builder-template-auth-progress">
          <span className="builder-template-spinner" aria-hidden="true">
            <LoaderCircle />
          </span>
          <h3>{title}</h3>
          <p>{description}</p>
          <div className="builder-template-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {action}
        </div>
      );
    case "auth-error":
      return (
        <div className="builder-app-template builder-template-auth-error">
          <div className="builder-template-status-icon is-danger">
            <ShieldAlert aria-hidden="true" />
          </div>
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <div className="builder-template-actions">
            {action}
            <Button size="small" variant="ghost" onClick={onAction}>
              使用密码登录
            </Button>
          </div>
        </div>
      );
    case "authentication-settings":
      return (
        <div className="builder-app-template builder-template-settings">
          <header>
            <div>
              <Badge tone="info" dot>
                统一认证
              </Badge>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            {action}
          </header>
          <div className="builder-template-setting-list">
            {(values.length
              ? values
              : ["启用认证", "单点登录", "密码恢复"]
            ).map((item, index) => (
              <div key={`${item}-${index}`}>
                <span>
                  <strong>{item}</strong>
                  <small>由身份服务统一管理和应用。</small>
                </span>
                <Switch
                  label={`${item}示例`}
                  size="small"
                  defaultChecked={index < 2}
                />
              </div>
            ))}
          </div>
        </div>
      );
    case "account-settings":
      return (
        <div className="builder-app-template builder-template-account-settings">
          <header>
            <Avatar name={values[0] || "Example User"} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            {action}
          </header>
          <div className="builder-template-account-sections">
            {(values.length
              ? values
              : ["个人资料", "密码安全", "OAuth 绑定", "API 访问"]
            ).map((item, index) => (
              <article key={`${item}-${index}`}>
                {index === 1 ? (
                  <LockKeyhole aria-hidden="true" />
                ) : index === 2 ? (
                  <BadgeCheck aria-hidden="true" />
                ) : index === 3 ? (
                  <KeyRound aria-hidden="true" />
                ) : (
                  <UserRound aria-hidden="true" />
                )}
                <strong>{item}</strong>
                <small>点击进入并管理相关账户能力。</small>
                <ArrowRight aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      );
    case "account-password-dialog":
      return (
        <div className="builder-template-stage">
          <TemplateDialog
            title={title}
            description={description}
            footer={
              <>
                <Button size="small" variant="ghost" onClick={onAction}>
                  取消
                </Button>
                {action}
              </>
            }
          >
            <div className="builder-template-stack-fields">
              {(values.length
                ? values
                : ["当前密码", "新密码", "确认新密码"]
              ).map((field, index) => (
                <TemplateField
                  key={`${field}-${index}`}
                  id={`${fieldId}-password-${index}`}
                  label={field}
                  placeholder={`请输入${field}`}
                  type="password"
                />
              ))}
            </div>
          </TemplateDialog>
        </div>
      );
    case "account-oauth-dialog":
      return (
        <div className="builder-template-stage">
          <TemplateDialog
            title={title}
            description={description}
            footer={action}
          >
            <div className="builder-template-oauth-flow">
              {(values.length ? values : ["身份服务账户", "当前应用账户"]).map(
                (item, index) => (
                  <div key={`${item}-${index}`}>
                    <span>
                      {index === 0 ? (
                        <ShieldCheck aria-hidden="true" />
                      ) : (
                        <UserRound aria-hidden="true" />
                      )}
                    </span>
                    <strong>{item}</strong>
                    {index < values.length - 1 && (
                      <ArrowRight aria-hidden="true" />
                    )}
                  </div>
                ),
              )}
            </div>
            <p className="builder-template-note">
              <BadgeCheck aria-hidden="true" />
              绑定不会读取或复制 OAuth 令牌。
            </p>
          </TemplateDialog>
        </div>
      );
    case "account-access-label":
      return (
        <div className="builder-app-template builder-template-access-label">
          <div>
            <Badge tone={tone} dot>
              {description || "当前访问方式"}
            </Badge>
            <h3>{title}</h3>
          </div>
          <KeyValue
            size="small"
            items={(values.length
              ? values
              : ["password", "oauth", "api_key"]
            ).map((item) => ({
              label: item,
              value: accessLabel(item),
            }))}
          />
        </div>
      );
  }
}
