import {
  TOKEN_CONTROLS,
  type ColorMode,
  type DensityMode,
  type InspectorTokenState,
  type MotionMode,
  type TokenControlMeta,
} from "./tokens-meta";
import type { PickedComponentInfo, XRayIssue } from "./xray";

const TOKEN_META_BY_KEY = new Map<string, TokenControlMeta>(
  TOKEN_CONTROLS.map((meta) => [meta.key, meta]),
);

const VALID_MODES = new Set<ColorMode>(["light", "dark"]);
const VALID_DENSITIES = new Set<DensityMode>(["compact", "default", "comfortable"]);
const VALID_MOTIONS = new Set<MotionMode>(["snappy", "default", "calm", "off"]);
const SAFE_TOKEN_KEY = /^--[a-zA-Z0-9-]+$/;
const UNSAFE_TOKEN_VALUE = /[;{}<>]/;

type ChangedTokenEntry = {
  key: string;
  label: string;
  defaultValue: string;
  value: string;
  tokensJsonPath?: string;
  kind?: TokenControlMeta["kind"];
};

function collectChangedTokens(state: InspectorTokenState): ChangedTokenEntry[] {
  const entries: ChangedTokenEntry[] = [];
  for (const [key, rawValue] of Object.entries(state.tokens)) {
    const value = rawValue.trim();
    if (!value) continue;
    const meta = TOKEN_META_BY_KEY.get(key);
    if (meta && meta.defaultValue === value) continue;
    entries.push({
      key,
      label: meta?.label ?? key,
      defaultValue: meta?.defaultValue ?? "(未定义)",
      value,
      tokensJsonPath: meta?.tokensJsonPath,
      kind: meta?.kind,
    });
  }
  return entries;
}

