export type DemoPage =
  | "home"
  | "docs"
  | "components"
  | "application"
  | "auth"
  | "settings"
  | "account";

export type AppRoute =
  { kind: "page"; page: DemoPage } | { kind: "doc"; id: string };

const demoSections: readonly DemoPage[] = [
  "components",
  "application",
  "auth",
  "settings",
  "account",
];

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
    return { kind: "page", page: segments[0] as DemoPage };
  }
  return { kind: "page", page: "home" };
}

export function pageHref(page: DemoPage) {
  return `#/${page}`;
}

export function docHref(id: string) {
  return `#/docs/${id}`;
}
