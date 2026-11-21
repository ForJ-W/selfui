import { expect, it } from "vitest";
import { componentDocs, docCategories, docById } from ".";

it("documents every public capability with import, usage and API metadata", () => {
  expect(componentDocs).toHaveLength(120);
  expect(
    Object.fromEntries(
      docCategories.map((category) => [
        category.id,
        componentDocs.filter((doc) => doc.category === category.id).length,
      ]),
    ),
  ).toEqual({
    core: 43,
    application: 5,
    chat: 58,
    auth: 6,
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
