# SelfUI

<img src="./apps/lab/public/brand/selfui-logo.svg" alt="SelfUI" width="190" />

SelfUI 是一个产品中立的多端 UI 设计系统。Web 使用 React DOM 与独立 npm 包；Windows、macOS、iOS 和 Android 使用各自的原生 UI 工具包。宿主项目负责 API、权限、路由、认证运行时和业务页面。

官网与完整文档：[https://selfui.shenmo.club/](https://selfui.shenmo.club/) · LLM 文档索引：[`llms.txt`](https://selfui.shenmo.club/llms.txt) / [`llms-full.txt`](https://selfui.shenmo.club/llms-full.txt)

图形标识以连续界面路径构成字母 S，两端以组件节点收束，表达自足、可组合和产品中立的界面能力。品牌资产与使用规则见 [`docs/BRAND.md`](docs/BRAND.md)。

## 渲染器与包结构

| 渲染器 / 包            | 原生技术                                  | 依赖方向        |
| ---------------------- | ----------------------------------------- | --------------- |
| Web `@selfui/core`     | React DOM、语义化 HTML、CSS               | 无内部包依赖    |
| `@selfui/utils`        | 框架无关的格式化、URL 校验和错误摘要       | 无内部包依赖    |
| `@selfui/application`  | 应用外壳、结构化表单和一次性敏感值弹层     | `core`、`utils` |
| `@selfui/auth`         | 产品中立的认证展示与 OIDC 设置界面         | `core`          |
| `@selfui/account`      | 产品中立的账户资料与安全操作界面           | `core`          |
| Android                | Jetpack Compose、Material 3               | native 共享契约 |
| Apple                  | SwiftUI、UIKit、AppKit                    | native 共享契约 |
| Windows                | WinUI 3、Windows App SDK                  | native 共享契约 |

原生渲染器不使用 WebView，也不导入 React DOM。各端共享 token、组件语义、测试夹具和版本线，但分别使用平台原生控件与交互。已登记的跨端能力有 157 项：69 个 Core、16 个 Application、7 个 Auth、3 个 Account 和 62 个 Chat；Windows WinUI 3、Android Jetpack Compose 与 Apple SwiftUI 均已实现同名 `SelfUI<Capability>` 公共能力。Windows Release/NuGet 与 Android Debug/Release AAR、单测和 lint 已在本地验证；Apple 源码与 Swift 语法已验证，但仍须在 macOS/Xcode 执行 `swift test` 后才能标记编译验证。另有 6 个 Web 表格结构导出由原生 Table 组合提供；FeedbackProvider 和 ChatMarkdown 仍未达到跨端能力一致。详见 [原生实现说明](docs/native.md)。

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
├─ apps/lab/          # 官网首页、完整文档与交互演示
├─ native/
│  ├─ contracts/      # 跨端 token、组件契约与测试夹具
│  ├─ android/        # Jetpack Compose 原生渲染器
│  ├─ apple/          # SwiftUI 原生渲染器
│  ├─ windows/        # WinUI 3 原生渲染器
│  └─ web/            # Web 渲染器边界说明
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

预览地址为 `http://127.0.0.1:5186`。首页是 SelfUI Studio 空白原型画板：默认空白画布，组件库提供 32 个基础组件和 15 个应用能力模板。应用模板覆盖应用外壳、认证与账户集成，可作为独立区块加入画布继续定制，而不是预置完整业务页面。组件库包含卡片与资源列表、统计与时间线、进度与容量、代码块、复选框字段与复选框组等结构化能力。组件实例可以自由重叠、拖动、八向缩放、对齐画布，并通过上移/下移层级和图层列表管理遮挡关系；内容、操作和模板属性可直接编辑。预览模式会隐藏完整编辑器外壳，只展示实际页面，并提供桌面、平板、手机画布尺寸与全局主题 token 调整。顶部“全部 / 组件 / 应用”先进入对应卡片目录，点击卡片打开可交互组件文档；详情首屏直接展示真实组件和动态属性，随后提供使用边界、预览、代码、结构状态、可访问性、响应式、多端状态、组合配方、属性参数与使用注意；公共设计基础页集中维护原则、token、选型规则和跨端验证状态。页面自身的导航、搜索、反馈与弹层均由 SelfUI 实现。

完整验证：

```powershell
npm run verify
npm run release:check
```

`verify` 会依次执行版本同步、全部应用公共复用与 UI 归属边界检查、CI 单测、原生契约校验、`llms` 文档同步校验（可用 `npm run llms:generate` 重新生成）、TypeScript、Vitest 和生产构建。原生 SDK 编译需要对应的 Android、Apple 和 Windows 执行器。

## 安装与导入

先在 Forgejo 创建具有 `ui` 组织包读取权限的 Access Token，并在消费项目的 `.npmrc` 中配置：

```ini
@selfui:registry=https://for.shenmo.club/api/packages/ui/npm/
//for.shenmo.club/api/packages/ui/npm/:_authToken=${FORGEJO_TOKEN}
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

## 字体系统

官网与 Lab 实际加载 `Manrope Variable` 和 `Noto Sans SC Variable`，让拉丁字符与中文都使用连续可变字重。组件中的按钮、标签、徽章和导航默认使用 500 左右的 UI 字重；标题保留更强的层级，不再把普通组件文案渲染成 650–750 的粗体。

`@selfui/core` 暴露 `--font-sans`、`--font-mono`、`--weight-ui`、`--weight-label`、`--weight-strong` 和 `--weight-heading`。宿主可以加载相同字体，也可以覆盖这些 token 接入自己的品牌字体。

## 版本与发布

- 所有公开包、Lab 和工作区版本必须一致。
- 使用 SemVer，不创建带 `v` 前缀的发布 tag。
- tag 值必须与所有包版本完全一致。
- CI 按 `utils → core → application → auth → account` 顺序发布。
- 不提交 npm token 或生成凭据。
- 消费项目只引用官方 npm registry 的精确正式版本，禁止源码目录、vendor、Git/URL、本地归档与开发版依赖；独立 `npm ci` 不应要求相邻 SelfUI 仓库。

## 包边界

- 不出现具体产品名、品牌分支或业务数据。
- 不在组件包中实现 API client、权限矩阵、路由策略和认证会话运行时。
- `apps/lab` 只使用合成数据，不连接业务服务。
- 共享变更通过版本化 npm 包交付，不直接修改消费仓库。

## CI 与发版

正式版本标签触发完整检查与幂等 npm 发布；Mac 静态更新保留为发布成功后的手动授权入口。主干推送只检查，不部署；不清空线上目录或重启容器。详见 [发布维护指南](docs/ci-release.md)。

## 公共能力与应用目录

`#/docs` 为全部概览；`#/public` 是独立公共组件/工具，`#/public/foundations` 是公共设计基础；`#/application` 按应用和具体功能组织。应用仅引用公共能力的唯一文档，不重复实现。

- AI-Agent → Chat：`#/application/ai-agent/chat`
- Authentication → SignIn / Settings
- Account → Settings

所有应用功能均在「完整预览」中提供自适应、桌面、平板和手机视口，切换不离开当前页。Chat 的 59 项公共组件均提供独立文档和实时预览，完整交互示例由公共组件组合。页面保持本地模拟，不接模型、不执行命令。缺少能力时先实现公共组件/工具，再注册应用引用。架构、兼容路径和维护约束见 [docs/catalog.md](./docs/catalog.md)，聊天接口见 [docs/chat.md](./docs/chat.md)。
