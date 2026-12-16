import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  nativeFixtureFor,
  nativePreviewManifestPath,
  nativePreviewManifestSchema,
  parseNativePreviewManifest,
  type NativePlatformManifest,
  type NativePreviewFixture,
  type NativePreviewManifest,
  type NativePreviewTarget,
  type NativeSnapshotVariant,
} from "../../docs/native-preview-protocol";
import type {
  NativePreviewPlatform,
  PreviewPlatform,
} from "../../docs/preview-platforms";

interface ManifestState {
  manifest?: NativePreviewManifest;
}

const NativePreviewContext = createContext<ManifestState | undefined>(undefined);

const emptyManifest: NativePreviewManifest = {
  schema: nativePreviewManifestSchema,
  platforms: {},
};

export function NativePreviewRuntime({
  platform,
  manifest: providedManifest,
  children,
}: {
  platform: PreviewPlatform;
  manifest?: NativePreviewManifest;
  children: ReactNode;
}) {
  const [loaded, setLoaded] = useState<NativePreviewManifest | undefined>(
    providedManifest,
  );

  useEffect(() => {
    if (providedManifest) {
      setLoaded(providedManifest);
      return;
    }
    if (platform === "web" || loaded) return;

    const abort = new AbortController();
    const timeout = window.setTimeout(() => {
      abort.abort();
      setLoaded(emptyManifest);
    }, 8_000);

    void (async () => {
      let resolved: NativePreviewManifest = emptyManifest;
      try {
        const response = await fetch(nativePreviewManifestPath, {
          cache: "no-cache",
          signal: abort.signal,
        });
        if (
          response.ok &&
          response.headers.get("content-type")?.includes("application/json")
        ) {
          const parsed = parseNativePreviewManifest(await response.json());
          if (parsed) resolved = parsed;
        }
      } catch {
        // Missing or unreadable manifest leaves snapshots unavailable without breaking Web docs.
      } finally {
        window.clearTimeout(timeout);
        if (!abort.signal.aborted) setLoaded(resolved);
      }
    })();

    return () => {
      window.clearTimeout(timeout);
      abort.abort();
    };
  }, [platform, providedManifest, loaded]);

  const state: ManifestState | undefined =
    platform === "web" ? undefined : { manifest: providedManifest ?? loaded };

  return (
    <NativePreviewContext.Provider value={state}>
      {children}
    </NativePreviewContext.Provider>
  );
}

export interface NativeFixturePreviewState {
  status: "checking" | "ready" | "unavailable";
  fixture?: NativePreviewFixture;
  variants: readonly NativeSnapshotVariant[];
  platformManifest?: NativePlatformManifest;
}

export function useNativeFixturePreview(
  platform: PreviewPlatform,
  target: NativePreviewTarget,
): NativeFixturePreviewState {
  const context = useContext(NativePreviewContext);
  if (platform === "web") {
    return { status: "unavailable", variants: [] };
  }
  const fixture = nativeFixtureFor(target, platform);
  if (!fixture) {
    return { status: "unavailable", variants: [] };
  }
  if (!context || !context.manifest) {
    return { status: "checking", fixture, variants: [] };
  }
  const platformManifest = context.manifest.platforms[platform];
  const variants = platformManifest?.fixtures[fixture] ?? [];
  return {
    status: variants.length > 0 ? "ready" : "unavailable",
    fixture,
    variants,
    platformManifest,
  };
}
