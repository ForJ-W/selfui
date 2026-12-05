import { lazy, Suspense, useEffect, useState } from "react";
import { PageTransition, ScrollArea, ToastProvider } from "@selfui/core";
import { collectionForDoc, docById } from "./docs";
import type { PreviewPlatform } from "./docs/preview-platforms";
import {
  pageHref,
  routeFromHash,
  docHref,
  foundationsHref,
  publicHref,
  type DemoPage,
} from "./navigation";
import AppLoadingScreen from "./components/AppLoadingScreen";
import CatalogNavigation from "./components/CatalogNavigation";
import DocsHeader from "./components/DocsHeader";
import { NativePreviewRuntime } from "./components/native-preview/runtime";
import HomePage from "./features/HomePage";
import "./styles.css";
import "./features/directory.css";

const Studio = lazy(() => import("./features/Studio"));
const ComponentDocPage = lazy(() => import("./features/ComponentDocPage"));
const DocsIndexPage = lazy(() => import("./features/DocsIndexPage"));
const DirectoryPage = lazy(() => import("./features/DirectoryPage"));
const FoundationsPage = lazy(() => import("./features/FoundationsPage"));
const ApplicationFeaturePage = lazy(
  () => import("./features/ApplicationFeaturePage"),
);

export default function App() {
  return (
    <ToastProvider>
      <Lab />
    </ToastProvider>
  );
}
function Lab() {
  const [route, setRoute] = useState(() => routeFromHash(window.location.hash));
  const [previewPlatform, setPreviewPlatform] = useState<PreviewPlatform>("web");
  const routeKey = JSON.stringify(route);
  useEffect(() => {
    const sync = () => setRoute(routeFromHash(window.location.hash));
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  useEffect(() => {
    // A foundation section is a deep link. Its page owns the final scroll
    // position after the route has rendered; resetting here would undo it.
    if (
      route.kind === "page" &&
      route.page === "foundations" &&
      route.foundationSection
    ) {
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const main = document.querySelector<HTMLElement>(
      ".lab-main > .ui-scroll-area-viewport",
    );
    if (main) {
      main.scrollTop = 0;
      main.scrollLeft = 0;
    }
  }, [routeKey]);
  const navigate = (href: string) => {
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    setRoute(routeFromHash(href));
  };
  const navigatePage = (page: DemoPage) => navigate(pageHref(page));
  const loading = <AppLoadingScreen variant="page" label="正在加载目录" />;
  if (route.kind === "page" && route.page === "home")
    return (
      <ScrollArea
        className="selfui-home-scroll"
        axis="vertical"
        tabIndex={-1}
      >
        <PageTransition
          transitionKey={routeKey}
          className="selfui-home-route"
        >
          <HomePage onNavigate={navigatePage} />
        </PageTransition>
      </ScrollArea>
    );
  if (route.kind === "page" && route.page === "studio")
    return (
      <ScrollArea
        className="studio-route-view-scroll"
        axis="both"
        tabIndex={-1}
      >
        <PageTransition transitionKey={routeKey} className="studio-route-view">
          <Suspense
            fallback={
              <AppLoadingScreen
                variant="studio"
                label="正在加载内部设计工具"
              />
            }
          >
            <Studio
              onNavigate={navigatePage}
              onOpenDoc={(id) => navigate(docHref(id))}
            />
          </Suspense>
        </PageTransition>
      </ScrollArea>
    );
  const activeDoc = route.kind === "doc" ? docById.get(route.id) : undefined;
  return (
    <div className="lab-shell">
      <CatalogNavigation route={route} onNavigate={navigate} />
      <ScrollArea className="lab-main" role="main" tabIndex={-1}>
        <div className="lab-content" id="top">
          <DocsHeader
            route={route}
            platform={previewPlatform}
            onPlatformChange={setPreviewPlatform}
            onNavigate={navigate}
          />
          <PageTransition transitionKey={routeKey} className="lab-main-page">
            <NativePreviewRuntime platform={previewPlatform}>
              <Suspense fallback={loading}>
                {route.kind === "doc" ? (
                  <ComponentDocPage
                    key={route.id}
                    id={route.id}
                    previewPlatform={previewPlatform}
                    onOpenDoc={(id) => navigate(docHref(id))}
                    onOpenDocs={() => navigatePage("public")}
                    onOpenCollection={() =>
                      navigate(
                        publicHref(
                          activeDoc ? collectionForDoc(activeDoc) : "components",
                        ),
                      )
                    }
                  />
                ) : route.kind === "feature" ? (
                  <ApplicationFeaturePage
                    key={`${route.applicationId}/${route.featureId}`}
                    applicationId={route.applicationId}
                    featureId={route.featureId}
                    previewPlatform={previewPlatform}
                  />
                ) : route.kind === "application" ? (
                  <DirectoryPage
                    scope="applications"
                    applicationId={route.applicationId}
                  />
                ) : route.page === "foundations" ? (
                  <FoundationsPage
                    section={route.foundationSection}
                    onOpenDoc={(id) => navigate(docHref(id))}
                    onOpenDocs={() => navigatePage("public")}
                  />
                ) : route.page === "application" ? (
                  <DirectoryPage scope="applications" />
                ) : ["public", "components", "tools"].includes(route.page) ? (
                  <DocsIndexPage
                    key={routeKey}
                    scope={
                      route.page === "components"
                        ? "components"
                        : route.page === "tools"
                          ? "tools"
                          : "all"
                    }
                    category={route.category}
                    previewPlatform={previewPlatform}
                    onOpenDoc={(id) => navigate(docHref(id))}
                    onOpenPage={navigatePage}
                    onOpenFoundation={(section) =>
                      navigate(foundationsHref(section))
                    }
                  />
                ) : (
                  <DirectoryPage />
                )}
              </Suspense>
            </NativePreviewRuntime>
          </PageTransition>
        </div>
      </ScrollArea>
    </div>
  );
}
