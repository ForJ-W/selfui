import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Check,
  Copy,
  Crosshair,
  Download,
  MapPin,
  Moon,
  PanelRight,
  RotateCcw,
  ScanSearch,
  Sun,
  X,
} from "lucide-react";
import {
  BUILTIN_DESIGN_PRESETS,
  COMPONENT_TOKEN_GROUPS,
  TOKEN_CONTROLS,
  applyTokenPatch,
  createDefaultInspectorState,
  resetTokenPatch,
  type ColorMode,
  type DensityMode,
  type InspectorTokenState,
  type MotionMode,
  type TokenControlMeta,
  type TokenGroup,
} from "./tokens-meta";
import {
  analyzeLayoutXRay,
  readElementTelemetry,
  type PickedComponentInfo,
  type XRayBox,
  type XRayIssue,
  type XRayIssueKind,
} from "./xray";
import {
  formatAIPatchBrief,
  formatCssPatch,
  formatTokensJsonPatch,
  parseInspectorStateJson,
  type ElementStyleOverride,
} from "./patch-export";
import { ScrollArea } from "../scroll-area";
import "./styles.css";

export type SelfUIInspectorProps = {
  defaultOpen?: boolean;
  shortcut?: boolean;
  position?: "bottom-right" | "bottom-left";
  target?: HTMLElement | null;
  onPatchChange?: (state: InspectorTokenState) => void;
  onExport?: (format: "ai" | "css" | "json", content: string) => void;
};

type TabId = "global" | "component" | "xray" | "export";
type ExportFormat = "ai" | "css" | "json";
type SnapshotSlotKey = "A" | "B" | "C";

const TOKEN_META_MAP = new Map<string, TokenControlMeta>(
  TOKEN_CONTROLS.map((meta) => [meta.key, meta]),
);

const INSPECTOR_COMMAND_EVENT = "selfui:inspector-command";
type InspectorCommandAction = "open" | "toggle" | "pick";

function dispatchInspectorCommand(action: InspectorCommandAction): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(INSPECTOR_COMMAND_EVENT, { detail: { action } }),
  );
}

export function openSelfUIInspector(): void {
  dispatchInspectorCommand("open");
}

export function toggleSelfUIInspector(): void {
  dispatchInspectorCommand("toggle");
}

export function startSelfUIElementPick(): void {
  dispatchInspectorCommand("pick");
}

const GROUP_LABELS: ReadonlyArray<{ id: TokenGroup; label: string }> = [
  { id: "theme", label: "主题色" },
  { id: "control", label: "尺寸与圆角" },
  { id: "typography", label: "字体" },
  { id: "motion", label: "动效" },
];

const ISSUE_KIND_LABELS: Record<XRayIssueKind, string> = {
  "field-size-mismatch": "标签与输入尺寸不匹配",
  "row-height-mismatch": "同行控件高度不齐",
};

const DENSITY_OPTIONS: ReadonlyArray<{ id: DensityMode; label: string }> = [
  { id: "compact", label: "紧凑" },
  { id: "default", label: "默认" },
  { id: "comfortable", label: "舒展" },
];

const MOTION_OPTIONS: ReadonlyArray<{ id: MotionMode; label: string }> = [
  { id: "snappy", label: "利落" },
  { id: "default", label: "默认" },
  { id: "calm", label: "舒缓" },
  { id: "off", label: "关闭" },
];

const SNAPSHOT_SLOTS: readonly SnapshotSlotKey[] = ["A", "B", "C"];

const DEFAULT_COMPONENT_TOKENS = [
  "--sf-control-radius",
  "--sf-control-height-md",
  "--sf-control-px-md",
  "--accent",
  "--line",
  "--surface",
];

const BAR_DRAG_THRESHOLD = 4;
const BAR_VIEWPORT_MARGIN = 8;

type BarPosition = { x: number; y: number };

type BarDragState = {
  pointerId: number | undefined;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  width: number;
  height: number;
  moved: boolean;
};

function clampBarPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  margin = BAR_VIEWPORT_MARGIN,
): BarPosition {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 768;
  const maxX = Math.max(margin, vw - width - margin);
  const maxY = Math.max(margin, vh - height - margin);
  return {
    x: Math.min(Math.max(x, margin), maxX),
    y: Math.min(Math.max(y, margin), maxY),
  };
}

type GeomKey = "width" | "maxWidth" | "marginLeft" | "marginRight";

type GeomControlMeta = {
  key: GeomKey;
  cssProp: string;
  label: string;
  min: number;
  max: number;
  step: number;
};

const GEOM_CONTROLS: readonly GeomControlMeta[] = [
  { key: "width", cssProp: "width", label: "宽度 width", min: 40, max: 960, step: 1 },
  { key: "maxWidth", cssProp: "max-width", label: "最大宽度 max-width", min: 80, max: 1200, step: 1 },
  { key: "marginLeft", cssProp: "margin-left", label: "左偏移 margin-left", min: -40, max: 120, step: 1 },
  { key: "marginRight", cssProp: "margin-right", label: "右偏移 margin-right", min: -40, max: 120, step: 1 },
];

type StoredElementOverride = {
  original: Record<GeomKey, string>;
  current: Partial<Record<GeomKey, string>>;
  label: string;
};

function readElementNumericGeom(
  el: HTMLElement,
  key: GeomKey,
  rectWidth: number,
): number {
  const inlineVal = Number.parseFloat(el.style[key]);
  if (Number.isFinite(inlineVal)) return Math.round(inlineVal);
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const computed = Number.parseFloat(window.getComputedStyle(el)[key]);
    if (Number.isFinite(computed)) return Math.round(computed);
  }
  if (key === "width") return Math.round(rectWidth);
  return 0;
}

function captureOriginalGeom(el: HTMLElement): Record<GeomKey, string> {
  return {
    width: el.style.width,
    maxWidth: el.style.maxWidth,
    marginLeft: el.style.marginLeft,
    marginRight: el.style.marginRight,
  };
}

function restoreElementGeom(el: HTMLElement, original: Record<GeomKey, string>): void {
  el.style.width = original.width;
  el.style.maxWidth = original.maxWidth;
  el.style.marginLeft = original.marginLeft;
  el.style.marginRight = original.marginRight;
}

