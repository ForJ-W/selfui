export type DocCategory = "core" | "application" | "auth" | "account" | "utils";
export type DocKind = "component" | "hook" | "utility";
export type DocCollection = "components" | "applications";

export type ApiRow = {
  name: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
  description: string;
};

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
};

export const docCollections: {
  id: DocCollection;
  label: string;
  eyebrow: string;
  description: string;
  categoryIds: DocCategory[];
}[] = [
  {
    id: "components",
    label: "组件集",
    eyebrow: "COMPONENT SET",
    description: "交互基础与工具函数",
    categoryIds: ["core", "utils"],
  },
  {
    id: "applications",
    label: "应用集",
    eyebrow: "APPLICATION SET",
    description: "应用外壳、认证与账户集成",
    categoryIds: ["application", "auth", "account"],
  },
];

export const docCategories: {
  id: DocCategory;
  collection: DocCollection;
  label: string;
  packageName: string;
  description: string;
}[] = [
  {
    id: "core",
    collection: "components",
    label: "基础组件",
    packageName: "@selfui/core",
    description: "交互原语、表单、反馈、弹层与应用界面基础。",
  },
  {
    id: "application",
    collection: "applications",
    label: "应用骨架",
    packageName: "@selfui/application",
    description: "应用外壳、表单弹层、加载与错误边界。",
  },
  {
    id: "auth",
    collection: "applications",
    label: "认证流程",
    packageName: "@selfui/auth",
    description: "登录、错误恢复与 OIDC 设置集成。",
  },
  {
    id: "account",
    collection: "applications",
    label: "账户中心",
    packageName: "@selfui/account",
    description: "账户资料、安全操作与 OAuth 绑定。",
  },
  {
    id: "utils",
    collection: "components",
    label: "工具函数",
    packageName: "@selfui/utils",
    description: "不依赖 React 的确定性格式化与校验函数。",
  },
];
