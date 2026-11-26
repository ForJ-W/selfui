# 仅供固定的 P60 Termux 执行器加载，不修改 Runner 全局配置。
set -eu
export TZ=Asia/Shanghai
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=1024}"
: "${PREFIX:=/data/data/com.termux/files/usr}"
export PREFIX
export PATH="$PREFIX/bin:$PATH"
test -r "$PREFIX/lib/libtermux-exec.so"
export LD_PRELOAD="$PREFIX/lib/libtermux-exec.so${LD_PRELOAD:+:$LD_PRELOAD}"
export TMPDIR="${TMPDIR:-$PREFIX/tmp}"
command -v node
command -v npm
exec </dev/null
