"""Verify the OpenWrt-only delta without re-signing older core replays."""
import argparse
import json
import socket
import subprocess
import time
from pathlib import Path
from tempfile import TemporaryDirectory

from current_audit import checked_path, read, sha


CORE = "5a0231811a80b27477ebdee15684b41946d01afbd2114534e9a4b256125ca147"
PROBE = b'"#routeweaver-failover", interval: 15, timeout: 3000'
RULE_START = b'if (Object.hasOwn(options,"derp-ipv4")) {\n'
RULE_END = b'\n}\nconst privateNames'
CASES = {"matched_tcp": True, "neighbor_tcp": False, "other_port_tcp": False, "matched_udp": False}


def original_openwrt(source):
    if source.count(PROBE) != 1 or source.count(RULE_START) != 1:
        raise ValueError("Unexpected OpenWrt release delta")
    before, after = source.split(RULE_START)
    _, end = after.split(RULE_END, 1)
    return (before + b'const privateNames' + end).replace(PROBE, PROBE.replace(b'15', b'3'))


def verify(root, openwrt):
    proof = read(checked_path(root, openwrt["derpProbeVerification"]))
    files = set(openwrt["entries"].values())
    if (proof.get("status") != "PASS_ISOLATED_OPENWRT_DERP" or proof.get("coreSHA256") != CORE
            or proof.get("runnerSHA256") != sha(Path(__file__)) or set(proof.get("tracks", {})) != files):
        raise ValueError("Missing OpenWrt private DERP replay")
    for file, row in proof["tracks"].items():
        path = checked_path(root, file)
        if row != {"sha256": sha(path), "cases": CASES, "interval": 15, "timeout": 3000}:
            raise ValueError("Stale OpenWrt private DERP replay: " + file)


def recvn(peer, count):
    data = b""
    while len(data) < count:
        part = peer.recv(count - len(data))
        if not part:
            raise EOFError
        data += part
    return data


def socks(port):
    peer = socket.create_connection(("127.0.0.1", port), timeout=3)
    peer.sendall(b"\x05\x01\x00")
    if recvn(peer, 2) != b"\x05\x00":
        peer.close()
        raise ValueError("Unexpected SOCKS greeting")
    return peer


def dest(ip, port):
    return b"\x01" + socket.inet_aton(ip) + port.to_bytes(2, "big")


def tcp(port, ip, target, listener):
    with socks(port) as peer:
        peer.sendall(b"\x05\x01\x00" + dest(ip, target))
        if recvn(peer, 10)[:2] != b"\x05\x00":
            return False
        peer.sendall(b"tcp-fixture")
        try:
            with listener.accept()[0] as accepted:
                accepted.settimeout(2)
                return recvn(accepted, 11) == b"tcp-fixture"
        except TimeoutError:
            return False


def udp(port, target, listener):
    with socks(port) as peer, socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sender:
        sender.bind(("127.0.0.1", 0))
        peer.sendall(b"\x05\x03\x00" + dest(*sender.getsockname()))
        response = recvn(peer, 10)
        if response[:4] != b"\x05\x00\x00\x01":
            raise ValueError("Missing loopback UDP association")
        port = int.from_bytes(response[8:], "big")
        sender.sendto(b"\0\0\0" + dest("127.0.0.2", target) + b"udp-fixture", ("127.0.0.1", port))
        try:
            return listener.recvfrom(64)[0] == b"udp-fixture"
        except TimeoutError:
            return False


def replay(core, rule):
    with (TemporaryDirectory(prefix="rw-derp-") as tmp, socket.socket() as primary, socket.socket() as neighbor,
          socket.socket() as other, socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as datagram,
          socket.socket() as port_hint):
        for listener, endpoint in ((primary, ("127.0.0.2", 34443)), (neighbor, ("127.0.0.1", 34443)),
                                   (other, ("127.0.0.2", 0))):
            listener.bind(endpoint)
            listener.listen(2)
            listener.settimeout(2)
        datagram.bind(("127.0.0.2", 34443))
        datagram.settimeout(.7)
        port_hint.bind(("127.0.0.1", 0))
        port = port_hint.getsockname()[1]
        port_hint.close()
        # Only the TCP or UDP listeners on loopback are addressed in this fixture.
        # Deliberately omit the surrounding private-IP rules in this matcher test.
        cfg = {"socks-port": port, "bind-address": "127.0.0.1", "mode": "rule", "ipv6": False,
               "rules": [rule, "MATCH,REJECT"]}
        home = Path(tmp)
        file = home / "config.json"
        file.write_text(json.dumps(cfg), encoding="utf-8")
        child = subprocess.Popen([str(core), "-d", tmp, "-f", str(file)], stdout=subprocess.DEVNULL,
                                 stderr=subprocess.DEVNULL)
        try:
            deadline = time.monotonic() + 5
            while True:
                try:
                    with socks(port):
                        break
                except ConnectionRefusedError:
                    if child.poll() is not None or time.monotonic() >= deadline:
                        raise
                    time.sleep(.05)
            return {"matched_tcp": tcp(port, "127.0.0.2", 34443, primary),
                    "neighbor_tcp": tcp(port, "127.0.0.1", 34443, neighbor),
                    "other_port_tcp": tcp(port, "127.0.0.2", other.getsockname()[1], other),
                    "matched_udp": udp(port, 34443, datagram)}
        finally:
            child.terminate()
            child.wait(timeout=5)


def record(root, core, file):
    if sha(core) != CORE:
        raise ValueError("Use the pinned stock Mihomo v1.19.34 Windows binary")
    variants = read(root / "CURRENT_RELEASE.json")["openwrt"]["entries"]
    rows = {}
    for entry in variants.values():
        cfg = json.loads(subprocess.check_output(["node", "-e", """
const fs=require('fs'), vm=require('vm'); const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);
console.log(JSON.stringify(ctx.main({proxies:[{name:'A',type:'socks5',server:'127.0.0.1',port:1080,udp:true}],
 'x-routeweaver':{'derp-ipv4':'127.0.0.2'}},'isolated fixture')));
""", entry], cwd=root, timeout=10))
        checks = [(g["interval"], g["timeout"]) for g in cfg["proxy-groups"] if g["type"] == "fallback"]
        if checks != [(15, 3000)] * 4:
            raise ValueError("Unexpected probe settings")
        cases = replay(core, cfg["rules"][6])
        if cases != CASES:
            raise ValueError(cases)
        rows[entry] = {"sha256": sha(root / entry), "cases": cases, "interval": 15, "timeout": 3000}
    result = {"status": "PASS_ISOLATED_OPENWRT_DERP", "coreSHA256": CORE,
              "runnerSHA256": sha(Path(__file__)), "tracks": rows}
    file.write_text(json.dumps(result, indent=2) + "\n", encoding="ascii", newline="\n")
    print(result["status"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--core", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    record(Path(__file__).resolve().parents[1], args.core.resolve(strict=True), args.output)
