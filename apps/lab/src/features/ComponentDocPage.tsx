import {
  Badge,
  Button,
  CopyValue,
  EmptyState,
  ScrollArea,
  Tabs,
} from "@selfui/core";
import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  Code2,
  Layers3,
  MonitorSmartphone,
  Smartphone,
} from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  categoryById,
  collectionById,
  collectionForDoc,
  componentDocs,
  docById,
  type NativeParityStatus,
} from "../docs";
import { docHref, featureHref } from "../navigation";
import { featuresUsingCapability } from "../applications/registry";
import type { PreviewPlatform } from "../docs/preview-platforms";
import NativeExamplePreview from "../components/native-preview/NativeExamplePreview";
import { LivePreview, PreviewControls, usePreviewPlayground } from "./previews";

const nativeStatusCopy: Record<
  NativeParityStatus,
  { label: string; tone: "success" | "warning" | "danger" }
> = {
  verified: { label: "已验证", tone: "success" },
  "source-unverified": { label: "源码完成 · 待 Xcode", tone: "warning" },
  "not-implemented": { label: "未实现", tone: "danger" },
};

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

function scrollToSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ block: "start", behavior: "auto" });
  section.focus({ preventScroll: true });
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
  const usedBy = featuresUsingCapability(doc.id);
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
  const sectionLinks = [
    { id: "docs-example", label: "示例" },
    doc.whenToUse?.length || doc.avoid?.length
      ? { id: "docs-guidance", label: "使用范围" }
      : undefined,
    doc.anatomy?.length || doc.states?.length
      ? { id: "docs-structure", label: "结构与状态" }
      : undefined,
    doc.accessibility?.length || doc.responsive?.length
      ? { id: "docs-behavior", label: "交互与响应式" }
      : undefined,
    doc.nativeParity?.length
      ? { id: "docs-native", label: "多端实现" }
      : undefined,
    doc.recipes?.length ? { id: "docs-recipes", label: "组合配方" } : undefined,
    { id: "docs-api", label: "属性" },
    relatedDocs.length ? { id: "docs-related", label: "相关能力" } : undefined,
    { id: "docs-notes", label: "使用注意" },
  ].filter((item): item is { id: string; label: string } => Boolean(item));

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
          {doc.tokens?.length ? (
            <div className="docs-token-row" aria-label="相关设计 Token">
              {doc.tokens.map((token) => (
                <code key={token}>{token}</code>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      {usedBy.length > 0 && <section className="lab-capability-used-by" aria-label="使用此公共能力的应用功能"><strong>被以下功能引用</strong>{usedBy.map(({ application, feature }) => <a key={`${application.id}/${feature.id}`} href={featureHref(application.id, feature.id)}>{application.name} / {feature.name}</a>)}</section>}

      <nav className="docs-section-nav" aria-label="本页章节">
        <span>本页</span>
        {sectionLinks.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
          >
            {section.label}
          </button>
        ))}
      </nav>

      {(doc.whenToUse?.length || doc.avoid?.length) && (
        <section
          className="docs-section docs-guidance-section"
          id="docs-guidance"
          tabIndex={-1}
          aria-labelledby="docs-guidance-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-guidance-title">何时使用</h2>
            <Badge tone="neutral">先判断场景，再选择组件</Badge>
          </div>
          <div className="docs-guidance-grid">
            {doc.whenToUse?.length ? (
              <article>
                <header>
                  <CheckCircle2 aria-hidden="true" />
                  <h3>适合</h3>
                </header>
                <ul>
                  {doc.whenToUse.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ) : null}
            {doc.avoid?.length ? (
              <article data-tone="danger">
                <header>
                  <AlertTriangle aria-hidden="true" />
                  <h3>避免</h3>
                </header>
                <ul>
                  {doc.avoid.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ) : null}
          </div>
        </section>
      )}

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
        className="docs-section"
        id="docs-import"
        tabIndex={-1}
        aria-labelledby="docs-import-title"
      >
        <div className="docs-section-heading">
          <h2 id="docs-import-title">安装与导入</h2>
        </div>
        <CopyValue
          value={doc.importStatement}
          label={`复制 ${doc.name} 导入语句`}
        />
      </section>

      {(doc.anatomy?.length || doc.states?.length) && (
        <section
          className="docs-section"
          id="docs-structure"
          tabIndex={-1}
          aria-labelledby="docs-structure-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-structure-title">结构与状态</h2>
            <Badge tone="neutral">语义先于视觉</Badge>
          </div>
          <div className="docs-structure-grid">
            {doc.anatomy?.length ? (
              <article>
                <header>
                  <Layers3 aria-hidden="true" />
                  <h3>结构</h3>
                </header>
                <ol>
                  {doc.anatomy.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </article>
            ) : null}
            {doc.states?.length ? (
              <article>
                <header>
                  <CheckCircle2 aria-hidden="true" />
                  <h3>状态</h3>
                </header>
                <div className="docs-state-grid">
                  {doc.states.map((state) => (
                    <div key={state.label} data-tone={state.tone ?? "neutral"}>
                      <strong>{state.label}</strong>
                      <p>{state.description}</p>
                    </div>
                  ))}
                </div>
              </article>
            ) : null}
          </div>
        </section>
      )}

      {(doc.accessibility?.length || doc.responsive?.length) && (
        <section
          className="docs-section"
          id="docs-behavior"
          tabIndex={-1}
          aria-labelledby="docs-behavior-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-behavior-title">交互与响应式</h2>
            <Badge tone="success" dot>
              纳入验收
            </Badge>
          </div>
          <div className="docs-behavior-grid">
            {doc.accessibility?.length ? (
              <article>
                <header>
                  <Accessibility aria-hidden="true" />
                  <h3>可访问性</h3>
                </header>
                <ul>
                  {doc.accessibility.map((item) => (
                    <li key={item}>
                      <CheckCircle2 aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ) : null}
            {doc.responsive?.length ? (
              <article>
                <header>
                  <Smartphone aria-hidden="true" />
                  <h3>响应式</h3>
                </header>
                <ul>
                  {doc.responsive.map((item) => (
                    <li key={item}>
                      <CheckCircle2 aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ) : null}
          </div>
        </section>
      )}

      {doc.nativeParity?.length ? (
        <section
          className="docs-section"
          id="docs-native"
          tabIndex={-1}
          aria-labelledby="docs-native-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-native-title">多端实现</h2>
            <Badge tone="warning">Apple 待 Xcode 验证</Badge>
          </div>
          <div className="docs-native-grid">
            {doc.nativeParity.map((row) => {
              const status = nativeStatusCopy[row.status];
              return (
                <article key={row.platform} data-status={row.status}>
                  <header>
                    <div>
                      <MonitorSmartphone aria-hidden="true" />
                      <strong>{row.platform}</strong>
                    </div>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </header>
                  <code>{row.toolkit}</code>
                  <p>{row.note}</p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {doc.recipes?.length ? (
        <section
          className="docs-section"
          id="docs-recipes"
          tabIndex={-1}
          aria-labelledby="docs-recipes-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-recipes-title">组合配方</h2>
            <Badge tone="neutral">公共能力优先</Badge>
          </div>
          <div className="docs-recipe-list">
            {doc.recipes.map((recipe) => (
              <article key={recipe.title}>
                <header>
                  <div>
                    <h3>{recipe.title}</h3>
                    <p>{recipe.description}</p>
                  </div>
                  <CopyValue
                    value={recipe.code}
                    label={`复制${recipe.title}代码`}
                    display="action"
                  />
                </header>
                <ScrollArea axis="horizontal">
                  <pre>
                    <code>{recipe.code}</code>
                  </pre>
                </ScrollArea>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section
        className="docs-section"
        id="docs-api"
        tabIndex={-1}
        aria-labelledby="docs-api-title"
      >
        <div className="docs-section-heading">
          <h2 id="docs-api-title">属性与参数</h2>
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
      </section>

      {relatedDocs.length ? (
        <section
          className="docs-section"
          id="docs-related"
          tabIndex={-1}
          aria-labelledby="docs-related-title"
        >
          <div className="docs-section-heading">
            <h2 id="docs-related-title">相关能力</h2>
          </div>
          <div className="docs-related-grid">
            {relatedDocs.map((related) => (
              <a
                key={related.id}
                href={docHref(related.id)}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenDoc(related.id);
                }}
              >
                <span>
                  <strong>{related.name}</strong>
                  <small>{related.summary}</small>
                </span>
                <ArrowRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section
        className="docs-section"
        id="docs-notes"
        tabIndex={-1}
        aria-labelledby="docs-notes-title"
      >
        <div className="docs-section-heading">
          <h2 id="docs-notes-title">使用注意</h2>
        </div>
        <ul className="docs-notes-list">
          {doc.notes.map((note) => (
            <li key={note}>
              <CheckCircle2 aria-hidden="true" />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </section>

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
    </article>
  );
}
