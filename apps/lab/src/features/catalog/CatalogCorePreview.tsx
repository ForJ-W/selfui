import { useState } from "react";
import {
  AccentSwatchPicker,
  ActionMenu,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  CanvasItem,
  CanvasStage,
  Card,
  CapabilityStatusList,
  Carousel,
  Checkbox,
  CheckboxField,
  CheckboxGroup,
  CodeBlock,
  CollapseTransition,
  ColorPalettePopover,
  ConfirmDialog,
  ContentCard,
  CopyValue,
  DanmakuStage,
  DateField,
  Dialog,
  DropTrashZone,
  DynamicTags,
  EmptyState,
  ErrorNotice,
  Field,
  Form,
  FormRow,
  imagePreview,
  ImageCropperDialog,
  ImagePreviewProvider,
  Inline,
  Input,
  KeyValue,
  LoadingRows,
  LongPressTrigger,
  MasonryGrid,
  MediaFrame,
  Meter,
  NavGroup,
  PageHeader,
  PageTransition,
  Pagination,
  Presence,
  Progress,
  ResourceList,
  RichEditorShell,
  ScrollArea,
  SearchField,
  SearchSelect,
  SegmentedControl,
  Select,
  Stack,
  Statistic,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  Tag,
  Textarea,
  ThemeSceneToggle,
  Timeline,
  Toolbar,
  cn,
  useFieldId,
  useToast,
} from "@selfui/core";
import { MoreHorizontal, Plus } from "lucide-react";

