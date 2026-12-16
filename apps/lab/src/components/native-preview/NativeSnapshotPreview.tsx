import { useEffect, useMemo, useState } from "react";
import { Badge, SegmentedControl } from "@selfui/core";
import { Download, MonitorSmartphone } from "lucide-react";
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
  const { label, toolkit } = previewPlatforms[platform];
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
    if (!themeVariants.some((variant) => variant.id === selectedId)) {
      setSelectedId(themeVariants[0]?.id ?? "default");
    }
  }, [themeVariants, selectedId]);

  const active =
    themeVariants.find((variant) => variant.id === selectedId) ??
    themeVariants[0];

  if (!active) return null;

  const download = platformManifest?.download;
  const themeLabel = active.theme === "dark" ? "深色" : "浅色";

  return (
    <section
      className="lab-native-snapshot"
      aria-label={`${label} 原生实机渲染快照`}
      data-native-preview={fixture}
      data-snapshot-theme={active.theme}
    >
      <div className="lab-native-snapshot-bar">
        <div className="lab-native-snapshot-meta">
          <Badge tone="info">
            实机渲染 · {platformManifest?.toolkit ?? toolkit}
          </Badge>
          {platformManifest?.version && (
            <Badge tone="neutral">v{platformManifest.version}</Badge>
          )}
        </div>
        {(hasLight && hasDark) || themeVariants.length > 1 ? (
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
        ) : null}
      </div>

      <div
        className="lab-native-snapshot-stage"
        data-snapshot-theme={active.theme}
      >
        <img
          className="lab-native-snapshot-image"
          src={resolveNativeSnapshotUrl(active.src)}
          width={active.width}
          height={active.height}
          alt={`${label} ${fixture} 原生实机渲染预览（${themeLabel} · ${active.label}）`}
          loading="lazy"
        />
      </div>

      <div className="lab-native-showcase-bar">
        <div className="lab-native-showcase-copy">
          <MonitorSmartphone aria-hidden="true" />
          <div>
            <strong>
              离线实机渲染快照，无远端设备依赖
            </strong>
            <span>
              {download
                ? `${download.requirements}${download.note ? ` · ${download.note}` : ""}`
                : "如需体验真实输入与完整原生交互，请在本机运行或下载对应平台的 Showcase 应用。"}
            </span>
          </div>
        </div>
        {download?.href ? (
          <a
            className="ui-button ui-button-secondary ui-button-small lab-native-showcase-download"
            href={download.href}
            download
          >
            <Download aria-hidden="true" />
            下载 {download.label}
          </a>
        ) : (
          <Badge tone="neutral">
            {download ? `${download.format} · 本地可构建` : "支持本地构建 Showcase"}
          </Badge>
        )}
      </div>
    </section>
  );
}
