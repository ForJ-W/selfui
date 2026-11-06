import { chatScenarios } from "./ai-agent/chat/chat-demo";

const previewKinds = ["chat", "auth", "settings", "account"] as const;
export type FeaturePreview = (typeof previewKinds)[number];
const previewParam = "lab-preview";

export function previewFrameSrc(preview: FeaturePreview) {
  return `?${new URLSearchParams({ [previewParam]: preview })}`;
}

export function isPreviewDocument(search: string, embedded: boolean) {
  return embedded && new URLSearchParams(search).has(previewParam);
}

/** The frame can render only the local, registered demo entry points. */
export function readPreviewRequest(search: string) {
  const query = new URLSearchParams(search);
  const preview = previewKinds.find((kind) => kind === query.get(previewParam));
  if (!preview) return undefined;
  const scenario =
    preview === "chat"
      ? (chatScenarios.find(
          ([value]) => value === query.get("scenario"),
        )?.[0] ?? "complete")
      : "complete";
  return { preview, scenario };
}
