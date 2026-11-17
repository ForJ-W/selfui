import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  isPreviewDocument,
  readPreviewRequest,
} from "./applications/preview-request";
import AppLoadingScreen from "./components/AppLoadingScreen";
import { initialLoadingVariant } from "./loading-route";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/noto-sans-sc/wght.css";
import "@selfui/core/styles.css";
import "@selfui/application/styles.css";
import "@selfui/auth/styles.css";
import "@selfui/account/styles.css";
import "./loading-screen.css";

const isPreview = isPreviewDocument(
  window.location.search,
  window.parent !== window,
);
const preview = isPreview
  ? readPreviewRequest(window.location.search)
  : undefined;
const initialVariant = initialLoadingVariant(window.location.hash);
const Page = lazy(
  isPreview
    ? () => import("./applications/FeaturePreviewDocument")
    : () => import("./App"),
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense
      fallback={
        <AppLoadingScreen
          variant={
            !isPreview
              ? initialVariant
              : preview?.preview === "chat"
                ? "chat"
                : "form"
          }
          label="正在加载"
        />
      }
    >
      <Page />
    </Suspense>
  </StrictMode>,
);
