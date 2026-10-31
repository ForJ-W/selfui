import { useState } from "react";
import { Badge, DateField, Field, Input, useFieldId } from "@selfui/core";
import {
  formatBytes,
  formatDate,
  getErrorMessage,
  parseHttpUrl,
} from "@selfui/utils";

export function CatalogUtilityPreview({ id }: { id: string }) {
  const [value, setValue] = useState(
    id === "format-bytes"
      ? "1572864"
      : id === "parse-http-url"
        ? "https://example.test"
        : "网络连接超时",
  );
  const [day, setDay] = useState<Date | null>(new Date(2026, 9, 1));
  const fieldId = useFieldId(`catalog-${id}`);
  const label =
    id === "format-bytes"
      ? "字节数"
      : id === "parse-http-url"
        ? "网址"
        : "错误消息";
  const parsed = id === "parse-http-url" ? parseHttpUrl(value) : undefined;
  // The date helper's own card picks a real day through DateField, so the
  // example never depends on a browser date popover.
  if (id === "format-date")
    return (
      <div className="catalog-stack">
        <Field label="日期" htmlFor={fieldId}>
          <DateField id={fieldId} value={day} onValueChange={setDay} />
        </Field>
        <output
          className="catalog-result"
          aria-live="polite"
          aria-label="日期处理结果"
        >
          {formatDate(day, {
            locale: "zh-CN",
            timeZone: "Asia/Shanghai",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            // The helper defaults to date plus time; a calendar day has no
            // clock, so drop the two defaults instead of printing 00:00.
            hour: undefined,
            minute: undefined,
          })}
        </output>
      </div>
    );
  const result =
    id === "format-bytes"
      ? formatBytes(Number(value), "zh-CN")
      : id === "parse-http-url"
        ? (parsed ?? "请输入有效的 HTTP(S) 网址")
        : getErrorMessage(new Error(value || "示例错误"));
  return (
    <div className="catalog-stack">
      <Field label={label} htmlFor={fieldId}>
        <Input
          id={fieldId}
          type={id === "format-bytes" ? "number" : "text"}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </Field>
      <output
        className="catalog-result"
        aria-live="polite"
        aria-label={`${label}处理结果`}
      >
        {id === "parse-http-url" && (
          <Badge tone={parsed ? "success" : "warning"}>
            {parsed ? "有效" : "无效"}
          </Badge>
        )}
        <span>{result}</span>
      </output>
    </div>
  );
}
