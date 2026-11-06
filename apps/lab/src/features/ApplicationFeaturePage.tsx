import { useState } from "react";
import { Button, CodeBlock, Tabs } from "@selfui/core";
import ApplicationPreviewViewport from "../components/ApplicationPreviewViewport";
import { previewFrameSrc } from "../applications/preview-request";
import { ChatPreviewControls } from "../applications/ai-agent/chat/ChatPreviewControls";
import { useChatPreviewHost } from "../applications/ai-agent/chat/chat-preview-channel";
import {
  applicationById,
  capabilitiesForFeature,
  featureById,
  type ApplicationId,
} from "../applications/registry";
import { applicationHref, docHref, featureHref } from "../navigation";
import { chatScenarios } from "../applications/ai-agent/chat/chat-demo";

export default function ApplicationFeaturePage({
  applicationId,
  featureId,
}: {
  applicationId: ApplicationId;
  featureId: string;
}) {
  const application = applicationById.get(applicationId)!;
  const feature = featureById(applicationId, featureId)!;
  const [tab, setTab] = useState("preview");
  const isChat = feature.preview === "chat";
  const chatPreview = useChatPreviewHost(isChat);
  return (
    <article
      className="lab-application-feature"
      data-application-feature={`${applicationId}/${featureId}`}
    >
      <nav className="docs-breadcrumb" aria-label="功能路径">
        <a href="#/docs">全部</a>
        <span>/</span>
        <a href={applicationHref()}>应用</a>
        <span>/</span>
        <a href={applicationHref(applicationId)}>{application.name}</a>
        <span>/</span>
        <span aria-current="page">{feature.name}</span>
      </nav>
      <header className="lab-directory-heading">
        <small>应用 / {application.name}</small>
        <h1>{feature.name}</h1>
        <p>{feature.summary}</p>
      </header>
      <Tabs
        value={tab}
        onValueChange={setTab}
        aria-label="功能视图"
        tabs={[
          { value: "preview", label: "完整预览" },
          { value: "composition", label: "组成组件 / 工具" },
          { value: "states", label: "状态与交互" },
          { value: "code", label: "组合代码" },
        ]}
      >
        <div
          className="lab-feature-preview"
          data-feature-preview={feature.preview}
          hidden={tab !== "preview"}
        >
          <ApplicationPreviewViewport
            src={previewFrameSrc(feature.preview)}
            title={`应用预览：${application.name} / ${feature.name}`}
            frameRef={isChat ? chatPreview.frameRef : undefined}
            controls={
              isChat ? (
                <ChatPreviewControls
                  state={chatPreview.state}
                  onCommand={chatPreview.send}
                />
              ) : undefined
            }
          />
        </div>
        {tab === "composition" && (
          <div className="lab-feature-capabilities">
            <p>
              以下条目引用公共目录的唯一文档。公共实现和独立示例先于此功能注册，应用不维护副本。
            </p>
            {(["components", "tools"] as const).map((kind) => {
              const docs = capabilitiesForFeature(feature, kind);
              return (
                <section key={kind}>
                  <h2>
                    {kind === "components" ? "包含的组件" : "使用的工具"}{" "}
                    <small>{docs.length}</small>
                  </h2>
                  {docs.length ? (
                    <ul className="lab-capability-reference-list">
                      {docs.map((doc) => (
                        <li key={doc.id}>
                          <a
                            href={docHref(doc.id)}
                            data-capability-ref={doc.id}
                          >
                            <strong>{doc.name}</strong>
                            <span>{doc.summary}</span>
                            <small>
                              公共 / {kind === "components" ? "组件" : "工具"} →
                              唯一文档
                            </small>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>此功能没有引用公共工具。</p>
                  )}
                </section>
              );
            })}
          </div>
        )}
        {tab === "states" && (
          <section className="lab-feature-states">
            <h2>状态与交互</h2>
            {feature.preview === "chat" ? (
              <>
                <p>
                  选择一个本地状态后进入完整预览。所有过程均为模拟，不连接模型、不执行命令。
                </p>
                <div className="lab-state-options">
                  {chatScenarios.map(([value, label]) => (
                    <Button
                      key={value}
                      onClick={() => {
                        chatPreview.send({ action: "select", scenario: value });
                        setTab("preview");
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p>完整预览可操作；示例数据仅存在当前页面内存中。</p>
                <p>
                  {feature.preview === "auth"
                    ? "登录输入、密码显示和本地错误反馈由公共认证组件实现，不建立真实会话。"
                    : feature.preview === "settings"
                      ? "设置加载、编辑、保存和连接验证由公共设置组件展示，示例回调不会访问身份服务。"
                      : "账户资料、密码和第三方账号操作由公共账户组件展示，示例回调不修改真实账户。"}
                </p>
                <Button onClick={() => setTab("preview")}>打开交互预览</Button>
              </>
            )}
          </section>
        )}
        {tab === "code" && (
          <>
            <p>
              只展示公共组件的组合关系；请求、权限和持久化必须由宿主明确提供。
            </p>
            <CodeBlock language="tsx" code={feature.composition} wrap />
          </>
        )}
      </Tabs>
      <footer className="lab-feature-footnote">
        功能位置：
        <a href={featureHref(applicationId, featureId)}>
          {application.name} / {feature.name}
        </a>{" "}
        · 公共能力独立维护，业务运行时不进入组件包。
      </footer>
    </article>
  );
}
