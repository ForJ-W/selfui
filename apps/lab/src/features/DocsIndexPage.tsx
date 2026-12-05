import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import { Button, CopyValue, EmptyState, SearchField } from "@selfui/core";
import {
  ArrowRight,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import {
  categoryById,
  collectionById,
  collectionForDoc,
  componentDocs,
  type DocCategory,
  type DocCollection,
} from "../docs";
import {
  docHref,
  foundationsHref,
  type DemoPage,
} from "../navigation";
import type { PreviewPlatform } from "../docs/preview-platforms";
import NativeExamplePreview from "../components/native-preview/NativeExamplePreview";
import { CatalogPreview } from "./catalog/CatalogPreview";

type DocsScope = "all" | DocCollection;

const publicCopy = {
  label: "公共",
  description: "独立定义的公共组件、hooks 与工具；应用只引用这些能力",
};

const foundationEntries = [
  {
    id: "principles",
    label: "设计原则",
    description: "先语义，后外观；同一契约，各自原生。",
    icon: Workflow,
  },
  {
    id: "tokens",
    label: "语义 Token",
    description: "颜色、间距、字体、圆角与动效的共同语言。",
    icon: Palette,
  },
  {
    id: "accessibility",
    label: "可访问性",
    description: "键盘、焦点、状态、触控和减少动画。",
    icon: ShieldCheck,
  },
  {
    id: "platforms",
    label: "多端状态",
    description: "Web、Windows、Android 与 Apple 的真实证据。",
    icon: MonitorSmartphone,
  },
];

/** Card width for demos that simply fill whatever frame they are given. */
const FLUID_WIDTH = 820;

/** Roughly how wide one base column should be before another is added. */
const COLUMN_TARGET = 300;

/** Fallback for a card that has not been probed yet. */
const DEFAULT_WIDTH = 320;

/** How far a card may drift before the packer is allowed to move it. */
const STICKY_SLACK = 24;

/**
 * The width each demo asked for, keyed by document. A demo's appetite does not
 * follow the window, so it is probed once and reused; re-probing on every
 * resize would cost a layout per candidate for no new information.
 */
const preferredWidths = new Map<string, number>();

function readGaps(grid: HTMLElement): { x: number; y: number } {
  const style = getComputedStyle(grid);
  return {
    x: Number.parseFloat(style.getPropertyValue("--docs-gap-x")) || 16,
    y: Number.parseFloat(style.getPropertyValue("--docs-gap-y")) || 16,
  };
}

/**
 * Packs the cards into a masonry wall, and keeps them packed.
 *
 * Width is not a policy any more. Every demo is probed once for the width its
 * own content asks for — its max-content width, or a large card when the demo
 * is a shell with no width of its own. A card then takes the smallest number
 * of base columns that fits that width, so how many cards share a row is a
 * *result* of the cards rather than a rule that overrides them.
 *
 * Height is the demo's own height inside the card at that width, so a card is
 * exactly as tall as its content needs.
 *
 * Position is absolute, which is what lets a card whose content changed size
 * glide into its new slot together with every card that moves out of the way.
 * The measuring is read-then-write, so a pass costs one layout instead of one
 * per card, and `data-animate` is switched off while the window is being
 * dragged so resizing never lags behind the pointer.
 */
function useMasonryLayout(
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
    let frame = 0;
    let settle = 0;
    let lastWidth = -1;
    let animateNext = false;
    let appliedWidth = -1;
    let appliedHeights = "";
    let appliedStarts: number[] = [];

    /** Works out the width each demo wants, once per document. */
    const probe = () => {
      const pending = cards.filter((card) => {
        const id = card.dataset.docId;
        return Boolean(id) && !preferredWidths.has(id as string);
      });
      if (!pending.length) return;
      const frames = pending.map((card) =>
        card.querySelector<HTMLElement>(".docs-index-card-preview"),
      );

      // The width each demo takes when it is allowed to fill its frame. Give
      // every card the same known width first: on the first paint the cards
      // have no width of their own yet, so the number would otherwise depend on
      // how the browser shrank the freshly mounted card.
      for (const card of pending) card.style.width = `${COLUMN_TARGET}px`;
      const filled = frames.map((frame) => {
        const content = frame?.firstElementChild as HTMLElement | null;
        return content ? content.getBoundingClientRect().width : 0;
      });

      // The width it asks for when nothing squeezes it. A table can always
      // shrink its columns and a toolbar can wrap, so their rendered width
      // says nothing about how much room they want.
      for (const frame of frames) {
        if (!frame) continue;
        frame.style.flex = "0 0 auto";
        frame.style.width = "max-content";
      }
      const natural = frames.map((frame) =>
        frame ? frame.getBoundingClientRect().width : 0,
      );
      for (const frame of frames) {
        if (!frame) continue;
        frame.style.flex = "";
        frame.style.width = "";
      }

      for (let index = 0; index < pending.length; index += 1) {
        const card = pending[index];
        const frame = frames[index];
        // Everything around the demo: card padding, borders, specimen frame.
        const chrome = frame ? card.offsetWidth - frame.offsetWidth : 0;
        // A demo with no natural width of its own is a layout shell (sidebar
        // plus content, a settings page). It is meant to be seen large, so it
        // asks for a big card; everything else asks for the width its content
        // needs.
        const fluid =
          natural[index] > 0 &&
          natural[index] < 80 &&
          natural[index] < filled[index] * 0.4;
        preferredWidths.set(
          card.dataset.docId as string,
          fluid ? FLUID_WIDTH : Math.ceil(natural[index] + chrome),
        );
      }
    };

    const layout = (animate: boolean) => {
      const width = grid.clientWidth;
      if (!width) return;
      const gaps = readGaps(grid);

      const columns = Math.max(
        1,
        Math.round((width + gaps.x) / COLUMN_TARGET),
      );
      const track = (width - gaps.x * (columns - 1)) / columns;

      const spans: number[] = [];
      const widths: number[] = [];
      for (const card of cards) {
        const wanted =
          preferredWidths.get(card.dataset.docId ?? "") ?? DEFAULT_WIDTH;
        const span = Math.max(
          1,
          Math.min(columns, Math.ceil((wanted + gaps.x) / (track + gaps.x))),
        );
        spans.push(span);
        widths.push(span * track + (span - 1) * gaps.x);
      }
      const applyWidths = () => {
        for (let index = 0; index < cards.length; index += 1) {
          cards[index].style.width = `${widths[index]}px`;
        }
      };

      // Reads. Every card is released to its natural height first and then
      // read in one pass, so the browser resolves layout once for the whole
      // wall. Deriving the height from the card's current box instead would
      // feed yesterday's height into today's measurement: a card that had been
      // set a little too short would report an even shorter one, until its
      // content spilled over the card below.
      const measureHeights = () => {
        for (const card of cards) card.style.height = "auto";
        const measured = cards.map((card) => Math.round(card.offsetHeight));
        for (let index = 0; index < cards.length; index += 1) {
          cards[index].style.height = `${measured[index]}px`;
        }
        return measured;
      };

      applyWidths();
      let heights = measureHeights();

      // A demo whose card ends up more than twice as tall as it is wide is
      // being squeezed, not shown: a settings form stacked into one column is
      // the usual case. Give it one more column and measure again.
      let widened = false;
      for (let index = 0; index < cards.length; index += 1) {
        if (spans[index] >= columns) continue;
        if (heights[index] <= widths[index] * 2) continue;
        spans[index] += 1;
        widths[index] = spans[index] * track + (spans[index] - 1) * gaps.x;
        widened = true;
      }
      if (widened) {
        applyWidths();
        heights = measureHeights();
      }

      // Nothing below the demos changed size, so nothing has to move. This is
      // the common case: a button that increments a counter re-renders its
      // card, and the wall must not reshuffle because of it.
      const heightKey = heights.join(",");
      if (appliedWidth === width && heightKey === appliedHeights) return;

      // Packing: each card drops into the shallowest column range it fits in,
      // but stays in the column it already occupies unless that is clearly
      // worse. Without that hysteresis a one-pixel change in a demo reshuffles
      // the whole wall.
      const bottoms = new Array<number>(columns).fill(0);
      const tops = new Array<number>(cards.length).fill(0);
      const lefts = new Array<number>(cards.length).fill(0);
      const starts = new Array<number>(cards.length).fill(0);
      const settled = appliedWidth === width;
      for (let index = 0; index < cards.length; index += 1) {
        const span = spans[index];
        let start = 0;
        let top = Number.POSITIVE_INFINITY;
        for (let column = 0; column <= columns - span; column += 1) {
          let candidate = 0;
          for (let cell = column; cell < column + span; cell += 1) {
            candidate = Math.max(candidate, bottoms[cell]);
          }
          if (candidate < top - 0.5) {
            top = candidate;
            start = column;
          }
        }
        const previous = settled ? appliedStarts[index] : undefined;
        if (previous !== undefined && previous <= columns - span) {
          let candidate = 0;
          for (let cell = previous; cell < previous + span; cell += 1) {
            candidate = Math.max(candidate, bottoms[cell]);
          }
          if (candidate <= top + STICKY_SLACK) {
            top = candidate;
            start = previous;
          }
        }
        const y = top === 0 ? 0 : top + gaps.y;
        for (let cell = start; cell < start + span; cell += 1) {
          bottoms[cell] = y + heights[index];
        }
        tops[index] = y;
        lefts[index] = start * (track + gaps.x);
        starts[index] = start;
      }

      // Writes.
      grid.dataset.animate = animate ? "on" : "off";
      grid.style.height = `${Math.max(...bottoms)}px`;
      for (let index = 0; index < cards.length; index += 1) {
        const card = cards[index];
        card.style.height = `${heights[index]}px`;
        card.style.top = `${tops[index]}px`;
        card.style.left = `${lefts[index]}px`;
      }
      appliedWidth = width;
      appliedHeights = heightKey;
      appliedStarts = starts;
    };

    const schedule = (animate: boolean) => {
      if (animate) animateNext = true;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const animate = animateNext;
        animateNext = false;
        layout(animate);
      });
    };

    // A width change moves every card; while the window is being dragged the
    // wall must track the pointer, so the transition is switched off and only
    // re-armed once the drag settles.
    const resizeObserver = new ResizeObserver(() => {
      if (grid.clientWidth === lastWidth) return;
      lastWidth = grid.clientWidth;
      grid.dataset.animate = "off";
      schedule(false);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        grid.dataset.animate = "on";
      }, 180);
    });
    resizeObserver.observe(grid);

    // A demo can change size without the wall changing size: opening a dialog,
    // switching an empty state, loading different data. That is the case the
    // transition exists for.
    const mutationObserver = new MutationObserver(() => schedule(true));
    mutationObserver.observe(grid, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    grid.dataset.layout = "wall";
    grid.dataset.animate = "off";
    probe();
    layout(false);
    const arm = window.requestAnimationFrame(() => {
      grid.dataset.animate = "on";
    });

    return () => {
      window.cancelAnimationFrame(arm);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [gridRef, layoutKey]);
}

