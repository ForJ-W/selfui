import type { ReactNode } from "react";
import { Avatar, Button } from "@selfui/core";
import { LogOut, Settings } from "lucide-react";

export type AppShellAccount = {
  href: string;
  label?: string;
};

// Keep account presentation identical in the desktop sidebar and the sheet footer.
// The shell owns the async state; the host still owns logout and account actions.
export function AppShellAccountPanel({
  user,
  avatar,
  accountLink,
  currentHref,
  accountActions,
  busy,
  error,
  onNavigate,
  onLogout,
}: {
  user: string;
  avatar?: string;
  accountLink?: AppShellAccount;
  currentHref?: string;
  accountActions?: ReactNode;
  busy: boolean;
  error?: string;
  onNavigate?: () => void;
  onLogout: () => Promise<void>;
}) {
  const identity = (
    <>
      <Avatar name={user} src={avatar} />
      <span title={user}>{user}</span>
    </>
  );
  return (
    <div className="sf-account">
      <div className="sf-account-row">
        {accountLink ? (
          <a
            className="sf-account-identity"
            href={accountLink.href}
            aria-label={accountLink.label ?? "账户设置"}
            aria-current={currentHref === accountLink.href ? "page" : undefined}
            onClick={onNavigate}
          >
            {identity}
            <Settings aria-hidden="true" />
          </a>
        ) : (
          <span className="sf-account-identity">{identity}</span>
        )}
        <div className="sf-account-actions">
          {accountActions}
          <Button
            size="icon"
            variant="ghost"
            aria-label="退出登录"
            title="退出登录"
            busy={busy}
            onClick={onLogout}
          >
            <LogOut aria-hidden="true" />
          </Button>
        </div>
      </div>
      {error && (
        <p className="sf-account-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
