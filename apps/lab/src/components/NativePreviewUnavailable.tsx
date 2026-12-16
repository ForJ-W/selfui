import { Badge, EmptyState } from "@selfui/core";
import { Download, MonitorSmartphone } from "lucide-react";
import type { NativeShowcaseDownload } from "../docs/native-preview-protocol";
import {
  previewPlatforms,
  type NativePreviewPlatform,
} from "../docs/preview-platforms";

/** Static snapshot availability is independent from native SDK source coverage. */
export default function NativePreviewUnavailable({
  platform,
  compact = false,
  registered = false,
  download,
}: {
  platform: NativePreviewPlatform;
  compact?: boolean;
  registered?: boolean;
  download?: NativeShowcaseDownload;
}) {
  const { label, toolkit } = previewPlatforms[platform];
  const status = registered ? "待导出快照" : "未接入";
  if (compact) {
    return (
      <div className="docs-native-availability">
        <span>{label} 原生快照</span>
        <Badge tone="neutral">{status}</Badge>
      </div>
    );
  }
  return (
    <div className="docs-native-unavailable">
      <EmptyState
        size="small"
        icon={<MonitorSmartphone aria-hidden="true" />}
        title={
          registered
            ? `${label} 原生快照待生成`
            : `${label} 原生预览未接入`
        }
        description={`${toolkit} · ${
          registered
            ? "已注册原生示例，等待在目标系统运行批量导出；可切换到「代码」查看原生调用方式，或构建/下载原生 Showcase 应用体验。"
            : "此条目为 Web 专用能力或尚未注册独立的原生示例。"
        }`}
        action={
          download?.href ? (
            <a
              className="ui-button ui-button-secondary ui-button-small"
              href={download.href}
              download
            >
              <Download aria-hidden="true" />
              下载 {download.label}
            </a>
          ) : undefined
        }
      />
    </div>
  );
}
