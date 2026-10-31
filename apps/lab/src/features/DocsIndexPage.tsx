import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type RefObject,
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

const scopeCopy: Record<DocsScope, { title: string; hint: string }> = {
  all: { title: "全部能力", hint: "浏览 SelfUI 的全部组件与应用能力" },
  components: { title: "组件", hint: "交互组件与工具函数" },
  applications: { title: "应用", hint: "应用外壳、认证与账户能力" },
};

/**
 * The grid's row height and gutter, read from `.docs-index-grid` instead of
 * being mirrored here. A card spans as many fine tracks as its measured height
 * needs, which is what lets the grid pack cards the way a masonry layout would.
 */
function readGridMetrics(grid: HTMLElement) {
  const style = getComputedStyle(grid);
  return {
    track: Number.parseFloat(style.gridAutoRows) || 1,
    gap: Number.parseFloat(style.columnGap) || 0,
  };
}

/**
 * Measures every card and writes its row span.
 *
 * The span has to come from the browser: a demo's height depends on its width,
 * and no CSS primitive can size one grid item from another's content. The
 * important part is *how* it is measured — read every card first, then write
 * every span — so a resize costs one layout instead of one forced layout per
 * card, which is what made the old layout jitter.
 */
function useMasonrySpans(
  gridRef: RefObject<HTMLDivElement | null>,
  layoutKey: string,
) {
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof ResizeObserver === "undefined") return;

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>(".docs-index-card"),
    );
    if (!cards.length) return;

    const previews = cards.map((card) =>
      card.querySelector<HTMLElement>(".docs-index-card-preview"),
    );

    let frame = 0;
    let lastColumns = -1;
    let lastWidth = -1;

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    const measure = () => {
      frame = 0;
      const columns = getComputedStyle(grid).gridTemplateColumns
        .split(" ")
        .filter(Boolean).length;
      const { track, gap } = readGridMetrics(grid);
      // Preview padding is the only part of the demo frame the measurement
      // below cannot see, because it sits between the content box and the
      // card. Read it per pass: it changes at the narrow breakpoint.
      const previewPadding = previews[0]
        ? Number.parseFloat(getComputedStyle(previews[0]).paddingTop) * 2
        : 28;

      // Reads. Nothing is written before the loop is done, so the browser
      // resolves layout once for the whole grid.
      const heights = cards.map((card, index) => {
        const preview = previews[index];
        // Re-read the demo: an interactive sample can swap its root element.
        const content = preview?.firstElementChild as HTMLElement | null;
        if (!preview || !content) return 0;
        const chrome = card.offsetHeight - preview.clientHeight;
        return chrome + content.getBoundingClientRect().height + previewPadding;
      });

      // Writes.
      for (let index = 0; index < cards.length; index += 1) {
        const rows = Math.max(
          1,
          Math.ceil((heights[index] + gap) / (track + gap)),
        );
        if (cards[index].dataset.span === String(rows)) continue;
        cards[index].dataset.span = String(rows);
        cards[index].style.setProperty("--catalog-span", String(rows));
      }

      // A column-count change resizes every demo, so measure once more once
      // the new spans have landed.
      if (columns !== lastColumns) {
        lastColumns = columns;
        schedule();
      }
    };

    // Width changes resize every demo; height changes are our own writes, so
    // only the width is watched.
    const resizeObserver = new ResizeObserver(() => {
      if (grid.clientWidth === lastWidth) return;
      lastWidth = grid.clientWidth;
      schedule();
    });
    resizeObserver.observe(grid);

    // A demo can also grow or shrink without the grid changing size: opening a
    // dialog, switching an empty state, or loading different data.
    const mutationObserver = new MutationObserver(schedule);
    mutationObserver.observe(grid, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    measure();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [gridRef, layoutKey]);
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
  const gridRef = useRef<HTMLDivElement>(null);
  useMasonrySpans(gridRef, `${scope}:${category ?? "all"}`);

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
      <div className="docs-index-grid" ref={gridRef}>
        {docs.map((doc) => {
          const category = categoryById(doc.category);
          const collection = collectionById(category.collection);
          const cardClassName = [
            "docs-index-card",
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
      </div>
    </section>
  );
}
