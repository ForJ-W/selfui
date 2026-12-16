import { Badge } from "@selfui/core";
import {
  resolveNativeSnapshotUrl,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../../docs/preview-platforms";
import NativePreviewUnavailable from "../NativePreviewUnavailable";
import NativeSnapshotPreview from "./NativeSnapshotPreview";
import { useNativeFixturePreview } from "./runtime";

export default function NativeExamplePreview({
  platform,
  target,
  compact = false,
}: {
  platform: NativePreviewPlatform;
  target: NativePreviewTarget;
  compact?: boolean;
}) {
  const { status, fixture, variants, platformManifest } =
    useNativeFixturePreview(platform, target);
  const { label } = previewPlatforms[platform];

  if (fixture && status === "checking") {
    return compact ? (
      <div className="docs-native-availability">
        <span>{label} 原生快照</span>
        <Badge tone="neutral">加载中</Badge>
      </div>
    ) : (
      <div className="lab-native-preview-notice">
        <p role="status">正在加载原生快照…</p>
      </div>
    );
  }

  if (!fixture || status !== "ready") {
    return (
      <NativePreviewUnavailable
        platform={platform}
        compact={compact}
        registered={!!fixture}
        download={platformManifest?.download}
      />
    );
  }

  if (compact) {
    const thumb =
      variants.find((variant) => variant.theme === "light") ?? variants[0];
    return (
      <div
        className="docs-native-card-preview"
        aria-label={`${label} 原生实机快照`}
      >
        <img
          className="docs-native-card-thumb"
          src={resolveNativeSnapshotUrl(thumb.src)}
          width={thumb.width}
          height={thumb.height}
          alt={`${label} ${fixture} 原生实机渲染快照`}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <NativeSnapshotPreview
      key={`${platform}/${target}`}
      platform={platform}
      fixture={fixture}
      variants={variants}
      platformManifest={platformManifest}
    />
  );
}
