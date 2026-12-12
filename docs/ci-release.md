> **分支规则（2026-11-13）：** 本仓库只保留 `main` 一个长期分支；发版只在 `main` 的精确 commit 上创建不可变版本 tag，不创建 `release/*`、版本维护分支或功能分支作为发布线。

# SelfUI CI、正式发布与 Mac 静态更新

> 本仓库的分支、版本与 tag 唯一规范：[BRANCH_TAG_POLICY.md](../BRANCH_TAG_POLICY.md)。若本文件其他描述与其冲突，以该文件为准。

## 模块与薄接入点

- 分支工作流 `.forgejo/workflows/ci.yml` 声明 `main` 构建，发布工作流 `.forgejo/workflows/release.yml` 声明 tag 发布与本机部署；`.onedev-buildspec.yml` 只保留作历史参考。
- `ci/lib.mjs` 维护版本、路径、摘要、已发布内容及幂等发布的单一校验归属。
- `ci/artifacts.mjs` 生成包含源提交、精确版本、五个 tarball 和站点逐文件摘要的不可变清单。实际 tarball 内记录 `gitHead`，不是仅给 registry 旁挂来源声明。
- `ci/publish.mjs` 只消费通过 CI 的产物；`deploy.mjs` 只消费正式发布成功的产物和回执。
- `deploy/mac-selfui/deploy.py` 独立负责 Mac 路径约束、并发锁、资源保留、入口切换、真实验收及探针失败回退。
- `package.json` 只增加回归和产物入口。UI 包没有引入 CI、业务认证或部署状态机。

## 触发及成功链

1. `main` 更新运行 `ci`（`p60-termux`）：`npm ci` → `npm run audit:dependencies` → `npm run release:check` → 生成并保存 `npm` 产物。仅同提交成功的 `main` push `ci` 可供发布复用。
2. 仅正式版本标签（无 `v`，无 prerelease）在 `.forgejo/workflows/release.yml` 中触发 `publish`（`p60-termux`）。它只复用 Forgejo 中同提交、成功的 `main` push `ci` 产物，再次严格校验本次触发标签、包版本及源提交，并通过只读 ls-remote 核对远端正式标签的实际提交（包括 annotated tag 解引用）。
3. `deploy` 依赖 `publish`，在 `publish` 成功后自动调度到 Mac 本机全局 Runner（`mbp17-c02`，以 `a1` 运行），本机直接恢复本次运行的 `selfui-release` 产物并调用 `deploy/mac-selfui/deploy.py` 完成静态站更新与验收；全程全自动执行，不保留手动 `workflow_dispatch`，也不经其他机器跨机执行。创建/推送正式 tag 本身仍需单独授权。
4. 不移动或覆盖旧标签，也不重复发布已有但内容不同的 npm 版本。新的正式发布须有新的 SemVer。

`ci` 可使用本任务 `.npm` 缓存。完整门禁包括官方 npm 完整依赖树安全审计、版本、产品/依赖边界、新增 CI/部署回归、类型、全部组件测试、Lab 构建及 npm 打包。审计命令与依赖升级回归见 [依赖安全维护](dependency-security.md)。

## Runner 与权限

`ci` 与 `publish` 阶段运行在 `p60-termux`；`deploy` 阶段直接运行在 Mac 本机全局 Runner `mbp17-c02`（用户 `a1`）上，不跨机器执行。P60 阶段显式加载 `./ci/runner-env.sh` 设置 Termux Exec 预加载；Mac 本机阶段直接运行 `python3` 与 `node`，不加载 Termux 环境脚本。Node CI 回归使用无子进程隔离模式，避免本机 Node 26 fork 参数路径误读；测试本身及失败退出检查不跳过。项目串行组 `selfui-ci` 与 Mac 侧 `flock` 阻止并发切换。

