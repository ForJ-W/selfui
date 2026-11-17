import { describe, expect, it } from "vitest";
import { initialLoadingVariant } from "./loading-route";

describe("initialLoadingVariant", () => {
  it.each([
    ["", "home"],
    ["#/", "home"],
    ["#/home", "home"],
    ["#/studio", "studio"],
    ["#/docs", "docs"],
    ["#/docs/button", "docs"],
    ["#/public/components", "docs"],
    ["#/application/ai-agent/chat", "page"],
  ])("selects the cold-load shell for %s", (hash, expected) => {
    expect(initialLoadingVariant(hash)).toBe(expected);
  });
});
