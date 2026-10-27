import { useState } from "react";

// 本地头像仍通过项目自己的会话鉴权，跨端口开发环境只允许同主机 HTTP。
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
    // An invalid picture claim must not break the account page.
  }
}
function AvatarContent({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    // 不设置 anonymous：图片使用本项目 API 的正常会话 Cookie。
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
}: {
  src?: string;
  name: string;
  className?: string;
}) {
  const source = avatarSource(src);
  return (
    <span className={`ui-avatar ${className}`.trim()}>
      <AvatarContent key={source || "fallback"} src={source} name={name} />
    </span>
  );
}

// API 与 Web 可以是不同 origin，相对头像路径必须解析到 API 而不是前端站点。
export function projectAvatarSource(
  value: string | undefined,
  apiBase: string,
): string | undefined {
  if (!value) return undefined;
  if (/^\/(?:api\/)?auth\/avatar\/[a-f0-9]{64}\.png$/.test(value)) {
    try {
      const base = new URL(apiBase || window.location.origin);
      if (base.search || base.hash) return undefined;
      // 与 ApiClient 的 base + path 一致，保留反向代理配置的 API 路径前缀。
      base.pathname = base.pathname.replace(/\/$/, "") + value;
      return avatarSource(base.href);
    } catch {
      return undefined;
    }
  }
  return avatarSource(value);
}
