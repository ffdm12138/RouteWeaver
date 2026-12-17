"""No process launch. Exercise the replay sandbox before any profile is installed."""
from pathlib import Path
import os
import sys
import tempfile
import unittest


@unittest.skipUnless(os.name == "nt", "Windows FlClash process boundary")
class ReplayPathTests(unittest.TestCase):
    def test_same_location_is_allowed_but_sibling_file_is_rejected(self):
        sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
        try:
            from flclash_host import isolated
        finally:
            sys.path.pop(0)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            sandbox = root / "lab"
            sandbox.mkdir()
            # A second spelling of the same directory even when 8.3 aliases are disabled.
            home = sandbox / ".." / "lab"
            (sandbox / "rules").write_bytes(b"")
            (root / "rules").write_bytes(b"")
            provider = {"type": "file", "path": "./rules"}
            config = {"rule-providers": {"local": provider}, "proxies": [], "proxy-groups": [],
                      "dns": {"listen": "127.0.0.1:1", "nameserver-policy": {}}}
            isolated(config, home)
            for name in ("../rules", str(root / "rules")):
                with self.subTest(name=name):
                    provider["path"] = name
                    with self.assertRaises(AssertionError):
                        isolated(config, home)
