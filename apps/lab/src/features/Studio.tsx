import {
  Avatar,
  Badge,
  Button,
  Card,
  CheckboxField,
  CheckboxGroup,
  CodeBlock,
  CopyValue,
  EmptyState,
  ErrorNotice,
  Field,
  Input,
  KeyValue,
  Meter,
  PageHeader,
  Pagination,
  Progress,
  ResourceList,
  ScrollArea,
  Statistic,
  Timeline,
  SearchField,
  Select,
  Switch,
  Tag,
  useToast,
  type Tone,
} from "@selfui/core";
import {
  AlignLeft,
  ArrowUpRight,
  BadgeCheck,
  CheckSquare,
  Columns3,
  Copy,
  CreditCard,
  Eye,
  GripVertical,
  Heading1,
  Image,
  Info,
  LayoutGrid,
  ListFilter,
  Maximize2,
  Minus,
  Monitor,
  MousePointerClick,
  PanelLeft,
  PanelTop,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Square,
  Table2,
  Tag as TagIcon,
  TextCursorInput,
  ToggleRight,
  Trash2,
  Type,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ApplicationTemplatePartPreview,
  applicationTemplateCatalog,
  applicationTemplateIdFromKind,
  applicationTemplateKind,
  type ApplicationTemplateId,
  type ApplicationTemplateBlockKind,
  type ApplicationTemplatePartId,
  type ApplicationTemplateVariant,
} from "./ApplicationTemplates";
import { BrandMark, BrandWordmark } from "../components/BrandMark";
import type { DemoPage } from "../navigation";

type StudioTheme = {
  accent: string;
  surface: string;
  canvas: string;
  radius: number;
  weight: number;
};

type BlockWidth = "full" | "half" | "third";
type CanvasSize = "desktop" | "tablet" | "mobile";
type LibraryTab = "components" | "templates";
type ButtonVariant = ApplicationTemplateVariant;

type PrimitiveBlockKind =
  | "page-header"
  | "section"
  | "columns"
  | "divider"
  | "spacer"
  | "heading"
  | "text"
  | "button"
  | "badge"
  | "tag"
  | "avatar"
  | "image"
  | "card"
  | "resource-list"
  | "statistic"
  | "timeline"
  | "progress"
  | "meter"
  | "code-block"
  | "input"
  | "select"
  | "checkbox-field"
  | "checkbox-group"
  | "switch"
  | "search"
  | "table"
  | "key-value"
  | "pagination"
  | "empty-state"
  | "error-notice"
  | "top-nav"
  | "side-nav";

type BlockKind = PrimitiveBlockKind | ApplicationTemplateBlockKind;

type CanvasRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type PageBlock = CanvasRect & {
  instanceId: string;
  kind: PrimitiveBlockKind;
  templatePart?: {
    source: ApplicationTemplateId;
    id: ApplicationTemplatePartId;
  };
  title: string;
  description: string;
  items: string;
  actionLabel: string;
  imageUrl: string;
  showAction: boolean;
  tone: Tone;
  variant: ButtonVariant;
};

type TemplateBlockSpec = Omit<
  PageBlock,
  "instanceId" | "x" | "y" | "w" | "h"
> & {
  x: number;
  y: number;
  w: number;
  h: number;
};

type ResizeHandle = "n" | "e" | "s" | "w" | "ne" | "nw" | "se" | "sw";

type ActiveGesture =
  | {
      type: "move";
      pointerId: number;
      instanceId: string;
      startClientX: number;
      startClientY: number;
      startRect: CanvasRect;
      canvasWidth: number;
    }
  | {
      type: "resize";
      pointerId: number;
      instanceId: string;
      handle: ResizeHandle;
      startClientX: number;
      startClientY: number;
      startRect: CanvasRect;
      canvasWidth: number;
    };

type BlockGroup =
  | "功能模板"
  | "应用外壳"
  | "认证模板"
  | "账户模板"
  | "布局结构"
  | "内容展示"
  | "表单控件"
  | "数据与反馈"
  | "页面导航";

type BlockDefinition = {
  kind: BlockKind;
  label: string;
  summary: string;
  group: BlockGroup;
  defaultWidth: BlockWidth;
  icon: LucideIcon;
  defaultTitle: string;
  defaultDescription: string;
  titleLabel?: string;
  descriptionLabel?: string;
  itemsLabel?: string;
  defaultItems?: string;
  supportsAction?: boolean;
  supportsTone?: boolean;
  supportsVariant?: boolean;
  defaultActionLabel?: string;
  defaultHeight?: number;
  defaultShowAction?: boolean;
};

type ThemeTokenStyle = CSSProperties & Record<`--${string}`, string>;

const COMPONENT_MIME = "application/x-selfui-builder-block";

const defaultTheme: StudioTheme = {
  accent: "#20252b",
  surface: "#ffffff",
  canvas: "#f5f7f9",
  radius: 10,
  weight: 500,
};

const canvasOptions: {
  value: CanvasSize;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: "desktop", label: "桌面", icon: Monitor },
  { value: "tablet", label: "平板", icon: Square },
  { value: "mobile", label: "手机", icon: Smartphone },
];

const toneOptions: { value: Tone; label: string }[] = [
  { value: "neutral", label: "中性" },
  { value: "info", label: "信息" },
  { value: "success", label: "成功" },
  { value: "warning", label: "警告" },
  { value: "danger", label: "危险" },
];

const toneStatusLabels: Record<Tone, string> = {
  neutral: "离线",
  info: "可联系",
  success: "在线",
  warning: "忙碌",
  danger: "停用",
};

const variantOptions: { value: ButtonVariant; label: string }[] = [
  { value: "primary", label: "主要" },
  { value: "secondary", label: "次要" },
  { value: "ghost", label: "幽灵" },
  { value: "danger", label: "危险" },
];

const templatePaletteGroups: BlockGroup[] = [
  "功能模板",
  "应用外壳",
  "认证模板",
  "账户模板",
];

const componentPaletteGroups: BlockGroup[] = [
  "布局结构",
  "内容展示",
  "表单控件",
  "数据与反馈",
  "页面导航",
];
const blockDefinitions: BlockDefinition[] = [
  {
    kind: "page-header",
    label: "页面标题",
    summary: "标题、说明与页面主操作",
    group: "布局结构",
    defaultWidth: "full",
    icon: Heading1,
    defaultTitle: "页面标题",
    defaultDescription: "在这里补充页面目标或上下文说明。",
    titleLabel: "标题",
    descriptionLabel: "页面说明",
    supportsAction: true,
    defaultActionLabel: "主要操作",
  },
  {
    kind: "section",
    label: "内容区块",
    summary: "用标题和留白划分内容层级",
    group: "布局结构",
    defaultWidth: "full",
    icon: LayoutGrid,
    defaultTitle: "内容区块",
    defaultDescription: "把相关的组件组合到这个区块中。",
    titleLabel: "区块标题",
    descriptionLabel: "区块说明",
    supportsAction: true,
    defaultActionLabel: "添加内容",
  },
  {
    kind: "columns",
    label: "分栏引导",
    summary: "用可缩放区块组织并列内容",
    group: "布局结构",
    defaultWidth: "half",
    icon: Columns3,
    defaultTitle: "两栏内容",
    defaultDescription: "自由调整区块宽度，组合任意并列内容。",
    titleLabel: "分栏标题",
    descriptionLabel: "使用提示",
  },
  {
    kind: "divider",
    label: "分隔线",
    summary: "划分内容层级",
    group: "布局结构",
    defaultWidth: "full",
    icon: Minus,
    defaultTitle: "分隔线",
    defaultDescription: "",
  },
  {
    kind: "spacer",
    label: "留白",
    summary: "在组件之间增加呼吸感",
    group: "布局结构",
    defaultWidth: "full",
    icon: Maximize2,
    defaultTitle: "留白",
    defaultDescription: "",
  },
  {
    kind: "heading",
    label: "标题文本",
    summary: "独立标题与可选说明",
    group: "内容展示",
    defaultWidth: "full",
    icon: Type,
    defaultTitle: "内容标题",
    defaultDescription: "用一句简短说明补充上下文。",
    titleLabel: "标题",
    descriptionLabel: "说明",
  },
  {
    kind: "text",
    label: "正文文本",
    summary: "段落与小标题",
    group: "内容展示",
    defaultWidth: "full",
    icon: AlignLeft,
    defaultTitle: "内容小标题",
    defaultDescription: "在这里填写正文内容。右侧属性可以实时修改这段文字。",
    titleLabel: "小标题",
    descriptionLabel: "正文",
  },
];

const contentDefinitions: BlockDefinition[] = [
  {
    kind: "button",
    label: "按钮",
    summary: "层级、语义与点击反馈",
    group: "内容展示",
    defaultWidth: "half",
    icon: MousePointerClick,
    defaultTitle: "主要操作",
    defaultDescription: "按钮会执行宿主定义的动作。",
    titleLabel: "按钮文字",
    descriptionLabel: "辅助说明",
    supportsVariant: true,
  },
  {
    kind: "badge",
    label: "状态标签",
    summary: "语义色和状态提示",
    group: "内容展示",
    defaultWidth: "third",
    icon: BadgeCheck,
    defaultTitle: "已发布",
    defaultDescription: "状态说明",
    titleLabel: "标签文字",
    descriptionLabel: "辅助说明",
    supportsTone: true,
  },
  {
    kind: "tag",
    label: "分类标签",
    summary: "可移除的元数据与筛选标签",
    group: "内容展示",
    defaultWidth: "third",
    icon: TagIcon,
    defaultTitle: "设计系统",
    defaultDescription: "分类标签",
    titleLabel: "标签文字",
    descriptionLabel: "辅助说明",
    supportsTone: true,
  },
  {
    kind: "avatar",
    label: "头像",
    summary: "身份、名称和在线状态",
    group: "内容展示",
    defaultWidth: "third",
    icon: UserRound,
    defaultTitle: "用户名称",
    defaultDescription: "职位或身份说明",
    titleLabel: "用户名称",
    descriptionLabel: "身份说明",
    supportsTone: true,
  },
  {
    kind: "image",
    label: "图片占位",
    summary: "图片尺寸与说明文字",
    group: "内容展示",
    defaultWidth: "half",
    icon: Image,
    defaultTitle: "图片占位",
    defaultDescription: "拖入后可替换为真实图片资源。",
    titleLabel: "图片说明",
    descriptionLabel: "图片备注",
  },
  {
    kind: "card",
    label: "信息卡片",
    summary: "标题、说明和操作组合",
    group: "内容展示",
    defaultWidth: "third",
    icon: Square,
    defaultTitle: "信息卡片",
    defaultDescription: "卡片用于承载一组相关信息。",
    titleLabel: "卡片标题",
    descriptionLabel: "卡片说明",
    supportsAction: true,
    defaultActionLabel: "查看详情",
  },
  {
    kind: "statistic",
    label: "概览统计",
    summary: "指标值、单位和趋势",
    group: "内容展示",
    defaultWidth: "third",
    icon: BadgeCheck,
    defaultTitle: "活跃成员",
    defaultDescription: "24 · 人 · +3 · 较上周",
    titleLabel: "指标名称",
    descriptionLabel: "值、单位、趋势与说明（用 · 分隔）",
    supportsTone: true,
  },
];
const navigationDefinitions: BlockDefinition[] = [
  {
    kind: "top-nav",
    label: "顶部导航",
    summary: "品牌、页面链接和账户入口",
    group: "页面导航",
    defaultWidth: "full",
    icon: PanelTop,
    defaultTitle: "品牌名称",
    defaultDescription: "首页 · 产品 · 文档 · 账户",
    titleLabel: "品牌名称",
    descriptionLabel: "导航项目（用 · 分隔）",
    supportsAction: true,
  },
  {
    kind: "side-nav",
    label: "侧边导航",
    summary: "工作台标题、页面入口和账户",
    group: "页面导航",
    defaultWidth: "third",
    icon: PanelLeft,
    defaultTitle: "工作台",
    defaultDescription: "概览 · 内容 · 成员 · 设置",
    titleLabel: "工作台名称",
    descriptionLabel: "导航项目（用 · 分隔）",
  },
];

