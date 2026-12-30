import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import {
  Badge,
  Button,
  Field,
  Input,
  KeyValue,
  PageHeader,
  ScrollArea,
  SearchField,
  useToast,
} from "@selfui/core";
import {
  AppShell,
  ChatSessionNavigation,
  ErrorBoundary,
  FormDialog,
  LoadState,
  SecretDialog,
  type AppShellAccountPlacement,
  type AppShellDensity,
  type AppShellNavigation,
  type AppShellSection,
  type AppShellSurface,
  type AppShellThemeMode,
} from "@selfui/application";
import {
  Activity,
  ChevronRight,
  Keyboard,
  Layers,
  LayoutDashboard,
  Search,
  Server,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Users,
} from "lucide-react";
import {
  previewBoolean,
  previewString,
  type PreviewValues,
} from "./playground";

type ShellPreset = {
  id: string;
  label: string;
  navigation: AppShellNavigation;
  surface: AppShellSurface;
  accountPlacement: AppShellAccountPlacement;
};

const shellPresets: readonly ShellPreset[] = [
  {
    id: "sidebar-inset",
    label: "侧栏 · 悬浮画布",
    navigation: "sidebar",
    surface: "inset",
    accountPlacement: "sidebar",
  },
  {
    id: "topbar-flat",
    label: "顶栏导航",
    navigation: "topbar",
    surface: "flat",
    accountPlacement: "header",
  },
  {
    id: "rail-context",
    label: "双栏图标轨",
    navigation: "rail",
    surface: "inset",
    accountPlacement: "sidebar",
  },
  {
    id: "contrast-console",
    label: "深色对比控制台",
    navigation: "sidebar",
    surface: "contrast",
    accountPlacement: "header",
  },
  {
    id: "floating-dock",
    label: "悬浮胶囊",
    navigation: "floating",
    surface: "inset",
    accountPlacement: "header",
  },
];

const contextZones = [
  { id: "prod-cn", name: "production.internal", meta: "12 节点 · 健康" },
  { id: "edge-hk", name: "edge-hk.internal", meta: "6 节点 · 延迟 18ms" },
  { id: "staging", name: "staging.internal", meta: "4 节点 · 更新中" },
  { id: "analytics", name: "metrics.internal", meta: "3 节点 · 健康" },
];

const pageTitles: Record<string, { title: string; group: string; desc: string }> = {
  overview: {
    title: "工作区概览",
    group: "工作区",
    desc: "统一账户菜单收敛身份、外观与登出，主导航支持分组、折叠与多外壳形态。",
  },
  nodes: {
    title: "运行节点",
    group: "工作区",
    desc: "查看各区域实例运行状态与连接质量。",
  },
  models: {
    title: "引擎与模型",
    group: "工作区",
    desc: "管理可用引擎版本与默认调度策略。",
  },
  logs: {
    title: "实时日志",
    group: "运维与治理",
    desc: "折叠侧栏或切换顶栏后可获得更宽的日志视图。",
  },
  members: {
    title: "成员与权限",
    group: "运维与治理",
    desc: "配置团队成员角色与访问边界。",
  },
  settings: {
    title: "系统设置",
    group: "系统",
    desc: "集中管理工作区级配置与认证参数。",
  },
  account: {
    title: "账户与安全",
    group: "个人",
    desc: "个人资料、密码与外观偏好入口已收拢至账户菜单。",
  },
};

