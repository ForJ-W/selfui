import { useState } from "react";
import { Button, Field, Input } from "@selfui/core";
import {
  AuthDivider,
  AuthError,
  AuthLayout,
  PasswordInput,
} from "@selfui/auth";

export default function AuthPage() {
  const [error, setError] = useState(false);
  return (
    <AuthLayout name="Example" logo="/favicon.svg" title="登录 Example">
      <p className="lab-sign-in-note">
        本地演示，不创建真实会话或发起认证请求。
      </p>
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
  );
}
