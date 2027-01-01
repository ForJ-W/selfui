export type TokenGroup = "theme" | "control" | "typography" | "motion";

export type TokenControlKind = "color" | "px" | "ms" | "number";

export type TokenControlMeta = {
  key: string;
  label: string;
  group: TokenGroup;
  kind: TokenControlKind;
  defaultValue: string;
  min?: number;
  max?: number;
  step?: number;
  tokensJsonPath?: string;
};

export type DensityMode = "compact" | "default" | "comfortable";

export type MotionMode = "snappy" | "default" | "calm" | "off";

export type ColorMode = "light" | "dark";

export type InspectorTokenState = {
  mode: ColorMode;
  density: DensityMode;
  motion: MotionMode;
  tokens: Record<string, string>;
};

export type DesignPreset = {
  id: string;
  name: string;
  description: string;
  density: DensityMode;
  motion: MotionMode;
  tokens: Record<string, string>;
};

export const TOKEN_CONTROLS: readonly TokenControlMeta[] = [
  // Theme colors
  {
    key: "--accent",
    label: "强调色",
    group: "theme",
    kind: "color",
    defaultValue: "#20252b",
    tokensJsonPath: "colors.accent",
  },
  {
    key: "--accent-hover",
    label: "强调悬停色",
    group: "theme",
    kind: "color",
    defaultValue: "#111418",
    tokensJsonPath: "colors.accentHover",
  },
  {
    key: "--canvas",
    label: "页面画布",
    group: "theme",
    kind: "color",
    defaultValue: "#f7f9fb",
    tokensJsonPath: "colors.canvas",
  },
  {
    key: "--surface",
    label: "主表面",
    group: "theme",
    kind: "color",
    defaultValue: "#ffffff",
    tokensJsonPath: "colors.surface",
  },
  {
    key: "--surface-soft",
    label: "次表面",
    group: "theme",
    kind: "color",
    defaultValue: "#f3f5f7",
    tokensJsonPath: "colors.surfaceSoft",
  },
  {
    key: "--line",
    label: "弱边框",
    group: "theme",
    kind: "color",
    defaultValue: "#e3e6e9",
    tokensJsonPath: "colors.line",
  },
  {
    key: "--line-strong",
    label: "强边框",
    group: "theme",
    kind: "color",
    defaultValue: "#cbd1d8",
    tokensJsonPath: "colors.lineStrong",
  },
  {
    key: "--ink",
    label: "主文字",
    group: "theme",
    kind: "color",
    defaultValue: "#202124",
    tokensJsonPath: "colors.ink",
  },
  {
    key: "--muted",
    label: "次要文字",
    group: "theme",
    kind: "color",
    defaultValue: "#657080",
    tokensJsonPath: "colors.muted",
  },

  // Control geometry
  {
    key: "--sf-control-radius",
    label: "控件圆角",
    group: "control",
    kind: "px",
    defaultValue: "8px",
    min: 0,
    max: 24,
    step: 1,
    tokensJsonPath: "radius.control",
  },
  {
    key: "--sf-control-radius-sm",
    label: "小号控件圆角",
    group: "control",
    kind: "px",
    defaultValue: "7px",
    min: 0,
    max: 20,
    step: 1,
    tokensJsonPath: "radius.small",
  },
  {
    key: "--sf-control-height-sm",
    label: "小号控件高度",
    group: "control",
    kind: "px",
    defaultValue: "32px",
    min: 24,
    max: 44,
    step: 1,
    tokensJsonPath: "size.controlSmall",
  },
  {
    key: "--sf-control-height-md",
    label: "默认控件高度",
    group: "control",
    kind: "px",
    defaultValue: "40px",
    min: 28,
    max: 56,
    step: 1,
    tokensJsonPath: "size.controlDefault",
  },
  {
    key: "--sf-control-height-lg",
    label: "大号控件高度",
    group: "control",
    kind: "px",
    defaultValue: "46px",
    min: 34,
    max: 64,
    step: 1,
    tokensJsonPath: "size.controlLarge",
  },
  {
    key: "--sf-control-px-md",
    label: "控件水平内边距",
    group: "control",
    kind: "px",
    defaultValue: "12px",
    min: 4,
    max: 28,
    step: 1,
  },
  {
    key: "--sf-btn-px-md",
    label: "按钮水平内边距",
    group: "control",
    kind: "px",
    defaultValue: "14px",
    min: 6,
    max: 32,
    step: 1,
  },
  {
    key: "--sf-btn-radius",
    label: "按钮圆角",
    group: "control",
    kind: "px",
    defaultValue: "8px",
    min: 0,
    max: 24,
    step: 1,
  },
  {
    key: "--sf-field-gap",
    label: "字段标签间距",
    group: "control",
    kind: "px",
    defaultValue: "6px",
    min: 0,
    max: 20,
    step: 1,
  },
  {
    key: "--sf-field-label-width",
    label: "水平标签宽度",
    group: "control",
    kind: "px",
    defaultValue: "96px",
    min: 56,
    max: 200,
    step: 4,
  },
  {
    key: "--radius",
    label: "面板基础圆角",
    group: "control",
    kind: "px",
    defaultValue: "10px",
    min: 0,
    max: 24,
    step: 1,
    tokensJsonPath: "radius.panel",
  },

  // Typography
  {
    key: "--sf-field-label-size-sm",
    label: "小号标签字号",
    group: "typography",
    kind: "px",
    defaultValue: "12px",
    min: 10,
    max: 16,
    step: 1,
  },
  {
    key: "--sf-field-label-size-md",
    label: "默认标签字号",
    group: "typography",
    kind: "px",
    defaultValue: "13px",
    min: 11,
    max: 18,
    step: 1,
  },
  {
    key: "--sf-field-label-size-lg",
    label: "大号标签字号",
    group: "typography",
    kind: "px",
    defaultValue: "14px",
    min: 12,
    max: 20,
    step: 1,
  },
  {
    key: "--weight-ui",
    label: "界面字重",
    group: "typography",
    kind: "number",
    defaultValue: "500",
    min: 400,
    max: 700,
    step: 10,
    tokensJsonPath: "weight.ui",
  },
  {
    key: "--weight-label",
    label: "标签字重",
    group: "typography",
    kind: "number",
    defaultValue: "520",
    min: 400,
    max: 700,
    step: 10,
    tokensJsonPath: "weight.label",
  },
  {
    key: "--weight-heading",
    label: "标题字重",
    group: "typography",
    kind: "number",
    defaultValue: "650",
    min: 500,
    max: 800,
    step: 10,
    tokensJsonPath: "weight.heading",
  },

  // Motion
  {
    key: "--motion-fast",
    label: "快速动效时长",
    group: "motion",
    kind: "ms",
    defaultValue: "200ms",
    min: 0,
    max: 600,
    step: 10,
    tokensJsonPath: "motion.fastMs",
  },
  {
    key: "--motion-base",
    label: "基础动效时长",
    group: "motion",
    kind: "ms",
    defaultValue: "340ms",
    min: 0,
    max: 800,
    step: 10,
    tokensJsonPath: "motion.baseMs",
  },
  {
    key: "--motion-slow",
    label: "慢速动效时长",
    group: "motion",
    kind: "ms",
    defaultValue: "520ms",
    min: 0,
    max: 1200,
    step: 10,
    tokensJsonPath: "motion.slowMs",
  },
];

