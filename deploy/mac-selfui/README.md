# SelfUI Mac 静态站

入口 `https://selfui.shenmo.club/`，容器目标 `http://selfui:80`，已有外部 Docker 网络 `pangolin`，不发布宿主机端口。

## 正式更新

正式版本标签触发 OneDev：完整 CI → 绑定提交和摘要的 npm 包及站点产物 → npm 实物核验；Mac 部署是发布成功后的手动授权入口，不会随 tag 自动执行。
详见 [CI 与发布维护指南](../../docs/ci-release.md)。`main` 推送本身只运行检查，不部署。

Mac 使用既有 `/Users/a1/home/selfui/compose.yml`、`.env`、`nginx.conf` 和 `html/` 挂载。新发布存放于 `releases/<version>-<commit>/`，通过 `deploy.py` 的锁、路径/摘要校验、资源先上传和入口最后原子替换完成；保留旧资源及失败回退信息。

**不要再清空 html、使用 rsync --delete、替换整个挂载目录或为了静态更新重启容器。** 正式流程不会执行 compose、拉镜像、启动 Docker 或修改 Pangolin/Wen。

`GET /healthz` 仅验证 Nginx 存活。正式验收还检查公开入口 HTML、版本记录、JS/CSS 的实际内容，以及容器 ID/启动时间/restart count 未变。

## 初次安装

`compose.yml`、`.env.example`、`nginx.conf` 仅作为首次安装模板；创建容器、网络或 Pangolin 资源需单独授权，不在日常 CI 更新中执行。

配置的 Pangolin 资源仍为 SelfUI / Mac 站点，目标 `http://selfui:80`。

## 原生预览接入（预留）

`compose.yml` 包含默认关闭的 `native-preview` profile。常规静态更新不启动网关，
也不安装 [`native-preview.location.conf.example`](native-preview.location.conf.example)。
以下用于**独立 HTTPS 测试站**，不是已启用的官网配置。

```text
访客 → 同域 HTTPS /__selfui/native-preview/ → selfui Nginx
     → 共享网络命名空间内的 127.0.0.1:5191 → gateway
     → 到宿主机的私有 relay → 原生运行端回环网关 → 真实 OS 示例
```

### 1. 启用 Compose 预览网关

`gateway` 使用固定摘要的 Node 官方镜像，不需要构建新镜像、在容器内
安装 npm 依赖或启动 Vite。它通过 `network_mode: service:selfui` 与测试站 Nginx
共享网络命名空间，所以既能使用回环转发，又不需要对宿主机或 `pangolin` 网络开放
`5191`。本服务只聚合预览，不在容器里运行模拟器或原生 GUI。

1. 采用与静态站产物一致的版本。若 Compose 不在源码树的 `deploy/mac-selfui/`，
   在 `.env` 设置 `SELFUI_PREVIEW_SOURCE_ROOT` 为相同版本的源码目录**绝对路径**。
   Compose 只读挂载网关和协议文件，不挂载整份仓库。
2. 在 `.env` 设置 `SELFUI_PREVIEW_ORIGIN` 为测试站的完整 HTTPS origin（无结尾斜杠）。
   在 Compose 同目录的 `.preview-secrets/proxy-token` 写入 32 字节随机密钥的小写
   十六进制值，例如由 `openssl rand -hex 32` 生成。目录只存放本预览链路的密钥，
   访问权限限制在操作员及所需容器用户（UID 1000）；不要把密钥放进 `.env`、提交或日志。
   原生端暂未接入时留空 `SELFUI_PREVIEW_RELAYS` 和 `SELFUI_PREVIEW_ENABLED_TARGETS`。
   HTTPS 模式默认不开放任何项目；后者必须逐一列出通过验收的“平台 × 页面”，没有通配符。
   状态接口只返回此名单、本机支持或私有运行端明确公告三者的交集。
3. 先校验配置；只在已授权的测试站启用服务。Node 镜像按工作区的官方 ECR 同摘要传输
   规则预置为 Compose 中锁定的官方镜像引用。`--pull never` 防止启用时另走传输路径，
   `--no-recreate` 避免为首次增加网关而重建已运行的静态站容器。

```bash
# 在自包含的测试站 Compose 目录执行；仅 config 不启动容器。
docker compose --profile native-preview config --quiet
# 测试站的容器与入口已获授权后才执行：
docker compose --profile native-preview up -d --pull never --no-recreate gateway
```

网关健康检查使用回环地址和文件密钥请求 `/status`。没有 worker 时返回空平台列表是
正常的；容器 `healthy` 不表示任何原生平台已经接入。若重建了测试站 Nginx 容器，
同时按其新网络命名空间重新创建网关容器。

### 2. 按平台接入私有 relay

