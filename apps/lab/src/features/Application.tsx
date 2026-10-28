import { useState } from "react";
import { Button, PageHeader, useToast } from "@selfui/core";
import {
  AppShell,
  FormDialog,
  LoadState,
  SecretDialog,
} from "@selfui/application";
import { LayoutPanelLeft } from "lucide-react";

export default function ApplicationPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [shellOpen, setShellOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <PageHeader
        eyebrow="APPLICATION"
        title="应用外壳与结构化弹层"
        description="这一层组合基础组件，但仍只接收数据与回调，不持有路由、权限或 API 实现。"
      />
      <div className="lab-grid">
        <section className="lab-card lab-span-2">
          <h2>可组合的应用模式</h2>
          <p>
            AppShell 的链接、账户入口和退出动作全部由宿主注入。FormDialog 与
            SecretDialog 只处理展示、校验和一次性敏感值生命周期。
          </p>
          <div className="lab-row">
            <Button variant="primary" onClick={() => setFormOpen(true)}>
              打开表单面板
            </Button>
            <Button onClick={() => setSecretOpen(true)}>展示一次性密钥</Button>
            <Button variant="ghost" onClick={() => setShellOpen(true)}>
              预览应用外壳
            </Button>
          </div>
        </section>
        <section className="lab-card">
          <h2>结构化表单</h2>
          <p>字段描述驱动、可访问校验、异步提交和评审步骤都由宿主参数控制。</p>
        </section>
        <section className="lab-card">
          <h2>加载状态</h2>
          <LoadState
            query={{
              isPending: false,
              isError: false,
              error: null,
              refetch: async () => {},
            }}
          >
            <p className="lab-muted">依赖状态就绪时渲染内容。</p>
          </LoadState>
        </section>
      </div>
      {formOpen && (
        <FormDialog
          title="创建示例资源"
          description="只修改实验台内存状态。"
          onClose={() => setFormOpen(false)}
          onSubmit={async () => {
            setFormOpen(false);
            toast("示例资源已创建");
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
            {
              name: "confirm",
              label: "确认创建",
              type: "checkbox",
              required: true,
            },
          ]}
        />
      )}
      {secretOpen && (
        <SecretDialog
          title="一次性访问值"
          value="DEMO_ONLY_7J5H3K2M"
          onClose={() => {
            setSecretOpen(false);
            toast("一次性值已从页面移除");
          }}
        />
      )}
      {shellOpen && (
        <div className="lab-shell-preview">
          <AppShell
            brand="Example"
            logo="/favicon.svg"
            user="Preview"
            links={[
              {
                href: "#application",
                label: "工作区",
                current: true,
                icon: <LayoutPanelLeft aria-hidden="true" />,
              },
            ]}
            currentHref="#application"
            accountLink={{ href: "#account", label: "账户设置" }}
            onLogout={async () => {
              setShellOpen(false);
              toast("示例退出");
            }}
          >
            <PageHeader
              title="应用外壳预览"
              description="导航和账户入口由宿主传入。"
            />
            <Button onClick={() => setShellOpen(false)}>关闭预览</Button>
          </AppShell>
        </div>
      )}
    </>
  );
}
