import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import {
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  ArrowRight,
  Box,
  Check,
  FileBox,
  HardDrive,
  KeyRound,
  Layers,
  Link2,
  LogOut,
  Menu,
  Server,
  Settings2,
  ShieldCheck,
  UploadCloud,
  WifiOff,
} from "lucide-react";
import {
  ActionMenu,
  Badge,
  Button,
  Dialog,
  LoadingRows,
  ToastProvider,
} from "@selfui/core";
import { DemoProvider, useDemo, useTransfers } from "./data/context";
import type { Product, Scenario } from "./data/types";
const AppsPage = lazy(() =>
  import("./features/zuo/Zuo").then((m) => ({ default: m.AppsPage })),
);
const SitesPage = lazy(() =>
  import("./features/zuo/Sites").then((m) => ({ default: m.SitesPage })),
);
const FilesPage = lazy(() =>
  import("./features/cun/Cun").then((m) => ({ default: m.FilesPage })),
);
const TransfersPage = lazy(() =>
  import("./features/cun/Cun").then((m) => ({ default: m.TransfersPage })),
);
const NodesPage = lazy(() =>
  import("./features/cun/Management").then((m) => ({ default: m.NodesPage })),
);
const SharesPage = lazy(() =>
  import("./features/cun/Management").then((m) => ({ default: m.SharesPage })),
);
const CredentialsPage = lazy(() =>
  import("./features/hy2/Hy2").then((m) => ({ default: m.CredentialsPage })),
);
const ComponentsPage = lazy(() =>
  import("./features/Components").then((m) => ({ default: m.ComponentsPage })),
);
const products = {
  zuo: { name: "zuo", logo: "/brands/zuo.svg", home: "/zuo/apps" },
  cun: { name: "CUN", logo: "/brands/cun.png", home: "/cun/files" },
  hy2: { name: "Hy2-Auth", logo: "/brands/hy2.svg", home: "/hy2/credentials" },
};
const links = {
  zuo: [
    { path: "/zuo/apps", label: "应用", icon: Box },
    { path: "/zuo/sites", label: "站点", icon: Server },
  ],
  cun: [
    { path: "/cun/files", label: "全部文件", icon: FileBox },
    { path: "/cun/transfers", label: "传输队列", icon: UploadCloud },
    { path: "/cun/shares", label: "分享管理", icon: Link2 },
    { path: "/cun/nodes", label: "存储节点", icon: HardDrive },
  ],
  hy2: [
    { path: "/hy2/credentials", label: "站点凭据", icon: ShieldCheck },
    { path: "/hy2/keys", label: "集成密钥", icon: KeyRound },
  ],
};
const scenarioLabels: Record<Scenario, string> = {
  normal: "正常数据",
  slow: "慢速加载",
  error: "加载失败",
  empty: "空数据",
};
function ProductNavigation({
  product,
  onNavigate,
}: {
  product: Product;
  onNavigate: () => void;
}) {
  const meta = products[product],
    { setSession } = useDemo(),
    transfers = useTransfers();
  const count = transfers.filter(
    (t) => t.status === "running" || t.status === "paused",
  ).length;
  return (
    <>
      <div className="brand-block">
        <img src={meta.logo} alt="" />
        <strong>{meta.name}</strong>
      </div>
      <nav className="app-nav" aria-label={`${meta.name}导航`}>
        {links[product].map((link) => (
          <NavLink key={link.path} to={link.path} onClick={onNavigate}>
            <link.icon />
            <span>{link.label}</span>
            {link.path === "/cun/transfers" && count > 0 && (
              <span className="nav-count">{count}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <NavLink className="design-link" to="/components" onClick={onNavigate}>
        <Layers />
        组件
        <ArrowRight />
      </NavLink>
      <div className="user-block">
        <div className="user-avatar">P</div>
        <div>
          <strong>preview</strong>
        </div>
        <Button
          size="icon"
          variant="ghost"
          aria-label="模拟退出登录"
          onClick={() => setSession(false)}
        >
          <LogOut />
        </Button>
      </div>
    </>
  );
}
function Shell() {
  const { pathname } = useLocation();
  const product: Product = pathname.startsWith("/cun")
    ? "cun"
    : pathname.startsWith("/hy2")
      ? "hy2"
      : "zuo";
  const meta = products[product],
    { scenario, setScenario, session, setSession } = useDemo();
  const [navOpen, setNavOpen] = useState(false);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = product;
    document.title = `${meta.name} · 本地预览`;
  }, [product, meta.name]);
  useEffect(() => {
    setNavOpen(false);
    document
      .querySelector<HTMLElement>("main h1")
      ?.focus({ preventScroll: true });
  }, [pathname, session]);
  if (!session)
    return (
      <main className="login-preview">
        <div className="login-card">
          <img src={meta.logo} alt={meta.name} />
          <h1>会话已结束</h1>
          <Badge>本地预览</Badge>
          <Button variant="primary" onClick={() => setSession(true)}>
            重新进入预览
            <ArrowRight />
          </Button>
        </div>
      </main>
    );
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        跳到主要内容
      </a>
      <div className="app-layout">
        <aside className="sidebar">
          <ProductNavigation
            product={product}
            onNavigate={() => setNavOpen(false)}
          />
        </aside>
        <div className="app-main">
          <header className="topbar">
            <div className="topbar-start">
              <Button
                className="mobile-nav-toggle"
                size="icon"
                variant="ghost"
                aria-label="打开导航"
                aria-expanded={navOpen}
                onClick={() => setNavOpen(true)}
              >
                <Menu />
              </Button>
              <span
                className="preview-label"
                title="使用示例数据；不连接生产服务，刷新还原"
              >
                预览 · 示例数据
              </span>
            </div>
            <nav className="product-switch" aria-label="切换产品">
              {Object.entries(products).map(([key, value]) => (
                <NavLink
                  key={key}
                  to={value.home}
                  aria-label={`切换到 ${value.name}`}
                  className={
                    product === key && pathname !== "/components"
                      ? "active"
                      : ""
                  }
                >
                  <img src={value.logo} alt="" />
                  <span>{value.name}</span>
                </NavLink>
              ))}
            </nav>
            <ActionMenu
              label="演示场景"
              trigger={<Settings2 />}
              items={[
                ...Object.entries(scenarioLabels).map(([value, label]) => ({
                  label,
                  icon: scenario === value ? <Check /> : undefined,
                  onSelect: () => setScenario(value as Scenario),
                })),
                {
                  label: "模拟登录失效",
                  icon: <WifiOff />,
                  onSelect: () => setSession(false),
                },
              ]}
            />
          </header>
          {scenario !== "normal" && (
            <div className="scenario-notice">
              <span>模拟：{scenarioLabels[scenario]}</span>
              <Button
                size="small"
                variant="ghost"
                onClick={() => setScenario("normal")}
              >
                恢复正常
              </Button>
            </div>
          )}
          <main id="main-content" className="page-content" tabIndex={-1}>
            <Suspense fallback={<LoadingRows />}>
              <Routes>
                <Route path="/" element={<Navigate to="/zuo/apps" replace />} />
                <Route path="/zuo/apps" element={<AppsPage />} />
                <Route path="/zuo/sites" element={<SitesPage />} />
                <Route path="/cun/files" element={<FilesPage />} />
                <Route path="/cun/transfers" element={<TransfersPage />} />
                <Route path="/cun/nodes" element={<NodesPage />} />
                <Route path="/cun/shares" element={<SharesPage />} />
                <Route
                  path="/hy2/credentials"
                  element={<CredentialsPage key="credentials" />}
                />
                <Route
                  path="/hy2/keys"
                  element={<CredentialsPage key="keys" kind="api-key" />}
                />
                <Route path="/components" element={<ComponentsPage />} />
                <Route path="*" element={<Navigate to="/zuo/apps" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>
      <Dialog
        open={navOpen}
        onOpenChange={setNavOpen}
        title={meta.name}
        size="sheet"
        className="navigation-dialog"
      >
        <ProductNavigation
          product={product}
          onNavigate={() => setNavOpen(false)}
        />
      </Dialog>
    </>
  );
}
export default function App() {
  return (
    <DemoProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </DemoProvider>
  );
}
