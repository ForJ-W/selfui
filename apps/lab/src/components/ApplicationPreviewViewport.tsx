import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { SegmentedControl } from "@selfui/core";
import {
  readPreviewScrollMessage,
  scrollPreviewAncestor,
} from "../applications/preview-scroll";
import { Expand, Monitor, Smartphone, Tablet } from "lucide-react";
import "./application-preview-viewport.css";

const devices = {
  adaptive: { label: "自适应", icon: Expand, viewport: null },
  desktop: {
    label: "桌面",
    icon: Monitor,
    viewport: { width: 1440, height: 900 },
  },
  tablet: {
    label: "平板",
    icon: Tablet,
    viewport: { width: 768, height: 1024 },
  },
  phone: {
    label: "手机",
    icon: Smartphone,
    viewport: { width: 390, height: 844 },
  },
} as const;
type Device = keyof typeof devices;
const options = Object.entries(devices).map(
  ([value, { label, icon: Icon }]) => ({
    value,
    label: (
      <>
        <Icon aria-hidden="true" />
        {label}
      </>
    ),
  }),
);

/** Lab host chrome. Only the display scales; the demo owns a real CSS viewport. */
export default function ApplicationPreviewViewport({
  src,
  title,
  frameRef,
  controls,
}: {
  src: string;
  title: string;
  frameRef?: Ref<HTMLIFrameElement>;
  controls?: ReactNode;
}) {
  const [device, setDevice] = useState<Device>("adaptive");
  const [available, setAvailable] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      // Leaving the preview tab hides the stage; don't collapse its viewport.
      if (width > 0) setAvailable(width);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [device]);

  useEffect(() => {
    const frame = stage.current?.querySelector<HTMLIFrameElement>("iframe");
    if (!frame) return;
    const receiveScroll = (event: MessageEvent) => {
      if (
        event.source !== frame.contentWindow ||
        event.origin !== window.location.origin
      )
        return;
      const delta = readPreviewScrollMessage(event.data);
      if (!delta) return;
      const scale =
        frame.offsetHeight > 0
          ? frame.getBoundingClientRect().height / frame.offsetHeight
          : 1;
      scrollPreviewAncestor(frame, delta.deltaX * scale, delta.deltaY * scale);
    };
    window.addEventListener("message", receiveScroll);
    return () => window.removeEventListener("message", receiveScroll);
  }, [src]);

  const viewport = devices[device].viewport;
  const scale =
    viewport && available ? Math.min(1, available / viewport.width) : 1;
  return (
    <section
      className="lab-preview-viewport"
      aria-label="应用预览"
      data-device={device}
    >
      <header className="lab-preview-viewport-toolbar">
        <div className="lab-preview-viewport-label">
          <strong>预览视口</strong>
          <small>
            {viewport
              ? `${viewport.width} × ${viewport.height} CSS px${scale < 1 ? ` · 显示 ${Math.floor(scale * 100)}%` : ""}`
              : "随可用空间变化"}
          </small>
        </div>
        <SegmentedControl
          className="lab-preview-device-options"
          size="small"
          label="预览设备"
          value={device}
          options={options}
          onValueChange={(value) => setDevice(value as Device)}
        />
      </header>
      {controls}
      <div className="lab-preview-viewport-stage">
        <div className="lab-preview-viewport-fit" ref={stage}>
          <div
            className="lab-preview-viewport-bounds"
            style={
              viewport
                ? {
                    width: viewport.width * scale,
                    height: viewport.height * scale,
                  }
                : undefined
            }
          >
            <iframe
              key={src}
              ref={frameRef}
              src={src}
              title={title}
              className="lab-preview-viewport-frame"
              style={
                viewport
                  ? { ...viewport, transform: `scale(${scale})` }
                  : undefined
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
