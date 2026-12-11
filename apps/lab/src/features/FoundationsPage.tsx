import { useEffect } from "react";
import { Badge, Button, CopyValue, ScrollArea } from "@selfui/core";
import {
  Accessibility,
  ArrowRight,
  Boxes,
  CheckCircle2,
  CircleDot,
  Code2,
  Layers3,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  Smartphone,
  Workflow,
} from "lucide-react";
import {
  collectionForDoc,
  componentDocs,
  docById,
  type NativeParityStatus,
} from "../docs";
import {
  foundationAccessibility,
  foundationDecisions,
  foundationLayers,
  foundationPlatforms,
  foundationPrinciples,
  foundationQuickLinks,
  foundationRecipes,
  foundationResponsive,
  foundationTokenGroups,
} from "../docs/foundations";
import { docHref } from "../navigation";

const statusCopy: Record<
  NativeParityStatus,
  { label: string; tone: "success" | "warning" | "danger" }
> = {
  verified: { label: "已验证", tone: "success" },
  "source-unverified": { label: "源码完成 · 待 Xcode", tone: "warning" },
  "not-implemented": { label: "未实现", tone: "danger" },
};

const quickIcons = [
  Workflow,
  Palette,
  Layers3,
  Code2,
  Accessibility,
  MonitorSmartphone,
];

const foundationSectionIds = new Set([
  ...foundationQuickLinks.map((link) => link.id),
  "layers",
]);

function scrollToFoundation(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ block: "start", behavior: "auto" });
  target.focus({ preventScroll: true });
}

