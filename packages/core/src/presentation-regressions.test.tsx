import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock, LoadingRows, ScrollArea } from "./index";

const core = readFileSync(resolve("packages/core/src/styles.css"), "utf8");
const catalogue = readFileSync(resolve("packages/core/src/catalogue.css"), "utf8");
const lab = readFileSync(resolve("apps/lab/src/styles.css"), "utf8");

// Read the actual stylesheet cascade; jsdom cannot implement native scroll
// chaining or resolve platform/CJK font fallback. Exercise those in a browser.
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

describe("shared typography", () => {
  it("uses the same explicit Chinese sans fallback for body and code text", () => {
    const root = declarations(core, ":root");
    expect(root["--font-cjk"]).toContain('"Noto Sans SC Variable"');
    expect(root["--font-cjk"]).toContain('"Microsoft YaHei UI"');
    expect(root["--font-sans"]).toContain('"Manrope Variable"');
    expect(root["--font-sans"]).toContain("var(--font-cjk)");
    expect(root["--font-mono"]).toMatch(
      /Consolas.*var\(--font-cjk\), monospace$/,
    );
  });

  it("keeps navigation descriptions on the shared UI sans stack", () => {
    expect(declarations(core, ".ui-nav-group-text small")["font-family"]).toBe(
      "var(--font-sans)",
    );
  });

  for (const selector of [
    ".lab-nav-heading",
    ".lab-doc-collection-heading strong",
  ]) {
    it(`${selector}: does not render Chinese navigation as tiny monospace text`, () => {
      const rule = declarations(lab, selector);
      expect(rule["font-family"]).toBe("var(--font-sans)");
      expect(rule["font-size"]).toBe("12px");
      expect(rule["letter-spacing"]).toBe("normal");
    });
  }

  it("keeps every font-size at least 12px across packages and lab stylesheets", () => {
    const cssFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".css")) cssFiles.push(full);
      }
    };
    walk(resolve("packages"));
    walk(resolve("apps/lab/src"));

    const violations: string[] = [];
    for (const file of cssFiles) {
      const stripped = readFileSync(file, "utf8").replace(
        /\/\*[\s\S]*?\*\//g,
        (comment) => comment.replace(/[^\n]/g, " "),
      );
      for (const match of stripped.matchAll(/font-size\s*:\s*([^;{}]+);/g)) {
        for (const pxMatch of match[1].matchAll(/(\d+(?:\.\d+)?)px/g)) {
          if (parseFloat(pxMatch[1]) < 12) {
            const line =
              stripped.slice(0, match.index ?? 0).split("\n").length;
            violations.push(`${file}:${line}: font-size: ${match[1].trim()}`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

describe("fenced code snippet toolbar", () => {
  it("uses a plain language label and does not add an implicit download", () => {
    const { rerender } = render(
      <CodeBlock variant="snippet" code="const a = 1;" language="tsx" />,
    );
    const snippet = screen.getByRole("region", { name: "代码块" });
    expect(snippet).toHaveAttribute("data-variant", "snippet");
    expect(screen.getByText("tsx")).toHaveClass("ui-code-block-language");
    expect(screen.getByRole("button", { name: "复制代码" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /下载/ })).toBeNull();
    rerender(<CodeBlock code="const a = 1;" language="tsx" />);
    expect(snippet).not.toHaveAttribute("data-variant");
    expect(
      screen.getByRole("button", { name: "下载 snippet.tsx" }),
    ).toBeVisible();
  });

  it("sets a single 48px / 44px toolbar row, separate from the legacy panel wrap", () => {
    const variant = '.ui-code-block[data-variant="snippet"]';
    const header = `${variant} .ui-code-block-header`;
    const narrowStart = core.indexOf(
      "@container sf-code-snippet (width < 600px)",
    );
    expect(narrowStart).toBeGreaterThan(-1);
    const wide = core.slice(0, narrowStart);
    const narrow = core.slice(
      narrowStart,
      core.indexOf("@media (forced-colors", narrowStart),
    );
    expect(declarations(wide, header)).toMatchObject({
      "box-sizing": "border-box",
      "flex-wrap": "nowrap",
      "block-size": "var(--ui-code-snippet-header-height)",
    });
    expect(declarations(wide, variant)["--ui-code-snippet-header-height"]).toBe(
      "48px",
    );
    expect(declarations(wide, `${variant} .ui-code-block-actions`).width).toBe(
      "auto",
    );
    const mobilePanel = wide.slice(
      wide.lastIndexOf("@media (max-width: 620px)"),
    );
    expect(
      declarations(
        mobilePanel,
        ':where(.ui-code-block:not([data-variant="snippet"])) .ui-code-block-header',
      )["flex-wrap"],
    ).toBe("wrap");
    expect(
      declarations(narrow, header)["--ui-code-snippet-header-height"],
    ).toBe("44px");
    expect(
      declarations(narrow, `${variant} .ui-code-block-tool`),
    ).toMatchObject({
      width: "44px",
      "min-width": "44px",
      height: "44px",
      "min-height": "44px",
      "align-self": "flex-start",
    });
    expect(declarations(narrow, `${variant} .ui-code-block-wrap`).display).toBe(
      "none",
    );
  });
});

describe("dialog placement motion", () => {
  it("keeps top placement and its entrance animation on independent properties", () => {
    expect(declarations(core, '.ui-dialog[data-placement="top"]')).toMatchObject(
      {
        top: "var(--ui-dialog-top-gap)",
        transform: "translateX(-50%)",
      },
    );
    const keyframes = core.slice(
      core.indexOf("@keyframes dialog-in"),
      core.indexOf("@keyframes sheet-in"),
    );
    expect(keyframes).toContain("translate: 0 4px;");
    expect(keyframes).toContain("scale: 0.99;");
    expect(keyframes).toContain("translate: 0 0;");
    expect(keyframes).not.toContain("transform:");
  });

  it("uses a restrained focus-visible ring on the dialog heading close button", () => {
    expect(
      declarations(core, ".ui-dialog-heading > .ui-button:focus-visible"),
    ).toMatchObject({
      outline: "2px solid color-mix(in srgb, var(--accent) 70%, transparent)",
      "outline-offset": "1px",
    });
  });
});

describe("dialog scroll sizing", () => {
  it("keeps the body scrollable between fixed heading and footer regions", () => {
    expect(declarations(core, ".ui-dialog")).toMatchObject({
      display: "flex",
      "flex-direction": "column",
      overflow: "hidden",
    });
    expect(declarations(core, ".ui-dialog-heading").flex).toBe("none");
    expect(declarations(core, ".ui-dialog-body")).toMatchObject({
      flex: "0 1 auto",
      "min-height": "0",
      "overscroll-behavior": "contain",
    });
    expect(
      declarations(core, ".ui-dialog-body > .ui-scroll-area-viewport"),
    ).toMatchObject({
      height: "auto",
      "overscroll-behavior": "contain",
    });
    expect(declarations(core, ".ui-dialog-footer").flex).toBe("none");
    expect(declarations(core, ".ui-sheet .ui-dialog-body").flex).toBe("1");
    expect(declarations(core, ".ui-confirm-body")).toMatchObject({
      flex: "0 1 auto",
      "min-height": "0",
      "overscroll-behavior": "contain",
    });
    expect(
      declarations(
        core,
        ".ui-confirm-body > .ui-scroll-area-viewport",
      ),
    ).toMatchObject({
      height: "auto",
      display: "flex",
      "flex-direction": "column",
    });
    expect(declarations(core, ".ui-confirm-actions").flex).toBe("none");
  });

  it("places dialog and confirm padding on the scroll viewport so the scrollbar aligns with the edge", () => {
    const mobileMarker = "@media (max-width: 767px) {";
    let mobileRange: [number, number] | null = null;
    let from = 0;
    while (from < core.length) {
      const start = core.indexOf(mobileMarker, from);
      if (start < 0) break;
      let depth = 1;
      for (let i = start + mobileMarker.length; i < core.length; i += 1) {
        if (core[i] === "{") depth += 1;
        if (core[i] === "}") depth -= 1;
        if (depth === 0) {
          const block = core.slice(start + mobileMarker.length, i);
          if (block.includes(".ui-dialog-heading")) {
            mobileRange = [start, i + 1];
            break;
          }
          from = i + 1;
          break;
        }
      }
      if (mobileRange) break;
    }
    expect(mobileRange).not.toBeNull();
    const [mobileStart, mobileEnd] = mobileRange!;
    const desktopCore =
      core.slice(0, mobileStart) + core.slice(mobileEnd);
    const mobileCore = core.slice(
      mobileStart + mobileMarker.length,
      mobileEnd - 1,
    );

    expect(
      declarations(desktopCore, ".ui-dialog-body > .ui-scroll-area-viewport")
        .padding,
    ).toBe("24px");
    expect(
      declarations(desktopCore, ".ui-confirm-body > .ui-scroll-area-viewport")
        .padding,
    ).toBe("20px 22px 16px");
    expect(
      declarations(mobileCore, ".ui-dialog-body > .ui-scroll-area-viewport")
        .padding,
    ).toBe("20px");
    expect(
      declarations(mobileCore, ".ui-confirm-body > .ui-scroll-area-viewport")
        .padding,
    ).toBe("24px 24px 12px");

    const violations: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".css")) {
          const stripped = readFileSync(full, "utf8")
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/@import\s+[^;]+;/g, "");
          for (const [, selectors, body] of stripped.matchAll(
            /([^{}]+)\{([^{}]*)\}/g,
          )) {
            if (!/\bpadding(?:-[a-z-]+)?\s*:/.test(body)) continue;
            for (const selector of selectors.split(",")) {
              const trimmed = selector.trim();
              if (
                !trimmed.startsWith("@") &&
                /\.(?:ui-dialog-body|ui-confirm-body)$/.test(trimmed)
              ) {
                violations.push(`${full}: ${trimmed}`);
              }
            }
          }
        }
      }
    };
    for (const pkg of ["core", "application", "account", "auth"]) {
      walk(resolve(`packages/${pkg}/src`));
    }
    expect(violations).toEqual([]);
  });
});

