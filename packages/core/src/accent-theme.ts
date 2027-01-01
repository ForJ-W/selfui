const ACCENT_VARIABLES = [
  "--accent",
  "--accent-hover",
  "--accent-soft",
  "--accent-ink",
  "--on-accent",
  "--accent-alpha-20",
  "--accent-alpha-30",
  "--accent-alpha-40",
  "--accent-alpha-50",
] as const;

function parseHexRgb(hex: string): { r: number; g: number; b: number } | null {
  const cleaned = hex.trim().replace(/^#/, "");
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : cleaned;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function toHex(r: number, g: number, b: number) {
  const clampByte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clampByte(r).toString(16).padStart(2, "0")}${clampByte(g).toString(16).padStart(2, "0")}${clampByte(b).toString(16).padStart(2, "0")}`;
}

function relativeLuminance(r: number, g: number, b: number) {
  const linear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Dynamically applies a host-selected accent color to SelfUI CSS tokens. */
export function applyAccentPalette(
  hexColor: string,
  options?: { dark?: boolean; target?: HTMLElement },
) {
  const rgb = parseHexRgb(hexColor);
  if (!rgb) return false;
  const target =
    options?.target ??
    (typeof document !== "undefined" ? document.documentElement : undefined);
  if (!target) return false;

  const isDark =
    options?.dark ??
    (target.dataset.mode === "dark" || target.dataset.theme === "dark");

  const accent = toHex(rgb.r, rgb.g, rgb.b);
  const accentHover = isDark
    ? toHex(rgb.r + (255 - rgb.r) * 0.14, rgb.g + (255 - rgb.g) * 0.14, rgb.b + (255 - rgb.b) * 0.14)
    : toHex(rgb.r * 0.86, rgb.g * 0.86, rgb.b * 0.86);
  const accentSoft = isDark
    ? toHex(rgb.r * 0.2, rgb.g * 0.25, rgb.b * 0.3)
    : toHex(rgb.r + (255 - rgb.r) * 0.88, rgb.g + (255 - rgb.g) * 0.88, rgb.b + (255 - rgb.b) * 0.88);
  const accentInk = isDark
    ? toHex(rgb.r + (255 - rgb.r) * 0.35, rgb.g + (255 - rgb.g) * 0.35, rgb.b + (255 - rgb.b) * 0.35)
    : toHex(rgb.r * 0.75, rgb.g * 0.75, rgb.b * 0.75);
  const onAccent = relativeLuminance(rgb.r, rgb.g, rgb.b) > 0.5 ? "#111418" : "#ffffff";

  target.style.setProperty("--accent", accent);
  target.style.setProperty("--accent-hover", accentHover);
  target.style.setProperty("--accent-soft", accentSoft);
  target.style.setProperty("--accent-ink", accentInk);
  target.style.setProperty("--on-accent", onAccent);
  target.style.setProperty("--accent-alpha-20", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`);
  target.style.setProperty("--accent-alpha-30", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`);
  target.style.setProperty("--accent-alpha-40", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`);
  target.style.setProperty("--accent-alpha-50", `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`);
  return true;
}

/** Clears dynamic accent overrides so static SelfUI theme tokens apply again. */
export function resetAccentPalette(target?: HTMLElement) {
  const el =
    target ??
    (typeof document !== "undefined" ? document.documentElement : undefined);
  if (!el) return;
  for (const key of ACCENT_VARIABLES) {
    el.style.removeProperty(key);
  }
}
