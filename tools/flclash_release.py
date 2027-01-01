"""Bind the additive Concord release to real app engines and all existing policy bytes."""
from pathlib import Path

from current_audit import checked_path, read, sha


PACKAGES = {
    "mihomo": "22a8ea30a54240dd16722f2e3b02015e5758a0c5e200eb53632c468db88ab93c",
    "concord": "e97f6081abb32f0ea2b9ad5a3ceb960d4b12fea7708e2df353f9a1f760826ddd",
}
DIGESTS = {
    "mihomo": "6287d83accc3ac223e6e13d7f6d3b982f26e66748eb864cc695402fced72ada4",
    "concord": "a0add8458eb686b73bb5c6a808e010076f57e103d7380cd0179d59c19e7036b8",
    "mihomo-script": "eafca5b8bdb48c4f01b719e8fe135b486d758201eac6768df7be1b3f20ec6362",
    "concord-script": "b285d022529d2d78764d0145f00c6e4329a2eedc4c7905c1dd890423c1cd15b8",
    "GEOIP.metadb": "7722ab3c5518a27de61f4d444528dbdf3d6067d1614b6c84c66b732fbf9021d7",
    "GEOSITE.dat": "f402a9bbbb6de7a1dc3db1fd60f3b78f5f15e974f1d64085ff9e88ac93b98a68",
}
RUNNERS = (
    "tools/replay-flclash-concord.py", "tools/flclash_host.py", "tools/flclash_script.py",
    "tools/flclash_business.py", "tools/flclash-quic.ps1", "tools/test-global-mode.cjs",
    "tools/replay-dual-fallback.py", "tools/replay-wechat-sniffer.py", "tools/replay-resilience.py",
    "tools/replay-projectclash.py", "tools/test-proxy-failover.py", "tools/native-architecture.py",
    "tools/stock-core-host.py", "tools/build-flclash-concord.cjs", "tools/test-flclash-concord.cjs",
    "releases/v14.3/tools/lib/compile-entries.cjs", "releases/v14.3/data/rule-sources.lock.json",
    "tools/compact-baseline.cjs", "tools/oracle-baseline.cjs", "releases/v14.3/tools/lib/compact-tables.cjs",
    "tools/aweme-baseline.cjs", "tools/snssdk-baseline.cjs",
    *("releases/v14.3/runtime/concord/" + part + ".js.in" for part in
      ("main", "ipv4-providers", "v14NetworkDefaults", "v14ProviderGuard")),
)
PLATFORMS = {"windows", "android", "macosFlClash"}


def inputs(root):
    return {name: sha(checked_path(root, name)) for name in RUNNERS}


def verify_report(root, release, proof):
    meta = release["flClashConcord"]
    original = {"main": release["entries"], "ipv4-only": release["variants"]["ipv4-only"]["entries"]}
    reference = read(checked_path(root, release["dualFallback"]["verification"]))
    expected = reference["replay"]["full"]["measurements"][0]["cases"]
    if (meta["minimumVersion"] != "0.9.6" or proof["revision"] != meta["revision"]
            or proof["deviceAcceptance"] != "NOT_RUN" or proof["inputs"] != inputs(root)
            or proof["binaries"] != DIGESTS or proof["archives"] != PACKAGES
            or proof["invalid"] != "rejected-before-start" or proof["cases"] != expected or len(expected) != 15
            or set(proof["runs"]) != set(PACKAGES) or set(meta["entries"]) != set(original)):
        raise ValueError("Missing or stale FlClash dual-core evidence")
    for engine, row in proof["runs"].items():
        expected_scripts = {}
        for track in original:
            expected_routes = {
                "globalTcpUdp": {"fresh": "A", "domestic": "A", "manual": "B", "saved": "B",
                                 "direct": "DIRECT", "reject": "blocked", "node": "C",
                                 "rule": "A", "ruleDomestic": "X"},
                "dnsTcpUdp": {"api.openai.com": "A", "accounts.google.com": "A", "drive.google.com": "B",
                              "www.youtube.com": "B", "gchat.qpic.cn": "X", "c2c.cdn.weixin.qq.com": "X",
                              "jzts.cmpassport.com": "X", "log1.cmpassport.com": "X", "speed-api.codexradar.com": "DIRECT",
                              "snssdk.com": "X", "aweme.snssdk.com": "X", "ib.snssdk.com": "X",
                              "sub.aweme.snssdk.com": "X", "isnssdk.com": "A", "snssdk.com.example.net": "A",
                              "stun.snssdk.com": "A", "turn.edge.snssdk.com": "A",
                              "other.cmpassport.com": "A", "other.codexradar.com": "A", "sub.speed-api.codexradar.com": "A",
                              "international-gfe.download.nvidia.com": "X", "cn.download.nvidia.com": "X", "www.geforce.com": "X",
                              "notnvidia.example.net": "A",
                              "cloud.oracle.com": "X", "login.oraclecloud.com": "X", "nrt.ocir.io": "X",
                              "demo.objectstorage.ap-tokyo-1.oci.customer-oci.com": "X", "oracle.112.2o7.net": "X",
                              "notoraclecloud.com": "A", "other.112.2o7.net": "A", "stun.oraclecloud.com": "A",
                              "stun.qpic.cn": "A", "other.example.net": "A"},
                "explicitDirect": "DIRECT", "fallback": "C", "noUDP": "blocked",
                "qtypes": "filtered" if track == "ipv4-only" else "A",
            }
            expected_media = {
                **dict.fromkeys(("WECHAT/80", "WECHAT/443", "WECHAT/8000", "QQ/443"), "DIRECT"),
                **dict.fromkeys(("STUN/80", "STUN/443", "UNKNOWN/443", "OPAQUE/80", "OPAQUE/443", "OPAQUE/8000"),
                                "catch-all proxy"),
            }
            if row["business"][track] != expected_routes or row["media"][track] != expected_media:
                raise ValueError("Unexpected DNS, TCP, UDP or media route: " + engine + "/" + track)
            entries = meta["entries"][track]
            if set(entries) != PLATFORMS:
                raise ValueError("Missing native FlClash platform")
            for platform in PLATFORMS:
                before = original[track][platform]
                after = entries[platform]
                if after != before.replace("-flclash", "-flclash-concord"):
                    raise ValueError("Concord scripts need unique native import paths")
                path = after if engine == "concord" else before
                expected_scripts[path] = {"sha256": sha(checked_path(root, path)), "modes": (
                    ["auto", "ipv4-local", "dual-stack"] if track == "main" else ["ipv4-only"])}
        if (len(expected_scripts) != 6 or row["scripts"] != expected_scripts
                or row["providers"] != dict.fromkeys(original, "inline")
                or row["fallback"] != {f"{t}/{c}": 15 for t in original for c in ("empty", "partial", "full")}):
            raise ValueError("Incomplete FlClash replay: " + engine)


def verify(root, release, inventory):
    meta = release["flClashConcord"]
    proof = read(checked_path(root, meta["verification"]))
    verify_report(root, release, proof)
    for track, entries in meta["entries"].items():
        tag = release["dualFallback"]["releaseTags"][track]
        files = inventory[tag]
        for name in entries.values():
            file = checked_path(root, name)
            files[Path(name).name] = (file, sha(file))
        if len(files) != 12:
            raise ValueError("FlClash release asset collision")
    return inventory
