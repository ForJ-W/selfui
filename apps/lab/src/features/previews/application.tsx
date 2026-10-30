import { useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  Field,
  Input,
  KeyValue,
  PageHeader,
  useToast,
} from "@selfui/core";
import {
  AppShell,
  ErrorBoundary,
  FormDialog,
  LoadState,
  SecretDialog,
} from "@selfui/application";
import { LayoutDashboard, Settings, Users } from "lucide-react";
import {
  previewBoolean,
  previewString,
  type PreviewValues,
} from "./playground";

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
    | "pending"
    | "error"
    | "ready";

  switch (id) {
    case "app-shell":
      return (
        <div className="docs-preview-appshell">
          <AppShell
            brand={previewString(values, "brand", "Example")}
            logo="/favicon.svg"
            homeHref="#/docs/app-shell"
            user={previewString(values, "user", "Example User")}
            links={[
              {
                href: "#/docs/app-shell",
                label: "概览",
                current: true,
                icon: <LayoutDashboard aria-hidden="true" />,
              },
              {
                href: "#/components",
                label: "成员",
                icon: <Users aria-hidden="true" />,
              },
              {
                href: "#/settings",
                label: "设置",
                icon: <Settings aria-hidden="true" />,
              },
            ]}
            currentHref="#/docs/app-shell"
            accountLink={
              previewBoolean(values, "showAccount", true)
                ? { href: "#/docs/account-settings", label: "账户设置" }
                : undefined
            }
            onLogout={async () => toast("示例退出完成")}
          >
            <PageHeader
              title="工作区概览"
              description="AppShell 只接收导航、账户和退出回调。"
            />
            <div className="docs-preview-app-grid">
              <article>
                <Badge tone="success" dot>
                  运行正常
                </Badge>
                <h3>应用内容</h3>
                <p>主体 children 仍由宿主页面提供。</p>
              </article>
              <KeyValue
                items={[
                  {
                    label: "当前用户",
                    value: previewString(values, "user", "Example User"),
                  },
                  { label: "导航状态", value: "概览" },
                ]}
              />
            </div>
          </AppShell>
        </div>
      );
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
              value={previewString(
                values,
                "value",
                "DEMO_ONLY_7J5H3K2M9Q",
              )}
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
