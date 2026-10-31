import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  Input,
  useFieldId,
  useToast,
} from "@selfui/core";
import {
  AppShell,
  ErrorBoundary,
  FormDialog,
  LoadState,
  SecretDialog,
} from "@selfui/application";
import {
  AuthDivider,
  AuthError,
  AuthLayout,
  AuthProgress,
  AuthenticationSettings,
  PasswordInput,
  type AuthenticationSettingsActions,
  type AuthenticationSettingsView,
} from "@selfui/auth";
import {
  AccountOAuthDialog,
  AccountPasswordDialog,
  AccountSettings,
  accountAccessLabel,
} from "@selfui/account";
import { LayoutDashboard, Users } from "lucide-react";

const initialAuthentication: AuthenticationSettingsView = {
  enabled: true,
  ssoEnabled: true,
  wellKnownUrl:
    "https://identity.example.test/.well-known/openid-configuration",
  clientId: "selfui-demo",
  redirectUrl: "https://app.example.test/auth/callback",
  clientAuth: "post",
  scopes: "openid profile email",
  pkceMethod: "s256",
  userIdField: "sub",
  usernameField: "preferred_username",
  displayNameField: "name",
  emailField: "email",
  sessionTimeoutSeconds: 604800,
  version: 1,
  updatedAt: "2026-10-01T00:00:00Z",
  hasClientSecret: false,
  passwordRecoveryEnabled: true,
  persistent: false,
};
// Every action is synthetic and in-memory; never connect a gallery demo to an API.
const authenticationActions: AuthenticationSettingsActions = {
  load: async () => ({ ...initialAuthentication }),
  save: async (value) => ({
    ...value,
    version: value.version + 1,
    hasClientSecret: !!value.clientSecret,
    passwordRecoveryEnabled: true,
    persistent: false,
    updatedAt: new Date().toISOString(),
  }),
  test: async () => ({
    issuer: "https://identity.example.test",
    avatarSupported: true,
    ssoSupported: true,
    message: "本地演示：连接验证成功",
  }),
};

function BoundaryContent({ fail }: { fail: boolean }) {
  if (fail) throw new Error("本地 ErrorBoundary 演示");
  return <Badge tone="success">页面内容正常</Badge>;
}

