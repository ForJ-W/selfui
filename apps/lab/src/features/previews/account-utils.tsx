import { useState } from "react";
import {
  Badge,
  Button,
  KeyValue,
  useToast,
} from "@selfui/core";
import {
  AccountOAuthDialog,
  AccountPasswordDialog,
  AccountSettings,
  accountAccessLabel,
} from "@selfui/account";
import {
  formatBytes,
  formatDate,
  getErrorMessage,
  parseHttpUrl,
} from "@selfui/utils";
import {
  previewBoolean,
  previewNumber,
  previewString,
  type PreviewValues,
} from "./playground";

export function AccountPreview({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [oauthDialogKind, setOAuthDialogKind] = useState<"bind" | "unbind" | null>(
    null,
  );
  const [loggingOut, setLoggingOut] = useState(false);
  const toast = useToast();
  const selectedOAuthKind = previewString(values, "kind", "bind") as
    | "bind"
    | "unbind";
  const controlledAccessMethod = previewString(values, "method", "password");

  switch (id) {
    case "account-settings":
      return (
        <div className="docs-preview-account-stage">
          <AccountSettings
            identity={{
              name: previewString(values, "name", "Example User"),
              username: "example",
              email: previewString(values, "email", "user@example.test"),
              role: "成员",
              authMethod: "password",
            }}
            password={{
              enabled: true,
              canChange: previewBoolean(values, "canChangePassword", true),
              hint: "至少 8 位字符",
              validate: (value) =>
                value.length < 8 ? "密码至少需要 8 位字符" : undefined,
              onSubmit: async () => {
                await new Promise((resolve) => setTimeout(resolve, 400));
                toast("示例密码已更新");
              },
            }}
            oauth={{
              enabled: true,
              bound: previewBoolean(values, "oauthBound"),
              onBind: async () => toast("示例 OAuth 已绑定"),
            }}
            loggingOut={loggingOut}
            onLogout={async () => {
              setLoggingOut(true);
              window.setTimeout(() => {
                setLoggingOut(false);
                toast("示例退出完成");
              }, 600);
            }}
          />
        </div>
      );
    case "account-password-dialog":
      return (
        <div className="docs-preview-demo">
          <Button variant="primary" onClick={() => setPasswordOpen(true)}>
            打开修改密码
          </Button>
          {passwordOpen && (
            <AccountPasswordDialog
              hint={previewString(values, "hint", "至少 8 位字符")}
              validate={(value) =>
                value.length < previewNumber(values, "minLength", 8)
                  ? `密码至少需要 ${previewNumber(values, "minLength", 8)} 位字符`
                  : undefined
              }
              onSubmit={async () => {
                await new Promise((resolve) => setTimeout(resolve, 400));
                setPasswordOpen(false);
                toast("示例密码已更新");
              }}
              onClose={() => setPasswordOpen(false)}
            />
          )}
        </div>
      );
    case "account-oauth-dialog":
      return (
        <div className="docs-preview-demo">
          <Button
            variant={selectedOAuthKind === "unbind" ? "danger" : "primary"}
            onClick={() => setOAuthDialogKind(selectedOAuthKind)}
          >
            {selectedOAuthKind === "unbind" ? "打开解除绑定" : "打开绑定 OAuth"}
          </Button>
          {oauthDialogKind && (
            <AccountOAuthDialog
              kind={oauthDialogKind}
              onSubmit={async () => {
                await new Promise((resolve) => setTimeout(resolve, 400));
                setOAuthDialogKind(null);
                toast(
                  oauthDialogKind === "bind"
                    ? "示例绑定完成"
                    : "示例解绑完成",
                );
              }}
              onClose={() => setOAuthDialogKind(null)}
            />
          )}
        </div>
      );
    case "account-access-label":
      return (
        <div className="docs-preview-form">
          <KeyValue
            items={[
              { label: "当前输入", value: controlledAccessMethod },
              {
                label: "accountAccessLabel()",
                value: accountAccessLabel(controlledAccessMethod) ?? "undefined",
              },
              {
                label: "oauth",
                value: accountAccessLabel("oauth") ?? "undefined",
              },
              {
                label: "未知值",
                value: accountAccessLabel("unknown") ?? "undefined",
              },
            ]}
          />
        </div>
      );
    default:
      return null;
  }
}

export function UtilsPreview({
  id,
  values,
}: {
  id: string;
  values: PreviewValues;
}) {
  const bytes = String(previewNumber(values, "bytes", 1572864));
  const date = previewString(values, "date", "2026-10-28T10:30:00Z");
  const url = previewString(values, "url", "https://example.com/docs");
  const errorKind = previewString(values, "errorKind", "error") as
    | "error"
    | "unknown";
  const parsedError =
    errorKind === "error" ? new Error("示例服务不可用") : { code: 500 };
  const parsedUrl = parseHttpUrl(url);
  const fallback = previewString(values, "fallback", "无法完成操作");

  switch (id) {
    case "format-bytes":
      return (
        <div className="docs-preview-form">
          <KeyValue
            items={[
              { label: "输入", value: bytes },
              {
                label: "格式化结果",
                value: formatBytes(Number(bytes), "zh-CN"),
              },
              { label: "1.5 MiB", value: formatBytes(1572864, "zh-CN") },
              { label: "无效输入", value: formatBytes(Number.NaN) },
            ]}
          />
        </div>
      );
    case "format-date":
      return (
        <div className="docs-preview-form">
          <KeyValue
            items={[
              { label: "输入", value: date },
              {
                label: "Asia/Shanghai",
                value: formatDate(date, {
                  locale: "zh-CN",
                  timeZone: "Asia/Shanghai",
                }),
              },
              {
                label: "UTC",
                value: formatDate(date, {
                  locale: "zh-CN",
                  timeZone: "UTC",
                }),
              },
              { label: "空值", value: formatDate(null) },
            ]}
          />
        </div>
      );
    case "parse-http-url":
      return (
        <div className="docs-preview-form">
          <div className="docs-preview-row">
            <Badge tone={parsedUrl ? "success" : "danger"} dot>
              {parsedUrl ? "有效" : "无效"}
            </Badge>
            <code>{parsedUrl ?? "undefined"}</code>
          </div>
        </div>
      );
    case "get-error-message":
      return (
        <div className="docs-preview-form">
          <KeyValue
            items={[
              { label: "错误类型", value: errorKind },
              { label: "默认 fallback", value: getErrorMessage(parsedError) },
              {
                label: "自定义 fallback",
                value: getErrorMessage(parsedError, fallback),
              },
            ]}
          />
        </div>
      );
    default:
      return null;
  }
}
