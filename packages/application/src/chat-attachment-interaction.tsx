import { useEffect, useRef } from "react";
import type { ChatAttachment, ChatAttachmentImage } from "./chat-attachments";

type LocalImage = { image?: ChatAttachmentImage; previewError?: boolean };

/** Own only local preview URLs, for as long as the host retains their attachment references. */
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

/** Native file picking only. The host validates and handles the selected files. */
export function useChatAttachmentPicker(
  onFiles: (files: readonly File[]) => void,
  {
    accept,
    multiple = true,
    capture,
    label = "选择本地附件",
  }: {
    accept?: string;
    multiple?: boolean;
    capture?: "user" | "environment";
    label?: string;
  } = {},
) {
  const ref = useRef<HTMLInputElement>(null);
  return {
    open: () => ref.current?.click(),
    input: (
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        capture={capture}
        hidden
        aria-label={label}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          if (files.length) onFiles(files);
        }}
      />
    ),
  };
}