export const BUILTIN_DESIGN_PRESETS: readonly DesignPreset[] = [
  {
    id: "default",
    name: "SelfUI 默认",
    description: "中性克制，保持默认圆角、比例与动效。",
    density: "default",
    motion: "default",
    tokens: {},
  },
  {
    id: "linear-compact",
    name: "锐利紧凑",
    description: "圆角更利落，高度更紧凑，适合高频工具页。",
    density: "compact",
    motion: "snappy",
    tokens: {
      "--sf-control-radius": "6px",
      "--sf-control-radius-sm": "5px",
      "--sf-btn-radius": "6px",
      "--radius": "6px",
      "--sf-control-height-sm": "28px",
      "--sf-control-height-md": "34px",
      "--sf-control-height-lg": "40px",
      "--sf-control-px-md": "10px",
      "--sf-btn-px-md": "12px",
      "--sf-field-gap": "4px",
      "--line": "#d5dae0",
      "--line-strong": "#b6bec8",
    },
  },
  {
    id: "soft-calm",
    name: "柔和舒展",
    description: "圆角更柔和，留白更宽裕，适合阅读与内容页。",
    density: "comfortable",
    motion: "calm",
    tokens: {
      "--sf-control-radius": "12px",
      "--sf-control-radius-sm": "10px",
      "--sf-btn-radius": "12px",
      "--radius": "12px",
      "--sf-control-height-sm": "36px",
      "--sf-control-height-md": "44px",
      "--sf-control-height-lg": "50px",
      "--sf-control-px-md": "16px",
      "--sf-btn-px-md": "18px",
      "--sf-field-gap": "10px",
    },
  },
  {
    id: "dense-console",
    name: "高密度后台",
    description: "压缩控件高度与内边距，一屏容纳更多信息。",
    density: "compact",
    motion: "snappy",
    tokens: {
      "--sf-control-radius": "6px",
      "--sf-control-radius-sm": "4px",
      "--sf-btn-radius": "6px",
      "--radius": "6px",
      "--sf-control-height-sm": "28px",
      "--sf-control-height-md": "32px",
      "--sf-control-height-lg": "38px",
      "--sf-control-px-md": "8px",
      "--sf-btn-px-md": "8px",
      "--sf-field-gap": "4px",
      "--sf-field-label-size-sm": "11px",
      "--sf-field-label-size-md": "12px",
      "--sf-field-label-size-lg": "13px",
    },
  },
];

