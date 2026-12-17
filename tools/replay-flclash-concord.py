"""Replay FlClash with both SHA-256-pinned Windows portable distributions."""
import argparse
import base64
from contextlib import ExitStack
import json
from pathlib import Path
import secrets
import subprocess
import sys
import tempfile
import uuid
import zipfile

from flclash_host import Application, Concord, F, N, LOOP, PORT, R, ROOT, checked, diagnostics, env
from flclash_script import Scripts
from flclash_release import DIGESTS, PACKAGES, inputs, verify_report
from flclash_business import business, media, quic_packets


RELEASE = json.loads((ROOT / "CURRENT_RELEASE.json").read_bytes())
TRACKS = ("main", "ipv4-only")
PLATFORMS = ("windows", "android", "macosFlClash")


def unpack(engine, archive, home):
    if R["digest"](archive) != PACKAGES[engine]:
        raise ValueError("Incorrect upstream Windows archive: " + engine)
    files = {"FlClashCore.exe": engine, "rust_api.dll": engine + "-script"}
    if engine == "concord":
        for name in ("GEOIP.metadb", "GEOSITE.dat"):
            files["data/flutter_assets/assets/data/" + name] = name
    home.mkdir()
    with zipfile.ZipFile(archive) as z:
        for member, key in files.items():
            path = home / Path(member).name
            path.write_bytes(z.read(member))
            checked(path, key)


def source(engine, track, platform):
    if engine == "concord":
        return ROOT / RELEASE["flClashConcord"]["entries"][track][platform]
    section = RELEASE if track == "main" else RELEASE["variants"][track]
    return ROOT / section["entries"][platform]


def protocols():
    # Every identifier is disposable. These profiles are parsed only, never started.
    server = {"server": LOOP, "port": 443, "udp": True}
    tls = {"sni": "server.example.invalid", "password": secrets.token_urlsafe(16), "skip-cert-verify": False}
    reality = {"public-key": base64.urlsafe_b64encode(secrets.token_bytes(32)).decode().rstrip("="),
               "short-id": secrets.token_hex(6)}
    return [
        {**server, "name": "Reality", "type": "vless", "tls": True, "flow": "xtls-rprx-vision",
         "uuid": str(uuid.uuid4()), "network": "tcp", "servername": tls["sni"],
         "client-fingerprint": "chrome", "reality-opts": reality},
        {**server, **tls, "name": "TLS", "type": "anytls"},
        {**server, **tls, "name": "HY2", "type": "hysteria2"},
        {**server, **tls, "name": "TUIC", "type": "tuic", "uuid": str(uuid.uuid4()),
         "udp-relay-mode": "native", "congestion-controller": "bbr", "alpn": ["h3"]},
        {**server, "name": "hop", "type": "socks5", "port": 444},
        {**server, **tls, "name": "chain", "type": "anytls", "dialer-proxy": "hop"},
    ]


def parse(core, obj, android=False, *, legacy_provider=False):
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        path = folder / "config.yaml"
        F["write_json"](path, obj)
        cmd = [str(core), "-t", "-c", str(path)] + (["--android"] if android else [])
        result = subprocess.run(cmd, check=True, stdin=subprocess.DEVNULL, timeout=25, capture_output=True,
                                env=env(folder), cwd=folder, creationflags=subprocess.CREATE_NO_WINDOW)
        report = json.loads(result.stdout)
        if legacy_provider:
            assert any(w["code"] == "provider_emptied" for w in report["warnings"])
        else:
            diagnostics(report)


def scripts(engine, bridge, core):
    rows = {}
    for track in TRACKS:
        for platform in PLATFORMS:
            path = source(engine, track, platform)
            modes = ["auto", "ipv4-local", "dual-stack"] if track == "main" else ["ipv4-only"]
            for mode in modes:
                profile = {"proxies": protocols(), "x-routeweaver": {"network-mode": mode}}
                output = bridge.evaluate(path.read_bytes(), profile)
                assert bridge.evaluate(path.read_bytes(), output) == output
                assert len(output["proxies"]) == 6 and len(output["proxy-groups"]) >= 40
                assert output["ipv6"] == (track == "main")
                assert output["dns"]["ipv6"] == (mode in {"auto", "dual-stack"})
                assert output["proxies"][-1]["dialer-proxy"] == "hop"
                if engine == "concord":
                    parse(core, output, platform == "android")
            rows[path.relative_to(ROOT).as_posix()] = {"sha256": R["digest"](path), "modes": modes}
    return rows


def provider(engine, bridge, core, track, concord):
    with tempfile.TemporaryDirectory() as td, ExitStack() as stack:
        home = Path(td)
        origin, resolver, gates, nodes, _ = R["lab"](stack, ["standalone", "inline"])
        mixed, dns = PORT(), PORT()
        raw = {"proxies": nodes[:1], "proxy-providers": {"lab": {"type": "inline", "payload": nodes[1:]}}}
        profile = bridge.evaluate(source(engine, track, "windows").read_bytes(), raw)
        assert bridge.evaluate(source(engine, track, "windows").read_bytes(), profile) == profile
        # The legacy file deliberately demonstrates a successful -t with a lost provider.
        parse(concord, profile, legacy_provider=engine == "mihomo")
        config = R["isolate"](profile, home, mixed, origin, resolver, dns, gates["standalone"].dns_target, "full")
        config["proxy-providers"]["lab"]["health-check"] = {"enable": False}
        child = Application(core, home)
        stack.callback(child.close)
        child.reload(config)
        assert "inline" in child.request("/proxies")["proxies"]["Steam"]["all"]
        child.call("proxy.select", {"group-name": "Steam", "proxy-name": "inline"})
        answer = N["http_request"](mixed, R["STEAM"], origin)
        assert answer == b"inline"
        return answer.decode()


