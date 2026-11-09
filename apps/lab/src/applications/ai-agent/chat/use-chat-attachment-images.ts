import { useEffect, useRef } from "react";
import type { ChatAttachment, ChatAttachmentImage } from "@selfui/application";

type LocalImage = { image?: ChatAttachmentImage; previewError?: boolean };

/** Lab host only: own local blob URLs while the draft or any displayed turn retains them. */
export function useChatAttachmentImages(retained: readonly ChatAttachment[]) {
  const owned = useRef(new Map<string, boolean>());
  useEffect(() => {
    const live = new Set(retained.map((item) => item.image?.src));
    for (const [src, previouslyRetained] of owned.current) {
      if (live.has(src)) owned.current.set(src, true);
      else if (previouslyRetained) {
        URL.revokeObjectURL(src);
        owned.current.delete(src);
      }
      // An older passive effect must not revoke a newly created, not-yet-committed URL.
    }
  }, [retained]);
  useEffect(() => {
    const resources = owned.current;
    return () => {
      for (const src of resources.keys()) URL.revokeObjectURL(src);
      resources.clear();
    };
  }, []);
  return (file: File): LocalImage => {
    if (!file.type.startsWith("image/")) return {};
    try {
      const src = URL.createObjectURL(file);
      owned.current.set(src, false);
      return { image: { src, alt: file.name } };
    } catch {
      // The host still adds the file and explicitly identifies the unavailable preview.
      return { previewError: true };
    }
  };
}