function AppShellInteractiveDemo({ values }: { values: PreviewValues }) {
  const toast = useToast();
  const [presetOverride, setPresetOverride] = useState<ShellPreset | null>(null);
  const [activePage, setActivePage] = useState("overview");
  const [shellTheme, setShellTheme] = useState<AppShellThemeMode>("light");
  const [contextQuery, setContextQuery] = useState("");
  const [selectedZone, setSelectedZone] = useState(contextZones[0].id);
  const valuesKey = JSON.stringify(values);

  useEffect(() => {
    setPresetOverride(null);
  }, [valuesKey]);

  const layout =
    previewString(values, "layout", "standard") === "chat"
      ? "chat"
      : "standard";
  const navigation = (presetOverride?.navigation ??
    previewString(values, "navigation", "sidebar")) as AppShellNavigation;
  const surface = (presetOverride?.surface ??
    previewString(values, "surface", "inset")) as AppShellSurface;
  const accountPlacement = (presetOverride?.accountPlacement ??
    previewString(values, "accountPlacement", "sidebar")) as AppShellAccountPlacement;
  const density = previewString(
    values,
    "density",
    "comfortable",
  ) as AppShellDensity;
  const collapsible = previewBoolean(values, "collapsible", true);
  const grouped = previewBoolean(values, "grouped", true);
  const showHeader = previewBoolean(values, "showHeader", true);
  const showThemeMenu = previewBoolean(values, "showThemeMenu", true);
  const longNavigation = previewBoolean(values, "longNavigation");
  const showSlots = previewBoolean(values, "showNavigationSlots");
  const userName = previewString(values, "user", "Example User");
  const brand = previewString(values, "brand", "SelfUI Console");
  const resolvedColorMode: "light" | "dark" =
    shellTheme === "system"
      ? typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : shellTheme;

  const selectPage =
    (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      setActivePage(id);
    };

  const currentHref = `#/demo/${activePage}`;
  const isLongStandard = longNavigation && layout === "standard";
  const useGroupedSections = grouped && layout === "standard" && !isLongStandard;

  const isHorizontal = navigation === "topbar" || navigation === "floating";
  const sections: AppShellSection[] | undefined = useGroupedSections
    ? [
        {
          id: "workspace",
          label: "工作区",
          items: [
            {
              href: "#/demo/overview",
              label: "概览",
              current: activePage === "overview",
              icon: <LayoutDashboard aria-hidden="true" />,
              onClick: selectPage("overview"),
            },
            {
              href: "#/demo/nodes",
              label: isHorizontal ? "节点" : "运行节点",
              badge: isHorizontal ? undefined : "12",
              current: activePage === "nodes",
              icon: <Activity aria-hidden="true" />,
              onClick: selectPage("nodes"),
            },
            {
              href: "#/demo/models",
              label: isHorizontal ? "引擎" : "引擎与模型",
              current: activePage === "models",
              icon: <Layers aria-hidden="true" />,
              onClick: selectPage("models"),
            },
          ],
        },
        {
          id: "ops",
          label: "运维与治理",
          items: [
            {
              href: "#/demo/logs",
              label: isHorizontal ? "日志" : "实时日志",
              badge: isHorizontal ? undefined : "Live",
              current: activePage === "logs",
              icon: <Terminal aria-hidden="true" />,
              onClick: selectPage("logs"),
            },
            {
              href: "#/demo/members",
              label: isHorizontal ? "成员" : "成员与权限",
              current: activePage === "members",
              icon: <Users aria-hidden="true" />,
              onClick: selectPage("members"),
            },
            ...(!isHorizontal
              ? [
                  {
                    href: "#/demo/settings",
                    label: "系统设置",
                    current: activePage === "settings",
                    icon: <SlidersHorizontal aria-hidden="true" />,
                    onClick: selectPage("settings"),
                  },
                ]
              : []),
          ],
        },
      ]
    : undefined;

  const flatLinks = [
    {
      href: "#/demo/overview",
      label: "概览",
      current: activePage === "overview",
      icon: <LayoutDashboard aria-hidden="true" />,
      onClick: selectPage("overview"),
    },
    {
      href: "#/demo/members",
      label: "成员",
      current: activePage === "members",
      icon: <Users aria-hidden="true" />,
      onClick: selectPage("members"),
    },
    {
      href: "#/demo/settings",
      label: "设置",
      current: activePage === "settings",
      icon: <Settings aria-hidden="true" />,
      onClick: selectPage("settings"),
    },
    ...(isLongStandard
      ? Array.from({ length: 35 }, (_, index) => ({
          href: `#/docs/app-shell?resource=${index + 1}`,
          label: `示例资源 ${index + 1}`,
          onClick: (event: MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
            toast(`示例资源 ${index + 1} 已选择`);
          },
          icon: <LayoutDashboard aria-hidden="true" />,
        }))
      : []),
  ];

  const filteredZones = contextZones.filter((item) =>
    item.name.toLowerCase().includes(contextQuery.trim().toLowerCase()),
  );
  const railContextPanel =
    navigation === "rail" ? (
      <div className="docs-preview-context">
        <SearchField
          value={contextQuery}
          onChange={setContextQuery}
          placeholder="筛选区域"
          label="筛选区域"
        />
        <div className="docs-preview-context-list">
          {filteredZones.map((zone) => (
            <button
              key={zone.id}
              type="button"
              className="docs-preview-context-item"
              data-active={selectedZone === zone.id ? "true" : undefined}
              onClick={() => setSelectedZone(zone.id)}
            >
              <Server size={14} aria-hidden="true" />
              <span>
                <strong>{zone.name}</strong>
                <small>{zone.meta}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    ) : undefined;

  const pageMeta = pageTitles[activePage] ?? pageTitles.overview;
  const activePresetId =
    presetOverride?.id ??
    shellPresets.find(
      (preset) =>
        preset.navigation === navigation &&
        preset.surface === surface &&
        preset.accountPlacement === accountPlacement,
    )?.id;

  return (
    <div className="docs-preview-shell-stack">
      <div
        className="docs-preview-shell-presets"
        role="group"
        aria-label="外壳预设"
      >
        {shellPresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="docs-preview-shell-preset"
            data-active={activePresetId === preset.id ? "true" : undefined}
            aria-pressed={activePresetId === preset.id}
            onClick={() => setPresetOverride(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <ScrollArea className="docs-preview-appshell" axis="both">
        <AppShell
          brand={brand}
          brandSubtitle={layout === "chat" ? "会话工作台" : "Console"}
          showBrandName
          logo="/favicon.svg"
          logoShape="square"
          layout={layout}
          navigation={navigation}
          surface={surface}
          density={density}
          colorMode={resolvedColorMode}
          collapsible={collapsible}
          accountPlacement={accountPlacement}
          homeHref="#/demo/overview"
          user={userName}
          userMeta="@example"
          userRole="管理员"
          links={useGroupedSections ? undefined : flatLinks}
          sections={sections}
          currentHref={currentHref}
          theme={
            showThemeMenu
              ? { mode: shellTheme, onModeChange: setShellTheme }
              : undefined
          }
          accountLink={
            previewBoolean(values, "showAccount", true)
              ? {
                  href: "#/demo/account",
                  label: "账户设置",
                  onClick: selectPage("account"),
                }
              : undefined
          }
          accountItems={
            previewBoolean(values, "showAccount", true)
              ? [
                  ...(isHorizontal && useGroupedSections
                    ? [
                        {
                          label: "系统设置",
                          icon: <SlidersHorizontal aria-hidden="true" />,
                          href: "#/demo/settings",
                          current: activePage === "settings",
                          onClick: selectPage("settings"),
                        },
                      ]
                    : []),
                  {
                    label: "快捷键",
                    icon: <Keyboard aria-hidden="true" />,
                    trailing: "⌘/",
                    onSelect: () => toast("示例快捷键面板"),
                  },
                  {
                    label: "安全概览",
                    icon: <ShieldCheck aria-hidden="true" />,
                    onSelect: () => setActivePage("account"),
                  },
                ]
              : undefined
          }
          contextPanel={railContextPanel}
          contextPanelTitle={
            navigation === "rail" ? (
              <>
                <span>管理区域</span>
                <Badge size="small" tone="neutral">
                  {contextZones.length}
                </Badge>
              </>
            ) : undefined
          }
          headerLeading={
            showHeader && (navigation === "sidebar" || navigation === "rail") ? (
              <div className="docs-preview-shell-breadcrumb">
                <span>{pageMeta.group}</span>
                <ChevronRight size={13} aria-hidden="true" />
                <strong>{pageMeta.title}</strong>
              </div>
            ) : undefined
          }
          headerActions={
            showHeader ? (
              isHorizontal ? (
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="搜索"
                  title="搜索 (⌘K)"
                  onClick={() => toast("示例命令面板 (⌘K)")}
                >
                  <Search size={15} aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  size="small"
                  variant="ghost"
                  className="docs-preview-shell-cmd"
                  onClick={() => toast("示例命令面板 (⌘K)")}
                >
                  <Search size={14} aria-hidden="true" />
                  <span>搜索</span>
                  <kbd>⌘K</kbd>
                </Button>
              )
            ) : undefined
          }
          navigationHeader={
            showSlots && (
              <>
                <Input aria-label="查找资源" placeholder="查找资源" />
                <Button
                  variant="primary"
                  onClick={() => toast("示例创建操作")}
                >
                  创建资源
                </Button>
              </>
            )
          }
          navigationFooter={
            showSlots &&
            (layout === "chat" ? (
              <div className="sf-chat-navigation">
                <section className="sf-chat-history" aria-label="会话历史">
                  <h2>会话历史</h2>
                  <ScrollArea
                    className="sf-chat-history-scroll"
                    axis="vertical"
                    tabIndex={-1}
                  >
                    <ChatSessionNavigation
                      items={Array.from(
                        { length: longNavigation ? 40 : 3 },
                        (_, index) => ({
                          id: String(index),
                          title: `示例会话 ${index + 1}`,
                        }),
                      )}
                      onSelect={() => toast("示例会话已选择")}
                    />
                  </ScrollArea>
                </section>
              </div>
            ) : (
              <span>工作区已连接</span>
            ))
          }
          accountActions={
            previewBoolean(values, "showActions") && (
              <Button
                size="icon"
                variant="ghost"
                aria-label="安全设置"
                title="安全设置"
                onClick={() => toast("示例安全设置")}
              >
                <Settings aria-hidden="true" />
              </Button>
            )
          }
          onLogout={async () => {
            if (previewBoolean(values, "logoutFails"))
              throw new Error("示例连接不可用，请重试");
            toast("示例退出完成");
          }}
        >
          <PageHeader title={pageMeta.title} description={pageMeta.desc} />
          <div className="docs-preview-app-grid">
            <article>
              <Badge tone="success" dot>
                运行正常
              </Badge>
              <h3>统一账户菜单</h3>
              <p>
                点击账户触发器可展开身份卡片、三态外观切换（跟随系统 / 浅色 /
                深色）、账户入口和隔离的退出登录操作。
              </p>
            </article>
            <KeyValue
              items={[
                { label: "当前用户", value: userName },
                { label: "导航形态", value: navigation },
                { label: "表面风格", value: surface },
                { label: "外观模式", value: shellTheme },
                { label: "导航状态", value: pageMeta.title },
              ]}
            />
          </div>
        </AppShell>
      </ScrollArea>
    </div>
  );
}

export function ApplicationPreview({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [crash, setCrash] = useState(false);
  const toast = useToast();
  const loadMode = previewString(values, "mode", "ready") as
    "pending" | "error" | "ready";

  switch (id) {
    case "app-shell":
      return <AppShellInteractiveDemo values={values} />;
    case "form-dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="primary" onClick={() => setFormOpen(true)}>
            打开结构化表单
          </Button>
          <p className="docs-preview-result">
            包含必填、选择、数值和确认字段。
          </p>
          {formOpen && (
            <FormDialog
              title={previewString(values, "title", "创建示例资源")}
              description="提交只修改实验台内存状态。"
              submitLabel="创建资源"
              review={previewBoolean(values, "review")}
              onClose={() => setFormOpen(false)}
              onSubmit={async (values) => {
                await new Promise((resolve) => setTimeout(resolve, 400));
                setFormOpen(false);
                toast(`已创建 ${String(values.name)}`);
              }}
              fields={[
                { name: "name", label: "名称", required: true },
                {
                  name: "strategy",
                  label: "策略",
                  type: "select",
                  options: [
                    { value: "balanced", label: "均衡" },
                    { value: "fast", label: "快速" },
                  ],
                },
                ...(previewBoolean(values, "includeNumber", true)
                  ? [
                      {
                        name: "replicas",
                        label: "副本数",
                        type: "number" as const,
                        min: 1,
                        max: 10,
                        value: 2,
                      },
                    ]
                  : []),
                ...(previewBoolean(values, "requireConfirm", true)
                  ? [
                      {
                        name: "confirm",
                        label: "确认创建",
                        type: "checkbox" as const,
                        required: true,
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </div>
      );
    case "secret-dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="primary" onClick={() => setSecretOpen(true)}>
            显示一次性密钥
          </Button>
          {secretOpen && (
            <SecretDialog
              title={previewString(values, "title", "新访问密钥")}
              value={previewString(values, "value", "DEMO_ONLY_7J5H3K2M9Q")}
              onClose={() => {
                setSecretOpen(false);
                toast("一次性值已从页面移除");
              }}
            />
          )}
        </div>
      );
    case "load-state":
      return (
        <div className="docs-preview-demo">
          <LoadState
            query={{
              isPending: loadMode === "pending",
              isError: loadMode === "error",
              error: new Error(
                previewString(values, "errorMessage", "示例查询失败"),
              ),
              refetch: () => {},
            }}
          >
            <KeyValue
              items={[
                { label: "查询状态", value: "成功" },
                { label: "示例数据", value: "3 条记录" },
              ]}
            />
          </LoadState>
        </div>
      );
    case "error-boundary":
      return (
        <div className="docs-preview-demo">
          <p className="docs-preview-result">
            点击后子组件会抛出渲染错误，由 ErrorBoundary 显示恢复界面。
          </p>
          <ErrorBoundary>
            <CrashingChild
              crash={crash}
              safeContent={previewString(
                values,
                "safeContent",
                "子组件渲染正常",
              )}
            />
          </ErrorBoundary>
          {!crash && (
            <Button variant="danger" onClick={() => setCrash(true)}>
              触发渲染错误
            </Button>
          )}
        </div>
      );
    default:
      return null;
  }
}

function CrashingChild({
  crash,
  safeContent,
}: {
  crash: boolean;
  safeContent: string;
}): ReactNode {
  if (crash) throw new Error("SelfUI docs demo render failure");
  return (
    <div className="docs-preview-demo">
      <Field label="安全内容" htmlFor="docs-safe-field">
        <Input id="docs-safe-field" value={safeContent} readOnly />
      </Field>
    </div>
  );
}