function toJsonTokenValue(entry: ChangedTokenEntry): string | number {
  if (entry.kind === "px" || entry.kind === "ms" || entry.kind === "number") {
    const parsed = Number.parseFloat(entry.value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return entry.value;
}

function setNestedPath(
  target: Record<string, unknown>,
  path: string,
  value: string | number,
): void {
  const parts = path.split(".");
  let cursor = target;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    const existing = cursor[part];
    if (!existing || typeof existing !== "object" || Array.isArray(existing)) {
      cursor[part] = {};
    }
    cursor = cursor[part] as Record<string, unknown>;
  }
  cursor[parts[parts.length - 1]] = value;
}

export type ElementStyleOverride = {
  label: string;
  styles: Partial<Record<string, string>>;
};

export function formatCssPatch(
  state: InspectorTokenState,
  elementOverrides?: readonly ElementStyleOverride[],
): string {
  const attrs: string[] = [];
  if (state.mode !== "light") attrs.push(`data-mode="${state.mode}"`);
  if (state.density !== "default") attrs.push(`data-density="${state.density}"`);
  if (state.motion !== "default") attrs.push(`data-motion="${state.motion}"`);

  const changed = collectChangedTokens(state);
  const lines: string[] = [
    `/* SelfUI CSS 变量补丁 */`,
    attrs.length > 0
      ? `/* <html> 属性建议: ${attrs.join(" ")} */`
      : `/* <html> 属性: 默认 (light / default / default) */`,
    ":root {",
  ];

  if (changed.length === 0) {
    lines.push("  /* 当前无 CSS 变量覆盖 */");
  } else {
    for (const entry of changed) {
      lines.push(`  ${entry.key}: ${entry.value};`);
    }
  }

  lines.push("}");

  if (elementOverrides && elementOverrides.length > 0) {
    lines.push("");
    lines.push("/* 单元素尺寸与位置预览覆盖 */");
    for (const item of elementOverrides) {
      const decls = Object.entries(item.styles)
        .filter(([, val]) => Boolean(val))
        .map(([prop, val]) => `  ${prop}: ${val};`);
      if (decls.length === 0) continue;
      lines.push(`/* 目标: ${item.label} */`);
      lines.push("{");
      lines.push(...decls);
      lines.push("}");
    }
  }

  return lines.join("\n");
}

export function formatTokensJsonPatch(state: InspectorTokenState): string {
  const changed = collectChangedTokens(state);
  const patch: Record<string, unknown> = {};

  for (const entry of changed) {
    if (!entry.tokensJsonPath) continue;
    setNestedPath(patch, entry.tokensJsonPath, toJsonTokenValue(entry));
  }

  return JSON.stringify(patch, null, 2);
}

export function formatAIPatchBrief(options: {
  state: InspectorTokenState;
  selected?: PickedComponentInfo | null;
  xrayIssues?: readonly XRayIssue[];
  elementOverrides?: readonly ElementStyleOverride[];
}): string {
  const { state, selected, xrayIssues, elementOverrides } = options;
  const changed = collectChangedTokens(state);
  const lines: string[] = ["# SelfUI 样式调整说明", ""];

  lines.push("## 全局设置");
  lines.push(`- 外观 (\`data-mode\`): \`${state.mode}\``);
  lines.push(`- 密度 (\`data-density\`): \`${state.density}\``);
  lines.push(`- 动效 (\`data-motion\`): \`${state.motion}\``);
  lines.push("");

  if (selected) {
    lines.push("## 目标元素");
    lines.push(`- 组件: \`${selected.component}\``);
    lines.push(`- 规格 (\`size\`): \`${selected.size}\``);
    if (selected.variant) {
      lines.push(`- 变体 (\`variant\`): \`${selected.variant}\``);
    }
    lines.push(`- 宽高: \`${selected.width}px × ${selected.height}px\``);
    if (selected.fontSize) {
      lines.push(`- 字号: \`${selected.fontSize}\``);
    }
    if (selected.radius) {
      lines.push(`- 圆角: \`${selected.radius}\``);
    }
    if (selected.className) {
      lines.push(`- 类名: \`${selected.className}\``);
    }
    lines.push("");
  }

  lines.push("## 修改的 CSS 变量");
  if (changed.length === 0) {
    lines.push("- 暂无变量覆写，仅调整了全局属性或查看了元素。");
  } else {
    for (const entry of changed) {
      const jsonNote = entry.tokensJsonPath
        ? ` (tokens.json: \`${entry.tokensJsonPath}\`)`
        : "";
      lines.push(
        `- \`${entry.key}\` (${entry.label}): \`${entry.defaultValue}\` → \`${entry.value}\`${jsonNote}`,
      );
    }
  }
  lines.push("");

  if (elementOverrides && elementOverrides.length > 0) {
    lines.push("## 单元素尺寸与位置预览");
    for (const item of elementOverrides) {
      const pairs = Object.entries(item.styles)
        .filter(([, val]) => Boolean(val))
        .map(([prop, val]) => `\`${prop}: ${val}\``);
      if (pairs.length > 0) {
        lines.push(`- \`${item.label}\`: ${pairs.join("，")}`);
      }
    }
    lines.push("");
  }

  if (xrayIssues && xrayIssues.length > 0) {
    lines.push(`## 对齐检查异常 (${xrayIssues.length})`);
    for (const issue of xrayIssues) {
      lines.push(
        `- [${issue.severity}] \`${issue.kind}\` (${issue.component}): ${issue.message}`,
      );
    }
    lines.push("");
  }

  lines.push("## 应用建议");
  lines.push(
    "请将上述变量同步到 `packages/core/src/styles.css`；如涉及 `tokensJsonPath`，一并更新 `native/contracts/tokens.json` 并补充对应回归测试。",
  );

  return lines.join("\n");
}

export function parseInspectorStateJson(raw: string): InspectorTokenState | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  const { mode, density, motion, tokens } = record;

  if (typeof mode !== "string" || !VALID_MODES.has(mode as ColorMode)) {
    return null;
  }
  if (
    typeof density !== "string" ||
    !VALID_DENSITIES.has(density as DensityMode)
  ) {
    return null;
  }
  if (typeof motion !== "string" || !VALID_MOTIONS.has(motion as MotionMode)) {
    return null;
  }
  if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) {
    return null;
  }

  const cleanTokens: Record<string, string> = {};
  for (const [key, value] of Object.entries(tokens as Record<string, unknown>)) {
    if (!SAFE_TOKEN_KEY.test(key)) return null;
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (trimmed.length > 128 || UNSAFE_TOKEN_VALUE.test(trimmed)) return null;
    cleanTokens[key] = trimmed;
  }

  return {
    mode: mode as ColorMode,
    density: density as DensityMode,
    motion: motion as MotionMode,
    tokens: cleanTokens,
  };
}
