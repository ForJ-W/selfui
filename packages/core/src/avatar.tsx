import { useState } from "react";
import type { ControlSize } from "./types";

// 仅接受安全的绝对地址、根路径和同主机 HTTP 开发地址。
export function avatarSource(value?: string): string | undefined {
  const source = value?.trim();
  if (!source || source.length > 4096 || /[\\\s]/u.test(source)) return;
  if (source.startsWith("/") && !source.startsWith("//")) return source;
  try {
    const url = new URL(source);
    if (
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          typeof window !== "undefined" &&
          url.hostname === window.location.hostname)) &&
      url.hostname &&
      !url.username &&
      !url.password
    )
      return url.href;
  } catch {
    // An invalid picture value must not break the surrounding UI.
  }
}
function AvatarContent({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    // 不设置 anonymous，允许宿主按自己的策略携带同源会话。
    <img
      src={src}
      alt={`${name}的头像`}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setFailed(true)}
    />
  ) : (
    <span role="img" aria-label={`${name}的头像`}>
      {Array.from(name.trim())[0]?.toUpperCase() || "?"}
    </span>
  );
}
export function Avatar({
  src,
  name,
  className = "",
  size = "default",
}: {
  src?: string;
  name: string;
  size?: ControlSize;
  className?: string;
}) {
  const source = avatarSource(src);
  return (
    <span className={`ui-avatar ${className}`.trim()} data-size={size}>
      <AvatarContent key={source || "fallback"} src={source} name={name} />
    </span>
  );
}
