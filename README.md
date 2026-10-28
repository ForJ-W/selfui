# SelfUI

SelfUI 是一个产品中立的 React UI 组件库。仓库按组件职责和依赖方向拆成独立 npm 包；宿主项目负责 API、权限、路由、认证运行时和业务页面。

## 包结构

| 包                    | 职责                                       | 依赖方向        |
| --------------------- | ------------------------------------------ | --------------- |
| `@selfui/core`        | 基础组件、交互模式、设计 token 和 UI hooks | 无内部包依赖    |
| `@selfui/utils`       | 框架无关的格式化、URL 校验和错误摘要       | 无内部包依赖    |
| `@selfui/application` | 应用外壳、结构化表单和一次性敏感值弹层     | `core`、`utils` |
| `@selfui/auth`        | 产品中立的认证展示与 OIDC 设置界面         | `core`          |
| `@selfui/account`     | 产品中立的账户资料与安全操作界面           | `core`          |

依赖只能自下向上，例如 `application → core`。`core` 不允许依赖 `application`、`auth` 或 `account`。

认证包只包含展示、表单校验和回调接口，不包含 OAuth 客户端、会话刷新、路由恢复、localStorage/sessionStorage 或产品品牌逻辑。该运行时由宿主实现。

## 仓库结构

```text
selfui/
├─ packages/
│  ├─ core/
│  ├─ utils/
│  ├─ application/
│  ├─ auth/
│  └─ account/
├─ apps/lab/          # 中性组件预览与交互回归
├─ docs/
├─ scripts/           # 版本与包边界检查
└─ .onedev-buildspec.yml
```

## 本地开发

要求 Node.js >= 22.12.0。

```powershell
npm ci
npm run dev
```

预览地址为 `http://127.0.0.1:5186`。

完整验证：

```powershell
npm run verify
npm run release:check
```

`verify` 会依次执行版本同步检查、产品耦合/依赖方向检查、TypeScript、Vitest 和生产构建。

## 安装与导入

先在 OneDev 创建可读取 `ui` 项目的 Access Token，并在消费项目的 `.npmrc` 中配置：

```ini
@selfui:registry=https://dev.shenmo.club/ui/~npm/
//dev.shenmo.club/ui/~npm/:_authToken=${ONEDEV_TOKEN}
```

```powershell
npm install @selfui/core @selfui/utils
# 按需安装
npm install @selfui/application @selfui/auth @selfui/account
```

```tsx
import { Button, Field, Input, Pagination } from "@selfui/core";
import { formatBytes, parseHttpUrl } from "@selfui/utils";
import { AppShell } from "@selfui/application";
import { AuthLayout } from "@selfui/auth";
import { AccountSettings } from "@selfui/account";

import "@selfui/core/styles.css";
import "@selfui/application/styles.css";
import "@selfui/auth/styles.css";
import "@selfui/account/styles.css";
```

`@selfui/utils` 不依赖 React。React 和 React DOM 是其余包的 peer dependencies。

## 版本与发布

- 所有公开包、Lab 和工作区版本必须一致。
- 使用 SemVer，不创建带 `v` 前缀的发布 tag。
- tag 值必须与所有包版本完全一致。
- CI 按 `utils → core → application → auth → account` 顺序发布。
- 不提交 npm token 或生成凭据。

## 包边界

- 不出现具体产品名、品牌分支或业务数据。
- 不在组件包中实现 API client、权限矩阵、路由策略和认证会话运行时。
- `apps/lab` 只使用合成数据，不连接业务服务。
- 共享变更通过版本化 npm 包交付，不直接修改消费仓库。
