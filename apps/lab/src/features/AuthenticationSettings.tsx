import { useState } from "react";
import { PageHeader, useToast } from "@selfui/core";
import {
  AuthenticationSettings,
  type AuthenticationSettingsView,
} from "@selfui/auth";
import type { DemoPage } from "../navigation";
import { ApplicationCollectionNav } from "./ApplicationCollectionNav";

const authenticationView: AuthenticationSettingsView = {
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
  updatedAt: new Date().toISOString(),
  hasClientSecret: true,
  passwordRecoveryEnabled: true,
  persistent: false,
};

export default function AuthenticationSettingsPage({
  onNavigate,
}: {
  onNavigate: (page: DemoPage) => void;
}) {
  const toast = useToast();
  const [view, setView] = useState(authenticationView);
  return (
    <>
      <ApplicationCollectionNav current="settings" onNavigate={onNavigate} />
      <PageHeader
        eyebrow="AUTH SETTINGS"
        title="统一认证配置"
        description="组件只接收加载、保存和连接测试回调，不持有身份服务会话。"
      />
      <AuthenticationSettings
        actions={{
          load: async () => view,
          save: async (input) => {
            const next: AuthenticationSettingsView = {
              ...view,
              ...input,
              version: view.version + 1,
              hasClientSecret:
                view.hasClientSecret || Boolean(input.clientSecret),
              passwordRecoveryEnabled: view.passwordRecoveryEnabled,
              persistent: view.persistent,
            };
            setView(next);
            toast("示例认证设置已保存");
            return next;
          },
          test: async (config) => ({
            issuer: new URL(config.wellKnownUrl).origin,
            avatarSupported: true,
            ssoSupported: true,
            message: "连接验证成功（合成结果）",
          }),
        }}
      />
    </>
  );
}