/** One useful, interactive example per public primitive, without prop editors. */
export function CatalogCorePreview({ id }: { id: string }) {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");
  const [fieldValue, setFieldValue] = useState("workspace");
  const [checked, setChecked] = useState(true);
  const [selection, setSelection] = useState("balanced");
  const [day, setDay] = useState<Date | null>(new Date(2026, 9, 15));
  const [items, setItems] = useState(["email"]);
  const [demoTags, setDemoTags] = useState(["设计", "前端"]);
  const [searchPick, setSearchPick] = useState<string | string[] | null>("balanced");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [tab, setTab] = useState("overview");
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(64);
  const fieldId = useFieldId(`catalog-${id}`);
  const toast = useToast();

  switch (id) {
    case "button":
      return (
        <Button variant="primary" onClick={() => setCount(count + 1)}>
          {count ? `已点击 ${count} 次` : "点击试试"}
        </Button>
      );
    case "input":
      return <Input aria-label="示例输入框" placeholder="输入一些文字…" />;
    case "select":
      return (
        <Select
          aria-label="运行策略"
          value={selection}
          onValueChange={setSelection}
        >
          <option value="balanced">均衡模式</option>
          <option value="fast">快速模式</option>
          <option value="eco">节能模式</option>
        </Select>
      );
    case "date-field":
      return (
        <div className="catalog-stack">
          <Field label="开始日期" htmlFor={`${fieldId}-date`}>
            <DateField
              id={`${fieldId}-date`}
              value={day}
              onValueChange={setDay}
            />
          </Field>
          <output className="catalog-result" aria-live="polite">
            {day ? `${day.getMonth() + 1} 月 ${day.getDate()} 日` : "未选择"}
          </output>
        </div>
      );
    case "nav-group":
      return (
        <div className="catalog-stack">
          <NavGroup
            label="基础组件"
            meta="@selfui/core"
            count={3}
            href="#/components/core"
            current
            overviewLabel="查看全部组件"
            defaultExpanded
            onNavigate={(event) => event.preventDefault()}
          >
            <div className="catalog-nav-links">
              {["概览", "成员", "设置"].map((name) => (
                <a
                  key={name}
                  href={`#/preview/${name}`}
                  onClick={(event) => event.preventDefault()}
                >
                  {name}
                </a>
              ))}
            </div>
          </NavGroup>
        </div>
      );
    case "carousel":
      return (
        <Carousel
          label="多页卡片展示"
          items={[
            { id: "overview", label: "概览", content: <p>统一 Token 与响应式栅格规范。</p> },
            { id: "native", label: "原生端", content: <p>Windows、Android、Apple 同源导出。</p> },
            { id: "motion", label: "动效", content: <p>进入与退出保持对称且文字不抖动。</p> },
          ]}
        />
      );
    case "field":
      return (
        <Field
          label="工作区名称"
          htmlFor={fieldId}
          hint="清空输入可查看错误提示"
          error={!fieldValue.trim() ? "名称不能为空" : undefined}
        >
          <Input
            id={fieldId}
            value={fieldValue}
            aria-invalid={!fieldValue.trim() || undefined}
            aria-describedby={`${fieldId}-${!fieldValue.trim() ? "error" : "hint"}`}
            onChange={(event) => setFieldValue(event.target.value)}
          />
        </Field>
      );
    case "textarea":
      return (
        <Textarea
          aria-label="示例多行输入"
          rows={3}
          placeholder="写下你的想法…"
        />
      );
    case "segmented-control":
      return (
        <SegmentedControl
          label="资源筛选"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "overview", label: "全部" },
            { value: "active", label: "运行中" },
            { value: "paused", label: "已暂停" },
          ]}
        />
      );
    case "breadcrumbs":
      return (
        <Breadcrumbs
          label="示例路径"
          items={[
            {
              id: "home",
              label: "工作区",
              onSelect: () => toast("已选择工作区"),
            },
            {
              id: "components",
              label: "组件库",
              onSelect: () => toast("已选择组件库"),
            },
            { id: "current", label: "当前页面" },
          ]}
        />
      );
    case "table":
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>主节点</TableCell>
              <TableCell>
                <Badge tone={checked ? "success" : "neutral"}>
                  {checked ? "运行中" : "已暂停"}
                </Badge>
              </TableCell>
              <TableCell>
                <Button size="small" onClick={() => setChecked(!checked)}>
                  {checked ? "暂停" : "启动"}
                </Button>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>备份节点</TableCell>
              <TableCell>
                <Badge tone="neutral">待命</Badge>
              </TableCell>
              <TableCell>—</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );
    case "checkbox":
      return (
        <label className="catalog-check">
          <Checkbox
            label="启用通知"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />
          <span>启用通知</span>
        </label>
      );
    case "checkbox-field":
      return (
        <CheckboxField
          label="接收安全通知"
          description="账户发生变化时提醒我。"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />
      );
    case "checkbox-group":
      return (
        <CheckboxGroup
          label="通知方式"
          options={[
            { value: "email", label: "邮件" },
            { value: "inbox", label: "站内通知" },
          ]}
          value={items}
          onChange={setItems}
        />
      );
    case "switch":
      return (
        <Switch
          label="自动保存"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />
      );
    case "badge":
      return (
        <Badge tone="success" dot>
          运行正常
        </Badge>
      );
    case "capability-status-list":
      return (
        <CapabilityStatusList
          label="运行能力"
          items={[
            { name: "runtime:docker", status: "OK" },
            {
              name: "network:bridge",
              status: "DEGRADED",
              detail: "桥接网络不可用，已回退到默认网络。",
            },
            {
              name: "transport:secure-tunnel",
              status: "UNAVAILABLE",
              detail: "未安装传输组件。",
            },
          ]}
        />
      );
    case "tag":
      return checked ? (
        <Tag onRemove={() => setChecked(false)} removeLabel="移除设计系统标签">
          设计系统
        </Tag>
      ) : (
        <Button size="small" onClick={() => setChecked(true)}>
          恢复标签
        </Button>
      );
    case "search-field":
      return (
        <SearchField
          label="搜索组件示例"
          placeholder="搜索组件…"
          value={text}
          onChange={setText}
        />
      );
    case "toolbar":
      return (
        <Toolbar>
          <SearchField
            label="搜索资源示例"
            placeholder="搜索资源…"
            value={text}
            onChange={setText}
          />
          <Button variant="primary" onClick={() => toast("已创建示例资源")}>
            <Plus aria-hidden="true" />
            新建
          </Button>
        </Toolbar>
      );
    case "empty-state":
      return count ? (
        <Card
          title="我的第一个项目"
          status={<Badge tone="success">已创建</Badge>}
          actions={
            <Button size="small" onClick={() => setCount(0)}>
              重置示例
            </Button>
          }
        />
      ) : (
        <EmptyState
          size="small"
          title="还没有项目"
          action={<Button onClick={() => setCount(1)}>创建项目</Button>}
        />
      );
    case "loading-rows":
      return <LoadingRows label="示例内容加载中" size="small" />;
    case "page-header":
      return (
        <PageHeader
          size="small"
          title="我的项目"
          description="管理你的项目与协作者。"
          actions={
            <Button onClick={() => toast("已新建示例项目")}>
              <Plus aria-hidden="true" />
              新建项目
            </Button>
          }
        />
      );
    case "pagination": {
      // The page count follows the chosen page size, otherwise picking 50 per
      // page would still claim twelve pages for 118 items.
      const pageCount = Math.max(1, Math.ceil(118 / pageSize));
      return (
        <Pagination
          page={page}
          pageCount={pageCount}
          totalItems={118}
          pageSize={pageSize}
          pageSizeOptions={[10, 25, 50]}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          label="示例分页"
        />
      );
    }
    case "error-notice":
      return checked ? (
        <ErrorNotice
          message="示例连接失败，可以点击重试。"
          onRetry={() => {
            setChecked(false);
            toast("重试成功");
          }}
        />
      ) : (
        <div className="catalog-stack">
          <Badge tone="success">连接已恢复</Badge>
          <Button size="small" onClick={() => setChecked(true)}>
            重新演示
          </Button>
        </div>
      );
    case "dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开对话框</Button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="对话框示例"
            description="可输入、保存，或按 Escape 关闭。"
            footer={
              <Button
                variant="primary"
                onClick={() => {
                  setOpen(false);
                  toast("示例已保存");
                }}
              >
                保存
              </Button>
            }
          >
            <Field label="名称" htmlFor={fieldId}>
              <Input id={fieldId} defaultValue="我的项目" />
            </Field>
          </Dialog>
        </>
      );
    case "confirm-dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开确认框</Button>
          <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            title="确认这个操作？"
            description="这是本地演示，不会修改任何真实数据。"
            danger={false}
            onConfirm={async () => {
              setOpen(false);
              toast("已确认示例操作");
            }}
          />
        </>
      );
    case "action-menu":
      return (
        <div className="catalog-menu-example">
          <span>示例资源</span>
          <ActionMenu
            label="资源操作"
            trigger={<MoreHorizontal />}
            items={[
              { label: "编辑名称", onSelect: () => toast("已选择编辑名称") },
              { label: "复制资源", onSelect: () => toast("已复制示例资源") },
            ]}
          />
        </div>
      );
    case "tabs":
      return (
        <div className="catalog-stack">
          <Tabs
            value={tab}
            onValueChange={setTab}
            aria-label="示例标签页"
            tabs={[
              { value: "overview", label: "概览" },
              { value: "activity", label: "动态" },
            ]}
          >
            <p className="catalog-note">
              {tab === "overview"
                ? "项目运行正常，所有服务已就绪。"
                : "刚刚更新了一个示例项目。"}
            </p>
          </Tabs>
        </div>
      );
    case "page-transition":
      return (
        <div className="catalog-stack">
          <PageTransition transitionKey={String(count)}>
            <Card
              title={count % 2 ? "项目动态" : "项目概览"}
              description={
                count % 2 ? "一次平滑的页面切换。" : "点击下方按钮查看过渡。"
              }
            />
          </PageTransition>
          <Button size="small" onClick={() => setCount(count + 1)}>
            切换页面
          </Button>
        </div>
      );
    case "scroll-area":
      return (
        <ScrollArea
          className="catalog-scroll-example"
          aria-label="示例滚动列表"
        >
          <div className="catalog-stack">
            {Array.from({ length: 8 }, (_, index) => (
              <div className="catalog-scroll-row" key={index}>
                项目 {index + 1}
                <Badge>就绪</Badge>
              </div>
            ))}
          </div>
        </ScrollArea>
      );
    case "key-value":
      return (
        <KeyValue
          items={[
            { label: "工作区", value: "Design System" },
            { label: "状态", value: <Badge tone="success">已就绪</Badge> },
          ]}
        />
      );
    case "copy-value":
      return (
        <CopyValue value="npm install @selfui/core" label="复制安装命令" />
      );
    case "card":
      return (
        <Card
          title="我的工作区"
          description="集中管理项目与成员。"
          status={
            <Badge tone="success" dot>
              正常
            </Badge>
          }
          footer={
            <Button size="small" onClick={() => toast("已进入示例工作区")}>
              进入工作区
            </Button>
          }
        />
      );
    case "resource-list":
      return (
        <ResourceList
          layout="list"
          label="示例资源"
          items={[
            {
              id: "design",
              title: "设计系统",
              description: "组件、主题与规范",
              status: <Badge tone="success">运行中</Badge>,
              actions: (
                <Button size="small" onClick={() => toast("已选择设计系统")}>
                  打开
                </Button>
              ),
            },
            {
              id: "website",
              title: "产品官网",
              description: "页面与内容",
              status: <Badge>草稿</Badge>,
              actions: (
                <Button size="small" onClick={() => toast("已选择产品官网")}>
                  打开
                </Button>
              ),
            },
          ]}
        />
      );
    case "statistic":
      return (
        <Statistic
          label="本月访问"
          value="12,480"
          unit="次"
          trend="较上月 +12.8%"
          trendTone="success"
        />
      );
    case "timeline":
      return (
        <Timeline
          items={[
            {
              id: "created",
              title: "创建项目",
              state: "complete",
              time: "09:30",
            },
            { id: "deploy", title: "部署上线", state: "active", time: "09:32" },
            { id: "done", title: "验证完成", state: "pending" },
          ]}
        />
      );
    case "progress":
      return (
        <div className="catalog-stack">
          <Progress label="上传进度" value={progress} />
          <Button
            size="small"
            onClick={() =>
              setProgress(progress >= 100 ? 0 : Math.min(100, progress + 12))
            }
          >
            {progress >= 100 ? "重新演示" : "继续上传"}
          </Button>
        </div>
      );
    case "meter":
      return (
        <div className="catalog-stack">
          <Meter label="存储空间" used={progress} total={100} unit=" GB" />
          <Button
            size="small"
            onClick={() => setProgress(progress >= 90 ? 24 : progress + 8)}
          >
            模拟占用变化
          </Button>
        </div>
      );
    case "code-block":
      return (
        <CodeBlock
          code={
            'import { Button } from "@selfui/core";\n\n<Button>你好，SelfUI</Button>'
          }
          filename="example.tsx"
          language="tsx"
          wrap
        />
      );
    case "avatar":
      return <Avatar name="Alex Chen" size="large" />;
    case "long-press-trigger":
      return (
        <LongPressTrigger
          duration={400}
          onClick={() => setCount(count + 1)}
          onLongPress={() => toast("已触发长按")}
        >
          <Button size="small">短按 ({count}) / 长按</Button>
        </LongPressTrigger>
      );
    case "drop-trash-zone":
      return (
        <DropTrashZone
          visible
          active={open}
          contained
          onDragOver={(e) => {
            e.preventDefault();
            setOpen(true);
          }}
          onDragLeave={() => setOpen(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOpen(false);
            toast("已触发删除回调");
          }}
        />
      );
    case "danmaku-stage":
      return (
        <div style={{ width: "100%", height: 110 }}>
          <DanmakuStage
            items={["示例弹幕一", "示例弹幕二", "悬停暂停"]}
            loop
            renderItem={(item) => <Badge tone="neutral">{item}</Badge>}
          />
        </div>
      );
    case "image-cropper-dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>打开裁剪器</Button>
          <ImageCropperDialog
            open={open}
            onOpenChange={setOpen}
            file={null}
            onConfirm={() => toast("裁剪完成")}
          />
        </>
      );
    case "theme-scene-toggle":
      return <ThemeSceneToggle dark={checked} onToggle={() => setChecked(!checked)} />;
    case "accent-swatch-picker":
      return (
        <AccentSwatchPicker
          value={selection === "green" || selection === "orange" ? selection : "blue"}
          onValueChange={setSelection}
          options={[
            { value: "blue", label: "青蓝", color: "#06b6d4" },
            { value: "green", label: "翠绿", color: "#10b981" },
            { value: "orange", label: "暖橙", color: "#f97316" },
          ]}
        />
      );
    case "image-preview-provider":
      return (
        <ImagePreviewProvider>
          <Button
            size="small"
            onClick={() =>
              imagePreview.open({
                items: [{ src: "/favicon.svg", alt: "预览图" }],
              })
            }
          >
            预览图片
          </Button>
        </ImagePreviewProvider>
      );
    case "masonry-grid":
      return (
        <MasonryGrid columns={2} gap="compact">
          <ContentCard tintIndex={0}>卡片 A</ContentCard>
          <ContentCard tintIndex={1}>卡片 B</ContentCard>
        </MasonryGrid>
      );
    case "content-card":
      return (
        <ContentCard
          tintIndex={2}
          pinned={checked}
          onPinToggle={() => setChecked(!checked)}
          header={<strong>示例卡片</strong>}
        >
          卡片正文内容
        </ContentCard>
      );
    case "rich-editor-shell":
      return (
        <RichEditorShell minHeight={72} compact>
          <div className="ProseMirror"><p>编辑器外壳预览</p></div>
        </RichEditorShell>
      );
    case "media-frame":
      return (
        <MediaFrame width={180} height={84} resizable selected>
          <div style={{ width: "100%", height: "100%", background: "var(--accent-soft)", display: "grid", placeItems: "center" }}>
            媒体
          </div>
        </MediaFrame>
      );
    case "color-palette-popover":
      return (
        <ColorPalettePopover
          trigger={<Button size="small">取色</Button>}
          onSelect={(color) => toast(color ?? "已清除")}
        />
      );
    case "canvas-stage":
    case "canvas-item":
      return (
        <CanvasStage width={220} height={110} showGrid>
          <CanvasItem x={16} y={16} width={110} height={54} selected resizable>
            节点
          </CanvasItem>
        </CanvasStage>
      );
    case "form":
      return (
        <Form size="small" layout="horizontal" labelWidth={64} onSubmit={(e) => e.preventDefault()}>
          <Field label="名称"><Input defaultValue="工作区" /></Field>
        </Form>
      );
    case "form-row":
      return (
        <FormRow columns={2}>
          <Input aria-label="列一" defaultValue="A" />
          <Input aria-label="列二" defaultValue="B" />
        </FormRow>
      );
    case "stack":
      return (
        <Stack gap="xs">
          <Badge tone="neutral">项 1</Badge>
          <Badge tone="info">项 2</Badge>
        </Stack>
      );
    case "inline":
      return (
        <Inline gap="xs">
          <Badge tone="neutral">A</Badge>
          <Badge tone="success">B</Badge>
        </Inline>
      );
    case "presence":
      return (
        <Stack gap="xs">
          <Button size="small" onClick={() => setOpen(!open)}>
            {open ? "隐藏" : "显示"}
          </Button>
          <Presence open={open} motion="fade">
            <Badge tone="info">已显现</Badge>
          </Presence>
        </Stack>
      );
    case "collapse-transition":
      return (
        <Stack gap="xs">
          <Button size="small" onClick={() => setOpen(!open)}>
            {open ? "收起" : "展开"}
          </Button>
          <CollapseTransition open={open}>
            <Badge tone="success">已展开</Badge>
          </CollapseTransition>
        </Stack>
      );
    case "dynamic-tags":
      return (
        <DynamicTags
          size="small"
          value={demoTags}
          onValueChange={setDemoTags}
          showAddText
        />
      );
    case "search-select":
      return (
        <SearchSelect
          size="small"
          ariaLabel="筛选选项"
          options={[
            { value: "balanced", label: "均衡模式" },
            { value: "fast", label: "快速模式" },
            { value: "eco", label: "节能模式" },
          ]}
          value={searchPick}
          onValueChange={setSearchPick}
          searchable
          clearable
        />
      );
    case "toast":
      return (
        <Button onClick={() => toast("操作成功，这是一条轻量提示")}>
          显示消息提示
        </Button>
      );
    case "use-field-id":
      return (
        <Field label="点击标签聚焦输入框" htmlFor={fieldId}>
          <Input id={fieldId} placeholder="自动关联唯一 ID" />
        </Field>
      );
    case "cn":
      return (
        <Button
          className={cn(checked && "catalog-selected")}
          aria-pressed={checked}
          onClick={() => setChecked(!checked)}
        >
          {checked ? "已合并选中样式" : "点击切换条件样式"}
        </Button>
      );
    default:
      return null;
  }
}
