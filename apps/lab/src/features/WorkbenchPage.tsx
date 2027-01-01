import { useMemo, useState, type CSSProperties } from "react";
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  CollapseTransition,
  DateField,
  DynamicTags,
  EmptyState,
  Field,
  Form,
  FormRow,
  Inline,
  Input,
  Presence,
  SearchField,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Tabs,
  Tag,
  useToast,
  type ControlSize,
} from "@selfui/core";
import {
  applyTokenPatch,
  BUILTIN_DESIGN_PRESETS,
  toggleSelfUIInspector,
  type DensityMode,
  type MotionMode,
} from "@selfui/core/devtools";
import {
  ExternalLink,
  Layers,
  LayoutGrid,
  Palette,
  PanelRight,
  Play,
  RotateCcw,
} from "lucide-react";
import { componentDocs, type ComponentDoc, type DocCategory } from "../docs";
import { docHref } from "../navigation";
import {
  LivePreview,
  PreviewControls,
  usePreviewPlayground,
} from "./previews";
import "./workbench.css";

type WorkbenchTab = "workshop" | "composite" | "form" | "motion";
type WorkshopCategory = "all" | "core" | "application" | "chat" | "auth-account";

type PresenceMotion =
  | "fade"
  | "scale"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "none";

type PresetId = "default" | "linear-compact" | "soft-calm";

const COMPARED_PRESET_IDS: readonly PresetId[] = [
  "default",
  "linear-compact",
  "soft-calm",
];

const QUICK_ACCESS_IDS = [
  "button",
  "input",
  "select",
  "search-select",
  "dynamic-tags",
  "date-field",
  "switch",
  "card",
  "dialog",
  "tabs",
  "table",
  "tag",
] as const;

const WORKBENCH_TABS: { value: WorkbenchTab; label: string }[] = [
  { value: "workshop", label: "组件工坊" },
  { value: "composite", label: "页面组合" },
  { value: "form", label: "表单对齐" },
  { value: "motion", label: "动效曲线" },
];

const WORKSHOP_CATEGORIES: { value: WorkshopCategory; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "core", label: "基础组件" },
  { value: "application", label: "应用组件" },
  { value: "chat", label: "聊天组件" },
  { value: "auth-account", label: "认证与账户" },
];

const DOC_CATEGORY_LABELS: Record<DocCategory, string> = {
  core: "基础组件",
  application: "应用组件",
  chat: "聊天组件",
  auth: "认证组件",
  account: "账户组件",
  utils: "通用工具",
};

const SIZE_OPTIONS: { value: ControlSize; label: string }[] = [
  { value: "small", label: "small" },
  { value: "default", label: "default" },
  { value: "large", label: "large" },
];

const LABEL_WIDTH_OPTIONS = [
  { value: "76", label: "76px" },
  { value: "96", label: "96px" },
  { value: "124", label: "124px" },
];

const MOTION_OPTIONS: { value: PresenceMotion; label: string }[] = [
  { value: "fade", label: "fade" },
  { value: "scale", label: "scale" },
  { value: "slide-up", label: "slide-up" },
  { value: "slide-down", label: "slide-down" },
  { value: "slide-left", label: "slide-left" },
  { value: "slide-right", label: "slide-right" },
  { value: "none", label: "none" },
];

const DENSITY_LABELS: Record<DensityMode, string> = {
  compact: "紧凑",
  default: "默认",
  comfortable: "舒展",
};

const MOTION_LABELS: Record<MotionMode, string> = {
  snappy: "利落",
  default: "默认",
  calm: "舒缓",
  off: "关闭",
};

function readCurrentMode(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-mode") === "dark"
    ? "dark"
    : "light";
}

function matchesCategory(doc: ComponentDoc, category: WorkshopCategory) {
  if (category === "all") return true;
  if (category === "auth-account") {
    return doc.category === "auth" || doc.category === "account";
  }
  return doc.category === category;
}

function buildSnippetCode(doc: ComponentDoc) {
  return `${doc.importStatement}\n\n${doc.usage}`;
}

