# 三项目前端实际落地与验证

日期：2026-09-28。此记录是本地实现，不是发布或部署凭据。

## 实现位置

- Zuo：zuo/zuo-cloud/apps/console（替换 Ant Design 前端）。
- CUN：cun/cun-control/frontend（替换手写静态脚本，产物嵌入 Go）。
- Hy2-Auth：hy2-auth/frontend（保留已有真实迁移，同步共享快照并回归）。
- 共享规范源：selfing-ui/packages/core；三个应用的 vendor/selfing-ui 快照及 PROVENANCE.md 校验一致。快照不是已发布的 npm 包，三个 Go 项目仍独立构建/发布。
- 5186 lab 仍是隔离样板，不能用于证明业务接口或部署正常。

共同实现使用 React 19、TypeScript、Vite、Tailwind 4、Radix、TanStack Query、React Router、React Hook Form + Zod。品牌变量沿用透明 Logo 对应的样板方案；删除旧 UI 实现而非叠加第二套组件。

## 业务覆盖

Zuo：登录/初始化/账户、应用与站点、实例和 HY2 配置、用户状态与审计；应用创建只创建，不自动部署。部署/停止/释放/回滚保留风险确认与角色限制。Linux/HOST 和 Docker 的安装/运行时区别保留。

CUN：目录/列表/网格、过滤/排序/搜索、目录与文件批量选择、移动/删除、内容预览、真实直传队列、分享、存储节点、公开发布目录、用户/配额及 API Key。Control 管元数据、Node 管字节传输，不改成经过 Web 中转。非文本下载交由浏览器，不伪造进度。

共享：会话失效清理、一次性密钥确认、异步表单验证、移动端导航/抽屉、键盘焦点、减少动画规则、细原生滚动条；不新增介绍性废话或营销标题。

## 已验证

| 范围 | 结果 |
| --- | --- |
| 共享组件/样板 | 53 项测试；typecheck/build 通过 |
| Zuo 前端 | 19 项测试；npm ci/typecheck/build 通过 |
| CUN 前端 | 31 项测试；全新隔离副本 npm ci/test/build 通过，最终产物与工作区构建逐字节一致 |
| Hy2-Auth 前端 | 50 项测试；npm ci/typecheck/build 通过 |
| 真实 CUN 协议联调 | 1 项本地 Control + Node 测试；4 MiB 分片、暂停后按节点偏移续传、清单最后提交、SHA-256、签名预览与 CORS |
| Go | Zuo、CUN、Hy2-Auth 的 go test ./... 与 go vet ./... 通过 |
| 浏览器 | Zuo 真实初始化/实例保存；CUN 真实文件/预览/分享创建与撤销；移动导航、菜单、抽屉、表单校验 |
| 布局 | 已加载内容后检查 1440 / 768 / 375 / 320 像素宽度，所检查页面未见横向溢出；网格操作按钮实测 44×44 |

本轮修正：上传队列清理竞态、提交中禁止取消、上传清单的失败阻断提示、目录选择恢复、重复根目录提醒、受限密钥节点页门禁、身份变化关闭旧弹窗、未知绑定状态锁定实例目标、Agent 默认端口 8090、移动网格菜单不再覆盖整张卡片。Tailwind 扫描限定在源码内，避免本地日志/产物影响构建；镜像上下文排除预览凭据和产物。

## 本地运行

- CUN：Web http://127.0.0.1:5191，API 29880，Go Web/config 29881，Node 29882。新建独立 metadata/objects，仅回环监听。刷新清空内存 Key，预览凭据与 PID 在 cun/cun-control/artifacts/integration-preview-*/preview.json。
- Zuo：http://127.0.0.1:29883；独立 memory store，Header Auth/OAuth 关闭。本地测试实例明确标识为未连接网关；不使用生产配置。进程退出会清空数据。
- 截图及原始记录在 selfing-ui/artifacts/：cun-real-desktop.png、cun-real-mobile-details.png、cun-real-mobile-grid.png、zuo-real-desktop.png、zuo-real-mobile-form.png、real-frontend-layout-checks.json，以及各项目 implementation 日志。

## 未验证与发布边界

未验证真实 OAuth 提供商、生产 cookie/CORS 拓扑、实际 Pangolin/Hysteria 接入、真实站点 Docker/HOST 部署、物理手机/浏览器组合、大规模文件/目录。浏览器文件选择器的操作系统弹窗未自动化；上传协议用真实本地服务单独验证。

Dockerfile 已接入新构建路径，但本轮未构建/推送多架构镜像，未部署、重启或更新任何线上容器。仅新增隔离本地预览进程。代码尚未提交/推送，工作区保留待 review 的实现；原有 Hy2-Auth 未提交迁移保留。zuo-site、cun-node 源码未修改。
