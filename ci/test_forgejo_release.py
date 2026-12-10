import hashlib
import io
import json
import os
import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from forgejo_release import Failure, choose_run, main, restore_members, verify_checkout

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
