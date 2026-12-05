export function formatBytes(value: number, locale?: Intl.LocalesArgument) {
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value < 1024) return `${value.toLocaleString(locale)} B`;
  const unit = Math.min(Math.floor(Math.log(value) / Math.log(1024)), 4);
  const amount = value / 1024 ** unit;
  return `${amount.toLocaleString(locale, {
    maximumFractionDigits: 1,
  })} ${["B", "KiB", "MiB", "GiB", "TiB"][unit]}`;
}

export type FormatDateOptions = Intl.DateTimeFormatOptions & {
  locale?: Intl.LocalesArgument;
  fallback?: string;
};

const defaultDateOptions: Intl.DateTimeFormatOptions = {
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
};

export function formatDate(
  value?: string | number | Date | null,
  options: FormatDateOptions = {},
) {
  const { locale, fallback = "—", ...dateOptions } = options;
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "string" && value.startsWith("0001-")) return fallback;
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return new Intl.DateTimeFormat(locale, {
    ...defaultDateOptions,
    ...dateOptions,
  }).format(parsed);
}

export function parseHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export function getErrorMessage(
  error: unknown,
  fallback = "操作失败，请重试。",
) {
  return error instanceof Error && error.message ? error.message : fallback;
}
