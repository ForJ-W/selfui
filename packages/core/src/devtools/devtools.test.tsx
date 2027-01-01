import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ConfirmDialog } from "../index";
import {
  SelfUIInspector,
  analyzeLayoutXRay,
  formatAIPatchBrief,
  formatCssPatch,
  formatTokensJsonPatch,
  openSelfUIInspector,
  parseInspectorStateJson,
  startSelfUIElementPick,
  toggleSelfUIInspector,
  type InspectorTokenState,
} from "./index";

function resetRootAttributesAndStyles() {
  const root = document.documentElement;
  root.removeAttribute("data-mode");
  root.removeAttribute("data-density");
  root.removeAttribute("data-motion");
  root.removeAttribute("style");
}

function mockRect(
  element: HTMLElement,
  rect: { top: number; left: number; width: number; height: number },
) {
  Object.defineProperty(element, "getBoundingClientRect", {
    configurable: true,
    value: () => ({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      x: rect.left,
      y: rect.top,
      toJSON: () => rect,
    }),
  });
}

beforeEach(() => {
  resetRootAttributesAndStyles();
});

describe("SelfUIInspector", () => {
  it("renders a single closed floating button without headings/landmarks and toggles drawer or pick mode", () => {
    render(<SelfUIInspector />);

    const trigger = screen.getByRole("button", { name: "样式检查" });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-pressed", "false");
    expect(trigger).toHaveClass("sf-devtools-bar");
    expect(trigger.querySelector("svg.lucide-crosshair")).toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();

    const wrapper = trigger.closest('[data-sf-devtools="true"]');
    expect(wrapper).toHaveClass("sf-devtools-root");
    expect(wrapper?.querySelectorAll("button")).toHaveLength(1);
    expect(wrapper?.querySelector(".sf-devtools-bar-divider")).toBeNull();
    expect(wrapper?.querySelector("h1, h2, h3, h4, h5, h6, main, nav")).toBeNull();

    // Right-click enters direct element pick; clicking again exits without opening drawer.
    fireEvent.contextMenu(trigger);
    expect(trigger).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();

    // Alt+Click also toggles direct element pick.
    fireEvent.click(trigger, { altKey: true });
    expect(trigger).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-pressed", "false");

    // Normal click opens drawer.
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();

    // Close with Escape
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "样式检查" })).toBeInTheDocument();

    // Open with Alt+Shift+I
    fireEvent.keyDown(window, { key: "I", code: "KeyI", altKey: true, shiftKey: true });
    expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();
  });

  it("supports openSelfUIInspector, toggleSelfUIInspector, and startSelfUIElementPick command helpers", () => {
    render(
      <div>
        <button
          type="button"
          data-sf-component="button"
          data-size="sm"
          className="ui-btn"
        >
          操作按钮
        </button>
        <SelfUIInspector />
      </div>,
    );

    const targetButton = screen.getByRole("button", { name: "操作按钮" });
    mockRect(targetButton, { top: 10, left: 20, width: 72, height: 30 });

    act(() => {
      openSelfUIInspector();
    });
    expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();

    act(() => {
      toggleSelfUIInspector();
    });
    expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();

    // Start pick from closed mini-bar: drawer stays closed while picking,
    // then opens automatically to the 元素 tab after selecting a target element.
    act(() => {
      startSelfUIElementPick();
    });
    expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "样式检查" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(targetButton);
    expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "元素" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText(/当前元素：按钮 Button/)).toBeInTheDocument();
  });

  it("does not stomp host documentElement attributes on passive mount", () => {
    const root = document.documentElement;
    root.setAttribute("data-mode", "dark");
    root.setAttribute("data-density", "compact");
    root.setAttribute("data-motion", "calm");

    const { rerender } = render(<SelfUIInspector />);
    expect(root.getAttribute("data-mode")).toBe("dark");
    expect(root.getAttribute("data-density")).toBe("compact");
    expect(root.getAttribute("data-motion")).toBe("calm");

    // Even after opening passively, host attributes stay untouched.
    rerender(<SelfUIInspector defaultOpen />);
    fireEvent.keyDown(window, { key: "I", code: "KeyI", altKey: true, shiftKey: true });
    expect(root.getAttribute("data-mode")).toBe("dark");
    expect(root.getAttribute("data-density")).toBe("compact");
    expect(root.getAttribute("data-motion")).toBe("calm");
  });

  it("applies design presets and cleans up on 重置全部", () => {
    const onPatchChange = vi.fn();
    render(<SelfUIInspector defaultOpen onPatchChange={onPatchChange} />);
    const root = document.documentElement;

    fireEvent.click(screen.getByRole("button", { name: /锐利紧凑/ }));
    expect(root.getAttribute("data-density")).toBe("compact");
    expect(root.getAttribute("data-motion")).toBe("snappy");
    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("6px");
    expect(root.style.getPropertyValue("--sf-control-height-md")).toBe("34px");
    expect(onPatchChange).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /柔和舒展/ }));
    expect(root.getAttribute("data-density")).toBe("comfortable");
    expect(root.getAttribute("data-motion")).toBe("calm");
    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("12px");
    expect(root.style.getPropertyValue("--sf-control-height-md")).toBe("44px");
    // Preset-only border overrides from linear-compact are cleared cleanly.
    expect(root.style.getPropertyValue("--line")).toBe("");

    fireEvent.click(screen.getByRole("tab", { name: "导出" }));
    const resetButtons = screen.getAllByRole("button", { name: "重置全部" });
    fireEvent.click(resetButtons[resetButtons.length - 1]);

    expect(root.getAttribute("data-density")).toBeNull();
    expect(root.getAttribute("data-motion")).toBeNull();
    expect(root.getAttribute("data-mode")).toBeNull();
    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("");
    expect(root.style.getPropertyValue("--sf-control-height-md")).toBe("");
  });

  it("saves and switches in-memory A/B/C snapshots", () => {
    render(<SelfUIInspector defaultOpen />);
    const root = document.documentElement;

    fireEvent.click(screen.getByRole("button", { name: /锐利紧凑/ }));
    fireEvent.click(screen.getByRole("button", { name: "保存方案 A" }));

    fireEvent.click(screen.getByRole("button", { name: /柔和舒展/ }));
    fireEvent.click(screen.getByRole("button", { name: "保存方案 B" }));

    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("12px");

    fireEvent.click(screen.getByRole("button", { name: /^方案 A/ }));
    expect(root.getAttribute("data-density")).toBe("compact");
    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("6px");

    fireEvent.click(screen.getByRole("button", { name: /^方案 B/ }));
    expect(root.getAttribute("data-density")).toBe("comfortable");
    expect(root.style.getPropertyValue("--sf-control-radius")).toBe("12px");
  });

  it("picks a [data-sf-component='button'] element and shows telemetry + component sliders", () => {
    render(
      <div>
        <button
          type="button"
          data-sf-component="button"
          data-size="sm"
          data-variant="primary"
          className="ui-btn"
        >
          提交
        </button>
        <SelfUIInspector defaultOpen />
      </div>,
    );

    const targetButton = screen.getByRole("button", { name: "提交" });
    mockRect(targetButton, { top: 20, left: 30, width: 88, height: 32 });

    fireEvent.click(screen.getByRole("tab", { name: "元素" }));
    fireEvent.click(screen.getByRole("button", { name: "选择元素" }));

    // Escape exits pick mode without closing drawer
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "选择元素" })).toHaveAttribute("aria-pressed", "false");

    // Re-enter pick mode and click target button
    fireEvent.click(screen.getByRole("button", { name: "选择元素" }));
    fireEvent.click(targetButton);

    expect(screen.getByText(/当前元素：按钮 Button/)).toBeInTheDocument();
    expect(screen.getByText("88 × 32 px")).toBeInTheDocument();
    expect(screen.getByText("sm / primary")).toBeInTheDocument();
    expect(screen.getByLabelText("按钮圆角 (--sf-btn-radius)")).toBeInTheDocument();
  });

  it("renders the drawer body inside SelfUI ScrollArea instead of a raw scroll div", () => {
    render(<SelfUIInspector defaultOpen />);

    const dialog = screen.getByRole("dialog", { name: "样式检查" });
    const scrollRoot = dialog.querySelector(".sf-devtools-scroll");
    expect(scrollRoot).toBeInTheDocument();
    expect(scrollRoot).toHaveAttribute("data-ui-scroll-area", "");
    expect(scrollRoot).toHaveAttribute("data-scroll-axis", "vertical");
    expect(
      scrollRoot?.querySelector(".ui-scroll-area-viewport"),
    ).toBeInTheDocument();
    expect(
      scrollRoot?.querySelector(".ui-scroll-area-rail"),
    ).toBeInTheDocument();
    expect(
      scrollRoot?.querySelector(".sf-devtools-body-inner"),
    ).toBeInTheDocument();
    expect(dialog.querySelector(".sf-devtools-body")).toBeNull();
  });

  it("supports dragging the single closed floating button past the 4px threshold with viewport clamping and click suppression", () => {
    const origW = window.innerWidth;
    const origH = window.innerHeight;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 800 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 600 });

    try {
      render(<SelfUIInspector />);
      const trigger = screen.getByRole("button", { name: "样式检查" });
      mockRect(trigger, { top: 546, left: 746, width: 36, height: 36 });

      // Small movement (<= 4px) does not drag and preserves normal button click.
      fireEvent.pointerDown(trigger, { pointerId: 1, button: 0, clientX: 764, clientY: 564 });
      fireEvent.pointerMove(window, { pointerId: 1, clientX: 767, clientY: 566 });
      fireEvent.pointerUp(window, { pointerId: 1, clientX: 767, clientY: 566 });
      expect(trigger.style.left).toBe("");
      fireEvent.click(trigger);
      expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();

      // Close and drag past 4px: clamps to viewport margin and suppresses the trailing click.
      fireEvent.keyDown(window, { key: "Escape" });
      const closedTrigger = screen.getByRole("button", { name: "样式检查" });
      mockRect(closedTrigger, { top: 546, left: 746, width: 36, height: 36 });

      fireEvent.pointerDown(closedTrigger, { pointerId: 2, button: 0, clientX: 764, clientY: 564 });
      fireEvent.pointerMove(window, { pointerId: 2, clientX: -200, clientY: 900 });
      expect(closedTrigger).toHaveClass("sf-devtools-bar--dragging");
      // Clamped inside [8, 800 - 36 - 8] x [8, 600 - 36 - 8].
      expect(closedTrigger.style.left).toBe("8px");
      expect(closedTrigger.style.top).toBe("556px");
      fireEvent.pointerUp(window, { pointerId: 2, clientX: -200, clientY: 900 });
      expect(closedTrigger).not.toHaveClass("sf-devtools-bar--dragging");

      // Trailing click after drag is suppressed.
      fireEvent.click(closedTrigger);
      expect(screen.queryByRole("dialog", { name: "样式检查" })).not.toBeInTheDocument();

      // A subsequent deliberate click opens the drawer normally.
      fireEvent.pointerDown(closedTrigger, { pointerId: 3, button: 0, clientX: 26, clientY: 574 });
      fireEvent.pointerUp(window, { pointerId: 3, clientX: 26, clientY: 574 });
      fireEvent.click(closedTrigger);
      expect(screen.getByRole("dialog", { name: "样式检查" })).toBeInTheDocument();
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: origW });
      Object.defineProperty(window, "innerHeight", { configurable: true, value: origH });
    }
  });
});

