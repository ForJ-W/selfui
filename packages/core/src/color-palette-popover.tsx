import { useState, type ReactElement } from "react";
import { Check, Eraser } from "lucide-react";
import { Popover } from "./catalogue-overlays";
import { cn } from "./cn";
import { Button, Input } from "./index";

export const DEFAULT_COLOR_PALETTE = [
  "#000000",
  "#1f2937",
  "#374151",
  "#4b5563",
  "#6b7280",
  "#9ca3af",
  "#d1d5db",
  "#ffffff",
  "#7f1d1d",
  "#7c2d12",
  "#78350f",
  "#14532d",
  "#134e4a",
  "#1e3a8a",
  "#4c1d95",
  "#831843",
  "#b91c1c",
  "#c2410c",
  "#b45309",
  "#15803d",
  "#0f766e",
  "#1d4ed8",
  "#6d28d9",
  "#be185d",
  "#dc2626",
  "#ea580c",
  "#d97706",
  "#16a34a",
  "#0d9488",
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f87171",
  "#fb923c",
  "#fbbf24",
  "#4ade80",
  "#2dd4bf",
  "#60a5fa",
  "#a78bfa",
  "#f472b6",
  "#fecaca",
  "#fed7aa",
  "#fef08a",
  "#bbf7d0",
  "#99f6e4",
  "#bae6fd",
  "#ddd6fe",
  "#fbcfe8",
] as const;

export type ColorPalettePopoverProps = {
  trigger: ReactElement;
  label?: string;
  value?: string;
  colors?: readonly string[];
  onSelect: (color: string | null) => void;
  allowClear?: boolean;
  clearLabel?: string;
  showIndicator?: boolean;
  align?: "start" | "end";
  className?: string;
};

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function isLightHex(hex: string): boolean {
  const raw = hex.replace(/^#/, "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : raw.slice(0, 6);
  if (full.length !== 6) return false;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.58;
}

export function ColorPalettePopover({
  trigger,
  label = "选择颜色",
  value,
  colors = DEFAULT_COLOR_PALETTE,
  onSelect,
  allowClear = true,
  clearLabel = "清除颜色",
  showIndicator = false,
  align = "start",
  className,
}: ColorPalettePopoverProps) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(value ?? "");

  function applyColor(next: string | null) {
    onSelect(next);
    setOpen(false);
  }

  function submitCustom() {
    const trimmed = custom.trim();
    if (!HEX_COLOR_RE.test(trimmed)) return;
    applyColor(trimmed);
  }

  const popover = (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setCustom(value ?? "");
      }}
      label={label}
      align={align}
      trigger={trigger}
      className={cn("ui-color-palette-popover", className)}
    >
      <div className="ui-color-palette-body">
        <div className="ui-color-palette-grid" role="radiogroup" aria-label={label}>
          {colors.map((color) => {
            const active = value?.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={color}
                className="ui-color-palette-swatch"
                data-active={active ? "true" : undefined}
                style={{
                  backgroundColor: color,
                  color: isLightHex(color) ? "#111827" : "#ffffff",
                }}
                onClick={() => applyColor(color)}
              >
                {active && <Check size={12} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="ui-color-palette-custom">
          <Input
            size="small"
            value={custom}
            placeholder="#2563eb"
            aria-label="自定义色值"
            onChange={(event) => setCustom(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                submitCustom();
              }
            }}
          />
          <Button
            size="small"
            variant="secondary"
            disabled={!HEX_COLOR_RE.test(custom.trim())}
            onClick={submitCustom}
          >
            应用
          </Button>
        </div>
        {allowClear && (
          <Button
            size="small"
            variant="ghost"
            className="ui-color-palette-clear"
            onClick={() => applyColor(null)}
          >
            <Eraser size={14} aria-hidden="true" />
            {clearLabel}
          </Button>
        )}
      </div>
    </Popover>
  );

  if (!showIndicator) return popover;

  return (
    <span className="ui-color-palette-trigger-wrap">
      {popover}
      <span
        className="ui-color-palette-indicator"
        aria-hidden="true"
        style={{ backgroundColor: value || "currentColor" }}
      />
    </span>
  );
}