function buildElementOverrideList(
  map: Map<HTMLElement, StoredElementOverride>,
): ElementStyleOverride[] {
  const list: ElementStyleOverride[] = [];
  for (const entry of map.values()) {
    const styles: Partial<Record<string, string>> = {};
    for (const meta of GEOM_CONTROLS) {
      const val = entry.current[meta.key];
      if (val) styles[meta.cssProp] = val;
    }
    if (Object.keys(styles).length > 0) {
      list.push({ label: entry.label, styles });
    }
  }
  return list;
}

function cloneState(state: InspectorTokenState): InspectorTokenState {
  return {
    mode: state.mode,
    density: state.density,
    motion: state.motion,
    tokens: { ...state.tokens },
  };
}

function normalizeHexForPicker(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return /^#[0-9a-fA-F]{6}$/.test(fallback) ? fallback : "#20252b";
}

function findPickableElement(start: EventTarget | null): HTMLElement | null {
  if (!(start instanceof HTMLElement)) return null;
  if (start.closest('[data-sf-devtools="true"]')) return null;

  const byDataAttr = start.closest<HTMLElement>("[data-sf-component]");
  if (byDataAttr && !byDataAttr.closest('[data-sf-devtools="true"]')) {
    return byDataAttr;
  }

  let cursor: HTMLElement | null = start;
  while (cursor && cursor !== document.body) {
    if (cursor.dataset.sfDevtools === "true") return null;
    for (const cls of Array.from(cursor.classList)) {
      if (cls.startsWith("ui-") && cls.length > 3) {
        return cursor;
      }
    }
    cursor = cursor.parentElement;
  }
  return null;
}

function readHostState(target: HTMLElement): InspectorTokenState {
  const modeAttr = target.getAttribute("data-mode");
  const densityAttr = target.getAttribute("data-density");
  const motionAttr = target.getAttribute("data-motion");

  const mode: ColorMode = modeAttr === "dark" ? "dark" : "light";
  const density: DensityMode =
    densityAttr === "compact" || densityAttr === "comfortable"
      ? densityAttr
      : "default";
  const motion: MotionMode =
    motionAttr === "snappy" || motionAttr === "calm" || motionAttr === "off"
      ? motionAttr
      : "default";

  return { mode, density, motion, tokens: {} };
}

type HostBaseline = {
  mode: string | null;
  density: string | null;
  motion: string | null;
};

const DARK_DEFAULT_COLORS: Readonly<Record<string, string>> = {
  "--canvas": "#121212",
  "--surface": "#1a1a1a",
  "--surface-soft": "#232323",
  "--ink": "#f0f0f0",
  "--muted": "#a3a3a3",
  "--line": "#2e2e2e",
  "--line-strong": "#4a4a4a",
  "--accent": "#f0f0f0",
  "--accent-hover": "#ffffff",
  "--accent-soft": "#2a2a2a",
  "--accent-ink": "#f0f0f0",
  "--on-accent": "#141414",
};

type TokenControlRowProps = {
  meta: TokenControlMeta;
  defaultValue: string;
  value: string | undefined;
  onChange: (key: string, value: string) => void;
  onReset: (key: string) => void;
};

