export type InitialLoadingVariant = "home" | "studio" | "docs" | "page";

/** Pick a cold-load skeleton from the location before the lazy App shell exists. */
export function initialLoadingVariant(hash: string): InitialLoadingVariant {
  const first = hash.replace(/^#\/?/, "").split("/").filter(Boolean)[0];
  if (!first || first === "home") return "home";
  if (first === "studio") return "studio";
  if (["docs", "public", "components", "tools"].includes(first)) return "docs";
  return "page";
}
