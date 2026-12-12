import { useState } from "react";
import {
  Textarea, SegmentedControl, Breadcrumbs, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption,
  ActionMenu,
  Badge,
  Button,
  Carousel,
  ConfirmDialog,
  CopyValue,
  Dialog,
  KeyValue,
  NavGroup,
  PageTransition,
  ScrollArea,
  Tabs,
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
            颜色从右边或底边往内容侧泛开，两端也自然淡去。滚动、指针移入或键盘聚焦时显示。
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
