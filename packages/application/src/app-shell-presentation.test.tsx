import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  resolve("packages/application/src/styles.css"),
  "utf8",
);
const normalize = (value: string) => value.trim().replace(/\s+/g, " ");
const rules = Array.from(
  css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g),
  ([, selectors, body]) => ({
    selectors: selectors.split(",").map(normalize),
    declarations: Object.fromEntries(
      Array.from(
        body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g),
        ([, property, value]) => [property, normalize(value)],
      ),
    ),
  }),
);
const declarations = (selector: string) =>
  rules.find((rule) => rule.selectors.includes(selector))?.declarations ?? {};

// CSS and DOM contracts cannot establish browser geometry; keep the Lab responsive checks too.
describe("AppShell navigation presentation contracts", () => {
  it("bounds navigation independently and never lets the account footer shrink into the list", () => {
    expect(declarations(".sf-sidebar")).toMatchObject({
      height: "100dvh",
      "min-height": "0",
      overflow: "hidden",
      display: "flex",
      "flex-direction": "column",
    });
    expect(declarations(".sf-navigation-scroll")).toMatchObject({ flex: "1" });
    expect(declarations(".sf-navigation-content")).toMatchObject({
      display: "flex",
      "flex-direction": "column",
      "min-height": "100%",
      "min-width": "0",
    });
    expect(declarations(".sf-navigation-content > *")).toMatchObject({
      "flex-shrink": "0",
    });
    expect(declarations(".sf-account")).toMatchObject({ flex: "none" });
  });
  it("uses a full-width sheet footer with one separator and a safe bottom inset", () => {
    expect(declarations(".sf-nav-dialog > .ui-dialog-footer")).toMatchObject({
      display: "block",
      "padding-bottom": "max(12px, env(safe-area-inset-bottom))",
    });
    expect(declarations(".sf-nav-dialog .sf-account")).toMatchObject({
      "border-top": "0",
      "padding-top": "0",
    });
    expect(declarations(".sf-nav-dialog .sf-nav a")).toMatchObject({
      "min-height": "44px",
    });
  });
  it("truncates long account names inside the unified trigger while keeping touch targets in sheets", () => {
    expect(declarations(".sf-account-trigger")).toMatchObject({
      flex: "1",
      "min-width": "0",
      "min-height": "44px",
    });
    expect(declarations(".sf-account-name")).toMatchObject({
      "min-width": "0",
      overflow: "hidden",
      "text-overflow": "ellipsis",
      "white-space": "nowrap",
    });
    expect(declarations(".sf-account-chevron")).toMatchObject({
      flex: "none",
    });
    expect(declarations(".sf-account-actions")).toMatchObject({
      flex: "none",
      display: "flex",
    });
    expect(
      declarations(".sf-nav-dialog .sf-account-actions > .ui-button-icon"),
    ).toMatchObject({
      width: "44px",
      height: "44px",
      "min-height": "44px",
      "min-width": "44px",
    });
    expect(css).not.toContain(".sf-account-link");
  });
  it("bounds nested chat history in both sidebar and portaled sheet", () => {
    expect(
      declarations('.sf-navigation-content[data-layout="chat"]'),
    ).toMatchObject({ height: "100%" });
    expect(
      declarations(
        '.sf-navigation-content[data-layout="chat"] .sf-navigation-footer',
      ),
    ).toMatchObject({ display: "flex", flex: "1", "min-height": "0" });
  });
});
