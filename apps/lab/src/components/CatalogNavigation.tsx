import { useEffect, useState, type MouseEvent } from "react";
import { Dialog, Button, NavGroup, ScrollArea } from "@selfui/core";
import {
  BookOpenText,
  Boxes,
  LayoutPanelLeft,
  Menu,
  SlidersHorizontal,
} from "lucide-react";
import {
  categoryById,
  componentDocs,
  docById,
  docCategories,
  docsForCollection,
  collectionForDoc,
} from "../docs";
import { applications } from "../applications/registry";
import {
  applicationHref,
  docHref,
  featureHref,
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
          next[`${kind}/${category}`] = true;
        }
        return next;
      });
    } else if (route.kind === "feature" || route.kind === "application") {
      setExpanded((value) => ({ ...value, [route.applicationId]: true }));
    }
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
      ["public", "components", "tools"].includes(route.page));
  const appsActive =
    route.kind === "feature" ||
    route.kind === "application" ||
    (route.kind === "page" && route.page === "application");
  const workbenchActive = route.kind === "page" && route.page === "workbench";

  const tree = (
    <ScrollArea
      className="lab-doc-tree"
      role="navigation"
      aria-label="文档导航"
    >
      {(["components", "tools"] as const).map((kind) => {
        const docs = docsForCollection(kind);
        return (
          <section className="lab-doc-collection" key={kind}>
            <div className="lab-doc-collection-heading">
              <a href={publicHref(kind)} onClick={go(publicHref(kind))}>
                {kind === "components" ? "组件" : "工具"}
              </a>
            </div>
            {docCategories
              .filter((category) =>
                docs.some((doc) => doc.category === category.id),
              )
              .map(({ id }) => categoryById(id, kind))
              .map((category) => {
                const categoryDocs = docs.filter(
                  (doc) => doc.category === category.id,
                );
                return (
                  <NavGroup
                    key={category.id}
                    label={category.label}
                    count={categoryDocs.length}
                    expanded={!!expanded[`${kind}/${category.id}`]}
                    onExpandedChange={(value) =>
                      toggle(`${kind}/${category.id}`, value)
                    }
                  >
                    <div className="lab-doc-links">
                      {categoryDocs.map((doc) => (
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
                        </a>
                      ))}
                    </div>
                  </NavGroup>
                );
              })}
          </section>
        );
      })}
      <section className="lab-doc-collection">
        <div className="lab-doc-collection-heading">
          <a href={applicationHref()} onClick={go(applicationHref())}>
            应用
          </a>
        </div>
        {applications.map((application) => (
          <NavGroup
            key={application.id}
            label={application.name}
            count={application.features.length}
            expanded={!!expanded[application.id]}
            onExpandedChange={(value) => toggle(application.id, value)}
          >
            <div className="lab-doc-links">
              {application.features.map((feature) => {
                const active =
                  route.kind === "feature" &&
                  route.applicationId === application.id &&
                  route.featureId === feature.id;
                const href = featureHref(application.id, feature.id);
                return (
                  <a
                    key={feature.id}
                    href={href}
                    onClick={go(href)}
                    aria-current={active ? "page" : undefined}
                    className={active ? "active" : undefined}
                  >
                    <span>{feature.name}</span>
                  </a>
                );
              })}
            </div>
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
            active: !publicActive && !appsActive && !workbenchActive,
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
          {
            label: "设计工坊",
            href: pageHref("workbench"),
            active: workbenchActive,
            icon: SlidersHorizontal,
            count: undefined,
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
        description="浏览组件、工具与应用示例。"
        size="sheet"
        className="lab-catalog-mobile-sheet"
      >
        {tree}
      </Dialog>
    </aside>
  );
}
