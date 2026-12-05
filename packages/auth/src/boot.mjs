import { readFileSync } from "node:fs";
const asset = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const replacements = {
  "<!-- selfui:boot-styles -->": `<style id="app-loading-styles">${asset("boot.css")}</style>`,
  "<!-- selfui:boot-screen -->": asset("boot.html"),
  "<!-- selfui:boot-noscript -->": asset("boot-noscript.html"),
};
/** Build/dev-time composition keeps critical no-JS loading UI owned by SelfUI. */
export function renderSelfUIBoot(html) {
  for (const [marker, content] of Object.entries(replacements)) {
    if (html.split(marker).length !== 2)
      throw new Error(`Expected exactly one ${marker}`);
    html = html.replace(marker, content);
  }
  return html;
}
export function selfuiBoot() {
  return {
    name: "selfui-boot",
    transformIndexHtml: { order: "pre", handler: renderSelfUIBoot },
  };
}
