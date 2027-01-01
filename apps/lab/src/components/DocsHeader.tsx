import { Fragment, type MouseEvent } from "react";
import { SegmentedControl } from "@selfui/core";
import { ArrowLeft } from "lucide-react";
import { applicationById, featureById } from "../applications/registry";
import {
  categoryById,
  collectionById,
  collectionForDoc,
  docById,
} from "../docs";
import {
  isPreviewPlatform,
  previewPlatforms,
  type PreviewPlatform,
} from "../docs/preview-platforms";
import {
  applicationHref,
  categoryHref,
  pageHref,
  publicHref,
  type AppRoute,
} from "../navigation";

type Crumb = { label: string; href?: string };
type Breadcrumb = { name: string; crumbs: Crumb[]; showBack?: boolean };

const all = { label: "全部", href: pageHref("docs") };
const publicDocs = { label: "公共", href: publicHref() };
const applications = { label: "应用", href: applicationHref() };
const platformOptions = Object.entries(previewPlatforms).map(
  ([value, { label }]) => ({ value, label }),
);

function breadcrumbFor(route: AppRoute): Breadcrumb {
  if (route.kind === "doc") {
    const doc = docById.get(route.id);
    const crumbs: Crumb[] = [publicDocs];
    if (doc) {
      const collection = collectionById(collectionForDoc(doc));
      const category = categoryById(doc.category, collection.id);
      crumbs.push(
        { label: collection.label, href: publicHref(collection.id) },
        {
          label: category.label,
          href: categoryHref(doc.category, collection.id),
        },
        { label: doc.name },
      );
    } else {
      crumbs.push({ label: "文档不存在" });
    }
    return { name: "文档路径", crumbs, showBack: Boolean(doc) };
  }
  if (route.kind === "application" || route.kind === "feature") {
    const application = applicationById.get(route.applicationId)!;
    const crumbs: Crumb[] = [all, applications, { label: application.name }];
    if (route.kind === "feature") {
      crumbs[2].href = applicationHref(application.id);
      crumbs.push({
        label: featureById(application.id, route.featureId)!.name,
      });
    }
    return { name: route.kind === "feature" ? "功能路径" : "目录路径", crumbs };
  }
  if (route.page === "foundations") {
    return { name: "文档路径", crumbs: [publicDocs, { label: "设计基础" }] };
  }
  if (route.page === "workbench") {
    return { name: "文档路径", crumbs: [all, { label: "设计工坊" }] };
  }
  if (
    route.page === "public" ||
    route.page === "components" ||
    route.page === "tools"
  ) {
    const collection =
      route.page === "public" ? undefined : collectionById(route.page);
    const parent =
      route.category && collection
        ? { label: collection.label, href: publicHref(collection.id) }
        : route.category || collection
          ? publicDocs
          : all;
    const label = route.category
      ? categoryById(route.category, collection?.id).label
      : (collection?.label ?? publicDocs.label);
    return { name: "文档路径", crumbs: [parent, { label }], showBack: true };
  }
  return {
    name: "目录路径",
    crumbs: route.page === "application" ? [all, applications] : [all],
  };
}

export default function DocsHeader({
  route,
  platform,
  onNavigate,
  onPlatformChange,
}: {
  route: AppRoute;
  platform: PreviewPlatform;
  onNavigate: (href: string) => void;
  onPlatformChange: (platform: PreviewPlatform) => void;
}) {
  const { name, crumbs, showBack } = breadcrumbFor(route);
  const back = showBack ? crumbs.at(-2) : undefined;
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    onNavigate(event.currentTarget.hash);
  }
  return (
    <div className="lab-doc-top">
      <nav className="docs-breadcrumb" aria-label={name}>
        {back?.href && (
          <a
            className="docs-breadcrumb-back"
            href={back.href}
            aria-label={`返回${back.label}`}
            title={`返回${back.label}`}
            onClick={follow}
          >
            <ArrowLeft aria-hidden="true" />
          </a>
        )}
        {crumbs.map(({ label, href }, index) => (
          <Fragment key={`${index}:${label}`}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === crumbs.length - 1 ? (
              <span aria-current="page">{label}</span>
            ) : (
              <a className="docs-breadcrumb-link" href={href} onClick={follow}>
                {label}
              </a>
            )}
          </Fragment>
        ))}
      </nav>
      <SegmentedControl
        className="lab-preview-platform-control"
        label="预览平台"
        size="small"
        value={platform}
        options={platformOptions}
        onValueChange={(value) => {
          if (isPreviewPlatform(value)) onPlatformChange(value);
        }}
      />
    </div>
  );
}
