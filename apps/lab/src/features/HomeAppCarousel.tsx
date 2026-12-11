import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import {
  previewFrameSrc,
  type FeaturePreview,
} from "../applications/preview-request";
import { featureHref } from "../navigation";

type CarouselSlide = {
  id: string;
  preview: FeaturePreview;
  label: string;
  file: string;
  title: string;
  importStatement: string;
  href: string;
};

const SLIDES: readonly CarouselSlide[] = [
  {
    id: "chat",
    preview: "chat",
    label: "AI 对话",
    file: "ai-agent / chat.tsx",
    title: "应用预览：AI-Agent / Chat",
    importStatement:
      'import { ChatPage, ChatThread, ChatComposer } from "@selfui/application";',
    href: featureHref("ai-agent", "chat"),
  },
  {
    id: "sign-in",
    preview: "auth",
    label: "登录认证",
    file: "authentication / sign-in.tsx",
    title: "应用预览：Authentication / SignIn",
    importStatement:
      'import { AuthLayout, PasswordInput, Button } from "@selfui/auth";',
    href: featureHref("authentication", "sign-in"),
  },
  {
    id: "oidc",
    preview: "settings",
    label: "OIDC 设置",
    file: "authentication / settings.tsx",
    title: "应用预览：Authentication / Settings",
    importStatement: 'import { AuthenticationSettings } from "@selfui/auth";',
    href: featureHref("authentication", "settings"),
  },
  {
    id: "account",
    preview: "account",
    label: "账户中心",
    file: "account / settings.tsx",
    title: "应用预览：Account / Settings",
    importStatement: 'import { AccountSettings } from "@selfui/account";',
    href: featureHref("account", "settings"),
  },
];

const AUTO_PLAY_MS = 4500;
const DESKTOP_VIRTUAL_MIN_WIDTH = 1280;

export default function HomeAppCarousel({
  onOpenHref,
}: {
  onOpenHref: (href: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [mountedPreviews, setMountedPreviews] = useState<FeaturePreview[]>(() => [
    SLIDES[0].preview,
  ]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const slide = SLIDES[index] ?? SLIDES[0];
  const paused = hovered || focused;

  useEffect(() => {
    setMountedPreviews((current) =>
      current.includes(slide.preview) ? current : [...current, slide.preview],
    );
  }, [slide.preview]);

  useLayoutEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      setStageSize((current) =>
        current.width === width && current.height === height
          ? current
          : { width, height },
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, AUTO_PLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const step = (delta: number) =>
    setIndex((current) => (current + delta + SLIDES.length) % SLIDES.length);

  const handleOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onOpenHref(slide.href);
  };

  let frameStyle: CSSProperties = { width: "100%", height: "100%" };
  if (stageSize.width >= 600 && stageSize.height > 0) {
    const virtualWidth = Math.max(stageSize.width, DESKTOP_VIRTUAL_MIN_WIDTH);
    const scale = stageSize.width / virtualWidth;
    const virtualHeight = Math.ceil(stageSize.height / scale);
    frameStyle = {
      width: virtualWidth,
      height: virtualHeight,
      transform: `scale(${scale})`,
    };
  }

  return (
    <div
      className="selfui-home-specimen"
      role="region"
      aria-roledescription="carousel"
      aria-label="应用效果轮播"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        const container = event.currentTarget;
        const relatedInside = container.contains(
          event.relatedTarget as Node | null,
        );
        const iframeFocused =
          document.activeElement instanceof HTMLIFrameElement &&
          container.contains(document.activeElement);
        if (!relatedInside && !iframeFocused) {
          setFocused(false);
        }
      }}
    >
      <div className="selfui-home-specimen-toolbar">
        <span className="selfui-home-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <code>{slide.file}</code>
        <a
          className="selfui-home-specimen-link"
          href={slide.href}
          onClick={handleOpen}
        >
          查看示例
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>

      <div className="selfui-home-carousel-bar">
        <div
          className="selfui-home-carousel-tabs"
          role="group"
          aria-label="切换应用示例"
        >
          {SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`selfui-home-carousel-tab ${idx === index ? "is-active" : ""}`}
              aria-pressed={idx === index}
              onClick={() => setIndex(idx)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="selfui-home-carousel-arrows">
          <button
            type="button"
            className="selfui-home-carousel-arrow"
            aria-label="上一个应用"
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="selfui-home-carousel-arrow"
            aria-label="下一个应用"
            onClick={() => step(1)}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="selfui-home-specimen-preview selfui-home-carousel-stage"
      >
        {SLIDES.map((item, idx) => {
          if (!mountedPreviews.includes(item.preview)) return null;
          const isActive = idx === index;
          return (
            <div
              key={item.id}
              className={`selfui-home-carousel-frame-slot ${isActive ? "is-active" : ""}`}
              aria-hidden={!isActive}
            >
              <iframe
                className="selfui-home-carousel-iframe"
                src={previewFrameSrc(item.preview)}
                title={item.title}
                style={frameStyle}
                tabIndex={isActive ? 0 : -1}
              />
            </div>
          );
        })}
      </div>

      <div className="selfui-home-carousel-foot">
        <code>{slide.importStatement}</code>
        <span>
          {index + 1} / {SLIDES.length}
        </span>
      </div>
    </div>
  );
}
