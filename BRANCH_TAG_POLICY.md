# 分支、版本与 Tag 规范

生效日期：2026-11-24。适用于本仓库；本文件是本仓库分支、版本递增和 tag 的唯一规范。若其他项目文档存在重复或冲突描述，以本文件为准。

## 仓库基线

- 项目：SelfUI
- 类型：自研
- 唯一长期分支：`main`

## 唯一长期分支

- 所有开发、修复、文档和 CI 变更只能在 `main` 分支。
- 禁止创建、推送或保留版本维护分支、`release/*`、`feature/*`、`fix/*`、`hotfix/*`、`nai` 或其他长期分支。
- 长期分支受保护；禁止强推、删除和改写历史。

## 每次推送的版本递增

- 不论二开、定制、自研还是镜像包装，每次向 `main` push，都必须在同一 push 内至少递增一次项目正式版本。
- 新版本必须严格高于该长期分支远端头上一次的项目正式版本；连续 push 每次递增，不得同版本重推、版本回退、丢弃历史后重推，也不得只改 tag。
- 当前正式版本源：根 `package.json` 的 `version`，五个 npm 包版本必须一致。
- 正式版本必须写入构建或发布流程实际读取的提交内版本字段。若当前版本源无法表达本次递增，先补齐该版本源和 CI 校验，再推送；不得用临时 tag、CI 变量或说明文字代替。

## 发版 Tag

- 允许的发行 tag 格式：精确的 `X.Y.Z`。
- 新建内部发行 tag 不使用 `v` 或 `release/` 前缀；官方上游 tag 和依赖 pin 保持原名。
- 发版只允许指向 `main` 的精确 commit，并必须通过该提交的分支 CI；tag 必须与提交中的正式版本及本仓发布策略一致。
- 已发布 tag 不覆盖、不移动、不复用、不删除；测试重试、部署和回滚使用 build ID 或镜像 digest。
- 发布复用同一提交已验证的分支构建或产物，核对 tag、精确 commit、长期分支祖先关系、版本和 SHA256/digest；无法核验时失败关闭。
- 推送正式 `X.Y.Z` tag 会自动执行 npm 发版，并在 `publish` 成功后自动触发生产静态站部署；创建和推送发行 tag 本身仍需单独明确授权。

## CI 对应关系

- Forgejo Actions `.forgejo/workflows/ci.yml`：`main` 的 `push` 运行 `ci`（`p60-termux`）。手动重跑仅供排障，不能作为正式发布凭据。
- Forgejo Actions `.forgejo/workflows/release.yml`：正式 `X.Y.Z` tag 的 `push` 先运行 `publish`（`p60-termux`），只提升同一提交在 `main` 上成功的 CI 归档，不重新构建；`publish` 成功后自动串联运行 `deploy`（`p60-termux`）更新生产静态站。
- `main` 上手动运行 `operation=probe` 仅验证归档与现有执行/部署线路。若自动部署失败，可在已发布的精确 tag 上手动运行 `operation=deploy` 并设置 `confirm_production=true` 重试部署。
- `.onedev-buildspec.yml` 仅供历史查阅，不是构建、发布或上线入口。其他临时分支、PR 和本地构建不触发正式发布。
