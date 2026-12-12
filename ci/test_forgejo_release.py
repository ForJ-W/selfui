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
               "FORGEJO_REF": "refs/tags/1.1.19",
               "FORGEJO_SERVER_URL": "https://for.shenmo.club", "FORGEJO_TOKEN": token,
               "FORGEJO_ARTIFACT_TOKEN": "synthetic-legacy-token"}
        with patch.dict(os.environ, env, clear=True), \
                patch("forgejo_release.verify_checkout", return_value="1.1.19"), \
                patch("forgejo_release.Forgejo", side_effect=Failure("stop after selecting credential")) as api:
            with self.assertRaisesRegex(Failure, "stop after selecting credential"):
                main("branch")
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

    def test_manual_and_probe_stages_are_rejected(self):
        for stage in ("probe", "release"):
            with self.assertRaisesRegex(Failure, "Unknown restoration stage"):
                main(stage)

    def test_current_release_selects_only_matching_running_tag_push_run(self):
        repo = "ui/selfui"
        matching = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="running")
        other_id = run(repo, 46, run_id=21, workflow_id="release.yml", prettyref="1.1.19", status="running")
        wrong_workflow = run(repo, 46, run_id=20, workflow_id="ci.yml", prettyref="1.1.19", status="running")
        dispatch = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="running",
                       event="workflow_dispatch")
        wrong_tag = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.18", status="running")
        failed = run(repo, 46, run_id=20, workflow_id="release.yml", prettyref="1.1.19", status="failure")
        self.assertEqual(
            choose_run([other_id, matching], repo, "current-release", SHA, "1.1.19", current_run_id=20)["id"],
            20,
        )
        for bad in (other_id, wrong_workflow, dispatch, wrong_tag, failed):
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