export const COMPONENT_TOKEN_GROUPS: Record<
  string,
  { label: string; tokenKeys: string[]; hints: string[] }
> = {
  button: {
    label: "按钮 Button",
    tokenKeys: [
      "--sf-btn-radius",
      "--sf-btn-px-md",
      "--sf-control-height-sm",
      "--sf-control-height-md",
      "--sf-control-height-lg",
      "--accent",
      "--accent-hover",
      "--weight-ui",
    ],
    hints: [
      "同行按钮与输入框应共享同一档 size 与控件高度变量。",
      "若图标按钮与文本按钮混排，请保留 icon 尺寸规范。",
    ],
  },
  input: {
    label: "输入框 Input",
    tokenKeys: [
      "--sf-control-radius",
      "--sf-control-radius-sm",
      "--sf-control-height-sm",
      "--sf-control-height-md",
      "--sf-control-height-lg",
      "--sf-control-px-md",
      "--line",
      "--line-strong",
    ],
    hints: [
      "确保与相邻 Select / Button 的高度偏差不超过 2px。",
      "深浅模式下检查 --line 与 --surface 的对比度。",
    ],
  },
  select: {
    label: "选择器 Select",
    tokenKeys: [
      "--sf-control-radius",
      "--sf-control-radius-sm",
      "--sf-control-height-sm",
      "--sf-control-height-md",
      "--sf-control-height-lg",
      "--sf-control-px-md",
      "--line",
      "--line-strong",
    ],
    hints: [
      "与 Field 同处时应同步 controlSize / size 属性。",
      "下拉面板圆角通常与 --radius 协调。",
    ],
  },
  "search-select": {
    label: "可搜索选择 SearchSelect",
    tokenKeys: [
      "--sf-control-radius",
      "--sf-control-radius-sm",
      "--sf-control-height-sm",
      "--sf-control-height-md",
      "--sf-control-height-lg",
      "--sf-control-px-md",
      "--line",
      "--line-strong",
    ],
    hints: [
      "保持触发器高度与默认 Input / Select 完全一致。",
      "搜索输入行内边距建议与 --sf-control-px-md 对齐。",
    ],
  },
  "dynamic-tags": {
    label: "动态标签 DynamicTags",
    tokenKeys: [
      "--sf-control-radius",
      "--sf-control-radius-sm",
      "--sf-control-height-sm",
      "--sf-control-height-md",
      "--sf-control-height-lg",
      "--sf-control-px-md",
      "--line",
      "--surface-soft",
    ],
    hints: [
      "单行状态下最小高度应与同档控件一致。",
      "标签圆角可略小于容器圆角以形成层次。",
    ],
  },
  "text-field": {
    label: "文本字段 TextField",
    tokenKeys: [
      "--sf-field-label-width",
      "--sf-field-gap",
      "--sf-control-height-md",
      "--sf-control-radius",
      "--sf-control-px-md",
      "--line",
      "--surface",
    ],
    hints: [
      "水平表单可通过 --sf-field-label-width 统一调节标签列宽与输入框起始位置。",
      "若需微调单个元素宽度或位置，可直接拖动上方“元素尺寸与位置”滑块预览。",
    ],
  },
  field: {
    label: "字段容器 Field",
    tokenKeys: [
      "--sf-field-gap",
      "--sf-field-label-width",
      "--sf-field-label-size-sm",
      "--sf-field-label-size-md",
      "--sf-field-label-size-lg",
      "--weight-label",
      "--muted",
    ],
    hints: [
      "Field 的 controlSize 应与内部控件 size 保持一致，避免对齐检测提示异常。",
      "水平布局可通过 --sf-field-label-width 统一对齐标签列。",
    ],
  },
  form: {
    label: "表单 Form",
    tokenKeys: [
      "--sf-field-gap",
      "--sf-field-label-width",
      "--sf-field-label-size-md",
      "--sf-control-height-md",
      "--sf-control-radius",
      "--sf-btn-px-md",
    ],
    hints: [
      "表单内所有字段优先通过密度属性整体切换节奏。",
      "底部操作按钮与表单输入控件建议保持同档高度。",
    ],
  },
  card: {
    label: "卡片 Card",
    tokenKeys: [
      "--radius",
      "--surface",
      "--surface-soft",
      "--line",
      "--line-strong",
      "--weight-heading",
    ],
    hints: [
      "卡片圆角 --radius 通常等于或略大于内部控件圆角 --sf-control-radius。",
      "使用弱边框 --line 区分层级，避免过重阴影。",
    ],
  },
  dialog: {
    label: "对话框 Dialog",
    tokenKeys: [
      "--radius",
      "--surface",
      "--line",
      "--weight-heading",
      "--motion-fast",
      "--motion-base",
    ],
    hints: [
      "遮罩与弹层动效统一受 --motion-fast / --motion-base 控制。",
      "弹层底部操作按钮需与弹窗主体留白协调。",
    ],
  },
  "confirm-dialog": {
    label: "确认框 ConfirmDialog",
    tokenKeys: [
      "--radius",
      "--surface",
      "--line",
      "--danger",
      "--muted",
      "--weight-heading",
      "--motion-fast",
    ],
    hints: [
      "图标与标题、说明采用横向紧凑排布，避免顶部留白过大。",
      "危险操作主色受 --danger 控制，次要说明文字受 --muted 控制。",
    ],
  },
  tabs: {
    label: "选项卡 Tabs",
    tokenKeys: [
      "--sf-control-radius",
      "--sf-control-radius-sm",
      "--sf-control-height-sm",
      "--accent",
      "--muted",
      "--motion-fast",
      "--weight-ui",
    ],
    hints: [
      "切换高亮滑动动画依赖 --motion-fast。",
      "选中项文本与次要项 --muted 需保持清晰对比度。",
    ],
  },
  switch: {
    label: "开关 Switch",
    tokenKeys: ["--accent", "--line-strong", "--surface", "--motion-fast"],
    hints: [
      "拨动动画跟随 --motion-fast 与全局 data-motion。",
      "关闭态轨道颜色受 --line-strong 影响。",
    ],
  },
  checkbox: {
    label: "复选框 Checkbox",
    tokenKeys: [
      "--sf-control-radius-sm",
      "--accent",
      "--line-strong",
      "--weight-label",
      "--motion-fast",
    ],
    hints: [
      "勾选框圆角建议参考 --sf-control-radius-sm。",
      "多选列表标签字重与 --weight-label 保持一致。",
    ],
  },
  tag: {
    label: "标签 Tag",
    tokenKeys: [
      "--sf-control-radius-sm",
      "--surface-soft",
      "--line",
      "--muted",
      "--weight-ui",
    ],
    hints: [
      "浅底标签通常基于 --surface-soft 与 --line 搭配。",
      "紧凑密度下可适度下调小圆角以维持利落感。",
    ],
  },
  badge: {
    label: "徽标 Badge",
    tokenKeys: [
      "--accent",
      "--surface-soft",
      "--line",
      "--weight-ui",
      "--motion-fast",
    ],
    hints: [
      "计数徽标优先保持高对比度，避免与背景表面混淆。",
      "状态变化过渡依赖 --motion-fast。",
    ],
  },
};

