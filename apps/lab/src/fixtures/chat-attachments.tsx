import type { ChatAttachment } from "@selfui/application";
import layoutThumbnail from "./chat-attachment-layout.svg";
import changesThumbnail from "./chat-attachment-changes.svg";

/** Bundled, synthetic thumbnails; no local file contents or uploads. */
export const chatAttachmentExamples: readonly ChatAttachment[] = [
  {
    id: "demo-attachment-layout",
    name: "chat-composer-attachment-reference-desktop.png",
    thumbnail: <img src={layoutThumbnail} alt="" draggable={false} />,
  },
  {
    id: "demo-attachment-changes",
    name: "chat-composer-second-image-mobile-20261108.png",
    thumbnail: <img src={changesThumbnail} alt="" draggable={false} />,
  },
];
