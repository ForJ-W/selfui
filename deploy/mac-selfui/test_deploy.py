import base64
import hashlib
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest

from deploy import activate_release, extract_site, safe_target, sha256


class DeployTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        self.html = self.root / "html"
        self.stage = self.root / "staged"
        self.html.mkdir()
        self.stage.mkdir()
        (self.html / "assets").mkdir()
        (self.html / "assets/old.js").write_bytes(b"old asset")
        (self.html / "index.html").write_bytes(b"old index")
        self.version = "0.7.1"
        self.commit = "a" * 40
        self.files = {"index.html": b"new index", "assets/new.js": b"new asset", "selfui-release.json": json.dumps({"version": self.version, "commit": self.commit}).encode()}
        for name, data in self.files.items():
            p = self.stage / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
        self.manifest = {"schema": 1, "version": self.version, "commit": self.commit, "site": {"files": {name: sha256(data) for name, data in self.files.items()}}}

    def tearDown(self):
        self.temporary.cleanup()

    def probe(self, files):
        for name, digest in files.items():
            self.assertEqual(sha256((self.html / name).read_bytes()), digest)
        self.assertEqual((self.html / "assets/old.js").read_bytes(), b"old asset")

    def apply(self, probe=None, identity=lambda: "same-container"):
        return activate_release(self.stage, self.html, self.root / "record", self.manifest, probe or self.probe, identity)

    def test_success_preserves_old_assets_and_mount_directory(self):
        inode = self.html.stat().st_ino
        report = self.apply()
        self.assertEqual(report["status"], "successful")
        self.assertEqual(report["containerBefore"], report["containerAfter"])
        self.assertEqual(self.html.stat().st_ino, inode)
        self.assertEqual((self.root / "record/previous-index.html").read_bytes(), b"old index")

    def test_failed_probe_restores_old_index_and_verifies_rollback(self):
        calls = []
        def probe(files):
            calls.append(files)
            if len(calls) == 1:
                raise RuntimeError("public route unavailable")
            self.probe(files)
        with self.assertRaisesRegex(RuntimeError, "原入口已恢复"):
            self.apply(probe)
        self.assertEqual(len(calls), 2)
        self.assertEqual((self.html / "index.html").read_bytes(), b"old index")
        self.assertFalse((self.html / "selfui-release.json").exists())
        self.assertTrue((self.html / "assets/new.js").exists())

    def test_retry_is_idempotent_but_still_probes_real_content(self):
        self.apply()
        report = self.apply()
        self.assertTrue(report["reused"])
        (self.html / "assets/new.js").write_bytes(b"damaged")
        with self.assertRaises(AssertionError):
            self.apply()

    def test_stale_release_cannot_overwrite_newer_version(self):
        (self.html / "selfui-release.json").write_text(json.dumps({"version": "0.8.0", "commit": "b" * 40}))
        with self.assertRaisesRegex(ValueError, "过期构建"):
            self.apply()
        self.assertEqual((self.html / "index.html").read_bytes(), b"old index")

    def test_same_version_other_commit_is_rejected(self):
        (self.html / "selfui-release.json").write_text(json.dumps({"version": self.version, "commit": "b" * 40}))
        with self.assertRaisesRegex(ValueError, "其他提交"):
            self.apply()

    def test_asset_collision_does_not_destroy_old_client_resource(self):
        (self.html / "assets/new.js").write_bytes(b"old distinct data")
        with self.assertRaisesRegex(RuntimeError, "原入口已恢复"):
            self.apply()
        self.assertEqual((self.html / "assets/new.js").read_bytes(), b"old distinct data")
        self.assertEqual((self.html / "index.html").read_bytes(), b"old index")

    def test_container_change_causes_failure_and_rollback(self):
        ids = iter(["old-container", "new-container"])
        with self.assertRaisesRegex(RuntimeError, "原入口已恢复"):
            self.apply(identity=lambda: next(ids))
        self.assertEqual((self.html / "index.html").read_bytes(), b"old index")

    def test_path_traversal_is_rejected(self):
        for name in ["../index.html", "/index.html", "a/../index.html", "a\\b", "a//b"]:
            with self.assertRaises(ValueError):
                safe_target(self.html, name)

    def archive(self, names):
        archive = self.root / "site.tar.gz"
        with tarfile.open(archive, "w:gz") as target:
            for name, content in names:
                info = tarfile.TarInfo(name)
                if content is None:
                    info.type = tarfile.SYMTYPE
                    info.linkname = "../outside"
                    target.addfile(info)
                else:
                    info.size = len(content)
                    target.addfile(info, io.BytesIO(content))
        data = archive.read_bytes()
        self.manifest["site"]["integrity"] = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
        return archive

    def test_archive_hash_and_file_set_are_checked(self):
        archive = self.archive(list(self.files.items()))
        output = self.root / "unpacked"
        output.mkdir()
        extract_site(archive, output, self.manifest)
        self.assertEqual((output / "index.html").read_bytes(), b"new index")
        archive.write_bytes(archive.read_bytes() + b"tampered")
        with self.assertRaisesRegex(ValueError, "完整性"):
            extract_site(archive, output, self.manifest)

    def test_archive_rejects_symlink_and_traversal(self):
        for names in [[("escape", None)], [("../escape", b"data")]]:
            archive = self.archive(names)
            with self.assertRaises(ValueError):
                extract_site(archive, self.root / "invalid", self.manifest)

    def test_archive_rejects_missing_files(self):
        archive = self.archive([("index.html", self.files["index.html"])])
        with self.assertRaisesRegex(ValueError, "集合"):
            extract_site(archive, self.root / "incomplete", self.manifest)


if __name__ == "__main__":
    unittest.main()
