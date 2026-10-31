import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ArrowRight } from "lucide-react";
import {
  categoryById,
  collectionById,
  componentDocs,
  type DocCategory,
  type DocCollection,
} from "../docs";
import { docHref } from "../navigation";
import { CatalogPreview } from "./catalog/CatalogPreview";

type DocsScope = "all" | DocCollection;
type CardSize = "narrow" | "standard" | "medium" | "wide";

const scopeCopy: Record<DocsScope, { title: string; hint: string }> = {
  all: { title: "全部能力", hint: "浏览 SelfUI 的全部组件与应用能力" },
  components: { title: "组件", hint: "交互组件与工具函数" },
  applications: { title: "应用", hint: "应用外壳、认证与账户能力" },
};

// Catalog cards use the smallest useful width for their primary example. The
// preview is intentionally not a second detail page: simple controls stay
// compact, collections get room to breathe, and application shells can show
// their structure without being squeezed into a narrow column.
const narrowPreviewIds = new Set([
  "avatar",
  "badge",
  "button",
  "checkbox",
  "cn",
  "confirm-dialog",
  "dialog",
  "switch",
  "tag",
  "toast",
]);

const mediumPreviewIds = new Set([
  "empty-state",
  "error-notice",
  "page-header",
  "table",
  "toolbar",
]);

const widePreviewIds = new Set([
  "account-settings",
  "app-shell",
  "auth-error",
  "auth-layout",
  "authentication-settings",
  "code-block",
  "resource-list",
]);

function cardSizeFor(id: string): CardSize {
  if (narrowPreviewIds.has(id)) return "narrow";
  if (mediumPreviewIds.has(id)) return "medium";
  if (widePreviewIds.has(id)) return "wide";
  return "standard";
}

const MASONRY_GAP = 16;
const MASONRY_PACKING_SKEW = 36;
// Use a finer track scale so ordinary cards can share a row four-at-a-time
// when the preview still has enough room. The spans express the preview's
// useful width, not a fixed column count for the whole catalog.
const CARD_SPANS: Record<CardSize, number> = {
  // Keep compact controls wide enough to feel like real catalog cards. The
  // preview can remain centered inside; only the larger content types need
  // extra spans beyond this baseline.
  narrow: 4,
  standard: 4,
  medium: 6,
  wide: 8,
};

function masonryTrackCount(width: number) {
  // A track is roughly 48px wide with the 16px gap. Keeping the track scale
  // fine-grained lets the same cards adapt continuously instead of falling
  // back to a three-card grid at common desktop widths.
  return Math.max(1, Math.ceil((width + MASONRY_GAP) / 64));
}

/**
 * Keeps the registry order while placing each card under the shortest
 * available column. This avoids making a short card inherit the height of a
 * neighboring preview, without relying on experimental CSS masonry support.
 */