const formDefinitions: BlockDefinition[] = [
  {
    kind: "input",
    label: "输入框",
    summary: "标签、占位符与输入状态",
    group: "表单控件",
    defaultWidth: "half",
    icon: TextCursorInput,
    defaultTitle: "输入标签",
    defaultDescription: "请输入内容",
    titleLabel: "字段标签",
    descriptionLabel: "占位文字",
  },
  {
    kind: "select",
    label: "下拉选择",
    summary: "单选选项与表单标签",
    group: "表单控件",
    defaultWidth: "half",
    icon: ListFilter,
    defaultTitle: "选择标签",
    defaultDescription: "请选择一个选项",
    titleLabel: "字段标签",
    descriptionLabel: "占位文字",
  },
  {
    kind: "checkbox-field",
    label: "复选框字段",
    summary: "可见标题、说明和错误提示",
    group: "表单控件",
    defaultWidth: "half",
    icon: CheckSquare,
    defaultTitle: "我同意相关条款",
    defaultDescription: "复选框的详细说明。",
    titleLabel: "复选框文字",
    descriptionLabel: "字段说明",
  },
  {
    kind: "checkbox-group",
    label: "复选框组",
    summary: "多选设置、组说明和错误状态",
    group: "表单控件",
    defaultWidth: "half",
    icon: CheckSquare,
    defaultTitle: "通知方式",
    defaultDescription: "可以选择多种通知渠道。",
    itemsLabel: "选项（用 · 分隔）",
    defaultItems: "邮件 · Webhook · 短信",
    titleLabel: "组标题",
    descriptionLabel: "组说明",
  },
  {
    kind: "switch",
    label: "开关",
    summary: "即时开启或关闭设置",
    group: "表单控件",
    defaultWidth: "half",
    icon: ToggleRight,
    defaultTitle: "自动保存",
    defaultDescription: "修改后自动保存。",
    titleLabel: "开关文字",
    descriptionLabel: "字段说明",
  },
  {
    kind: "search",
    label: "搜索框",
    summary: "带图标与清空操作",
    group: "表单控件",
    defaultWidth: "half",
    icon: Search,
    defaultTitle: "搜索",
    defaultDescription: "输入关键词搜索",
    titleLabel: "无障碍标签",
    descriptionLabel: "占位文字",
  },
];

const dataDefinitions: BlockDefinition[] = [
  {
    kind: "table",
    label: "数据表格",
    summary: "列、行和状态标签的完整组合",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: Table2,
    defaultTitle: "数据列表",
    defaultDescription: "项目名称 · 状态 · 负责人",
    titleLabel: "表格标题",
    descriptionLabel: "列标题（用 · 分隔）",
    itemsLabel: "行名称（用 · 分隔）",
    defaultItems: "项目 A · 项目 B",
  },
  {
    kind: "key-value",
    label: "键值摘要",
    summary: "字段和值的紧凑展示",
    group: "数据与反馈",
    defaultWidth: "half",
    icon: CreditCard,
    defaultTitle: "信息摘要",
    defaultDescription: "字段一 · 字段二 · 字段三",
    titleLabel: "摘要标题",
    descriptionLabel: "字段名称（用 · 分隔）",
    itemsLabel: "字段内容（用 · 分隔）",
    defaultItems: "示例内容 1 · 示例内容 2 · 示例内容 3",
  },
  {
    kind: "resource-list",
    label: "资源列表",
    summary: "响应式卡片集合与状态操作",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: LayoutGrid,
    defaultTitle: "服务资源",
    defaultDescription: "API 网关 · 主数据库 · 对象存储",
    titleLabel: "列表标题",
    descriptionLabel: "资源名称（用 · 分隔）",
    itemsLabel: "资源状态（用 · 分隔）",
    defaultItems: "运行中 · 维护中 · 同步中",
    supportsAction: true,
    defaultActionLabel: "管理",
  },
  {
    kind: "timeline",
    label: "时间线",
    summary: "部署步骤和历史状态",
    group: "数据与反馈",
    defaultWidth: "half",
    icon: CheckSquare,
    defaultTitle: "部署历史",
    defaultDescription: "构建镜像 · 推送镜像 · 切换流量 · 完成验收",
    titleLabel: "时间线名称",
    descriptionLabel: "步骤（用 · 分隔）",
    itemsLabel: "说明（用 · 分隔）",
    defaultItems: "10:20 · 10:22 · 10:24 · 等待",
  },
  {
    kind: "progress",
    label: "进度条",
    summary: "确定任务的完成进度",
    group: "数据与反馈",
    defaultWidth: "half",
    icon: SlidersHorizontal,
    defaultTitle: "上传进度",
    defaultDescription: "72 · 100 · %",
    titleLabel: "进度名称",
    descriptionLabel: "当前值 · 最大值 · 值文本",
    supportsTone: true,
  },
  {
    kind: "meter",
    label: "容量计",
    summary: "CPU、内存和存储占用",
    group: "数据与反馈",
    defaultWidth: "half",
    icon: SlidersHorizontal,
    defaultTitle: "内存",
    defaultDescription: "6.4 · 16 · GB",
    titleLabel: "容量名称",
    descriptionLabel: "已用量 · 总量 · 单位",
    supportsTone: true,
  },
  {
    kind: "code-block",
    label: "代码块",
    summary: "文件名、换行、复制和下载",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: Copy,
    defaultTitle: "src/Example.tsx",
    defaultDescription: "tsx",
    titleLabel: "文件名",
    descriptionLabel: "语言",
    itemsLabel: "代码原文",
    defaultItems:
      'export function Example() { ·   return <Button variant="primary">保存</Button>; · }',
  },
  {
    kind: "pagination",
    label: "分页",
    summary: "页码、总数和每页数量",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: Maximize2,
    defaultTitle: "数据分页",
    defaultDescription: "共 48 条记录",
    titleLabel: "分页说明",
    descriptionLabel: "摘要文字",
  },
  {
    kind: "empty-state",
    label: "空状态",
    summary: "无数据与首次使用提示",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: Info,
    defaultTitle: "暂无内容",
    defaultDescription: "创建第一条内容后，它会显示在这里。",
    titleLabel: "空状态标题",
    descriptionLabel: "空状态说明",
    supportsAction: true,
    defaultActionLabel: "创建内容",
  },
  {
    kind: "error-notice",
    label: "错误提示",
    summary: "加载失败和重试操作",
    group: "数据与反馈",
    defaultWidth: "full",
    icon: Info,
    defaultTitle: "数据加载失败",
    defaultDescription: "请检查网络连接后重试。",
    titleLabel: "错误标题",
    descriptionLabel: "错误说明",
    supportsAction: true,
    defaultActionLabel: "重试",
  },
];

const applicationTemplateDefinitions: BlockDefinition[] =
  applicationTemplateCatalog.map((template) => ({
    kind: applicationTemplateKind(template.id),
    label: template.label,
    summary: template.summary,
    group: template.group,
    defaultWidth: template.defaultWidth,
    icon: template.icon,
    defaultTitle: template.defaultTitle,
    defaultDescription: template.defaultDescription,
    defaultItems: template.defaultItems,
    titleLabel: template.titleLabel,
    descriptionLabel: template.descriptionLabel,
    itemsLabel: template.itemsLabel,
    supportsAction: template.supportsAction,
    defaultActionLabel: template.defaultActionLabel,
    defaultHeight: template.defaultHeight,
    defaultShowAction: template.defaultShowAction,
    supportsVariant: template.supportsVariant,
  }));

const allBlockDefinitions: BlockDefinition[] = [
  ...applicationTemplateDefinitions,
  ...blockDefinitions,
  ...contentDefinitions,
  ...formDefinitions,
  ...dataDefinitions,
  ...navigationDefinitions,
];

const componentDefinitionCount = allBlockDefinitions.filter(
  (definition) => !templatePaletteGroups.includes(definition.group),
).length;

function templateBlock(
  kind: PrimitiveBlockKind,
  x: number,
  y: number,
  w: number,
  h: number,
  patch: Partial<TemplateBlockSpec> = {},
): TemplateBlockSpec {
  const definition = definitionFor(kind);
  return {
    kind,
    x,
    y,
    w,
    h,
    title: definition.defaultTitle,
    description: definition.defaultDescription,
    items: definition.defaultItems ?? "",
    actionLabel: definition.defaultActionLabel ?? "查看详情",
    imageUrl: "",
    showAction: definition.defaultShowAction ?? false,
    tone: "neutral",
    variant: "primary",
    ...patch,
  };
}

function templatePartBlock(
  source: ApplicationTemplateId,
  id: ApplicationTemplatePartId,
  kind: PrimitiveBlockKind,
  x: number,
  y: number,
  w: number,
  h: number,
  patch: Partial<TemplateBlockSpec> = {},
): TemplateBlockSpec {
  return templateBlock(kind, x, y, w, h, {
    ...patch,
    templatePart: { source, id },
  });
}

