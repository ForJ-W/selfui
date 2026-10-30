export function BrandMark({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={[
        "selfui-mark",
        compact ? "selfui-mark--compact" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="selfui-mark-field" width="48" height="48" rx="13" />
      <path
        className="selfui-mark-path"
        d="M33.5 15H20.5C17.46 15 15 17.46 15 20.5C15 23.54 17.46 26 20.5 26H27.5C30.54 26 33 28.46 33 31.5C33 34.54 30.54 37 27.5 37H14.5"
      />
      <rect className="selfui-mark-node" x="31" y="12.5" width="5" height="5" rx="1.5" />
      <rect className="selfui-mark-node" x="12" y="34.5" width="5" height="5" rx="1.5" />
    </svg>
  );
}

export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`selfui-wordmark ${className}`.trim()}>
      Self<span>UI</span>
    </span>
  );
}
