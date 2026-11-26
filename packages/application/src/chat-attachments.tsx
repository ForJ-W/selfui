import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button, Dialog } from "@selfui/core";
import { ChevronLeft, ChevronRight, FileText, ImageOff, X } from "lucide-react";

export type ChatAttachmentImage = {
  /** Host-owned original image URL; local blob URLs stay owned by the host. */
  src: string;
  thumbnailSrc?: string;
  alt?: string;
};
export type ChatAttachment = {
  id: string;
  name: string;
  detail?: string;
  /** Optional custom thumbnail; legacy non-image attachments keep their filename. */
  thumbnail?: ReactNode;
  image?: ChatAttachmentImage;
};
type ImageAttachment = ChatAttachment & { image: ChatAttachmentImage };
function isImage(item: ChatAttachment): item is ImageAttachment {
  return Boolean(item.image?.src.trim());
}

export function AttachmentThumbnail({ item }: { item: ChatAttachment }) {
  if (item.thumbnail) return <>{item.thumbnail}</>;
  if (!isImage(item)) return <FileText />;
  const source = item.image.thumbnailSrc ?? item.image.src;
  return <AttachmentImageThumbnail key={`${item.image.src}:${source}`} source={source} />;
}

function AttachmentImageThumbnail({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ImageOff />;
  return (
    <img
      src={source}
      alt=""
      draggable={false}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

function PreviewImage({ item }: { item: ImageAttachment }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  return (
    <div
      className="sf-chat-attachment-preview-image"
      aria-busy={state === "loading"}
    >
      {state === "error" ? (
        <div className="sf-chat-attachment-preview-error" role="alert">
          <ImageOff aria-hidden="true" />
          <p>图片加载失败，附件仍保留。</p>
          <Button
            onClick={() => {
              setAttempt((value) => value + 1);
              setState("loading");
            }}
          >
            重试加载图片
          </Button>
        </div>
      ) : (
        <>
          {state === "loading" && (
            <span className="sf-chat-attachment-preview-loading" role="status">
              正在加载图片…
            </span>
          )}
          <img
            key={attempt}
            src={item.image.src}
            alt={item.image.alt ?? item.name}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setState("ready")}
            onError={() => setState("error")}
          />
        </>
      )}
    </div>
  );
}

/** Controlled, read-only image viewer; never opens paths, uploads, or revokes host URLs. */
export function ChatAttachmentPreview({
  items,
  activeId,
  onActiveIdChange,
}: {
  items: readonly ChatAttachment[];
  activeId: string | null;
  onActiveIdChange: (id: string | null) => void;
}) {
  const images = items.filter(isImage);
  const index = images.findIndex((item) => item.id === activeId);
  const item = images[index];
  if (!item) return null;
  const step = (offset: number) => {
    const next = images[index + offset];
    if (next) onActiveIdChange(next.id);
  };
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  };
  // React portal events bubble through this host, including from the dialog close button.
  return (
    <div className="sf-chat-attachment-preview-host" onKeyDown={navigate}>
      <Dialog
        open
        onOpenChange={(open) => !open && onActiveIdChange(null)}
        title="图片预览"
        className="sf-chat-attachment-preview-dialog"
        footer={
          <div className="sf-chat-attachment-preview-navigation">
            <Button
              size="icon"
              variant="ghost"
              aria-label="上一张图片"
              disabled={index === 0}
              onClick={() => step(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span
              role="status"
              aria-label={`第 ${index + 1} 张，共 ${images.length} 张`}
            >
              {index + 1} / {images.length}
            </span>
            <Button
              size="icon"
              variant="ghost"
              aria-label="下一张图片"
              disabled={index === images.length - 1}
              onClick={() => step(1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        }
      >
        <PreviewImage key={`${item.id}:${item.image.src}`} item={item} />
      </Dialog>
    </div>
  );
}

/** Images form a single scrollable thumbnail strip; other files retain their identity. */
export function ChatAttachments({
  items,
  onRemove,
}: {
  items: readonly ChatAttachment[];
  onRemove?: (id: string) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  useEffect(() => {
    if (
      activeId &&
      !items.some((item) => item.id === activeId && isImage(item))
    )
      setActiveId(null);
  }, [activeId, items]);
  if (!items.length) return null;
  return (
    <>
      <ul className="sf-chat-attachments" aria-label="附件">
        {items.map((item) => (
          <li
            key={item.id}
            className={
              isImage(item)
                ? "sf-chat-attachment-image"
                : "sf-chat-attachment-file"
            }
          >
            {isImage(item) ? (
              <button
                type="button"
                className="sf-chat-attachment-open"
                aria-label={`预览 ${item.name}`}
                aria-haspopup="dialog"
                onClick={() => setActiveId(item.id)}
              >
                <span
                  className="sf-chat-attachment-thumbnail"
                  aria-hidden="true"
                >
                  <AttachmentThumbnail
                    key={item.image.thumbnailSrc ?? item.image.src}
                    item={item}
                  />
                </span>
              </button>
            ) : (
              <>
                <span
                  className="sf-chat-attachment-thumbnail"
                  aria-hidden="true"
                >
                  <AttachmentThumbnail item={item} />
                </span>
                <span className="sf-chat-attachment-info">
                  <strong title={item.name}>{item.name}</strong>
                  {item.detail && (
                    <small title={item.detail}>{item.detail}</small>
                  )}
                </span>
              </>
            )}
            {onRemove && (
              <Button
                className="sf-chat-attachment-remove"
                size="icon"
                variant="ghost"
                aria-label={`移除 ${item.name}`}
                onClick={() => onRemove(item.id)}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <ChatAttachmentPreview
        items={items}
        activeId={activeId}
        onActiveIdChange={setActiveId}
      />
    </>
  );
}
