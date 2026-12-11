import { Badge } from "@selfui/core";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Link2,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { BrandMark } from "../components/BrandMark";
import { featureHref } from "../navigation";

type CarouselSlide = {
  id: string;
  label: string;
  file: string;
  packageName: string;
  href: string;
  code: ReactNode;
  renderPreview: () => ReactNode;
};

const SLIDES: readonly CarouselSlide[] = [
  {
    id: "chat",
    label: "AI 对话",
    file: "ai-agent / chat.tsx",
    packageName: "@selfui/application",
    href: featureHref("ai-agent", "chat"),
    code: (
      <>
        <span className="is-tag">{"<ChatPage"}</span>
        {" appearance="}
        <span className="is-string">"agent"</span>
        {" sidebar={<ChatConversationSidebar />}>\n"}
        {"  "}
        <span className="is-tag">{"<ChatThread"}</span>
        {" /> "}
        <span className="is-tag">{"<ChatComposer"}</span>
        {" layout="}
        <span className="is-string">"adaptive"</span>
        {" />\n"}
        <span className="is-tag">{"</ChatPage>"}</span>
      </>
    ),
    renderPreview: () => (
      <div className="selfui-app-chat">
        <aside className="selfui-app-chat-rail" aria-hidden="true">
          <div className="selfui-app-chat-rail-head">
            <MessageSquare size={14} />
            <span>会话</span>
          </div>
          <div className="selfui-app-chat-session is-active">组件边界检查</div>
          <div className="selfui-app-chat-session">OIDC 登录方案</div>
          <div className="selfui-app-chat-session">版本发布检查</div>
        </aside>
        <div className="selfui-app-chat-main">
          <div className="selfui-app-chat-user">
            帮我确认本次 UI 改动是否满足发布要求
          </div>
          <div className="selfui-app-chat-task">
            <Check size={13} aria-hidden="true" />
            <code>npm run verify</code>
            <span>71 套件 · 0 errors</span>
          </div>
          <div className="selfui-app-chat-reply">
            已通过类型、边界与打包校验，所有产物均已就绪。
          </div>
          <div className="selfui-app-chat-composer" aria-hidden="true">
            <span>输入消息或 @ 引用文件…</span>
            <span className="selfui-app-send-btn">
              <Send size={13} />
            </span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "sign-in",
    label: "登录认证",
    file: "auth / sign-in.tsx",
    packageName: "@selfui/auth",
    href: featureHref("authentication", "sign-in"),
    code: (
      <>
        <span className="is-tag">{"<AuthLayout"}</span>
        {" name="}
        <span className="is-string">"SelfUI"</span>
        {" title="}
        <span className="is-string">"登录"</span>
        {">\n"}
        {"  "}
        <span className="is-tag">{"<PasswordInput"}</span>
        {" autoComplete="}
        <span className="is-string">"current-password"</span>
        {" />\n"}
        {"  "}
        <span className="is-tag">{"<Button"}</span>
        {" variant="}
        <span className="is-string">"primary"</span>
        {">登录</Button>\n"}
        <span className="is-tag">{"</AuthLayout>"}</span>
      </>
    ),
    renderPreview: () => (
      <div className="selfui-app-signin">
        <div className="selfui-app-signin-card">
          <div className="selfui-app-signin-head">
            <BrandMark compact />
            <div>
              <strong>登录工作空间</strong>
              <span>AuthLayout · PasswordInput</span>
            </div>
          </div>
          <div className="selfui-app-signin-fields">
            <div className="selfui-app-mini-input">demo@selfui.dev</div>
            <div className="selfui-app-mini-input">••••••••••••</div>
          </div>
          <div className="selfui-app-mini-btn is-primary">登录</div>
          <div className="selfui-app-signin-divider">
            <span>或通过外部身份提供商继续</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "auth-settings",
    label: "OIDC 设置",
    file: "auth / settings.tsx",
    packageName: "@selfui/auth",
    href: featureHref("authentication", "settings"),
    code: (
      <>
        <span className="is-keyword">import</span>
        {" { AuthenticationSettings } from "}
        <span className="is-string">"@selfui/auth"</span>
        {";\n\n"}
        <span className="is-tag">{"<AuthenticationSettings"}</span>
        {" actions={hostActions} />"}
      </>
    ),
    renderPreview: () => (
      <div className="selfui-app-oidc">
        <div className="selfui-app-panel-head">
          <div>
            <strong>身份认证设置</strong>
            <span>展示 OIDC 客户端与连接验证边界</span>
          </div>
          <Badge tone="success" size="small" dot>
            已启用
          </Badge>
        </div>
        <div className="selfui-app-kv-list">
          <div>
            <span>Issuer</span>
            <code>https://id.example.com</code>
          </div>
          <div>
            <span>Client ID</span>
            <code>selfui-web-prod</code>
          </div>
          <div>
            <span>回调地址</span>
            <code>/oidc/callback</code>
          </div>
        </div>
        <div className="selfui-app-panel-actions">
          <span className="selfui-app-mini-btn">
            <ShieldCheck size={13} aria-hidden="true" />
            测试连接
          </span>
          <span className="selfui-app-mini-btn is-primary">保存配置</span>
        </div>
      </div>
    ),
  },
  {
    id: "account",
    label: "账户中心",
    file: "account / settings.tsx",
    packageName: "@selfui/account",
    href: featureHref("account", "settings"),
    code: (
      <>
        <span className="is-tag">{"<AccountSettings"}</span>
        {" identity={identity}\n"}
        {"  password={passwordActions} oauth={oauthActions}\n"}
        {"  onLogout={logout} />"}
      </>
    ),
    renderPreview: () => (
      <div className="selfui-app-account">
        <div className="selfui-app-account-id">
          <div className="selfui-app-avatar" aria-hidden="true">
            SF
          </div>
          <div className="selfui-app-account-copy">
            <div>
              <strong>Example User</strong>
              <Badge tone="neutral" size="small">
                成员
              </Badge>
            </div>
            <span>example@selfui.dev</span>
          </div>
          <span className="selfui-app-mini-btn">退出登录</span>
        </div>
        <div className="selfui-app-account-rows">
          <div>
            <KeyRound size={14} aria-hidden="true" />
            <div>
              <strong>登录密码</strong>
              <span>已设置强密码保护</span>
            </div>
            <span className="selfui-app-mini-btn">修改</span>
          </div>
          <div>
            <Link2 size={14} aria-hidden="true" />
            <div>
              <strong>第三方 OIDC 账号</strong>
              <span>已连接外部身份提供商</span>
            </div>
            <span className="selfui-app-mini-btn">管理</span>
          </div>
          <div>
            <Lock size={14} aria-hidden="true" />
            <div>
              <strong>会话边界</strong>
              <span>令牌与退出动作由宿主接管</span>
            </div>
            <Badge tone="info" size="small">
              仅展示
            </Badge>
          </div>
        </div>
      </div>
    ),
  },
];

const AUTO_PLAY_MS = 4500;

export default function HomeAppCarousel({
  onOpenHref,
}: {
  onOpenHref: (href: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slide = SLIDES[index] ?? SLIDES[0];

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, AUTO_PLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const step = (delta: number) =>
    setIndex((current) => (current + delta + SLIDES.length) % SLIDES.length);

  const handleOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onOpenHref(slide.href);
  };

  return (
    <div
      className="selfui-home-specimen"
      role="region"
      aria-roledescription="carousel"
      aria-label="应用效果轮播"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="selfui-home-specimen-toolbar">
        <span className="selfui-home-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <code>{slide.file}</code>
        <a
          className="selfui-home-specimen-link"
          href={slide.href}
          onClick={handleOpen}
        >
          查看示例
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>

      <div className="selfui-home-carousel-bar">
        <div
          className="selfui-home-carousel-tabs"
          role="group"
          aria-label="切换应用示例"
        >
          {SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`selfui-home-carousel-tab ${idx === index ? "is-active" : ""}`}
              aria-pressed={idx === index}
              onClick={() => setIndex(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="selfui-home-carousel-arrows">
          <button
            type="button"
            className="selfui-home-carousel-arrow"
            aria-label="上一个应用"
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="selfui-home-carousel-arrow"
            aria-label="下一个应用"
            onClick={() => step(1)}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="selfui-home-specimen-preview selfui-home-carousel-stage">
        <div key={slide.id} className="selfui-home-carousel-panel">
          {slide.renderPreview()}
        </div>
      </div>

      <div className="selfui-home-specimen-code">
        <div>
          <span>{slide.packageName}</span>
          <span>TSX</span>
        </div>
        <pre>
          <code>{slide.code}</code>
        </pre>
      </div>
    </div>
  );
}
