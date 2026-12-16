import { useState } from "react";
import { Button, CodeBlock, Tabs } from "@selfui/core";
import ApplicationPreviewViewport from "../components/ApplicationPreviewViewport";
import NativePreviewUnavailable from "../components/NativePreviewUnavailable";
import NativeExamplePreview from "../components/native-preview/NativeExamplePreview";
import { useNativeFixturePreview } from "../components/native-preview/runtime";
import { nativeCodeForFeature } from "../docs/native-code";
import { previewPlatforms, type PreviewPlatform } from "../docs/preview-platforms";
import { previewFrameSrc, type FeaturePreview } from "../applications/preview-request";
import { ChatPreviewControls } from "../applications/ai-agent/chat/ChatPreviewControls";
import { useChatPreviewHost } from "../applications/ai-agent/chat/chat-preview-channel";
import {
  applicationById,
  capabilitiesForFeature,
  featureById,
  type ApplicationFeature,
  type ApplicationId,
} from "../applications/registry";
import { docHref, featureHref } from "../navigation";
import { chatScenarios } from "../applications/ai-agent/chat/chat-demo";

const nativeScenario = {
  chat: "原生会话演示：切换演示项目、发送测试消息、批准或拒绝、查看任务与管理队列。不调用模型或执行工具。",
  auth: "原生登录演示：请输入示例凭据，体验密码显隐、错误恢复和本地登录成功状态。",
  settings: "原生认证设置演示：切换 OIDC、编辑字段、模拟验证与保存。不请求真实身份服务。",
  account: "原生账号设置演示：查看示例资料、模拟改密和绑定/解除。不修改真实账号。",
} satisfies Record<FeaturePreview, string>;

export default function ApplicationFeaturePage({
  applicationId,
  featureId,
  previewPlatform,
}: {
  applicationId: ApplicationId;
  featureId: string;
  previewPlatform: PreviewPlatform;
}) {
  const application = applicationById.get(applicationId)!;
  const feature = featureById(applicationId, featureId)!;
  const [tab, setTab] = useState("preview");
  const target = `application/${applicationId}/${featureId}` as const;
  const nativePreview = useNativeFixturePreview(previewPlatform, target);
  const featureCode = nativeCodeForFeature(feature, previewPlatform);
  return (
    <article
      className="lab-application-feature"
      data-application-feature={`${applicationId}/${featureId}`}
    >
      <header className="lab-directory-heading">
        <small>应用 / {application.name}</small>
        <h1>{feature.name}</h1>
        <p>{previewPlatform === "web" ? feature.summary : nativeScenario[feature.preview]}</p>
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
        {previewPlatform === "web" ? (
          <WebApplicationPreview
            feature={feature}
            applicationName={application.name}
            tab={tab}
            onOpenPreview={() => setTab("preview")}
          />
        ) : tab === "preview" ? (
          <div
            className="lab-feature-preview docs-preview-surface"
            data-feature-preview={feature.preview}
          >
            <NativeExamplePreview platform={previewPlatform} target={target} />
          </div>
        ) : tab === "states" ? (
          <section className="lab-feature-states">
            <h2>状态与交互</h2>
            {nativePreview.status === "ready" ? (
              <>
                <p>
                  可在 {previewPlatforms[previewPlatform].label} 原生快照中切换浅色/深色主题与关键状态；完整输入和交互请下载或本地运行对应平台 Showcase 应用。
                </p>
                <Button onClick={() => setTab("preview")}>
                  查看 {previewPlatforms[previewPlatform].label} 原生快照
                </Button>
              </>
            ) : nativePreview.status === "checking" ? (
              <p role="status">正在加载原生快照…</p>
            ) : (
              <NativePreviewUnavailable
                platform={previewPlatform}
                registered
                download={nativePreview.platformManifest?.download}
              />
            )}
          </section>
        ) : null}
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
        {tab === "code" && (
          <>
            <p>{featureCode.note}</p>
            <CodeBlock
              language={featureCode.language}
              code={featureCode.usage}
              wrap
            />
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

// Keep the Web iframe mounted between the feature's content tabs, but release
// its browsing context and message listener when leaving the Web platform.
function WebApplicationPreview({
  feature,
  applicationName,
  tab,
  onOpenPreview,
}: {
  feature: ApplicationFeature;
  applicationName: string;
  tab: string;
  onOpenPreview: () => void;
}) {
  const isChat = feature.preview === "chat";
  const chatPreview = useChatPreviewHost(isChat);
  return (
    <>
      <div
        className="lab-feature-preview"
        data-feature-preview={feature.preview}
        hidden={tab !== "preview"}
      >
        <ApplicationPreviewViewport
          src={previewFrameSrc(feature.preview)}
          title={`应用预览：${applicationName} / ${feature.name}`}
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
      {tab === "states" && (
        <section className="lab-feature-states">
          <h2>状态与交互</h2>
          {isChat ? (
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
                      onOpenPreview();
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
              <Button onClick={onOpenPreview}>打开交互预览</Button>
            </>
          )}
        </section>
      )}
    </>
  );
}
