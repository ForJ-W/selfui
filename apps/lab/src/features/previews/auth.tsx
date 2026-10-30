import { useState } from "react";
import {
  Button,
  Field,
  Input,
  ScrollArea,
  useFieldId,
  useToast,
} from "@selfui/core";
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
  previewBoolean,
  previewString,
  type PreviewValues,
} from "./playground";

const initialAuthentication: AuthenticationSettingsView = {
  enabled: true,
  ssoEnabled: true,
  wellKnownUrl:
    "https://identity.example.test/.well-known/openid-configuration",
  clientId: "selfui-lab",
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
  updatedAt: "2026-10-29T00:00:00.000Z",
  hasClientSecret: true,
  passwordRecoveryEnabled: true,
  persistent: false,
};

const authenticationActions: AuthenticationSettingsActions = {
  load: async () => initialAuthentication,
  save: async (value) => ({
    ...value,
    hasClientSecret:
      initialAuthentication.hasClientSecret || !!value.clientSecret,
    passwordRecoveryEnabled: true,
    persistent: false,
    version: value.version + 1,
    updatedAt: new Date().toISOString(),
  }),
  test: async (value) => ({
    issuer: new URL(value.wellKnownUrl).origin,
    avatarSupported: true,
    ssoSupported: true,
    message: "连接验证成功（合成结果）",
  }),
};

export function AuthPreview({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const [progress, setProgress] = useState(false);
  const [error, setError] = useState(false);
  const passwordId = useFieldId("auth-password");
  const toast = useToast();

  switch (id) {
    case "auth-layout":
      return (
        <div className="docs-preview-auth-stage">
          <AuthLayout
            name={previewString(values, "name", "Example")}
            logo={previewString(values, "logo", "/favicon.svg")}
            title={previewString(values, "title", "登录 Example")}
          >
            <Field label="用户名" htmlFor="docs-auth-name">
              <Input id="docs-auth-name" autoComplete="username" />
            </Field>
            <Field label="密码" htmlFor={passwordId}>
              <PasswordInput id={passwordId} autoComplete="current-password" />
            </Field>
            <Button type="submit" variant="primary">
              登录
            </Button>
          </AuthLayout>
        </div>
      );
    case "auth-divider":
      return (
        <div className="docs-preview-form">
          <Button variant="primary">
            {previewString(values, "passwordLabel", "使用密码登录")}
          </Button>
          <AuthDivider />
          <Button>{previewString(values, "ssoLabel", "使用单点登录")}</Button>
        </div>
      );
    case "password-input":
      return (
        <div className="docs-preview-form">
          <Field
            label="密码"
            htmlFor={passwordId}
            hint="点击右侧按钮显示或隐藏输入内容"
          >
            <PasswordInput
              id={passwordId}
              autoComplete="current-password"
              defaultValue="SelfUI-demo"
              visibilityLabel={previewString(values, "visibilityLabel", "密码")}
              placeholder={previewString(values, "placeholder", "输入密码")}
              disabled={previewBoolean(values, "disabled")}
            />
          </Field>
        </div>
      );
    case "auth-progress":
      return (
        <div className="docs-preview-form">
          <AuthProgress
            label={previewString(values, "label", "正在连接身份服务")}
            onLocal={
              previewBoolean(values, "showLocal", true)
                ? () => setProgress(false)
                : undefined
            }
          />
          <Button size="small" onClick={() => setProgress(!progress)}>
            {progress ? "正在连接…" : "重新展示进度"}
          </Button>
        </div>
      );
    case "auth-error":
      return (
        <div className="docs-preview-demo">
          <AuthError
            message={previewString(
              values,
              "message",
              "身份服务暂不可用，请重试。",
            )}
            onRetry={() => setError(false)}
            onPasswordLogin={
              previewBoolean(values, "showPassword", true)
                ? () => toast("已切换到密码登录示例")
                : undefined
            }
          />
          <Button size="small" onClick={() => setError(!error)}>
            切换错误状态
          </Button>
        </div>
      );
    case "authentication-settings": {
      const enabled = previewBoolean(values, "enabled", true);
      const ssoEnabled = previewBoolean(values, "ssoEnabled", true);
      const passwordRecoveryEnabled = previewBoolean(
        values,
        "passwordRecovery",
        true,
      );
      const actions: AuthenticationSettingsActions = {
        ...authenticationActions,
        load: async () => ({
          ...initialAuthentication,
          enabled,
          ssoEnabled,
          passwordRecoveryEnabled,
        }),
      };
      return (
        <ScrollArea className="docs-preview-settings-stage" axis="both">
          <AuthenticationSettings
            key={`${enabled}-${ssoEnabled}-${passwordRecoveryEnabled}`}
            actions={actions}
          />
        </ScrollArea>
      );
    }
    default:
      return null;
  }
}
