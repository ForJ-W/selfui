"""SelfUI 静态站发布：保留旧资源，原子替换入口，失败恢复，不重启容器。"""
import argparse
import base64
import contextlib
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import tarfile
import tempfile
import time
import urllib.parse
import urllib.request

VERSION = re.compile(r"^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$")


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def safe_target(root, name):
    if not isinstance(name, str) or not name or "\\" in name or "\0" in name:
        raise ValueError("无效的站点路径")
    pieces = name.split("/")
    if name.startswith("/") or any(p in ("", ".", "..") for p in pieces):
        raise ValueError("站点路径越界")
    root = Path(root).resolve()
    target = root.joinpath(*pieces)
    cursor = target
    while cursor != root:
        if cursor.is_symlink():
            raise ValueError("发布目录不允许符号链接")
        cursor = cursor.parent
    if root not in target.resolve().parents:
        raise ValueError("站点路径越界")
    return target


def atomic_write(target, data):
    target.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=".selfui-", dir=str(target.parent))
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(temporary, 0o644)
        os.replace(temporary, target)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def validate_manifest(manifest):
    if manifest.get("schema") != 1 or not VERSION.fullmatch(manifest.get("version", "")):
        raise ValueError("只接受正式版本的发布清单")
    if not re.fullmatch(r"[a-f0-9]{40}", manifest.get("commit", "")):
        raise ValueError("发布清单缺少源提交")
    files = manifest.get("site", {}).get("files", {})
    if not files.get("index.html") or not files.get("selfui-release.json"):
        raise ValueError("站点入口和版本信息不可缺少")
    if len(files) > 10000:
        raise ValueError("站点文件数超过安全上限")
    for name, value in files.items():
        safe_target(Path.cwd(), name)
        if not isinstance(value, str) or not re.fullmatch(r"[a-f0-9]{64}", value):
            raise ValueError("无效的站点文件摘要")


def extract_site(archive, destination, manifest):
    validate_manifest(manifest)
    data = Path(archive).read_bytes()
    integrity = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if integrity != manifest["site"]["integrity"]:
        raise ValueError("站点归档完整性不匹配")
    found = set()
    total = 0
    with tarfile.open(archive, "r:gz") as source:
        for member in source:
            if member.isdir():
                if ".." in member.name.split("/") or member.name.startswith("/"):
                    raise ValueError("归档目录越界")
                continue
            if not member.isfile() or member.issym() or member.islnk():
                raise ValueError("归档只允许普通文件")
            if member.name.startswith("/") or ".." in member.name.split("/"):
                raise ValueError("归档路径越界")
            name = str(PurePosixPath(member.name))
            if name in found or name not in manifest["site"]["files"]:
                raise ValueError("归档包含重复或未声明文件")
            total += member.size
            if total > 250 * 1024 * 1024:
                raise ValueError("归档展开体积超过安全上限")
            content = source.extractfile(member).read()
            if sha256(content) != manifest["site"]["files"][name]:
                raise ValueError("站点文件摘要不匹配: " + name)
            atomic_write(safe_target(destination, name), content)
            found.add(name)
    if found != set(manifest["site"]["files"]):
        raise ValueError("归档文件集合与清单不一致")
    release = json.loads((Path(destination) / "selfui-release.json").read_text())
    if release != {"version": manifest["version"], "commit": manifest["commit"]}:
        raise ValueError("站点公开版本与发布清单不一致")


def version_tuple(value):
    if not VERSION.fullmatch(value):
        raise ValueError("现役站点版本记录无效")
    return tuple(map(int, value.split(".")))


