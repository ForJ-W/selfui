import hashlib
import io
import json
import os
import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from forgejo_release import Failure, artifact_source, choose_run, main, restore_members, verify_checkout

SHA = "1" * 40


def run(repo, project_id, run_id=12, **overrides):
    return dict({"id": run_id, "repository": {"id": project_id, "full_name": repo},
                 "workflow_id": "ci.yml", "prettyref": "main", "event": "push",
                 "status": "success", "commit_sha": SHA, "is_ref_deleted": False,
                 "is_fork_pull_request": False}, **overrides)


class ForgejoReleaseTests(unittest.TestCase):
    def test_verify_checkout_fetches_live_tag_into_staging_ref(self):
        calls = []
        def fake_check_output(cmd, **kwargs):
            calls.append(cmd)
            if "rev-parse" in cmd:
                return SHA + "\n"
            return ""
        with patch("forgejo_release.project_version", return_value="1.1.18"), \
                patch("forgejo_release.subprocess.check_output", side_effect=fake_check_output):
            tag = verify_checkout("ui/selfui", "refs/tags/1.1.18", SHA, "synthetic-forgejo-job-token")
        self.assertEqual(tag, "1.1.18")
        fetch_cmd = [c for c in calls if "fetch" in c][0]
        self.assertIn("+refs/tags/1.1.18:refs/remotes/forgejo-release/tag", fetch_cmd)
        rev_cmds = [c for c in calls if "rev-parse" in c]
        self.assertIn("refs/remotes/forgejo-release/tag^{commit}", rev_cmds[-1])

    def test_cross_run_reads_only_use_the_builtin_job_token(self):
        token = "synthetic-forgejo-job-token"
        env = {"FORGEJO_REPOSITORY": "ui/selfui", "FORGEJO_SHA": SHA,
               "FORGEJO_SERVER_URL": "https://for.shenmo.club", "FORGEJO_TOKEN": token,
               "FORGEJO_ARTIFACT_TOKEN": "synthetic-legacy-token"}
        with patch.dict(os.environ, env, clear=True), \
                patch("forgejo_release.Forgejo", side_effect=Failure("stop after selecting credential")) as api:
            with self.assertRaisesRegex(Failure, "stop after selecting credential"):
                main("probe")
        api.assert_called_once_with("ui/selfui", token)

    def test_exact_successful_non_fork_push_not_a_dispatch_or_foreign_run(self):
        repo = "wen/wen-web"
        data = [run(repo, 31), run(repo, 31, 13, event="workflow_dispatch"),
                run(repo, 31, 14, prettyref="refs/tags/1.0.13"),
                run(repo, 31, 15, status="running"), run(repo, 31, 16, commit_sha="2" * 40),
                run(repo, 999, 17), run(repo, 31, 18, is_fork_pull_request=True),
                run(repo, 31, 19, is_ref_deleted=True)]
        self.assertEqual(choose_run(data, repo, "branch", SHA, "1.0.13")["id"], 12)
        with self.assertRaises(Failure):
            choose_run(data[1:], repo, "branch", SHA, "1.0.13")

    def test_deploy_requires_successful_push_of_the_exact_release_tag(self):
        repo = "ui/selfui"
        x = run(repo, 46, workflow_id="release.yml", prettyref="1.1.15")
        with self.assertRaises(Failure):
            choose_run([x, run(repo, 46)], repo, "release", SHA, "1.1.16")
        self.assertEqual(choose_run([x], repo, "release", SHA, "1.1.15")["id"], 12)

    def test_read_only_probe_rejects_a_zip_with_corrupt_artifact_bytes(self):
        repo = "wen/wen-web"
        source = io.BytesIO()
        with zipfile.ZipFile(source, "w") as archive:
            archive.writestr("artifact.json", json.dumps({"project": repo, "component": "web",
                "commit": SHA, "size": 1, "sha256": hashlib.sha256(b"x").hexdigest()}))
            archive.writestr("bundle.tar.gz", b"z")
        with patch.dict(os.environ, {"FORGEJO_REPOSITORY": repo, "FORGEJO_SHA": SHA,
                                    "FORGEJO_REF": "refs/heads/main", "FORGEJO_TOKEN": "fixture-not-a-real-token",
                                    "FORGEJO_SERVER_URL": "https://for.shenmo.club"}, clear=True), \
                patch("forgejo_release.project_version", return_value="1.0.13"), \
                patch("forgejo_release.artifact_source", return_value=(12, 34)), \
                patch("forgejo_release.Forgejo.read", return_value=source.getvalue()):
            with self.assertRaisesRegex(Failure, "Wen bundle integrity mismatch"):
                main("probe")

    def test_wen_only_restores_verified_artifact_files(self):
        repo = "wen/wen-web"
        data = b"bundle bytes"
        manifest = {"project": repo, "component": "web", "commit": SHA,
                    "size": len(data), "sha256": hashlib.sha256(data).hexdigest()}
        for payload, extra, ok in [(data, {}, True), (b"corrupt", {}, False),
                                   (data, {"../foreign.sh": b"x"}, False),
                                   (data, {"BUNDLE.tar.gz": data}, False)]:
            source = io.BytesIO()
            with zipfile.ZipFile(source, "w") as z:
                z.writestr("artifact.json", json.dumps(manifest))
                z.writestr("bundle.tar.gz", payload)
                for name, body in extra.items():
                    z.writestr(name, body)
            source.seek(0)
            with TemporaryDirectory() as tmp, zipfile.ZipFile(source) as z:
                target = Path(tmp)
                if not ok:
                    with self.assertRaises(Failure):
                        restore_members(z, target, repo, "branch", SHA, "1.0.13")
                    continue
                restore_members(z, target, repo, "branch", SHA, "1.0.13")
                self.assertEqual((target / "bundle.tar.gz").read_bytes(), data)
                self.assertEqual({x.name for x in target.iterdir()}, {"artifact.json", "bundle.tar.gz"})

    def test_current_release_selects_only_matching_running_tag_push_run(self):
        repo = "ui/selfui"
        matching = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="running")
        other_id = run(repo, 46, run_id=21, workflow_id="release.yml", prettyref="1.1.19", status="running")
        dispatch = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="running",
                       event="workflow_dispatch")
        wrong_tag = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.18", status="running")
        failed = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="failure")
        self.assertEqual(
            choose_run([other_id, matching], repo, "current-release", SHA, "1.1.19", current_run_id=20)["id"],
            20,
        )
        for bad in (other_id, dispatch, wrong_tag, failed):
            with self.assertRaises(Failure):
                choose_run([bad], repo, "current-release", SHA, "1.1.19", current_run_id=20)
        with self.assertRaises(Failure):
            choose_run([matching], repo, "current-release", SHA, "1.1.19", current_run_id=None)

    def test_current_release_requires_successful_publish_job(self):
        repo = "ui/selfui"
        current = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="running")

        class FakeApi:
            def __init__(self, publish_status):
                self.publish_status = publish_status

            def json(self, route):
                if route.startswith("/actions/runs?"):
                    return {"workflow_runs": [current]}
                if route == "/actions/runs/20/jobs":
                    return [{"name": "Publish", "status": self.publish_status}]
                if route == "/actions/runs/20/artifacts":
                    return [{"id": 99, "run_id": 20, "name": "selfui-release", "expired": False}]
                raise AssertionError(route)

        self.assertEqual(
            artifact_source(FakeApi("success"), repo, "current-release", SHA, "1.1.19", current_run_id=20),
            (20, 99),
        )
        for bad_status in ("failure", "running"):
            with self.assertRaises(Failure):
                artifact_source(FakeApi(bad_status), repo, "current-release", SHA, "1.1.19", current_run_id=20)

    def test_manual_release_retry_recovers_after_failed_deploy_but_skips_failed_publish(self):
        repo = "ui/selfui"
        publish_ok_deploy_failed = run(repo, 46, run_id=20, workflow_id="release.yml",
                                       prettyref="1.1.19", status="failure")
        publish_failed = run(repo, 46, run_id=21, workflow_id="release.yml",
                             prettyref="1.1.19", status="failure")
        current_run = run(repo, 46, run_id=22, workflow_id="release.yml",
                          prettyref="1.1.19", status="running")

        class FakeApi:
            def __init__(self, runs):
                self.runs = runs

            def json(self, route):
                if route.startswith("/actions/runs?"):
                    return {"workflow_runs": self.runs}
                if route == "/actions/runs/21/jobs":
                    return [{"name": "Publish", "status": "failure"}]
                if route == "/actions/runs/20/jobs":
                    return [{"name": "Publish", "status": "success"}, {"name": "Deploy SelfUI static site", "status": "failure"}]
                if route == "/actions/runs/20/artifacts":
                    return [{"id": 88, "run_id": 20, "name": "selfui-release", "expired": False}]
                raise AssertionError(route)

        self.assertEqual(
            artifact_source(
                FakeApi([publish_ok_deploy_failed, publish_failed, current_run]),
                repo,
                "release",
                SHA,
                "1.1.19",
                current_run_id=22,
            ),
            (20, 88),
        )
        with self.assertRaises(Failure):
            artifact_source(FakeApi([publish_failed, current_run]), repo, "release", SHA, "1.1.19", current_run_id=22)
        with self.assertRaises(Failure):
            artifact_source(FakeApi([current_run]), repo, "release", SHA, "1.1.19", current_run_id=22)
