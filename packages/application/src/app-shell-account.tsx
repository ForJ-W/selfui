import type { KeyboardEvent, MouseEventHandler, ReactNode } from "react";
import {
  ActionMenu,
  Avatar,
  Badge,
  Button,
  cn,
  type ActionMenuItem,
} from "@selfui/core";
import {
  ChevronDown,
  ChevronsUpDown,
  LoaderCircle,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from "lucide-react";

export type AppShellAccount = {
  href: string;
  label?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type AppShellThemeMode = "system" | "light" | "dark";

export type AppShellThemeControl = {
  mode: AppShellThemeMode;
  onModeChange: (mode: AppShellThemeMode) => void;
  label?: string;
  modes?: readonly AppShellThemeMode[];
};

export type AppShellAccountPanelProps = {
  user?: string;
  userMeta?: string;
  userRole?: string;
  avatar?: string;
  accountLink?: AppShellAccount;
  currentHref?: string;
  accountItems?: readonly ActionMenuItem[];
  theme?: AppShellThemeControl;
  accountActions?: ReactNode;
  variant?: "sidebar" | "compact" | "rail";
  menuSide?: "top" | "bottom" | "right" | "left";
  menuAlign?: "start" | "center" | "end";
  menuModal?: boolean;
  menuClassName?: string;
  busy: boolean;
  error?: string;
  onNavigate?: () => void;
  onLogout?: () => Promise<void>;
};

const defaultThemeModes: readonly AppShellThemeMode[] = [
  "system",
  "light",
  "dark",
];

const themeMeta: Record<
  AppShellThemeMode,
  { label: string; icon: typeof Sun }
> = {
  system: { label: "跟随系统", icon: Monitor },
  light: { label: "浅色", icon: Sun },
  dark: { label: "深色", icon: Moon },
};

function ThemeSegmentedControl({
  theme,
  compact = false,
}: {
  theme: AppShellThemeControl;
  compact?: boolean;
}) {
  const modes = theme.modes?.length ? theme.modes : defaultThemeModes;
  const label = theme.label ?? "外观";
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const index = Math.max(0, modes.indexOf(theme.mode));
    const next = modes[(index + step + modes.length) % modes.length];
    theme.onModeChange(next);
    const buttons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[(index + step + modes.length) % modes.length]?.focus();
  };
  return (
    <div
      className={cn(
        "sf-account-theme-segmented",
        compact && "sf-account-theme-segmented-compact",
      )}
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      {modes.map((mode) => {
        const meta = themeMeta[mode];
        const Icon = meta.icon;
        const active = theme.mode === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={meta.label}
            title={meta.label}
            data-active={active ? "true" : undefined}
            className="sf-account-theme-option"
            onClick={(event) => {
              event.stopPropagation();
              theme.onModeChange(mode);
            }}
          >
            <Icon size={14} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

// Keep account presentation unified across sidebar, rail, header, and sheet footer.
// High-risk / low-frequency actions (logout) and theme switching live inside one menu.
export function AppShellAccountPanel({
  user,
  userMeta,
  userRole,
  avatar,
  accountLink,
  currentHref,
  accountItems,
  theme,
  accountActions,
  variant = "sidebar",
  menuSide,
  menuAlign,
  menuModal = false,
  menuClassName,
  busy,
  error,
  onNavigate,
  onLogout,
}: AppShellAccountPanelProps) {
  const displayName = user?.trim() ?? "";
  const hasUser = Boolean(displayName);
  const hasCustomItems = Boolean(accountItems?.length);
  const hasMenuActions = Boolean(
    accountLink || onLogout || theme || hasCustomItems,
  );
  const hasUtility = Boolean(theme || accountActions || onLogout);
  if (!hasUser && !hasUtility && !error) return null;

  const isAccountCurrent = Boolean(
    accountLink && currentHref && currentHref === accountLink.href,
  );
  const resolvedSide =
    menuSide ??
    (variant === "compact" ? "bottom" : variant === "rail" ? "right" : "top");
  const resolvedAlign =
    menuAlign ??
    (variant === "compact" ? "end" : variant === "rail" ? "end" : "start");
  const displayMeta = userMeta?.trim() || undefined;
  const displayRole = userRole?.trim() || undefined;

  const menuItems: ActionMenuItem[] = [];
  if (hasUser) {
    menuItems.push({
      kind: "custom",
      className: "sf-account-menu-header",
      content: (
        <>
          <Avatar name={displayName} src={avatar} />
          <div className="sf-account-menu-identity">
            <strong title={displayName}>{displayName}</strong>
            {displayMeta && <small title={displayMeta}>{displayMeta}</small>}
          </div>
          {displayRole && (
            <Badge size="small" className="sf-account-menu-role">
              {displayRole}
            </Badge>
          )}
        </>
      ),
    });

    if (theme) {
      menuItems.push({ kind: "separator" });
      menuItems.push({
        kind: "custom",
        className: "sf-account-menu-theme",
        content: (
          <div className="sf-account-theme-row">
            <span className="sf-account-theme-label">
              {theme.label ?? "外观"}
            </span>
            <ThemeSegmentedControl theme={theme} />
          </div>
        ),
      });
    }

    if (accountLink || hasCustomItems) {
      menuItems.push({ kind: "separator" });
      if (accountLink) {
        menuItems.push({
          label: accountLink.label ?? "账户设置",
          icon: <UserRound aria-hidden="true" />,
          href: accountLink.href,
          current: isAccountCurrent,
          onClick: accountLink.onClick,
          onSelect: () => onNavigate?.(),
        });
      }
      if (accountItems?.length) {
        menuItems.push(...accountItems);
      }
    }

    if (onLogout) {
      menuItems.push({ kind: "separator" });
      menuItems.push({
        label: busy ? "正在退出…" : "退出登录",
        icon: busy ? (
          <LoaderCircle className="ui-spin" aria-hidden="true" />
        ) : (
          <LogOut aria-hidden="true" />
        ),
        danger: true,
        disabled: busy,
        onSelect: () => {
          void onLogout();
        },
      });
    }
  }

  const triggerLabel = busy
    ? `${displayName}，正在退出`
    : `${displayName}，账户菜单`;
  const railTitle = displayMeta
    ? `${displayName} · ${displayMeta}`
    : displayName;
  const TrailingIcon = busy
    ? LoaderCircle
    : variant === "compact"
      ? ChevronDown
      : ChevronsUpDown;

  const triggerNode =
    variant === "rail" ? (
      <Avatar name={displayName} src={avatar} />
    ) : variant === "compact" ? (
      <>
        <Avatar name={displayName} src={avatar} size="small" />
        <span className="sf-account-name" title={displayName}>
          {displayName}
        </span>
        <TrailingIcon
          className={cn("sf-account-chevron", busy && "ui-spin")}
          aria-hidden="true"
        />
      </>
    ) : (
      <>
        <Avatar name={displayName} src={avatar} />
        <span className="sf-account-copy">
          <span className="sf-account-name" title={displayName}>
            {displayName}
          </span>
          {displayMeta && (
            <span className="sf-account-meta" title={displayMeta}>
              {displayMeta}
            </span>
          )}
        </span>
        <TrailingIcon
          className={cn("sf-account-chevron", busy && "ui-spin")}
          aria-hidden="true"
        />
      </>
    );

  return (
    <div className={cn("sf-account", `sf-account-${variant}`)}>
      {(hasUser || hasUtility) && (
        <div className="sf-account-row">
          {hasUser ? (
            hasMenuActions ? (
              <ActionMenu
                label={triggerLabel}
                trigger={triggerNode}
                triggerProps={{
                  variant: "ghost",
                  size: variant === "rail" ? "icon" : "default",
                  title: variant === "rail" ? railTitle : displayName,
                  className: cn(
                    "sf-account-trigger",
                    variant === "compact" && "sf-account-trigger-compact",
                    variant === "rail" && "sf-account-trigger-rail",
                  ),
                  "data-variant": variant,
                  "data-current": isAccountCurrent ? "true" : undefined,
                  "data-busy": busy ? "true" : undefined,
                }}
                items={menuItems}
                side={resolvedSide}
                align={resolvedAlign}
                sideOffset={8}
                modal={menuModal}
                contentClassName={cn("sf-account-menu", menuClassName)}
              />
            ) : (
              <span
                className={cn(
                  "sf-account-identity",
                  variant === "rail" && "sf-account-identity-rail",
                )}
              >
                <Avatar name={displayName} src={avatar} />
                {variant !== "rail" && (
                  <span className="sf-account-copy">
                    <span className="sf-account-name" title={displayName}>
                      {displayName}
                    </span>
                    {displayMeta && (
                      <span className="sf-account-meta" title={displayMeta}>
                        {displayMeta}
                      </span>
                    )}
                  </span>
                )}
              </span>
            )
          ) : (
            <div className="sf-account-utility">
              {theme && <ThemeSegmentedControl theme={theme} compact />}
              {onLogout && (
                <Button
                  variant="ghost"
                  size={variant === "rail" ? "icon" : "small"}
                  className="sf-account-standalone-logout"
                  aria-label="退出登录"
                  title="退出登录"
                  busy={busy}
                  onClick={() => void onLogout()}
                >
                  <LogOut aria-hidden="true" />
                  {variant !== "rail" && "退出登录"}
                </Button>
              )}
            </div>
          )}
          {accountActions && variant !== "rail" && (
            <div className="sf-account-actions">{accountActions}</div>
          )}
        </div>
      )}
      {error && (
        <p className="sf-account-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