describe("analyzeLayoutXRay", () => {
  it("detects field-size-mismatch and row-height-mismatch while ignoring devtools nodes", () => {
    const container = document.createElement("div");

    const field = document.createElement("div");
    field.setAttribute("data-sf-component", "field");
    field.setAttribute("data-control-size", "sm");
    const fieldInput = document.createElement("input");
    fieldInput.setAttribute("data-sf-component", "input");
    fieldInput.setAttribute("data-size", "md");
    const iconBtn = document.createElement("button");
    iconBtn.type = "button";
    iconBtn.setAttribute("data-sf-component", "button");
    iconBtn.setAttribute("data-size", "icon");
    iconBtn.textContent = "X";
    field.appendChild(fieldInput);
    field.appendChild(iconBtn);

    const row = document.createElement("div");
    row.className = "row";
    const rowInput = document.createElement("input");
    rowInput.id = "row-input";
    rowInput.setAttribute("data-sf-component", "input");
    rowInput.setAttribute("data-size", "md");
    const rowBtn = document.createElement("button");
    rowBtn.id = "row-btn";
    rowBtn.type = "button";
    rowBtn.setAttribute("data-sf-component", "button");
    rowBtn.setAttribute("data-size", "lg");
    rowBtn.textContent = "保存";
    row.appendChild(rowInput);
    row.appendChild(rowBtn);

    const devtoolsWrapper = document.createElement("div");
    devtoolsWrapper.setAttribute("data-sf-devtools", "true");
    const ignoredField = document.createElement("div");
    ignoredField.setAttribute("data-sf-component", "field");
    ignoredField.setAttribute("data-control-size", "sm");
    const ignoredInput = document.createElement("input");
    ignoredInput.setAttribute("data-sf-component", "input");
    ignoredInput.setAttribute("data-size", "lg");
    ignoredField.appendChild(ignoredInput);
    devtoolsWrapper.appendChild(ignoredField);

    container.appendChild(field);
    container.appendChild(row);
    container.appendChild(devtoolsWrapper);
    document.body.appendChild(container);

    mockRect(rowInput, { top: 100, left: 10, width: 180, height: 34 });
    mockRect(rowBtn, { top: 97, left: 200, width: 80, height: 40 });

    const result = analyzeLayoutXRay(container);
    const fieldIssues = result.issues.filter((i) => i.kind === "field-size-mismatch");
    const rowIssues = result.issues.filter((i) => i.kind === "row-height-mismatch");

    // Only the non-devtools mismatched input triggers field-size-mismatch (icon button skipped).
    expect(fieldIssues).toHaveLength(1);
    expect(fieldIssues[0].component).toBe("input");

    // Row height mismatch detected between 34px input and 40px button.
    expect(rowIssues).toHaveLength(1);
    expect(rowIssues[0].message).toContain("34px");
    expect(rowIssues[0].message).toContain("40px");

    // Devtools subtree completely ignored.
    expect(result.boxes.every((box) => !box.element.closest('[data-sf-devtools="true"]'))).toBe(
      true,
    );

    container.remove();
  });
});

