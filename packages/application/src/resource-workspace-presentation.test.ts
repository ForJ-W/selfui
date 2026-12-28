import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const appStyles = readFileSync(
  resolve("packages/application/src/styles.css"),
  "utf8",
);
const resourceStyles = readFileSync(
  resolve("packages/application/src/resource-workspace.css"),
  "utf8",
);

const normalize = (value: string) => value.trim().replace(/\s+/g, " ");

function mediaBlock(source: string, query: string, expectedSelector: string) {
  const marker = `@media (${query}) {`;
  let from = 0;
  while (from < source.length) {
    const start = source.indexOf(marker, from);
    if (start < 0) break;
    let depth = 1;
    for (let index = start + marker.length; index < source.length; index += 1) {
      if (source[index] === "{") depth += 1;
      if (source[index] === "}") depth -= 1;
      if (depth === 0) {
        const block = source.slice(start + marker.length, index);
        if (block.includes(expectedSelector)) return block;
        from = index + 1;
        break;
      }
    }
  }
  throw new Error(`Missing ${query} rule: ${expectedSelector}`);
}

function declarations(css: string, selector: string) {
  const result: Record<string, string> = {};
  const rules = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@import\s+[^;]+;/g, "")
    .matchAll(/([^{}]+)\{([^{}]*)\}/g);
  for (const [, selectors, body] of rules) {
    if (!selectors.split(",").some((item) => item.trim() === selector))
      continue;
    for (const [, property, value] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g))
      result[property] = value.trim().replace(/\s+/g, " ");
  }
  return result;
}

function selectorList(css: string) {
  const result: string[] = [];
  const rules = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@import\s+[^;]+;/g, "")
    .matchAll(/([^{}]+)\{[^{}]*\}/g);
  for (const [, selectors] of rules) {
    for (const selector of selectors.split(",")) {
      result.push(selector.trim());
    }
  }
  return result;
}

describe("ResourceWorkspace narrow-screen presentation", () => {
  it("lets contained workspaces scroll with the page instead of locking to the viewport", () => {
    const mobile = normalize(
      mediaBlock(
        appStyles,
        "max-width: 899px",
        '.sf-shell[data-content="contained-workspace"] .sf-content',
      ),
    );
    expect(mobile).toContain(
      '.sf-shell[data-content="contained-workspace"] .sf-content { height: auto; min-height: 100%; }',
    );
  });

  it("expands the resource list into page flow so every row remains reachable", () => {
    const mobile = normalize(
      mediaBlock(resourceStyles, "max-width: 899px", ".sf-resource-file-list"),
    );
    expect(mobile).toContain(
      ".sf-resource-workspace { height: auto; min-height: 0; }",
    );
    expect(mobile).toContain(
      ".sf-resource-layout { display: block; flex: 0 0 auto; min-height: 0; }",
    );
    expect(mobile).toContain(
      ".sf-resource-file-surface { height: auto; min-height: 0; overflow: visible; }",
    );
    expect(mobile).toContain(
      ".sf-resource-file-list { flex: 0 0 auto; height: auto; min-height: 0; }",
    );
    expect(mobile).toContain(
      ".sf-resource-file-list > .ui-scroll-area-viewport { height: auto; overflow: visible; }",
    );
  });
});

describe("ResourceWorkspace layout regressions", () => {
  it("targets upload list rows inside ScrollArea viewport and sizes the viewport", () => {
    expect(
      declarations(
        resourceStyles,
        ".sf-resource-upload-list:not(.ui-scroll-area)",
      ),
    ).toMatchObject({
      "max-height": "180px",
      "overflow-y": "auto",
    });
    expect(
      declarations(
        resourceStyles,
        ".sf-resource-upload-list > .ui-scroll-area-viewport",
      ),
    ).toMatchObject({
      height: "auto",
      "max-height": "180px",
      "overscroll-behavior": "contain",
    });
    expect(
      declarations(
        resourceStyles,
        ".sf-resource-upload-list > .ui-scroll-area-viewport > div",
      ),
    ).toMatchObject({
      display: "flex",
      "align-items": "center",
      gap: "10px",
      padding: "8px 12px",
      "border-bottom": "1px solid var(--line)",
      "font-size": "12px",
    });
    expect(
      declarations(
        resourceStyles,
        ".sf-resource-upload-list > .ui-scroll-area-viewport > div:last-child",
      ),
    ).toMatchObject({ "border-bottom": "0" });
    expect(
      declarations(
        resourceStyles,
        ".sf-resource-upload-list > .ui-scroll-area-viewport > div > span",
      ),
    ).toMatchObject({
      flex: "1",
      "min-width": "0",
      "overflow-wrap": "anywhere",
    });
    expect(selectorList(resourceStyles)).not.toContain(
      ".sf-resource-upload-list > div",
    );
  });

  it("fills the text preview container height on the scroll area", () => {
    expect(
      declarations(resourceStyles, ".sf-resource-preview-scroll"),
    ).toMatchObject({
      width: "100%",
      height: "100%",
      "min-height": "0",
    });
  });

  it("overrides .sf-row specificity for 4-column, 3-column, and mobile resource rows", () => {
    const mobileStart = resourceStyles.indexOf("@media (max-width: 600px) {");
    expect(mobileStart).toBeGreaterThan(-1);
    const desktop = resourceStyles.slice(0, mobileStart);
    const mobile = mediaBlock(
      resourceStyles,
      "max-width: 600px",
      ".sf-resource-row",
    );

    expect(
      declarations(desktop, ".sf-list-head.sf-resource-row")[
        "grid-template-columns"
      ],
    ).toBe("minmax(0, 1fr) 88px 120px 40px");
    expect(
      declarations(desktop, ".sf-row.sf-resource-row")[
        "grid-template-columns"
      ],
    ).toBe("minmax(0, 1fr) 88px 120px 40px");
    expect(
      declarations(desktop, '.sf-resource-row[data-columns="3"]')[
        "grid-template-columns"
      ],
    ).toBe("minmax(0, 1fr) 88px 40px");
    expect(
      declarations(mobile, ".sf-row.sf-resource-row")["grid-template-columns"],
    ).toBe("minmax(0, 1fr) 40px");
    expect(
      declarations(mobile, '.sf-resource-row[data-columns="3"]')[
        "grid-template-columns"
      ],
    ).toBe("minmax(0, 1fr) 40px");
  });

  it("supports a compact dropzone state when files are queued", () => {
    expect(
      declarations(resourceStyles, ".sf-resource-drop[data-compact]"),
    ).toMatchObject({
      padding: "14px 16px",
      gap: "10px",
    });
    expect(
      declarations(resourceStyles, ".sf-resource-drop[data-compact] > svg"),
    ).toMatchObject({
      width: "22px",
      height: "22px",
    });
  });
});
