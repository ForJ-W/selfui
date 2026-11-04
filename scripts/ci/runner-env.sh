# 被 OneDev 的 POSIX shell 加载，不修改 Runner 的全局配置。
export TZ=Asia/Shanghai
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=1024}"
if [ -d /data/data/com.termux/files/usr ]; then
    PREFIX="${PREFIX:-/data/data/com.termux/files/usr}"
    export PREFIX PATH="$PREFIX/bin:$PATH"
    test -r "$PREFIX/lib/libtermux-exec.so"
    export LD_PRELOAD="$PREFIX/lib/libtermux-exec.so${LD_PRELOAD:+:$LD_PRELOAD}"
    export TMPDIR="${TMPDIR:-$PREFIX/tmp}"
fi
exec </dev/null
