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
