import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyAccentPalette,
  DanmakuStage,
  DropTrashZone,
  ImageCropperDialog,
  LongPressTrigger,
  resetAccentPalette,
  type DanmakuStageHandle,
} from "./index";

describe("SelfUI Phase-1 effects and interactions", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.documentElement.dataset.mode = "light";
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAccentPalette();
    delete document.documentElement.dataset.mode;
    delete document.documentElement.dataset.theme;
  });

  it("distinguishes short click from long press in LongPressTrigger", () => {
    const onClick = vi.fn();
    const onLongPress = vi.fn();
    render(
      <LongPressTrigger duration={400} onClick={onClick} onLongPress={onLongPress}>
        <span>按压目标</span>
      </LongPressTrigger>,
    );
    const target = screen.getByText("按压目标");
    fireEvent.pointerDown(target);
    act(() => {
      vi.advanceTimersByTime(150);
    });
    fireEvent.pointerUp(target);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onLongPress).not.toHaveBeenCalled();

    fireEvent.pointerDown(target);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    fireEvent.pointerUp(target);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders DropTrashZone only when visible and updates active label", () => {
    const { rerender } = render(<DropTrashZone visible={false} active={false} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();

    rerender(<DropTrashZone visible active={false} />);
    expect(screen.getByText("拖拽到此处删除")).toBeInTheDocument();

    rerender(<DropTrashZone visible active />);
    expect(screen.getByText("释放删除")).toBeInTheDocument();
  });

  it("spawns and controls items in DanmakuStage via handle", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    render(
      <DanmakuStage
        ref={ref}
        items={["第一条弹幕", "第二条弹幕"]}
        debounce={100}
        autoplay
      />,
    );
    expect(ref.current?.getPlayState()).toBe("playing");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByText("第一条弹幕")).toBeInTheDocument();

    act(() => {
      ref.current?.pause();
    });
    expect(ref.current?.getPlayState()).toBe("paused");

    act(() => {
      ref.current?.push("即时弹幕");
    });
    const pushed = screen.getByText("即时弹幕");
    expect(pushed).toBeInTheDocument();

    act(() => {
      ref.current?.stop();
    });
    expect(ref.current?.getPlayState()).toBe("stopped");
  });

  it("ignores child animationEnd events inside DanmakuStage items", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    render(
      <DanmakuStage
        ref={ref}
        items={[]}
        autoplay={false}
        renderItem={(item) => <span className="child-anim">{item}</span>}
      />,
    );
    act(() => {
      ref.current?.push("子动画测试");
    });
    const child = screen.getByText("子动画测试");
    const item = child.closest(".ui-danmaku-item")!;
    const animEndEvent = "AnimationEvent" in window ? "animationend" : "webkitAnimationEnd";
    fireEvent(child, new Event(animEndEvent, { bubbles: true }));
    expect(screen.getByText("子动画测试")).toBeInTheDocument();
    fireEvent(item, new Event(animEndEvent, { bubbles: true }));
    expect(screen.queryByText("子动画测试")).not.toBeInTheDocument();
  });

  it("defers DanmakuStage spawning without skipping items when all channels are busy", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    render(
      <DanmakuStage
        ref={ref}
        items={["一", "二", "三"]}
        channels={1}
        debounce={100}
        speeds={200}
        autoplay
      />,
    );
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText("一")).toBeInTheDocument();
    expect(screen.queryByText("二")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.queryByText("二")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.getByText("二")).toBeInTheDocument();
    expect(screen.queryByText("三")).not.toBeInTheDocument();
  });

  it("snapshots startX for DanmakuStage duration calculations and ignores zero-size measurements", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    const { container } = render(
      <DanmakuStage
        ref={ref}
        items={[]}
        speeds={200}
        autoplay={false}
        renderItem={(item) => <span>{item}</span>}
      />,
    );
    const stage = container.querySelector(".ui-danmaku-stage") as HTMLElement;
    let width = 1000;
    let height = 400;
    Object.defineProperty(stage, "clientWidth", { get: () => width });
    Object.defineProperty(stage, "clientHeight", { get: () => height });

    act(() => {
      ref.current?.resize();
    });
    act(() => {
      ref.current?.push("稳态弹幕");
    });
    const item = screen.getByText("稳态弹幕").closest(".ui-danmaku-item") as HTMLElement;
    expect(item.style.getPropertyValue("--dm-start-x")).toBe("1000px");
    const initialDuration = item.style.getPropertyValue("--dm-duration");

    width = 0;
    height = 0;
    act(() => {
      ref.current?.resize();
    });
    act(() => {
      ref.current?.push("零尺寸后");
    });
    const second = screen.getByText("零尺寸后").closest(".ui-danmaku-item") as HTMLElement;
    expect(second.style.getPropertyValue("--dm-start-x")).toBe("1000px");

    width = 400;
    height = 300;
    act(() => {
      ref.current?.resize();
    });
    expect(item.style.getPropertyValue("--dm-start-x")).toBe("1000px");
    expect(item.style.getPropertyValue("--dm-duration")).toBe(initialDuration);
  });

  it("shifts channel cooldown across pause and resume in DanmakuStage", () => {
    const ref = createRef<DanmakuStageHandle<string>>();
    render(
      <DanmakuStage
        ref={ref}
        items={["暂停前弹幕", "恢复后弹幕"]}
        channels={1}
        debounce={100}
        speeds={200}
        autoplay
      />,
    );
    // Spawns first item at t=100; at default width=800, speed=100, estimatedItemWidth=260 => cooldown=3400 (readyAt=3500).
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText("暂停前弹幕")).toBeInTheDocument();
    expect(screen.queryByText("恢复后弹幕")).not.toBeInTheDocument();

    // Pause after 1000ms (2400ms cooldown remaining) and stay paused for 5000ms.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      ref.current?.pause();
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => {
      ref.current?.play();
    });

    // Shifted cooldown should still block immediate spawning after resume (2400ms remaining).
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("恢复后弹幕")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(screen.queryByText("恢复后弹幕")).not.toBeInTheDocument();

    // Once the shifted remaining cooldown elapses (200ms more => 2400ms after resume), it spawns.
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByText("恢复后弹幕")).toBeInTheDocument();
  });

  it("blocks DanmakuStage spawning while the previous item right edge is inside the stage gap", () => {
    let lastItemRight = 790;
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains("ui-danmaku-stage")) {
          return {
            x: 0,
            y: 0,
            left: 0,
            top: 0,
            right: 800,
            bottom: 320,
            width: 800,
            height: 320,
            toJSON: () => ({}),
          } as DOMRect;
        }
        if (this.classList.contains("ui-danmaku-item")) {
          return {
            x: lastItemRight - 200,
            y: 4,
            left: lastItemRight - 200,
            top: 4,
            right: lastItemRight,
            bottom: 44,
            width: 200,
            height: 40,
            toJSON: () => ({}),
          } as DOMRect;
        }
        return {
          x: 0,
          y: 0,
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          toJSON: () => ({}),
        } as DOMRect;
      });

    try {
      const ref = createRef<DanmakuStageHandle<string>>();
      render(
        <DanmakuStage
          ref={ref}
          items={["占位弹幕", "后续弹幕"]}
          channels={1}
          debounce={100}
          speeds={200}
          right={60}
          autoplay
        />,
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(screen.getByText("占位弹幕")).toBeInTheDocument();
      expect(screen.queryByText("后续弹幕")).not.toBeInTheDocument();

      // Advance well past the cooldown; right edge (790) > stage.right - gap (800 - 60 = 740) still blocks.
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(screen.queryByText("后续弹幕")).not.toBeInTheDocument();

      // Once the previous item clears the gap, spawning proceeds on the next tick.
      lastItemRight = 740;
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(screen.getByText("后续弹幕")).toBeInTheDocument();
    } finally {
      rectSpy.mockRestore();
    }
  });

  it("opens ImageCropperDialog with controls and keeps confirm disabled without loaded image", () => {
    render(
      <ImageCropperDialog
        open
        onOpenChange={vi.fn()}
        file={null}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByText("裁剪图片")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "保存并上传" })).toBeDisabled();
  });

  it("applies and resets dynamic accent tokens", () => {
    expect(applyAccentPalette("#2563eb", { dark: false })).toBe(true);
    expect(document.documentElement.style.getPropertyValue("--accent")).toBe("#2563eb");
    expect(document.documentElement.style.getPropertyValue("--accent-alpha-20")).toBe(
      "rgba(37, 99, 235, 0.2)",
    );
    expect(applyAccentPalette("invalid")).toBe(false);

    resetAccentPalette();
    expect(document.documentElement.style.getPropertyValue("--accent")).toBe("");
  });
});
