import os
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlsplit

import branch_gate
from branch_gate import GateError, OneDev, verified_build


COMMIT = "a" * 40
BUILD = dict(id=488, number=37, projectId=8, status="SUCCESSFUL",
             commitHash=COMMIT, refName="refs/heads/shenmo", jobName="test-and-build-source")


class BranchGateTests(unittest.TestCase):
    def find(self, api):
        return verified_build(api, 8, "calciumion/new-api", "shenmo", "test-and-build-source", COMMIT)

    def test_exact_commit_and_branch_lookup(self):
        api = Mock()
        api.json.return_value = [BUILD]
        self.assertEqual(self.find(api)["buildNumber"], 37)
        request = urlsplit(api.json.call_args.args[0])
        self.assertEqual(request.path, "/builds")
        self.assertEqual(parse_qs(request.query)["query"], [
            '"Commit" is "calciumion/new-api:' + COMMIT + '" and "Branch" is "shenmo" '
            'and "Job" is "test-and-build-source" order by "Number" desc'])

    def test_absent_or_malformed_build(self):
        for value in ([], {}, [None], [BUILD, BUILD]):
            api = SimpleNamespace(json=lambda _: value)
            with self.subTest(value=value), self.assertRaises(GateError):
                self.find(api)

    def test_mismatch_or_non_success_fails_closed(self):
        for key, value in {"projectId": 99, "commitHash": "b" * 40, "refName": "refs/tags/v1.0.0.1",
                           "jobName": "publish-image", "status": "RUNNING", "id": 0, "number": "37",
                           "requestId": 123, "issueId": 456}.items():
            api = SimpleNamespace(json=lambda _: [dict(BUILD, **{key: value})])
            with self.subTest(key=key), self.assertRaises(GateError):
                self.find(api)

    def test_api_auth_and_redirect_errors_do_not_retry_or_expose_token(self):
        for status in (302, 401, 403):
            with self.subTest(status=status):
                token = "fixture-only-not-a-real-secret"
                api = OneDev(token)
                api.opener = Mock()
                api.opener.open.side_effect = HTTPError("https://dev.shenmo.club/", status, token, {}, None)
                with self.assertRaisesRegex(GateError, f"HTTP {status}") as error:
                    api.get("/builds", "application/json")
                self.assertNotIn(token, str(error.exception))
                self.assertEqual(api.opener.open.call_count, 1)
                request = api.opener.open.call_args.args[0]
                self.assertEqual(request.get_method(), "GET")
                self.assertEqual(urlsplit(request.full_url).netloc, "dev.shenmo.club")

    def test_checkout_subprocess_does_not_inherit_the_access_token(self):
        token = "fixture-only-not-a-real-secret"
        def checkout(*args, **kwargs):
            self.assertNotIn("CI_BUILD_READ_TOKEN", os.environ)
            return COMMIT + "\n"
        with patch.dict(os.environ, CI_COMMIT=COMMIT, CI_REF="refs/tags/1.0.0.1",
                        CI_BUILD_READ_TOKEN=token), \
             patch.object(branch_gate.subprocess, "check_output", side_effect=checkout), \
             patch.object(branch_gate, "verified_build", return_value=BUILD):
            api, build = branch_gate.tag_build(SimpleNamespace(project_id=8, branch="shenmo", job="test-and-build-source"))
            self.assertEqual(api.token, token)
            self.assertEqual(build, BUILD)

    def test_missing_token_fails_without_network(self):
        for value in ("", "@secret:access-token@", "invalid\nheader"):
            with self.subTest(value=value), self.assertRaises(GateError):
                OneDev(value)


if __name__ == "__main__":
    unittest.main()