export default function WorkbenchPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("workshop");

  // Dynamic component catalog (all public visual components)
  const allComponentDocs = useMemo(
    () => componentDocs.filter((doc) => doc.kind === "component"),
    [],
  );

  const quickAccessDocs = useMemo(() => {
    const map = new Map(allComponentDocs.map((doc) => [doc.id, doc]));
    return QUICK_ACCESS_IDS.map((id) => map.get(id)).filter(
      (doc): doc is ComponentDoc => Boolean(doc),
    );
  }, [allComponentDocs]);

  // Preset catalog
  const comparedPresets = useMemo(() => {
    const map = new Map(BUILTIN_DESIGN_PRESETS.map((item) => [item.id, item]));
    return COMPARED_PRESET_IDS.map((id) => map.get(id)).filter(
      (item): item is (typeof BUILTIN_DESIGN_PRESETS)[number] => Boolean(item),
    );
  }, []);
  const defaultPreset =
    comparedPresets.find((item) => item.id === "default") ??
    BUILTIN_DESIGN_PRESETS[0];
  const [appliedPresetId, setAppliedPresetId] = useState<string>(
    defaultPreset?.id ?? "default",
  );

  // Tab 1: Dynamic component workshop state
  const [workshopCategory, setWorkshopCategory] =
    useState<WorkshopCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    () => allComponentDocs.find((doc) => doc.id === "button")?.id ?? allComponentDocs[0]?.id ?? "",
  );

  const filteredDocs = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return allComponentDocs.filter((doc) => {
      if (!matchesCategory(doc, workshopCategory)) return false;
      if (!needle) return true;
      return (
        doc.name.toLowerCase().includes(needle) ||
        doc.id.toLowerCase().includes(needle) ||
        doc.summary.toLowerCase().includes(needle)
      );
    });
  }, [allComponentDocs, searchQuery, workshopCategory]);

  const activeDoc = useMemo(() => {
    if (filteredDocs.length === 0) return null;
    return filteredDocs.find((doc) => doc.id === selectedId) ?? filteredDocs[0];
  }, [filteredDocs, selectedId]);

  const activeDocId = activeDoc?.id ?? "";
  const playground = usePreviewPlayground(activeDocId);

  // Tab 2: Composite mini-app state
  const [presetInputs, setPresetInputs] = useState<Record<string, string>>({
    default: "标准工作台",
    "linear-compact": "高密度面板",
    "soft-calm": "舒缓阅读区",
  });
  const [presetRegions, setPresetRegions] = useState<Record<string, string>>({
    default: "east",
    "linear-compact": "north",
    "soft-calm": "apac",
  });
  const [presetSync, setPresetSync] = useState<Record<string, boolean>>({
    default: true,
    "linear-compact": true,
    "soft-calm": false,
  });

  // Tab 3: Form & Field alignment lab state
  const [formLayout, setFormLayout] = useState<"vertical" | "horizontal">(
    "horizontal",
  );
  const [formSize, setFormSize] = useState<ControlSize>("default");
  const [formLabelWidth, setFormLabelWidth] = useState<number>(96);
  const [formLabelAlign, setFormLabelAlign] = useState<"left" | "right">(
    "right",
  );
  const [showMismatch, setShowMismatch] = useState(false);
  const [formName, setFormName] = useState("季度体验评审");
  const [formRegion, setFormRegion] = useState("east");
  const [formDate, setFormDate] = useState<Date | null>(
    () => new Date(2026, 5, 18),
  );
  const [formNotify, setFormNotify] = useState(true);
  const [formTags, setFormTags] = useState<string[]>(["对齐", "表单"]);

  // Tab 4: Presence & Collapse motion lab state
  const [presenceMotion, setPresenceMotion] = useState<PresenceMotion>("scale");
  const [presenceOpen, setPresenceOpen] = useState(true);
  const [collapseOpen, setCollapseOpen] = useState(true);
  const [exitCount, setExitCount] = useState(0);

  const applyPreset = (preset: (typeof BUILTIN_DESIGN_PRESETS)[number]) => {
    applyTokenPatch(document.documentElement, {
      mode: readCurrentMode(),
      density: preset.density,
      motion: preset.motion,
      tokens: preset.tokens,
    });
    setAppliedPresetId(preset.id);
    toast(`已应用「${preset.name}」到全局`);
  };

  const restoreDefaultPreset = () => {
    if (!defaultPreset) return;
    applyTokenPatch(document.documentElement, {
      mode: readCurrentMode(),
      density: defaultPreset.density,
      motion: defaultPreset.motion,
      tokens: defaultPreset.tokens,
    });
    setAppliedPresetId(defaultPreset.id);
    toast("已恢复默认视觉流派");
  };

  const resetWorkshopFilters = () => {
    setWorkshopCategory("all");
    setSearchQuery("");
  };

  const handleQuickSelect = (docId: string) => {
    setSelectedId(docId);
    if (!filteredDocs.some((doc) => doc.id === docId)) {
      setWorkshopCategory("all");
      setSearchQuery("");
    }
  };

  const snippetCode = useMemo(
    () => (activeDoc ? buildSnippetCode(activeDoc) : ""),
    [activeDoc],
  );

  const renderPresetCardFooter = (
    preset: (typeof BUILTIN_DESIGN_PRESETS)[number],
    isApplied: boolean,
  ) => (
    <Inline gap="xs" justify="between" align="center">
      <span className="wb-control-label">
        {Object.keys(preset.tokens).length === 0
          ? "默认样式"
          : `已调整 ${Object.keys(preset.tokens).length} 项`}
      </span>
      <Button
        variant={isApplied ? "secondary" : "primary"}
        size="small"
        onClick={() => applyPreset(preset)}
      >
        应用到全局
      </Button>
    </Inline>
  );

  return (
    <div className="wb-page">
      <header className="wb-hero">
        <div className="wb-hero-copy">
          <h1>设计 &amp; 交互工坊</h1>
          <p>
            基于全部公共组件动态切换实时预览、横向对比三种视觉风格、验证表单对齐并调试进出场动效。
          </p>
        </div>
        <Button
          variant="secondary"
          size="small"
          onClick={toggleSelfUIInspector}
        >
          <PanelRight size={14} aria-hidden="true" />
          <span>样式检查</span>
          <kbd className="wb-kbd">Alt+Shift+I</kbd>
        </Button>
      </header>

      <Tabs
        className="wb-tabs-list"
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as WorkbenchTab)}
        tabs={WORKBENCH_TABS}
        aria-label="工坊模块切换"
      >
        <div className="wb-sections">
          {activeTab === "workshop" && (
            <section
              className="wb-section"
              aria-labelledby="wb-heading-workshop"
            >
              <div className="wb-section-head">
                <div className="wb-section-title">
                  <h2 id="wb-heading-workshop">
                    <Palette aria-hidden="true" />
                    组件工坊
                  </h2>
                  <p>
                    动态加载全部公共可视化组件，同一套属性在三种视觉流派下同步实时预览。
                  </p>
                </div>
                <Badge tone="neutral" size="small">
                  共 {filteredDocs.length} 个组件
                </Badge>
              </div>

              <div className="wb-controls-bar wb-workshop-toolbar">
                <div className="wb-toolbar-row">
                  <span className="wb-control-label">分类</span>
                  <SegmentedControl
                    label="组件分类筛选"
                    size="small"
                    value={workshopCategory}
                    options={WORKSHOP_CATEGORIES}
                    onValueChange={(value) =>
                      setWorkshopCategory(value as WorkshopCategory)
                    }
                  />
                </div>

                <div className="wb-toolbar-selectors">
                  <SearchField
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="搜索组件名称、ID 或简介"
                    label="搜索组件"
                    size="small"
                    className="wb-workshop-search"
                  />
                  <div className="wb-select-group">
                    <label
                      className="wb-control-label"
                      htmlFor="wb-component-select"
                    >
                      选择组件
                    </label>
                    <Select
                      id="wb-component-select"
                      size="small"
                      value={activeDocId}
                      disabled={filteredDocs.length === 0}
                      onValueChange={(value) => setSelectedId(value)}
                      aria-label="选择组件"
                      className="wb-workshop-select"
                    >
                      {filteredDocs.length === 0 ? (
                        <option value="">无匹配组件</option>
                      ) : (
                        filteredDocs.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} ({doc.id})
                          </option>
                        ))
                      )}
                    </Select>
                  </div>
                </div>

                <div
                  className="wb-quick-pills"
                  role="group"
                  aria-label="高频组件快捷切换"
                >
                  <span className="wb-control-label">快捷</span>
                  {quickAccessDocs.map((doc) => {
                    const isActive = activeDoc?.id === doc.id;
                    return (
                      <Button
                        key={doc.id}
                        size="small"
                        variant={isActive ? "primary" : "secondary"}
                        aria-pressed={isActive}
                        className="wb-quick-pill"
                        onClick={() => handleQuickSelect(doc.id)}
                      >
                        {doc.name}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {!activeDoc ? (
                <div className="wb-empty-panel">
                  <EmptyState
                    title="未找到匹配的组件"
                    description="当前分类或搜索词没有命中任何组件，请调整筛选条件后重试。"
                    action={
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={resetWorkshopFilters}
                      >
                        重置筛选
                      </Button>
                    }
                  />
                </div>
              ) : (
                <div className="wb-workshop-detail">
                  <div className="wb-selected-head">
                    <div className="wb-selected-meta">
                      <div className="wb-selected-title-row">
                        <h3>{activeDoc.name}</h3>
                        <Badge tone="info" size="small">
                          {DOC_CATEGORY_LABELS[activeDoc.category]}
                        </Badge>
                        <code className="wb-id-chip">{activeDoc.id}</code>
                      </div>
                      <p>{activeDoc.summary}</p>
                    </div>
                    <Inline gap="sm" align="center" wrap>
                      <a
                        className="wb-doc-link"
                        href={docHref(activeDoc.id)}
                      >
                        <span>查看完整文档</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={restoreDefaultPreset}
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        恢复默认
                      </Button>
                    </Inline>
                  </div>

                  <div className="wb-preset-grid">
                    {comparedPresets.map((preset) => {
                      const isApplied = appliedPresetId === preset.id;
                      return (
                        <Card
                          key={preset.id}
                          className="wb-preset-card"
                          title={preset.name}
                          description={preset.description}
                          status={
                            isApplied ? (
                              <Badge tone="success" size="small" dot>
                                当前全局
                              </Badge>
                            ) : undefined
                          }
                          tags={
                            <Inline gap="xs" wrap>
                              <Badge tone="neutral" size="small">
                                密度：{DENSITY_LABELS[preset.density]}
                              </Badge>
                              <Badge tone="info" size="small">
                                动效：{MOTION_LABELS[preset.motion]}
                              </Badge>
                            </Inline>
                          }
                          footer={renderPresetCardFooter(preset, isApplied)}
                        >
                          <div
                            className="wb-preset-stage wb-live-stage"
                            data-preset-id={preset.id}
                            data-density={preset.density}
                            data-motion={preset.motion}
                            style={preset.tokens as CSSProperties}
                          >
                            <div className="wb-preview-scroll">
                              <LivePreview
                                key={`${activeDoc.id}:${preset.id}`}
                                id={activeDoc.id}
                                values={playground.values}
                              />
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {playground.controls.length > 0 && (
                    <div className="wb-playground-wrap">
                      <PreviewControls
                        id={activeDoc.id}
                        controls={playground.controls}
                        values={playground.values}
                        onChange={playground.setValue}
                        onReset={playground.reset}
                      />
                    </div>
                  )}

                  <CodeBlock
                    language="tsx"
                    filename={`${activeDoc.name}.tsx`}
                    code={snippetCode}
                  />
                </div>
              )}
            </section>
          )}

          {activeTab === "composite" && (
            <section
              className="wb-section"
              aria-labelledby="wb-heading-composite"
            >
              <div className="wb-section-head">
                <div className="wb-section-title">
                  <h2 id="wb-heading-composite">
                    <Layers aria-hidden="true" />
                    页面组合横向对照
                  </h2>
                  <p>
                    在真实控件组合中对比三种视觉流派的圆角、密度、表单与开关节奏，并可一键应用到全局。
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="small"
                  onClick={restoreDefaultPreset}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  恢复默认
                </Button>
              </div>

              <div className="wb-preset-grid">
                {comparedPresets.map((preset) => {
                  const isApplied = appliedPresetId === preset.id;
                  const inputId = `wb-preset-input-${preset.id}`;
                  const selectId = `wb-preset-select-${preset.id}`;
                  return (
                    <Card
                      key={preset.id}
                      className="wb-preset-card"
                      title={preset.name}
                      description={preset.description}
                      status={
                        isApplied ? (
                          <Badge tone="success" size="small" dot>
                            当前全局
                          </Badge>
                        ) : undefined
                      }
                      tags={
                        <Inline gap="xs" wrap>
                          <Badge tone="neutral" size="small">
                            密度：{DENSITY_LABELS[preset.density]}
                          </Badge>
                          <Badge tone="info" size="small">
                            动效：{MOTION_LABELS[preset.motion]}
                          </Badge>
                        </Inline>
                      }
                      footer={renderPresetCardFooter(preset, isApplied)}
                    >
                      <div
                        className="wb-preset-stage"
                        data-preset-id={preset.id}
                        data-density={preset.density}
                        data-motion={preset.motion}
                        style={preset.tokens as CSSProperties}
                      >
                        <Inline gap="xs" wrap>
                          <Button variant="primary" size="small">
                            主操作
                          </Button>
                          <Button variant="secondary" size="small">
                            次操作
                          </Button>
                          <Button variant="ghost" size="small">
                            幽灵
                          </Button>
                        </Inline>
                        <div className="wb-preset-fields">
                          <Field label="显示名称" htmlFor={inputId}>
                            <Input
                              id={inputId}
                              value={presetInputs[preset.id] ?? ""}
                              onChange={(event) => {
                                const next = event.currentTarget.value;
                                setPresetInputs((prev) => ({
                                  ...prev,
                                  [preset.id]: next,
                                }));
                              }}
                              placeholder="输入显示名称"
                            />
                          </Field>
                          <Field label="运行区域" htmlFor={selectId}>
                            <Select
                              id={selectId}
                              value={presetRegions[preset.id] ?? "east"}
                              onValueChange={(next) =>
                                setPresetRegions((prev) => ({
                                  ...prev,
                                  [preset.id]: next,
                                }))
                              }
                            >
                              <option value="east">华东节点</option>
                              <option value="north">华北节点</option>
                              <option value="apac">亚太节点</option>
                            </Select>
                          </Field>
                        </div>
                        <Inline gap="xs" wrap>
                          <Tag size="small" tone="neutral">
                            默认
                          </Tag>
                          <Tag size="small" tone="success">
                            已发布
                          </Tag>
                          <Tag size="small" tone="warning">
                            待确认
                          </Tag>
                        </Inline>
                        <Switch
                          label="自动同步"
                          checked={Boolean(presetSync[preset.id])}
                          onChange={(event) => {
                            const next = event.currentTarget.checked;
                            setPresetSync((prev) => ({
                              ...prev,
                              [preset.id]: next,
                            }));
                          }}
                        />
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {activeTab === "form" && (
            <section className="wb-section" aria-labelledby="wb-heading-form">
              <div className="wb-section-head">
                <div className="wb-section-title">
                  <h2 id="wb-heading-form">
                    <LayoutGrid aria-hidden="true" />
                    Form &amp; Field 对齐实验室
                  </h2>
                  <p>
                    调整表单布局方向、密度尺寸、标签列宽与对齐方式；开启错配对照后可配合样式检查器的「对齐」即时查看异常提示。
                  </p>
                </div>
                <Switch
                  label="开启错配对照"
                  checked={showMismatch}
                  onChange={(event) =>
                    setShowMismatch(event.currentTarget.checked)
                  }
                />
              </div>

              <div className="wb-controls-bar">
                <div className="wb-control-group">
                  <span className="wb-control-label">layout</span>
                  <SegmentedControl
                    label="表单布局"
                    size="small"
                    value={formLayout}
                    options={[
                      { value: "vertical", label: "vertical" },
                      { value: "horizontal", label: "horizontal" },
                    ]}
                    onValueChange={(value) =>
                      setFormLayout(value as "vertical" | "horizontal")
                    }
                  />
                  <span className="wb-control-label">size</span>
                  <SegmentedControl
                    label="表单尺寸"
                    size="small"
                    value={formSize}
                    options={SIZE_OPTIONS}
                    onValueChange={(value) =>
                      setFormSize(value as ControlSize)
                    }
                  />
                  <span className="wb-control-label">labelWidth</span>
                  <SegmentedControl
                    label="标签宽度"
                    size="small"
                    value={String(formLabelWidth)}
                    options={LABEL_WIDTH_OPTIONS}
                    onValueChange={(value) =>
                      setFormLabelWidth(Number(value))
                    }
                  />
                  <span className="wb-control-label">labelAlign</span>
                  <SegmentedControl
                    label="标签对齐"
                    size="small"
                    value={formLabelAlign}
                    options={[
                      { value: "left", label: "left" },
                      { value: "right", label: "right" },
                    ]}
                    onValueChange={(value) =>
                      setFormLabelAlign(value as "left" | "right")
                    }
                  />
                </div>
              </div>

              <div className="wb-form-stage">
                <Form
                  layout={formLayout}
                  size={formSize}
                  labelWidth={formLabelWidth}
                  labelAlign={formLabelAlign}
                  gap="md"
                  onSubmit={(event) => {
                    event.preventDefault();
                    toast("表单示例已校验（仅本地演示）");
                  }}
                >
                  <FormRow columns={2} gap="md">
                    <Field label="项目名称" required htmlFor="wb-form-name">
                      <Input
                        id="wb-form-name"
                        value={formName}
                        onChange={(event) =>
                          setFormName(event.currentTarget.value)
                        }
                        placeholder="请输入项目名称"
                      />
                    </Field>
                    <Field label="部署区域" htmlFor="wb-form-region">
                      <Select
                        id="wb-form-region"
                        value={formRegion}
                        onValueChange={setFormRegion}
                      >
                        <option value="east">华东节点</option>
                        <option value="north">华北节点</option>
                        <option value="apac">亚太节点</option>
                      </Select>
                    </Field>
                  </FormRow>

                  <FormRow columns={2} gap="md">
                    <Field label="目标日期" htmlFor="wb-form-date">
                      <DateField
                        id="wb-form-date"
                        value={formDate}
                        onValueChange={setFormDate}
                      />
                    </Field>
                    <Field label="启用通知" htmlFor="wb-form-notify">
                      <Switch
                        id="wb-form-notify"
                        label="状态变更时提醒"
                        checked={formNotify}
                        onChange={(event) =>
                          setFormNotify(event.currentTarget.checked)
                        }
                      />
                    </Field>
                  </FormRow>

                  <Field label="分类标签" hint="按 Enter 提交新标签">
                    <DynamicTags
                      value={formTags}
                      onValueChange={setFormTags}
                      showAddText
                      ariaLabel="表单分类标签"
                    />
                  </Field>

                  <Inline gap="sm" justify="end" align="center">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFormName("季度体验评审");
                        setFormRegion("east");
                        setFormDate(new Date(2026, 5, 18));
                        setFormNotify(true);
                        setFormTags(["对齐", "表单"]);
                      }}
                    >
                      重置
                    </Button>
                    <Button variant="primary" type="submit">
                      提交示例
                    </Button>
                  </Inline>
                </Form>

                {showMismatch && (
                  <div
                    className="wb-mismatch-zone"
                    role="region"
                    aria-label="错配对照示例"
                  >
                    <div className="wb-mismatch-banner">
                      <Badge tone="warning" dot>
                        故意错配
                      </Badge>
                      <span>
                        按下 <kbd className="wb-kbd">Alt+Shift+I</kbd>{" "}
                        打开样式检查并切换到「对齐」，即可看到尺寸与同行高度提示。
                      </span>
                    </div>
                    <Stack gap="sm">
                      <Field
                        label="错配示例"
                        size="default"
                        htmlFor="wb-mismatch-input"
                      >
                        <Input
                          id="wb-mismatch-input"
                          size="small"
                          placeholder="外层 default，内层 small"
                        />
                      </Field>
                      <Inline gap="sm" align="center" wrap>
                        <Button size="small" variant="secondary">
                          small 按钮
                        </Button>
                        <Input
                          size="large"
                          aria-label="错配同行输入框"
                          placeholder="同行混用 large 输入框"
                        />
                      </Inline>
                    </Stack>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === "motion" && (
            <section
              className="wb-section"
              aria-labelledby="wb-heading-motion"
            >
              <div className="wb-section-head">
                <div className="wb-section-title">
                  <h2 id="wb-heading-motion">
                    <Play aria-hidden="true" />
                    Presence &amp; Collapse 进出场动效实验室
                  </h2>
                  <p>
                    切换预设进出场曲线并触发显隐与折叠，验证卸载前退场回调计数和零跳动高度过渡。
                  </p>
                </div>
                <Badge tone="neutral">退场回调次数：{exitCount}</Badge>
              </div>

              <div className="wb-controls-bar">
                <div className="wb-control-group wb-motion-scroll">
                  <span className="wb-control-label">motion</span>
                  <SegmentedControl
                    label="Presence 进出场动效"
                    size="small"
                    value={presenceMotion}
                    options={MOTION_OPTIONS}
                    onValueChange={(value) =>
                      setPresenceMotion(value as PresenceMotion)
                    }
                  />
                </div>
              </div>

              <div className="wb-motion-grid">
                <div className="wb-motion-slot">
                  <Inline gap="sm" justify="between" align="center" wrap>
                    <strong>Presence 显隐卡片</strong>
                    <Button
                      size="small"
                      variant={presenceOpen ? "secondary" : "primary"}
                      onClick={() => setPresenceOpen((prev) => !prev)}
                    >
                      {presenceOpen ? "隐藏卡片" : "显示卡片"}
                    </Button>
                  </Inline>
                  <Presence
                    open={presenceOpen}
                    motion={presenceMotion}
                    onExitComplete={() => setExitCount((count) => count + 1)}
                  >
                    <div className="wb-motion-card">
                      <Inline gap="xs" align="center" justify="between">
                        <strong>当前曲线：{presenceMotion}</strong>
                        <Badge tone="info" size="small">
                          mounted
                        </Badge>
                      </Inline>
                      <p>
                        关闭时将先执行退场动画，完成后触发 onExitComplete
                        并递增顶部退场计数。
                      </p>
                    </div>
                  </Presence>
                </div>

                <div className="wb-motion-slot">
                  <Inline gap="sm" justify="between" align="center" wrap>
                    <strong>CollapseTransition 详情面板</strong>
                    <Button
                      size="small"
                      variant={collapseOpen ? "secondary" : "primary"}
                      aria-expanded={collapseOpen}
                      onClick={() => setCollapseOpen((prev) => !prev)}
                    >
                      {collapseOpen ? "收起详情" : "展开详情"}
                    </Button>
                  </Inline>
                  <CollapseTransition open={collapseOpen}>
                    <div className="wb-collapse-panel">
                      <p>
                        全局动效时长由 <code>data-motion</code> 统一驱动，组件内部不写死毫秒数：
                      </p>
                      <Inline gap="xs" wrap>
                        <code>--motion-fast</code>
                        <code>--motion-base</code>
                        <code>--motion-slow</code>
                      </Inline>
                      <p>
                        当宿主设置为 <code>off</code> 或用户开启减少动态效果偏好时，退场与折叠会立即完成。
                      </p>
                    </div>
                  </CollapseTransition>
                </div>
              </div>
            </section>
          )}
        </div>
      </Tabs>
    </div>
  );
}
