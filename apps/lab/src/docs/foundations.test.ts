import { expect, it } from "vitest";
import nativeTokens from "../../../../native/contracts/tokens.json";
import { docById } from ".";
import {
  foundationDecisions,
  foundationLayers,
  foundationPlatforms,
  foundationPrinciples,
  foundationRecipes,
  foundationTokenGroups,
} from "./foundations";

it("keeps design foundation content unique and linked to public docs", () => {
  expect(new Set(foundationPrinciples.map((item) => item.id)).size).toBe(
    foundationPrinciples.length,
  );
  expect(new Set(foundationTokenGroups.map((item) => item.id)).size).toBe(
    foundationTokenGroups.length,
  );
  expect(new Set(foundationRecipes.map((item) => item.id)).size).toBe(
    foundationRecipes.length,
  );

  const docIds = [
    ...foundationLayers.flatMap((item) => item.docIds),
    ...foundationDecisions.flatMap((item) => item.docIds),
    ...foundationRecipes.flatMap((item) => item.docIds),
  ];
  expect(docIds.length).toBeGreaterThan(20);
  for (const id of docIds) {
    expect(docById.has(id), id).toBe(true);
  }
});

it("keeps Web color tokens aligned with native contracts", () => {
  const colors = foundationTokenGroups.find((group) => group.id === "color");
  expect(colors).toBeDefined();
  const values = new Map(
    colors!.tokens.map((token) => [token.name, token.value]),
  );

  expect(values.get("--canvas")).toBe(nativeTokens.colors.canvas);
  expect(values.get("--surface")).toBe(nativeTokens.colors.surface);
  expect(values.get("--surface-soft")).toBe(nativeTokens.colors.surfaceSoft);
  expect(values.get("--ink")).toBe(nativeTokens.colors.ink);
  expect(values.get("--muted")).toBe(nativeTokens.colors.muted);
  expect(values.get("--line")).toBe(nativeTokens.colors.line);
  expect(values.get("--line-strong")).toBe(nativeTokens.colors.lineStrong);
  expect(values.get("--accent")).toBe(nativeTokens.colors.accent);
  expect(values.get("--accent-soft")).toBe(nativeTokens.colors.accentSoft);
  expect(values.get("--success")).toBe(nativeTokens.colors.success);
  expect(values.get("--warning")).toBe(nativeTokens.colors.warning);
  expect(values.get("--danger")).toBe(nativeTokens.colors.danger);
});

it("states every native platform and does not overclaim Apple verification", () => {
  expect(foundationPlatforms.map((item) => item.platform)).toEqual([
    "Web",
    "Windows",
    "Android",
    "macOS",
    "iOS",
  ]);
  expect(
    foundationPlatforms
      .filter((item) => item.platform === "macOS" || item.platform === "iOS")
      .every((item) => item.status === "source-unverified"),
  ).toBe(true);
  expect(
    foundationPlatforms
      .filter((item) => ["Web", "Windows", "Android"].includes(item.platform))
      .every((item) => item.status === "verified"),
  ).toBe(true);
});
