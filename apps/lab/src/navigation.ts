import type { DocCategory } from "./docs/types";

export type DemoPage =
  | "home"
  | "docs"
  | "components"
  | "application"
  | "auth"
  | "settings"
  | "account";

export type AppRoute =
  | { kind: "page"; page: DemoPage; category?: DocCategory }
  | { kind: "doc"; id: string };

const demoSections: readonly DemoPage[] = [
  "components",
  "application",
  "auth",
  "settings",
  "account",
];

const categoryPageById: Record<DocCategory, "components" | "application"> = {
  core: "components",
  utils: "components",
  application: "application",
  auth: "application",
  account: "application",
};

function isDocCategory(value: string | undefined): value is DocCategory {
  return (
    value === "core" ||
    value === "utils" ||
    value === "application" ||
    value === "auth" ||
    value === "account"
  );
}

export function pageForCategory(category: DocCategory) {
  return categoryPageById[category];
}

export function routeFromHash(hash: string): AppRoute {
  const segments = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (!segments.length || segments[0] === "home") {
    return { kind: "page", page: "home" };
  }
  if (segments[0] === "docs") {
    return segments[1]
      ? { kind: "doc", id: segments[1] }
      : { kind: "page", page: "docs" };
  }
  if (demoSections.includes(segments[0] as DemoPage)) {
    const page = segments[0] as DemoPage;
    const category = isDocCategory(segments[1]) ? segments[1] : undefined;
    return category && categoryPageById[category] === page
      ? { kind: "page", page, category }
      : { kind: "page", page };
  }
  return { kind: "page", page: "home" };
}

export function pageHref(page: DemoPage) {
  return `#/${page}`;
}

export function docHref(id: string) {
  return `#/docs/${id}`;
}

export function categoryHref(category: DocCategory) {
  return `#/${categoryPageById[category]}/${category}`;
}
