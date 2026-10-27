# Zuo / CUN 第二轮交互预览

日期：2026-09-28。范围：本地 `selfing-ui` 样板，不是生产前端替换或真实 API 联调。

## 入口

- Zuo：`http://127.0.0.1:5186/#/zuo/apps`
- CUN：`http://127.0.0.1:5186/#/cun/files`
- 使用原本的本机 Vite preview 进程；没有重启、创建容器或修改线上服务。

## 预览内容

### Zuo

- 应用状态 / 环境 / 站点筛选与搜索。
- 创建应用的配置、确认、模拟部署三段流程；容器镜像与 HOST HTTPS ELF + SHA-256 两种来源分开。
- 应用概览、部署步骤、运行日志；重新部署、停止确认。
- 站点卡片显示 CPU / 内存配额、调度状态；新增站点保持待接入且不绑定运行时。
- 站点接入抽屉可预览 Docker / Linux；已绑定执行器不允许切换。展示的配置是不可执行示意，令牌为明确无效的 DEMO 值。
- 排水阻止新的模拟分配，但不停止现有应用；HOST 保留可信专属与隔离受限说明。

功能映射参考实际 Zuo 的 `types.ts`、`WorkspacesPanel.tsx`、`SitesPanel.tsx`。Workspace 就是应用，未额外发明一层共享工作空间，也没有重新引入模板或共享 Docker 网络。

### CUN

- 目录、全目录搜索、类型筛选、排序、列表 / 网格切换、批量选择。
- 桌面文件详情侧栏；小屏使用抽屉，保留长文件名完整详情。
- 重命名、移动到目录、删除确认；移动只改变元数据，不改变节点归属。
- 示例分享链接、有效期及撤销；仅使用 `.invalid` 地址，不授予访问权限。
- 上传节点选择、暂停 / 继续 / 取消 / 失败重试、模拟下载队列；已完成下载不会重复创建文件记录。
- 存储节点只读状态 / 容量 / 地址面板，保留浏览器直连节点的传输边界。

功能映射参考实际 CUN 的 `web/index.html`、`web/app.js` 与 `main.go` 中的上传会话、移动、分享、删除处理逻辑。没有新增实体空目录或控制面转发文件字节的设计。

## 数据与动作边界

全部修改只存在当前标签页内存，刷新还原。选择文件只读取名称和大小；不会读取文件内容、上传文件字节、访问存储节点、拉取镜像或启动进程。已暂停 / 失败的初始队列条目也都是示例。不同标签页的示例状态相互独立。

共享底层组件继续复用 `packages/core`。新增复杂业务组件在各产品 feature 中；本轮没有改动 Hy2-Auth 的实际前端或它的 vendor 快照。

## 验证

- TypeScript 通过；Vitest 49/49（新增 20 项：14 个适配器边界 + 6 个组件交互）；Vite 构建通过，无大 chunk 警告。
- 6 个主页面 × 320 / 375 / 768 / 1440 宽度：24 组布局检查，无整页或表格 / 卡片内容横向溢出。
- 浏览器验证：应用配置 → 确认 → 模拟部署完成 → 日志；CUN 文件侧栏、生成示例分享、加入示例上传并跨页保留队列、失败任务重试后暂停。
- 手机验证：导航抽屉、站点 Docker / Linux 接入预览、320 宽度的应用创建表单、文件详情与长文件名网格。
- 修正手机搜索 / 排序相互挤压：搜索独占一行，排序、视图和刷新固定在下一行；平板文件列收窄避免被裁切。
- 减少动画与安全区域分支存在；未宣称完成系统级减少动画、虚拟键盘、Safari、真机 iOS/Android 或屏幕阅读器验收。

当前不覆盖 Zuo 的网络实例编辑、用户 / 审计管理及 CUN 的发布目录 / 用户管理，也不代表真实 OAuth、部署、上传下载或分享后端已经迁移。

## 证据和状态

本轮产物位于 ignored `artifacts/`：`zuo-cun-preview-tests.log`、`zuo-cun-preview-build.log`、`zuo-cun-responsive-checks.json`、`zuo-cun-build-manifest.json`、`zuo-v2-*.jpg`、`cun-v2-*.jpg`。

Zuo cloud/site、CUN control/node 生产仓库未改动；未提交、推送、发布 latest 或部署。Hy2-Auth 之前的未提交迁移保持原状。


## 滚动条调整（2026-09-28）

- 在共享样式内统一桌面原生滚动条：10px 交互轨道、4px 可见圆角滑块，悬停/按下时为 6px 并加深；轨道与交角透明，去掉上下箭头。横向使用同一套规则。
- 仅对 fine pointer + hover + 非 forced-colors 生效；触控及强制颜色模式不覆盖系统滚动条。没有隐藏滚动、替换滚动容器或新增滚动动画。
- CUN 文本预览增加具名键盘焦点，保留滚动条旁的文字间距。共享 CSS 已同步至 Hy2-Auth vendor，SHA-256 provenance 已更新；Hy2 前端重新构建，但原先运行的 Go 预览仍内嵌旧资源，未重启。
- 本轮重新验证：selfing-ui TypeScript/build + 50/50 tests；Hy2 frontend TypeScript/build + 50/50 tests。Zuo/CUN 在 320/768/1440 宽度内容加载后均无整页横向溢出，CUN 内嵌预览与手机抽屉也无横向溢出。
- 实际浏览器验证：CUN 内容预览 End 键和点击滚动轨道均由 0 到底部 19px；页面 PageDown 到底部 131px；375 宽度 Zuo 创建表单键盘到达最后字段时内部滚动到 124px 底部，操作栏仍可见。悬停实测 thumb border 由 3px 变 2px，颜色由 rgb(143,152,165) 变 rgb(105,117,135)。
- 未进行触屏真机、系统高对比度、Firefox/Safari 运行时验证；这些回退分支仅源码检查。没有提交、推送、发布或修改运行中的服务。

本轮证据：artifacts/scrollbar-checks.json、scrollbar-*-build.log、scrollbar-build.log、scrollbar-*-tests.log、scrollbar-tests.log、scrollbar-cun-desktop.png、scrollbar-cun-mobile.png、scrollbar-zuo-mobile.png。
