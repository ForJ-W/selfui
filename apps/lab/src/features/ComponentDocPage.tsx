import {
  Badge,
  Button,
  CopyValue,
  EmptyState,
  ScrollArea,
  Tabs,
} from "@selfui/core";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Code2,
} from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  categoryById,
  collectionById,
  collectionForDoc,
  componentDocs,
  docById,
} from "../docs";
import { docHref } from "../navigation";
import type { PreviewPlatform } from "../docs/preview-platforms";
import NativeExamplePreview from "../components/native-preview/NativeExamplePreview";
import { LivePreview, PreviewControls, usePreviewPlayground } from "./previews";

function AnimatedContentSize({
  contentKey,
  children,
}: {
  contentKey: string;
  children: ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const measure = () => {
      const nextHeight = Math.ceil(content.getBoundingClientRect().height);
      setHeight((current) => (current === nextHeight ? current : nextHeight));
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [contentKey]);

  return (
    <div
      className="docs-tab-content-transition"
      style={height === undefined ? undefined : { height }}
    >
      <div
        key={contentKey}
        ref={contentRef}
        className="docs-tab-content-transition-inner"
      >
        {children}
      </div>
    </div>
  );
}

export default function ComponentDocPage({
  id,
  previewPlatform,
  onOpenDoc,
  onOpenDocs,
  onOpenCollection,
}: {
  id: string;
  previewPlatform: PreviewPlatform;
  onOpenDoc: (id: string) => void;
  onOpenDocs: () => void;
  onOpenCollection: () => void;
}) {
  const doc = docById.get(id);
  const [view, setView] = useState("preview");
  const playground = usePreviewPlayground(id);
  if (!doc) {
    return (
      <EmptyState
        title="文档不存在"
        description="这个路径没有对应的公共能力文档。"
        action={<Button onClick={onOpenDocs}>返回公共目录</Button>}
      />
    );
  }

  const collection = collectionById(collectionForDoc(doc));
  const category = categoryById(doc.category, collection.id);
  const relatedDocs = (doc.related ?? []).flatMap((relatedId) => {
    const related = docById.get(relatedId);
    return related ? [related] : [];
  });
  const categoryDocs = componentDocs.filter(
    (item) => item.category === doc.category && collectionForDoc(item) === collection.id,
  );
  const position = categoryDocs.findIndex((item) => item.id === doc.id);
  const previous = categoryDocs[position - 1];
  const next = categoryDocs[position + 1];
  const kindLabel =
    doc.kind === "component" ? "组件" : doc.kind === "hook" ? "Hook" : "工具";

  return (
    <article className="docs-detail">
      <header className="ui-page-header docs-component-header">
        <div>
          <div className="docs-component-eyebrow">
            <Badge tone="neutral">{category.label}</Badge>
            <span>{kindLabel}</span>
            <code>{category.packageName}</code>
            {doc.since && <span>自 {doc.since}</span>}
          </div>
          <div className="docs-name-heading">
            <h1 tabIndex={-1}>{doc.name}</h1>
            <CopyValue
              key={doc.id}
              className="docs-name-copy"
              value={doc.name}
              label={`复制 ${doc.name} ${collection.label}名`}
              display="action"
            />
          </div>
          <p>{doc.description}</p>
        </div>
      </header>

      <div className="docs-import-bar" aria-label="安装与导入">
        <span className="docs-import-label">导入</span>
        <CopyValue
          value={doc.importStatement}
          label={`复制 ${doc.name} 导入语句`}
        />
      </div>

      <section
        className="docs-section docs-example-section"
        id="docs-example"
        tabIndex={-1}
        aria-label={`${collection.label}预览与代码`}
      >
        <Tabs
          value={view}
          onValueChange={setView}
          aria-label="文档视图切换"
          tabs={[
            { value: "preview", label: "预览" },
            { value: "code", label: "代码" },
          ]}
        >
          <AnimatedContentSize contentKey={view === "preview" ? previewPlatform : view}>
            {view === "preview" ? (
              <div className="docs-preview-surface" data-doc-preview={doc.id}>
                {previewPlatform === "web" ? (
                  <>
                    <ScrollArea className="docs-preview-output" axis="both">
                      <LivePreview id={doc.id} values={playground.values} />
                    </ScrollArea>
                    <PreviewControls
                      id={doc.id}
                      controls={playground.controls}
                      values={playground.values}
                      onChange={playground.setValue}
                      onReset={playground.reset}
                    />
                  </>
                ) : (
                  <NativeExamplePreview platform={previewPlatform} target={`component/${doc.id}`} />
                )}
              </div>
            ) : (
              <div className="docs-code-surface">
                <div className="docs-code-heading">
                  <span>
                    <Code2 aria-hidden="true" />
                    代码
                  </span>
                  <div className="docs-code-heading-actions">
                    <Badge tone="neutral">Web · TSX</Badge>
                    <CopyValue
                      value={doc.usage}
                      label="复制代码"
                      display="action"
                    />
                  </div>
                </div>
                <ScrollArea className="docs-code-pre" axis="horizontal">
                  <pre>
                    <code>{doc.usage}</code>
                  </pre>
                </ScrollArea>
              </div>
            )}
          </AnimatedContentSize>
        </Tabs>
      </section>

      <section
        className="docs-section docs-api-section"
        id="docs-api"
        tabIndex={-1}
        aria-labelledby="docs-api-title"
      >
        <div className="docs-section-heading">
          <h2 id="docs-api-title">属性与参数</h2>
          {doc.api.length > 0 && (
            <span className="docs-section-count">共 {doc.api.length} 项</span>
          )}
        </div>
        {doc.api.length ? (
          <ScrollArea className="docs-api-table-wrap" axis="horizontal">
            <table className="docs-api-table">
              <caption className="sr-only">{doc.name} API 参数</caption>
              <thead>
                <tr>
                  <th scope="col">名称</th>
                  <th scope="col">类型</th>
                  <th scope="col">默认值</th>
                  <th scope="col">说明</th>
                </tr>
              </thead>
              <tbody>
                {doc.api.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">
                      <code>{row.name}</code>
                      {row.required && <span>必填</span>}
                    </th>
                    <td>
                      <code>{row.type}</code>
                    </td>
                    <td>{row.defaultValue ?? "—"}</td>
                    <td>{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        ) : (
          <EmptyState
            title="无需配置参数"
            description="这个公开能力只提供固定的视觉或行为。"
          />
        )}
        {doc.notes.length > 0 && (
          <div className="docs-api-notes" aria-labelledby="docs-notes-title">
            <h2 id="docs-notes-title" className="docs-api-notes-title">
              使用注意
            </h2>
            <ul className="docs-api-notes-list">
              {doc.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <footer className="docs-detail-footer">
        {relatedDocs.length > 0 && (
          <div className="docs-related-bar" aria-label="相关组件">
            <span>相关组件</span>
            {relatedDocs.map((related) => (
              <a
                key={related.id}
                href={docHref(related.id)}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenDoc(related.id);
                }}
              >
                {related.name}
              </a>
            ))}
          </div>
        )}

        <nav className="docs-pagination" aria-label="同类文档">
          {previous ? (
            <Button variant="ghost" onClick={() => onOpenDoc(previous.id)}>
              <ArrowLeft aria-hidden="true" />
              <span>
                <small>上一篇</small>
                {previous.name}
              </span>
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={onOpenCollection}>
            <BookOpenText aria-hidden="true" />
            {collection.label}目录
          </Button>
          {next ? (
            <Button variant="ghost" onClick={() => onOpenDoc(next.id)}>
              <span>
                <small>下一篇</small>
                {next.name}
              </span>
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <span />
          )}
        </nav>
      </footer>
    </article>
  );
}