def reject_invalid(core):
    # Never start the listener with a rejected profile, including the empty fallback.
    with tempfile.TemporaryDirectory() as td, ExitStack() as stack:
        home = Path(td)
        child = Concord(core, home)
        stack.callback(child.close)
        file = home / "config.yaml"
        F["write_json"](file, {"allow-lan": False, "tun": {"enable": False}, "geo-auto-update": False,
                               "rules": ["MATCH,missing-lab-group"]})
        issues = child.rpc("config.validate", {"profile": {"path": file.name}})["issues"]
        assert any("missing-lab-group" in issue["message"] for issue in issues)
        try:
            child.rpc("config.apply", {"selection": {}})
        except RuntimeError as error:
            assert "missing-lab-group" in str(error) and "fellBack" in str(error)
        else:
            raise AssertionError("Invalid configuration was accepted")
        assert [g["name"] for g in child.rpc("proxy.groups")["groups"]] == ["GLOBAL"]
        return "rejected-before-start"


def replay(home, quick):
    cores = {engine: checked(home / engine / "FlClashCore.exe", engine) for engine in PACKAGES}
    results = {"revision": RELEASE["flClashConcord"]["revision"], "archives": PACKAGES, "binaries": DIGESTS,
               "inputs": inputs(ROOT), "deviceAcceptance": "NOT_RUN", "scope": "Windows x64 loopback",
               "invalid": reject_invalid(cores["concord"]), "runs": {}}
    # Supply a real FlClash application and its own script engine to the frozen replay.
    # R is a fresh runpy namespace private to this process.
    R["PROJECT"]["ProjectCore"] = Application
    if not quick:
        quic_packets(home / "packets")
    for engine, core in cores.items():
        bridge = Scripts(core.parent / "rust_api.dll", engine)
        reports = results["runs"][engine] = {"scripts": scripts(engine, bridge, cores["concord"]),
                                             "providers": {}, "fallback": {}, "business": {}, "media": {}}

        def generate(file, mode, nodes):
            return bridge.evaluate(file.read_bytes(), {"proxies": nodes, "tun": {"enable": False, "auto-route": False},
                                                       "x-routeweaver": {"network-mode": mode}})

        R["REPLAY"]["generate"] = generate
        for track in TRACKS:
            reports["providers"][track] = provider(engine, bridge, core, track, cores["concord"])
            mode = "auto" if track == "main" else "ipv4-only"
            file = source(engine, track, "windows")
            if not quick:
                reports["business"][track] = business(core, file, mode)
                reports["media"][track] = media(core, file, mode, home / "packets")
            for cache in ("full",) if quick else ("full", "partial", "empty"):
                row = R["replay"](core, file, mode, cache)
                assert row["sha256"] == R["digest"](file)
                if "cases" not in results:
                    results["cases"] = row["cases"]
                assert row["cases"] == results["cases"]
                reports["fallback"][track + "/" + cache] = len(row["cases"])
                print(engine, track, cache, len(row["cases"]), "passed", flush=True)
    return results


def main():
    if not __debug__ or sys.platform != "win32" or sys.maxsize < 2**32:
        raise RuntimeError("Run on Windows x64 with assertions enabled")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mihomo", type=Path, help="FlClash-0.9.5-windows-amd64-portable.zip")
    parser.add_argument("--concord", type=Path, help="FlClash-0.9.6-windows-amd64-portable.zip")
    parser.add_argument("--quick", action="store_true", help="Full cache only, skip TLS/QUIC lab. No release report.")
    parser.add_argument("--output", type=Path, help="Write the complete JSON report to a new file")
    parser.add_argument("--child", type=Path, help=argparse.SUPPRESS)
    args = parser.parse_args()
    if args.child:
        report = replay(args.child, args.quick)
        (args.child / "replay.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n",
                                                encoding="utf-8", newline="\n")
        return
    if not args.mihomo or not args.concord or (args.output and args.quick):
        parser.error("provide both archives and use --output only for the full replay")
    with tempfile.TemporaryDirectory(prefix="flclash-pair-") as work:
        home = Path(work)
        for engine in PACKAGES:
            unpack(engine, getattr(args, engine), home / engine)
        cmd = [sys.executable, "-X", "utf8", "-B", str(Path(__file__).resolve()), "--child", str(home)]
        # Load DLLs in a child so its exit releases both libraries before cleanup.
        subprocess.run(cmd + (["--quick"] if args.quick else []), check=True, cwd=home, env=env(home))
        data = (home / "replay.json").read_bytes()
        if not args.quick:
            verify_report(ROOT, RELEASE, json.loads(data))
        if args.output:
            with args.output.open("xb") as target:
                target.write(data)
        print("Both FlClash versions passed", "(quick)" if args.quick else "(full)")


if __name__ == "__main__":
    main()
