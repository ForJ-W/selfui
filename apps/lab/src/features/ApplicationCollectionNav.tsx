import {
  Fingerprint,
  LayoutPanelLeft,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { MouseEvent } from "react";
import type { DemoPage } from "../navigation";

const integrations: {
  page: DemoPage;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    page: "application",
    label: "应用外壳",
    description: "AppShell、弹层与加载边界",
    icon: LayoutPanelLeft,
  },
  {
    page: "auth",
    label: "认证流程",
    description: "登录、错误恢复与 OAuth",
    icon: Fingerprint,
  },
  {
    page: "settings",
    label: "认证设置",
    description: "OIDC 配置与连接验证",
    icon: ShieldCheck,
  },
  {
    page: "account",
    label: "账户中心",
    description: "资料、密码与 OAuth 绑定",
    icon: UserRound,
  },
];

export function ApplicationCollectionNav({
  current,
  onNavigate,
}: {
  current: DemoPage;
  onNavigate: (page: DemoPage) => void;
}) {
  const select = (event: MouseEvent<HTMLAnchorElement>, page: DemoPage) => {
    event.preventDefault();
    onNavigate(page);
  };

  return (
    <nav className="lab-integration-nav" aria-label="应用集集成示例">
      {integrations.map((integration) => {
        const Icon = integration.icon;
        const active = current === integration.page;
        return (
          <a
            key={integration.page}
            href={`#/${integration.page}`}
            aria-current={active ? "page" : undefined}
            onClick={(event) => select(event, integration.page)}
          >
            <span className="lab-integration-icon">
              <Icon aria-hidden="true" />
            </span>
            <span>
              <strong>{integration.label}</strong>
              <small>{integration.description}</small>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
