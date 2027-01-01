import { useState } from "react";
import {
  Textarea, SegmentedControl, Breadcrumbs, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption,
  AccentSwatchPicker,
  ActionMenu,
  Badge,
  Button,
  CanvasItem,
  CanvasStage,
  Card,
  Carousel,
  CollapseTransition,
  ColorPalettePopover,
  ConfirmDialog,
  ContentCard,
  CopyValue,
  DanmakuStage,
  Dialog,
  DropTrashZone,
  DynamicTags,
  Field,
  Form,
  FormRow,
  imagePreview,
  ImageCropperDialog,
  ImagePreviewProvider,
  Inline,
  Input,
  KeyValue,
  LongPressTrigger,
  MasonryGrid,
  MediaFrame,
  NavGroup,
  PageTransition,
  Presence,
  RichEditorShell,
  ScrollArea,
  SearchSelect,
  Stack,
  Tabs,
  ThemeSceneToggle,
  useToast,
  type Tone,
} from "@selfui/core";
import { MoreHorizontal } from "lucide-react";
import {
  previewBoolean,
  previewControlSize,
  previewNumber,
  previewString,
  type PreviewValues,
} from "./playground";

export function CorePreviewB({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tab, setTab] = useState("details");
  const [transitionStep, setTransitionStep] = useState(0);
  const [demoTags, setDemoTags] = useState(["设计", "组件"]);
  const [searchPick, setSearchPick] = useState<string | string[] | null>("alpha");
  const toast = useToast();

  switch (id) {
    case "textarea":
      return <Textarea aria-label="多行内容" defaultValue="示例内容" size={previewControlSize(values)} disabled={previewBoolean(values, "disabled")} readOnly={previewBoolean(values, "readOnly")} />;
    case "segmented-control":
      return <SegmentedControl label="资源状态" value={tab} onValueChange={setTab} size={previewControlSize(values)} disabled={previewBoolean(values, "disabled")} options={[{value:"details",label:"全部"},{value:"active",label:"有效"},{value:"disabled",label:"不可用",disabled:true}]} />;
    case "breadcrumbs":
      return <><Breadcrumbs items={[{id:"root",label:"资源",onSelect:() => setTab("根目录")},{id:"current",label:previewString(values,"label","当前目录")}]} /><p role="status">{tab === "根目录" ? "已返回根目录" : "当前目录"}</p></>;
    case "table":
      return <ScrollArea axis="horizontal" aria-label="示例数据表"><Table aria-label="资源">
        {previewBoolean(values,"caption",true) && <TableCaption>资源状态示例</TableCaption>}
        <TableHeader><TableRow><TableHead>名称</TableHead><TableHead>状态</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>主节点</TableCell><TableCell><Badge tone="success">正常</Badge></TableCell></TableRow></TableBody>
      </Table></ScrollArea>;

    case "dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            打开 Dialog
          </Button>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title={previewString(values, "title", "编辑成员")}
            description="焦点会进入弹层，关闭后返回触发按钮。"
            size={previewString(values, "size", "dialog") as "dialog" | "sheet"}
            dismissible={previewBoolean(values, "dismissible", true)}
            busy={previewBoolean(values, "busy")}
            footer={
              <>
                <Button onClick={() => setDialogOpen(false)}>取消</Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    setDialogOpen(false);
                    toast("示例已保存");
                  }}
                >
                  保存
                </Button>
              </>
            }
          >
            <p className="docs-preview-copy">
              Dialog 负责焦点陷阱、Escape、遮罩和 aria
              标题，内容与行为由宿主提供。
            </p>
          </Dialog>
        </div>
      );
    case "confirm-dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            打开危险确认
          </Button>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="删除示例成员？"
            description="这个动作只会修改实验台中的本地状态。"
            confirmLabel={previewString(values, "confirmLabel", "确认删除")}
            danger={previewBoolean(values, "danger", true)}
            onConfirm={async () => {
              await new Promise((resolve) => setTimeout(resolve, 500));
              toast("示例成员已删除");
            }}
          />
        </div>
      );
    case "action-menu":
      return (
        <div className="docs-preview-demo docs-preview-menu">
          <span>成员列表行</span>
          <ActionMenu
            label={previewString(values, "label", "更多操作")}
            trigger={<MoreHorizontal aria-hidden="true" />}
            items={[
              { label: "刷新", onSelect: () => toast("已刷新") },
              { label: "停用", disabled: true, onSelect: () => {} },
              {
                label: "删除",
                danger: true,
                disabled: previewBoolean(values, "disableDelete"),
                onSelect: () => setConfirmOpen(true),
              },
            ]}
          />
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="从菜单删除？"
            description="ActionMenu 与 ConfirmDialog 可以安全组合。"
            onConfirm={async () => toast("已删除")}
          />
        </div>
      );
    case "nav-group": {
      const expanded = previewBoolean(values, "expanded", true);
      const label = previewString(values, "label", "基础组件");
      return (
        <div className="docs-preview-demo">
          <NavGroup
            // defaultExpanded only applies on mount, so a control change
            // remounts the group instead of silently doing nothing.
            key={String(expanded)}
            label={label}
            meta={previewString(values, "meta", "@selfui/core")}
            count={previewNumber(values, "count", 3)}
            href="#/preview/nav-group"
            current
            overviewLabel="查看全部分类"
            defaultExpanded={expanded}
            onNavigate={(event) => event.preventDefault()}
          >
            <div className="docs-preview-nav-links">
              {["概览", "成员", "设置"].map((name) => (
                <a
                  key={name}
                  href={`#/preview/${name}`}
                  onClick={(event) => {
                    event.preventDefault();
                    toast(`选择了 ${name}`);
                  }}
                >
                  {name}
                </a>
              ))}
            </div>
          </NavGroup>
          <p className="docs-preview-result">
            整行都能展开收起；进入「{label}」这一层的是面板第一行。
          </p>
        </div>
      );
    }
    case "tabs": {
      const showAccess = previewBoolean(values, "showAccess", true);
      const currentTab = showAccess ? tab : "details";
      const size = previewControlSize(values);
      return (
        <Tabs
          value={currentTab}
          onValueChange={setTab}
          size={size}
          aria-label={previewString(values, "aria-label", "资源视图")}
          tabs={[
            {
              value: "details",
              label: previewString(values, "firstLabel", "详情"),
            },
            ...(showAccess ? [{ value: "access", label: "访问" }] : []),
          ]}
        >
          {currentTab === "details" ? (
            <KeyValue
              size={size}
              items={[
                { label: "标识", value: "resource-01" },
                {
                  label: "状态",
                  value: (
                    <Badge tone="success" size={size}>
                      正常
                    </Badge>
                  ),
                },
              ]}
            />
          ) : (
            <CopyValue size={size} value="https://example.com/resource-01" />
          )}
        </Tabs>
      );
    }
    case "key-value":
      return (
        <KeyValue
          size={previewControlSize(values)}
          items={[
            {
              label: "名称",
              value: previewString(values, "firstValue", "Example workspace"),
            },
            {
              label: "状态",
              value: (
                <Badge
                  tone={previewString(values, "status", "success") as Tone}
                  size={previewControlSize(values)}
                  dot
                >
                  正常
                </Badge>
              ),
            },
            ...(previewBoolean(values, "showRegion", true)
              ? [{ label: "区域", value: "Asia / Shanghai" }]
              : []),
            { label: "更新时间", value: "刚刚" },
          ]}
        />
      );
    case "page-transition": {
      const direction = previewString(values, "direction", "forward") as
        "forward" | "backward";
      return (
        <div className="docs-preview-demo">
          <Button
            variant="primary"
            onClick={() => setTransitionStep((step) => step + 1)}
          >
            播放切换动画
          </Button>
          <PageTransition
            transitionKey={`step-${transitionStep}`}
            direction={direction}
            className="docs-preview-transition-stage"
          >
            <div className="docs-preview-route-card">
              <Badge tone="info">第 {transitionStep + 1} 次进入</Badge>
              <strong>页面内容已切换</strong>
              <span>transitionKey 变化时只重放视觉过渡，不接管路由状态。</span>
            </div>
          </PageTransition>
        </div>
      );
    }
    case "scroll-area": {
      const axis = previewString(values, "axis", "vertical") as
        "vertical" | "horizontal" | "both";
      const horizontal = axis === "horizontal";
      return (
        <div className="docs-preview-stack">
          <ScrollArea
            className="docs-preview-scrollarea-stage"
            axis={axis}
            aria-label="ScrollArea 示例区域"
          >
            <div
              className={`docs-preview-scrollarea-content${
                horizontal ? " is-horizontal" : ""
              }${axis === "both" ? " is-both" : ""}`}
            >
              {Array.from({ length: horizontal ? 5 : 8 }, (_, index) => (
                <div className="docs-preview-scrollarea-item" key={index}>
                  <strong>区块 {index + 1}</strong>
                  <span>
                    {axis === "both" ? "横纵均可滚动" : "原生滚动内容"}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
          <p className="docs-preview-copy">
            悬浮细胶囊滚动条，滚动、指针移入或键盘聚焦时柔和显现，悬停或拖拽时微微展开。
          </p>
        </div>
      );
    }
    case "copy-value":
      return (
        <div className="docs-preview-stack docs-preview-copy-list">
          <CopyValue
            value={previewString(values, "value", "https://example.com/docs")}
            label={previewString(values, "label", "复制链接")}
            size={previewControlSize(values)}
            secret={previewBoolean(values, "secret")}
            multiline={previewBoolean(values, "multiline")}
          />
          <CopyValue
            secret
            size={previewControlSize(values)}
            value="ONE_TIME_TOKEN_DEMO_7J5H3K2M"
          />
        </div>
      );
    case "carousel":
      return (
        <Carousel
          label="组件预览轮播"
          showArrows={previewBoolean(values, "showArrows", true)}
          keepMounted={previewBoolean(values, "keepMounted", false)}
          items={[
            {
              id: "core",
              label: "基础组件",
              content: (
                <div className="docs-preview-route-card">
                  <Badge tone="info">@selfui/core</Badge>
                  <strong>设计系统原语</strong>
                  <span>统一交互语义、可访问属性与 Web/原生契约。</span>
                </div>
              ),
            },
            {
              id: "auth",
              label: "身份认证",
              content: (
                <div className="docs-preview-route-card">
                  <Badge tone="success">@selfui/auth</Badge>
                  <strong>OIDC 与登录界面</strong>
                  <span>展示与配置托管认证流，不内置业务会话状态。</span>
                </div>
              ),
            },
            {
              id: "account",
              label: "账户管理",
              content: (
                <div className="docs-preview-route-card">
                  <Badge tone="warning">@selfui/account</Badge>
                  <strong>安全与账户设置</strong>
                  <span>密码更新、OAuth 绑定解绑与安全退出流程。</span>
                </div>
              ),
            },
          ]}
        />
      );
    case "long-press-trigger":
      return (
        <div className="docs-preview-demo">
          <LongPressTrigger
            duration={previewNumber(values, "duration", 500)}
            onClick={() => toast("短按触发")}
            onLongPress={() => toast("长按触发")}
          >
            <Button variant="secondary">短按或长按我</Button>
          </LongPressTrigger>
        </div>
      );
    case "drop-trash-zone":
      return (
        <div className="docs-preview-demo">
          <DropTrashZone
            visible={previewBoolean(values, "visible", true)}
            active={previewBoolean(values, "active")}
            contained
          />
        </div>
      );
    case "danmaku-stage":
      return (
        <div className="docs-preview-demo" style={{ width: "100%", height: 140 }}>
          <DanmakuStage
            items={["你好，SelfUI", "多轨道滚动弹幕", "悬停即可暂停"]}
            loop
            paused={previewBoolean(values, "paused")}
            renderItem={(item) => <Badge tone="neutral">{item}</Badge>}
          />
        </div>
      );
    case "image-cropper-dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            打开裁剪器
          </Button>
          <ImageCropperDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            file={null}
            shape={previewString(values, "shape", "circle") as "circle" | "square"}
            onConfirm={() => toast("裁剪完成")}
          />
        </div>
      );
    case "theme-scene-toggle":
      return (
        <div className="docs-preview-demo">
          <ThemeSceneToggle
            dark={previewBoolean(values, "dark", dialogOpen)}
            size={previewControlSize(values)}
            onToggle={() => setDialogOpen((cur) => !cur)}
          />
        </div>
      );
    case "accent-swatch-picker":
      return (
        <div className="docs-preview-demo">
          <AccentSwatchPicker
            value={tab === "green" || tab === "orange" ? tab : "blue"}
            onValueChange={setTab}
            size={previewControlSize(values)}
            options={[
              { value: "blue", label: "青蓝", color: "#06b6d4" },
              { value: "green", label: "翠绿", color: "#10b981" },
              { value: "orange", label: "暖橙", color: "#f97316" },
            ]}
          />
        </div>
      );
    case "image-preview-provider":
      return (
        <ImagePreviewProvider>
          <div className="docs-preview-demo">
            <Button
              variant="primary"
              onClick={() =>
                imagePreview.open({
                  title: "示例灯箱",
                  items: [
                    { src: "/favicon.svg", alt: "第一张示例图" },
                    { src: "/favicon.svg", alt: "第二张示例图" },
                  ],
                })
              }
            >
              打开图片预览
            </Button>
          </div>
        </ImagePreviewProvider>
      );
    case "masonry-grid":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <MasonryGrid columns={previewNumber(values, "columns", 2)}>
            <ContentCard tintIndex={0} header={<strong>卡片 1</strong>}>示例内容一</ContentCard>
            <ContentCard tintIndex={1} header={<strong>卡片 2</strong>}>示例内容二</ContentCard>
            <ContentCard tintIndex={2} header={<strong>卡片 3</strong>}>示例内容三</ContentCard>
          </MasonryGrid>
        </div>
      );
    case "content-card":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <ContentCard
            tintIndex={previewNumber(values, "tintIndex", 1)}
            pinned={previewBoolean(values, "pinned", dialogOpen)}
            onPinToggle={() => setDialogOpen((cur) => !cur)}
            header={<strong>内容卡片示例</strong>}
            meta={<Badge tone="info">标签</Badge>}
          >
            支持柔和色板、固定图钉与拖拽指示态。
          </ContentCard>
        </div>
      );
    case "rich-editor-shell":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <RichEditorShell
            compact={previewBoolean(values, "compact", false)}
            readonly={previewBoolean(values, "readonly", false)}
            minHeight={100}
            toolbar={<Button size="small" variant="ghost">B</Button>}
            footer={<span className="ui-rich-editor-count">24 / 1000</span>}
          >
            <div className="ProseMirror"><p>示例富文本编辑区域内容。</p></div>
          </RichEditorShell>
        </div>
      );
    case "media-frame":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <MediaFrame
            width={240}
            height={120}
            resizable
            selected
            uploading={previewBoolean(values, "uploading", false)}
            uploadProgress={62}
          >
            <div style={{ width: "100%", height: "100%", background: "var(--accent-soft)", display: "grid", placeItems: "center" }}>
              媒体占位
            </div>
          </MediaFrame>
        </div>
      );
    case "color-palette-popover":
      return (
        <div className="docs-preview-demo">
          <ColorPalettePopover
            trigger={<Button size="small">选择颜色</Button>}
            onSelect={(color) => toast(color ? `已选择 ${color}` : "已清除颜色")}
          />
        </div>
      );
    case "canvas-stage":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <CanvasStage width={360} height={180} showGrid>
            <CanvasItem x={24} y={24} width={140} height={72} selected resizable>
              画布节点
            </CanvasItem>
          </CanvasStage>
        </div>
      );
    case "canvas-item":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <CanvasStage width={320} height={140} showGrid>
            <CanvasItem x={32} y={28} width={150} height={76} selected resizable>
              选中并可缩放
            </CanvasItem>
          </CanvasStage>
        </div>
      );
    case "form":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <Form
            size={previewControlSize(values)}
            layout={previewString(values, "layout", "horizontal") as "vertical" | "horizontal"}
            labelAlign={previewString(values, "labelAlign", "left") as "left" | "right"}
            labelWidth={88}
            onSubmit={(event) => event.preventDefault()}
          >
            <Field label="工作区名称">
              <Input placeholder="输入名称" defaultValue="设计系统" />
            </Field>
            <Inline>
              <Button variant="primary" type="submit">保存</Button>
              <Button variant="secondary">取消</Button>
            </Inline>
          </Form>
        </div>
      );
    case "form-row":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <FormRow columns={previewNumber(values, "columns", 2) as 2 | 3 | 4}>
            <Field label="姓氏"><Input defaultValue="林" /></Field>
            <Field label="名字"><Input defaultValue="知遥" /></Field>
          </FormRow>
        </div>
      );
    case "stack":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <Stack gap={previewString(values, "gap", "md") as "xs" | "sm" | "md" | "lg"}>
            <Card title="第一项">第一行内容</Card>
            <Card title="第二项">第二行内容</Card>
          </Stack>
        </div>
      );
    case "inline":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <Inline gap={previewString(values, "gap", "sm") as "xs" | "sm" | "md" | "lg"} wrap={previewBoolean(values, "wrap", true)}>
            <Input placeholder="输入筛选关键词" style={{ maxWidth: 200 }} />
            <Button variant="primary">搜索</Button>
            <Button variant="ghost">重置</Button>
          </Inline>
        </div>
      );
    case "presence":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <Stack gap="sm">
            <Button onClick={() => setDialogOpen((v) => !v)}>
              {dialogOpen ? "隐藏面板" : "显示面板"}
            </Button>
            <Presence
              open={dialogOpen}
              motion={previewString(values, "motion", "slide-up") as "fade" | "scale" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "none"}
            >
              <Card title="过渡演示面板">带进退场过渡的演示面板</Card>
            </Presence>
          </Stack>
        </div>
      );
    case "collapse-transition":
      return (
        <div className="docs-preview-demo" style={{ width: "100%" }}>
          <Stack gap="sm">
            <Button onClick={() => setConfirmOpen((v) => !v)}>
              {confirmOpen ? "收起详情" : "展开详情"}
            </Button>
            <CollapseTransition open={confirmOpen}>
              <Card title="折叠详情">平滑展开和收起的详情区域。</Card>
            </CollapseTransition>
          </Stack>
        </div>
      );
    case "dynamic-tags":
      return (
        <div className="docs-preview-demo">
          <DynamicTags
            value={demoTags}
            onValueChange={setDemoTags}
            size={previewControlSize(values)}
            showAddText={previewBoolean(values, "showAddText", true)}
            allowDuplicates={previewBoolean(values, "allowDuplicates", false)}
          />
        </div>
      );
    case "search-select":
      return (
        <div className="docs-preview-demo" style={{ width: "100%", maxWidth: 320 }}>
          <SearchSelect
            options={[
              { value: "alpha", label: "核心组件" },
              { value: "beta", label: "应用壳层" },
              { value: "gamma", label: "认证界面" },
            ]}
            value={searchPick}
            onValueChange={setSearchPick}
            size={previewControlSize(values)}
            searchable={previewBoolean(values, "searchable", true)}
            clearable={previewBoolean(values, "clearable", true)}
            placeholder="搜索并选择..."
          />
        </div>
      );
    case "toast":
      return (
        <div className="docs-preview-demo">
          <Button
            variant="primary"
            onClick={() =>
              toast(
                previewString(
                  values,
                  "message",
                  "这是一条来自 SelfUI ToastProvider 的消息",
                ),
              )
            }
          >
            显示 Toast
          </Button>
          <p className="docs-preview-result">
            当前文档站已由顶层 ToastProvider 提供上下文。
          </p>
        </div>
      );
    default:
      return null;
  }
}
