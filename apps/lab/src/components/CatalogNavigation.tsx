import { useEffect, useState, type MouseEvent } from "react";
import { Dialog, Button, NavGroup, ScrollArea } from "@selfui/core";
import {
  BookOpenText,
  Boxes,
  LayoutPanelLeft,
  Menu,
  Palette,
} from "lucide-react";
import {
  categoryById,
  componentDocs,
  docById,
  docCategories,
  docsForCollection,
  collectionForDoc,
  type DocCollection,
} from "../docs";
import { applications, capabilitiesForFeature } from "../applications/registry";
import {
  applicationHref,
  categoryHref,
  docHref,
  featureHref,
  foundationsHref,
  pageHref,
  publicHref,
  type AppRoute,
} from "../navigation";
import { BrandMark, BrandWordmark } from "./BrandMark";
import workspacePackage from "../../../../package.json";

export default function CatalogNavigation({
  route,
  onNavigate,
}: {
  route: AppRoute;
  onNavigate: (href: string) => void;
}) {
  const [mobileTree, setMobileTree] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const routeKey = JSON.stringify(route);
  const currentDoc = route.kind === "doc" ? docById.get(route.id) : undefined;
  useEffect(() => {
    if (currentDoc) {
      const kind = collectionForDoc(currentDoc);
      setExpanded((value) => ({
        ...value,
        [kind]: true,
        [`${kind}/${currentDoc.category}`]: true,
      }));
    } else if (route.kind === "page" && route.category) {
      const { category, page } = route;
      const kinds =
        page === "components" || page === "tools"
          ? [page]
          : ["components", "tools"];
      setExpanded((value) => {
        const next = { ...value };
        for (const kind of kinds) {
          next[kind] = true;
          next[`${kind}/${category}`] = true;
        }
        return next;
      });
    } else if (route.kind === "feature")
      setExpanded((value) => ({
        ...value,
        [route.applicationId]: true,
        [`${route.applicationId}/${route.featureId}`]: true,
      }));
    else if (route.kind === "application")
      setExpanded((value) => ({ ...value, [route.applicationId]: true }));
    else if (
      route.kind === "page" &&
      (route.page === "components" || route.page === "tools")
    )
      setExpanded((value) => ({ ...value, [route.page]: true }));
  }, [routeKey]);
  const toggle = (key: string, value: boolean) =>
    setExpanded((old) => ({ ...old, [key]: value }));
  const go = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    setMobileTree(false);
    onNavigate(href);
  };
  const publicActive =
    route.kind === "doc" ||
    (route.kind === "page" &&
      ["public", "components", "tools", "foundations"].includes(route.page));
  const appsActive =
    route.kind === "feature" ||
    route.kind === "application" ||
    (route.kind === "page" && route.page === "application");
  const tree = (
    <ScrollArea
      className="lab-doc-tree"
      role="navigation"
      aria-label="文档导航"
    >
      <section className="lab-doc-collection">
        <div className="lab-doc-collection-heading">
          <a href={publicHref()} onClick={go(publicHref())}>
            公共
          </a>
          <small>独立实现 · 唯一文档</small>
        </div>
        <a
          className="lab-doc-guide-link"
          href={foundationsHref()}
          onClick={go(foundationsHref())}
          aria-current={
            route.kind === "page" && route.page === "foundations"
              ? "page"
              : undefined
          }
        >
          <Palette aria-hidden="true" />
          <span>
            <strong>设计基础</strong>
            <small>原则 · Token · 多端</small>
          </span>
        </a>
        {(["components", "tools"] as const).map((kind) => {
          const docs = docsForCollection(kind);
          return (
            <NavGroup
              key={kind}
              label={kind === "components" ? "组件" : "工具"}
              count={docs.length}
              href={publicHref(kind)}
              overviewLabel={`进入公共${kind === "components" ? "组件" : "工具"}`}
              onNavigate={go(publicHref(kind))}
              expanded={!!expanded[kind]}
              onExpandedChange={(value) => toggle(kind, value)}
            >
              {docCategories
                .filter((category) =>
                  docs.some((doc) => doc.category === category.id),
                )
                .map(({ id }) => categoryById(id, kind))
                .map((category) => (
                  <NavGroup
                    key={category.id}
                    label={category.label}
                    meta={category.packageName}
                    href={categoryHref(category.id, kind)}
                    overviewLabel={`进入${category.label}`}
                    current={
                      route.kind === "page" &&
                      route.category === category.id &&
                      (route.page === kind || route.page === "public")
                    }
                    onNavigate={go(categoryHref(category.id, kind))}
                    expanded={!!expanded[`${kind}/${category.id}`]}
                    onExpandedChange={(value) =>
                      toggle(`${kind}/${category.id}`, value)
                    }
                  >
                    <div className="lab-doc-links">
                      {docs
                        .filter((doc) => doc.category === category.id)
                        .map((doc) => (
                          <a
                            key={doc.id}
                            href={docHref(doc.id)}
                            onClick={go(docHref(doc.id))}
                            aria-current={
                              currentDoc?.id === doc.id ? "page" : undefined
                            }
                            className={
                              currentDoc?.id === doc.id ? "active" : undefined
                            }
                          >
                            <span>{doc.name}</span>
                            <small>
                              {doc.kind === "component"
                                ? "组件"
                                : doc.kind === "hook"
                                  ? "Hook"
                                  : "工具"}
                            </small>
                          </a>
                        ))}
                    </div>
                  </NavGroup>
                ))}
            </NavGroup>
          );
        })}
      </section>
      <section className="lab-doc-collection">
        <div className="lab-doc-collection-heading">
          <a href={applicationHref()} onClick={go(applicationHref())}>
            应用
          </a>
          <small>完整功能 · 引用公共能力</small>
        </div>
        {applications.map((application) => (
          <NavGroup
            key={application.id}
            label={application.name}
            count={application.features.length}
            href={applicationHref(application.id)}
            overviewLabel={`进入 ${application.name}`}
            onNavigate={go(applicationHref(application.id))}
            expanded={!!expanded[application.id]}
            onExpandedChange={(value) => toggle(application.id, value)}
          >
            {application.features.map((feature) => {
              const key = `${application.id}/${feature.id}`;
              return (
                <NavGroup
                  key={feature.id}
                  label={feature.name}
                  meta="功能"
                  href={featureHref(application.id, feature.id)}
                  overviewLabel={`进入 ${application.name} / ${feature.name}`}
                  current={
                    route.kind === "feature" &&
                    route.applicationId === application.id &&
                    route.featureId === feature.id
                  }
                  onNavigate={go(featureHref(application.id, feature.id))}
                  expanded={!!expanded[key]}
                  onExpandedChange={(value) => toggle(key, value)}
                >
                  {(["components", "tools"] as DocCollection[]).map((kind) => {
                    const refs = capabilitiesForFeature(feature, kind);
                    return (
                      <NavGroup
                        key={kind}
                        label={
                          kind === "components" ? "包含的组件" : "使用的工具"
                        }
                        count={refs.length}
                        expanded={!!expanded[`${key}/${kind}`]}
                        onExpandedChange={(value) =>
                          toggle(`${key}/${kind}`, value)
                        }
                      >
                        <div className="lab-doc-links">
                          {refs.length ? (
                            refs.map((doc) => (
                              <a
                                key={doc.id}
                                href={docHref(doc.id)}
                                aria-label={`${application.name} / ${feature.name} 引用 ${doc.name}`}
                                onClick={go(docHref(doc.id))}
                              >
                                <span>{doc.name}</span>
                                <small>公共</small>
                              </a>
                            ))
                          ) : (
                            <small className="lab-reference-empty">
                              此功能未使用公共工具
                            </small>
                          )}
                        </div>
                      </NavGroup>
                    );
                  })}
                </NavGroup>
              );
            })}
          </NavGroup>
        ))}
      </section>
    </ScrollArea>
  );
  return (
    <aside className="lab-sidebar">
      <a
        className="lab-brand"
        href="#/home"
        aria-label="SelfUI 首页"
        onClick={go("#/home")}
      >
        <BrandMark />
        <span>
          <strong>
            <BrandWordmark />
          </strong>
          <small className="lab-brand-version">
            {workspacePackage.version}
          </small>
        </span>
      </a>
      <nav className="lab-nav" aria-label="主要导航">
        {[
          {
            label: "全部",
            href: "#/docs",
            active: !publicActive && !appsActive,
            icon: BookOpenText,
            count: undefined,
          },
          {
            label: "公共",
            href: publicHref(),
            active: publicActive,
            icon: Boxes,
            count: componentDocs.length,
          },
          {
            label: "应用",
            href: applicationHref(),
            active: appsActive,
            icon: LayoutPanelLeft,
            count: applications.length,
          },
        ].map(({ label, href, active, icon: Icon, count }) => (
          <a
            key={href}
            href={href}
            onClick={go(href)}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            <Icon aria-hidden="true" />
            <strong>{label}</strong>
            {count !== undefined && (
              <small className="lab-nav-count">{count}</small>
            )}
          </a>
        ))}
      </nav>
      {tree}
      <Button
        className="lab-mobile-tree-toggle"
        variant="ghost"
        aria-haspopup="dialog"
        aria-expanded={mobileTree}
        onClick={() => setMobileTree(true)}
      >
        <Menu aria-hidden="true" />
        目录
      </Button>
      <Dialog
        open={mobileTree}
        onOpenChange={setMobileTree}
        title="全部目录"
        description="公共组件与工具先独立定义，应用功能只引用公共能力。"
        size="sheet"
        className="lab-catalog-mobile-sheet"
      >
        {tree}
      </Dialog>
    </aside>
  );
}