const templateExpansions: Record<ApplicationTemplateId, TemplateBlockSpec[]> = {
  "chat-workspace": [
    templatePartBlock("chat-workspace", "whole", "section", 0, 0, 100, 640, {
      title: "修复输入框的换行布局",
      description: "chat-ui · main",
    }),
  ],
  "app-shell": [
    templatePartBlock(
      "app-shell",
      "app-shell-sidebar",
      "side-nav",
      0,
      0,
      26,
      390,
      {
        title: "Example",
        description: "概览 · 成员 · 设置 · 账户",
        items: "当前用户 · 管理员",
      },
    ),
    templatePartBlock(
      "app-shell",
      "app-shell-header",
      "page-header",
      28,
      0,
      72,
      120,
      {
        title: "工作区概览",
        description: "AppShell 提供导航、账户和主内容区域。",
        items: "当前用户 · 运行正常",
        actionLabel: "新建项目",
        showAction: true,
        tone: "success",
      },
    ),
    templatePartBlock(
      "app-shell",
      "app-shell-metric",
      "card",
      28,
      132,
      22,
      92,
      {
        title: "活跃成员",
        description: "24 · 本周 +3",
      },
    ),
    templatePartBlock(
      "app-shell",
      "app-shell-metric",
      "card",
      51,
      132,
      22,
      92,
      {
        title: "待处理",
        description: "8 · 需要跟进",
      },
    ),
    templatePartBlock(
      "app-shell",
      "app-shell-metric",
      "card",
      74,
      132,
      22,
      92,
      {
        title: "服务状态",
        description: "99.9% · 运行稳定",
      },
    ),
    templateBlock("table", 28, 236, 72, 278, {
      title: "近期项目",
      description: "项目名称 · 状态 · 负责人",
      items: "Aurora 官网改版 · 移动端重构 · 数据看板上线",
    }),
  ],
  "form-dialog": [
    templatePartBlock(
      "form-dialog",
      "dialog-shell",
      "section",
      17,
      0,
      66,
      520,
      {
        title: "创建资源",
        description: "填写必要信息后提交，所有字段都会进入二次确认。",
      },
    ),
    templatePartBlock("form-dialog", "form-field", "input", 23, 116, 25, 72, {
      title: "名称",
      description: "请输入资源名称",
    }),
    templatePartBlock("form-dialog", "form-field", "input", 50, 116, 27, 72, {
      title: "类型",
      description: "请输入资源类型",
    }),
    templatePartBlock("form-dialog", "form-field", "input", 23, 202, 25, 72, {
      title: "副本数",
      description: "例如：2",
    }),
    templatePartBlock("form-dialog", "form-field", "input", 50, 202, 27, 72, {
      title: "确认创建",
      description: "请确认以上信息",
    }),
    templatePartBlock(
      "form-dialog",
      "dialog-footer",
      "button",
      17,
      422,
      66,
      76,
      {
        title: "创建资源",
        description: "取消",
        actionLabel: "创建资源",
        showAction: true,
      },
    ),
  ],
  "secret-dialog": [
    templatePartBlock(
      "secret-dialog",
      "dialog-shell",
      "section",
      18,
      0,
      64,
      360,
      {
        title: "新访问密钥",
        description: "关闭后无法再次查看，请立即保存到安全位置。",
      },
    ),
    templatePartBlock(
      "secret-dialog",
      "secret-value",
      "key-value",
      23,
      116,
      54,
      66,
      {
        title: "一次性密钥",
        description: "访问密钥",
        items: "sk_demo_7J5H3K2M9Q",
      },
    ),
    templatePartBlock("secret-dialog", "info-note", "text", 23, 196, 54, 42, {
      title: "安全提示",
      description: "密钥关闭后将从界面移除。",
    }),
    templatePartBlock(
      "secret-dialog",
      "dialog-footer",
      "button",
      18,
      280,
      64,
      66,
      {
        title: "完成",
        description: "取消",
        actionLabel: "我已安全保存",
        showAction: true,
      },
    ),
  ],
  "load-state": [
    templatePartBlock("load-state", "load-surface", "divider", 18, 0, 64, 390, {
      title: "加载状态",
      description: "",
    }),
    templatePartBlock("load-state", "load-status", "heading", 23, 30, 54, 160, {
      title: "正在加载工作区",
      description: "正在同步权限、成员和应用配置。",
    }),
    templatePartBlock(
      "load-state",
      "load-steps",
      "key-value",
      23,
      202,
      54,
      104,
      {
        title: "加载步骤",
        description: "当前进度",
        items: "连接服务 · 校验权限 · 准备数据",
      },
    ),
    templateBlock("button", 60, 316, 17, 58, {
      title: "重新加载",
      description: "",
      variant: "secondary",
    }),
  ],
  "error-boundary": [
    templatePartBlock("error-boundary", "whole", "section", 0, 0, 100, 220, {
      title: "页面暂时无法显示",
      description: "当前区块渲染失败，其他内容仍可继续使用。",
      actionLabel: "重新加载",
      showAction: true,
      tone: "danger",
    }),
  ],
  "auth-layout": [
    templatePartBlock("auth-layout", "auth-art", "section", 0, 0, 42, 500, {
      title: "登录 Example",
      description: "Secure by SelfUI",
    }),
    templatePartBlock("auth-layout", "auth-card", "card", 42, 0, 58, 500, {
      title: "登录 Example",
      description: "使用你的工作账户继续。",
    }),
    templatePartBlock("auth-layout", "form-field", "input", 49, 238, 44, 72, {
      title: "工作邮箱",
      description: "name@example.com",
    }),
    templatePartBlock("auth-layout", "form-field", "input", 49, 318, 44, 72, {
      title: "密码",
      description: "请输入账户密码",
    }),
    templateBlock("button", 70, 408, 22, 68, {
      title: "登录",
      description: "",
    }),
  ],
  "auth-divider": [
    templatePartBlock("auth-divider", "whole", "section", 0, 0, 100, 160, {
      title: "或",
      description: "使用单点登录继续",
      items: "使用密码登录 · 使用单点登录",
      actionLabel: "使用 SSO",
      showAction: true,
    }),
  ],
  "password-input": [
    templatePartBlock("password-input", "whole", "section", 0, 0, 100, 190, {
      title: "密码",
      description: "输入账户密码",
      items: "至少 8 位字符",
      actionLabel: "显示密码",
      showAction: true,
    }),
  ],
  "auth-progress": [
    templatePartBlock(
      "auth-progress",
      "auth-status",
      "heading",
      18,
      0,
      64,
      220,
      {
        title: "正在连接身份服务",
        description: "正在建立安全会话，请稍候。",
      },
    ),
    templateBlock("button", 58, 236, 24, 66, {
      title: "使用密码登录",
      description: "",
      variant: "ghost",
    }),
  ],
  "auth-error": [
    templatePartBlock("auth-error", "whole", "section", 0, 0, 100, 250, {
      title: "身份服务暂不可用",
      description: "请稍后重试，或改用本地密码登录。",
      actionLabel: "重试",
      showAction: true,
    }),
  ],
  "authentication-settings": [
    templatePartBlock(
      "authentication-settings",
      "settings-surface",
      "section",
      0,
      0,
      100,
      340,
      {
        title: "认证设置",
        description: "统一管理登录方式和企业身份服务。",
      },
    ),
    templatePartBlock(
      "authentication-settings",
      "setting-row",
      "switch",
      4,
      96,
      92,
      58,
      {
        title: "启用认证",
        description: "要求成员通过统一身份验证。",
        tone: "success",
      },
    ),
    templatePartBlock(
      "authentication-settings",
      "setting-row",
      "switch",
      4,
      160,
      92,
      58,
      {
        title: "单点登录",
        description: "允许使用企业身份服务登录。",
        tone: "success",
      },
    ),
    templatePartBlock(
      "authentication-settings",
      "setting-row",
      "switch",
      4,
      224,
      92,
      58,
      {
        title: "密码恢复",
        description: "允许通过已验证邮箱恢复账户。",
        tone: "neutral",
      },
    ),
    templateBlock("button", 72, 278, 24, 52, {
      title: "保存设置",
      description: "",
    }),
  ],
  "account-settings": [
    templatePartBlock(
      "account-settings",
      "account-surface",
      "key-value",
      0,
      0,
      100,
      430,
      {
        title: "账户设置",
        description: "Example User · user@example.test",
        items: "Example User · 产品设计负责人",
      },
    ),
    templatePartBlock(
      "account-settings",
      "account-section",
      "button",
      4,
      108,
      44,
      92,
      {
        title: "个人资料",
        description: "维护头像、名称与联系信息。",
        variant: "primary",
      },
    ),
    templatePartBlock(
      "account-settings",
      "account-section",
      "button",
      52,
      108,
      44,
      92,
      {
        title: "密码安全",
        description: "更新密码并检查账户安全。",
        variant: "secondary",
      },
    ),
    templatePartBlock(
      "account-settings",
      "account-section",
      "button",
      4,
      208,
      44,
      92,
      {
        title: "OAuth 绑定",
        description: "管理关联的身份服务账户。",
        variant: "ghost",
      },
    ),
    templatePartBlock(
      "account-settings",
      "account-section",
      "button",
      52,
      208,
      44,
      92,
      {
        title: "API 访问",
        description: "查看和管理 API 访问能力。",
        variant: "danger",
      },
    ),
  ],
  "account-password-dialog": [
    templatePartBlock(
      "account-password-dialog",
      "dialog-shell",
      "section",
      18,
      0,
      64,
      500,
      {
        title: "修改密码",
        description: "至少 8 位字符，并包含字母和数字。",
      },
    ),
    templatePartBlock(
      "account-password-dialog",
      "form-field",
      "input",
      24,
      110,
      52,
      72,
      {
        title: "当前密码",
        description: "请输入当前密码",
      },
    ),
    templatePartBlock(
      "account-password-dialog",
      "form-field",
      "input",
      24,
      194,
      52,
      72,
      {
        title: "新密码",
        description: "请输入新密码",
      },
    ),
    templatePartBlock(
      "account-password-dialog",
      "form-field",
      "input",
      24,
      278,
      52,
      72,
      {
        title: "确认新密码",
        description: "再次输入新密码",
      },
    ),
    templatePartBlock(
      "account-password-dialog",
      "dialog-footer",
      "button",
      18,
      408,
      64,
      66,
      {
        title: "更新密码",
        description: "取消",
        actionLabel: "更新密码",
        showAction: true,
      },
    ),
  ],
  "account-oauth-dialog": [
    templatePartBlock(
      "account-oauth-dialog",
      "dialog-shell",
      "section",
      17,
      0,
      66,
      440,
      {
        title: "绑定 OAuth 账户",
        description: "将当前身份服务账户与应用账户安全关联。",
      },
    ),
    templatePartBlock(
      "account-oauth-dialog",
      "oauth-flow",
      "key-value",
      22,
      110,
      56,
      100,
      {
        title: "绑定对象",
        description: "账户来源 · 当前应用",
        items: "身份服务账户 · 当前应用账户",
      },
    ),
    templatePartBlock(
      "account-oauth-dialog",
      "info-note",
      "text",
      22,
      220,
      56,
      48,
      {
        title: "安全提示",
        description: "绑定不会读取或复制 OAuth 令牌。",
      },
    ),
    templatePartBlock(
      "account-oauth-dialog",
      "dialog-footer",
      "button",
      17,
      354,
      66,
      64,
      {
        title: "继续绑定",
        description: "取消",
        actionLabel: "继续绑定",
        showAction: true,
      },
    ),
  ],
  "account-access-label": [
    templatePartBlock(
      "account-access-label",
      "whole",
      "section",
      0,
      0,
      100,
      190,
      {
        title: "登录方式",
        description: "本次访问来自密码登录",
        items: "password · oauth · api_key",
      },
    ),
  ],
};
const applicationDocIdByBlock = Object.fromEntries(
  applicationTemplateCatalog.map((template) => [
    applicationTemplateKind(template.id),
    template.docId,
  ]),
) as Partial<Record<BlockKind, string>>;

const docIdByBlock: Partial<Record<BlockKind, string>> = {
  "page-header": "page-header",
  heading: "page-header",
  text: "page-header",
  button: "button",
  badge: "badge",
  tag: "tag",
  avatar: "avatar",
  card: "card",
  "resource-list": "resource-list",
  statistic: "statistic",
  timeline: "timeline",
  progress: "progress",
  meter: "meter",
  "code-block": "code-block",
  input: "input",
  select: "select",
  "checkbox-field": "checkbox-field",
  "checkbox-group": "checkbox-group",
  switch: "switch",
  search: "search-field",
  table: "key-value",
  "key-value": "key-value",
  pagination: "pagination",
  "empty-state": "empty-state",
  "error-notice": "error-notice",
  "top-nav": "app-shell",
  "side-nav": "app-shell",
  ...applicationDocIdByBlock,
};

const templatePartDefinitionOverrides: Partial<
  Record<ApplicationTemplatePartId, Partial<BlockDefinition>>
> = {
  "app-shell-sidebar": {
    label: "侧栏导航",
    titleLabel: "工作台名称",
    descriptionLabel: "导航项目（用 · 分隔）",
    itemsLabel: "账户与状态（用 · 分隔）",
  },
  "app-shell-header": {
    label: "工作区标题",
    titleLabel: "标题",
    descriptionLabel: "说明",
    supportsTone: true,
  },
  "app-shell-metric": {
    label: "指标卡片",
    titleLabel: "指标名称",
    descriptionLabel: "数值与说明（用 · 分隔）",
  },
  "dialog-shell": {
    label: "弹窗外壳",
    titleLabel: "弹窗标题",
    descriptionLabel: "说明文字",
  },
  "dialog-footer": {
    label: "弹窗操作",
    titleLabel: "备用操作",
    descriptionLabel: "次操作",
    supportsAction: true,
  },
  "form-field": {
    label: "表单字段",
    titleLabel: "字段标签",
    descriptionLabel: "占位文字",
  },
  "secret-value": {
    label: "密钥值",
    titleLabel: "标题",
    descriptionLabel: "说明",
    itemsLabel: "一次性值",
  },
  "info-note": {
    label: "安全提示",
    titleLabel: "提示标题",
    descriptionLabel: "提示文字",
  },
  "load-surface": {
    label: "加载容器",
  },
  "load-status": {
    label: "加载状态",
    titleLabel: "加载文案",
    descriptionLabel: "说明文字",
  },
  "load-steps": {
    label: "加载步骤",
    titleLabel: "步骤标题",
    descriptionLabel: "步骤说明",
    itemsLabel: "步骤（用 · 分隔）",
  },
  "auth-art": {
    label: "品牌插画",
    titleLabel: "品牌名称",
    descriptionLabel: "底部文案",
  },
  "auth-card": {
    label: "登录卡片",
    titleLabel: "登录标题",
    descriptionLabel: "欢迎说明",
  },
  "auth-status": {
    label: "认证进度",
    titleLabel: "进度文案",
    descriptionLabel: "说明文字",
  },
  "settings-surface": {
    label: "认证设置",
    titleLabel: "设置标题",
    descriptionLabel: "设置说明",
  },
  "setting-row": {
    label: "认证选项",
    titleLabel: "选项标题",
    descriptionLabel: "选项说明",
    supportsTone: true,
  },
  "account-surface": {
    label: "账户面板",
    titleLabel: "页面标题",
    descriptionLabel: "账户信息",
    itemsLabel: "账户资料（用 · 分隔）",
  },
  "account-section": {
    label: "账户功能",
    titleLabel: "功能名称",
    descriptionLabel: "功能说明",
    supportsVariant: true,
  },
  "oauth-flow": {
    label: "OAuth 绑定流程",
    titleLabel: "流程标题",
    descriptionLabel: "绑定对象",
    itemsLabel: "账户流程（用 · 分隔）",
  },
};

