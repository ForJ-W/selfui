import { useState } from "react";
import { Badge, Field, Input, useFieldId } from "@selfui/core";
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
      : id === "format-date"
        ? "2026-10-01T18:30"
        : id === "parse-http-url"
          ? "https://example.test"
          : "网络连接超时",
  );
  const fieldId = useFieldId(`catalog-${id}`);
  const label =
    id === "format-bytes"
      ? "字节数"
      : id === "format-date"
        ? "日期时间"
        : id === "parse-http-url"
          ? "网址"
          : "错误消息";
  const parsed = id === "parse-http-url" ? parseHttpUrl(value) : undefined;
  const result =
    id === "format-bytes"
      ? formatBytes(Number(value), "zh-CN")
      : id === "format-date"
        ? formatDate(value, { locale: "zh-CN", timeZone: "Asia/Shanghai" })
        : id === "parse-http-url"
          ? (parsed ?? "请输入有效的 HTTP(S) 网址")
          : getErrorMessage(new Error(value || "示例错误"));
  return (
    <div className="catalog-stack">
      <Field label={label} htmlFor={fieldId}>
        <Input
          id={fieldId}
          // A native date field would open a browser popover over the card;
          // this demo is about formatting, not about picking a day.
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
