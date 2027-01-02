# SelfUI Mac 静态站

入口 `https://selfui.shenmo.club/`，容器目标 `http://selfui:80`，已有外部 Docker 网络 `pangolin`，不发布宿主机端口。

## 正式更新

正式版本标签触发 Forgejo Actions `.forgejo/workflows/release.yml`：先执行 `publish`（核验同提交 `main` CI 产物并发布五个 npm 包与站点产物），成功后自动串联 Mac 本机全局 Runner `mbp17-c02` 上的 `deploy` 完成静态站原子更新与验收。
详见 [CI 与发布维护指南](../../docs/ci-release.md)。`main` 推送本身只运行检查，不部署。

Mac 使用既有 `/Users/a1/home/selfui/compose.yml`、`.env`、`nginx.conf` 和 `html/` 挂载。新发布存放于 `releases/<version>-<commit>/`，通过 `deploy.py` 的锁、路径/摘要校验、资源先上传和入口最后原子替换完成；保留旧资源及失败回退信息。

**不要再清空 html、使用 rsync --delete、替换整个挂载目录或为了静态更新重启容器。** 正式流程不会执行 compose、拉镜像、启动 Docker 或修改 Pangolin/Wen。

`GET /healthz` 仅验证 Nginx 存活。正式验收还检查公开入口 HTML、版本记录、JS/CSS 的实际内容，以及容器 ID/启动时间/restart count 未变。

## 初次安装

`compose.yml`、`.env.example`、`nginx.conf` 仅作为首次安装模板；创建容器、网络或 Pangolin 资源需单独授权，不在日常 CI 更新中执行。

配置的 Pangolin 资源仍为 SelfUI / Mac 站点，目标 `http://selfui:80`。

## 多端原生预览

官网容器只运行单容器静态 Nginx（64MB 内存上限），不运行原生模拟器、不开启额外网关 sidecar，也不依赖跨机隧道或额外 Nginx 代理路由。

多端原生预览通过以下静态产物直接随静态站发布：

- `native-previews/manifest.json` 及各端离线实机渲染快照（Light / Dark 主题与核心状态 PNG）；
- 各组件与应用的平台原生代码页签（WinUI 3 C# / Jetpack Compose Kotlin / SwiftUI）；
- 独立可下载或本地构建的原生 Showcase 应用指引。
