export type DocCategory = "core" | "application" | "chat" | "auth" | "account" | "utils";
export type DocKind = "component" | "hook" | "utility";
export type DocCollection = "components" | "tools";

export type ApiRow = {
  name: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
  description: string;
};

export type DocTone = "neutral" | "accent" | "success" | "warning" | "danger";

export type DocState = {
  label: string;
  description: string;
  tone?: DocTone;
};

export type NativeParityStatus =
  | "verified"
  | "source-unverified"
  | "not-implemented";

export type NativeParityRow = {
  platform: "Web" | "Windows" | "Android" | "macOS" | "iOS";
  toolkit: string;
  status: NativeParityStatus;
  note: string;
};

export type DocRecipe = {
  title: string;
  description: string;
  code: string;
};

/**
 * Public documentation metadata. Base fields are required for every capability;
 * the richer fields are optional so a new capability can ship its canonical
 * preview and API immediately, then add guidance without blocking the registry.
 */
export type ComponentDoc = {
  id: string;
  name: string;
  category: DocCategory;
  kind: DocKind;
  summary: string;
  description: string;
  importStatement: string;
  usage: string;
  api: ApiRow[];
  notes: string[];
  whenToUse?: string[];
  avoid?: string[];
  anatomy?: string[];
  states?: DocState[];
  accessibility?: string[];
  responsive?: string[];
  nativeParity?: NativeParityRow[];
  related?: string[];
  recipes?: DocRecipe[];
  tokens?: string[];
  since?: string;
};

export const docCollections: { id: DocCollection; label: string; description: string }[] = [
  { id: "components", label: "组件", description: "独立实现、预览和验证的公共 UI 能力" },
  { id: "tools", label: "工具", description: "可复用 hooks、格式化与校验工具" },
];

// Packages describe implementation ownership, not application navigation.
export const docCategories: {
  id: DocCategory;
  label: string;
  packageName: string;
  description: string;
  toolCopy?: { label: string; description: string };
}[] = [
  { id: "core", label: "基础组件", packageName: "@selfui/core", description: "交互原语、表单、反馈与弹层。", toolCopy: { label: "基础工具", description: "公共界面使用的 hooks 与类名工具。" } },
  { id: "application", label: "应用基础组件", packageName: "@selfui/application", description: "可被不同应用组合的布局、结构化弹层与状态边界。" },
  { id: "chat", label: "聊天组件", packageName: "@selfui/application", description: "独立的对话布局、内容、工具过程、批准与输入组件。" },
  { id: "auth", label: "认证组件", packageName: "@selfui/auth", description: "独立的认证展示与设置表单，不持有认证运行时。" },
  { id: "account", label: "账户组件", packageName: "@selfui/account", description: "账户表单与安全弹层。", toolCopy: { label: "账户工具", description: "账户展示需要的纯函数。" } },
  { id: "utils", label: "通用工具", packageName: "@selfui/utils", description: "不依赖 React 的确定性格式化与校验函数。" },
];
