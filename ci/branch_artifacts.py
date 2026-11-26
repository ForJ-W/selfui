"""Restore digest-verified artifacts from the already successful branch job."""
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import quote

from branch_gate import parser, require, save_receipt, tag_build


ROOTS = {"service": "artifacts/ci", "selfui": "artifacts/ci", "wen": "artifacts/ci"}
MAX_BYTES = 16 * 1024**3
MAX_WEN = 512 * 1024**2
SELFUI_SCRIPTS = {**{name: "ci/" + name for name in
                     ("lib.mjs", "publish.mjs", "deploy.mjs", "runner-env.sh", "run.sh")},
                  "deploy.py": "deploy/mac-selfui/deploy.py"}


def artifact_path(value):
    require(isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*", value)
            and all(part.casefold() not in (".", "..", ".git") and not part.endswith(".")
                    for part in value.split("/")), "Unsafe artifact path")
    return value


def sha256(value):
    require(isinstance(value, str) and re.fullmatch(r"[0-9a-f]{64}", value), "Invalid SHA256 in branch manifest")
    return "sha256", bytes.fromhex(value)


def sha512(integrity):
    require(isinstance(integrity, str) and re.fullmatch(r"sha512-[A-Za-z0-9+/]{86}==", integrity),
            "Invalid SHA512 integrity in SelfUI branch manifest")
    return "sha512", base64.b64decode(integrity[7:], validate=True)


def artifact_entries(layout, manifest, build):
    require(isinstance(manifest, dict) and manifest.get("commit") == build["commit"],
            "Branch artifact commit does not match the verified build")
    if layout == "wen":
        require(manifest.get("project") == build["project"]
                and manifest.get("component") == build["project"].rsplit("-", 1)[-1],
                "Wrong Wen artifact project or component")
        size = manifest.get("size")
        require(type(size) is int and 0 < size <= MAX_WEN, "Invalid Wen artifact size")
        return {"bundle.tar.gz": (*sha256(manifest.get("sha256")), size)}
    require(manifest.get("schema") == 1, "Invalid branch artifact schema")
    if layout == "service":
        files = manifest.get("files")
        require(manifest.get("project") == build["project"] and isinstance(files, dict)
                and "ci/pipeline.py" in files and 0 < len(files) <= 500, "Invalid service artifact manifest")
        return {artifact_path(name): (*sha256(digest), None) for name, digest in files.items()}

    packages, site = manifest.get("packages"), manifest.get("site")
    require(isinstance(packages, list) and 0 < len(packages) <= 50 and isinstance(site, dict)
            and site.get("file") == "site.tar.gz", "Invalid SelfUI artifact manifest")
    results = {"site.tar.gz": (*sha512(site.get("integrity")), None)}
    for item in packages:
        require(isinstance(item, dict), "Invalid SelfUI package artifact")
        name = artifact_path(item.get("file"))
        require(re.fullmatch(r"packages/[^/]+\.tgz", name) and name not in results, "Invalid SelfUI package path")
        results[name] = (*sha512(item.get("integrity")), None)
    return results


def download(api, prefix, name, destination, expected, limit):
    algorithm, digest, size = expected
    hasher = hashlib.new(algorithm)
    total = 0
    with api.get(prefix + quote(name, safe="/"), "application/octet-stream") as response, destination.open("xb") as out:
        while block := response.read(1024 * 1024):
            total += len(block)
            require(total <= limit and (size is None or total <= size), "Branch artifact exceeds its size limit")
            hasher.update(block)
            out.write(block)
    require((size is None or size == total) and hasher.digest() == digest,
            "Branch artifact size or digest mismatch: " + name)
    return total


def restore(api, build, layout):
    root = ROOTS[layout]
    prefix = f"/artifacts/{build['buildId']}/contents/{root}/"
    manifest_name = "artifact.json" if layout == "wen" else "manifest.json"
    # OneDev exposes artifact bytes as octet-stream. Parse the trusted, bounded manifest
    # with the same JSON-size limit used for the build lookup.
    with api.get(prefix + manifest_name, "application/octet-stream") as source:
        manifest_bytes = source.read(4 * 1024**2 + 1)
    require(len(manifest_bytes) <= 4 * 1024**2, "Branch artifact manifest exceeds the size limit")
    entries = artifact_entries(layout, json.loads(manifest_bytes), build)
    require(len({name.casefold() for name in entries}) == len(entries)
            and manifest_name not in {name.casefold() for name in entries}, "Conflicting branch artifact paths")
    destination = Path(root)
    require(not destination.parent.is_symlink() and not destination.exists() and not destination.is_symlink(),
            "Branch artifact destination is not a fresh directory")
    destination.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="one-branch-", dir=destination.parent.resolve()) as folder:
        staging = Path(folder) / "staged"
        staging.mkdir()
        (staging / manifest_name).write_bytes(manifest_bytes)
        remaining = MAX_BYTES
        for name, expected in sorted(entries.items()):
            path = staging.joinpath(*name.split("/"))
            path.parent.mkdir(parents=True, exist_ok=True)
            if layout == "service" and name.startswith("ci/"):
                # The manifest locks the executable files, but they must come
                # from the exact release checkout, not from artifact storage.
                source = Path(name)
                require(not source.is_symlink() and not any(p.is_symlink() for p in source.parents)
                        and source.is_file(), "Missing checked-out CI file: " + name)
                algorithm, digest, _ = expected
                with source.open("rb") as stream:
                    data = stream.read(4 * 1024**2 + 1)
                require(len(data) <= min(4 * 1024**2, remaining) and hashlib.new(algorithm, data).digest() == digest,
                        "Checked-out CI file differs from branch artifact manifest: " + name)
                path.write_bytes(data)
                remaining -= len(data)
            else:
                remaining -= download(api, prefix, name, path, expected, remaining)
        if layout == "selfui":
            runner = staging / "runner"
            runner.mkdir()
            for name, source in SELFUI_SCRIPTS.items():
                path = Path(source)
                require(path.is_file() and not path.is_symlink(), "Missing SelfUI release script in tag checkout")
                shutil.copyfile(path, runner / name)
        staging.rename(destination)


if __name__ == "__main__":
    try:
        cmd = parser()
        cmd.add_argument("--layout", choices=ROOTS, required=True)
        args = cmd.parse_args()
        api, build = tag_build(args)
        restore(api, build, args.layout)
        save_receipt(build)
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(f"Branch artifact restore failed: {exc}")
