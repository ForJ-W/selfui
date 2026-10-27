import { useState } from "react";
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  useToast,
} from "@selfui/core";
import { ArrowRight, Copy, LoaderCircle, Plus } from "lucide-react";
export function ComponentsPage() {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    toast = useToast();
  return (
    <>
      <PageHeader
        eyebrow="DESIGN SYSTEM / 0.1"
        title="同一套组件，可适配不同品牌"
        description="示例直接使用 @selfui/core 包；品牌色和演示数据只属于本地实验台，不构成组件依赖。"
      />
      <div className="component-grid">
        <section className="surface component-section">
          <h2>操作层级</h2>
          <p>一个区域一个主操作，危险操作有独立语义。</p>
          <div className="component-row">
            <Button
              variant="primary"
              onClick={() => toast("主操作反馈保持一致")}
            >
              <Plus />
              主要操作
            </Button>
            <Button onClick={() => setOpen(true)}>
              打开面板
              <ArrowRight />
            </Button>
            <Button variant="ghost" onClick={() => toast("次要操作完成")}>
              次要操作
            </Button>
            <Button disabled>不可用</Button>
          </div>
        </section>
        <section className="surface component-section">
          <h2>状态不是只有颜色</h2>
          <p>状态始终附带文字，跨项目语义保持一致。</p>
          <div className="component-row">
            <Badge tone="success" dot>
              运行中
            </Badge>
            <Badge tone="info" dot>
              处理中
            </Badge>
            <Badge tone="warning" dot>
              待确认
            </Badge>
            <Badge tone="danger" dot>
              失败
            </Badge>
            <Badge>已停止</Badge>
          </div>
        </section>
        <section className="surface component-section">
          <h2>输入与反馈</h2>
          <p>同一套字段尺寸、焦点、说明与错误信息。</p>
          <div className="form-stack">
            <Field
              label="名称"
              htmlFor="example-name"
              hint="不自动保存，仅展示输入体验。"
            >
              <Input id="example-name" placeholder="输入一个名称" />
            </Field>
            <Field label="运行方式" htmlFor="example-runtime">
              <Select id="example-runtime">
                <option>容器执行</option>
                <option>主机执行</option>
              </Select>
            </Field>
            <Field label="部署目标" htmlFor="example-target">
              <Select id="example-target" defaultValue="region-1">
                <option value="">自动分配</option>
                <optgroup label="运行节点">
                  {Array.from({ length: 24 }, (_, i) => (
                    <option
                      key={i}
                      value={"region-" + (i + 1)}
                      disabled={i === 3}
                    >
                      {i === 3
                        ? "维护中节点（不可用）"
                        : i === 7
                          ? "香港 · 亚太边缘节点 / 私有应用工作区（长名称展示）"
                          : "工作节点 " + String(i + 1).padStart(2, "0")}
                    </option>
                  ))}
                </optgroup>
              </Select>
            </Field>
            <Field label="已绑定的运行方式" htmlFor="example-fixed">
              <Select id="example-fixed" disabled defaultValue="docker">
                <option value="docker">容器执行</option>
              </Select>
            </Field>
          </div>
        </section>
        <section className="surface component-section">
          <h2>加载与完成</h2>
          <p>提交中保留上下文，不用全屏遮罩打断阅读。</p>
          <div className="component-row">
            <Button
              variant="primary"
              busy={busy}
              onClick={() => {
                setBusy(true);
                setTimeout(() => {
                  setBusy(false);
                  toast("模拟保存完成");
                }, 1600);
              }}
            >
              体验提交状态
            </Button>
          </div>
          <div className="token-swatches">
            {["accent", "surface", "canvas", "ink"].map((color) => (
              <div key={color}>
                <span style={{ background: `var(--${color})` }} />
                <code>{color}</code>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="统一面板"
        description="桌面居中、手机自适应，支持 Escape 关闭与键盘焦点管理。"
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            完成
          </Button>
        }
      >
        <p>
          这个面板与签发凭据、上传文件使用相同的实现。按 Tab
          检查焦点不会落到遮罩后的页面。
        </p>
      </Dialog>
    </>
  );
}
