# SelfUI Getting Started & Package Architecture

> Version: `1.2.1` · Website: https://selfui.shenmo.club/ · Registry: https://for.shenmo.club/api/packages/pub/npm/

SelfUI is a product-neutral, multi-renderer UI design system. Web uses React DOM (`react` / `react-dom` `^19.0.0`); Windows, macOS, iOS, and Android use their native platform UI toolkits driven by shared contracts in `native/contracts/`.

## Installation

Configure the scoped public Forgejo npm registry in your consumer `.npmrc` (no download token required):

```ini
@selfui:registry=https://for.shenmo.club/api/packages/pub/npm/
```

Install exact stable versions from the official registry. Local `file:`, `link:`, `workspace:`, Git/URL, archive, vendor, and prerelease dependencies are forbidden in consumer repositories:

```bash
npm install --save-exact @selfui/core@1.2.1 @selfui/utils@1.2.1
# Install additional layers as needed:
npm install --save-exact @selfui/application@1.2.1 @selfui/auth@1.2.1 @selfui/account@1.2.1
```

## Importing Components and Styles

Import package stylesheets once at the application entry point:

```tsx
import "@selfui/core/styles.css";
import "@selfui/application/styles.css";
import "@selfui/auth/styles.css";
import "@selfui/account/styles.css";

import { Button, Field, Input, Pagination } from "@selfui/core";
import { formatBytes, parseHttpUrl } from "@selfui/utils";
import { AppShell } from "@selfui/application";
import { AuthLayout } from "@selfui/auth";
import { AccountSettings } from "@selfui/account";
```

- `@selfui/utils` has zero React dependency.
- `@selfui/core`, `@selfui/application`, `@selfui/auth`, and `@selfui/account` declare `react` and `react-dom` (`^19.0.0`) as peer dependencies.
- `@selfui/auth/boot` provides build-time critical HTML/CSS bootstrap helpers (`selfuiBoot()`, `renderSelfUIBoot()`).
- `@selfui/utils/ui-policy` provides Node-only AST and installation policy checks (`auditUI`, `auditApplicationReuse`, `auditCanonicalComposition`, `verifyUIInstallation`).

## Packages & Exports

| Package | Version | Internal Dependencies | Exports | Description |
| --- | --- | --- | --- | --- |
| `@selfui/utils` | 1.2.1 | None | `@selfui/utils`, `@selfui/utils/ui-policy`, `@selfui/utils/vite-local` | Framework-neutral formatting and validation utilities for SelfUI packages. |
| `@selfui/core` | 1.2.1 | None | `@selfui/core`, `@selfui/core/styles.css`, `@selfui/core/embedded-scroll-area`, `@selfui/core/devtools`, `@selfui/core/devtools.css` | Product-neutral React UI primitives and interaction patterns. |
| `@selfui/application` | 1.2.1 | `@selfui/core`, `@selfui/utils` | `@selfui/application`, `@selfui/application/styles.css`, `@selfui/application/data-workspace.css` | Product-neutral application shell and structured dialog patterns. |
| `@selfui/auth` | 1.2.1 | `@selfui/core` | `@selfui/auth`, `@selfui/auth/styles.css`, `@selfui/auth/boot` | Presentational authentication and OIDC settings components. |
| `@selfui/account` | 1.2.1 | `@selfui/core` | `@selfui/account`, `@selfui/account/styles.css` | Presentational account management components. |

## Dependency & Ownership Rules

- **Strict one-way dependency graph**: `utils` and `core` have no internal dependencies; `application` may depend on `core` and `utils`; `auth` and `account` may depend on `core`. Lower layers never import upper layers.
- **Product neutrality**: UI packages and native renderers never contain product names, brand branches, API clients, permission matrices, routing policies, or authentication session runtimes.
- **Typography tokens**: `@selfui/core` exposes `--font-sans`, `--font-mono`, `--font-cjk`, `--weight-ui`, `--weight-label`, `--weight-strong`, and `--weight-heading`. Host apps load or override font assets via these tokens.