function normalizeHex(value: string) {
  const raw = value.replace("#", "").trim();
  if (/^[0-9a-f]{3}$/iu.test(raw)) {
    return raw
      .split("")
      .map((part) => part + part)
      .join("");
  }
  return /^[0-9a-f]{6}$/iu.test(raw) ? raw : "4b56d5";
}

function contrastOn(hex: string) {
  const value = normalizeHex(hex);
  const channels = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance =
    channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.58 ? "#172033" : "#ffffff";
}

function buildThemeTokens(theme: StudioTheme): ThemeTokenStyle {
  return {
    "--accent": theme.accent,
    "--accent-hover": `color-mix(in srgb, ${theme.accent} 84%, #172033)`,
    "--accent-soft": `color-mix(in srgb, ${theme.accent} 12%, ${theme.surface})`,
    "--accent-ink": `color-mix(in srgb, ${theme.accent} 86%, #172033)`,
    "--on-accent": contrastOn(theme.accent),
    "--surface": theme.surface,
    "--surface-soft": `color-mix(in srgb, ${theme.surface} 92%, ${theme.canvas})`,
    "--canvas": theme.canvas,
    "--radius": `${theme.radius}px`,
    "--weight-ui": String(theme.weight),
    "--weight-label": String(Math.min(760, theme.weight + 20)),
    "--weight-strong": String(Math.min(780, theme.weight + 60)),
    "--weight-heading": String(Math.min(800, theme.weight + 110)),
  };
}

function definitionFor(kind: BlockKind): BlockDefinition {
  const definition = allBlockDefinitions.find((item) => item.kind === kind);
  if (!definition) throw new Error(`Unknown builder block: ${kind}`);
  return definition;
}

function definitionForBlock(block: PageBlock): BlockDefinition {
  if (block.templatePart?.id === "whole") {
    return definitionFor(applicationTemplateKind(block.templatePart.source));
  }
  const definition = definitionFor(block.kind);
  const overrides = block.templatePart
    ? templatePartDefinitionOverrides[block.templatePart.id]
    : undefined;
  return overrides ? { ...definition, ...overrides } : definition;
}

function docIdForBlock(block: PageBlock) {
  if (block.templatePart) {
    return docIdByBlock[applicationTemplateKind(block.templatePart.source)];
  }
  return docIdByBlock[block.kind];
}

function splitItems(value: string) {
  return value
    .split("·")
    .map((item) => item.trim())
    .filter(Boolean);
}

function readTransfer(event: DragEvent<HTMLElement>) {
  const kind = event.dataTransfer.getData(COMPONENT_MIME) as BlockKind;
  return {
    kind: allBlockDefinitions.some((definition) => definition.kind === kind)
      ? kind
      : undefined,
  };
}

const CANVAS_HEIGHT = 860;
const MIN_CANVAS_HEIGHT = 520;
const CANVAS_EDGE = 16;
const CANVAS_GAP = 8;
const MIN_BLOCK_HEIGHT = 64;
const DEFAULT_CANVAS_WIDTH = 1120;

const defaultHeights: Partial<Record<BlockKind, number>> = {
  "page-header": 136,
  section: 190,
  columns: 200,
  divider: 46,
  spacer: 90,
  heading: 120,
  text: 150,
  button: 100,
  badge: 88,
  tag: 88,
  avatar: 104,
  image: 260,
  card: 210,
  "resource-list": 300,
  statistic: 150,
  timeline: 330,
  progress: 110,
  meter: 110,
  "code-block": 290,
  input: 120,
  select: 120,
  "checkbox-field": 120,
  "checkbox-group": 220,
  switch: 104,
  search: 104,
  table: 300,
  "key-value": 220,
  pagination: 210,
  "empty-state": 240,
  "error-notice": 190,
  "top-nav": 104,
  "side-nav": 460,
};

const previewWidths: Record<BlockWidth, number> = {
  full: 92,
  half: 46,
  third: 30,
};

