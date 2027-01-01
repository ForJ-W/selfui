# 通用工具 (`@selfui/utils`)

> Package: `@selfui/utils@1.2.1` · Capabilities: 4 (0 components, 4 hooks/utilities) · Exports: `@selfui/utils`, `@selfui/utils/ui-policy`, `@selfui/utils/vite-local`

不依赖 React 的确定性格式化与校验函数。

## Policy & Adoption Tooling (`@selfui/utils/ui-policy`)

`@selfui/utils/ui-policy` is Node-only development tooling (never imported in browser bundles). It exports `auditUI`, `auditApplicationReuse`, `auditCanonicalComposition`, and `verifyUIInstallation`.

## Capability Index

| Name | ID | Kind | Summary | Import |
| --- | --- | --- | --- | --- |
| formatBytes | `format-bytes` | `utility` | 把字节数格式化为二进制容量单位。 | `import { formatBytes } from "@selfui/utils";` |
| formatDate | `format-date` | `utility` | 带安全回退和自定义格式的日期格式化。 | `import { formatDate } from "@selfui/utils";` |
| parseHttpUrl | `parse-http-url` | `utility` | 只接受无凭据的 HTTP(S) URL。 | `import { parseHttpUrl } from "@selfui/utils";` |
| getErrorMessage | `get-error-message` | `utility` | 把未知错误收敛成可读消息。 | `import { getErrorMessage } from "@selfui/utils";` |

## Capabilities

### formatBytes (`format-bytes`)

ID: `format-bytes` · Kind: `utility` · Package: `@selfui/utils` · Docs: https://selfui.shenmo.club/#/public/tools/format-bytes

把字节数格式化为二进制容量单位。

使用 1024 进制并支持 locale；负数、非有限数返回破折号。

#### Import

```tsx
import { formatBytes } from "@selfui/utils";
```

#### Usage

```tsx
formatBytes(1572864, "zh-CN"); // 1.5 MiB
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `number` | - | Yes | 字节数。 |
| `locale` | `Intl.LocalesArgument` | - | No | 数字地区格式。 |

#### Notes

- 输出 B、KiB、MiB、GiB、TiB 二进制单位。
- 非有效输入不会抛错。

### formatDate (`format-date`)

ID: `format-date` · Kind: `utility` · Package: `@selfui/utils` · Docs: https://selfui.shenmo.club/#/public/tools/format-date

带安全回退和自定义格式的日期格式化。

支持 Intl.DateTimeFormat 选项、locale 和空值回退；对 0001 年哨兵值返回 fallback。

#### Import

```tsx
import { formatDate } from "@selfui/utils";
```

#### Usage

```tsx
formatDate("2026-10-28T10:30:00Z", {
  locale: "zh-CN",
  timeZone: "Asia/Shanghai",
});
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string \| number \| Date \| null` | - | No | 待格式化值。 |
| `options.locale` | `Intl.LocalesArgument` | - | No | 地区。 |
| `options.fallback` | `string` | `"—"` | No | 空值或无效值。 |
| `options.*` | `Intl.DateTimeFormatOptions` | - | No | 其他日期选项。 |

#### Notes

- 默认显示月、日、时、分。
- 时区必须显式传入，才能获得确定输出。

### parseHttpUrl (`parse-http-url`)

ID: `parse-http-url` · Kind: `utility` · Package: `@selfui/utils` · Docs: https://selfui.shenmo.club/#/public/tools/parse-http-url

只接受无凭据的 HTTP(S) URL。

解析成功且协议为 http/https、没有 username/password 时返回规范化 href，否则 undefined。

#### Import

```tsx
import { parseHttpUrl } from "@selfui/utils";
```

#### Usage

```tsx
parseHttpUrl("https://example.com/docs"); // https://example.com/docs
parseHttpUrl("javascript:alert(1)"); // undefined
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | - | Yes | 待校验 URL。 |

#### Notes

- 不要用此函数宣称已对目标服务做过安全校验。
- 拒绝用户凭据和内联敏感信息。

### getErrorMessage (`get-error-message`)

ID: `get-error-message` · Kind: `utility` · Package: `@selfui/utils` · Docs: https://selfui.shenmo.club/#/public/tools/get-error-message

把未知错误收敛成可读消息。

Error 且有 message 时返回消息，否则使用调用方提供的 fallback。

#### Import

```tsx
import { getErrorMessage } from "@selfui/utils";
```

#### Usage

```tsx
try {
  await save();
} catch (error) {
  setError(getErrorMessage(error));
}
```

#### API

| Prop / Parameter | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `error` | `unknown` | - | Yes | 捕获到的未知错误。 |
| `fallback` | `string` | `"操作失败，请重试。"` | No | 无可用消息时的回退。 |

#### Notes

- 不会读取堆栈或向用户暴露内部实现。
- 调用方仍负责日志与错误分类。
