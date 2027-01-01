import {
  docById,
  collectionForDoc,
  docCategories,
  type DocCategory,
  type DocCollection,
} from "./docs";
import {
  applicationById,
  featureById,
  type ApplicationId,
} from "./applications/registry";

export type DemoPage =
  | "home"
  | "studio"
  | "docs"
  | "public"
  | "foundations"
  | "components"
  | "tools"
  | "workbench"
  | "application"
  | "auth"
  | "settings"
  | "account"
  | "chat";
export type AppRoute =
  | {
      kind: "page";
      page: DemoPage;
      category?: DocCategory;
      foundationSection?: string;
    }
  | { kind: "doc"; id: string }
  | { kind: "application"; applicationId: ApplicationId }
  | {
      kind: "feature";
      applicationId: ApplicationId;
      featureId: string;
    };

export function applicationHref(id?: string) {
  return id ? `#/application/${id}` : "#/application";
}
export function featureHref(applicationId: string, featureId: string) {
  return `#/application/${applicationId}/${featureId}`;
}
export function publicHref(section?: DocCollection) {
  return section ? `#/public/${section}` : "#/public";
}
export function foundationsHref(section?: string) {
  return section ? `#/public/foundations/${section}` : "#/public/foundations";
}
export function docHref(id: string) {
  const doc = docById.get(id);
  return `${publicHref(doc ? collectionForDoc(doc) : "components")}/${id}`;
}
export function categoryHref(category: DocCategory, collection: DocCollection) {
  return `${publicHref(collection)}/category/${category}`;
}
export function pageHref(page: DemoPage) {
  if (page === "foundations") return foundationsHref();
  const legacy = {
    chat: ["ai-agent", "chat"],
    auth: ["authentication", "sign-in"],
    settings: ["authentication", "settings"],
    account: ["account", "settings"],
  } as const;
  if (page in legacy) {
    const [application, feature] = legacy[page as keyof typeof legacy];
    return featureHref(application, feature);
  }
  return page === "components" || page === "tools"
    ? publicHref(page)
    : `#/${page}`;
}
export function routeFromHash(hash: string): AppRoute {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const first = parts[0];
  if (!first || first === "home") return { kind: "page", page: "home" };
  if (first === "studio") return { kind: "page", page: "studio" };
  if (first === "workbench") return { kind: "page", page: "workbench" };
  if (first === "foundations")
    return parts[1]
      ? { kind: "page", page: "foundations", foundationSection: parts[1] }
      : { kind: "page", page: "foundations" };
  if (first === "docs")
    return parts[1]
      ? { kind: "doc", id: parts[1] }
      : { kind: "page", page: "docs" };
  if (first === "public") {
    if (parts[1] === "foundations")
      return parts[2]
        ? { kind: "page", page: "foundations", foundationSection: parts[2] }
        : { kind: "page", page: "foundations" };
    if (parts[1] === "category") {
      const category = docCategories.find((item) => item.id === parts[2]);
      return category
        ? { kind: "page", page: "public", category: category.id }
        : { kind: "page", page: "public" };
    }
    if (parts[1] === "components" || parts[1] === "tools") {
      if (parts[2] === "category") {
        const category = docCategories.find((item) => item.id === parts[3]);
        return category
          ? { kind: "page", page: parts[1], category: category.id }
          : { kind: "page", page: parts[1] };
      }
      return parts[2]
        ? { kind: "doc", id: parts[2] }
        : { kind: "page", page: parts[1] };
    }
    return { kind: "page", page: "public" };
  }
  if (first === "application") {
    const application = applicationById.get(parts[1]);
    if (application) {
      const feature = featureById(application.id, parts[2]);
      // Former /preview links now enter the same inline feature page.
      return feature
        ? {
            kind: "feature",
            applicationId: application.id,
            featureId: feature.id,
          }
        : { kind: "application", applicationId: application.id };
    }
    // Retain the former package-category links without treating packages as apps.
    const category = docCategories.find((item) => item.id === parts[1]);
    return category
      ? { kind: "page", page: "public", category: category.id }
      : { kind: "page", page: "application" };
  }
  if (["chat", "auth", "settings", "account"].includes(first))
    return routeFromHash(pageHref(first as DemoPage));
  if (first === "components") {
    const category = docCategories.find((item) => item.id === parts[1]);
    return category
      ? { kind: "page", page: "public", category: category.id }
      : { kind: "page", page: "components" };
  }
  if (first === "tools") return { kind: "page", page: "tools" };
  return { kind: "page", page: "docs" };
}
