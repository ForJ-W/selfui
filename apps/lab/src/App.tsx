import { lazy, Suspense, useState, type ReactNode } from "react";
import { Badge, LoadingRows, ToastProvider } from "@selfui/core";
import {
  Boxes,
  KeyRound,
  LayoutPanelLeft,
  LogIn,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { ComponentsPage } from "./features/Components";

const ApplicationPage = lazy(() => import("./features/Application"));
const AuthPage = lazy(() => import("./features/Auth"));
const AuthenticationSettingsPage = lazy(
  () => import("./features/AuthenticationSettings"),
);
const AccountPage = lazy(() => import("./features/Account"));

type Page = "components" | "application" | "auth" | "settings" | "account";

const pages: {
  id: Page;
  label: string;
  description: string;
  icon: ReactNode;
}[] = [
  {
    id: "components",
    label: "基础组件",
    description: "@selfui/core",
    icon: <Boxes aria-hidden="true" />,
  },
  {
    id: "application",
    label: "应用模式",
    description: "@selfui/application",
    icon: <LayoutPanelLeft aria-hidden="true" />,
  },
  {
    id: "auth",
    label: "认证展示",
    description: "@selfui/auth",
    icon: <LogIn aria-hidden="true" />,
  },
  {
    id: "settings",
    label: "认证设置",
    description: "@selfui/auth",
    icon: <ShieldCheck aria-hidden="true" />,
  },
  {
    id: "account",
    label: "账户展示",
    description: "@selfui/account",
    icon: <UserRound aria-hidden="true" />,
  },
];

export default function App() {
  return (
    <ToastProvider>
      <Lab />
    </ToastProvider>
  );
}

function Lab() {
  const [page, setPage] = useState<Page>("components");
  return (
    <div className="lab-shell">
      <aside className="lab-sidebar">
        <a className="lab-brand" href="#top" aria-label="SelfUI Lab 首页">
          <span className="lab-brand-mark">S</span>
          <span>
            <strong>SelfUI</strong>
            <small>Component Lab</small>
          </span>
        </a>
        <nav className="lab-nav" aria-label="组件分类">
          {pages.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : undefined}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => setPage(item.id)}
            >
              {item.icon}
              <span>
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          ))}
        </nav>
        <div className="lab-boundary">
          <KeyRound aria-hidden="true" />
          <p>这里只演示产品中立的组件接口，不连接任何业务 API。</p>
        </div>
      </aside>
      <div className="lab-main">
        <header className="lab-topbar">
          <span>5 个独立包</span>
          <Badge tone="success" dot>
            0.2.0
          </Badge>
        </header>
        <div className="lab-content" id="top">
          {page === "components" ? (
            <ComponentsPage />
          ) : (
            <Suspense
              fallback={
                <div className="lab-page-loading" role="status">
                  <LoadingRows label="正在加载组件分类" />
                </div>
              }
            >
              {page === "application" && <ApplicationPage />}
              {page === "auth" && <AuthPage />}
              {page === "settings" && <AuthenticationSettingsPage />}
              {page === "account" && <AccountPage />}
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
