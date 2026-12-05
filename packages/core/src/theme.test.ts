import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const css = readFileSync(resolve(process.cwd(), "packages/core/src/styles.css"), "utf8").replace(/\r\n/g, "\n");
function luminance(hex: string) {
  const color = hex.length === 4 ? "#" + [...hex.slice(1)].map(char => char + char).join("") : hex;
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const channel = parseInt(color.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  }, 0);
}
describe("shared color modes", () => {
  for (const [mode, selector] of [["light", ":root {"], ["dark", ':root[data-mode="dark"] {']]) {
    const tokens = Object.fromEntries([...css.split(selector)[1].split("}")[0].matchAll(/--([\w-]+):\s*(#[\da-fA-F]{3,6})\s*;/g)].map(match => [match[1], match[2]]));
    for (const [fg, bg] of [["ink","surface"],["muted","surface-soft"],["danger","danger-soft"],["success","success-soft"],["warning","warning-soft"],["on-accent","accent"]]) {
      it(`${mode}: ${fg} on ${bg} meets normal text contrast`, () => {
        const [min, max] = [luminance(tokens[fg]), luminance(tokens[bg])].sort((a,b) => a-b);
        expect((max+.05)/(min+.05)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
  it("uses mode tokens for neutral badges, placeholder and destructive hover states", () => {
    expect(css).toContain('.ui-badge-neutral {\n  background: var(--surface-soft);\n  color: var(--muted);');
    expect(css).not.toContain('background: #ffe4e7');
  });
});
