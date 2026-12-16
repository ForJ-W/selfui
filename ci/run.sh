# 必须在设置 LD_PRELOAD 后启动新的 Bash，才能拦截 Termux 的 shebang exec。
set -eu
exec </dev/null
case "${1:-}" in
    ci)
        case "${SELFUI_CI_PROVIDER:-onedev}" in
            onedev) node ci/check-worker.mjs ;;
            forgejo) ;;
            *) echo "未知的 SelfUI CI 提供方" >&2; exit 2 ;;
        esac
        npm ci --cache .npm --prefer-offline
        npm run audit:dependencies
        npm run native:snapshots:pull
        npm run release:check
        npm run ci:artifacts
        ;;
    publish) node artifacts/ci/runner/publish.mjs ;;
    deploy) node artifacts/ci/runner/deploy.mjs ;;
    *) echo "未知的 SelfUI CI 阶段" >&2; exit 2 ;;
esac
