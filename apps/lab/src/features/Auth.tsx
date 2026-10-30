import { useState } from "react";
import { Button, Field, Input } from "@selfui/core";
import {
  AuthDivider,
  AuthError,
  AuthLayout,
  PasswordInput,
} from "@selfui/auth";
import type { DemoPage } from "../navigation";
import { ApplicationCollectionNav } from "./ApplicationCollectionNav";

export default function AuthPage({
  onNavigate,
}: {
  onNavigate: (page: DemoPage) => void;
}) {
  const [error, setError] = useState(false);
  return (
    <div className="lab-auth-page">
      <ApplicationCollectionNav current="auth" onNavigate={onNavigate} />
      <header className="lab-page-intro">
        <div className="ui-eyebrow">AUTH PRESENTATION</div>
        <p>这里没有 OAuth 会话、重定向或本地存储逻辑；宿主负责认证运行时。</p>
      </header>
      <div className="lab-auth-stage">
        <AuthLayout name="Example" logo="/favicon.svg" title="登录 Example">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setError(false);
            }}
          >
            <Field label="用户名" htmlFor="lab-login-name">
              <Input id="lab-login-name" autoComplete="username" />
            </Field>
            <Field label="密码" htmlFor="lab-login-password">
              <PasswordInput
                id="lab-login-password"
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" variant="primary">
              登录
            </Button>
          </form>
          <AuthDivider />
          <Button variant="ghost" onClick={() => setError(!error)}>
            切换错误状态
          </Button>
          {error && (
            <AuthError
              message="身份服务暂不可用，可重试或使用本地密码。"
              onRetry={() => setError(false)}
              onPasswordLogin={() => setError(false)}
            />
          )}
        </AuthLayout>
      </div>
    </div>
  );
}