function TokenControlRow({
  meta,
  defaultValue,
  value,
  onChange,
  onReset,
}: TokenControlRowProps): ReactElement {
  const activeValue = value !== undefined && value !== "" ? value : defaultValue;
  const isModified = value !== undefined && value !== "" && value !== defaultValue;

  if (meta.kind === "color") {
    const pickerValue = normalizeHexForPicker(activeValue, defaultValue);
    return (
      <div className="sf-devtools-token-row">
        <div className="sf-devtools-token-head">
          <span className="sf-devtools-token-label">
            {meta.label}
            <code className="sf-devtools-token-key">{meta.key}</code>
          </span>
          {isModified && (
            <button
              type="button"
              className="sf-devtools-icon-btn"
              title={`重置 ${meta.key}`}
              aria-label={`重置 ${meta.key}`}
              onClick={() => onReset(meta.key)}
            >
              <RotateCcw size={12} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="sf-devtools-color-controls">
          <input
            type="color"
            className="sf-devtools-color-input"
            aria-label={`${meta.label} 颜色选择器`}
            value={pickerValue}
            onChange={(event) => onChange(meta.key, event.target.value)}
          />
          <input
            type="text"
            className="sf-devtools-text-input"
            aria-label={`${meta.label} 色值`}
            value={activeValue}
            onChange={(event) => onChange(meta.key, event.target.value)}
          />
        </div>
      </div>
    );
  }

  const unit = meta.kind === "px" ? "px" : meta.kind === "ms" ? "ms" : "";
  const numericValue = Number.parseFloat(activeValue);
  const safeNum = Number.isFinite(numericValue)
    ? numericValue
    : Number.parseFloat(meta.defaultValue) || 0;

  return (
    <div className="sf-devtools-token-row">
      <div className="sf-devtools-token-head">
        <span className="sf-devtools-token-label">
          {meta.label}
          <code className="sf-devtools-token-key">{meta.key}</code>
        </span>
        <div className="sf-devtools-token-readout-wrap">
          <span className="sf-devtools-token-readout">
            {safeNum}
            {unit}
          </span>
          {isModified && (
            <button
              type="button"
              className="sf-devtools-icon-btn"
              title={`重置 ${meta.key}`}
              aria-label={`重置 ${meta.key}`}
              onClick={() => onReset(meta.key)}
            >
              <RotateCcw size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <input
        type="range"
        className="sf-devtools-range"
        aria-label={`${meta.label} (${meta.key})`}
        min={meta.min ?? 0}
        max={meta.max ?? 100}
        step={meta.step ?? 1}
        value={safeNum}
        onChange={(event) => onChange(meta.key, `${event.target.value}${unit}`)}
      />
    </div>
  );
}

export function SelfUIInspector({
  defaultOpen = false,
  shortcut = true,
  position = "bottom-right",
  target = null,
  onPatchChange,
  onExport,
}: SelfUIInspectorProps): ReactElement | null {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<TabId>("global");
  const [activePresetId, setActivePresetId] = useState<string>("default");
  const [state, setState] = useState<InspectorTokenState>(
    createDefaultInspectorState,
  );
  const [snapshots, setSnapshots] = useState<
    Record<SnapshotSlotKey, InspectorTokenState | null>
  >({
    A: null,
    B: null,
    C: null,
  });

  // Pick mode
  const [pickMode, setPickMode] = useState(false);
  const [hovered, setHovered] = useState<PickedComponentInfo | null>(null);
  const [selected, setSelected] = useState<PickedComponentInfo | null>(null);

  // X-Ray mode
  const [xrayEnabled, setXrayEnabled] = useState(false);
  const [xrayResult, setXrayResult] = useState<{
    boxes: XRayBox[];
    issues: XRayIssue[];
  }>({ boxes: [], issues: [] });

  // Export & import
  const [exportFormat, setExportFormat] = useState<ExportFormat>("ai");
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState("");
  const [importMessage, setImportMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const dirtyRef = useRef(false);
  const hostBaselineRef = useRef<HostBaseline | null>(null);
  const appliedKeysRef = useRef<Set<string>>(new Set());
  const copyTimerRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const elementOverridesRef = useRef<Map<HTMLElement, StoredElementOverride>>(new Map());
  const [, bumpGeomVersion] = useState(0);

  // Draggable closed floating button state (in-memory only, never persisted to storage)
  const [barPosition, setBarPosition] = useState<BarPosition | null>(null);
  const [isDraggingBar, setIsDraggingBar] = useState(false);
  const barRef = useRef<HTMLButtonElement | null>(null);
  const barDragRef = useRef<BarDragState | null>(null);
  const barDragCleanupRef = useRef<(() => void) | null>(null);
  const suppressBarClickRef = useRef(false);
  const suppressClickTimerRef = useRef<number | null>(null);

  const clearSuppressClickTimer = useCallback(() => {
    if (suppressClickTimerRef.current !== null) {
      window.clearTimeout(suppressClickTimerRef.current);
      suppressClickTimerRef.current = null;
    }
  }, []);

  const handleBarPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const bar = barRef.current;
      if (!bar) return;

      barDragCleanupRef.current?.();
      clearSuppressClickTimer();
      suppressBarClickRef.current = false;

      const rect = bar.getBoundingClientRect();
      const drag: BarDragState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originX: rect.left,
        originY: rect.top,
        width: rect.width,
        height: rect.height,
        moved: false,
      };
      barDragRef.current = drag;

      const onPointerMove = (moveEvent: PointerEvent) => {
        const current = barDragRef.current;
        if (!current || moveEvent.pointerId !== current.pointerId) return;
        const dx = moveEvent.clientX - current.startX;
        const dy = moveEvent.clientY - current.startY;
        if (!current.moved) {
          if (Math.hypot(dx, dy) <= BAR_DRAG_THRESHOLD) return;
          current.moved = true;
          setIsDraggingBar(true);
        }
        setBarPosition(
          clampBarPosition(
            current.originX + dx,
            current.originY + dy,
            current.width,
            current.height,
          ),
        );
      };

      const finishDrag = (endEvent: PointerEvent) => {
        const current = barDragRef.current;
        if (!current || endEvent.pointerId !== current.pointerId) return;
        const didMove = current.moved;
        barDragCleanupRef.current?.();
        setIsDraggingBar(false);
        if (didMove) {
          suppressBarClickRef.current = true;
          suppressClickTimerRef.current = window.setTimeout(() => {
            suppressBarClickRef.current = false;
            suppressClickTimerRef.current = null;
          }, 0);
        }
      };

      const cleanup = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", finishDrag);
        window.removeEventListener("pointercancel", finishDrag);
        barDragRef.current = null;
        barDragCleanupRef.current = null;
      };

      barDragCleanupRef.current = cleanup;
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
    },
    [clearSuppressClickTimer],
  );

  const handleBarClick = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (suppressBarClickRef.current) {
        clearSuppressClickTimer();
        suppressBarClickRef.current = false;
        event.preventDefault();
        return;
      }
      if (event.altKey || event.shiftKey) {
        setHovered(null);
        setPickMode((prev) => !prev);
        return;
      }
      if (pickMode) {
        setHovered(null);
        setPickMode(false);
        return;
      }
      setOpen(true);
    },
    [clearSuppressClickTimer, pickMode],
  );

  const handleBarContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      setHovered(null);
      setPickMode((prev) => !prev);
    },
    [],
  );

  const resolveTarget = useCallback((): HTMLElement | null => {
    if (target) return target;
    if (typeof document !== "undefined") return document.documentElement;
    return null;
  }, [target]);

  const captureHostBaseline = useCallback(() => {
    if (hostBaselineRef.current) return;
    const host = resolveTarget();
    if (!host) return;
    hostBaselineRef.current = {
      mode: host.getAttribute("data-mode"),
      density: host.getAttribute("data-density"),
      motion: host.getAttribute("data-motion"),
    };
  }, [resolveTarget]);

  const commitState = useCallback(
    (next: InspectorTokenState) => {
      captureHostBaseline();
      dirtyRef.current = true;
      setState(next);
      const host = resolveTarget();
      if (host) {
        for (const key of Object.keys(next.tokens)) {
          appliedKeysRef.current.add(key);
        }
        applyTokenPatch(host, next);
      }
      onPatchChange?.(next);
    },
    [captureHostBaseline, onPatchChange, resolveTarget],
  );

  useEffect(() => {
    setMounted(true);
    const overrides = elementOverridesRef.current;
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      barDragCleanupRef.current?.();
      clearSuppressClickTimer();
      for (const [el, entry] of overrides.entries()) {
        restoreElementGeom(el, entry.original);
      }
      overrides.clear();
    };
  }, [clearSuppressClickTimer]);

  // Keep a dragged mini-bar clamped inside the viewport on resize.
  useEffect(() => {
    if (!barPosition || open) return;
    const handleResize = () => {
      const bar = barRef.current;
      const rect = bar?.getBoundingClientRect();
      setBarPosition((prev) => {
        if (!prev) return prev;
        const clamped = clampBarPosition(
          prev.x,
          prev.y,
          rect?.width ?? 0,
          rect?.height ?? 0,
        );
        return clamped.x === prev.x && clamped.y === prev.y ? prev : clamped;
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [barPosition, open]);

  // Sync display state from host passively when opening for the first time (never mutates host).
  useEffect(() => {
    if (!open || dirtyRef.current) return;
    const host = resolveTarget();
    if (!host) return;
    captureHostBaseline();
    const observed = readHostState(host);
    setState((prev) => {
      if (
        prev.mode === observed.mode &&
        prev.density === observed.density &&
        prev.motion === observed.motion
      ) {
        return prev;
      }
      return { ...prev, mode: observed.mode, density: observed.density, motion: observed.motion };
    });
  }, [captureHostBaseline, open, resolveTarget]);

  // Listen for imperative inspector commands dispatched via exported helpers.
  useEffect(() => {
    if (!mounted) return;
    const handleCommand = (event: Event) => {
      const action = (
        event as CustomEvent<{ action?: InspectorCommandAction }>
      ).detail?.action;
      if (action === "open") {
        setOpen(true);
      } else if (action === "toggle") {
        setOpen((prev) => !prev);
      } else if (action === "pick") {
        setActiveTab("component");
        setPickMode(true);
        setHovered(null);
      }
    };

    window.addEventListener(INSPECTOR_COMMAND_EVENT, handleCommand);
    return () =>
      window.removeEventListener(INSPECTOR_COMMAND_EVENT, handleCommand);
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const rootEl = rootRef.current;
    if (!rootEl) return;
    const stopFocusIn = (event: FocusEvent) => {
      event.stopPropagation();
    };
    rootEl.addEventListener("focusin", stopFocusIn);
    return () => {
      rootEl.removeEventListener("focusin", stopFocusIn);
    };
  }, [mounted]);

  // Keyboard shortcuts: Alt+Shift+I toggles drawer, Escape exits pick mode or closes drawer.
  useEffect(() => {
    if (!mounted) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (pickMode) {
          event.preventDefault();
          event.stopPropagation();
          setPickMode(false);
          setHovered(null);
          return;
        }
        if (open) {
          const hasHostModal = Array.from(
            document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
          ).some((el) => !el.closest('[data-sf-devtools="true"]'));
          if (!hasHostModal) {
            event.preventDefault();
            setOpen(false);
          }
        }
        return;
      }

      if (!shortcut) return;
      const isToggleKey =
        event.code === "KeyI" || event.key.toLowerCase() === "i";
      if (
        event.altKey &&
        event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        isToggleKey
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [mounted, open, pickMode, shortcut]);

  // Pick mode capture-phase listeners
  useEffect(() => {
    if (!pickMode || !mounted) {
      setHovered(null);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const picked = findPickableElement(event.target);
      setHovered(picked ? readElementTelemetry(picked) : null);
    };

    const handleSuppressPointer = (event: Event) => {
      if (
        event.target instanceof Node &&
        rootRef.current?.contains(event.target)
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        rootRef.current?.contains(event.target)
      ) {
        return;
      }
      const picked = findPickableElement(event.target);
      if (!picked) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      setSelected(readElementTelemetry(picked));
      setHovered(null);
      setPickMode(false);
      setActiveTab("component");
      setOpen(true);
    };

    window.addEventListener("pointermove", handlePointerMove, true);
    window.addEventListener("pointerdown", handleSuppressPointer, true);
    window.addEventListener("mousedown", handleSuppressPointer, true);
    window.addEventListener("pointerup", handleSuppressPointer, true);
    window.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove, true);
      window.removeEventListener("pointerdown", handleSuppressPointer, true);
      window.removeEventListener("mousedown", handleSuppressPointer, true);
      window.removeEventListener("pointerup", handleSuppressPointer, true);
      window.removeEventListener("click", handleClick, true);
    };
  }, [mounted, pickMode]);

  const runXRayScan = useCallback(() => {
    if (typeof document === "undefined") return;
    setXrayResult(analyzeLayoutXRay(document));
  }, []);

  // Refresh X-Ray overlay when toggled on or scrolled/resized
  useEffect(() => {
    if (!xrayEnabled || !mounted) return;
    runXRayScan();

    let rafId = 0;
    const scheduleScan = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        runXRayScan();
      });
    };

    window.addEventListener("scroll", scheduleScan, true);
    window.addEventListener("resize", scheduleScan);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleScan, true);
      window.removeEventListener("resize", scheduleScan);
    };
  }, [mounted, runXRayScan, xrayEnabled]);

  const handlePresetSelect = (presetId: string) => {
    const preset = BUILTIN_DESIGN_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    commitState({
      mode: state.mode,
      density: preset.density,
      motion: preset.motion,
      tokens: { ...preset.tokens },
    });
  };

  const handleModeChange = (mode: ColorMode) => {
    commitState({ ...state, mode });
  };

  const handleDensityChange = (density: DensityMode) => {
    setActivePresetId("custom");
    commitState({ ...state, density });
  };

  const handleMotionChange = (motion: MotionMode) => {
    setActivePresetId("custom");
    commitState({ ...state, motion });
  };

  const handleTokenChange = (key: string, value: string) => {
    setActivePresetId("custom");
    commitState({
      ...state,
      tokens: {
        ...state.tokens,
        [key]: value,
      },
    });
  };

  const handleTokenReset = (key: string) => {
    const nextTokens = { ...state.tokens };
    delete nextTokens[key];
    setActivePresetId("custom");
    commitState({
      ...state,
      tokens: nextTokens,
    });
  };

  const handleGroupReset = (keys: readonly string[]) => {
    const nextTokens = { ...state.tokens };
    for (const key of keys) {
      delete nextTokens[key];
    }
    const host = resolveTarget();
    if (host) {
      resetTokenPatch(host, keys);
    }
    setActivePresetId("custom");
    commitState({
      ...state,
      tokens: nextTokens,
    });
  };

  const handleSaveSnapshot = (slot: SnapshotSlotKey) => {
    setSnapshots((prev) => ({
      ...prev,
      [slot]: cloneState(state),
    }));
  };

  const handleLoadSnapshot = (slot: SnapshotSlotKey) => {
    const saved = snapshots[slot];
    if (!saved) return;
    setActivePresetId("custom");
    commitState(cloneState(saved));
  };

  const handleGeomChange = useCallback(
    (key: GeomKey, rawValue: number) => {
      if (!selected) return;
      const el = selected.element;
      const px = `${Math.round(rawValue)}px`;
      let record = elementOverridesRef.current.get(el);
      if (!record) {
        const label = selected.className
          ? `${selected.component} (.${selected.className.trim().split(/\s+/)[0]})`
          : selected.component;
        record = {
          original: captureOriginalGeom(el),
          current: {},
          label,
        };
        elementOverridesRef.current.set(el, record);
      }
      el.style[key] = px;
      record.current[key] = px;
      setSelected(readElementTelemetry(el));
      bumpGeomVersion((v) => v + 1);
      if (xrayEnabled) runXRayScan();
    },
    [runXRayScan, selected, xrayEnabled],
  );

  const handleGeomReset = useCallback(
    (key?: GeomKey) => {
      if (!selected) return;
      const el = selected.element;
      const record = elementOverridesRef.current.get(el);
      if (!record) return;
      if (key) {
        el.style[key] = record.original[key];
        delete record.current[key];
        if (Object.keys(record.current).length === 0) {
          elementOverridesRef.current.delete(el);
        }
      } else {
        restoreElementGeom(el, record.original);
        elementOverridesRef.current.delete(el);
      }
      setSelected(readElementTelemetry(el));
      bumpGeomVersion((v) => v + 1);
      if (xrayEnabled) runXRayScan();
    },
    [runXRayScan, selected, xrayEnabled],
  );

  const handleResetAll = () => {
    const host = resolveTarget();
    const keysToRemove = new Set<string>(TOKEN_CONTROLS.map((item) => item.key));
    for (const key of appliedKeysRef.current) {
      keysToRemove.add(key);
    }
    for (const key of Object.keys(state.tokens)) {
      keysToRemove.add(key);
    }

    const nextState = createDefaultInspectorState();
    setActivePresetId("default");
    setImportMessage(null);

    if (host) {
      resetTokenPatch(host, Array.from(keysToRemove));
      const baseline = hostBaselineRef.current;
      if (baseline && baseline.mode !== null) {
        host.setAttribute("data-mode", baseline.mode);
      } else {
        host.removeAttribute("data-mode");
      }
      host.removeAttribute("data-density");
      host.removeAttribute("data-motion");
      if (baseline && baseline.mode === "dark") {
        nextState.mode = "dark";
      }
    }

    for (const [el, entry] of elementOverridesRef.current.entries()) {
      restoreElementGeom(el, entry.original);
    }
    elementOverridesRef.current.clear();
    if (selected) {
      setSelected(readElementTelemetry(selected.element));
    }
    bumpGeomVersion((v) => v + 1);

    appliedKeysRef.current.clear();
    dirtyRef.current = false;
    setState(nextState);
    onPatchChange?.(nextState);
  };

  const elementOverrideList = buildElementOverrideList(
    elementOverridesRef.current,
  );
  const exportContent = useMemo(() => {
    if (exportFormat === "css") {
      return formatCssPatch(state, elementOverrideList);
    }
    if (exportFormat === "json") return formatTokensJsonPatch(state);
    return formatAIPatchBrief({
      state,
      selected,
      xrayIssues: xrayResult.issues,
      elementOverrides: elementOverrideList,
    });
  }, [elementOverrideList, exportFormat, selected, state, xrayResult.issues]);

  const handleCopyExport = async () => {
    onExport?.(exportFormat, exportContent);
    try {
      await navigator.clipboard?.writeText(exportContent);
    } catch {
      // Clipboard API may be unavailable or denied in sandboxed contexts.
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const handleApplyImport = () => {
    const parsed = parseInspectorStateJson(importText);
    if (!parsed) {
      setImportMessage({
        type: "error",
        text: "JSON 格式无效，需包含 mode、density、motion 和 tokens。",
      });
      return;
    }
    setActivePresetId("custom");
    commitState(parsed);
    setImportMessage({
      type: "success",
      text: "已应用导入的方案。",
    });
  };

  const activeComponentGroup = useMemo(() => {
    if (!selected) return null;
    const mapped = COMPONENT_TOKEN_GROUPS[selected.component];
    if (mapped) return mapped;
    return {
      label: selected.component,
      tokenKeys: DEFAULT_COMPONENT_TOKENS,
      hints: ["已提供常用样式变量，可直接调整。"],
    };
  }, [selected]);

  const changedCount = useMemo(() => {
    let count = Object.keys(state.tokens).length;
    if (state.density !== "default") count += 1;
    if (state.motion !== "default") count += 1;
    return count;
  }, [state]);

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div ref={rootRef} data-sf-devtools="true" className="sf-devtools-root">
      {/* X-Ray overlay (non-interactive) */}
      {xrayEnabled && (
        <div className="sf-devtools-xray-layer" aria-hidden="true">
          {xrayResult.boxes.map((box, index) => {
            if (box.rect.width === 0 && box.rect.height === 0) return null;
            const hasIssue = box.issues.length > 0;
            return (
              <div
                key={`${box.component}-${index}`}
                className={
                  hasIssue
                    ? "sf-devtools-xray-box sf-devtools-xray-box--warning"
                    : "sf-devtools-xray-box"
                }
                style={{
                  top: `${box.rect.top}px`,
                  left: `${box.rect.left}px`,
                  width: `${box.rect.width}px`,
                  height: `${box.rect.height}px`,
                }}
              >
                <span className="sf-devtools-xray-tag">
                  {box.component} · {box.size} · {box.width}×{box.height}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Pick mode hover highlight overlay */}
      {pickMode && hovered && (
        <div
          className="sf-devtools-pick-highlight"
          aria-hidden="true"
          style={{
            top: `${hovered.rect.top}px`,
            left: `${hovered.rect.left}px`,
            width: `${hovered.rect.width}px`,
            height: `${hovered.rect.height}px`,
          }}
        >
          <span className="sf-devtools-pick-tag">
            {hovered.component} · {hovered.width}×{hovered.height}
          </span>
        </div>
      )}

      {/* Closed floating trigger: single button, no headings or landmarks */}
      {!open ? (
        <button
          ref={barRef}
          type="button"
          className={[
            "sf-devtools-bar",
            position === "bottom-left"
              ? "sf-devtools-bar--left"
              : "sf-devtools-bar--right",
            isDraggingBar ? "sf-devtools-bar--dragging" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={
            barPosition
              ? {
                  left: `${barPosition.x}px`,
                  top: `${barPosition.y}px`,
                  right: "auto",
                  bottom: "auto",
                }
              : undefined
          }
          aria-label="样式检查"
          aria-pressed={pickMode}
          title={
            pickMode
              ? "正在选择元素（点击退出，Esc 取消）"
              : "样式检查（点击打开面板 · 右键或 Alt+点击直接选元素 · 拖动移动位置 · Alt+Shift+I）"
          }
          onPointerDown={handleBarPointerDown}
          onClick={handleBarClick}
          onContextMenu={handleBarContextMenu}
        >
          {pickMode ? (
            <Crosshair size={15} aria-hidden="true" />
          ) : (
            <PanelRight size={15} aria-hidden="true" />
          )}
          {changedCount > 0 && (
            <span className="sf-devtools-bar-dot" aria-hidden="true" />
          )}
        </button>
      ) : (
        <aside
          role="dialog"
          aria-label="样式检查"
          className={
            position === "bottom-left"
              ? "sf-devtools-drawer sf-devtools-drawer--left"
              : "sf-devtools-drawer sf-devtools-drawer--right"
          }
        >
          <div className="sf-devtools-header">
            <div className="sf-devtools-header-title">
              <PanelRight size={15} aria-hidden="true" />
              <span>样式检查</span>
              {changedCount > 0 && (
                <span className="sf-devtools-badge">{changedCount}</span>
              )}
            </div>
            <div className="sf-devtools-header-actions">
              <button
                type="button"
                className="sf-devtools-icon-btn"
                title="重置全部"
                aria-label="重置全部"
                onClick={handleResetAll}
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sf-devtools-icon-btn"
                title="关闭面板 (Esc)"
                aria-label="关闭样式检查器"
                onClick={() => {
                  setPickMode(false);
                  setOpen(false);
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="sf-devtools-tabs" role="tablist" aria-label="检查器页签">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "global"}
              className={
                activeTab === "global"
                  ? "sf-devtools-tab sf-devtools-tab--active"
                  : "sf-devtools-tab"
              }
              onClick={() => setActiveTab("global")}
            >
              全局
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "component"}
              className={
                activeTab === "component"
                  ? "sf-devtools-tab sf-devtools-tab--active"
                  : "sf-devtools-tab"
              }
              onClick={() => setActiveTab("component")}
            >
              元素
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "xray"}
              className={
                activeTab === "xray"
                  ? "sf-devtools-tab sf-devtools-tab--active"
                  : "sf-devtools-tab"
              }
              onClick={() => setActiveTab("xray")}
            >
              对齐
              {xrayResult.issues.length > 0 && (
                <span className="sf-devtools-badge sf-devtools-badge--warn">
                  {xrayResult.issues.length}
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "export"}
              className={
                activeTab === "export"
                  ? "sf-devtools-tab sf-devtools-tab--active"
                  : "sf-devtools-tab"
              }
              onClick={() => setActiveTab("export")}
            >
              导出
            </button>
          </div>

          <ScrollArea axis="vertical" className="sf-devtools-scroll">
            <div className="sf-devtools-body-inner">
            {activeTab === "global" && (
              <div role="tabpanel" className="sf-devtools-panel">
                <section className="sf-devtools-section">
                  <div className="sf-devtools-section-title">风格预设</div>
                  <div className="sf-devtools-presets">
                    {BUILTIN_DESIGN_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={
                          activePresetId === preset.id
                            ? "sf-devtools-preset sf-devtools-preset--active"
                            : "sf-devtools-preset"
                        }
                        onClick={() => handlePresetSelect(preset.id)}
                      >
                        <span className="sf-devtools-preset-name">
                          {preset.name}
                        </span>
                        <span className="sf-devtools-preset-desc">
                          {preset.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="sf-devtools-section">
                  <div className="sf-devtools-section-title">方案对比</div>
                  <div className="sf-devtools-snapshots">
                    {SNAPSHOT_SLOTS.map((slot) => {
                      const saved = snapshots[slot];
                      return (
                        <div key={slot} className="sf-devtools-snapshot-slot">
                          <button
                            type="button"
                            className={
                              saved
                                ? "sf-devtools-snapshot-load sf-devtools-snapshot-load--saved"
                                : "sf-devtools-snapshot-load"
                            }
                            disabled={!saved}
                            onClick={() => handleLoadSnapshot(slot)}
                          >
                            方案 {slot}
                            <span className="sf-devtools-snapshot-state">
                              {saved ? "切换" : "空"}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="sf-devtools-mini-btn"
                            aria-label={`保存方案 ${slot}`}
                            onClick={() => handleSaveSnapshot(slot)}
                          >
                            保存
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="sf-devtools-section">
                  <div className="sf-devtools-section-title">基础设置</div>
                  <div className="sf-devtools-mode-row">
                    <span className="sf-devtools-row-label">外观</span>
                    <div className="sf-devtools-segmented">
                      <button
                        type="button"
                        className={
                          state.mode === "light"
                            ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                            : "sf-devtools-seg-btn"
                        }
                        onClick={() => handleModeChange("light")}
                      >
                        <Sun size={12} aria-hidden="true" />
                        浅色
                      </button>
                      <button
                        type="button"
                        className={
                          state.mode === "dark"
                            ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                            : "sf-devtools-seg-btn"
                        }
                        onClick={() => handleModeChange("dark")}
                      >
                        <Moon size={12} aria-hidden="true" />
                        深色
                      </button>
                    </div>
                  </div>
                  <div className="sf-devtools-mode-row">
                    <span className="sf-devtools-row-label">密度</span>
                    <div className="sf-devtools-segmented">
                      {DENSITY_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={
                            state.density === opt.id
                              ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                              : "sf-devtools-seg-btn"
                          }
                          onClick={() => handleDensityChange(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="sf-devtools-mode-row">
                    <span className="sf-devtools-row-label">动效</span>
                    <div className="sf-devtools-segmented">
                      {MOTION_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={
                            state.motion === opt.id
                              ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                              : "sf-devtools-seg-btn"
                          }
                          onClick={() => handleMotionChange(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {GROUP_LABELS.map((group) => {
                  const controls = TOKEN_CONTROLS.filter(
                    (item) => item.group === group.id,
                  );
                  return (
                    <section key={group.id} className="sf-devtools-section">
                      <div className="sf-devtools-section-title">
                        {group.label}
                      </div>
                      <div className="sf-devtools-token-list">
                        {controls.map((meta) => {
                          const effectiveDefault =
                            state.mode === "dark" && DARK_DEFAULT_COLORS[meta.key]
                              ? DARK_DEFAULT_COLORS[meta.key]
                              : meta.defaultValue;
                          return (
                            <TokenControlRow
                              key={meta.key}
                              meta={meta}
                              defaultValue={effectiveDefault}
                              value={state.tokens[meta.key]}
                              onChange={handleTokenChange}
                              onReset={handleTokenReset}
                            />
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {activeTab === "component" && (
              <div role="tabpanel" className="sf-devtools-panel">
                <section className="sf-devtools-section">
                  <button
                    type="button"
                    aria-pressed={pickMode}
                    className={
                      pickMode
                        ? "sf-devtools-primary-btn sf-devtools-primary-btn--active"
                        : "sf-devtools-primary-btn"
                    }
                    onClick={() => setPickMode((prev) => !prev)}
                  >
                    <Crosshair size={14} aria-hidden="true" />
                    {pickMode ? "退出选择 (Esc)" : "选择元素"}
                  </button>
                  <p className="sf-devtools-help">
                    点击页面上的任意组件，查看尺寸并实时调整。
                  </p>
                </section>

                {selected && activeComponentGroup ? (
                  <>
                    <section className="sf-devtools-section">
                      <div className="sf-devtools-section-title">
                        当前元素：{activeComponentGroup.label}
                      </div>
                      <div className="sf-devtools-telemetry">
                        <div className="sf-devtools-telemetry-item">
                          <span>组件</span>
                          <code>{selected.component}</code>
                        </div>
                        <div className="sf-devtools-telemetry-item">
                          <span>规格</span>
                          <code>
                            {selected.size}
                            {selected.variant ? ` / ${selected.variant}` : ""}
                          </code>
                        </div>
                        <div className="sf-devtools-telemetry-item">
                          <span>宽高</span>
                          <code>
                            {selected.width} × {selected.height} px
                          </code>
                        </div>
                        <div className="sf-devtools-telemetry-item">
                          <span>字号 / 圆角</span>
                          <code>
                            {selected.fontSize || "-"} / {selected.radius || "-"}
                          </code>
                        </div>
                      </div>
                    </section>

                    <section className="sf-devtools-section">
                      <div className="sf-devtools-section-head">
                        <span className="sf-devtools-section-title">
                          元素尺寸与位置（实时预览）
                        </span>
                        <button
                          type="button"
                          className="sf-devtools-mini-btn"
                          onClick={() => handleGeomReset()}
                        >
                          重置本组
                        </button>
                      </div>
                      <div className="sf-devtools-token-list">
                        {GEOM_CONTROLS.map((meta) => {
                          const override = elementOverridesRef.current.get(
                            selected.element,
                          )?.current[meta.key];
                          const numeric = readElementNumericGeom(
                            selected.element,
                            meta.key,
                            selected.width,
                          );
                          const sliderVal = Math.min(
                            Math.max(numeric, meta.min),
                            meta.max,
                          );
                          return (
                            <div
                              key={meta.key}
                              className="sf-devtools-token-row"
                            >
                              <div className="sf-devtools-token-head">
                                <label
                                  htmlFor={`sdt-geom-${meta.key}`}
                                  className="sf-devtools-token-label"
                                >
                                  {meta.label}
                                </label>
                                <div className="sf-devtools-token-readout-wrap">
                                  <span className="sf-devtools-token-readout">
                                    {override ??
                                      (meta.key === "maxWidth" &&
                                      numeric === 0 &&
                                      (typeof window === "undefined" ||
                                        typeof window.getComputedStyle !==
                                          "function" ||
                                        window.getComputedStyle(
                                          selected.element,
                                        ).maxWidth === "none")
                                        ? "无限制"
                                        : `${numeric}px`)}
                                  </span>
                                  {override && (
                                    <button
                                      type="button"
                                      className="sf-devtools-icon-btn"
                                      title={`重置 ${meta.label}`}
                                      aria-label={`重置 ${meta.label}`}
                                      onClick={() => handleGeomReset(meta.key)}
                                    >
                                      <RotateCcw size={12} aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <input
                                id={`sdt-geom-${meta.key}`}
                                type="range"
                                className="sf-devtools-range"
                                min={meta.min}
                                max={meta.max}
                                step={meta.step}
                                value={sliderVal}
                                aria-label={meta.label}
                                onChange={(event) =>
                                  handleGeomChange(
                                    meta.key,
                                    Number(event.currentTarget.value),
                                  )
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <section className="sf-devtools-section">
                      <div className="sf-devtools-section-head">
                        <span className="sf-devtools-section-title">
                          样式变量
                        </span>
                        <button
                          type="button"
                          className="sf-devtools-mini-btn"
                          onClick={() =>
                            handleGroupReset(activeComponentGroup.tokenKeys)
                          }
                        >
                          重置本组
                        </button>
                      </div>
                      <div className="sf-devtools-token-list">
                        {activeComponentGroup.tokenKeys.map((key) => {
                          const meta = TOKEN_META_MAP.get(key);
                          if (!meta) return null;
                          const effectiveDefault =
                            state.mode === "dark" && DARK_DEFAULT_COLORS[meta.key]
                              ? DARK_DEFAULT_COLORS[meta.key]
                              : meta.defaultValue;
                          return (
                            <TokenControlRow
                              key={meta.key}
                              meta={meta}
                              defaultValue={effectiveDefault}
                              value={state.tokens[meta.key]}
                              onChange={handleTokenChange}
                              onReset={handleTokenReset}
                            />
                          );
                        })}
                      </div>
                    </section>

                    {activeComponentGroup.hints.length > 0 && (
                      <section className="sf-devtools-section">
                        <div className="sf-devtools-section-title">提示</div>
                        <ul className="sf-devtools-hints">
                          {activeComponentGroup.hints.map((hint) => (
                            <li key={hint}>{hint}</li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
                ) : (
                  <div className="sf-devtools-empty">
                    点击上方“选择元素”，在页面上点选任意组件。
                  </div>
                )}
              </div>
            )}

            {activeTab === "xray" && (
              <div role="tabpanel" className="sf-devtools-panel">
                <section className="sf-devtools-section">
                  <div className="sf-devtools-btn-row">
                    <button
                      type="button"
                      aria-pressed={xrayEnabled}
                      className={
                        xrayEnabled
                          ? "sf-devtools-primary-btn sf-devtools-primary-btn--active"
                          : "sf-devtools-primary-btn"
                      }
                      onClick={() => setXrayEnabled((prev) => !prev)}
                    >
                      <ScanSearch size={14} aria-hidden="true" />
                      {xrayEnabled ? "隐藏标尺" : "显示标尺"}
                    </button>
                    <button
                      type="button"
                      className="sf-devtools-secondary-btn"
                      onClick={runXRayScan}
                    >
                      重新检测
                    </button>
                  </div>
                  <p className="sf-devtools-help">
                    已检测 {xrayResult.boxes.length} 个元素，发现{" "}
                    {xrayResult.issues.length} 处异常。
                  </p>
                </section>

                <section className="sf-devtools-section">
                  <div className="sf-devtools-section-head">
                    <span className="sf-devtools-section-title">异常列表</span>
                    <span className="sf-devtools-badge sf-devtools-badge--warn">
                      {xrayResult.issues.length}
                    </span>
                  </div>
                  {xrayResult.issues.length === 0 ? (
                    <div className="sf-devtools-empty">
                      当前页面未发现对齐或尺寸异常。
                    </div>
                  ) : (
                    <div className="sf-devtools-issue-list">
                      {xrayResult.issues.map((issue) => (
                        <div key={issue.id} className="sf-devtools-issue-item">
                          <div className="sf-devtools-issue-head">
                            <span className="sf-devtools-issue-kind">
                              <AlertTriangle size={13} aria-hidden="true" />
                              {ISSUE_KIND_LABELS[issue.kind]}
                            </span>
                            <button
                              type="button"
                              className="sf-devtools-mini-btn"
                              onClick={() => {
                                issue.element.scrollIntoView({
                                  behavior: "smooth",
                                  block: "center",
                                });
                                setSelected(readElementTelemetry(issue.element));
                              }}
                            >
                              <MapPin size={11} aria-hidden="true" />
                              定位
                            </button>
                          </div>
                          <p className="sf-devtools-issue-msg">{issue.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "export" && (
              <div role="tabpanel" className="sf-devtools-panel">
                <section className="sf-devtools-section">
                  <div className="sf-devtools-segmented sf-devtools-segmented--full">
                    <button
                      type="button"
                      className={
                        exportFormat === "ai"
                          ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                          : "sf-devtools-seg-btn"
                      }
                      onClick={() => setExportFormat("ai")}
                    >
                      发给 AI
                    </button>
                    <button
                      type="button"
                      className={
                        exportFormat === "css"
                          ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                          : "sf-devtools-seg-btn"
                      }
                      onClick={() => setExportFormat("css")}
                    >
                      CSS 变量
                    </button>
                    <button
                      type="button"
                      className={
                        exportFormat === "json"
                          ? "sf-devtools-seg-btn sf-devtools-seg-btn--active"
                          : "sf-devtools-seg-btn"
                      }
                      onClick={() => setExportFormat("json")}
                    >
                      JSON
                    </button>
                  </div>

                  <textarea
                    readOnly
                    aria-label="导出内容预览"
                    className="sf-devtools-textarea"
                    rows={10}
                    value={exportContent}
                  />

                  <div className="sf-devtools-btn-row">
                    <button
                      type="button"
                      className="sf-devtools-primary-btn"
                      onClick={handleCopyExport}
                    >
                      {copied ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <Copy size={14} aria-hidden="true" />
                      )}
                      {copied ? "已复制" : "复制"}
                    </button>
                    <button
                      type="button"
                      className="sf-devtools-secondary-btn"
                      onClick={handleResetAll}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      重置全部
                    </button>
                  </div>
                </section>

                <section className="sf-devtools-section">
                  <div className="sf-devtools-section-title">
                    <Download size={12} aria-hidden="true" /> 导入方案
                  </div>
                  <textarea
                    aria-label="方案导入"
                    placeholder='{"mode":"light","density":"compact","motion":"snappy","tokens":{"--sf-control-radius":"6px"}}'
                    className="sf-devtools-textarea"
                    rows={4}
                    value={importText}
                    onChange={(event) => {
                      setImportText(event.target.value);
                      setImportMessage(null);
                    }}
                  />
                  <div className="sf-devtools-btn-row">
                    <button
                      type="button"
                      className="sf-devtools-secondary-btn"
                      onClick={handleApplyImport}
                    >
                      应用方案
                    </button>
                  </div>
                  {importMessage && (
                    <p
                      className={
                        importMessage.type === "error"
                          ? "sf-devtools-msg sf-devtools-msg--error"
                          : "sf-devtools-msg sf-devtools-msg--success"
                      }
                    >
                      {importMessage.text}
                    </p>
                  )}
                </section>
              </div>
            )}
            </div>
          </ScrollArea>
        </aside>
      )}
    </div>,
    document.body,
  );
}
