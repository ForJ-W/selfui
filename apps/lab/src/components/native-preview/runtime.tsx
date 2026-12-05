import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  nativePreviewTargetsFor,
  nativePreviewPath,
  nativePreviewVersion,
  type NativePreviewStatus,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol";
import type {
  NativePreviewPlatform,
  PreviewPlatform,
} from "../../docs/preview-platforms";

interface Discovery {
  platform: NativePreviewPlatform;
  targets?: ReadonlySet<NativePreviewTarget>;
}
const NativePreviewDiscovery = createContext<Discovery | undefined>(undefined);

export function NativePreviewRuntime({
  platform,
  children,
}: {
  platform: PreviewPlatform;
  children: ReactNode;
}) {
  const [report, setReport] = useState<Discovery>();
  useEffect(() => {
    setReport(undefined);
    if (platform === "web") return;
    const abort = new AbortController();
    const timeout = window.setTimeout(() => {
      abort.abort();
      setReport({ platform, targets: new Set() });
    }, 8_000);
    void (async () => {
      let available: NativePreviewTarget[] = [];
      try {
        const response = await fetch(`${nativePreviewPath}/status`, {
          cache: "no-store",
          signal: abort.signal,
        });
        // The static site's SPA fallback may return a successful HTML document.
        if (
          !response.ok ||
          !response.headers.get("content-type")?.startsWith("application/json")
        )
          return;
        const status = (await response.json()) as NativePreviewStatus | null;
        const targets = status?.platforms?.[platform];
        if (status?.version === nativePreviewVersion && Array.isArray(targets)) {
          available = nativePreviewTargetsFor(platform).filter((target) =>
            targets.includes(target),
          );
        }
      } catch {
        // A failed discovery keeps native unavailable; never fall back to Web.
      } finally {
        window.clearTimeout(timeout);
        if (!abort.signal.aborted)
          setReport({ platform, targets: new Set(available) });
      }
    })();
    return () => {
      window.clearTimeout(timeout);
      abort.abort();
    };
  }, [platform]);
  const discovery =
    platform === "web"
      ? undefined
      : report?.platform === platform
        ? report
        : { platform };
  return (
    <NativePreviewDiscovery.Provider value={discovery}>
      {children}
    </NativePreviewDiscovery.Provider>
  );
}

export function useNativePreviewAvailability(
  platform: PreviewPlatform,
  target: NativePreviewTarget,
): "checking" | "available" | "unavailable" {
  const discovery = useContext(NativePreviewDiscovery);
  if (!discovery || discovery.platform !== platform) return "unavailable";
  if (!discovery.targets) return "checking";
  return discovery.targets.has(target) ? "available" : "unavailable";
}
