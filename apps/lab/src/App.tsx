import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  Badge,
  LoadingRows,
  PageTransition,
  ScrollArea,
  Select,
  ToastProvider,
} from "@selfui/core";
import {
  BookOpenText,
  Boxes,
  ChevronDown,
  KeyRound,
  LayoutPanelLeft,
} from "lucide-react";
import {
  categoryById,
  collectionById,
  docById,
  docCategories,
  docCollections,
  componentDocs,
  type DocCategory,
} from "./docs";
import { BrandMark, BrandWordmark } from "./components/BrandMark";
import workspacePackage from "../../../package.json";

import Studio from "./features/Studio";
import {
  docHref,
  pageHref,
  routeFromHash,
  type AppRoute,
  type DemoPage,
} from "./navigation";

const ComponentDocPage = lazy(() => import("./features/ComponentDocPage"));

const AuthPage = lazy(() => import("./features/Auth"));
const AuthenticationSettingsPage = lazy(
  () => import("./features/AuthenticationSettings"),
);
const AccountPage = lazy(() => import("./features/Account"));

type PrimaryPage = "docs" | "components" | "application";

const componentDocCount = componentDocs.filter(
  (doc) => categoryById(doc.category).collection === "components",
).length;
const applicationDocCount = componentDocs.length - componentDocCount;

const pages: {
  id: PrimaryPage;
  label: string;
  count: number;
  icon: ReactNode;
}[] = [
  {
    id: "docs",
    label: "全部",
    count: componentDocs.length,
    icon: <BookOpenText aria-hidden="true" />,
  },
  {
    id: "components",
    label: "组件",
    count: componentDocCount,
    icon: <Boxes aria-hidden="true" />,
  },
  {
    id: "application",
    label: "应用",
    count: applicationDocCount,
    icon: <LayoutPanelLeft aria-hidden="true" />,
  },
];

const applicationDemos = new Set<DemoPage>([
  "application",
  "auth",
  "settings",
  "account",
]);

const integrationLabels: Partial<Record<DemoPage, string>> = {
  application: "应用外壳",
  auth: "认证流程",
  settings: "认证设置",
  account: "账户中心",
};

const defaultDocByPage: Partial<Record<DemoPage, string>> = {
  docs: "button",
  components: "button",
  application: "app-shell",
};

const pageCategory: Partial<Record<DemoPage, DocCategory>> = {
  components: "core",
  application: "application",
  auth: "auth",
  settings: "auth",
  account: "account",
};

export default function App() {
  return (
    <ToastProvider>
      <Lab />
    </ToastProvider>
  );
}