def activate_release(staged, html, record, manifest, probe, identity):
    """probe 是真实入口验收；测试可以注入隔离文件系统探针。"""
    validate_manifest(manifest)
    html, record, staged = Path(html), Path(record), Path(staged)
    if html.is_symlink() or not html.is_dir():
        raise ValueError("必须保留已有 html 挂载目录，不允许替换目录或联接")
    previous = {}
    for name in ("index.html", "selfui-release.json"):
        target = safe_target(html, name)
        previous[name] = target.read_bytes() if target.exists() else None
    if previous["index.html"] is None:
        raise ValueError("现役站点缺少入口，拒绝自动接管未知状态")
    current = json.loads(previous["selfui-release.json"]) if previous["selfui-release.json"] else None
    before = identity()
    if current:
        comparison = version_tuple(current["version"])
        requested = version_tuple(manifest["version"])
        if comparison > requested:
            raise ValueError("现役版本更新，拒绝过期构建回退")
        if comparison == requested:
            if current["commit"] != manifest["commit"]:
                raise ValueError("同版本来自其他提交，禁止覆盖")
            probe(manifest["site"]["files"])
            after = identity()
            if after != before:
                raise RuntimeError("验收期间容器身份发生变化")
            return {"status": "successful", "version": manifest["version"], "commit": manifest["commit"], "reused": True, "containerBefore": before, "containerAfter": after}
    record.mkdir(parents=True, exist_ok=True)
    atomic_write(record / "previous-index.html", previous["index.html"])
    if previous["selfui-release.json"]:
        atomic_write(record / "previous-selfui-release.json", previous["selfui-release.json"])
    overwritten = {}
    switched = False
    try:
        for name, expected in manifest["site"]["files"].items():
            data = safe_target(staged, name).read_bytes()
            if sha256(data) != expected:
                raise ValueError("待发布文件在验证后发生变化")
            if name in ("index.html", "selfui-release.json"):
                continue
            target = safe_target(html, name)
            old = target.read_bytes() if target.exists() else None
            if old is not None and old != data and name.startswith("assets/"):
                raise ValueError("哈希资源路径发生内容碰撞，拒绝覆盖旧客户端资源")
            if old != data:
                if old is not None:
                    overwritten[name] = old
                    atomic_write(safe_target(record / "previous-files", name), old)
                atomic_write(target, data)
        # 挂载目录本身不换 inode。新资源全部存在之后，最后原子切换入口。
        switched = True
        atomic_write(html / "index.html", (staged / "index.html").read_bytes())
        atomic_write(html / "selfui-release.json", (staged / "selfui-release.json").read_bytes())
        probe(manifest["site"]["files"])
        after = identity()
        if after != before:
            raise RuntimeError("发布期间容器身份、启动时间或重启次数发生变化")
        return {"status": "successful", "version": manifest["version"], "commit": manifest["commit"], "previous": current, "reused": False, "verifiedFiles": len(manifest["site"]["files"]), "containerBefore": before, "containerAfter": after}
    except Exception as error:
        try:
            if switched:
                for name, data in previous.items():
                    target = safe_target(html, name)
                    if data is None:
                        if target.exists():
                            target.unlink()
                    else:
                        atomic_write(target, data)
            for name, data in overwritten.items():
                atomic_write(safe_target(html, name), data)
            # 新增哈希资源不删除，避免切换窗口中已拿到新版 HTML 的客户端出现 404。
            expected = {"index.html": sha256(previous["index.html"])}
            if previous["selfui-release.json"]:
                expected["selfui-release.json"] = sha256(previous["selfui-release.json"])
            probe(expected)
        except Exception as rollback:
            raise RuntimeError("发布失败且回退验收失败: %s; %s" % (error, rollback)) from error
        raise RuntimeError("发布失败，原入口已恢复并验收: " + str(error)) from error


@contextlib.contextmanager
def deployment_lock(root):
    import fcntl
    with open(Path(root) / ".deployment.lock", "a+") as stream:
        os.chmod(stream.name, 0o600)
        deadline = time.monotonic() + 120
        while True:
            try:
                fcntl.flock(stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() > deadline:
                    raise RuntimeError("等待 SelfUI 部署锁超时")
                time.sleep(1)
        try:
            yield
        finally:
            fcntl.flock(stream, fcntl.LOCK_UN)


def docker_identity():
    return subprocess.check_output(["/usr/local/bin/docker", "inspect", "selfui", "--format", "{{.Id}}|{{.State.StartedAt}}|{{.RestartCount}}"], text=True).strip()


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def real_probe(site, files):
    for name, expected in files.items():
        relative = urllib.parse.quote(name, safe="/")
        data = subprocess.check_output(["/usr/local/bin/docker", "exec", "selfui", "curl", "--fail", "--silent", "--show-error", "--max-time", "20", "http://127.0.0.1/" + relative])
        if sha256(data) != expected:
            raise RuntimeError("容器实际提供的文件不匹配: " + name)
        if name in ("index.html", "selfui-release.json", "llms.txt", "llms-full.txt") or name.endswith((".js", ".css")):
            request = urllib.request.Request(site + "/" + relative + "?selfui-check=" + expected, headers={"Cache-Control": "no-cache"})
            with urllib.request.build_opener(NoRedirect).open(request, timeout=30) as response:
                if response.status != 200 or sha256(response.read()) != expected:
                    raise RuntimeError("公网入口内容不匹配: " + name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", required=True)
    parser.add_argument("--release", required=True)
    parser.add_argument("--site", required=True)
    args = parser.parse_args()
    root = Path(args.root)
    release = Path(args.release)
    if root.is_symlink() or root.resolve() != (Path.home() / "home/selfui").resolve() or args.site != "https://selfui.shenmo.club":
        raise ValueError("拒绝修改未授权的部署目录或站点")
    if release.parent != root / "releases" or release.is_symlink() or release.parent.is_symlink():
        raise ValueError("发布目录必须位于 SelfUI releases 中")
    manifest = json.loads((release / "incoming/manifest.json").read_text())
    validate_manifest(manifest)
    if release.name != manifest["version"] + "-" + manifest["commit"]:
        raise ValueError("发布路径与版本提交不一致")
    staged = None
    with deployment_lock(root):
        try:
            staged = Path(tempfile.mkdtemp(prefix="staged-", dir=str(release)))
            extract_site(release / "incoming/site.tar.gz", staged, manifest)
            result = activate_release(staged, root / "html", release, manifest, lambda files: real_probe(args.site, files), docker_identity)
            atomic_write(release / "deployment-result.json", (json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode())
            print(json.dumps(result, ensure_ascii=False))
        except Exception as error:
            result = {"status": "failed", "version": manifest["version"], "commit": manifest["commit"], "error": str(error)}
            atomic_write(release / "deployment-result.json", (json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode())
            raise
        finally:
            if staged and staged.parent.resolve() == release.resolve() and staged.name.startswith("staged-"):
                shutil.rmtree(staged)


if __name__ == "__main__":
    main()
