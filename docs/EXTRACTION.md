# SelfUI 独立仓库提取记录

- 提取日期：2026-10-27
- 来源工作区：`C:\Users\Administrator\Desktop\selfing-net\selfing-ui`
- 来源目录没有 Git 历史，因此本仓库首个提交是独立维护基线。
- npm 包：`@selfui/core`
- OneDev 仓库：`https://dev.shenmo.club/ui/selfui.git`
- 私有 registry：`https://dev.shenmo.club/ui/~npm/`

提取时以当时最新的 `packages/ui` 为准，并排除 `node_modules`、`dist`、`artifacts`、日志和本机环境文件。

Zuo 的 `apps/console/vendor/selfing-ui` 与该基线一致。CUN 和 Hy2-Auth 仍使用 2026-10-07 快照，仅 `account.tsx` 与 `account.test.tsx` 落后；迁移消费仓库时应单独验证。

提取验证基线：

- TypeScript 类型检查通过
- 12 个测试文件、161 项测试通过
- Vite 生产构建通过
- npm tarball 可生成

后续共享 UI 变更只在新仓库维护，再通过 npm 版本发布给消费项目。
- npm tarball：`selfui-core-0.1.0.tgz`
- Tarball SHA-256：`28c75dc218e849842e8b485765a5a0b08539a32b58b35fecd8cbe287c594fa07`