export default function DocsIndexPage({
  scope,
  category,
  previewPlatform,
  onOpenDoc,
  onOpenPage,
  onOpenFoundation,
}: {
  scope: DocsScope;
  category?: DocCategory;
  previewPlatform: PreviewPlatform;
  onOpenDoc: (id: string) => void;
  onOpenPage: (page: DemoPage) => void;
  onOpenFoundation?: (section?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const isWeb = previewPlatform === "web";
  const needle = query.trim().toLowerCase();
  // A query is part of the layout identity: the filtered set is a different
  // wall, so the packer has to re-read the cards instead of repositioning the
  // ones it remembered.
  useMasonryLayout(gridRef, `${isWeb}:${scope}:${category ?? "all"}:${needle}`);

  const allDocs = componentDocs.filter(
    (doc) =>
      (!category || doc.category === category) &&
      (scope === "all" || collectionForDoc(doc) === scope),
  );
  const docs = needle
    ? allDocs.filter((doc) => {
        const docCategory = categoryById(doc.category, collectionForDoc(doc));
        return [
          doc.name,
          doc.summary,
          doc.description,
          doc.id,
          docCategory.label,
          docCategory.packageName,
          ...(doc.whenToUse ?? []),
          ...(doc.avoid ?? []),
          ...(doc.accessibility ?? []),
          ...(doc.tokens ?? []),
        ].some((field) => field.toLowerCase().includes(needle));
      })
    : allDocs;
  const collection = scope === "all" ? undefined : collectionById(scope);
  const categoryCopy = category ? categoryById(category, collection?.id) : undefined;
  const copy = categoryCopy ?? collection ?? publicCopy;
  const itemLabel = collection?.label ?? "能力";

  const openDoc = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onOpenDoc(id);
  };

  const openFoundation = (
    event: MouseEvent<HTMLAnchorElement>,
    section?: string,
  ) => {
    event.preventDefault();
    if (onOpenFoundation) onOpenFoundation(section);
    else onOpenPage("foundations");
  };

  return (
    <section className="docs-index" aria-label={copy.label}>
      <div className="docs-index-summary">
        <div>
          <strong>{copy.label}</strong>
          <span>{copy.description}</span>
        </div>
        <div className="docs-index-actions">
          <SearchField
            className="docs-index-search"
            label={`搜索${itemLabel}`}
            placeholder={categoryCopy ? "在此分类中搜索" : "搜索名称、说明或分类"}
            value={query}
            onChange={setQuery}
          />
          <small>{docs.length} 项</small>
        </div>
      </div>
      {scope === "all" && !category && !needle && (
        <section
          className="docs-foundations-strip"
          aria-labelledby="docs-foundations-title"
        >
          <header>
            <div>
              <span>PUBLIC FOUNDATION</span>
              <h2 id="docs-foundations-title">先建立共同语言，再选择组件。</h2>
              <p>
                设计原则、语义 token、选型规则、可访问性、多端状态与可复制配方，
                和应用能力一样只维护一份。
              </p>
            </div>
            <a
              href={foundationsHref()}
              onClick={(event) => openFoundation(event)}
            >
              完整设计基础
              <ArrowRight aria-hidden="true" />
            </a>
          </header>
          <div className="docs-foundations-links">
            {foundationEntries.map(({ id, label, description, icon: Icon }) => (
              <a
                key={id}
                href={foundationsHref(id)}
                onClick={(event) => openFoundation(event, id)}
              >
                <Icon aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>
                <ArrowRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}
      {docs.length ? (
        <div
          className="docs-index-grid"
          key={isWeb ? "web" : "native"}
          ref={isWeb ? gridRef : undefined}
          data-layout={isWeb ? undefined : "availability"}
        >
        {docs.map((doc) => {
          const docCollection = collectionById(collectionForDoc(doc));
          const docCategory = categoryById(doc.category, docCollection.id);

          return (
            <article
              key={doc.id}
              className="docs-index-card"
              data-doc-id={doc.id}
              data-doc-kind={doc.kind}
              aria-labelledby={`catalog-title-${doc.id}`}
            >
              <div className="docs-index-card-heading">
                <div className="docs-name-heading">
                  <h2 id={`catalog-title-${doc.id}`}>
                    <a
                      href={docHref(doc.id)}
                      onClick={(event) => openDoc(event, doc.id)}
                    >
                      {doc.name}
                    </a>
                  </h2>
                  <CopyValue
                    className="docs-name-copy"
                    value={doc.name}
                    label={`复制 ${doc.name} ${docCollection.label}名`}
                    display="action"
                    size="small"
                  />
                </div>
                <span className="docs-index-card-meta">
                  <span>
                    {doc.kind === "component"
                      ? "组件"
                      : doc.kind === "hook"
                        ? "Hook"
                        : "工具"}
                  </span>
                  <code>{docCategory.packageName}</code>
                  {doc.whenToUse?.length ? (
                    <span className="docs-index-card-signal">用法</span>
                  ) : null}
                  {doc.nativeParity ? (
                    <span className="docs-index-card-signal">多端</span>
                  ) : null}
                </span>
              </div>

              <div
                className="docs-index-card-preview"
                data-doc-preview={isWeb ? doc.id : undefined}
                role="group"
                aria-label={`${doc.name} ${isWeb ? "基础示例" : "原生预览状态"}`}
              >
                {isWeb ? (
                  <CatalogPreview id={doc.id} />
                ) : (
                  <NativeExamplePreview platform={previewPlatform} target={`component/${doc.id}`} compact />
                )}
              </div>

              <p>{doc.summary}</p>
              <footer className="docs-index-card-footer">
                <span>{docCategory.label}</span>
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
      ) : (
        <EmptyState
          className="docs-index-empty"
          title={`没有匹配的${itemLabel}`}
          description={`“${query.trim()}” 没有匹配的名称、说明或分类。`}
          action={
            <div className="docs-index-empty-actions">
              <Button onClick={() => setQuery("")}>清除搜索</Button>
              <Button
                variant="ghost"
                onClick={() =>
                  onOpenFoundation
                    ? onOpenFoundation()
                    : onOpenPage("foundations")
                }
              >
                查看设计基础
              </Button>
            </div>
          }
        />
      )}
    </section>
  );
}