只有 `publish` 步骤获得 `REGISTRY_ACCESS_TOKEN`（Forgejo 仓库 secret，使用对 `ui` 有包写入权限的专用身份）。临时 npmrc 只写环境变量引用，0600，任务结束清理；不修改 Runner 的用户 npmrc。普通 CI 与部署不注入该凭据。仓库采用已有 SelfUI registry，不把 npm 令牌提交、放入产物或发送到其他主机。

## 发布失败与恢复

五个包按 utils → core → application → auth → account 顺序上传 `release-<version>` 候选标签。所有包实际 tarball、版本、gitHead、SHA-512 验证通过后才推进 latest；随后再次验证全部 latest。

重跑时，只有源提交和完整性完全一致的已发布包可以跳过；不一致立即失败，不能以存在即成功。较旧版本不得回退 latest。Forgejo npm registry 没有跨五包事务，latest 推进本身不是全局原子的；若中途失败，任务为失败且不部署，重跑可补齐。消费者应继续统一精确版本，不能改成浮动 latest。

## Mac 边界与不中断更新

仅允许当前 `a1` 用户本机的 `/Users/a1/home/selfui` 和公开入口 `https://selfui.shenmo.club`，由 Mac 本机 `mbp17-c02` Runner 直接部署，不经其他机器远程登录执行。

保留已有 `html/` 目录及容器挂载 inode。新版本归档和摘要先到 `releases/<version>-<commit>/incoming/`，拒绝越界、链接、非普通文件、重复文件、集合/摘要不一致及超限归档。所有资源先到位，最后同目录原子替换 HTML 入口和版本记录。旧哈希资源不删除，因此旧页面/切换中客户端仍能读取旧资源。不会执行 compose、pull、restart、清卷或启动 Docker。

验收检查容器实际提供的全部新文件、公开入口的 HTML/版本记录/所有 JS/CSS，以及容器 ID、启动时间、restart count 未变。任何探针或生命周期核验失败会恢复原入口及被替换的非哈希文件并再次验收；新增资源保留以照顾已拿到新 HTML 的客户端。失败不能写成成功。

当前无版本记录的旧站点可做一次受限接管；之后较旧版本、同版本不同提交都拒绝覆盖。CI 的幂等重跑仍重新做真实探针。机器掉电或进程意外中断等不确定完成状态须核查回执并重跑验收，不能仅凭进程退出码声称已回退。

`/healthz` 仍只是 Nginx 存活探针，不能冒充发布验收。本流程未使用它代替内容检查，也不包含任意终端的完整浏览器交互/浸泡验收。

## 操作与维护

```bash
npm ci
npm run audit:dependencies
npm run verify
npm run release:check
# review 真实 diff（含新增脚本与测试），提交推送 main；等 ci 成功
# 版本已同步且 npm 尚未占用时，创建同名正式标签并推送
```

不要把部署目录中的旧版本当成任意自动降级授权；不清理 Wen、其他服务或消费仓库。回执在 Forgejo Actions 归档及本版本 releases 目录，包含源提交、版本、包完整性和部署验收结果。未来更改 Forgejo/Node/Termux 或 Mac/Nginx 时，核对环境变量插值、产物路径、依赖/串行语义、挂载 inode 与回退实际链路，并重跑故障回归。

### P60 特有运行时约束

Termux Node 的 process.execPath 可能是 linker64 而非 Node 本体，因此 CI 工具在 POSIX 上调用真实 npm 命令，不使用 process.execPath 再启动 npm。Node 回归使用无子进程隔离模式，但保留全部断言和失败退出；组件 Vitest 保留 threads 与逐文件隔离，并把最大并发限制为 2 个 worker，避免共享 P60 同时启动多份 jsdom 放大交互及懒加载等待时间；15 秒单测上限、全部断言和失败门禁不变。Lab 首次公共目录由 render 触发真实冷导入，先在 React act 中用 vi.dynamicImportSettled 等待该动态导入及渲染重试，再以原有 5 秒上限查询真实路由并断言全部能力卡片、独立 Chat 组件预览和规范链接。冷导入和渲染仍受原有 15 秒单测上限约束；不使用固定 sleep、预加载、重试或 mock 绕过加载与内容验收。
