> 历史记录：以下是 0.1.3 单包提取时的事实。0.2.0 已将包拆分为 core、utils、application、auth、account，并以本仓库当前包结构为准。

# SelfUI 独立仓库提取记录

- 提取日期：2026-10-27
- 来源工作区：`C:\Users\Administrator\Desktop\selfing-net\selfing-ui`（已于 2026-10-29 按用户指示完整删除，仅保留本历史记录）
- 来源目录没有 Git 历史，因此本仓库首个提交是独立维护基线。
- npm 包：`@selfui/core`
- Forgejo 仓库：`https://for.shenmo.club/ui/selfui.git`
- 私有 registry：`https://for.shenmo.club/api/packages/ui/npm/`

提取时以当时最新的 `packages/core` 为准，并排除 `node_modules`、`dist`、`artifacts`、日志和本机环境文件。旧 vendor 快照只作为一次性迁移来源，不构成 SelfUI 对任何消费项目的依赖，也不再是后续维护源。

提取验证基线：

- TypeScript 类型检查通过
- 12 个测试文件、161 项测试通过
- Vite 生产构建通过
- npm tarball 可生成

后续共享 UI 变更只在新仓库维护，再通过独立版本化的 npm 包交付；消费项目与 SelfUI 仓库不存在绑定关系。

- 提取时版本：`0.1.3`
- 提取时 npm tarball：`selfui-core-0.1.3.tgz`
- Tarball SHA-256：`4874700e77fc281f182f2b778715f49d1d0ade8a7bbe26bc7e3477734a7f0b57`
