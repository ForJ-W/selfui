import { lazy, Suspense, type ComponentType } from "react";
import { EmptyState, ScrollArea, ToastProvider } from "@selfui/core";
import AppLoadingScreen from "../components/AppLoadingScreen";
import { readPreviewRequest, type FeaturePreview } from "./preview-request";
import "./feature-preview-document.css";
import { usePreviewScrollBridge } from "./preview-scroll";

const Chat = lazy(() => import("./ai-agent/chat/ChatExample"));
const pages = {
  auth: lazy(() => import("./authentication/SignIn")),
  settings: lazy(() => import("./authentication/Settings")),
  account: lazy(() => import("./account/Settings")),
} satisfies Record<Exclude<FeaturePreview, "chat">, ComponentType>;

// Runs in the frame, so media queries, portals and scroll/focus stay in its document.
export default function FeaturePreviewDocument({
  search = window.location.search,
}: {
  search?: string;
}) {
  usePreviewScrollBridge();
  const request = readPreviewRequest(search);
  if (!request) return <EmptyState title="没有对应的应用预览" />;
  const Page = request.preview === "chat" ? undefined : pages[request.preview];
  return (
    <ToastProvider>
      <main
        className="lab-preview-document"
        data-preview-kind={request.preview}
      >
        <Suspense
          fallback={
            <AppLoadingScreen
              variant={request.preview === "chat" ? "chat" : "form"}
              label="正在加载功能预览"
            />
          }
        >
          {Page ? (
            <ScrollArea
              className="lab-preview-scroll"
              axis="vertical"
              tabIndex={-1}
            >
              <div className="lab-preview-content">
                <Page />
              </div>
            </ScrollArea>
          ) : (
            <Chat initialScenario={request.scenario} embeddedPreview rememberPreview={!new URLSearchParams(search).has("scenario")} />
          )}
        </Suspense>
      </main>
    </ToastProvider>
  );
}
