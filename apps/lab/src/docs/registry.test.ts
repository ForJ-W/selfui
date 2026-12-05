import { expect, it } from "vitest";
import { componentDocs, docCategories, docById } from ".";

it("documents every public capability with import, usage and API metadata", () => {
  expect(componentDocs).toHaveLength(172);
  expect(
    Object.fromEntries(
      docCategories.map((category) => [
        category.id,
        componentDocs.filter((doc) => doc.category === category.id).length,
      ]),
    ),
  ).toEqual({
    core: 73,
    application: 16,
    chat: 68,
    auth: 7,
    account: 4,
    utils: 4,
  });
  expect(new Set(componentDocs.map((doc) => doc.id)).size).toBe(
    componentDocs.length,
  );
  expect(new Set(componentDocs.map((doc) => doc.name)).size).toBe(
    componentDocs.length,
  );

  for (const category of docCategories) {
    expect(componentDocs.some((doc) => doc.category === category.id)).toBe(
      true,
    );
  }

  for (const doc of componentDocs) {
    expect(docById.get(doc.id)).toBe(doc);
    expect(doc.importStatement).toMatch(/^import /);
    expect(doc.usage.trim().length).toBeGreaterThan(0);
    expect(doc.description.trim().length).toBeGreaterThan(0);
    expect(doc.notes.length).toBeGreaterThan(0);
    expect(new Set(doc.api.map((row) => row.name)).size).toBe(doc.api.length);
    for (const row of doc.api) {
      expect(row.name.trim().length).toBeGreaterThan(0);
      expect(row.type.trim().length).toBeGreaterThan(0);
      expect(row.description.trim().length).toBeGreaterThan(0);
    }
  }
});

it("keeps editorial depth complete and internally linked", () => {
  const enriched = componentDocs.filter((doc) => doc.whenToUse?.length);
  expect(enriched.length).toBeGreaterThanOrEqual(20);

  for (const doc of componentDocs) {
    for (const key of [
      "whenToUse",
      "avoid",
      "anatomy",
      "accessibility",
      "responsive",
    ] as const) {
      if (doc[key]) {
        expect(doc[key]!.length).toBeGreaterThan(0);
        for (const line of doc[key]!)
          expect(line.trim().length).toBeGreaterThan(0);
      }
    }
    for (const state of doc.states ?? []) {
      expect(state.label.trim().length).toBeGreaterThan(0);
      expect(state.description.trim().length).toBeGreaterThan(0);
    }
    for (const recipe of doc.recipes ?? []) {
      expect(recipe.title.trim().length).toBeGreaterThan(0);
      expect(recipe.description.trim().length).toBeGreaterThan(0);
      expect(recipe.code.trim().length).toBeGreaterThan(0);
    }
    for (const related of doc.related ?? []) {
      expect(docById.has(related), `${doc.id} -> ${related}`).toBe(true);
      expect(related).not.toBe(doc.id);
    }
    for (const token of doc.tokens ?? []) {
      expect(token.trim().length).toBeGreaterThan(0);
    }
    if (doc.nativeParity) {
      expect(doc.nativeParity.map((row) => row.platform)).toEqual([
        "Web",
        "Windows",
        "Android",
        "macOS",
        "iOS",
      ]);
    }
  }
});
