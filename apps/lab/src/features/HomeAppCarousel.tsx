import { Carousel, type CarouselItem } from "@selfui/core";
import { ArrowUpRight } from "lucide-react";
import {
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
  const [activeId, setActiveId] = useState(SLIDES[0].id);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeIndex = Math.max(
    0,
    SLIDES.findIndex((item) => item.id === activeId),
  );
  const slide = SLIDES[activeIndex] ?? SLIDES[0];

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

  const items: CarouselItem[] = SLIDES.map((item) => {
    const isActive = item.id === slide.id;
    return {
      id: item.id,
      label: item.label,
      content: (
        <iframe
          className="selfui-home-carousel-iframe"
          src={previewFrameSrc(item.preview)}
          title={item.title}
          style={frameStyle}
          tabIndex={isActive ? 0 : -1}
        />
      ),
    };
  });

  return (
    <Carousel
      className="selfui-home-specimen"
      label="应用效果轮播"
      controlsLabel="切换应用示例"
      previousLabel="上一个应用"
      nextLabel="下一个应用"
      items={items}
      activeId={slide.id}
      onActiveIdChange={setActiveId}
      autoPlayMs={AUTO_PLAY_MS}
      keepMounted
      stageRef={stageRef}
      stageClassName="selfui-home-carousel-stage"
      header={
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
      }
      footer={
        <div className="selfui-home-carousel-foot">
          <code>{slide.importStatement}</code>
          <span>
            {activeIndex + 1} / {SLIDES.length}
          </span>
        </div>
      }
    />
  );
}
