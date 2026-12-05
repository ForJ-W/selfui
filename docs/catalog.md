# 全部 → 公共 / 应用：能力目录与开发顺序

## 展示模型

```text
全部
├─ 公共
│  ├─ 组件：基础、应用基础、聊天、认证、账户
│  └─ 工具：hooks、格式化、校验与展示工具
└─ 应用
   ├─ AI-Agent
   │  └─ Chat
   │     ├─ 包含的组件 → 公共条目
   │     └─ 使用的工具 → 公共条目
   ├─ Authentication
   │  ├─ SignIn
   │  └─ Settings
   └─ Account
      └─ Settings
```

公共条目是唯一实现和文档。应用不定义第二份组件/工具，功能中的条目只引用公共 ID；点击进入公共文档，也可以从公共文档返回引用它的功能。功能目录列出预览真正组合的组件、具有独立交互的内嵌组件以及实际使用的工具，不列整站外壳或内部实现细节。

## 必须遵守的开发顺序

1. 先在职责对应的组件包独立实现并导出组件/工具，补充独立测试。
2. 在 `apps/lab/src/docs/` 注册唯一公共文档，提供参数、示例代码和独立实时预览。预览不能把完整应用当作组件演示。
3. 公共能力不足时，先补公共能力，不能在应用层私写一套可复用 UI 再包装成“组件”。
4. 最后在 `apps/lab/src/applications/registry.ts` 声明应用/功能，通过 `componentIds`、`toolIds` 引用已注册的公共能力。
5. 应用只组合组件、连接受控状态和提供合成数据。真正 API、认证、权限、执行、上传和持久化仍由宿主提供。

“公共”是统一的能力入口，不是把所有代码都塞进 `core`。包边界与单向依赖保持：聊天/应用基础属于 `application`，认证属于 `auth`，账户属于 `account`，通用纯函数属于 `utils`。不为目录调整拆包、改版本或修改消费者依赖。

## 实现归属

- `docs/types.ts`、`docs/index.ts`：公共组件/工具分类与唯一文档索引。`kind=component` 进入组件；hook/utility 进入工具，不能用 npm 包名决定应用归属。
- `docs/chat.ts`：59 项独立聊天能力的文档；原 ChatWorkspace 只描述布局，不再冒充完整 Chat 应用。
- `features/previews/chat.tsx`：逐项独立聊天能力示例，不导入 ChatExample。
- `applications/registry.ts`：3 个应用、4 个功能及引用关系的唯一模型；包含反向查询和引用校验。各功能的宿主组合分别放在 `applications/ai-agent/chat/`、`applications/authentication/` 和 `applications/account/`。
- `components/CatalogNavigation.tsx`：桌面目录与移动 Sheet 共用同一棵目录树。
- `features/DirectoryPage.tsx`：全部/应用/应用内功能目录。
- `features/ApplicationFeaturePage.tsx`：完整预览、组成组件/工具、状态与交互、组合代码。
- `components/ApplicationPreviewViewport.tsx` 和 `applications/FeaturePreviewDocument.tsx`：所有应用功能共用的 Lab 预览工具。默认自适应，也可切换桌面 1440×900、平板 768×1024、手机 390×844。设备尺寸是真实的 iframe CSS 视口，空间不足时只等比缩放画面，不改 CSS 断点。切设备或切功能标签不重建预览；只有明确选择新演示状态才重启 Chat。
- `packages/application/src/chat-parts.tsx`：先提取的 ChatResponse、ChatSessionNavigation、ChatRunNotice、ChatFileList；独立样式和测试。ChatExample 改为组合它们，并复用公共 formatBytes。

App.tsx 只保留路由同步与薄页面接入。公共预览与应用预览分别注册，避免组件卡片再次嵌入整份应用。

## 路径与兼容

- `#/docs`：全部概览。
- `#/public`、`#/public/components`、`#/public/tools`：公共目录；`#/public/foundations` 汇总设计原则、token、选型规则、可访问性、响应式和原生验证状态。
- `#/public/components/<id>`、`#/public/tools/<id>`：唯一公共文档路径。各自的 `/category/<id>` 只展示当前集合的条目，即使组件和工具由同一个包维护。
- `#/application`、`#/application/<application>`、`#/application/<application>/<feature>`：应用、功能及组成关系。
- 旧 `#/application/ai-agent/chat/preview` 链接仍进入 Chat 功能页；不再提供独立预览页面或入口。每个应用的演示只在功能的「完整预览」内展示。
- 旧 `#/docs/<id>`、`#/components`、`#/components/<category>`、`#/auth`、`#/settings`、`#/account`、`#/chat` 仍可访问。新链接只生成规范路径；旧 ChatWorkspace 深链现在进入真正的公共布局组件文档。

## 回归约束

应用引用必须：存在于公共注册表、类型正确、无重复、可解析到真正包导出，而不是仅有一段目录标签。公共条目必须具有独立预览和参数控制。桌面和移动目录使用同一引用模型，链接进入唯一公共文档；公共文档反向列出使用它的功能。嵌套目录复用公共 `NavGroup`，父组展开不改变子组的可见性、可点击性或焦点顺序。

执行 `npm run verify` 验证版本、依赖边界、CI 脚本单测、类型、全部测试和生产构建；再用内置浏览器检查 320/375/768/1440 布局、目录展开、功能 → 公共 → 功能往返、移动菜单焦点/关闭，以及 Chat 既有交互。检查每个应用的预览设备和实际 CSS 视口、移动弹层/滚动、切换后草稿或表单保留；不以外部画布宽度代替实际断点验证。构建成功不代表模型、终端、上传或真实认证后端已经验收。
