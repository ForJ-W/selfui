import { Badge, Progress } from "@selfui/core";
import type { MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  BookOpenText,
  CheckCircle2,
  LayoutGrid,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { applications } from "../applications/registry";
import { BrandMark, BrandWordmark } from "../components/BrandMark";
import { componentDocs } from "../docs";
import { pageHref, type DemoPage } from "../navigation";
import workspacePackage from "../../../../package.json";
import "./home.css";

const componentCount = componentDocs.filter(
  (doc) => doc.kind === "component",
).length;
const utilityCount = componentDocs.length - componentCount;
const featureCount = applications.reduce(
  (total, application) => total + application.features.length,
  0,
);

const packages = [
  { name: "@selfui/core", label: "基础组件" },
  { name: "@selfui/application", label: "应用组合" },
  { name: "@selfui/auth", label: "身份认证" },
  { name: "@selfui/account", label: "账户中心" },
  { name: "@selfui/utils", label: "公共工具" },
] as const;

const principles = [
  {
    icon: Blocks,
    title: "公共能力独立维护",
    description:
      "组件、Hooks 和工具拥有唯一实现与唯一文档位置。应用只组合，不复制另一套基础交互。",
  },
  {
    icon: LayoutGrid,
    title: "在真实场景里验证",
    description:
      "预览、属性控制和代码并列呈现。每个能力都在可操作的产品结构中验证，而不是停留在静态展示。",
  },
  {
    icon: ShieldCheck,
    title: "体验基线由系统承担",
    description:
      "语义、键盘路径、焦点状态、响应式与减少动态偏好由公共层统一处理，业务页面专注业务本身。",
  },
] as const;

const entrypoints = [
  {
    page: "components" as const,
    icon: Blocks,
    title: "公共组件",
    description: "从交互原语到复杂数据展示，查看完整能力目录与实际预览。",
    meta: `${componentCount} 个组件`,
  },
  {
    page: "docs" as const,
    icon: BookOpenText,
    title: "工具与文档",
    description: "检索 Hooks、工具函数、API 说明和真实应用中的引用关系。",
    meta: `${utilityCount} 项工具能力`,
  },
  {
    page: "application" as const,
    icon: LayoutGrid,
    title: "应用组合",
    description: "查看认证、账户和 AI Agent 如何由公共能力组合成完整功能。",
    meta: `${featureCount} 个功能示例`,
  },
];

export default function HomePage({
  onNavigate,
}: {
  onNavigate: (page: DemoPage) => void;
}) {
  const navigate = (event: MouseEvent<HTMLAnchorElement>, page: DemoPage) => {
    event.preventDefault();
    onNavigate(page);
  };

  return (
    <div className="selfui-home">
      <header className="selfui-home-header">
        <div className="selfui-home-header-inner">
          <a
            className="selfui-home-brand"
            href="#/home"
            aria-label="SelfUI 首页"
            onClick={(event) => navigate(event, "home")}
          >
            <BrandMark compact />
            <BrandWordmark />
          </a>
          <nav className="selfui-home-nav" aria-label="官网导航">
            <a href="#/docs" onClick={(event) => navigate(event, "docs")}>
              全部
            </a>
            <a
              href="#/public/components"
              onClick={(event) => navigate(event, "components")}
            >
              组件
            </a>
            <a
              href="#/application"
              onClick={(event) => navigate(event, "application")}
            >
              应用
            </a>
          </nav>
          <a
            className="selfui-home-header-cta"
            href="#/public/components"
            onClick={(event) => navigate(event, "components")}
          >
            开始浏览
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        <section className="selfui-home-hero-shell">
          <div className="selfui-home-hero">
            <div className="selfui-home-hero-copy">
              <div className="selfui-home-eyebrow">
                <span aria-hidden="true" />
                PUBLIC UI SYSTEM
                <code>v{workspacePackage.version}</code>
              </div>
              <h1>
                界面基础，
                <span>应该先被做好。</span>
              </h1>
              <p className="selfui-home-hero-description">
                SelfUI
                把组件、工具和真实应用组合收拢成一套公共界面系统。团队不再重复实现同一套按钮、表单和交互状态，而是直接从这里开始。
              </p>
              <div className="selfui-home-hero-actions">
                <a
                  className="selfui-home-action-primary"
                  href="#/public/components"
                  onClick={(event) => navigate(event, "components")}
                >
                  浏览公共组件
                  <ArrowRight aria-hidden="true" />
                </a>
                <a
                  className="selfui-home-action-secondary"
                  href="#/docs"
                  onClick={(event) => navigate(event, "docs")}
                >
                  阅读文档
                </a>
              </div>
              <div className="selfui-home-facts" aria-label="SelfUI 概览">
                <span>
                  <CheckCircle2 aria-hidden="true" />
                  Strict TypeScript
                </span>
                <span>
                  <CheckCircle2 aria-hidden="true" />
                  {componentCount} 个公共组件
                </span>
                <span>
                  <CheckCircle2 aria-hidden="true" />
                  {featureCount} 个真实功能
                </span>
              </div>
            </div>

            <div className="selfui-home-specimen" aria-hidden="true">
              <div className="selfui-home-specimen-toolbar">
                <span className="selfui-home-window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <code>project-setup.tsx</code>
                <Badge tone="info" size="small" dot>
                  Stable
                </Badge>
              </div>
              <div className="selfui-home-specimen-preview">
                <div className="selfui-home-specimen-heading">
                  <div>
                    <small>PROJECT SETUP</small>
                    <h2>创建一个新项目</h2>
                  </div>
                  <Badge tone="info" size="small">
                    Draft
                  </Badge>
                </div>
                <div className="selfui-home-specimen-form">
                  <label>
                    <span>项目名称</span>
                    <span className="selfui-home-fake-input">
                      SelfUI workspace
                    </span>
                  </label>
                  <label>
                    <span>可见范围</span>
                    <span className="selfui-home-fake-input is-select">
                      团队空间
                      <i />
                    </span>
                  </label>
                </div>
                <div className="selfui-home-specimen-actions">
                  <span className="is-primary">
                    <Plus aria-hidden="true" />
                    创建项目
                  </span>
                  <span>取消</span>
                </div>
                <div className="selfui-home-specimen-progress">
                  <div>
                    <span>基础配置</span>
                    <strong>已完成 86%</strong>
                  </div>
                  <Progress label="基础配置完成度" value={86} tone="info" />
                </div>
              </div>
              <div className="selfui-home-specimen-code">
                <div>
                  <span>BUTTON.TSX</span>
                  <span>TSX</span>
                </div>
                <pre>
                  <code>
                    <span className="is-keyword">import</span>
                    {" { Button } from "}
                    <span className="is-string">"@selfui/core"</span>
                    {";\n\n"}
                    <span className="is-tag">{"<Button"}</span>
                    {" variant="}
                    <span className="is-string">"primary"</span>
                    {">\n  创建项目\n"}
                    <span className="is-tag">{"</Button>"}</span>
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        <section className="selfui-home-packages" aria-label="SelfUI 正式包">
          <div className="selfui-home-packages-inner">
            {packages.map((item) => (
              <div className="selfui-home-package" key={item.name}>
                <code>{item.name}</code>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="selfui-home-system" aria-labelledby="system-title">
          <div className="selfui-home-section-index">01 / SYSTEM</div>
          <div className="selfui-home-system-copy">
            <h2 id="system-title">
              不是页面模板，
              <span>是产品的基础设施。</span>
            </h2>
            <p>
              SelfUI
              的目标不是让每个页面长得一样，而是让每个团队在开始做业务之前，不必重新解决已经存在的基础问题。
            </p>
          </div>
          <div className="selfui-home-principles">
            {principles.map(({ icon: Icon, title, description }, index) => (
              <article className="selfui-home-principle" key={title}>
                <div>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <Icon aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          className="selfui-home-explore"
          aria-labelledby="explore-title"
        >
          <div className="selfui-home-explore-inner">
            <header>
              <div className="selfui-home-section-index">02 / EXPLORE</div>
              <h2 id="explore-title">从一个入口开始。</h2>
            </header>
            <div className="selfui-home-entry-list">
              {entrypoints.map(
                ({ page, icon: Icon, title, description, meta }, index) => (
                  <a
                    className="selfui-home-entry"
                    href={pageHref(page)}
                    key={page}
                    onClick={(event) => navigate(event, page)}
                  >
                    <span className="selfui-home-entry-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="selfui-home-entry-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="selfui-home-entry-copy">
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                    <span className="selfui-home-entry-meta">{meta}</span>
                    <span className="selfui-home-entry-arrow">
                      <ArrowUpRight aria-hidden="true" />
                    </span>
                  </a>
                ),
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="selfui-home-footer">
        <div className="selfui-home-footer-inner">
          <a
            className="selfui-home-footer-brand"
            href="#/home"
            onClick={(event) => navigate(event, "home")}
          >
            <BrandMark compact />
            <span>
              <BrandWordmark />
              <small>公共界面基础，为真实产品而准备。</small>
            </span>
          </a>
          <nav aria-label="页脚导航">
            <a href="#/docs" onClick={(event) => navigate(event, "docs")}>
              全部文档
            </a>
            <a
              href="#/public/components"
              onClick={(event) => navigate(event, "components")}
            >
              公共组件
            </a>
            <a
              href="#/application"
              onClick={(event) => navigate(event, "application")}
            >
              应用示例
            </a>
            <a href="/llms.txt">llms.txt</a>
          </nav>
          <code>SelfUI / {workspacePackage.version}</code>
        </div>
      </footer>
    </div>
  );
}