export function createDefaultInspectorState(): InspectorTokenState {
  return {
    mode: "light",
    density: "default",
    motion: "default",
    tokens: {},
  };
}

export function applyTokenPatch(
  target: HTMLElement,
  state: InspectorTokenState,
): void {
  target.setAttribute("data-mode", state.mode);

  if (state.density === "default") {
    target.removeAttribute("data-density");
  } else {
    target.setAttribute("data-density", state.density);
  }

  if (state.motion === "default") {
    target.removeAttribute("data-motion");
  } else {
    target.setAttribute("data-motion", state.motion);
  }

  const knownKeys = new Set(TOKEN_CONTROLS.map((item) => item.key));
  for (const key of knownKeys) {
    const value = state.tokens[key];
    if (typeof value === "string" && value.trim().length > 0) {
      target.style.setProperty(key, value.trim());
    } else {
      target.style.removeProperty(key);
    }
  }

  for (const [key, value] of Object.entries(state.tokens)) {
    if (knownKeys.has(key)) continue;
    if (typeof value === "string" && value.trim().length > 0) {
      target.style.setProperty(key, value.trim());
    } else {
      target.style.removeProperty(key);
    }
  }
}

export function resetTokenPatch(
  target: HTMLElement,
  keys: readonly string[],
): void {
  for (const key of keys) {
    target.style.removeProperty(key);
  }
}