按 [Android](../../native/android/README.md#staging-the-live-website-preview)、
[Windows](../../native/windows/README.md#staging-the-live-website-preview)、
[macOS/iOS](../../native/apple/README.md#staging-the-live-website-preview) 准备
专用环境。各运行端在同一版本上运行 `npm run preview:gateway`，只绑定回环，使用
和测试站相同的 `SELFUI_PREVIEW_ORIGIN`，但每个运行端有独立的入口密钥。
运行端也要设置 `SELFUI_PREVIEW_ENABLED_TARGETS`，仅列自己的平台及负责的目标；不能靠设置聚合网关一侧开放。
升级时先替换测试运行端与其网关，再更新测试站网页及其聚合网关；使用同一提交，不复用旧版本预览 APK/EXE。
同一台 Mac 可运行 macOS 和 iOS，但各自验收。Android 容器路径需要实际可用的 KVM
和通过验证的模拟器环境；本 Compose 不假设 Mac 的 Docker 已提供 KVM，因此不启动
Android 容器。Windows 和 Apple 的图形运行端也不由本 Compose 启动。

Compose 网关连接宿主机 relay 时，在每条记录配置 `"transport":"docker-host"`。
它只解析固定的 Docker Desktop 主机名 `host.docker.internal`，不会连接访客指定的
地址。管理员先验证该主机名和端口从容器可达，再用私有加密转发接到运行端回环。
示例 `15193` 是 **Mac 宿主机的私有 relay 端口**，不是模拟器端口，也不是公网端口。
例如只接已通过验收的 Apple 运行端，在 `.env` 中加入一行：

```dotenv
SELFUI_PREVIEW_RELAYS='[{"platform":"macos","transport":"docker-host","port":15193,"credentialEnv":"SELFUI_PREVIEW_RELAY_APPLE"}]'
SELFUI_PREVIEW_ENABLED_TARGETS='{"macos":["component/button","application/authentication/sign-in"]}'
```

将对应运行端的入口密钥写入 `.preview-secrets/apple-token`。同理，Android 使用
`SELFUI_PREVIEW_RELAY_ANDROID` / `android-token`，Windows 使用
`SELFUI_PREVIEW_RELAY_WINDOWS` / `windows-token`。`slots` 默认为 1，按运行端实际槽数
配置，总上限为 16。在宿主机直接运行网关时保留默认 `loopback` transport，通过该
机自己的回环 relay 访问运行端。不公开 ADB、模拟器、运行端网关或 relay 端口；
不要让多个聚合网关复用同一组 worker，也不要对会话流量做无粘性的轮询。

### 3. 接入同域路由、验收与回退

- 仅在测试站的 Nginx `server` 中安装预览 `location`。填入与测试站 origin 匹配的
  Host（含非默认端口）和 `.preview-secrets/proxy-token` 的同一密钥；入口覆盖访客
  传入的 `X-SelfUI-Preview-Proxy`，不泄露密钥、会话 bearer 或请求体。先通过
  `nginx -t` 再优雅 reload，保持流式响应不缓冲、不压缩、不缓存。
- HTTPS 测试入口使用会话型访客鉴权或按可信来源 IP 限制会话创建、连接和并发。
  不以访客自报的转发头为限流依据；不要在视频或输入端点要求 HTTP Basic，浏览器已用
  `Authorization` 传递预览会话令牌。演示仅用测试数据，不接真实认证、账号或模型。
- 在测试站独占验收窗口，用下方命令核对外部公告名单，并用本机 FFmpeg 解码每项的原生画面以排除空白。
  `--stream` 只检查 VP8 帧持续推进；不带选项只查公告。这两种视频检查都会暂占测试名额并在结束后回收，
  不读取网关入口密钥，也不修改站点或部署配置。使用访客鉴权时，从具备获准测试入口访问权的环境验收。

```bash
export SELFUI_PREVIEW_ENABLED_TARGETS='{"macos":["component/button","application/authentication/sign-in"]}'
node --experimental-strip-types apps/lab/preview-service/check-site.ts https://preview.example.com --rendered
```

- 再用访问不到私网或开发机的浏览器逐端验收：Button 点击、重置和会话隔离，SignIn 错误与
  成功路径，原生文本编辑、列表/弹层操作（若纳入本批）、聊天的批准/拒绝与队列，以及断开、过期后的回收。
  非空画面不代表显示了正确的控件、点击能命中或体验达标，不替代这一步。未通过的平台或目标保持关闭。
- 对全量上线另跑 `SELFUI_NATIVE_PREVIEW_COVERAGE=require-all npm exec vitest -- run apps/lab/src/docs/native-preview-coverage.test.ts`。
  此门禁验证官网目录和原生启动白名单的覆盖，不等于原生 SDK 源码覆盖或异机可用。
  在仍有未注册页面时门禁应失败；可以通过 `SELFUI_NATIVE_PREVIEW_COVERAGE=report` 输出缺项。
- 上线变更：保留静态服务，只安装同域预览路由与 `gateway`，公告通过验收的目标。
  回退时先撤路由、校验并 reload，再按授权只停 `gateway`，不要执行 `docker compose down`。
  正常站点与 Web 示例保持原静态路径。接入和回退均不随静态发版自动执行。
