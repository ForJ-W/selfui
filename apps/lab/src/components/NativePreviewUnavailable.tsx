import { Badge, EmptyState } from "@selfui/core";
import { MonitorSmartphone } from "lucide-react";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../docs/preview-platforms";

/** Live preview availability is separate from the SDK's implementation status. */
export default function NativePreviewUnavailable({
  platform,
  compact = false,
  registered = false,
}: {
  platform: NativePreviewPlatform;
  compact?: boolean;
  registered?: boolean;
}) {
  const { label, toolkit } = previewPlatforms[platform];
  const status = registered ? "暂不可用" : "未接入";
  if (compact) {
    return (
      <div className="docs-native-availability">
        <span>{label} 原生预览</span>
        <Badge tone="neutral">{status}</Badge>
      </div>
    );
  }
  return (
    <div className="docs-native-unavailable">
      <EmptyState
        size="small"
        icon={<MonitorSmartphone aria-hidden="true" />}
        title={`${label} 原生预览${status}`}
        description={`${toolkit} · ${registered ? "已注册原生示例，但当前站点没有可用的会话或尚未开放此入口。" : "此页面尚未实现独立的原生预览场景。"}`}
      />
    </div>
  );
}
