import { useState } from "react";
import { Button, Field, Input, useCollapseMotion } from "@selfui/core";
import {
  AuthDivider,
  AuthError,
  AuthLayout,
  PasswordInput,
} from "@selfui/auth";

export default function AuthPage() {
  const [error, setError] = useState(false);
  const errorMotion = useCollapseMotion(error);
  return (
    <AuthLayout
      name="Example"
      logo="/favicon.svg"
      title="登录 Example"
      description="本地演示，不创建真实会话或发起认证请求。"
    >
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
      {errorMotion.mounted && (
        <div
          ref={errorMotion.ref}
          className="ui-collapse-motion"
          data-open={errorMotion.open ? "true" : "false"}
          aria-hidden={errorMotion.open ? undefined : true}
          inert={errorMotion.open ? undefined : true}
          onTransitionEnd={errorMotion.onTransitionEnd}
        >
          <div className="ui-collapse-motion-inner">
            <AuthError
              message="身份服务暂不可用，可重试或使用本地密码。"
              onRetry={() => setError(false)}
              onPasswordLogin={() => setError(false)}
            />
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
