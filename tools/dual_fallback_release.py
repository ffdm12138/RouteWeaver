"""Bind dual-lane release assets to their offline policy, loopback core and scale checks."""
import argparse
import json
from pathlib import Path

from current_audit import checked_path, read, sha


VALIDATION = Path("releases/v14.3/validation")
RUNNERS = ("tools/replay-dual-fallback.py", "tools/test-flclash-dual-selectors.py", "tools/test-manual-lane-egress.py",
           "tools/test-dual-fallback.cjs",
           "tools/replay-projectclash.py", "tools/stock-core-host.py", "tools/test-domestic-resilience.cjs",
           str((VALIDATION / "dual-fallback-baseline.json").as_posix()),
           str((VALIDATION / "dual-fallback-layout.json").as_posix()))
SIZES = [4, 50, 100, 300, 500, 512]
CORE = "3252ed9449c0e904fd07452b18366b90da77e14a5696e567de11d7839d6cf4b6"
CASES = {"fresh-reject", "primaries", "ai-skip-two", "both-main-down", "independent-first-second",
         "manual-business", "ai-recovered", "video-recovered", "manual-direct-reject", "removed-ai-main",
         "removed-fixed-business-node", "removed-node-named-like-direct", "no-ai-exit", "all-unhealthy-tried-original-video-main"}


def tracks(release):
    return {track: {**entries, "projectClash": release["projectClash"]["entries"][track],
                    "openwrt": release["openwrt"]["entries"][track]}
            for track, entries in (("main", release["entries"]), ("ipv4-only", release["variants"]["ipv4-only"]["entries"]))}


def verify(root, release):
    meta = release["dualFallback"]
    proof = read(checked_path(root, meta["verification"]))
    if proof["revision"] != release["currentRevision"] or proof["revision"] != meta["revision"]:
        raise ValueError("Receipt revision differs from the release")
    files = {file: sha(checked_path(root, file)) for items in tracks(release).values() for file in items.values()}
    if len(files) != 18 or files != proof["assets"] or proof["runners"] != {r: sha(checked_path(root, r)) for r in RUNNERS}:
        raise ValueError("Release assets or replay code have changed")
    data = proof["policy"]
    if data["status"] != "PASS" or data["failed"] or data["checks"] < 60000 or set(data["stages"]) != {"full","partial","empty","restored"}:
        raise ValueError("Incomplete ordered routing and offline checks")
    if set(proof["replay"]) != {"full", "empty", "partial"}:
        raise ValueError("Missing native cache case")
    by_name = {Path(f).name: digest for f, digest in files.items()}
    for cache, result in proof["replay"].items():
        one, = result["measurements"]
        if (result["coreSha256"] != CORE or one["cache"] != cache or set(one["cases"]) != CASES
                or by_name.get(one["source"]) != one["sha256"]):
            raise ValueError("Unbound native replay: " + cache)
        for case in ("primaries", "ai-skip-two", "both-main-down", "independent-first-second",
                     "ai-recovered", "video-recovered", "removed-ai-main"):
            if one["cases"][case]["udpAndDNS"] is not True:
                raise ValueError("Missing TCP/UDP/DNS evidence: " + case)
    for variant in ("old", "new"):
        metrics = proof["scale"][variant]
        if metrics["coreSha256"] != CORE or [r["nodes"] for r in metrics["measurements"]] != SIZES:
            raise ValueError("Incomplete sizing sweep")
        track = tracks(release)["main"]["openwrt"]
        old = read(root / "harness/releases/v14.3.0-rc.29.json")
        baseline = next(a["sha256"] for a in old["assets"] if a["name"] == Path(track).name)
        for row in metrics["measurements"]:
            if (row["fallbacks"] != (4 if variant == "new" else row["nodes"] + 2)
                    or row["sha256"] != (files[track] if variant == "new" else baseline)
                    or set(row["phases"]) != {"cold","idle","traffic","reload"}
                    or any(x["peakRssBytes"] <= 0 for x in row["phases"].values())):
                raise ValueError("Invalid size or working-set evidence")
    checks = proof["flclash"]["checks"]
    manual = proof["manual"]
    expected = {choice + lane: {"tcp": "AUDIT_OK" if choice == "direct" else "REJECT",
                                "udp": choice.upper(), "dns": choice == "direct"}
                for lane in ("ai", "video") for choice in ("direct", "reject")}
    if manual["sha256"] != files[tracks(release)["main"]["openwrt"]] or manual["cases"] != expected:
        raise ValueError("Missing explicit direct and reject transport evidence")
    if {r["sha256"] for r in checks} != {files[t["windows"]] for t in tracks(release).values()}:
        raise ValueError("Missing FlClash selectors for a release track")
    if any(not r["reappliedSavedMap"] or len(set(r["visibleSelections"].values())) != 8 for r in checks):
        raise ValueError("FlClash selections did not round trip")
    tags = meta["releaseTags"]
    if set(tags) != set(tracks(release)) or len(set(tags.values())) != 2 or release["openwrt"]["releaseTags"] != tags:
        raise ValueError("Expected two distinct track tags")
    return {tags[track]: {Path(file).name: (root / file, files[file]) for file in entries.values()}
            for track, entries in tracks(release).items()}


def record(root, directory):
    release = read(root / "CURRENT_RELEASE.json")
    meta = release["dualFallback"]
    policy = read(directory / "policy.json")
    files = {f: sha(root / f) for entries in tracks(release).values() for f in entries.values()}
    if not policy["sources"] or any(files.get(f) != h for f, h in policy["sources"].items()):
        raise ValueError("Offline result uses different source bytes")
    proof = {"revision": meta["revision"], "scope": "Windows loopback; synthetic subscriptions; physical device pending",
             "assets": files, "runners": {r: sha(root / r) for r in RUNNERS},
             "policy": {k: policy[k] for k in ("status","checks","failed","stages")},
             "replay": {k: read(directory / f"native-{k}.json") for k in ("full","empty","partial")},
             "scale": {k: read(directory / f"size-{k}.json") for k in ("new","old")},
             "flclash": read(directory / "fl-select.json"), "manual": read(directory / "manual.json")}
    (root / meta["verification"]).write_bytes((json.dumps(proof, ensure_ascii=False, indent=2) + "\n").encode())
    verify(root, release)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--record", required=True, type=Path, help="Directory containing the raw replay results")
    record(Path(__file__).resolve().parents[1], parser.parse_args().record)
