import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LoadingRows } from "@selfui/core";
import { isPreviewDocument } from "./applications/preview-request";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/noto-sans-sc/wght.css";
import "@selfui/core/styles.css";
import "@selfui/application/styles.css";
import "@selfui/auth/styles.css";
import "@selfui/account/styles.css";

const Page = lazy(
  isPreviewDocument(window.location.search, window.parent !== window)
    ? () => import("./applications/FeaturePreviewDocument")
    : () => import("./App"),
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<LoadingRows label="正在加载" />}>
      <Page />
    </Suspense>
  </StrictMode>,
);