function DocsMasonryGrid({ children }: { children: ReactNode }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === "undefined") return;

    let frame = 0;
    let disposed = false;
    let queued = false;

    const getCards = () =>
      Array.from(grid.children).filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement &&
          element.classList.contains("docs-index-card"),
      );

    const reset = (cards: HTMLElement[]) => {
      grid.classList.remove(
        "docs-index-grid--masonry-measuring",
        "docs-index-grid--masonry-ready",
      );
      grid.style.height = "";
      for (const card of cards) {
        card.style.position = "";
        card.style.left = "";
        card.style.top = "";
        card.style.width = "";
        card.style.flex = "";
      }
    };

    const layout = () => {
      if (disposed) return;
      const cards = getCards();
      const width = grid.clientWidth;
      if (!width || cards.length === 0) {
        reset(cards);
        return;
      }

      const gap =
        Number.parseFloat(getComputedStyle(grid).columnGap) || MASONRY_GAP;
      const columns = masonryTrackCount(width);
      const columnWidth = (width - gap * (columns - 1)) / columns;

      const spanFor = (card: HTMLElement) => {
        const size = (card.dataset.cardSize as CardSize | undefined) ?? "standard";
        const span = CARD_SPANS[size] ?? CARD_SPANS.standard;
        return Math.min(columns, span);
      };

      reset(cards);
      grid.classList.add("docs-index-grid--masonry-measuring");
      for (const card of cards) {
        const span = spanFor(card);
        const cardWidth = columnWidth * span + gap * (span - 1);
        card.style.width = `${cardWidth}px`;
        card.style.flex = `0 0 ${cardWidth}px`;
      }

      // Width changes can alter wrapping inside the live preview. Read the
      // natural height after widths are applied, then reserve exact positions.
      const heights = cards.map((card) => card.getBoundingClientRect().height);
      const bottoms = Array.from({ length: columns }, () => 0);
      const placements = cards.map((card, index) => {
        const span = spanFor(card);
        let start = 0;
        let top = Number.POSITIVE_INFINITY;
        for (let candidate = 0; candidate <= columns - span; candidate += 1) {
          const candidateTop = Math.max(
            ...bottoms.slice(candidate, candidate + span),
          );
          const isMeaningfullyHigher = candidateTop < top - MASONRY_PACKING_SKEW;
          const isNearlyLevel = Math.abs(candidateTop - top) <= MASONRY_PACKING_SKEW;
          if (isMeaningfullyHigher || (isNearlyLevel && candidate < start)) {
            top = candidateTop;
            start = candidate;
          }
        }
        const y = top === 0 ? 0 : top + gap;
        const bottom = y + heights[index];
        for (let column = start; column < start + span; column += 1) {
          bottoms[column] = bottom;
        }
        return {
          card,
          left: start * (columnWidth + gap),
          top: y,
        };
      });

      grid.style.height = `${Math.ceil(Math.max(...bottoms))}px`;
      grid.classList.remove("docs-index-grid--masonry-measuring");
      grid.classList.add("docs-index-grid--masonry-ready");
      for (const placement of placements) {
        placement.card.style.position = "absolute";
        placement.card.style.left = `${placement.left}px`;
        placement.card.style.top = `${placement.top}px`;
      }
    };

    const schedule = () => {
      if (queued || disposed) return;
      queued = true;
      frame = window.requestAnimationFrame(() => {
        queued = false;
        layout();
      });
    };

    const observer = new ResizeObserver(schedule);
    const cards = getCards();
    observer.observe(grid);
    for (const card of cards) observer.observe(card);
    schedule();

    return () => {
      disposed = true;
      queued = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      reset(cards);
    };
  }, [children]);

  return (
    <div ref={gridRef} className="docs-index-grid">
      {children}
    </div>
  );
}

export default function DocsIndexPage({
  scope,
  category,
  onOpenDoc,
}: {
  scope: DocsScope;
  category?: DocCategory;
  onOpenDoc: (id: string) => void;
}) {
  const docs = category
    ? componentDocs.filter((doc) => doc.category === category)
    : scope === "all"
      ? componentDocs
      : componentDocs.filter(
          (doc) => categoryById(doc.category).collection === scope,
        );
  const categoryCopy = category ? categoryById(category) : undefined;
  const copy = categoryCopy
    ? { title: categoryCopy.label, hint: categoryCopy.description }
    : scopeCopy[scope];

  const openDoc = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onOpenDoc(id);
  };

  return (
    <section className="docs-index" aria-label={copy.title}>
      <div className="docs-index-summary">
        <div>
          <strong>{copy.title}</strong>
          <span>{copy.hint}</span>
        </div>
        <small>{docs.length} 项</small>
      </div>
      <DocsMasonryGrid>
        {docs.map((doc) => {
          const category = categoryById(doc.category);
          const collection = collectionById(category.collection);
          const cardSize = cardSizeFor(doc.id);
          const cardClassName = [
            "docs-index-card",
            `docs-index-card--${cardSize}`,
            collection.id === "applications"
              ? "docs-index-card--application"
              : "docs-index-card--component",
          ].join(" ");

          return (
            <article
              key={doc.id}
              className={cardClassName}
              data-doc-id={doc.id}
              data-doc-kind={doc.kind}
              data-card-size={cardSize}
              aria-labelledby={`catalog-title-${doc.id}`}
            >
              <div className="docs-index-card-heading">
                <h2 id={`catalog-title-${doc.id}`}>
                  <a
                    href={docHref(doc.id)}
                    onClick={(event) => openDoc(event, doc.id)}
                  >
                    {doc.name}
                  </a>
                </h2>
                <span className="docs-index-card-meta">
                  <span>
                    {doc.kind === "component"
                      ? "组件"
                      : doc.kind === "hook"
                        ? "Hook"
                        : "工具"}
                  </span>
                  <code>{category.packageName}</code>
                </span>
              </div>

              <div
                className="docs-index-card-preview"
                data-doc-preview={doc.id}
                role="group"
                aria-label={`${doc.name} 基础示例`}
              >
                <CatalogPreview id={doc.id} />
              </div>

              <p>{doc.summary}</p>
              <footer className="docs-index-card-footer">
                <span>{category.label}</span>
                <a
                  className="docs-index-card-open"
                  href={docHref(doc.id)}
                  onClick={(event) => openDoc(event, doc.id)}
                >
                  详情
                  <ArrowRight aria-hidden="true" />
                </a>
              </footer>
            </article>
          );
        })}
      </DocsMasonryGrid>
    </section>
  );
}
