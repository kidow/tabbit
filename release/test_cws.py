import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch
from zipfile import ZipFile

import cws


class ReleaseTest(unittest.TestCase):
    def setUp(self):
        output = patch("builtins.print")
        output.start()
        self.addCleanup(output.stop)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.out = Path(tmp.name)
        self.target = cws.version()
        self.package = cws.package_extension(cws.EXT, self.out)
        self.store = Mock()
        self.store.status.return_value = {}
        self.upload = {"uploadState": "SUCCEEDED", "crxVersion": self.target}
        self.publish = {"state": "PENDING_REVIEW"}
        self.store.call.side_effect = [self.upload, self.publish]

    def submit(self):
        cws.submit(self.store, self.package, self.target)

    def test_v2_transport(self):
        store = object.__new__(cws.Store)
        store.item = "a" * 32
        store.path = "/v2/publishers/test/items/" + store.item
        store.session = Mock()
        response = store.session.request.return_value
        response.status_code = 200
        response.json.return_value = {"itemId": store.item}
        store.status()
        self.assertEqual(store.session.request.call_args.args,
                         ("GET", cws.BASE + store.path + ":fetchStatus"))
        store.call("upload", data=b"test")
        self.assertEqual(store.session.request.call_args.args,
                         ("POST", cws.BASE + "/upload" + store.path + ":upload"))
        response.status_code = 403
        with self.assertRaises(SystemExit):
            store.call("publish")

    def test_package(self):
        with ZipFile(self.package) as archive:
            self.assertIn("colors.css", archive.namelist())
        with ZipFile(self.package, "a") as archive:
            archive.writestr("extra.txt", "unexpected")
        with self.assertRaises(ValueError):
            cws.package_extension(cws.EXT, self.out)

    def test_auto_publish(self):
        self.submit()
        self.store.call.assert_called_with("publish", json={
            "publishType": "DEFAULT_PUBLISH", "blockOnWarnings": True, "skipReview": False})

    @patch("cws.time.sleep")
    def test_async_upload(self, sleep):
        self.upload.clear()
        self.upload["uploadState"] = "IN_PROGRESS"
        self.store.status.side_effect = [{}, {"lastAsyncUploadState": "IN_PROGRESS"},
                                         {"lastAsyncUploadState": "SUCCEEDED"}, {}, {}]
        self.submit()
        self.assertEqual(sleep.call_count, 2)

    def test_upload_failure(self):
        for update in [{"crxVersion": "0.0.0"}, {"uploadState": "FAILED"}]:
            self.store.call.side_effect = [dict(self.upload, **update)]
            with self.assertRaises(SystemExit):
                self.submit()

    def test_duplicate(self):
        for state in ["PENDING_REVIEW", "STAGED"]:
            self.store.status.return_value = {"submittedItemRevisionStatus": {"state": state}}
            with self.assertRaises(SystemExit):
                self.submit()
        self.store.status.return_value = {"publishedItemRevisionStatus": {
            "distributionChannels": [{"crxVersion": self.target}]}}
        with self.assertRaises(SystemExit):
            self.submit()
        self.store.call.assert_not_called()

    @patch("cws.time.sleep")
    def test_timeout(self, sleep):
        self.upload["uploadState"] = "IN_PROGRESS"
        with self.assertRaises(SystemExit):
            self.submit()
        self.assertEqual(self.store.call.call_count, 1)

    @patch("cws.validate")
    @patch("cws.git")
    def test_prepare(self, git, validate):
        git.return_value = ""
        from shutil import copytree
        ext = copytree(cws.EXT, self.out / "extension")
        log = self.out / "CHANGELOG.md"
        log.write_text("## 미배포\n\n- Test\n")
        with patch.multiple(cws, EXT=ext, OUT=self.out, MANIFEST=ext/"manifest.json", LOG=log):
            cws.prepare("patch")
            self.assertTrue((self.out / f"Tabbit-{cws.version()}.zip").exists())
            self.assertIn("## " + cws.version(), log.read_text())
            git.assert_called_with("tag", "-a", "v"+cws.version(), "-m", "Tabbit "+cws.version())


if __name__ == "__main__":
    unittest.main()
