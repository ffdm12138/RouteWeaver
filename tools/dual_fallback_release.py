"""Bind dual-lane release assets to their offline policy, loopback core and scale checks."""
import argparse
import hashlib
import json
from pathlib import Path

from current_audit import checked_path, read, sha


VALIDATION = Path("releases/v14.3/validation")
RUNNERS = ("tools/replay-dual-fallback.py", "tools/test-flclash-dual-selectors.py", "tools/test-manual-lane-egress.py",
           "tools/test-dual-fallback.cjs", "tools/global-mode-baseline.cjs", "tools/test-global-mode.cjs",
           "tools/compact-baseline.cjs", "tools/oracle-baseline.cjs", "releases/v14.3/tools/lib/compact-tables.cjs",
           "tools/aweme-baseline.cjs", "tools/snssdk-baseline.cjs",
           "tools/replay-projectclash.py", "tools/stock-core-host.py", "tools/test-domestic-resilience.cjs",
           str((VALIDATION / "dual-fallback-baseline.json").as_posix()),
           str((VALIDATION / "merged-primary-layout.json").as_posix()))
SIZES = [4, 50, 100, 300, 500, 512]
CORE = "3252ed9449c0e904fd07452b18366b90da77e14a5696e567de11d7839d6cf4b6"
FLCLASH_CORE = "6287d83accc3ac223e6e13d7f6d3b982f26e66748eb864cc695402fced72ada4"
CASES = {"fresh-reject", "primaries", "ai-skip-two", "both-main-down", "independent-first-second",
         "stale-root-actions-cannot-bypass-chain", "reject-primary-uses-configured-backup",
         "manual-business", "ai-recovered", "video-recovered", "removed-ai-main",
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
    actual = {file: sha(checked_path(root, file)) for items in tracks(release).values() for file in items.values()}
    files = actual.copy()
    if "derpProbeVerification" in release["openwrt"]:
        from openwrt_derp_release import original_openwrt, verify as verify_derp
        verify_derp(root, release["openwrt"])
        # Only the earlier global-mode replay predates the 15-second probes.
        # New replays must bind the exact published OpenWrt bytes as well.
        if meta["revision"] == "global-mode-r2":
            for file in release["openwrt"]["entries"].values():
                files[file] = hashlib.sha256(original_openwrt(checked_path(root, file).read_bytes())).hexdigest()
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
                     "ai-recovered", "video-recovered", "removed-ai-main", "reject-primary-uses-configured-backup"):
            if one["cases"][case]["udpAndDNS"] is not True:
                raise ValueError("Missing TCP/UDP/DNS evidence: " + case)
    if meta.get("ipv4Replay"):
        result = proof["ipv4Replay"]
        one, = result["measurements"]
        entry = tracks(release)["ipv4-only"]["openwrt"]
        if (result["coreSha256"] != CORE or one["cache"] != "empty" or one["mode"] != "ipv4-only"
                or one["source"] != Path(entry).name or one["sha256"] != files[entry]
                or set(one["cases"]) != CASES
                or not all(one["cases"][case]["udpAndDNS"] for case in (
                    "primaries", "ai-skip-two", "both-main-down", "ai-recovered", "video-recovered"))):
            raise ValueError("Unbound or incomplete pure IPv4 core replay")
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
    expected = {
        f"{case}-{lane}": dict.fromkeys(("tcp", "udp", "dns"), target)
        for lane, backup in (("ai", "A"), ("video", "B"))
        for case, target in (("no-configured-member", "REJECT"),
                             ("reject-preference-with-backup", backup),
                             ("healthy-direct-preference", "DIRECT"),
                             ("failed-direct-probe", backup),
                             ("restored-direct-probe", "DIRECT"),
                             ("reselected-reject-preference", backup),
                             ("business-hard-reject", "REJECT"),
                             ("business-hard-direct", "DIRECT"))
    }
    for variant, result in (("main", manual), ("ipv4-only", proof["manualIPv4"])):
        if (result["coreSha256"] != CORE or result["sha256"] != files[tracks(release)[variant]["openwrt"]]
                or result["cases"] != expected
                or result["globalTcpUdp"] != {"aiBackup": "A", "videoBackup": "B", "direct": "DIRECT",
                                              "reject": "REJECT", "node": "A", "rule": "DIRECT"}):
            raise ValueError("Missing manual and global mode transport evidence for " + variant)
    if (proof["flclash"]["coreSha256"] != FLCLASH_CORE
            or {r["sha256"] for r in checks} != {files[t["windows"]] for t in tracks(release).values()}):
        raise ValueError("Missing FlClash selectors for a release track")
    if any(not r["reappliedSavedMap"] or len(set(r["visibleSelections"].values())) != 8
           or r["stalePublicActions"] != "IGNORED" or r["savedBusinessFollowers"] != "PRESERVED" for r in checks):
        raise ValueError("FlClash selections did not round trip")
    tags = meta["releaseTags"]
    if set(tags) != set(tracks(release)) or len(set(tags.values())) != 2 or release["openwrt"]["releaseTags"] != tags:
        raise ValueError("Expected two distinct track tags")
    return {tags[track]: {Path(file).name: (root / file, actual[file]) for file in entries.values()}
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
             "scale": {"new": read(directory / "size-new.json"),
                       "old": read(root / VALIDATION / "dual-reviewed-policy-r1.json")["scale"]["old"]},
             "flclash": read(directory / "fl-select.json"), "manual": read(directory / "manual.json"),
             "manualIPv4": read(directory / "manual-ipv4.json")}
    if meta.get("ipv4Replay"):
        proof["ipv4Replay"] = read(directory / "native-ipv4-empty.json")
    (root / meta["verification"]).write_bytes((json.dumps(proof, ensure_ascii=False, indent=2) + "\n").encode())
    verify(root, release)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--record", required=True, type=Path, help="Directory containing the raw replay results")
    record(Path(__file__).resolve().parents[1], parser.parse_args().record)
