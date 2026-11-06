import { Boxes, Code2, Layers3, ArrowRight } from "lucide-react";
import {
  applicationById,
  applications,
  type ApplicationId,
} from "../applications/registry";
import { componentDocs, docsForCollection } from "../docs";
import { applicationHref, featureHref, publicHref } from "../navigation";

export default function DirectoryPage({
  scope = "all",
  applicationId,
}: {
  scope?: "all" | "applications";
  applicationId?: ApplicationId;
}) {
  const selected = applicationId
    ? applicationById.get(applicationId)
    : undefined;
  const visible = selected ? [selected] : applications;
  return (
    <section
      className="lab-directory"
      aria-label={scope === "all" ? "全部" : (selected?.name ?? "应用")}
    >
      <nav className="docs-breadcrumb" aria-label="目录路径">
        <a href="#/docs">全部</a>
        {scope !== "all" && (
          <>
            <span>/</span>
            <a href={applicationHref()}>应用</a>
          </>
        )}
        {selected && (
          <>
            <span>/</span>
            <span aria-current="page">{selected.name}</span>
          </>
        )}
      </nav>
      <header className="lab-directory-heading">
        <h1>{scope === "all" ? "全部" : (selected?.name ?? "应用")}</h1>
        <p>
          {scope === "all"
            ? "公共能力先独立实现，再由应用的具体功能引用和组合。"
            : (selected?.summary ??
              "按应用和具体功能组织；这里不重复定义公共组件或工具。")}
        </p>
      </header>
      {scope === "all" && (
        <section aria-labelledby="directory-public">
          <div className="lab-directory-section-heading">
            <h2 id="directory-public">公共</h2>
            <a href={publicHref()}>
              全部公共能力 <ArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="lab-directory-grid">
            {(["components", "tools"] as const).map((kind) => (
              <a
                className="lab-directory-card"
                href={publicHref(kind)}
                key={kind}
              >
                {kind === "components" ? (
                  <Boxes aria-hidden="true" />
                ) : (
                  <Code2 aria-hidden="true" />
                )}
                <h3>{kind === "components" ? "组件" : "工具"}</h3>
                <p>
                  {kind === "components"
                    ? "具有独立实现、预览、参数和回归的公共界面能力。"
                    : "独立的 hooks、格式化、校验和展示工具。"}
                </p>
                <small>
                  {docsForCollection(kind).length} 项 · 唯一公共定义
                </small>
              </a>
            ))}
          </div>
        </section>
      )}
      <section aria-labelledby="directory-applications">
        <div className="lab-directory-section-heading">
          <h2 id="directory-applications">{selected ? "具体功能" : "应用"}</h2>
          {scope === "all" && (
            <a href={applicationHref()}>
              全部应用 <ArrowRight aria-hidden="true" />
            </a>
          )}
        </div>
        <div className="lab-directory-grid">
          {visible.map((application) => (
            <article
              className="lab-directory-card"
              key={application.id}
              data-application-id={application.id}
            >
              <Layers3 aria-hidden="true" />
              <h3>
                <a href={applicationHref(application.id)}>{application.name}</a>
              </h3>
              <p>{application.summary}</p>
              <ul className="lab-feature-links">
                {application.features.map((feature) => (
                  <li key={feature.id}>
                    <a
                      href={featureHref(application.id, feature.id)}
                      aria-label={`打开 ${application.name} / ${feature.name}`}
                    >
                      <span>
                        <strong>{feature.name}</strong>
                        <small>{feature.summary}</small>
                        <small>
                          {feature.componentIds.length} 个公共组件 ·{" "}
                          {feature.toolIds.length} 个公共工具
                        </small>
                      </span>
                      <ArrowRight aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <p className="lab-directory-footnote">
        {componentDocs.length}{" "}
        项公共能力只维护一份实现和文档；应用中的条目均为引用。
      </p>
    </section>
  );
}
