"""Require an existing successful OneDev branch build. Never submit a job."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener


BASE = "https://dev.shenmo.club/~api"
SHA = re.compile(r"[0-9a-f]{40}")
RECEIPT = Path("artifacts/ci/source-ci.json")


class GateError(ValueError):
    pass


def require(ok, message):
    if not ok:
        raise GateError(message)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class OneDev:
    def __init__(self, token):
        require(re.fullmatch(r"[A-Za-z0-9._~+/=-]{16,512}", token),
                "Missing or invalid OneDev access-token for reading the branch build")
        self.token = token
        self.opener = build_opener(NoRedirect())

    def get(self, path, accept):
        request = Request(BASE + path, headers={"Authorization": "Bearer " + self.token, "Accept": accept})
        try:
            response = self.opener.open(request, timeout=60)
        except HTTPError as exc:
            raise GateError(f"OneDev read failed (HTTP {exc.code}); release blocked") from None
        except (URLError, TimeoutError):
            raise GateError("OneDev read failed; release blocked") from None
        if response.status != 200:
            response.close()
            raise GateError("OneDev did not return a complete successful response")
        return response

    def json(self, path):
        limit = 4 * 1024 * 1024
        with self.get(path, "application/json") as response:
            data = response.read(limit + 1)
        require(len(data) <= limit, "OneDev JSON response exceeds the size limit")
        try:
            return json.loads(data)
        except (ValueError, UnicodeError):
            raise GateError("OneDev returned invalid JSON") from None


def verified_build(api, project_id, project, branch, job, commit):
    require(re.fullmatch(r"[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)+", project), "Invalid OneDev project")
    require(branch in ("main", "shenmo") and re.fullmatch(r"[A-Za-z0-9_-]+", job)
            and project_id > 0 and SHA.fullmatch(commit), "Invalid branch build lookup")
    query = (f'"Commit" is "{project}:{commit}" and "Branch" is "{branch}" and "Job" is "{job}" '
             'order by "Number" desc')
    builds = api.json("/builds?" + urlencode({"query": query, "count": 1, "offset": 0}))
    require(isinstance(builds, list) and len(builds) == 1 and isinstance(builds[0], dict),
            "No exact branch build found; wait for branch CI, do not rerun tests from the tag")
    build = builds[0]
    branch_ref = "refs/heads/" + branch
    require(build.get("projectId") == project_id and build.get("jobName") == job
            and build.get("commitHash") == commit and build.get("refName") == branch_ref
            and build.get("requestId") is None and build.get("issueId") is None,
            "OneDev build is not the exact project, commit, and branch job")
    require(build.get("status") == "SUCCESSFUL", "The matching branch build has not succeeded")
    require(all(type(build.get(key)) is int and build[key] > 0 for key in ("id", "number")),
            "Invalid OneDev build identity")
    return {"project": project, "projectId": project_id, "commit": commit, "ref": branch_ref,
            "job": job, "buildId": build["id"], "buildNumber": build["number"]}


def tag_build(args):
    commit = os.environ.get("CI_COMMIT", "")
    require(SHA.fullmatch(commit) and re.fullmatch(r"refs/tags/[A-Za-z0-9_.-]+", os.environ.get("CI_REF", "")),
            "Source gate requires a tag and a full CI commit")
    token = os.environ.pop("CI_BUILD_READ_TOKEN", "")
    actual = subprocess.check_output(["git", "rev-parse", "--verify", "HEAD^{commit}"],
                                     text=True, stderr=subprocess.DEVNULL, timeout=15).strip()
    require(actual == commit, "Release checkout differs from the job commit")
    api = OneDev(token)
    return api, verified_build(api, args.project_id, os.environ.get("CI_PROJECT", ""), args.branch, args.job, commit)


def save_receipt(build):
    require(not RECEIPT.parent.is_symlink() and not RECEIPT.parent.parent.is_symlink(),
            "Symlinked release receipt directory")
    RECEIPT.parent.mkdir(parents=True, exist_ok=True)
    with RECEIPT.open("x", encoding="utf-8") as out:
        json.dump(build, out, ensure_ascii=False, indent=2)
        out.write("\n")
    print(f"Using existing branch CI #{build['buildNumber']} ({build['buildId']}) for {build['commit']}", flush=True)


def parser():
    cmd = argparse.ArgumentParser(description=__doc__)
    cmd.add_argument("--project-id", type=int, required=True)
    cmd.add_argument("--branch", choices=("main", "shenmo"), required=True)
    cmd.add_argument("--job", required=True)
    return cmd


if __name__ == "__main__":
    try:
        _, build = tag_build(parser().parse_args())
        save_receipt(build)
    except (GateError, OSError, subprocess.SubprocessError) as exc:
        sys.exit(f"Release source gate failed: {exc}")
