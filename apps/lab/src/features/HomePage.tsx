import { Badge, Progress } from "@selfui/core";
import type { MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { applications } from "../applications/registry";
import { BrandMark, BrandWordmark } from "../components/BrandMark";
import { componentDocs } from "../docs";
import { categoryHref, publicHref, type DemoPage } from "../navigation";
import workspacePackage from "../../../../package.json";
import "./home.css";

const componentCount = componentDocs.filter(
  (doc) => doc.kind === "component",
).length;
const featureCount = applications.reduce(
  (total, application) => total + application.features.length,
  0,
);

const packages = [
  {
    name: "@selfui/core",
    label: "基础组件",
    href: categoryHref("core", "components"),
  },
  {
    name: "@selfui/application",
    label: "应用组合",
    href: categoryHref("application", "components"),
  },
  {
    name: "@selfui/auth",
    label: "身份认证",
    href: categoryHref("auth", "components"),
  },
  {
    name: "@selfui/account",
    label: "账户中心",
    href: categoryHref("account", "components"),
  },
  {
    name: "@selfui/utils",
    label: "公共工具",
    href: publicHref("tools"),
  },
] as const;

export default function HomePage({
  onNavigate,
  onNavigateHref,
}: {
  onNavigate: (page: DemoPage) => void;
  onNavigateHref?: (href: string) => void;
}) {
  const navigate = (event: MouseEvent<HTMLAnchorElement>, page: DemoPage) => {
    event.preventDefault();
    onNavigate(page);
  };

  const openHref = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigateHref) return;
    event.preventDefault();
    onNavigateHref(href);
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
            <a href="/llms.txt">llms.txt</a>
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

      <main className="selfui-home-stage">
        <section className="selfui-home-hero-shell">
          <div className="selfui-home-hero">
            <div className="selfui-home-hero-copy">
              <div className="selfui-home-eyebrow">
                <span aria-hidden="true" />
                PUBLIC UI SYSTEM
                <code>{workspacePackage.version}</code>
              </div>
              <h1>SelfUI</h1>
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
                <span>
                  <CheckCircle2 aria-hidden="true" />
                  5 端原生渲染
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
              <a
                className="selfui-home-package"
                key={item.name}
                href={item.href}
                onClick={(event) => openHref(event, item.href)}
              >
                <div className="selfui-home-package-head">
                  <code>{item.name}</code>
                  <ArrowUpRight aria-hidden="true" />
                </div>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