describe("patch-export helpers", () => {
  const sampleState: InspectorTokenState = {
    mode: "dark",
    density: "compact",
    motion: "snappy",
    tokens: {
      "--accent": "#2563eb",
      "--sf-control-radius": "6px",
      "--motion-fast": "120ms",
      "--sf-btn-px-md": "10px",
    },
  };

  it("formats CSS patch, tokens.json patch, and AI brief", () => {
    const css = formatCssPatch(sampleState);
    expect(css).toContain('data-mode="dark"');
    expect(css).toContain('data-density="compact"');
    expect(css).toContain('data-motion="snappy"');
    expect(css).toContain("--accent: #2563eb;");
    expect(css).toContain("--sf-control-radius: 6px;");

    const jsonPatch = JSON.parse(formatTokensJsonPatch(sampleState));
    expect(jsonPatch).toEqual({
      colors: { accent: "#2563eb" },
      radius: { control: 6 },
      motion: { fastMs: 120 },
    });

    const dummyEl = document.createElement("button");
    const brief = formatAIPatchBrief({
      state: sampleState,
      selected: {
        element: dummyEl,
        component: "button",
        size: "sm",
        variant: "primary",
        width: 96,
        height: 32,
        fontSize: "13px",
        radius: "6px",
        className: "ui-btn",
        rect: { top: 0, left: 0, width: 96, height: 32 },
      },
      xrayIssues: [
        {
          id: "issue-1",
          kind: "row-height-mismatch",
          severity: "warning",
          component: "button",
          message: "同行高度相差 6px",
          rect: { top: 0, left: 0, width: 96, height: 32 },
          element: dummyEl,
        },
      ],
    });
    expect(brief).toContain("# SelfUI 样式调整说明");
    expect(brief).toContain("`button`");
    expect(brief).toContain("--accent");
    expect(brief).toContain("row-height-mismatch");
    expect(brief).toContain("同行高度相差 6px");
  });

  it("ignores descendants of aria-hidden/inert layers and compact ghost buttons", () => {
    const container = document.createElement("div");

    const hiddenFace = document.createElement("div");
    hiddenFace.setAttribute("aria-hidden", "true");
    const hiddenInput = document.createElement("input");
    hiddenInput.setAttribute("data-sf-component", "input");
    hiddenInput.setAttribute("data-size", "small");
    mockRect(hiddenInput, { top: 200, left: 10, width: 180, height: 32 });
    hiddenFace.appendChild(hiddenInput);

    const visibleBtn = document.createElement("button");
    visibleBtn.type = "button";
    visibleBtn.setAttribute("data-sf-component", "button");
    visibleBtn.setAttribute("data-size", "default");
    mockRect(visibleBtn, { top: 196, left: 20, width: 80, height: 40 });

    const ghostRowInput = document.createElement("input");
    ghostRowInput.setAttribute("data-sf-component", "input");
    mockRect(ghostRowInput, { top: 260, left: 10, width: 180, height: 32 });
    const linkGhostBtn = document.createElement("button");
    linkGhostBtn.type = "button";
    linkGhostBtn.className = "ui-button ui-button-ghost";
    linkGhostBtn.setAttribute("data-sf-component", "button");
    linkGhostBtn.setAttribute("data-variant", "ghost");
    mockRect(linkGhostBtn, { top: 266, left: 200, width: 64, height: 20 });

    container.appendChild(hiddenFace);
    container.appendChild(visibleBtn);
    container.appendChild(ghostRowInput);
    container.appendChild(linkGhostBtn);
    document.body.appendChild(container);

    try {
      const result = analyzeLayoutXRay(container);
      expect(result.boxes.some((box) => box.element === hiddenInput)).toBe(false);
      expect(result.issues).toHaveLength(0);
    } finally {
      document.body.removeChild(container);
    }
  });

  it("exposes live width and margin-left preview sliders for a picked text-field and restores on reset", () => {
    const field = document.createElement("div");
    field.className = "ui-field";
    field.setAttribute("data-sf-component", "text-field");
    field.style.width = "";
    field.style.marginLeft = "4px";
    mockRect(field, { top: 100, left: 50, width: 244, height: 40 });
    document.body.appendChild(field);

    try {
      render(<SelfUIInspector defaultOpen />);
      fireEvent.click(screen.getByRole("tab", { name: "元素" }));
      fireEvent.click(screen.getByRole("button", { name: "选择元素" }));
      fireEvent.click(field);

      expect(screen.getByText("当前元素：文本字段 TextField")).toBeInTheDocument();
      const widthSlider = screen.getByRole("slider", { name: "宽度 width" });
      const leftSlider = screen.getByRole("slider", { name: "左偏移 margin-left" });

      fireEvent.change(widthSlider, { target: { value: "280" } });
      fireEvent.change(leftSlider, { target: { value: "12" } });
      expect(field.style.width).toBe("280px");
      expect(field.style.marginLeft).toBe("12px");

      fireEvent.click(screen.getByRole("button", { name: "重置 宽度 width" }));
      expect(field.style.width).toBe("");
      expect(field.style.marginLeft).toBe("12px");

      fireEvent.click(screen.getAllByRole("button", { name: "重置本组" })[0]);
      expect(field.style.marginLeft).toBe("4px");
    } finally {
      document.body.removeChild(field);
    }
  });

  it("strictly validates JSON import strings", () => {
    expect(parseInspectorStateJson(JSON.stringify(sampleState))).toEqual(sampleState);
    expect(parseInspectorStateJson("not json")).toBeNull();
    expect(parseInspectorStateJson("[]")).toBeNull();
    expect(
      parseInspectorStateJson(
        JSON.stringify({ mode: "neon", density: "compact", motion: "snappy", tokens: {} }),
      ),
    ).toBeNull();
    expect(
      parseInspectorStateJson(
        JSON.stringify({
          mode: "light",
          density: "default",
          motion: "default",
          tokens: { "bad-key": "10px" },
        }),
      ),
    ).toBeNull();
    expect(
      parseInspectorStateJson(
        JSON.stringify({
          mode: "light",
          density: "default",
          motion: "default",
          tokens: { "--accent": "#fff; background: red" },
        }),
      ),
    ).toBeNull();
  });

  it("renders ConfirmDialog compact horizontal layout and ignores repeated Escape", () => {
    const onOpenChange = vi.fn();
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="确定关闭？"
        description="当前有未保存的修改，确定放弃并关闭吗？"
        confirmLabel="放弃并关闭"
        onConfirm={async () => {}}
      />,
    );

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveAttribute("data-sf-component", "confirm-dialog");
    expect(dialog.querySelector(".ui-confirm-head")).toBeInTheDocument();
    expect(dialog.querySelector(".ui-confirm-mark")).toBeInTheDocument();
    expect(dialog.querySelector(".ui-confirm-copy")).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "Escape", repeat: true });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(dialog, { key: "Escape", repeat: false });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("picks elements inside an open ConfirmDialog without confirming or dismissing it", () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn(async () => {});
    render(
      <>
        <ConfirmDialog
          open
          onOpenChange={onOpenChange}
          title="确定关闭？"
          description="当前有未保存的修改。"
          confirmLabel="放弃并关闭"
          onConfirm={onConfirm}
        />
        <SelfUIInspector />
      </>,
    );

    const confirmBtn = screen.getByRole("button", { name: "放弃并关闭" });
    const prevPointerEvents = document.body.style.pointerEvents;
    document.body.style.pointerEvents = "none";
    try {
      fireEvent.contextMenu(
        screen.getByRole("button", { name: "样式检查", hidden: true }),
      );
      fireEvent.pointerDown(confirmBtn);
      fireEvent.mouseDown(confirmBtn);
      fireEvent.pointerUp(confirmBtn);
      fireEvent.click(confirmBtn);

      expect(onConfirm).not.toHaveBeenCalled();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByText(/当前元素：按钮 Button/)).toBeInTheDocument();

      // Escape while pickMode is active exits pick mode without closing ConfirmDialog
      act(() => {
        startSelfUIElementPick();
      });
      fireEvent.keyDown(window, { key: "Escape" });
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    } finally {
      document.body.style.pointerEvents = prevPointerEvents;
    }
  });
});
