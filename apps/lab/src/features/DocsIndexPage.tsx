import type { MouseEvent } from "react";
import { ArrowRight, Boxes, Code2, LayoutPanelLeft } from "lucide-react";
import {
  categoryById,
  collectionById,
  componentDocs,
  type DocCollection,
} from "../docs";
import { docHref } from "../navigation";

type DocsScope = "all" | DocCollection;

const scopeCopy: Record<DocsScope, { title: string; hint: string }> = {
  all: { title: "全部能力", hint: "浏览 SelfUI 的全部组件与应用能力" },
  components: { title: "组件", hint: "交互组件与工具函数" },
  applications: { title: "应用", hint: "应用外壳、认证与账户能力" },
};

export default function DocsIndexPage({
  scope,
  onOpenDoc,
}: {
  scope: DocsScope;
  onOpenDoc: (id: string) => void;
}) {
  const docs =
    scope === "all"
      ? componentDocs
      : componentDocs.filter(
          (doc) => categoryById(doc.category).collection === scope,
        );
  const copy = scopeCopy[scope];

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
      <div className="docs-index-grid">
        {docs.map((doc) => {
          const category = categoryById(doc.category);
          const collection = collectionById(category.collection);
          const Icon =
            collection.id === "applications"
              ? LayoutPanelLeft
              : doc.kind === "utility"
                ? Code2
                : Boxes;
          const kindLabel =
            doc.kind === "component"
              ? "组件"
              : doc.kind === "hook"
                ? "Hook"
                : "工具";

          return (
            <a
              key={doc.id}
              className="docs-index-card"
              href={docHref(doc.id)}
              onClick={(event) => openDoc(event, doc.id)}
            >
              <div className="docs-index-card-heading">
                <span className="docs-index-card-icon">
                  <Icon aria-hidden="true" />
                </span>
                <span className="docs-index-card-meta">
                  <span>{kindLabel}</span>
                  <code>{category.packageName}</code>
                </span>
              </div>
              <h2>{doc.name}</h2>
              <p>{doc.summary}</p>
              <footer className="docs-index-card-footer">
                <span>{category.label}</span>
                <span className="docs-index-card-open">
                  查看文档
                  <ArrowRight aria-hidden="true" />
                </span>
              </footer>
            </a>
          );
        })}
      </div>
    </section>
  );
}
