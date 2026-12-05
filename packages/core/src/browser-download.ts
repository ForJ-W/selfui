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