describe("overlay motion", () => {
  it("gives shared dropdown menus symmetric enter and exit motion", () => {
    expect(
      declarations(core, '.ui-menu[data-state="open"]').animation,
    ).toContain("ui-menu-in");
    expect(
      declarations(core, '.ui-menu[data-state="closed"]').animation,
    ).toContain("ui-menu-out");
    expect(declarations(core, ".ui-menu")["transform-origin"]).toContain(
      "--radix-dropdown-menu-content-transform-origin",
    );
    const enter = core.slice(
      core.indexOf("@keyframes ui-menu-in"),
      core.indexOf("@keyframes ui-menu-out"),
    );
    const exit = core.slice(
      core.indexOf("@keyframes ui-menu-out"),
      core.indexOf("@keyframes dialog-in"),
    );
    expect(enter).toContain("scale: 0.99;");
    expect(enter).toContain("translate: 0 -3px;");
    expect(exit).toContain("opacity: 0;");
  });
});

describe("native nested scrolling", () => {
  it("paints the Lab example frame underneath the scrollbar bloom", () => {
    expect(declarations(lab, ".docs-preview-scrollarea-stage")).toMatchObject({
      "box-shadow": "inset 0 0 0 1px var(--line)",
      border: "1px solid CanvasText",
    });
  });

  it("keeps the overlay outside a native scroll viewport", () => {
    expect(declarations(core, ".ui-scroll-area").overflow).toBe("hidden");
    expect(declarations(core, ".ui-scroll-area-viewport").overflow).toBe(
      "auto",
    );
    expect(
      declarations(core, ".ui-scroll-area-vertical > .ui-scroll-area-viewport")[
        "overflow-y"
      ],
    ).toBe("auto");
  });

  it("lets a generic area chain on either axis while keeping select menus contained", () => {
    expect(
      declarations(core, ".ui-scroll-area-viewport")["overscroll-behavior"],
    ).toBe("auto");
    expect(
      declarations(core, ".ui-select-viewport")["overscroll-behavior"],
    ).toBe("contain");
  });

  for (const [name, top, left, height, deltaX, deltaY, ctrlKey] of [
    ["top", 0, 0, 600, 0, -120, false],
    ["bottom", 400, 0, 600, 0, 120, false],
    ["middle", 200, 0, 600, 0, 120, false],
    ["no vertical overflow", 0, 0, 200, 0, 120, false],
    ["horizontal start", 0, 0, 600, -120, 0, false],
    ["horizontal end", 0, 600, 600, 120, 0, false],
    ["browser zoom gesture", 0, 0, 600, 0, 120, true],
  ] as const) {
    it(`does not cancel or swallow a code block wheel event at ${name}`, () => {
      const { container } = render(
        <ScrollArea aria-label="外层内容">
          <CodeBlock code={"const 内容 = 1;\n".repeat(40)} />
        </ScrollArea>,
      );
      const inner = container.querySelector<HTMLElement>(
        ".ui-code-block-scroll",
      )!;
      Object.defineProperties(inner, {
        scrollTop: { value: top, writable: true },
        scrollLeft: { value: left, writable: true },
        clientHeight: { value: 200 },
        scrollHeight: { value: height },
        clientWidth: { value: 300 },
        scrollWidth: { value: 900 },
      });
      const outerWheel = vi.fn();
      screen.getByLabelText("外层内容").addEventListener("wheel", outerWheel);
      const event = new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        deltaX,
        deltaY,
        ctrlKey,
      });
      inner.querySelector("code")!.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(outerWheel).toHaveBeenCalledOnce();
    });
  }
});
describe("responsive skeleton loading", () => {
  it("lets copy lines fill the available row without shrinking the icon", () => {
    expect(declarations(core, ".ui-skeleton-list")).toMatchObject({
      width: "100%",
      "min-width": "0",
    });
    expect(declarations(core, ".ui-skeleton-icon").flex).toBe("0 0 auto");
    expect(declarations(core, ".ui-skeleton-lines")).toMatchObject({
      flex: "1 1 auto",
      "min-width": "0",
    });
    expect(
      declarations(core, ".ui-skeleton-lines > .ui-skeleton:last-child"),
    ).toMatchObject({
      width: "55%",
      "max-width": "34rem",
    });
  });

  it("keeps the list primitive at its natural content height", () => {
    const { container } = render(<LoadingRows label="正在加载" />);
    const list = screen.getByRole("status", { name: "正在加载" });
    expect(list).not.toHaveAttribute("data-fill");
    expect(container.querySelectorAll(".ui-skeleton-row")).toHaveLength(4);
    expect(core).not.toContain(".ui-skeleton-list[data-fill]");
  });
});

describe("floating notice shadows", () => {
  it("does not clip notice elevation shadows inside a scrollport", () => {
    const rule = declarations(catalogue, ".ui-catalogue-notices");
    expect(rule.overflow).toBe("visible");
    expect(rule.padding).toBe("0");
    expect(rule["overflow-x"]).toBeUndefined();
    expect(rule["overflow-y"]).toBeUndefined();
  });
});