export function CatalogApplicationPreview({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [page, setPage] = useState("overview");
  const fieldId = useFieldId(`catalog-${id}`);
  const toast = useToast();
  const notify = (message: string) => async () => {
    toast(message);
  };

  switch (id) {
    case "app-shell":
      return (
        <div className="catalog-shell">
          <AppShell
            brand="SelfUI"
            logo="/favicon.svg"
            homeHref="#/docs"
            user="Alex"
            onLogout={notify("本地演示：已退出")}
            links={[
              {
                href: "#/catalog-overview",
                label: "概览",
                current: page === "overview",
                icon: <LayoutDashboard aria-hidden="true" />,
                onClick: (event) => {
                  event.preventDefault();
                  setPage("overview");
                },
              },
              {
                href: "#/catalog-members",
                label: "成员",
                current: page === "members",
                icon: <Users aria-hidden="true" />,
                onClick: (event) => {
                  event.preventDefault();
                  setPage("members");
                },
              },
            ]}
          >
            <div className="catalog-stack">
              <h3>{page === "overview" ? "工作区概览" : "工作区成员"}</h3>
              <p className="catalog-note">
                {page === "overview"
                  ? "点击侧栏，体验应用内的导航切换。"
                  : "当前共有 3 位协作者。"}
              </p>
              <Card
                title={page === "overview" ? "设计系统" : "Alex Chen"}
                status={
                  <Badge tone="success">
                    {page === "overview" ? "运行中" : "管理员"}
                  </Badge>
                }
              />
            </div>
          </AppShell>
        </div>
      );
    case "form-dialog":
      return (
        <>
          <Button variant="primary" onClick={() => setOpen(true)}>
            创建项目
          </Button>
          {open && (
            <FormDialog
              title="创建示例项目"
              description="仅在本地演示，不会提交到服务器。"
              fields={[
                {
                  name: "name",
                  label: "项目名称",
                  required: true,
                  placeholder: "我的项目",
                },
              ]}
              onClose={() => setOpen(false)}
              onSubmit={async (values) => {
                setOpen(false);
                toast(`已创建 ${values.name}`);
              }}
            />
          )}
        </>
      );
    case "secret-dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>查看示例密钥</Button>
          {open && (
            <SecretDialog
              title="本地演示密钥"
              value="demo-only-not-a-real-secret"
              onClose={() => setOpen(false)}
            />
          )}
        </>
      );
    case "load-state":
      return (
        <div className="catalog-stack">
          <LoadState
            query={{
              isPending: false,
              isError: !done,
              error: new Error("本地加载演示"),
              refetch: () => setDone(true),
            }}
          >
            <Badge tone="success">示例数据已加载</Badge>
          </LoadState>
          {done && (
            <Button size="small" onClick={() => setDone(false)}>
              重新演示
            </Button>
          )}
        </div>
      );
    case "error-boundary":
      return (
        <div className="catalog-stack">
          <ErrorBoundary>
            <BoundaryContent fail={done} />
            <Button size="small" onClick={() => setDone(true)}>
              模拟渲染错误
            </Button>
          </ErrorBoundary>
        </div>
      );
    case "auth-layout":
      return (
        <AuthLayout
          id={`${fieldId}-layout`}
          className="catalog-login"
          name="SelfUI"
          logo="/favicon.svg"
          title="欢迎回来"
          plain
        >
          <form
            className="catalog-stack"
            onSubmit={(event) => {
              event.preventDefault();
              toast("本地演示：登录成功");
            }}
          >
            <Field label="用户名" htmlFor={fieldId}>
              <Input id={fieldId} defaultValue="demo-user" autoComplete="off" />
            </Field>
            <Button variant="primary" type="submit">
              登录体验
            </Button>
          </form>
        </AuthLayout>
      );
    case "auth-divider":
      return (
        <div className="catalog-stack">
          <Button onClick={() => toast("已选择密码登录")}>密码登录</Button>
          <AuthDivider />
          <Button onClick={() => toast("已选择单点登录")}>单点登录</Button>
        </div>
      );
    case "password-input":
      return (
        <PasswordInput
          aria-label="示例密码"
          defaultValue="SelfUI-demo"
          autoComplete="off"
        />
      );
    case "auth-progress":
      return done ? (
        <Button onClick={() => setDone(false)}>重新连接</Button>
      ) : (
        <AuthProgress
          label="正在连接身份服务"
          onLocal={() => {
            setDone(true);
            toast("已切换到本地密码登录");
          }}
        />
      );
    case "auth-error":
      return done ? (
        <div className="catalog-stack">
          <Badge tone="success">连接已恢复</Badge>
          <Button onClick={() => setDone(false)}>重新演示</Button>
        </div>
      ) : (
        <AuthError
          message="示例身份服务暂不可用。"
          onRetry={() => setDone(true)}
        />
      );
    case "authentication-settings":
      return (
        <>
          <Card
            title="单点登录"
            description="OpenID Connect"
            status={<Badge tone="success">已启用</Badge>}
            footer={<Button onClick={() => setOpen(true)}>配置身份服务</Button>}
          />
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title="认证设置示例"
            description="所有保存和连接验证都只在本地模拟。"
            className="catalog-settings-dialog"
          >
            {open && <AuthenticationSettings actions={authenticationActions} />}
          </Dialog>
        </>
      );
    case "account-settings":
      return (
        <div className="catalog-account">
          <AccountSettings
            identity={{ name: "Alex Chen", username: "alex", role: "成员" }}
            password={{
              enabled: true,
              canChange: true,
              hint: "示例密码至少 8 位",
              validate: (value) =>
                value.length < 8 ? "至少输入 8 位" : undefined,
              onSubmit: notify("本地演示：示例密码已更新"),
            }}
            loggingOut={false}
            onLogout={notify("本地演示：退出完成")}
          />
        </div>
      );
    case "account-password-dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>修改示例密码</Button>
          {open && (
            <AccountPasswordDialog
              hint="仅演示校验，不修改真实密码。"
              validate={(value) =>
                value.length < 8 ? "至少输入 8 位" : undefined
              }
              onClose={() => setOpen(false)}
              onSubmit={async () => {
                setOpen(false);
                toast("本地演示：示例密码已保存");
              }}
            />
          )}
        </>
      );
    case "account-oauth-dialog":
      return (
        <>
          <Button onClick={() => setOpen(true)}>
            {done ? "再次体验绑定" : "绑定示例账户"}
          </Button>
          {open && (
            <AccountOAuthDialog
              kind="bind"
              onClose={() => setOpen(false)}
              onSubmit={async () => {
                setOpen(false);
                setDone(true);
                toast("本地演示：已绑定");
              }}
            />
          )}
        </>
      );
    case "account-access-label":
      return (
        <div className="catalog-stack">
          <Button onClick={() => setDone(!done)}>切换登录方式</Button>
          <output className="catalog-note">
            {accountAccessLabel(done ? "oauth" : "password")}
          </output>
        </div>
      );
    default:
      return null;
  }
}
