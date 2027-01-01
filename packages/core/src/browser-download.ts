/** Browser-only download interaction. Hosts still authorize and obtain signed resource URLs. */
export function downloadResource({
  url,
  filename,
  newTab = false,
}: {
  url: string;
  filename: string;
  newTab?: boolean;
}) {
  const target = new URL(url, document.baseURI);
  if (
    !["http:", "https:", "blob:"].includes(target.protocol) ||
    target.username ||
    target.password
  )
    throw new Error("Unsupported download URL");
  const link = document.createElement("a");
  link.href = target.href;
  link.download = filename;
  link.hidden = true;
  if (newTab) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
}

/** Triggers a browser download from a Blob and safely revokes its object URL. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  try {
    downloadResource({ url, filename });
  } finally {
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Download has already been dispatched; cleanup failure is non-fatal.
      }
    }, 0);
  }
}

/** Writes an image Blob to the system clipboard when supported by the browser. */
export async function copyImageBlob(blob: Blob) {
  const clipboard = globalThis.navigator?.clipboard;
  if (!clipboard?.write || typeof ClipboardItem === "undefined") {
    throw new Error("当前环境不支持复制图片到剪贴板。");
  }
  const mimeType = blob.type || "image/png";
  await clipboard.write([new ClipboardItem({ [mimeType]: blob })]);
}
