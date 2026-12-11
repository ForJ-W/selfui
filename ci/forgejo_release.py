"""Promote an exact, successful Forgejo run; never execute files from its archive."""
import base64
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener
import zipfile

ORIGIN = "https://for.shenmo.club"
PROJECTS = {"ui/selfui": (46, "npm", "selfui-release"),
            "wen/wen-web": (31, "wen-web", "wen-web-release")}
PACKAGE_NAMES = ("utils", "core", "application", "auth", "account")
VERSION = re.compile(r"[1-9][0-9]*\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)", re.ASCII)
COMMIT = re.compile(r"[a-f0-9]{40}", re.ASCII)
HASH = re.compile(r"[a-f0-9]{64}", re.ASCII)
MAX_BYTES = 64 * 1024**2
MAX_JSON = 4 * 1024**2


class Failure(ValueError):
    pass


def require(ok, message):
    if not ok:
        raise Failure(message)


def positive(value):
    return type(value) is int and value > 0


class DirectOnly(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Forgejo:
    def __init__(self, repo, token):
        require(repo in PROJECTS, "Invalid Forgejo project")
        require(re.fullmatch(r"[A-Za-z0-9._~+/=-]{16,512}", token), "Missing Forgejo artifact read token")
        self.base = f"{ORIGIN}/api/v1/repos/{repo}"
        self.token = token
        self.opener = build_opener(DirectOnly())

    def read(self, route, limit, accept):
        query = Request(self.base + route, headers={"Accept": accept, "Authorization": f"token {self.token}"})
        try:
            with self.opener.open(query, timeout=60) as response:
                require(response.status == 200, "Unexpected Forgejo API response")
                data = response.read(limit + 1)
        except HTTPError as exc:
            raise Failure(f"Forgejo {route.split('?')[0]} returned HTTP {exc.code}") from None
        except (URLError, TimeoutError):
            raise Failure("Forgejo read failed") from None
        require(len(data) <= limit, "Forgejo response exceeds size limit")
        return data

    def json(self, route):
        return json.loads(self.read(route, MAX_JSON, "application/json"))


def matching_runs(runs, repo, phase, commit, tag, current_run_id=None):
    is_release = phase in ("release", "current-release")
    workflow = "release.yml" if is_release else "ci.yml"
    refs = (tag, "refs/tags/" + tag) if is_release else ("main", "refs/heads/main")
    if phase == "current-release":
        require(positive(current_run_id), "Missing Forgejo current run ID")
    project_id = PROJECTS[repo][0]
    candidates = []
    for run in runs:
        identity = run.get("repository") or {}
        if phase == "branch":
            status_ok = run.get("status") == "success"
            id_ok = True
        elif phase == "current-release":
            status_ok = run.get("status") in ("running", "waiting", "in_progress", "success")
            id_ok = run.get("id") == current_run_id
        else:
            allowed_statuses = ("success", "failure") if repo == "ui/selfui" else ("success",)
            status_ok = run.get("status") in allowed_statuses
            id_ok = not positive(current_run_id) or run.get("id") != current_run_id
        if (identity.get("id") == project_id and identity.get("full_name") == repo
                and run.get("commit_sha") == commit and run.get("workflow_id") == workflow
                and run.get("prettyref") in refs and status_ok and id_ok
                and run.get("event") == "push" and not run.get("is_ref_deleted")
                and not run.get("is_fork_pull_request") and positive(run.get("id"))):
            candidates.append(run)
    return candidates


def choose_run(runs, repo, phase, commit, tag, current_run_id=None):
    is_release = phase in ("release", "current-release")
    workflow = "release.yml" if is_release else "ci.yml"
    candidates = matching_runs(runs, repo, phase, commit, tag, current_run_id=current_run_id)
    require(candidates, f"No successful Forgejo {workflow} push for the exact commit and ref")
    return max(candidates, key=lambda run: run["id"])


def artifact_source(api, repo, phase, commit, tag, current_run_id=None):
    run_path = "/actions/runs?" + urlencode({"head_sha": commit, "limit": 50})
    payload = api.json(run_path)
    handle = "CI" if phase == "branch" else "Publish"
    name = PROJECTS[repo][1 if phase == "branch" else 2]
    if phase in ("branch", "current-release"):
        run = choose_run(payload["workflow_runs"], repo, phase, commit, tag, current_run_id=current_run_id)
        run_id = run["id"]
        jobs = api.json(f"/actions/runs/{run_id}/jobs")
        require(any(job.get("name") == handle and job.get("status") == "success" for job in jobs),
                f"Forgejo run {run_id} does not contain the successful {handle} job")
        artifacts = api.json(f"/actions/runs/{run_id}/artifacts")
        matches = [a for a in artifacts if a.get("run_id") == run_id and a.get("name") == name
                   and a.get("expired") is False and positive(a.get("id"))]
        require(len(matches) == 1, f"Forgejo run {run_id} has no unambiguous available {name} artifact")
        return run_id, matches[0]["id"]
    candidates = sorted(
        matching_runs(payload["workflow_runs"], repo, phase, commit, tag, current_run_id=current_run_id),
        key=lambda run: run["id"],
        reverse=True,
    )
    require(candidates, "No successful Forgejo release.yml push for the exact commit and ref")
    for run in candidates:
        run_id = run["id"]
        jobs = api.json(f"/actions/runs/{run_id}/jobs")
        if not any(job.get("name") == handle and job.get("status") == "success" for job in jobs):
            continue
        artifacts = api.json(f"/actions/runs/{run_id}/artifacts")
        matches = [a for a in artifacts if a.get("run_id") == run_id and a.get("name") == name
                   and a.get("expired") is False and positive(a.get("id"))]
        require(len(matches) == 1, f"Forgejo run {run_id} has no unambiguous available {name} artifact")
        return run_id, matches[0]["id"]
    raise Failure(f"No Forgejo release.yml push run contains the successful {handle} job")


def archive_members(archive):
    results = {}
    seen = set()
    expanded_bytes = 0
    for info in archive.infolist():
        name = info.filename.rstrip("/")
        path = PurePosixPath(name)
        require(re.fullmatch(r"[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*", name)
                and all(part not in (".", "..") for part in name.split("/"))
                and path.as_posix() == name and (info.external_attr >> 16) & 0o170000 != 0o120000,
                "Unsafe artifact member")
        require(name.casefold() not in seen, "Duplicate artifact member")
        seen.add(name.casefold())
        expanded_bytes += info.file_size
        require(len(seen) <= 256 and expanded_bytes <= MAX_BYTES, "Artifact exceeds extraction limits")
        if not info.is_dir():
            results[name] = info
    return results


def read_member(archive, members, name, limit):
    info = members.get(name)
    require(info is not None and info.file_size <= limit, f"Missing or oversized artifact member: {name}")
    with archive.open(info) as stream:
        value = stream.read(limit + 1)
    require(len(value) == info.file_size and len(value) <= limit, f"Invalid artifact size: {name}")
    return value


def branch_receipt(repo, commit, run_id, artifact_id):
    return {"provider": "forgejo", "project": repo, "projectId": PROJECTS[repo][0],
            "commit": commit, "ref": "refs/heads/main", "workflow": "ci.yml", "job": "ci",
            "runId": run_id, "artifactId": artifact_id}


def require_receipt(receipt, repo, commit):
    run_id, artifact_id = receipt.get("runId"), receipt.get("artifactId")
    require(positive(run_id) and positive(artifact_id) and
            receipt == branch_receipt(repo, commit, run_id, artifact_id), "Forgejo source CI receipt mismatch")


def restore_members(archive, output, repo, phase, commit, tag):
    members = archive_members(archive)
    manifest_file = "manifest.json" if repo == "ui/selfui" else "artifact.json"
    metadata = read_member(archive, members, manifest_file, MAX_JSON)
    manifest = json.loads(metadata)
    require(manifest.get("commit") == commit, "Branch artifact source commit mismatch")
    checked = {manifest_file: metadata}
    if repo == "ui/selfui":
        require(manifest.get("schema") == 1 and manifest.get("version") == tag, "SelfUI version mismatch")
        packages = manifest["packages"]
        require([p.get("name") for p in packages] == [f"@selfui/{x}" for x in PACKAGE_NAMES],
                "Unexpected SelfUI package list")
        site = manifest["site"]
        files = {f"packages/selfui-{name}-{tag}.tgz": item for name, item in zip(PACKAGE_NAMES, packages)}
        files["site.tar.gz"] = site
        for path, entry in files.items():
            require(entry.get("file") == path, "Unexpected SelfUI archive path")
            value = read_member(archive, members, path, MAX_BYTES)
            digest = "sha512-" + base64.b64encode(hashlib.sha512(value).digest()).decode("ascii")
            require(digest == entry.get("integrity"), f"Integrity mismatch for {path}")
            checked[path] = value
    else:
        require(manifest.get("project") == repo and manifest.get("component") == "web", "Wen artifact scope mismatch")
        payload = read_member(archive, members, "bundle.tar.gz", MAX_BYTES)
        require(positive(manifest.get("size")) and len(payload) == manifest["size"]
                and hashlib.sha256(payload).hexdigest() == manifest.get("sha256"), "Wen bundle integrity mismatch")
        checked["bundle.tar.gz"] = payload
    if phase == "release":
        receipt = read_member(archive, members, "source-ci.json", MAX_JSON)
        require_receipt(json.loads(receipt), repo, commit)
        checked["source-ci.json"] = receipt
        if repo == "ui/selfui":
            checked["registry-report.json"] = read_member(archive, members, "registry-report.json", MAX_JSON)
    # Copy only the verified, explicit allowlist; never extract runner scripts.
    for name, value in checked.items():
        path = output / name
        path.parent.mkdir(exist_ok=True, parents=True)
        path.write_bytes(value)


def project_version():
    version = json.loads(Path("package.json").read_bytes()).get("version")
    require(isinstance(version, str) and VERSION.fullmatch(version), "Expected a stable project version")
    return version


def verify_checkout(repo, ref, sha, token):
    require(repo in PROJECTS and COMMIT.fullmatch(sha) and ref.startswith("refs/tags/"), "Exact version tag required")
    tag = ref.removeprefix("refs/tags/")
    require(VERSION.fullmatch(tag), "Expected a stable X.Y.Z release tag")
    require(re.fullmatch(r"[A-Za-z0-9._~+/=-]{16,512}", token), "Missing Forgejo job checkout token")
    url = f"{ORIGIN}/{repo}.git"
    key = base64.b64encode(f"x-access-token:{token}".encode()).decode("ascii")
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_TRACE") and k != "GIT_CURL_VERBOSE"}
    env.update(GIT_TERMINAL_PROMPT="0", RELEASE_GIT_AUTH="Authorization: Basic " + key)

    def git(*args):
        return subprocess.check_output(["git", "-c", "http.followRedirects=false", "-c", "credential.helper=",
                                        f"--config-env=http.{url}.extraHeader=RELEASE_GIT_AUTH", *args],
                                       text=True, env=env, timeout=180).strip()

    require(git("rev-parse", "HEAD^{commit}") == sha, "The checkout must be the workflow commit")
    require(project_version() == tag, "Tag differs from committed version")
    git("fetch", "--quiet", "--no-tags", "--no-recurse-submodules", url,
        "+refs/heads/main:refs/remotes/forgejo-release/main", f"+{ref}:refs/remotes/forgejo-release/tag")
    require(git("rev-parse", "refs/remotes/forgejo-release/tag^{commit}") == sha, "Live Forgejo release tag points elsewhere")
    git("merge-base", "--is-ancestor", sha, "refs/remotes/forgejo-release/main")
    return tag


def main(phase):
    repo = os.environ.get("FORGEJO_REPOSITORY", "")
    ref = os.environ.get("FORGEJO_REF", "")
    commit = os.environ.get("FORGEJO_SHA", "")
    token = os.environ.get("FORGEJO_TOKEN", "")
    require(repo in PROJECTS and COMMIT.fullmatch(commit), "Wrong Forgejo project or commit")
    require(os.environ.get("FORGEJO_SERVER_URL", "").rstrip("/") == ORIGIN, "Wrong Forgejo instance")
    api = Forgejo(repo, token)
    if phase == "probe":
        require(ref == "refs/heads/main", "Run read-only deployment preflight on main")
        run_id, artifact_id = artifact_source(api, repo, "branch", commit, "")
        data = api.read(f"/actions/artifacts/{artifact_id}/zip", MAX_BYTES, "application/octet-stream")
        with TemporaryDirectory(prefix="forgejo-probe-") as folder, zipfile.ZipFile(io.BytesIO(data)) as archive:
            restore_members(archive, Path(folder), repo, "branch", commit, project_version())
        print(f"Read-only preflight: verified Forgejo push run {run_id}, artifact {artifact_id}, {len(data)} bytes")
        return
    require(phase in ("branch", "release", "current-release"), "Unknown restoration stage")
    tag = verify_checkout(repo, ref, commit, token)
    run_id_env = os.environ.get("FORGEJO_RUN_ID", "")
    if phase == "current-release":
        require(re.fullmatch(r"[1-9][0-9]*", run_id_env), "Missing Forgejo current run ID")
        current_run_id = int(run_id_env)
        run_id, artifact_id = artifact_source(api, repo, "current-release", commit, tag, current_run_id=current_run_id)
        restore_phase = "release"
    else:
        current_run_id = int(run_id_env) if re.fullmatch(r"[1-9][0-9]*", run_id_env) else None
        run_id, artifact_id = artifact_source(api, repo, phase, commit, tag, current_run_id=current_run_id)
        require(str(run_id) != run_id_env, "A job cannot provide its own upstream release proof")
        restore_phase = phase
    parent = Path("artifacts")
    destination = parent / "ci"
    require(not parent.is_symlink() and not os.path.lexists(destination), "Artifact destination must be fresh")
    parent.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="forgejo-release-", dir=parent.resolve()) as folder:
        temp = Path(folder)
        archive = temp / "forgejo.zip"
        archive.write_bytes(api.read(f"/actions/artifacts/{artifact_id}/zip", MAX_BYTES, "application/octet-stream"))
        output = temp / "checked"
        output.mkdir()
        with zipfile.ZipFile(archive) as reader:
            restore_members(reader, output, repo, restore_phase, commit, tag)
        if phase == "branch":
            (output / "source-ci.json").write_text(json.dumps(branch_receipt(repo, commit, run_id, artifact_id),
                                                              indent=2) + "\n", encoding="utf-8")
        output.rename(destination)
    print(f"Restored Forgejo {phase} run {run_id}, artifact {artifact_id}, exact commit {commit}")


if __name__ == "__main__":
    try:
        require(len(sys.argv) == 2, "Require branch, release, current-release or probe")
        main(sys.argv[1])
    except (ValueError, TypeError, KeyError, OSError, AttributeError, zipfile.BadZipFile, subprocess.SubprocessError) as exc:
        sys.exit(f"Forgejo release blocked: {exc}")
