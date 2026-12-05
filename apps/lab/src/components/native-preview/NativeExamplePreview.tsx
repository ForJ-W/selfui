import { Badge } from "@selfui/core";
import {
  nativeFixtureFor,
  type NativePreviewTarget,
} from "../../docs/native-preview-protocol";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../../docs/preview-platforms";
import NativePreviewUnavailable from "../NativePreviewUnavailable";
import NativeLivePreview from "./NativeLivePreview";
import { useNativePreviewAvailability } from "./runtime";

export default function NativeExamplePreview({
  platform,
  target,
  compact = false,
}: {
  platform: NativePreviewPlatform;
  target: NativePreviewTarget;
  compact?: boolean;
}) {
  const availability = useNativePreviewAvailability(platform, target);
  const fixture = nativeFixtureFor(target, platform);
  if (fixture && availability === "checking") {
    return compact ? (
      <div className="docs-native-availability">
        <span>{previewPlatforms[platform].label} 原生预览</span>
        <Badge tone="neutral">检查中</Badge>
      </div>
    ) : (
      <div className="lab-native-preview-notice">
        <p role="status">正在检查原生预览…</p>
      </div>
    );
  }
  if (!fixture || availability !== "available")
    return (
      <NativePreviewUnavailable
        platform={platform}
        compact={compact}
        registered={!!fixture}
      />
    );
  if (compact) {
    return (
      <div className="docs-native-availability">
        <span>{previewPlatforms[platform].label} 原生预览</span>
        <Badge tone="success">可在详情交互</Badge>
      </div>
    );
  }
  return (
    <NativeLivePreview
      key={`${platform}/${target}`}
      platform={platform}
      target={target}
      fixture={fixture}
    />
  );
}
