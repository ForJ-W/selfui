import { useEffect, useMemo, useState } from "react";
import { SegmentedControl } from "@selfui/core";
import {
  resolveNativeSnapshotUrl,
  type NativePlatformManifest,
  type NativePreviewFixture,
  type NativeSnapshotTheme,
  type NativeSnapshotVariant,
} from "../../docs/native-preview-protocol";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../../docs/preview-platforms";

const stateKeyOf = (id: string) => (id.startsWith("dark-") ? id.slice(5) : id);

export default function NativeSnapshotPreview({
  platform,
  fixture,
  variants,
  platformManifest,
}: {
  platform: NativePreviewPlatform;
  fixture: NativePreviewFixture;
  variants: readonly NativeSnapshotVariant[];
  platformManifest?: NativePlatformManifest;
}) {
  const { label } = previewPlatforms[platform];
  const hasLight = variants.some((variant) => variant.theme === "light");
  const hasDark = variants.some((variant) => variant.theme === "dark");
  const defaultTheme: NativeSnapshotTheme = hasLight ? "light" : "dark";
  const [theme, setTheme] = useState<NativeSnapshotTheme>(defaultTheme);

  useEffect(() => {
    setTheme(hasLight ? "light" : "dark");
  }, [platform, fixture, hasLight]);

  const themeVariants = useMemo(() => {
    const matched = variants.filter((variant) => variant.theme === theme);
    return matched.length ? matched : variants;
  }, [variants, theme]);

  const [selectedId, setSelectedId] = useState<string>(
    themeVariants[0]?.id ?? "default",
  );

  useEffect(() => {
    if (themeVariants.some((variant) => variant.id === selectedId)) return;
    const targetState = stateKeyOf(selectedId);
    const matched = themeVariants.find(
      (variant) => stateKeyOf(variant.id) === targetState,
    );
    setSelectedId(matched?.id ?? themeVariants[0]?.id ?? "default");
  }, [themeVariants, selectedId]);

  const targetState = stateKeyOf(selectedId);
  const active =
    themeVariants.find((variant) => variant.id === selectedId) ??
    themeVariants.find((variant) => stateKeyOf(variant.id) === targetState) ??
    themeVariants[0];

  const activeUrl = active ? resolveNativeSnapshotUrl(active.src) : "";
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const isLoaded = loadedUrl === activeUrl;

  useEffect(() => {
    if (typeof Image !== "function") return;
    for (const variant of variants) {
      const preloader = new Image();
      preloader.src = resolveNativeSnapshotUrl(variant.src);
    }
  }, [variants]);

  if (!active) return null;

  const themeLabel = active.theme === "dark" ? "深色" : "浅色";
  const isAgentFixture =
    fixture === "chat" ||
    fixture.startsWith("chat-") ||
    fixture === "sandbox-preview";
  const isMobileFrame =
    platform === "ios" && active.width <= 480 && active.height >= 560;

  return (
    <section
      className="lab-native-snapshot"
      aria-label={`${label} 原生实机渲染快照`}
      data-native-preview={fixture}
      data-snapshot-theme={active.theme}
    >
      <div
        className="lab-native-snapshot-stage"
        data-snapshot-platform={platform}
        data-snapshot-theme={active.theme}
        data-snapshot-agent={isAgentFixture ? "true" : undefined}
        data-snapshot-mobile-frame={isMobileFrame ? "true" : undefined}
      >
        <img
          key={activeUrl}
          ref={(node) => {
            if (node && node.complete && node.naturalWidth > 0 && loadedUrl !== activeUrl) {
              setLoadedUrl(activeUrl);
            }
          }}
          className="lab-native-snapshot-image"
          src={activeUrl}
          width={active.width}
          height={active.height}
          style={{
            width: active.width >= 1160 ? "100%" : `${active.width}px`,
            maxWidth: "100%",
            height: "auto",
            aspectRatio: `${active.width} / ${active.height}`,
          }}
          data-loaded={isLoaded ? "true" : "false"}
          onLoad={() => setLoadedUrl(activeUrl)}
          onError={() => setLoadedUrl(activeUrl)}
          alt={`${label} ${fixture} 原生实机渲染预览（${themeLabel} · ${active.label}）`}
        />
      </div>

      {((hasLight && hasDark) || themeVariants.length > 1) && (
        <div className="lab-native-snapshot-bar">
          <div className="lab-native-snapshot-controls">
            {hasLight && hasDark && (
              <SegmentedControl
                label="快照主题"
                size="small"
                value={active.theme}
                options={[
                  { value: "light", label: "浅色" },
                  { value: "dark", label: "深色" },
                ]}
                onValueChange={(value) => {
                  if (value === "light" || value === "dark") setTheme(value);
                }}
              />
            )}
            {themeVariants.length > 1 && (
              <SegmentedControl
                label="快照状态"
                size="small"
                value={active.id}
                options={themeVariants.map((variant) => ({
                  value: variant.id,
                  label: variant.label,
                }))}
                onValueChange={setSelectedId}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
