# 自定义 Select 验收（2026-09-28）

## 实现与边界

- 共享源：`packages/core/src/select.tsx`。三个 Go 项目的 `vendor/selfing-ui` 已同步，文件哈希记录在各自 `PROVENANCE.md`。
- 可见交互由 Radix button/listbox/Portal 构成，不再打开系统原生选项面板。保留 `<option>` / `<optgroup>` 作为调用声明；Radix 的隐藏 select 仅用于内部表单机制。
- 业务回调使用 `onValueChange(rawValue)`；空字符串仍表示全部/自动/自定义，不向 API 提交内部编码值。具名表单控件也提交原始值。
- Zuo / CUN 的筛选、创建、上传和通用表单已接入；Hy2-Auth 目前没有实际下拉字段，但已更新共用组件快照与依赖。
- React Hook Form 使用 Controller；必填/无效选项校验保留。提交校验失败后，等控件解除临时禁用再聚焦第一个错误字段。
- 品牌色、选中勾选、禁用项/组、长标签换行、收起省略、细滚动条、进退动画共用 tokens。尊重减少动画偏好；触屏/窄屏选项最小 44px。

## 自动验证

| 工程 | 单元/集成测试 | TypeScript / 生产构建 |
|---|---:|---|
| selfing-ui | 61 / 61 | 通过 |
| zuo-cloud / console | 23 / 23 | 通过 |
| cun-control / frontend | 41 / 41 | 通过 |
| hy2-auth / frontend | 50 / 50 | 通过 |

总计 175 条。覆盖空值、原始提交值、受控更新、非受控重置、异步选项、禁用、分组、键盘定位、Escape、父弹窗保留、焦点返回、RHF 校验及确认/返回保值。

三个 Go 仓库 `go test ./...` 均通过。CUN 按模块拆出 Select chunk，主包约 409 kB；四个前端构建均无大包警告。构建删除的三个 `.gitkeep` 占位文件已恢复。

## 浏览器检查

在本地组件样板 `127.0.0.1:5186` 检查，样例数据，不是生产 API 联调：

- Zuo 环境选择“生产”后从 4 项筛为 2 项，选择“全部环境”恢复；创建弹窗站点选择正确保留。
- CUN 排序真实改变示例文件顺序；上传弹窗菜单继承珊瑚色品牌，并且未被父弹窗裁剪。
- Escape 只关选择菜单、保留父弹窗，焦点返回触发按钮。
- 24 节点长列表：分组和禁用显示正确；End/Home 能滚动到尾/首；边缘空间不足自动向上展开；长选项完整换行。
- 320 × 640、375 × 812、768 × 1024、1280 桌面及 1440 × 900 视口均检查了下拉边界；窄屏无横向溢出，选项至少 44px。仅视口测试，未声明真实手机硬件验证。
- 浏览器错误/警告日志为空。

截图：`artifacts/select-zuo-desktop.png`、`select-cun-desktop.png`、`select-cun-desktop-dialog.png`、`select-cun-mobile.png`、`select-cun-mobile-dialog.png`、`select-cun-320.png`、`select-long-mobile.png`。

首次实现验收未进行提交或发布；后续 review 与提交见下文。


## Review 与提交（2026-09-28）

本轮已把 Select 与表单回归测试随 vendor 快照纳入三个 Git 仓库，并扩展各自 Vitest 配置。对隔离的待提交快照分别进行 npm ci、测试、类型检查、生产构建和 Go 测试；并行账户/权限改动未混入。

| 仓库 | main 提交 | 隔离快照前端测试 |
|---|---|---:|
| zuo-cloud | `441d16e` | 30 / 30 |
| cun-control | `52c9996` | 54 / 54 |
| hy2-auth | `c3adc7c` | 61 / 61 |

- 三个快照的 TypeScript / Vite build / go test ./... 全部通过。Zuo 的 Go 本地模块依赖由 zuo-site 已提交 HEAD 导出补齐后复测通过。
- CUN 在复查期间出现并行新提交，已重新叠加本任务的独立改动并复测，没有回退该提交。
- Hy2 的受版本控制产物来自隔离快照构建，没有将并行登录/账户改动打入本次提交。
- 只提交到本地 main；没有推送、发布镜像、部署或重启服务。工作区其余修改保留。
- selfing-ui 样板目录不是 Git 仓库，样板页面、截图及此验收记录仍保留本地；正式共享组件和新增回归测试已通过三个 vendor 快照提交。
