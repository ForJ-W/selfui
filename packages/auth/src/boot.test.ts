import { describe, expect, it } from "vitest";
import { renderSelfUIBoot, selfuiBoot } from "./boot.mjs";
const entry =
  '<html><head><!-- selfui:boot-styles --></head><body><div id="root"><!-- selfui:boot-screen --></div><!-- selfui:boot-noscript --></body></html>';
describe("shared critical bootstrap", () => {
  it("renders accessible, self-contained startup and no-JS fallback without network assets", () => {
    const html = renderSelfUIBoot(entry);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("#root main")?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(doc.querySelector("[role=status]")?.getAttribute("aria-live")).toBe(
      "polite",
    );
    expect(doc.querySelectorAll(".sf-auth-progress-dots > span")).toHaveLength(
      3,
    );
    expect(doc.querySelector("#app-loading-styles")?.textContent).toContain(
      "prefers-reduced-motion: reduce",
    );
    expect(doc.querySelector("#app-loading-styles")?.textContent).toContain(
      "font-family: var(--font-sans, system-ui, sans-serif)",
    );
    expect(doc.querySelector("noscript")?.textContent).toContain("JavaScript");
    expect(html).not.toMatch(/<script|@import|url\(/);
    expect(selfuiBoot().transformIndexHtml.handler(entry)).toBe(html);
  });
  it("fails closed for a missing or repeated marker instead of silently omitting loading UI", () => {
    expect(() =>
      renderSelfUIBoot(entry.replace("<!-- selfui:boot-screen -->", "")),
    ).toThrow("exactly one");
    expect(() =>
      renderSelfUIBoot(entry + "<!-- selfui:boot-screen -->"),
    ).toThrow("exactly one");
  });
});
