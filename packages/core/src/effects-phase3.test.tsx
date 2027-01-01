import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  CanvasItem,
  CanvasStage,
  ColorPalettePopover,
  MediaFrame,
  RichEditorShell,
} from "./index";

describe("SelfUI Phase-3 editor and canvas primitives", () => {
  it("renders RichEditorShell toolbar, body, bubble slot, and footer", () => {
    render(
      <RichEditorShell
        focused
        minHeight={180}
        toolbar={<Button size="small">粗体</Button>}
        bubbleSlot={<div>气泡菜单</div>}
        footer={<span>12 / 500</span>}
      >
        <p>正文内容</p>
      </RichEditorShell>,
    );
    expect(screen.getByRole("toolbar", { name: "编辑工具栏" })).toBeInTheDocument();
    expect(screen.getByText("正文内容")).toBeInTheDocument();
    expect(screen.getByText("气泡菜单")).toBeInTheDocument();
    expect(screen.getByText("12 / 500")).toBeInTheDocument();
    expect(document.querySelector(".ui-rich-editor-body-scroll")).toHaveAttribute(
      "data-ui-scroll-area",
      "",
    );
  });

  it("supports RichEditorShell fullscreen and subToolbar slots", () => {
    const { container } = render(
      <RichEditorShell
        fullscreen
        toolbar={<Button size="small">粗体</Button>}
        subToolbar={<div className="ui-editor-table-bar">表格操作</div>}
      >
        <p>全屏正文</p>
      </RichEditorShell>,
    );
    expect(container.querySelector(".ui-rich-editor")).toHaveAttribute(
      "data-fullscreen",
      "true",
    );
    const toolbar = screen.getByRole("toolbar", { name: "编辑工具栏" });
    const subToolbar = screen.getByText("表格操作");
    expect(toolbar.contains(subToolbar)).toBe(false);
    expect(toolbar.nextElementSibling).toBe(subToolbar);
  });

  it("splits toolbar into main and trailing slots when toolbarTrailing is provided", () => {
    render(
      <RichEditorShell
        toolbar={<Button size="small">粗体</Button>}
        toolbarTrailing={<Button size="small">切换到页面构建</Button>}
      >
        <p>正文</p>
      </RichEditorShell>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "编辑工具栏" });
    expect(toolbar).toHaveAttribute("data-has-trailing", "true");
    expect(toolbar.querySelector(".ui-rich-editor-toolbar-main")).toContainElement(
      screen.getByRole("button", { name: "粗体" }),
    );
    expect(toolbar.querySelector(".ui-rich-editor-toolbar-trailing")).toContainElement(
      screen.getByRole("button", { name: "切换到页面构建" }),
    );
  });

  it("hides RichEditorShell toolbar when readonly", () => {
    render(
      <RichEditorShell readonly toolbar={<Button size="small">粗体</Button>}>
        <p>只读</p>
      </RichEditorShell>,
    );
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("renders MediaFrame upload progress, error retry, and resize handles", () => {
    const onRetry = vi.fn();
    const { rerender, container } = render(
      <MediaFrame width={300} height={180} resizable selected uploading uploadProgress={45}>
        <img src="/demo.png" alt="媒体" />
      </MediaFrame>,
    );
    expect(screen.getByRole("progressbar", { name: "上传中" })).toHaveAttribute(
      "aria-valuenow",
      "45",
    );

    rerender(
      <MediaFrame width={300} height={180} resizable selected error="上传失败" onRetry={onRetry}>
        <img src="/demo.png" alt="媒体" />
      </MediaFrame>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("上传失败");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(container.querySelectorAll(".ui-media-frame-handle")).toHaveLength(6);

    rerender(
      <MediaFrame inline>
        <img src="/emoji.png" alt="行内" />
      </MediaFrame>,
    );
    expect(container.querySelector(".ui-media-frame-wrap")).toHaveAttribute(
      "data-inline",
      "true",
    );
    expect(container.querySelector(".ui-media-frame")).not.toHaveAttribute(
      "data-sized",
    );
  });

  it("selects preset color, custom hex, and clears in ColorPalettePopover", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <ColorPalettePopover
        trigger={<Button size="small">文字色</Button>}
        value="#dc2626"
        showIndicator
        onSelect={onSelect}
      />,
    );

    expect(container.querySelector(".ui-color-palette-trigger-wrap")).toBeInTheDocument();
    expect(container.querySelector(".ui-color-palette-indicator")).toHaveStyle({
      backgroundColor: "#dc2626",
    });

    fireEvent.click(screen.getByRole("button", { name: "文字色" }));
    expect(screen.getAllByRole("radio")).toHaveLength(56);
    const activeSwatch = screen.getByRole("radio", { name: "#dc2626" });
    expect(activeSwatch).toHaveAttribute("aria-checked", "true");
    expect(activeSwatch.querySelector("svg")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "#2563eb" }));
    expect(onSelect).toHaveBeenCalledWith("#2563eb");

    fireEvent.click(screen.getByRole("button", { name: "文字色" }));
    fireEvent.change(screen.getByLabelText("自定义色值"), {
      target: { value: "#112233" },
    });
    fireEvent.click(screen.getByRole("button", { name: "应用" }));
    expect(onSelect).toHaveBeenCalledWith("#112233");

    fireEvent.click(screen.getByRole("button", { name: "文字色" }));
    fireEvent.click(screen.getByRole("button", { name: "清除颜色" }));
    expect(onSelect).toHaveBeenCalledWith(null);
  });

  it("renders CanvasStage with guides, marquee, and selectable CanvasItem handles", () => {
    const onResizeHandlePointerDown = vi.fn();
    const { container } = render(
      <CanvasStage
        width={800}
        height={600}
        scale={0.75}
        showGrid
        guides={[{ axis: "x", position: 120 }]}
        marquee={{ x: 10, y: 20, width: 100, height: 80 }}
      >
        <CanvasItem
          id="sec-1"
          x={50}
          y={60}
          width={240}
          height={120}
          selected
          resizable
          onResizeHandlePointerDown={onResizeHandlePointerDown}
        >
          卡片
        </CanvasItem>
      </CanvasStage>,
    );

    expect(screen.getByRole("region", { name: "自由画布" })).toBeInTheDocument();
    expect(container.querySelector(".ui-canvas-viewport-scroll")).toHaveAttribute(
      "data-scroll-axis",
      "both",
    );
    expect(container.querySelectorAll(".ui-canvas-guide")).toHaveLength(1);
    expect(container.querySelector(".ui-canvas-marquee")).toBeInTheDocument();
    const handles = container.querySelectorAll(".ui-canvas-handle");
    expect(handles).toHaveLength(8);
    fireEvent.pointerDown(handles[0]!);
    expect(onResizeHandlePointerDown).toHaveBeenCalledWith("nw", expect.anything());
  });
});