const resizeHandles: {
  handle: ResizeHandle;
  label: string;
}[] = [
  { handle: "n", label: "从上方缩放" },
  { handle: "e", label: "从右侧缩放" },
  { handle: "s", label: "从下方缩放" },
  { handle: "w", label: "从左侧缩放" },
  { handle: "nw", label: "从左上角缩放" },
  { handle: "ne", label: "从右上角缩放" },
  { handle: "se", label: "从右下角缩放" },
  { handle: "sw", label: "从左下角缩放" },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function defaultBlockSize(definition: BlockDefinition, canvasWidth: number) {
  const minPixels = definition.defaultWidth === "third" ? 150 : 180;
  const minPercent = (minPixels / Math.max(1, canvasWidth)) * 100;
  const width = clamp(
    Math.max(previewWidths[definition.defaultWidth], minPercent),
    18,
    96,
  );
  return {
    w: width,
    h: Math.min(
      definition.defaultHeight ?? defaultHeights[definition.kind] ?? 220,
      CANVAS_HEIGHT - CANVAS_EDGE,
    ),
  };
}

function rectsOverlap(
  a: CanvasRect,
  b: CanvasRect,
  canvasWidth: number,
  gap = CANVAS_GAP,
) {
  const gapX = (gap / Math.max(1, canvasWidth)) * 100;
  return (
    a.x < b.x + b.w + gapX &&
    a.x + a.w + gapX > b.x &&
    a.y < b.y + b.h + gap &&
    a.y + a.h + gap > b.y
  );
}

function findFreeRect(
  size: { w: number; h: number },
  blocks: PageBlock[],
  canvasWidth: number,
  preferred?: { x: number; y: number },
): CanvasRect | null {
  const maxX = 100 - size.w;
  const maxY = CANVAS_HEIGHT - CANVAS_EDGE - size.h;
  if (maxX < 2 || maxY < CANVAS_EDGE) return null;
  let best: CanvasRect | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  const preferredX = preferred?.x ?? 2;
  const preferredY = preferred?.y ?? CANVAS_EDGE;
  for (let y = CANVAS_EDGE; y <= maxY; y += 20) {
    for (let x = 2; x <= maxX; x += 2) {
      const candidate = { x, y, ...size };
      if (blocks.some((block) => rectsOverlap(candidate, block, canvasWidth))) {
        continue;
      }
      const distance = Math.abs(x - preferredX) * 2 + Math.abs(y - preferredY);
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
  }
  return best;
}

function clampCanvasRect(candidate: CanvasRect) {
  return {
    ...candidate,
    x: clamp(candidate.x, 0, 100 - candidate.w),
    y: clamp(candidate.y, 0, CANVAS_HEIGHT - candidate.h),
  };
}

function snapCanvasRect(candidate: CanvasRect, canvasWidth: number) {
  const rect = clampCanvasRect(candidate);
  const gridX = (8 / Math.max(1, canvasWidth)) * 100;
  let x = Math.round(rect.x / gridX) * gridX;
  let y = Math.round(rect.y / 8) * 8;
  const xAnchors = [0, (100 - rect.w) / 2, 100 - rect.w];
  const yAnchors = [0, (CANVAS_HEIGHT - rect.h) / 2, CANVAS_HEIGHT - rect.h];
  for (const anchor of xAnchors) {
    if (Math.abs(x - anchor) < 0.5) {
      x = anchor;
      break;
    }
  }
  for (const anchor of yAnchors) {
    if (Math.abs(y - anchor) < 5) {
      y = anchor;
      break;
    }
  }
  return clampCanvasRect({ ...rect, x, y });
}
function resizedRect(
  start: CanvasRect,
  handle: ResizeHandle,
  deltaXPercent: number,
  deltaY: number,
  canvasWidth: number,
): CanvasRect {
  const minWidth = (150 / Math.max(1, canvasWidth)) * 100;
  let x = start.x;
  let y = start.y;
  let w = start.w;
  let h = start.h;
  if (handle.includes("e")) {
    w = clamp(start.w + deltaXPercent, minWidth, 100 - start.x);
  }
  if (handle.includes("s")) {
    h = clamp(start.h + deltaY, MIN_BLOCK_HEIGHT, CANVAS_HEIGHT - start.y);
  }
  if (handle.includes("w")) {
    x = clamp(start.x + deltaXPercent, 0, start.x + start.w - minWidth);
    w = start.w + (start.x - x);
  }
  if (handle.includes("n")) {
    y = clamp(start.y + deltaY, 0, start.y + start.h - MIN_BLOCK_HEIGHT);
    h = start.h + (start.y - y);
  }
  return { x, y, w, h };
}
export default function Studio({
  onNavigate,
  onOpenDoc,
}: {
  onNavigate: (page: DemoPage) => void;
  onOpenDoc: (id: string) => void;
}) {
  const toast = useToast();
  const nextInstance = useRef(0);
  const artboardRef = useRef<HTMLDivElement>(null);
  const activeGesture = useRef<ActiveGesture | null>(null);
  const [query, setQuery] = useState("");
  const [libraryTab, setLibraryTab] = useState<LibraryTab>("components");
  const [blocks, setBlocks] = useState<PageBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [draggingBlockId, setDraggingBlockId] = useState<string | null>(null);
  const [resizingBlockId, setResizingBlockId] = useState<string | null>(null);
  const [canvasDragOver, setCanvasDragOver] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [canvasSize, setCanvasSize] = useState<CanvasSize>("desktop");
  const [theme, setTheme] = useState<StudioTheme>(defaultTheme);
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  useEffect(() => {
    document.body.classList.add("studio-page-active");
    return () => document.body.classList.remove("studio-page-active");
  }, []);

  const currentCanvasWidth = () =>
    artboardRef.current?.clientWidth || DEFAULT_CANVAS_WIDTH;
  const visibleGroups = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("zh-CN");
    const groups =
      libraryTab === "templates"
        ? templatePaletteGroups
        : componentPaletteGroups;
    const definitions =
      libraryTab === "templates"
        ? applicationTemplateDefinitions
        : allBlockDefinitions.filter(
            (definition) => !templatePaletteGroups.includes(definition.group),
          );
    return groups
      .map((group) => ({
        group,
        definitions: definitions.filter(
          (definition) =>
            definition.group === group &&
            (!needle ||
              `${group} ${definition.label} ${definition.summary}`
                .toLocaleLowerCase("zh-CN")
                .includes(needle)),
        ),
      }))
      .filter((entry) => entry.definitions.length > 0);
  }, [libraryTab, query]);

  useEffect(() => {
    const finishGesture = () => {
      if (!activeGesture.current) return;
      activeGesture.current = null;
      setDraggingBlockId(null);
      setResizingBlockId(null);
      document.body.classList.remove("studio-gesture-active");
    };
    const handlePointerMove = (event: PointerEvent) => {
      const gesture = activeGesture.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      event.preventDefault();
      const deltaX = event.clientX - gesture.startClientX;
      const deltaY = event.clientY - gesture.startClientY;
      const deltaXPercent = (deltaX / Math.max(1, gesture.canvasWidth)) * 100;
      if (gesture.type === "move") {
        const candidate: CanvasRect = {
          ...gesture.startRect,
          x: gesture.startRect.x + deltaXPercent,
          y: gesture.startRect.y + deltaY,
        };
        const resolved = snapCanvasRect(candidate, gesture.canvasWidth);
        setBlocks((current) =>
          current.map((block) =>
            block.instanceId === gesture.instanceId
              ? { ...block, ...resolved }
              : block,
          ),
        );
        return;
      }
      const candidate = resizedRect(
        gesture.startRect,
        gesture.handle,
        deltaXPercent,
        deltaY,
        gesture.canvasWidth,
      );
      setBlocks((current) =>
        current.map((block) =>
          block.instanceId === gesture.instanceId
            ? { ...block, ...candidate }
            : block,
        ),
      );
    };
    window.addEventListener("pointermove", handlePointerMove, {
      passive: false,
    });
    window.addEventListener("pointerup", finishGesture);
    window.addEventListener("pointercancel", finishGesture);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishGesture);
      window.removeEventListener("pointercancel", finishGesture);
      document.body.classList.remove("studio-gesture-active");
    };
  }, []);

  const selectedBlockIndex = blocks.findIndex(
    (block) => block.instanceId === selectedBlockId,
  );
  const selectedBlock =
    selectedBlockIndex >= 0 ? blocks[selectedBlockIndex] : null;
  const selectedDefinition = selectedBlock
    ? definitionForBlock(selectedBlock)
    : null;
  const cssSnippet = `:root {\n  --accent: ${theme.accent};\n  --surface: ${theme.surface};\n  --canvas: ${theme.canvas};\n  --radius: ${theme.radius}px;\n  --weight-ui: ${theme.weight};\n}`;

  const buildCanvasBlock = (
    spec: TemplateBlockSpec,
    originX: number,
    originY: number,
    groupWidth: number,
  ): PageBlock => {
    const w = (spec.w / 100) * groupWidth;
    const h = Math.min(spec.h, CANVAS_HEIGHT - CANVAS_EDGE);
    const x = clamp(originX + (spec.x / 100) * groupWidth, 0, 100 - w);
    const y = clamp(originY + spec.y, 0, CANVAS_HEIGHT - h);
    const {
      x: _relativeX,
      y: _relativeY,
      w: _relativeWidth,
      h: _relativeHeight,
      ...content
    } = spec;
    void _relativeX;
    void _relativeY;
    void _relativeWidth;
    void _relativeHeight;
    nextInstance.current += 1;
    return {
      instanceId: `canvas-block-${nextInstance.current}`,
      x,
      y,
      w,
      h,
      ...content,
    };
  };

  const addBlock = (kind: BlockKind, point?: { x: number; y: number }) => {
    const templateId = applicationTemplateIdFromKind(kind);
    if (templateId) {
      const definition = definitionFor(kind);
      const specs = templateExpansions[templateId];
      const groupWidth = 92;
      const groupHeight = Math.min(
        CANVAS_HEIGHT - CANVAS_EDGE,
        Math.max(...specs.map((spec) => spec.y + spec.h)),
      );
      const canvasWidth = currentCanvasWidth();
      const preferred = point
        ? {
            x: clamp(
              (point.x / Math.max(1, canvasWidth)) * 100 - groupWidth / 2,
              0,
              100 - groupWidth,
            ),
            y: clamp(
              point.y - groupHeight / 2,
              CANVAS_EDGE,
              CANVAS_HEIGHT - groupHeight,
            ),
          }
        : undefined;
      const placement =
        findFreeRect(
          { w: groupWidth, h: groupHeight },
          blocksRef.current,
          canvasWidth,
          preferred,
        ) ??
        snapCanvasRect(
          {
            x: preferred?.x ?? 2,
            y: preferred?.y ?? CANVAS_EDGE,
            w: groupWidth,
            h: groupHeight,
          },
          canvasWidth,
        );
      const expanded = specs.map((spec) =>
        buildCanvasBlock(spec, placement.x, placement.y, groupWidth),
      );
      setBlocks((current) => [...current, ...expanded]);
      setSelectedBlockId(expanded[0]?.instanceId ?? null);
      toast(`${definition.label}已展开为 ${expanded.length} 个独立组件`);
      return;
    }

    const primitiveKind = kind as PrimitiveBlockKind;
    const definition = definitionFor(primitiveKind);
    const canvasWidth = currentCanvasWidth();
    const size = defaultBlockSize(definition, canvasWidth);
    const preferred = point
      ? {
          x: clamp(
            (point.x / Math.max(1, canvasWidth)) * 100 - size.w / 2,
            0,
            100 - size.w,
          ),
          y: clamp(point.y - 16, 0, CANVAS_HEIGHT - size.h),
        }
      : undefined;
    const placement = point
      ? snapCanvasRect(
          {
            x: preferred?.x ?? 0,
            y: preferred?.y ?? CANVAS_EDGE,
            ...size,
          },
          canvasWidth,
        )
      : (findFreeRect(size, blocks, canvasWidth, preferred) ??
        snapCanvasRect(
          {
            x: preferred?.x ?? 2,
            y: preferred?.y ?? CANVAS_EDGE,
            ...size,
          },
          canvasWidth,
        ));
    nextInstance.current += 1;
    const block: PageBlock = {
      instanceId: `canvas-block-${nextInstance.current}`,
      kind: primitiveKind,
      ...placement,
      title: definition.defaultTitle,
      description: definition.defaultDescription,
      items: definition.defaultItems ?? "",
      actionLabel: definition.defaultActionLabel ?? "查看详情",
      imageUrl: "",
      showAction: definition.defaultShowAction ?? false,
      tone: "neutral",
      variant: "primary",
    };
    setBlocks((current) => [...current, block]);
    setSelectedBlockId(block.instanceId);
    toast(`${definition.label}已加入画布`);
  };

  const removeBlock = (instanceId: string) => {
    const next = blocksRef.current.filter(
      (block) => block.instanceId !== instanceId,
    );
    setBlocks(next);
    if (selectedBlockId === instanceId) {
      setSelectedBlockId(next.at(-1)?.instanceId ?? null);
    }
    toast("组件已删除");
  };

  const duplicateBlock = (instanceId: string) => {
    const source = blocksRef.current.find(
      (block) => block.instanceId === instanceId,
    );
    if (!source) return;
    const canvasWidth = currentCanvasWidth();
    const preferred = {
      x: clamp(source.x + 2, 0, 100 - source.w),
      y: clamp(source.y + 16, 0, CANVAS_HEIGHT - source.h),
    };
    const placement =
      findFreeRect(source, blocksRef.current, canvasWidth, preferred) ??
      snapCanvasRect({ ...source, ...preferred }, canvasWidth);
    nextInstance.current += 1;
    const duplicate: PageBlock = {
      ...source,
      ...placement,
      instanceId: `canvas-block-${nextInstance.current}`,
      title: `${source.title} 副本`,
    };
    setBlocks((current) => [...current, duplicate]);
    setSelectedBlockId(duplicate.instanceId);
    toast("已复制组件");
  };

  const updateSelectedBlock = (patch: Partial<PageBlock>) => {
    if (!selectedBlockId) return;
    setBlocks((current) =>
      current.map((block) =>
        block.instanceId === selectedBlockId ? { ...block, ...patch } : block,
      ),
    );
  };

  const alignSelected = (
    horizontal?: "left" | "center" | "right",
    vertical?: "top" | "middle" | "bottom",
  ) => {
    if (!selectedBlock) return;
    const x =
      horizontal === "left"
        ? 0
        : horizontal === "center"
          ? (100 - selectedBlock.w) / 2
          : horizontal === "right"
            ? 100 - selectedBlock.w
            : selectedBlock.x;
    const y =
      vertical === "top"
        ? 0
        : vertical === "middle"
          ? (CANVAS_HEIGHT - selectedBlock.h) / 2
          : vertical === "bottom"
            ? CANVAS_HEIGHT - selectedBlock.h
            : selectedBlock.y;
    updateSelectedBlock({ x, y });
  };

  const shiftLayer = (instanceId: string, direction: -1 | 1) => {
    setBlocks((current) => {
      const index = current.findIndex(
        (block) => block.instanceId === instanceId,
      );
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const updateTheme = <Key extends keyof StudioTheme>(
    key: Key,
    value: StudioTheme[Key],
  ) => setTheme((current) => ({ ...current, [key]: value }));

  const beginMove = (
    event: ReactPointerEvent<HTMLElement>,
    block: PageBlock,
  ) => {
    if (previewMode || event.button !== 0) return;
    if ((event.target as HTMLElement).closest("[data-resize-handle]")) return;
    event.preventDefault();
    event.stopPropagation();
    setSelectedBlockId(block.instanceId);
    activeGesture.current = {
      type: "move",
      pointerId: event.pointerId,
      instanceId: block.instanceId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startRect: {
        x: block.x,
        y: block.y,
        w: block.w,
        h: block.h,
      },
      canvasWidth: currentCanvasWidth(),
    };
    setDraggingBlockId(block.instanceId);
    document.body.classList.add("studio-gesture-active");
  };

  const beginResize = (
    event: ReactPointerEvent<HTMLButtonElement>,
    block: PageBlock,
    handle: ResizeHandle,
  ) => {
    if (previewMode || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    setSelectedBlockId(block.instanceId);
    activeGesture.current = {
      type: "resize",
      pointerId: event.pointerId,
      instanceId: block.instanceId,
      handle,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startRect: {
        x: block.x,
        y: block.y,
        w: block.w,
        h: block.h,
      },
      canvasWidth: currentCanvasWidth(),
    };
    setResizingBlockId(block.instanceId);
    document.body.classList.add("studio-gesture-active");
  };

  const nudgeSelected = (deltaXPercent: number, deltaY: number) => {
    if (!selectedBlockId) return;
    const source = blocksRef.current.find(
      (block) => block.instanceId === selectedBlockId,
    );
    if (!source) return;
    const candidate = {
      ...source,
      x: source.x + deltaXPercent,
      y: source.y + deltaY,
    };
    const resolved = clampCanvasRect(candidate);
    setBlocks((current) =>
      current.map((block) =>
        block.instanceId === selectedBlockId
          ? { ...block, ...resolved }
          : block,
      ),
    );
  };

  const handleBlockKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    block: PageBlock,
  ) => {
    if (previewMode) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      removeBlock(block.instanceId);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setSelectedBlockId(null);
      event.currentTarget.blur();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") {
      event.preventDefault();
      duplicateBlock(block.instanceId);
      return;
    }
    const step = event.shiftKey ? 12 : 3;
    const yStep = event.shiftKey ? 18 : 6;
    const deltas: Partial<Record<string, [number, number]>> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -yStep],
      ArrowDown: [0, yStep],
    };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    setSelectedBlockId(block.instanceId);
    const candidate = {
      ...block,
      x: block.x + delta[0],
      y: block.y + delta[1],
    };
    const resolved = clampCanvasRect(candidate);
    setBlocks((current) =>
      current.map((item) =>
        item.instanceId === block.instanceId ? { ...item, ...resolved } : item,
      ),
    );
  };

  const startPaletteDrag = (
    event: DragEvent<HTMLButtonElement>,
    kind: BlockKind,
  ) => {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData(COMPONENT_MIME, kind);
    event.dataTransfer.setData("text/plain", kind);
  };

  const endPaletteDrag = () => setCanvasDragOver(false);

  const dropOnCanvas = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const transfer = readTransfer(event);
    if (transfer.kind) {
      const rect = artboardRef.current?.getBoundingClientRect();
      const point = rect
        ? {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
          }
        : undefined;
      addBlock(transfer.kind, point);
    }
    setCanvasDragOver(false);
  };
  const clearCanvas = () => {
    if (!blocks.length) return;
    setBlocks([]);
    setSelectedBlockId(null);
    toast("画布已清空");
  };

  const handleNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    page: DemoPage,
  ) => {
    event.preventDefault();
    onNavigate(page);
  };

  const artboardHeight = blocks.length
    ? Math.min(
        CANVAS_HEIGHT,
        Math.max(
          MIN_CANVAS_HEIGHT,
          Math.ceil(Math.max(...blocks.map((block) => block.y + block.h))) +
            CANVAS_EDGE * 2,
        ),
      )
    : MIN_CANVAS_HEIGHT;

  return (
    <div
      className={`studio-page${previewMode ? " is-previewing" : ""}`}
      style={buildThemeTokens(theme)}
    >
      {previewMode && (
        <div
          className="studio-preview-toolbar"
          role="toolbar"
          aria-label="页面预览工具"
        >
          <div
            className="studio-preview-device-switcher"
            role="group"
            aria-label="预览尺寸"
          >
            {canvasOptions.map((option) => {
              const Icon = option.icon;
              return (
                <Button
                  key={option.value}
                  variant="ghost"
                  size="small"
                  className={
                    canvasSize === option.value ? "is-active" : undefined
                  }
                  aria-label={`切换到${option.label}尺寸`}
                  aria-pressed={canvasSize === option.value}
                  onClick={() => setCanvasSize(option.value)}
                >
                  <Icon aria-hidden="true" />
                  <span>{option.label}</span>
                </Button>
              );
            })}
          </div>
          <Button
            className="studio-preview-exit"
            variant="primary"
            size="small"
            onClick={() => setPreviewMode(false)}
          >
            <Eye aria-hidden="true" />
            退出预览
          </Button>
        </div>
      )}
      <header className="studio-header">
        <div className="studio-header-inner">
          <a
            className="studio-brand"
            href="#/home"
            aria-label="SelfUI 首页"
            onClick={(event) => handleNavigate(event, "home")}
          >
            <BrandMark compact />
            <span>
              <strong>
                <BrandWordmark />
              </strong>
            </span>
          </a>
          <ScrollArea
            className="studio-primary-nav"
            role="navigation"
            aria-label="官网导航"
            axis="horizontal"
            tabIndex={-1}
          >
            <a
              href="#/home"
              aria-current="page"
              onClick={(event) => handleNavigate(event, "home")}
            >
              <LayoutGrid aria-hidden="true" />
              首页
            </a>
            <a href="#/docs" onClick={(event) => handleNavigate(event, "docs")}>
              <AlignLeft aria-hidden="true" />
              全部
            </a>
            <a
              href="#/components"
              onClick={(event) => handleNavigate(event, "components")}
            >
              <Square aria-hidden="true" />
              组件
            </a>
            <a
              href="#/application"
              onClick={(event) => handleNavigate(event, "application")}
            >
              <PanelTop aria-hidden="true" />
              应用
            </a>
          </ScrollArea>
          <div className="studio-header-actions">
            <span className="studio-header-note">
              {applicationTemplateCatalog.length} 个应用模板
            </span>
          </div>
        </div>
      </header>

      <main className="studio-main">
        <div className={`studio-workspace${previewMode ? " is-preview" : ""}`}>
          <aside className="studio-pane studio-library" aria-label="组件库">
            <div
              className="studio-library-tabs"
              role="tablist"
              aria-label="组件库分类"
            >
              <Button
                role="tab"
                variant="ghost"
                className={
                  libraryTab === "components" ? "is-active" : undefined
                }
                aria-selected={libraryTab === "components"}
                aria-controls="studio-library-panel"
                aria-label="组件"
                onClick={() => setLibraryTab("components")}
              >
                <span className="studio-library-tab-label">
                  <LayoutGrid aria-hidden="true" />
                  组件
                </span>
                <Badge tone={libraryTab === "components" ? "info" : "neutral"}>
                  {componentDefinitionCount}
                </Badge>
              </Button>
              <Button
                role="tab"
                variant="ghost"
                className={libraryTab === "templates" ? "is-active" : undefined}
                aria-selected={libraryTab === "templates"}
                aria-controls="studio-library-panel"
                aria-label="模板"
                onClick={() => setLibraryTab("templates")}
              >
                <span className="studio-library-tab-label">
                  <PanelTop aria-hidden="true" />
                  模板
                </span>
                <Badge tone={libraryTab === "templates" ? "info" : "neutral"}>
                  {applicationTemplateCatalog.length}
                </Badge>
              </Button>
            </div>
            <SearchField
              label={libraryTab === "templates" ? "搜索模板" : "搜索组件"}
              placeholder={
                libraryTab === "templates" ? "搜索应用模板" : "搜索组件"
              }
              value={query}
              onChange={setQuery}
            />
            <ScrollArea
              className="studio-palette-list"
              id="studio-library-panel"
              role="tabpanel"
            >
              {visibleGroups.map(({ group, definitions }) => (
                <section className="studio-palette-group" key={group}>
                  <h2>
                    <span>{group}</span>
                    <small>{definitions.length}</small>
                  </h2>
                  <div>
                    {definitions.map((definition) => {
                      const Icon = definition.icon;
                      return (
                        <Button
                          key={definition.kind}
                          variant="ghost"
                          className="studio-palette-item"
                          draggable
                          aria-label={
                            libraryTab === "templates"
                              ? `使用 ${definition.label} 模板`
                              : `添加 ${definition.label} 到画布`
                          }
                          onDragStart={(event) =>
                            startPaletteDrag(event, definition.kind)
                          }
                          onDragEnd={endPaletteDrag}
                          onClick={() => addBlock(definition.kind)}
                        >
                          <GripVertical
                            className="studio-palette-grip"
                            aria-hidden="true"
                          />
                          <span className="studio-palette-icon">
                            <Icon aria-hidden="true" />
                          </span>
                          <span>
                            <strong>{definition.label}</strong>
                            <small>{definition.summary}</small>
                          </span>
                          <Plus aria-hidden="true" />
                        </Button>
                      );
                    })}
                  </div>
                </section>
              ))}
              {!visibleGroups.length && (
                <div className="studio-library-empty">
                  <Search aria-hidden="true" />
                  <strong>
                    {libraryTab === "templates"
                      ? "没有匹配的模板"
                      : "没有匹配的组件"}
                  </strong>
                </div>
              )}
            </ScrollArea>
          </aside>

          <section className="studio-pane studio-canvas" aria-label="页面画布">
            <div className="studio-canvas-heading">
              <div>
                <strong>页面画板</strong>
                <small>
                  {blocks.length
                    ? `${blocks.length} 个区块 · 拖动与缩放`
                    : "从组件库放置第一个组件"}
                </small>
              </div>
              <div className="studio-canvas-actions">
                <div
                  className="studio-device-switcher"
                  role="group"
                  aria-label="画布尺寸"
                >
                  {canvasOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <Button
                        key={option.value}
                        variant="ghost"
                        size="small"
                        className={
                          canvasSize === option.value ? "is-active" : undefined
                        }
                        aria-label={`${option.label}画布`}
                        aria-pressed={canvasSize === option.value}
                        onClick={() => setCanvasSize(option.value)}
                      >
                        <Icon aria-hidden="true" />
                        <span>{option.label}</span>
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant={previewMode ? "primary" : "secondary"}
                  size="small"
                  aria-pressed={previewMode}
                  onClick={() => setPreviewMode((current) => !current)}
                >
                  <Eye aria-hidden="true" />
                  {previewMode ? "退出预览" : "预览页面"}
                </Button>
                <Button
                  variant="ghost"
                  size="small"
                  disabled={!blocks.length || previewMode}
                  onClick={clearCanvas}
                >
                  <RotateCcw aria-hidden="true" />
                  清空
                </Button>
              </div>
            </div>

            <ScrollArea
              className={`studio-canvas-viewport studio-canvas-device-${canvasSize}`}
              axis="both"
            >
              <div className="studio-browser-shell">
                <div
                  ref={artboardRef}
                  className={`studio-bare-artboard${canvasDragOver ? " is-drag-over" : ""}`}
                  data-canvas-dropzone
                  aria-label="原型设计画板"
                  style={{
                    height: `${artboardHeight}px`,
                    minHeight: `${artboardHeight}px`,
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "copy";
                    setCanvasDragOver(true);
                  }}
                  onDragLeave={(event) => {
                    if (
                      event.currentTarget.contains(
                        event.relatedTarget as Node | null,
                      )
                    ) {
                      return;
                    }
                    setCanvasDragOver(false);
                  }}
                  onDrop={dropOnCanvas}
                  onClick={(event) => {
                    if (event.target === event.currentTarget)
                      setSelectedBlockId(null);
                  }}
                >
                  {!blocks.length ? (
                    <div className="studio-builder-empty">
                      <span>
                        <MousePointerClick aria-hidden="true" />
                      </span>
                      <strong>
                        {previewMode ? "画布为空" : "拖入组件开始设计"}
                      </strong>
                    </div>
                  ) : (
                    blocks.map((block, index) => {
                      const definition = definitionForBlock(block);
                      return (
                        <article
                          key={block.instanceId}
                          className={[
                            "studio-design-block",
                            selectedBlockId === block.instanceId
                              ? "is-selected"
                              : "",
                            draggingBlockId === block.instanceId
                              ? "is-dragging"
                              : "",
                            resizingBlockId === block.instanceId
                              ? "is-resizing"
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          data-canvas-block
                          data-block-kind={block.kind}
                          data-template-part={block.templatePart?.id}
                          data-x={block.x}
                          data-y={block.y}
                          data-w={block.w}
                          data-h={block.h}
                          data-layer-index={index}
                          style={{
                            left: `${block.x}%`,
                            top: `${block.y}px`,
                            width: `${block.w}%`,
                            height: `${block.h}px`,
                            zIndex: index + 2,
                          }}
                          role="group"
                          aria-label={`${definition.label}组件`}
                          tabIndex={previewMode ? -1 : 0}
                          title={previewMode ? undefined : "拖动组件移动"}
                          onPointerDown={(event) => beginMove(event, block)}
                          onKeyDown={(event) =>
                            handleBlockKeyDown(event, block)
                          }
                          onFocus={() =>
                            !previewMode && setSelectedBlockId(block.instanceId)
                          }
                          onClick={(event) => {
                            event.stopPropagation();
                            if (!previewMode)
                              setSelectedBlockId(block.instanceId);
                          }}
                        >
                          <div className="studio-block-preview">
                            <BuilderBlockContent
                              block={block}
                              onToast={toast}
                            />
                          </div>
                          {selectedBlockId === block.instanceId &&
                            !previewMode &&
                            resizeHandles.map((item) => (
                              <button
                                key={item.handle}
                                type="button"
                                className={`studio-resize-handle studio-resize-handle--${item.handle}`}
                                data-resize-handle={item.handle}
                                aria-label={item.label}
                                title={item.label}
                                onPointerDown={(event) =>
                                  beginResize(event, block, item.handle)
                                }
                              />
                            ))}
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            </ScrollArea>
          </section>
          <aside className="studio-pane studio-inspector" aria-label="属性面板">
            <div className="studio-pane-heading">
              <div>
                <strong>属性</strong>
                <span>
                  {selectedDefinition
                    ? selectedDefinition.label
                    : "主题与组件设置"}
                </span>
              </div>
              <SlidersHorizontal aria-hidden="true" />
            </div>
            <ScrollArea className="studio-inspector-scroll">
              {selectedBlock && selectedDefinition ? (
                <section
                  className="studio-block-settings"
                  aria-label="区块属性"
                >
                  <div className="studio-block-settings-heading">
                    <span>
                      <selectedDefinition.icon aria-hidden="true" />
                    </span>
                    <div>
                      <strong>{selectedDefinition.label}</strong>
                      <small>
                        {Math.round(selectedBlock.w)}% ×{" "}
                        {Math.round(selectedBlock.h)}px
                      </small>
                    </div>
                    <Badge tone="info" className="studio-selection-badge">
                      已选中
                    </Badge>
                  </div>

                  <div className="studio-layout-controls">
                    <div className="studio-layout-control-row">
                      <span>水平对齐</span>
                      <div>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="水平左对齐"
                          onClick={() => alignSelected("left")}
                        >
                          左
                        </Button>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="水平居中"
                          onClick={() => alignSelected("center")}
                        >
                          中
                        </Button>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="水平右对齐"
                          onClick={() => alignSelected("right")}
                        >
                          右
                        </Button>
                      </div>
                    </div>
                    <div className="studio-layout-control-row">
                      <span>垂直对齐</span>
                      <div>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="垂直顶部对齐"
                          onClick={() => alignSelected(undefined, "top")}
                        >
                          上
                        </Button>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="垂直居中"
                          onClick={() => alignSelected(undefined, "middle")}
                        >
                          中
                        </Button>
                        <Button
                          size="small"
                          variant="ghost"
                          aria-label="垂直底部对齐"
                          onClick={() => alignSelected(undefined, "bottom")}
                        >
                          下
                        </Button>
                      </div>
                    </div>
                    <div className="studio-layer-controls">
                      <Button
                        size="small"
                        variant="secondary"
                        disabled={selectedBlockIndex <= 0}
                        onClick={() => shiftLayer(selectedBlock.instanceId, -1)}
                      >
                        下移一层
                      </Button>
                      <Button
                        size="small"
                        variant="secondary"
                        disabled={selectedBlockIndex === blocks.length - 1}
                        onClick={() => shiftLayer(selectedBlock.instanceId, 1)}
                      >
                        上移一层
                      </Button>
                    </div>
                  </div>

                  {selectedDefinition.titleLabel && (
                    <Field
                      label={selectedDefinition.titleLabel}
                      htmlFor="builder-selected-title"
                    >
                      <Input
                        id="builder-selected-title"
                        value={selectedBlock.title}
                        onChange={(event) =>
                          updateSelectedBlock({ title: event.target.value })
                        }
                      />
                    </Field>
                  )}

                  {selectedDefinition.descriptionLabel && (
                    <Field
                      label={selectedDefinition.descriptionLabel}
                      htmlFor="builder-selected-description"
                    >
                      {selectedBlock.kind === "text" ? (
                        <textarea
                          id="builder-selected-description"
                          className="ui-input studio-textarea"
                          value={selectedBlock.description}
                          onChange={(event) =>
                            updateSelectedBlock({
                              description: event.target.value,
                            })
                          }
                        />
                      ) : (
                        <Input
                          id="builder-selected-description"
                          value={selectedBlock.description}
                          onChange={(event) =>
                            updateSelectedBlock({
                              description: event.target.value,
                            })
                          }
                        />
                      )}
                    </Field>
                  )}

                  {selectedDefinition.itemsLabel && (
                    <Field
                      label={selectedDefinition.itemsLabel}
                      htmlFor="builder-selected-items"
                    >
                      <Input
                        id="builder-selected-items"
                        value={selectedBlock.items}
                        onChange={(event) =>
                          updateSelectedBlock({ items: event.target.value })
                        }
                      />
                    </Field>
                  )}

                  {selectedBlock.kind === "image" && (
                    <Field label="图片地址" htmlFor="builder-selected-image">
                      <Input
                        id="builder-selected-image"
                        type="url"
                        value={selectedBlock.imageUrl}
                        placeholder="https://example.com/image.jpg"
                        onChange={(event) =>
                          updateSelectedBlock({ imageUrl: event.target.value })
                        }
                      />
                    </Field>
                  )}

                  {!selectedDefinition.titleLabel &&
                    !selectedDefinition.descriptionLabel && (
                      <p className="studio-static-note">
                        直接拖动组件移动；拖动四边或四角缩放。方向键可微调位置。
                      </p>
                    )}
                  {selectedDefinition.supportsVariant && (
                    <Field label="按钮层级" htmlFor="builder-selected-variant">
                      <Select
                        id="builder-selected-variant"
                        value={selectedBlock.variant}
                        onValueChange={(value) =>
                          updateSelectedBlock({
                            variant: value as ButtonVariant,
                          })
                        }
                      >
                        {variantOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}

                  {selectedDefinition.supportsTone && (
                    <Field label="语义色" htmlFor="builder-selected-tone">
                      <Select
                        id="builder-selected-tone"
                        value={selectedBlock.tone}
                        onValueChange={(value) =>
                          updateSelectedBlock({ tone: value as Tone })
                        }
                      >
                        {toneOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  )}

                  {selectedDefinition.supportsAction && (
                    <div className="studio-toggle-row">
                      <Switch
                        label="显示主操作"
                        checked={selectedBlock.showAction}
                        onChange={(event) =>
                          updateSelectedBlock({
                            showAction: event.target.checked,
                          })
                        }
                      />
                    </div>
                  )}

                  {selectedDefinition.supportsAction &&
                    selectedBlock.showAction &&
                    selectedBlock.kind !== "top-nav" && (
                      <Field label="操作文字" htmlFor="builder-selected-action">
                        <Input
                          id="builder-selected-action"
                          value={selectedBlock.actionLabel}
                          onChange={(event) =>
                            updateSelectedBlock({
                              actionLabel: event.target.value,
                            })
                          }
                        />
                      </Field>
                    )}

                  <div className="studio-block-settings-actions">
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => duplicateBlock(selectedBlock.instanceId)}
                    >
                      <Copy aria-hidden="true" />
                      复制
                    </Button>
                    <Button
                      size="small"
                      variant="danger"
                      onClick={() => removeBlock(selectedBlock.instanceId)}
                    >
                      <Trash2 aria-hidden="true" />
                      删除
                    </Button>
                  </div>
                  {docIdForBlock(selectedBlock) && (
                    <Button
                      className="studio-doc-link"
                      variant="ghost"
                      size="small"
                      onClick={() =>
                        onOpenDoc(docIdForBlock(selectedBlock) as string)
                      }
                    >
                      <ArrowUpRight aria-hidden="true" />
                      查看对应文档
                    </Button>
                  )}
                </section>
              ) : null}

              <section className="studio-layer-panel" aria-label="图层">
                <div className="studio-layer-panel-heading">
                  <div>
                    <strong>图层</strong>
                    <span>上方组件覆盖下方组件</span>
                  </div>
                  <Badge tone="neutral">{blocks.length}</Badge>
                </div>
                <ScrollArea className="studio-layer-list">
                  {blocks
                    .map((item, index) => {
                      const definition = definitionForBlock(item);
                      return (
                        <Button
                          key={item.instanceId}
                          size="small"
                          variant="ghost"
                          className={
                            selectedBlockId === item.instanceId
                              ? "studio-layer-item is-active"
                              : "studio-layer-item"
                          }
                          data-layer-item={item.instanceId}
                          onClick={() => setSelectedBlockId(item.instanceId)}
                        >
                          <span>
                            <strong>{item.title || definition.label}</strong>
                            <small>{definition.label}</small>
                          </span>
                          <code>{index + 1}</code>
                        </Button>
                      );
                    })
                    .reverse()}
                </ScrollArea>
              </section>

              <section className="studio-theme-panel" aria-label="全局主题">
                <div className="studio-theme-heading">
                  <span>
                    <SlidersHorizontal aria-hidden="true" />
                  </span>
                  <div>
                    <strong>全局主题</strong>
                    <small>实时应用到整个 Studio 与画布</small>
                  </div>
                </div>
                <div className="studio-theme-grid">
                  <Field label="主色" htmlFor="studio-theme-accent">
                    <div className="studio-color-field">
                      <Input
                        id="studio-theme-accent"
                        type="color"
                        value={theme.accent}
                        onChange={(event) =>
                          updateTheme("accent", event.target.value)
                        }
                      />
                      <code>{theme.accent}</code>
                    </div>
                  </Field>
                  <Field label="表面色" htmlFor="studio-theme-surface">
                    <div className="studio-color-field">
                      <Input
                        id="studio-theme-surface"
                        type="color"
                        value={theme.surface}
                        onChange={(event) =>
                          updateTheme("surface", event.target.value)
                        }
                      />
                      <code>{theme.surface}</code>
                    </div>
                  </Field>
                  <Field label="画布色" htmlFor="studio-theme-canvas">
                    <div className="studio-color-field">
                      <Input
                        id="studio-theme-canvas"
                        type="color"
                        value={theme.canvas}
                        onChange={(event) =>
                          updateTheme("canvas", event.target.value)
                        }
                      />
                      <code>{theme.canvas}</code>
                    </div>
                  </Field>
                  <Field label="组件圆角" htmlFor="studio-theme-radius">
                    <div className="studio-range-field">
                      <Input
                        id="studio-theme-radius"
                        type="range"
                        min="0"
                        max="24"
                        step="1"
                        value={theme.radius}
                        onChange={(event) =>
                          updateTheme("radius", Number(event.target.value))
                        }
                      />
                      <output>{theme.radius}px</output>
                    </div>
                  </Field>
                </div>
                <Field label="组件字重" htmlFor="studio-theme-weight">
                  <div className="studio-range-field">
                    <Input
                      id="studio-theme-weight"
                      type="range"
                      min="400"
                      max="700"
                      step="10"
                      value={theme.weight}
                      onChange={(event) =>
                        updateTheme("weight", Number(event.target.value))
                      }
                    />
                    <output>{theme.weight}</output>
                  </div>
                </Field>
                <Button
                  className="studio-theme-reset"
                  variant="ghost"
                  size="small"
                  onClick={() => setTheme(defaultTheme)}
                >
                  <RotateCcw aria-hidden="true" />
                  恢复默认主题
                </Button>
                <div className="studio-theme-export">
                  <div>
                    <strong>主题 CSS</strong>
                    <span>复制到宿主项目的全局样式中</span>
                  </div>
                  <CopyValue
                    multiline
                    value={cssSnippet}
                    label="复制主题 CSS"
                  />
                </div>
              </section>
            </ScrollArea>
          </aside>
        </div>
      </main>
    </div>
  );
}
function BuilderSelectPreview({ block }: { block: PageBlock }) {
  const [value, setValue] = useState("");
  const id = `${block.instanceId}-select`;
  return (
    <Field label={block.title} htmlFor={id}>
      <Select
        id={id}
        value={value}
        placeholder={block.description}
        onValueChange={setValue}
      >
        <option value="option-1">选项一</option>
        <option value="option-2">选项二</option>
        <option value="option-3">选项三</option>
      </Select>
    </Field>
  );
}

function BuilderSearchPreview({ block }: { block: PageBlock }) {
  const [value, setValue] = useState("");
  return (
    <div className="builder-search-block">
      <SearchField
        label={block.title}
        placeholder={block.description}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}

function BuilderPaginationPreview({ block }: { block: PageBlock }) {
  const [page, setPage] = useState(1);
  return (
    <div className="builder-pagination-block">
      <div>
        <strong>{block.title}</strong>
        <small>{block.description}</small>
      </div>
      <Pagination
        page={page}
        pageCount={5}
        totalItems={48}
        pageSize={10}
        onPageChange={setPage}
        label={block.title || "分页"}
      />
    </div>
  );
}

function BuilderBlockContent({
  block,
  onToast,
}: {
  block: PageBlock;
  onToast: (message: string) => void;
}) {
  const triggerAction = () => onToast(`${block.title || "主操作"}已触发`);
  if (block.templatePart) {
    return (
      <ApplicationTemplatePartPreview
        id={block.templatePart.source}
        partId={block.templatePart.id}
        title={block.title}
        description={block.description}
        items={block.items}
        actionLabel={block.actionLabel}
        showAction={block.showAction}
        tone={block.tone}
        variant={block.variant}
        onAction={triggerAction}
      />
    );
  }
  const navItems = splitItems(block.description);
  const fields = splitItems(block.description);

  switch (block.kind) {
    case "page-header":
      return (
        <PageHeader
          title={block.title}
          description={block.description}
          actions={
            block.showAction ? (
              <Button onClick={triggerAction}>
                <Plus aria-hidden="true" />
                {block.actionLabel}
              </Button>
            ) : undefined
          }
        />
      );
    case "section":
      return (
        <section className="builder-section">
          <div>
            <div>
              <h2>{block.title}</h2>
              <p>{block.description}</p>
            </div>
            {block.showAction && (
              <Button variant="secondary" size="small" onClick={triggerAction}>
                <Plus aria-hidden="true" />
                {block.actionLabel}
              </Button>
            )}
          </div>
          <span className="builder-section-guide">
            <LayoutGrid aria-hidden="true" />
            把相关组件拖到附近，再拖动边缘自由调整布局
          </span>
        </section>
      );
    case "columns":
      return (
        <section className="builder-columns">
          <div className="builder-columns-heading">
            <h3>{block.title}</h3>
            <p>{block.description}</p>
          </div>
          <div className="builder-columns-preview" aria-hidden="true">
            <span>
              <Columns3 />
              可缩放内容
            </span>
            <span>
              <Columns3 />
              可缩放内容
            </span>
          </div>
        </section>
      );
    case "divider":
      return <hr className="builder-divider" />;
    case "spacer":
      return (
        <div className="builder-spacer">
          <span>留白</span>
        </div>
      );
    case "heading":
      return (
        <section className="builder-heading">
          <h2>{block.title}</h2>
          {block.description && <p>{block.description}</p>}
        </section>
      );
    case "text":
      return (
        <section className="builder-text">
          <h3>{block.title}</h3>
          <p>{block.description}</p>
        </section>
      );
    case "button":
      return (
        <div className="builder-button-block">
          <Button variant={block.variant} onClick={triggerAction}>
            {block.title}
          </Button>
          {block.description && <small>{block.description}</small>}
        </div>
      );
    case "badge":
      return (
        <div className="builder-badge-block">
          <Badge tone={block.tone} dot>
            {block.title}
          </Badge>
          {block.description && <small>{block.description}</small>}
        </div>
      );
    case "tag":
      return (
        <div className="builder-badge-block">
          <Tag tone={block.tone}>{block.title}</Tag>
          {block.description && <small>{block.description}</small>}
        </div>
      );
    case "avatar":
      return (
        <div className="builder-avatar-block">
          <Avatar name={block.title} />
          <div>
            <strong>{block.title}</strong>
            <small>{block.description}</small>
          </div>
          <Badge tone={block.tone}>{toneStatusLabels[block.tone]}</Badge>
        </div>
      );
    case "image":
      return (
        <figure className="builder-image">
          <div className={block.imageUrl ? "is-filled" : undefined}>
            {block.imageUrl ? (
              <img src={block.imageUrl} alt={block.title} />
            ) : (
              <>
                <Image aria-hidden="true" />
                <span>图片区域</span>
              </>
            )}
          </div>
          <figcaption>
            <strong>{block.title}</strong>
            {block.description && <small>{block.description}</small>}
          </figcaption>
        </figure>
      );
    case "card":
      return (
        <Card
          title={block.title}
          description={block.description}
          status={
            <Badge tone={block.tone} dot>
              当前状态
            </Badge>
          }
          tags={
            <>
              <Tag size="small">SelfUI</Tag>
              <Tag size="small" variant="outline">
                可编辑
              </Tag>
            </>
          }
          actions={
            block.showAction ? (
              <Button variant="secondary" size="small" onClick={triggerAction}>
                {block.actionLabel}
                <ArrowUpRight aria-hidden="true" />
              </Button>
            ) : undefined
          }
          footer="每个区域都可以继续调整内容。"
        >
          <p className="builder-card-copy">
            卡片正文由独立 SelfUI 内容组合而成。
          </p>
        </Card>
      );
    case "resource-list": {
      const names = splitItems(block.description);
      const statuses = splitItems(block.items);
      const tones: Tone[] = ["success", "warning", "info"];
      const resourceNames = names.length
        ? names
        : ["资源 A", "资源 B", "资源 C"];
      return (
        <section className="builder-widget-block">
          <div className="builder-widget-heading">
            <div>
              <h3>{block.title}</h3>
              <p>响应式资源卡片</p>
            </div>
            <Badge tone="neutral">{resourceNames.length} 项</Badge>
          </div>
          <ResourceList
            label={block.title || "资源列表"}
            columns={3}
            items={resourceNames.map((name, index) => ({
              id: `${block.instanceId}-${index}`,
              title: name,
              description: "Asia / Shanghai",
              tags: <Tag size="small">资源</Tag>,
              status: (
                <Badge tone={tones[index % tones.length]} size="small" dot>
                  {statuses[index] ?? "正常"}
                </Badge>
              ),
              actions: block.showAction ? (
                <Button size="small" onClick={triggerAction}>
                  {block.actionLabel}
                </Button>
              ) : undefined,
            }))}
          />
        </section>
      );
    }
    case "statistic": {
      const [value = "0", unit = "", trend = "", hint = ""] = splitItems(
        block.description,
      );
      return (
        <Statistic
          label={block.title}
          value={value}
          unit={unit}
          trend={trend}
          trendTone={block.tone}
          hint={hint}
        />
      );
    }
    case "timeline": {
      const steps = splitItems(block.description);
      const details = splitItems(block.items);
      const timelineSteps = steps.length
        ? steps
        : ["步骤一", "步骤二", "步骤三"];
      return (
        <section className="builder-widget-block">
          <div className="builder-widget-heading">
            <div>
              <h3>{block.title}</h3>
              <p>部署步骤与历史状态</p>
            </div>
          </div>
          <Timeline
            label={block.title || "时间线"}
            items={timelineSteps.map((step, index) => ({
              id: `${block.instanceId}-${index}`,
              title: step,
              description:
                index === timelineSteps.length - 1
                  ? "正在验证当前步骤。"
                  : "该步骤已经完成。",
              time: details[index],
              state: index < timelineSteps.length - 1 ? "complete" : "active",
            }))}
          />
        </section>
      );
    }
    case "progress": {
      const parts = splitItems(block.description);
      const value = Number(parts[0]);
      const max = Number(parts[1]);
      const display = parts[2];
      const safeValue = Number.isFinite(value) ? value : 0;
      const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
      return (
        <Progress
          label={block.title}
          value={safeValue}
          max={safeMax}
          valueText={
            display && display !== "%"
              ? display
              : `${Math.round((Math.min(Math.max(safeValue, 0), safeMax) / safeMax) * 100)}%`
          }
          tone={block.tone}
        />
      );
    }
    case "meter": {
      const [usedText, totalText, unitText] = splitItems(block.description);
      const used = Number(usedText);
      const total = Number(totalText);
      return (
        <Meter
          label={block.title}
          used={Number.isFinite(used) ? used : 0}
          total={Number.isFinite(total) ? total : 0}
          unit={unitText ? ` ${unitText}` : ""}
          tone={block.tone}
        />
      );
    }
    case "code-block":
      return (
        <CodeBlock
          filename={block.title}
          language={block.description}
          code={block.items.replaceAll(" · ", "\n").replaceAll("·", "\n")}
          actions={
            block.showAction ? (
              <Button size="small" variant="ghost" onClick={triggerAction}>
                {block.actionLabel}
              </Button>
            ) : undefined
          }
        />
      );
    case "input":
      return (
        <Field label={block.title} htmlFor={`${block.instanceId}-input`}>
          <Input
            id={`${block.instanceId}-input`}
            placeholder={block.description}
          />
        </Field>
      );
    case "select":
      return <BuilderSelectPreview block={block} />;
    case "checkbox-field":
      return (
        <CheckboxField
          label={block.title}
          description={block.description}
          defaultChecked
        />
      );
    case "checkbox-group": {
      const options = splitItems(block.items);
      return (
        <CheckboxGroup
          label={block.title}
          description={block.description}
          options={(options.length ? options : ["选项一", "选项二"]).map(
            (option, index) => ({
              value: `${block.instanceId}-${index}`,
              label: option,
            }),
          )}
          defaultValue={[`${block.instanceId}-0`]}
        />
      );
    }
    case "switch":
      return (
        <div className="builder-switch-block">
          <Switch label={block.title} defaultChecked />
          {block.description && <small>{block.description}</small>}
        </div>
      );
    case "search":
      return <BuilderSearchPreview block={block} />;
    case "table": {
      const columns = fields.length ? fields : ["项目名称", "状态", "负责人"];
      const rows = splitItems(block.items);
      const rowNames = rows.length ? rows : ["项目 A", "项目 B"];
      return (
        <section className="builder-table-block">
          <div className="builder-widget-heading">
            <div>
              <h3>{block.title}</h3>
              <p>{block.description}</p>
            </div>
            <Badge tone="neutral">{rowNames.length} 行</Badge>
          </div>
          <ScrollArea className="builder-table-scroll" axis="horizontal">
            <table>
              <thead>
                <tr>
                  {columns.map((column, index) => (
                    <th key={`${column}-${index}`}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rowNames.map((name, rowIndex) => (
                  <tr key={name}>
                    {columns.map((column, columnIndex) => (
                      <td key={`${column}-${columnIndex}`}>
                        {columnIndex === 0 ? (
                          <strong>{name}</strong>
                        ) : columnIndex === 1 ? (
                          <Badge
                            tone={rowIndex === 0 ? "success" : "warning"}
                            dot
                          >
                            {rowIndex === 0 ? "进行中" : "待审核"}
                          </Badge>
                        ) : rowIndex === 0 ? (
                          "设计团队"
                        ) : (
                          "研发团队"
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </section>
      );
    }
    case "key-value": {
      const values = splitItems(block.items);
      return (
        <section className="builder-key-value-block">
          <h3>{block.title}</h3>
          <KeyValue
            items={(fields.length ? fields : ["字段一", "字段二"]).map(
              (label, index) => ({
                label,
                value: values[index] ?? `示例内容 ${index + 1}`,
              }),
            )}
          />
        </section>
      );
    }
    case "pagination":
      return <BuilderPaginationPreview block={block} />;
    case "empty-state":
      return (
        <div className="builder-feedback-block">
          <EmptyState
            title={block.title}
            description={block.description}
            icon={<Info aria-hidden="true" />}
            action={
              block.showAction ? (
                <Button size="small" onClick={triggerAction}>
                  <Plus aria-hidden="true" />
                  {block.actionLabel}
                </Button>
              ) : undefined
            }
          />
        </div>
      );
    case "error-notice":
      return (
        <div className="builder-feedback-block">
          <h3>{block.title}</h3>
          <ErrorNotice
            message={block.description}
            onRetry={block.showAction ? triggerAction : undefined}
          />
        </div>
      );
    case "top-nav":
      return (
        <div className="builder-top-nav">
          <div className="builder-nav-brand">
            <span className="builder-brand-mark" aria-hidden="true">
              {block.title.trim().slice(0, 1) || "S"}
            </span>
            <strong>{block.title}</strong>
          </div>
          <ScrollArea
            className="builder-top-nav-links"
            role="navigation"
            aria-label={`${block.title}导航`}
            axis="horizontal"
            tabIndex={-1}
          >
            {(navItems.length ? navItems : ["导航一"]).map((item, index) => (
              <Button
                key={`${item}-${index}`}
                variant="ghost"
                size="small"
                className={index === 0 ? "is-active" : undefined}
                onClick={() => onToast(`导航到${item}`)}
              >
                {item}
              </Button>
            ))}
          </ScrollArea>
          {block.showAction && (
            <div className="builder-nav-account">
              <Avatar name="当前用户" />
              <span>当前用户</span>
            </div>
          )}
        </div>
      );
    case "side-nav":
      return (
        <nav className="builder-side-nav" aria-label={`${block.title}侧边导航`}>
          <div className="builder-nav-brand">
            <span className="builder-brand-mark" aria-hidden="true">
              {block.title.trim().slice(0, 1) || "S"}
            </span>
            <strong>{block.title}</strong>
          </div>
          <strong className="builder-side-nav-title">{block.title}</strong>
          <div className="builder-side-nav-links">
            {(navItems.length ? navItems : ["导航一"]).map((item, index) => (
              <Button
                key={`${item}-${index}`}
                variant="ghost"
                size="small"
                className={index === 0 ? "is-active" : undefined}
                onClick={() => onToast(`导航到${item}`)}
              >
                <Square aria-hidden="true" />
                {item}
              </Button>
            ))}
          </div>
          <div className="builder-side-nav-account">
            <Avatar name="当前用户" />
            <span>
              <strong>当前用户</strong>
              <small>账户入口</small>
            </span>
          </div>
        </nav>
      );
    default:
      return null;
  }
}
