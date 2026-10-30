import { useState } from "react";
import { AccountSettings } from "@selfui/account";
import type { DemoPage } from "../navigation";
import { ApplicationCollectionNav } from "./ApplicationCollectionNav";

export default function AccountPage({
  onNavigate,
}: {
  onNavigate: (page: DemoPage) => void;
}) {
  const [loggingOut, setLoggingOut] = useState(false);
  return (
    <>
      <ApplicationCollectionNav current="account" onNavigate={onNavigate} />
      <AccountSettings
        identity={{
          name: "Example User",
          username: "example",
          email: "user@example.test",
          role: "成员",
          authMethod: "password",
        }}
        password={{
          enabled: true,
          canChange: true,
          hint: "至少 8 位字符",
          validate: (value) =>
            value.length < 8 ? "密码至少需要 8 位字符" : undefined,
          onSubmit: async () => {},
        }}
        oauth={{
          enabled: true,
          bound: false,
          onBind: async () => {},
        }}
        loggingOut={loggingOut}
        onLogout={async () => {
          setLoggingOut(true);
          window.setTimeout(() => setLoggingOut(false), 700);
        }}
      />
    </>
  );
}