function Lab() {
  const [route, setRoute] = useState<AppRoute>(() =>
    routeFromHash(window.location.hash),
  );
  const [expandedCategory, setExpandedCategory] = useState<DocCategory | null>(
    () => {
      const page = route.kind === "page" ? route.page : null;
      const docId =
        route.kind === "doc"
          ? route.id
          : page
            ? defaultDocByPage[page]
            : undefined;
      return (
        (docId ? docById.get(docId)?.category : undefined) ??
        (page ? pageCategory[page] : undefined) ??
        null
      );
    },
  );

  useEffect(() => {
    const syncRoute = () => setRoute(routeFromHash(window.location.hash));
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const mainScroll = document.querySelector<HTMLElement>(".lab-main");
    if (mainScroll) {
      mainScroll.scrollTop = 0;
      mainScroll.scrollLeft = 0;
    }
  }, [route]);

  useEffect(() => {
    const page = route.kind === "page" ? route.page : null;
    const activeId =
      route.kind === "doc"
        ? route.id
        : page
          ? defaultDocByPage[page]
          : undefined;
    const category = activeId
      ? docById.get(activeId)?.category
      : page
        ? pageCategory[page]
        : undefined;
    if (category) setExpandedCategory(category);
  }, [route]);

  const commitHash = (hash: string) => {
    if (window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
  };

  const navigatePage = (page: DemoPage) => {
    commitHash(pageHref(page));
    setRoute({ kind: "page", page });
  };

  const navigateDoc = (id: string) => {
    commitHash(docHref(id));
    setRoute({ kind: "doc", id });
  };

  const navigateLink = (
    event: MouseEvent<HTMLAnchorElement>,
    page: DemoPage,
  ) => {
    event.preventDefault();
    navigatePage(page);
  };

  const routeKey =
    route.kind === "doc" ? `doc:${route.id}` : `page:${route.page}`;

  if (route.kind === "page" && route.page === "home") {
    return (
      <ScrollArea
        className="studio-route-view-scroll"
        axis="both"
        tabIndex={-1}
      >
        <PageTransition transitionKey={routeKey} className="studio-route-view">
          <Studio onNavigate={navigatePage} onOpenDoc={navigateDoc} />
        </PageTransition>
      </ScrollArea>
    );
  }

  const activePage =
    route.kind === "page"
      ? pages.find(
          (item) =>
            item.id === route.page ||
            (item.id === "application" && applicationDemos.has(route.page)),
        )
      : undefined;
  const activeDocId =
    route.kind === "doc" ? route.id : defaultDocByPage[route.page];
  const activeDoc = activeDocId ? docById.get(activeDocId) : undefined;
  const activeDocCategory = activeDoc
    ? categoryById(activeDoc.category)
    : undefined;
  const activeLabel = activeDocCategory
    ? `${collectionById(activeDocCategory.collection).label} · ${activeDoc?.name}`
    : route.kind === "doc"
      ? "文档不存在"
      : route.kind === "page" && route.page !== activePage?.id
        ? `${activePage?.label ?? "应用集"} · ${integrationLabels[route.page] ?? "集成示例"}`
        : (activePage?.label ?? "组件文档");
  const primaryActive: PrimaryPage | undefined =
    route.kind === "doc" && activeDocCategory
      ? activeDocCategory.collection === "components"
        ? "components"
        : "application"
      : route.kind === "page"
        ? route.page === "docs" || route.page === "components"
          ? route.page
          : applicationDemos.has(route.page)
            ? "application"
            : undefined
        : undefined;
  const visibleCollections =
    primaryActive === "components"
      ? docCollections.filter((collection) => collection.id === "components")
      : primaryActive === "application"
        ? docCollections.filter(
            (collection) => collection.id === "applications",
          )
        : docCollections;
  return (
    <div className="lab-shell">
      <aside className="lab-sidebar">
        <a
          className="lab-brand"
          href="#/home"
          aria-label="SelfUI 首页"
          onClick={(event) => navigateLink(event, "home")}
        >
          <BrandMark />
          <span>
            <strong>
              <BrandWordmark />
            </strong>
            <small>Documentation</small>
          </span>
        </a>
        <ScrollArea
          className="lab-nav"
          role="navigation"
          aria-label="主要导航"
          axis="both"
          tabIndex={-1}
        >
          <span className="lab-nav-heading">浏览</span>
          {pages.map((item) => {
            const current = primaryActive === item.id;
            return (
              <a
                key={item.id}
                href={pageHref(item.id)}
                className={current ? "active" : undefined}
                aria-current={current ? "page" : undefined}
                onClick={(event) => navigateLink(event, item.id)}
              >
                {item.icon}
                <strong>{item.label}</strong>
                <small className="lab-nav-count">{item.count}</small>
              </a>
            );
          })}
        </ScrollArea>
        <ScrollArea
          className="lab-doc-tree"
          role="navigation"
          aria-label="文档导航"
        >
          <div className="lab-doc-tree-heading">
            <span>子集</span>
            <small>
              {primaryActive === "components"
                ? "组件"
                : primaryActive === "application"
                  ? "应用"
                  : "全部"}
            </small>
          </div>
          {visibleCollections.map((collection) => (
            <section className="lab-doc-collection" key={collection.id}>
              <div className="lab-doc-collection-heading">
                <strong>{collection.label}</strong>
                <small>{collection.description}</small>
              </div>
              {docCategories
                .filter((category) => category.collection === collection.id)
                .map((category) => {
                  const categoryDocs = componentDocs.filter(
                    (doc) => doc.category === category.id,
                  );
                  const expanded = expandedCategory === category.id;
                  return (
                    <div className="lab-doc-category" key={category.id}>
                      <button
                        type="button"
                        className="lab-doc-category-trigger"
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedCategory((current) =>
                            current === category.id ? null : category.id,
                          )
                        }
                      >
                        <span>
                          <strong>{category.label}</strong>
                          <small>{category.packageName}</small>
                        </span>
                        <span className="lab-doc-category-count">
                          {categoryDocs.length}
                        </span>
                        <ChevronDown aria-hidden="true" />
                      </button>
                      {expanded && (
                        <div className="lab-doc-links">
                          {categoryDocs.map((doc) => {
                            const current = activeDocId === doc.id;
                            return (
                              <a
                                key={doc.id}
                                href={docHref(doc.id)}
                                className={current ? "active" : undefined}
                                aria-current={current ? "page" : undefined}
                                onClick={(event) => {
                                  event.preventDefault();
                                  navigateDoc(doc.id);
                                }}
                              >
                                <span>{doc.name}</span>
                                <small>
                                  {doc.kind === "hook"
                                    ? "Hook"
                                    : doc.kind === "utility"
                                      ? "工具"
                                      : "组件"}
                                </small>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </section>
          ))}
        </ScrollArea>
      </aside>
      <ScrollArea className="lab-main" tabIndex={-1}>
        <PageTransition transitionKey={routeKey} className="lab-main-page">
          <header className="lab-topbar">
            <div className="lab-topbar-title">
              <span>文档中心</span>
              <small>{activeLabel}</small>
            </div>
            {activeDoc && activeDocId && (
              <div className="lab-doc-switcher">
                <span className="lab-doc-switcher-label">快速切换</span>
                <Select
                  aria-label="快速切换文档"
                  value={activeDocId}
                  onValueChange={navigateDoc}
                >
                  {docCategories.map((category) => {
                    const collection = collectionById(category.collection);
                    return (
                      <optgroup
                        key={category.id}
                        label={`${collection.label} · ${category.label}`}
                      >
                        {componentDocs
                          .filter((doc) => doc.category === category.id)
                          .map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.name}
                            </option>
                          ))}
                      </optgroup>
                    );
                  })}
                </Select>
              </div>
            )}
            <Badge tone="neutral">{workspacePackage.version}</Badge>
          </header>
          <div className="lab-content" id="top">
            {activeDocId ? (
              <Suspense
                fallback={
                  <div className="lab-page-loading" role="status">
                    <LoadingRows label="正在加载组件文档" />
                  </div>
                }
              >
                <ComponentDocPage
                  id={activeDocId}
                  onOpenDoc={navigateDoc}
                  onOpenDocs={() => navigatePage("docs")}
                />
              </Suspense>
            ) : (
              <Suspense
                fallback={
                  <div className="lab-page-loading" role="status">
                    <LoadingRows label="正在加载组件分类" />
                  </div>
                }
              >
                {route.kind === "page" && route.page === "auth" && (
                  <AuthPage onNavigate={navigatePage} />
                )}
                {route.kind === "page" && route.page === "settings" && (
                  <AuthenticationSettingsPage onNavigate={navigatePage} />
                )}
                {route.kind === "page" && route.page === "account" && (
                  <AccountPage onNavigate={navigatePage} />
                )}
              </Suspense>
            )}
          </div>
        </PageTransition>
      </ScrollArea>
    </div>
  );
}
