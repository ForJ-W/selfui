import base64
import hashlib
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from branch_artifacts import artifact_entries, restore
from branch_gate import GateError


COMMIT = "a" * 40
BUILD = {"buildId": 17, "project": "cun/cun-control", "commit": COMMIT}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def sri(data):
    return "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()


class Client:
    def __init__(self, files):
        self.files = files
        self.paths = []

    def get(self, path, accept):
        self.paths.append(path)
        return io.BytesIO(self.files[path.split("/contents/", 1)[1]])


class ArtifactReuseTests(unittest.TestCase):
    def setUp(self):
        self.previous = Path.cwd()
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        os.chdir(tmp.name)
        self.addCleanup(os.chdir, self.previous)

    def service_fixture(self, image=b"image archive bytes"):
        Path("ci").mkdir()
        Path("ci/pipeline.py").write_bytes(b"not executed")
        files = {"ci/pipeline.py": b"not executed", "image-amd64.tar": b"image archive bytes", "checks/vet.log": b""}
        manifest = {"schema": 1, "project": BUILD["project"], "commit": COMMIT,
                    "files": {name: sha(data) for name, data in files.items()}}
        files.update({"manifest.json": json.dumps(manifest).encode(), "image-amd64.tar": image})
        return Client({"artifacts/ci/" + name: data for name, data in files.items()})

    def test_restore_previous_service_image_and_allow_empty_log(self):
        api = self.service_fixture()
        restore(api, BUILD, "service")
        self.assertEqual(Path("artifacts/ci/image-amd64.tar").read_bytes(), b"image archive bytes")
        self.assertEqual(Path("artifacts/ci/checks/vet.log").stat().st_size, 0)
        self.assertTrue(all(path.startswith("/artifacts/17/contents/") for path in api.paths))
        self.assertFalse(any(path.endswith("ci/pipeline.py") for path in api.paths))
        self.assertEqual(Path("artifacts/ci/ci/pipeline.py").read_bytes(), b"not executed")

    def test_service_rejects_manifest_from_different_scripts(self):
        api = self.service_fixture()
        Path("ci/pipeline.py").write_bytes(b"other commit")
        with self.assertRaisesRegex(GateError, "Checked-out CI file differs"):
            restore(api, BUILD, "service")
        self.assertFalse(Path("artifacts/ci").exists())

    def test_corrupt_download_does_not_install_partial_artifacts(self):
        with self.assertRaisesRegex(GateError, "digest mismatch"):
            restore(self.service_fixture(b"not the built image"), BUILD, "service")
        self.assertFalse(Path("artifacts/ci").exists())

    def test_wen_existing_verified_bundle(self):
        bundle = b"test fixture archive"
        build = dict(BUILD, project="wen/wen-web")
        manifest = dict(project=build["project"], commit=COMMIT, size=len(bundle), sha256=sha(bundle), component="web")
        api = Client({"artifacts/ci/artifact.json": json.dumps(manifest).encode(), "artifacts/ci/bundle.tar.gz": bundle})
        restore(api, build, "wen")
        self.assertEqual(Path("artifacts/ci/bundle.tar.gz").read_bytes(), bundle)

    def test_selfui_uses_locked_packages_site_and_tag_scripts(self):
        build = dict(BUILD, project="ui/selfui")
        npm, site = b"package", b"site"
        manifest = dict(schema=1, commit=COMMIT, packages=[dict(file="packages/test.tgz", integrity=sri(npm))],
                        site=dict(file="site.tar.gz", integrity=sri(site)))
        Path("checked-out-script.mjs").write_bytes(b"from the exact tag")
        api = Client({"artifacts/ci/manifest.json": json.dumps(manifest).encode(),
                      "artifacts/ci/packages/test.tgz": npm, "artifacts/ci/site.tar.gz": site})
        with patch("branch_artifacts.SELFUI_SCRIPTS", {"run.mjs": "checked-out-script.mjs"}):
            restore(api, build, "selfui")
        self.assertEqual(Path("artifacts/ci/packages/test.tgz").read_bytes(), npm)
        self.assertEqual(Path("artifacts/ci/runner/run.mjs").read_bytes(), b"from the exact tag")

    def test_manifest_commit_and_path_guards(self):
        base = dict(schema=1, commit=COMMIT, project=BUILD["project"], files={"ci/pipeline.py": sha(b"")})
        with self.assertRaises(GateError):
            artifact_entries("service", dict(base, commit="b" * 40), BUILD)
        for value in ("../other", "/absolute", "C:/absolute", "ci/../../other", "ci/.git/config", "a\\b"):
            files = dict(base["files"], **{value: sha(b"")})
            with self.subTest(value=value), self.assertRaises(GateError):
                artifact_entries("service", dict(base, files=files), BUILD)


if __name__ == "__main__":
    unittest.main()
