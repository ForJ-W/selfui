# 必须在设置 LD_PRELOAD 后启动新的 Bash，才能拦截 Termux 的 shebang exec。
set -eu
exec </dev/null
case "${1:-}" in
    ci)
        node scripts/ci/check-worker.mjs
        npm ci --cache .npm --prefer-offline
        npm run audit:dependencies
        npm run release:check
        npm run ci:artifacts
        ;;
    publish) node ci-artifacts/ci/publish.mjs ;;
    deploy) node ci-artifacts/ci/deploy.mjs ;;
    *) echo "未知的 SelfUI CI 阶段" >&2; exit 2 ;;
esac