export default function FoundationsPage({
  section,
  onOpenDoc,
  onOpenDocs,
}: {
  section?: string;
  onOpenDoc: (id: string) => void;
  onOpenDocs: () => void;
}) {
  const componentCount = componentDocs.filter(
    (doc) => collectionForDoc(doc) === "components",
  ).length;
  const toolCount = componentDocs.length - componentCount;
  const enrichedCount = componentDocs.filter(
    (doc) => Boolean(doc.anatomy?.length || doc.states?.length),
  ).length;

  useEffect(() => {
    if (!section || !foundationSectionIds.has(section)) {
      return;
    }
    const frame = requestAnimationFrame(() => scrollToFoundation(section));
    return () => cancelAnimationFrame(frame);
  }, [section]);

  const docLinks = (ids: string[]) => {
    const docs = ids.flatMap((id) => {
      const doc = docById.get(id);
      return doc ? [doc] : [];
    });
    return (
      <div className="foundations-doc-links">
        {docs.map((doc) => (
          <a
            key={doc.id}
            href={docHref(doc.id)}
            onClick={(event) => {
              event.preventDefault();
              onOpenDoc(doc.id);
            }}
          >
            {doc.name}
            <ArrowRight aria-hidden="true" />
          </a>
        ))}
      </div>
    );
  };

  return (
    <article className="foundations-page">
      <header className="foundations-hero">
        <div className="foundations-hero-copy">
          <span className="foundations-eyebrow">
            PUBLIC FOUNDATION · SELFUI
          </span>
          <h1>公共内容先解决判断，再交付组件。</h1>
          <p>
            借鉴 Ant Design 对使用场景、状态、API 和无障碍的完整表达， 借鉴
            Tailwind 把变化拆成可组合小单位的思路；SelfUI
            仍然使用自己的中性视觉、系统字体、语义 token
            和“同一契约、多端原生”的实现边界。
          </p>
          <div className="foundations-hero-actions">
            <Button variant="primary" onClick={onOpenDocs}>
              <Boxes aria-hidden="true" />
              浏览 {componentDocs.length} 项公共能力
            </Button>
            <Button
              variant="ghost"
              onClick={() => scrollToFoundation("principles")}
            >
              阅读设计原则
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </div>
        <aside className="foundations-coverage" aria-label="公共内容覆盖">
          <div className="foundations-coverage-heading">
            <span>当前公共基础</span>
            <Badge tone="success" dot>
              Web gate verified
            </Badge>
          </div>
          <dl>
            <div>
              <dt>组件</dt>
              <dd>{componentCount}</dd>
            </div>
            <div>
              <dt>工具</dt>
              <dd>{toolCount}</dd>
            </div>
            <div>
              <dt>深度文档</dt>
              <dd>{enrichedCount}</dd>
            </div>
            <div>
              <dt>原生渲染器</dt>
              <dd>4</dd>
            </div>
          </dl>
          <p>
            Windows、Android 已完成本地构建；Apple 共享 macOS/iOS 源码，
            但仍明确标记为待 Xcode 验证。
          </p>
          <div className="foundations-platform-dots" aria-label="平台覆盖">
            {foundationPlatforms.map((platform) => (
              <span
                key={platform.platform}
                data-status={platform.status}
                title={`${platform.platform}: ${statusCopy[platform.status].label}`}
              >
                {platform.platform}
              </span>
            ))}
          </div>
        </aside>
      </header>

      <nav className="foundations-quick-nav" aria-label="设计基础章节">
        {foundationQuickLinks.map((link, index) => {
          const Icon = quickIcons[index] ?? CircleDot;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToFoundation(link.id)}
            >
              <Icon aria-hidden="true" />
              <span>
                <strong>{link.label}</strong>
                <small>{link.description}</small>
              </span>
            </button>
          );
        })}
      </nav>

      <section
        className="docs-section foundations-section"
        id="principles"
        tabIndex={-1}
        aria-labelledby="foundations-principles-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">01 / PRINCIPLES</span>
            <h2 id="foundations-principles-title">设计原则</h2>
          </div>
          <Badge tone="neutral">6 条判断标准</Badge>
        </div>
        <div className="foundations-principle-grid">
          {foundationPrinciples.map((principle, index) => (
            <article key={principle.id}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{principle.title}</h3>
              <p>{principle.summary}</p>
              <small>{principle.detail}</small>
            </article>
          ))}
        </div>
      </section>

      <section
        className="docs-section foundations-section"
        id="tokens"
        tabIndex={-1}
        aria-labelledby="foundations-tokens-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">02 / TOKENS</span>
            <h2 id="foundations-tokens-title">语义 Token</h2>
          </div>
          <Badge tone="neutral">可覆盖值，不改变语义</Badge>
        </div>
        <p className="foundations-section-lead">
          公共组件只消费语义 token。宿主可以换品牌色和字体，但不应复制组件；
          token 是主题边界，也是 Web 与原生契约之间最稳定的共同语言。
        </p>
        <div className="foundations-token-groups">
          {foundationTokenGroups.map((group) => (
            <article className="foundations-token-card" key={group.id}>
              <header>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </header>
              <ul>
                {group.tokens.map((token) => (
                  <li key={token.name} data-kind={token.kind}>
                    {token.kind === "color" && (
                      <span
                        className="foundations-swatch"
                        style={{ backgroundColor: token.value }}
                        aria-hidden="true"
                      />
                    )}
                    <code>{token.name}</code>
                    <strong>{token.value}</strong>
                    <small>{token.usage}</small>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section
        className="docs-section foundations-section"
        id="layers"
        tabIndex={-1}
        aria-labelledby="foundations-layers-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">03 / LAYERS</span>
            <h2 id="foundations-layers-title">公共能力分层</h2>
          </div>
          <Badge tone="neutral">包表示归属，不表示页面</Badge>
        </div>
        <div className="foundations-layer-grid">
          {foundationLayers.map((layer) => (
            <article key={layer.id}>
              <header>
                <code>{layer.packageName}</code>
                <h3>{layer.title}</h3>
              </header>
              <p>{layer.purpose}</p>
              <strong>{layer.decision}</strong>
              {docLinks(layer.docIds)}
            </article>
          ))}
        </div>
      </section>

      <section
        className="docs-section foundations-section"
        id="decisions"
        tabIndex={-1}
        aria-labelledby="foundations-decisions-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">04 / DECISIONS</span>
            <h2 id="foundations-decisions-title">先判断，再选组件</h2>
          </div>
          <Badge tone="neutral">组合而不是万能配置</Badge>
        </div>
        <ScrollArea className="foundations-table-wrap" axis="horizontal">
          <table className="foundations-table">
            <caption className="sr-only">公共组件选型规则</caption>
            <thead>
              <tr>
                <th scope="col">场景</th>
                <th scope="col">使用</th>
                <th scope="col">避免</th>
                <th scope="col">相关能力</th>
              </tr>
            </thead>
            <tbody>
              {foundationDecisions.map((decision) => (
                <tr key={decision.need}>
                  <th scope="row">{decision.need}</th>
                  <td>{decision.use}</td>
                  <td>{decision.avoid}</td>
                  <td>{docLinks(decision.docIds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      </section>

      <section
        className="docs-section foundations-section"
        id="recipes"
        tabIndex={-1}
        aria-labelledby="foundations-recipes-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">05 / RECIPES</span>
            <h2 id="foundations-recipes-title">公共组合配方</h2>
          </div>
          <Badge tone="neutral">可复制，不引入第二套实现</Badge>
        </div>
        <div className="foundations-recipe-grid">
          {foundationRecipes.map((recipe, index) => (
            <article key={recipe.id}>
              <header>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{recipe.title}</h3>
                <p>{recipe.description}</p>
              </header>
              <div className="foundations-code">
                <div>
                  <span>TSX</span>
                  <CopyValue
                    value={recipe.code}
                    label={`复制${recipe.title}代码`}
                    display="action"
                  />
                </div>
                <ScrollArea axis="horizontal">
                  <pre>
                    <code>{recipe.code}</code>
                  </pre>
                </ScrollArea>
              </div>
              {docLinks(recipe.docIds)}
            </article>
          ))}
        </div>
      </section>

      <section
        className="docs-section foundations-section"
        id="accessibility"
        tabIndex={-1}
        aria-labelledby="foundations-accessibility-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">
              06 / ACCESSIBILITY
            </span>
            <h2 id="foundations-accessibility-title">可访问性与响应式</h2>
          </div>
          <Badge tone="success" dot>
            纳入实现与验收
          </Badge>
        </div>
        <div className="foundations-check-grid">
          <div>
            <header>
              <Accessibility aria-hidden="true" />
              <h3>可访问性底线</h3>
            </header>
            <ul>
              {foundationAccessibility.map((item) => (
                <li key={item.title}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <header>
              <Smartphone aria-hidden="true" />
              <h3>响应式规则</h3>
            </header>
            <ul>
              {foundationResponsive.map((item) => (
                <li key={item.title}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        className="docs-section foundations-section"
        id="platforms"
        tabIndex={-1}
        aria-labelledby="foundations-platforms-title"
      >
        <div className="docs-section-heading">
          <div>
            <span className="foundations-section-kicker">07 / PLATFORMS</span>
            <h2 id="foundations-platforms-title">多端原生状态</h2>
          </div>
          <Badge tone="warning">Apple 仍为 source-unverified</Badge>
        </div>
        <p className="foundations-section-lead">
          各端共享能力目录、语义 token、状态和测试夹具，但分别使用平台原生 UI
          工具包。公共文档不能把“源码存在”写成“已经编译通过”。
        </p>
        <div className="foundations-platform-grid">
          {foundationPlatforms.map((platform) => {
            const status = statusCopy[platform.status];
            return (
              <article key={platform.platform} data-status={platform.status}>
                <header>
                  <div>
                    <span>{platform.platform}</span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <code>{platform.toolkit}</code>
                </header>
                <p>{platform.evidence}</p>
                <small>{platform.boundary}</small>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="foundations-footer">
        <div>
          <ShieldCheck aria-hidden="true" />
          <span>
            <strong>公共内容只维护一份。</strong>
            <small>
              应用差异通过宿主数据、显式 props
              和公开扩展点实现；缺能力时先回公共层实现和验证。
            </small>
          </span>
        </div>
        <Button onClick={onOpenDocs}>
          返回公共目录
          <ArrowRight aria-hidden="true" />
        </Button>
      </footer>
    </article>
  );
}
