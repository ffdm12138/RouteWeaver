"""Apply Ubuntu scripts inside pinned Windows FlClash JS hosts, then replay local traffic.

This covers the policy and app script bridge. Linux app-core validation runs
separately in the Ubuntu CI job. Neither test takes over a user's network.
"""
import argparse
import json
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile

from flclash_release import DIGESTS, PACKAGES, inputs

HERE = Path(__file__).resolve().parent
LAB = runpy.run_path(str(HERE / "replay-flclash-concord.py"))
ROOT = LAB["ROOT"]
R = LAB["R"]
META = LAB["RELEASE"]["ubuntuFlClash"]


def run(home):
    R["PROJECT"]["ProjectCore"] = LAB["Application"]
    existing = LAB["RELEASE"]["flClashConcord"]["verification"]
    original = json.loads((ROOT / existing).read_bytes())
    assert len(original["cases"]) == 15
    proof = {"revision": META["revision"], "scope": "Windows x64 FlClash hosts, Ubuntu scripts, loopback only",
             "deviceAcceptance": "NOT_RUN", "archives": PACKAGES, "binaries": DIGESTS,
             "sharedInputs": inputs(ROOT), "entryInputs": {}, "runs": {}, "cases": original["cases"]}
    for filename in ("build-ubuntu-flclash.cjs", "ubuntu-flclash-adapter.js", "test-ubuntu-flclash.cjs",
                     "replay-ubuntu-flclash.py"):
        proof["entryInputs"]["tools/" + filename] = R["digest"](HERE / filename)
    LAB["quic_packets"](home / "packets")
    for engine in PACKAGES:
        bridge = LAB["Scripts"](home / engine / "rust_api.dll", engine)
        core = LAB["checked"](home / engine / "FlClashCore.exe", engine)

        def generate(file, mode, nodes):
            return bridge.evaluate(file.read_bytes(), {"proxies": nodes, "tun": {"enable": False, "auto-route": False},
                                                       "x-routeweaver": {"network-mode": mode}})

        R["REPLAY"]["generate"] = generate
        for track in LAB["TRACKS"]:
            name = META["entries"][track][engine]
            file = ROOT / name
            modes = ["auto", "dual-stack", "ipv4-local"] if track == "main" else ["ipv4-only"]
            for mode in modes:
                before = {"proxies": LAB["protocols"](), "x-routeweaver": {"network-mode": mode}}
                output = bridge.evaluate(file.read_bytes(), before)
                assert bridge.evaluate(file.read_bytes(), output) == output
                assert output["x-v14-generated"]["platform"] == "linux-flclash"
                assert len(output["proxies"]) == 6 and output["proxies"][-1]["dialer-proxy"] == "hop"
                assert output["dns"]["ipv6"] == (mode in {"auto", "dual-stack"})
                assert output["ipv6"] == (track == "main")
                if engine == "concord":
                    LAB["parse"](core, output)
            report = proof["runs"][name] = {"sha256": R["digest"](file), "modes": modes, "fallback": {}}
            mode = modes[0]
            for test in ("business", "media"):
                args = (core, file, mode) + ((home / "packets",) if test == "media" else ())
                report[test] = LAB[test](*args)
                assert report[test] == original["runs"][engine][test][track], test
                print(engine, track, test, "passed", flush=True)
            for cache in ("full", "partial", "empty"):
                row = R["replay"](core, file, mode, cache)
                assert row["sha256"] == report["sha256"] and row["cases"] == proof["cases"]
                report["fallback"][cache] = len(row["cases"])
                print(engine, track, cache, len(row["cases"]), "passed", flush=True)
    (home / "ubuntu.json").write_text(json.dumps(proof, ensure_ascii=False, indent=2) + "\n",
                                      encoding="utf-8", newline="\n")


def main():
    if not __debug__ or os.name != "nt":
        raise RuntimeError("Use Windows x64 Python with assertions enabled")
    parser = argparse.ArgumentParser(description=__doc__)
    for engine in PACKAGES:
        parser.add_argument("--" + engine, type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("Choose an unused output path")
    with tempfile.TemporaryDirectory(prefix="ubuntu-flclash-") as work:
        home = Path(work).resolve(strict=True)
        for engine in PACKAGES:
            LAB["unpack"](engine, getattr(args, engine), home / engine)
        # Load the pinned application libraries only in a short-lived child.
        command = [sys.executable, "-X", "utf8", "-B", str(Path(__file__).resolve()), "--child"]
        subprocess.run(command, check=True, cwd=home, env=LAB["env"](home), timeout=1550)
        with args.output.open("xb") as dest:
            dest.write((home / "ubuntu.json").read_bytes())


if __name__ == "__main__":
    if sys.argv[1:] == ["--child"] and os.name == "nt" and __debug__:
        run(Path.cwd())
    else:
        main()
