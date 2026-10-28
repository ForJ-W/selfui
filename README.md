# SelfUI

SelfUI 是独立的 React UI 组件与设计系统，提供可复用的组件、应用外壳、认证与账户页面基础能力。组件包不依赖任何特定产品；消费方通过版本化的 `@selfui/core` npm 包接入。

## 仓库结构

```text
selfui/
├─ packages/core/     # @selfui/core，npm 发布包
├─ apps/lab/          # 交互预览与跨组件验收样板
├─ docs/              # 设计与实现说明
├─ package.json       # npm workspace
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

`release:check` 会在 `release/` 下生成可检查的 npm tarball。

## 安装

消费项目通过 OneDev 私有 npm registry 安装。先在 [My Access Tokens](https://dev.shenmo.club/~my/access-tokens) 创建可读取项目 `ui` 的 OneDev Access Token，然后在消费项目的 `.npmrc` 中用环境变量引用该 Token：

```ini
# 消费项目的 .npmrc
@selfui:registry=https://dev.shenmo.club/ui/~npm/
//dev.shenmo.club/ui/~npm/:_authToken=${ONEDEV_TOKEN}
```

```powershell
$env:ONEDEV_TOKEN = "<你的 OneDev Access Token>"
npm install @selfui/core
```

React 和 React DOM 是 peer dependencies，需要由宿主项目提供。

```tsx
import { Button, Field, Input } from "@selfui/core";
import { AppShell } from "@selfui/core/application";
import { AccountSettings } from "@selfui/core/account";
import "@selfui/core/styles.css";
```

在 Tailwind CSS 4 宿主中引入时：

```css
@import "tailwindcss";
@import "@selfui/core/styles.css";
```

## 发布

发布包位于 `packages/core`，版本遵循 SemVer。创建与包版本完全一致的纯数字 tag，例如 `0.1.3`，会触发 OneDev `publish` 任务；带 `v` 前缀的 tag 会被发布任务拒绝。

OneDev 项目 `ui` 的构建设置中需要配置名为 `access-token` 的 Job Secret，并赋予 package write 权限。

手工发布前先执行：

```bash
npm run release:check
npm pack --workspace @selfui/core --dry-run
```

发布命令由 OneDev CI 使用 Job Token 执行，不把 npm token 写入仓库。

## 版本与兼容性

- `@selfui/core` 当前为 React 19 源码分发包，面向使用 Vite/TypeScript 的宿主项目。
- React、React DOM 由宿主提供；Radix、React Hook Form、Zod 等作为包依赖安装。
- 正式依赖使用明确的 SemVer 版本，不直接引用 Git 分支。
- 组件包保持产品中立；API、权限、品牌适配和业务页面由宿主实现。`apps/lab` 中的合成场景仅用于交互与测试覆盖，不构成运行时依赖。