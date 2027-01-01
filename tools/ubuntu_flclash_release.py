"""Bind the Ubuntu-only extension after checking the original desktop release."""
from pathlib import Path

from current_audit import checked_path, read, sha
from flclash_release import DIGESTS, PACKAGES, inputs

SOURCES = ("build-ubuntu-flclash.cjs", "ubuntu-flclash-adapter.js", "test-ubuntu-flclash.cjs",
           "replay-ubuntu-flclash.py")


def verify(root, release, inventory):
    meta = release["ubuntuFlClash"]
    proof = read(checked_path(root, meta["verification"]))
    previous = read(checked_path(root, release["flClashConcord"]["verification"]))
    if (meta["revision"] != "ubuntu-flclash-r1" or proof["revision"] != meta["revision"]
            or proof["deviceAcceptance"] != "NOT_RUN" or meta["deviceAcceptance"] != "NOT_RUN"
            or proof["sharedInputs"] != inputs(root) or proof["archives"] != PACKAGES or proof["binaries"] != DIGESTS
            or proof["entryInputs"] != {"tools/" + f: sha(checked_path(root, "tools/" + f)) for f in SOURCES}
            or proof["cases"] != previous["cases"] or len(proof["cases"]) != 15):
        raise ValueError("Ubuntu replay inputs or coverage changed")
    if set(meta["entries"]) != {"main", "ipv4-only"}:
        raise ValueError("Ubuntu requires both release tracks")
    reviewed = set()
    for track, entries in meta["entries"].items():
        files = inventory[release["dualFallback"]["releaseTags"][track]]
        if len(files) != 12 or set(entries) != {"mihomo", "concord"}:
            raise ValueError("Incomplete Ubuntu input inventory")
        suffix = "" if track == "main" else "-ipv4-only"
        for engine, name in entries.items():
            extra = "-concord" if engine == "concord" else ""
            if name != f"releases/v14.3{suffix}/src/linux/v14.3-linux-flclash{extra}{suffix}.js":
                raise ValueError("Unexpected Ubuntu entry path")
            file = checked_path(root, name)
            expected = previous["runs"][engine]
            result = proof["runs"][name]
            if (result["sha256"] != sha(file) or result["business"] != expected["business"][track]
                    or result["media"] != expected["media"][track]
                    or result["modes"] != (["auto", "dual-stack", "ipv4-local"] if track == "main" else ["ipv4-only"])
                    or result["fallback"] != {"full": 15, "partial": 15, "empty": 15}
                    or Path(name).name in files):
                raise ValueError("Stale Ubuntu release evidence for " + name)
            reviewed.add(name)
            files[Path(name).name] = (file, sha(file))
    if set(proof["runs"]) != reviewed or len(reviewed) != 4:
        raise ValueError("Unexpected Ubuntu replay matrix")
    return inventory
