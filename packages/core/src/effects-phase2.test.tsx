import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AccentSwatchPicker,
  ContentCard,
  DanmakuStage,
  type DanmakuStageHandle,
  imagePreview,
  ImagePreviewProvider,
  MasonryGrid,
  ThemeSceneToggle,
} from "./index";

describe("SelfUI Phase-2 primitives", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("toggles ThemeSceneToggle state and accessible label", () => {
    const onToggle = vi.fn();
    const { rerender } = render(<ThemeSceneToggle dark={false} onToggle={onToggle} />);
    const btn = screen.getByRole("button", { name: "切换深色模式" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(<ThemeSceneToggle dark onToggle={onToggle} />);
    expect(screen.getByRole("button", { name: "切换浅色模式" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("selects swatches in AccentSwatchPicker", () => {
    const onValueChange = vi.fn();
    render(
      <AccentSwatchPicker
        value="blue"
        onValueChange={onValueChange}
        options={[
          { value: "blue", label: "蓝色", color: "#06b6d4" },
          { value: "green", label: "绿色", color: "#10b981" },
        ]}
      />,
    );
    expect(screen.getByRole("radio", { name: "蓝色" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "绿色" }));
    expect(onValueChange).toHaveBeenCalledWith("green");
  });

  it("opens ImagePreviewProvider lightbox, navigates, zooms, rotates, and revokes blob URLs", () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:preview-1");
    URL.revokeObjectURL = vi.fn();
    const onClose = vi.fn();

    render(
      <ImagePreviewProvider>
        <div>app</div>
      </ImagePreviewProvider>,
    );

    act(() => {
      imagePreview.open({
        title: "图库",
        items: [
          { blob: new Blob(["a"], { type: "image/png" }), alt: "图片一" },
          { src: "https://example.com/2.png", alt: "图片二" },
        ],
        onClose,
      });
    });

    expect(screen.getByRole("img", { name: "图片一" })).toHaveAttribute("src", "blob:preview-1");
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "放大" }));
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "向右旋转" }));
    expect(screen.getByRole("img", { name: "图片一" })).toHaveStyle({
      transform: "scale(1.25) rotate(90deg)",
    });

    fireEvent.click(screen.getByRole("button", { name: "重置缩放" }));
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "图片一" })).toHaveStyle({
      transform: "scale(1) rotate(0deg)",
    });

    fireEvent.click(screen.getByRole("button", { name: "放大" }));
    expect(screen.getByText("125%")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "0" });
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByRole("img", { name: "图片二" })).toBeInTheDocument();
    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "关闭预览" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview-1");

    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
  });

  it("bounds ImagePreviewProvider zoom controls and pans zoomed images via pointer drag", () => {
    render(
      <ImagePreviewProvider>
        <div>app</div>
      </ImagePreviewProvider>,
    );

    act(() => {
      imagePreview.open({
        title: "缩放测试",
        items: [{ src: "https://example.com/pan.png", alt: "缩放图" }],
      });
    });

    const zoomOutBtn = screen.getByRole("button", { name: "缩小" });
    const zoomInBtn = screen.getByRole("button", { name: "放大" });
    const img = screen.getByRole("img", { name: "缩放图" });

    fireEvent.click(zoomOutBtn);
    fireEvent.click(zoomOutBtn);
    expect(zoomOutBtn).toBeDisabled();
    expect(screen.getByText("50%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "重置缩放" }));
    for (let i = 0; i < 12; i += 1) {
      fireEvent.click(zoomInBtn);
    }
    expect(zoomInBtn).toBeDisabled();
    expect(screen.getByText("400%")).toBeInTheDocument();

    const wheelEvent = new WheelEvent("wheel", {
      deltaY: 100,
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      img.parentElement!.dispatchEvent(wheelEvent);
    });
    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(screen.getByText("375%")).toBeInTheDocument();

    fireEvent.pointerDown(img, { pointerId: 1, button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(img, { pointerId: 1, clientX: 140, clientY: 125 });
    fireEvent.pointerUp(img, { pointerId: 1 });
    expect(img).toHaveStyle({
      transform: "translate3d(40px, 25px, 0) scale(3.75) rotate(0deg)",
    });
  });

  it("advances DanmakuStage indexRef on insert and lets imperative pause override controlled paused", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    const { container } = render(
      <DanmakuStage
        ref={ref}
        items={["initial-1"]}
        paused={false}
        debounce={80}
        channels={3}
        renderItem={(item) => <span>{item}</span>}
      />,
    );

    act(() => {
      ref.current?.insert("live-ws");
    });
    expect(screen.getAllByText("live-ws")).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(240);
    });
    expect(screen.getAllByText("live-ws")).toHaveLength(1);
    expect(screen.getByText("initial-1")).toBeInTheDocument();

    act(() => {
      ref.current?.pause();
    });
    expect(ref.current?.getPlayState()).toBe("paused");
    expect(container.querySelector(".ui-danmaku-layer")).toHaveAttribute(
      "data-paused",
      "true",
    );

    act(() => {
      ref.current?.play();
    });
    expect(ref.current?.getPlayState()).toBe("playing");
    expect(container.querySelector(".ui-danmaku-layer")).toHaveAttribute(
      "data-paused",
      "false",
    );
  });

  it("distributes MasonryGrid columns, preserves card DOM identity on append, and handles ContentCard pin & drag states", () => {
    const onPinToggle = vi.fn();
    const { container, rerender } = render(
      <MasonryGrid columns={2}>
        <ContentCard
          key="card-1"
          itemId="1"
          tintIndex={2}
          pinned
          onPinToggle={onPinToggle}
          dragState="dragging"
          dragOffset={{ x: 10, y: 20 }}
          header={<span>标题</span>}
        >
          内容 1
        </ContentCard>
        <ContentCard key="card-2" itemId="2" tintIndex={3}>内容 2</ContentCard>
      </MasonryGrid>,
    );
    expect(container.querySelectorAll(".ui-masonry-column")).toHaveLength(2);
    const firstCard = container.querySelector("[data-item-id='1']");
    const secondCard = container.querySelector("[data-item-id='2']");
    expect(firstCard).toHaveStyle({
      transform: "translate3d(10px, 20px, 0)",
    });
    rerender(
      <MasonryGrid columns={2}>
        <ContentCard
          key="card-1"
          itemId="1"
          tintIndex={2}
          pinned
          onPinToggle={onPinToggle}
          dragState="dragging"
          dragOffset={{ x: 10, y: 20 }}
          header={<span>标题</span>}
        >
          内容 1
        </ContentCard>
        <ContentCard key="card-2" itemId="2" tintIndex={3}>内容 2</ContentCard>
        <ContentCard key="card-3" itemId="3" tintIndex={4}>内容 3</ContentCard>
      </MasonryGrid>,
    );
    expect(container.querySelector("[data-item-id='1']")).toBe(firstCard);
    expect(container.querySelector("[data-item-id='2']")).toBe(secondCard);
    expect(container.querySelector("[data-item-id='3']")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "取消固定" }));
    expect(onPinToggle).toHaveBeenCalledTimes(1);
  });
});
