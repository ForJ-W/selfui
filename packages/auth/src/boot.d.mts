export function renderSelfUIBoot(html: string): string;
export function selfuiBoot(): {
  name: string;
  transformIndexHtml: { order: "pre"; handler: (html: string) => string };
};
