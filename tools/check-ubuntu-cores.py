"""Parse Ubuntu fixtures with the uninstalled, pinned amd64 application cores."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import socket
import struct
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
# Official .deb, then the single FlClashCore ELF member. No installer or package scripts run.
PINNED = {
    "0.9.5": ("360fee8e12d3434d199e773fa3494d064695bbb6b66f3d10bec503017323ffd8",
              "000446f706e3199021736c7a82163cc619bd636faf2a3d336bd34f43c8481fd5"),
    "0.9.6": ("e5ebe87a9132f01922796ca0c36bebc8f57a669e66c853ec2e5e50afaceed239",
              "15288884d553803db751a2fbcad40c3c8b815b145f32002c3a4bb86b76a613f6"),
    "0.9.7": ("e4a6f40e77fd4d8653c98675012f2290602e8af73bde0f6e3750c62de740a999",
              "9d10f29844c47e3275500195256e649436a878eecd6d094cc4923da4800a9daa"),
}


def get_core(packages, version, home):
    package = packages / f"FlClash-{version}-linux-amd64.deb"
    archive_digest, core_digest = PINNED[version]
    if package.is_symlink() or hashlib.sha256(package.read_bytes()).hexdigest() != archive_digest:
        raise ValueError("Package digest mismatch: " + version)
    target = home / "FlClashCore"
    subprocess.run(["dpkg-deb", "--extract", str(package), str(home / "app")], check=True, timeout=50)
    elf = home / "app/opt/FlClash/FlClashCore"
    assert elf.resolve(strict=True) == elf and elf.is_file()
    raw = elf.read_bytes()
    if hashlib.sha256(raw).hexdigest() != core_digest:
        raise ValueError("Core digest mismatch: " + version)
    target.write_bytes(raw)
    target.chmod(0o700)
    return target


def read_exact(channel, length):
    data = bytearray()
    while len(data) < length:
        part = channel.recv(length - len(data))
        if not part:
            raise EOFError("Test core closed the socket")
        data.extend(part)
    return data


def rpc(channel, ident, method, params):
    payload = json.dumps({"id": str(ident), "method": method, "arguments": params}).encode()
    channel.sendall(struct.pack("<I", len(payload)) + payload)
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        size, = struct.unpack("<I", read_exact(channel, 4))
        assert 0 < size < 8 * 1024 * 1024
        message = json.loads(read_exact(channel, size))
        if message.get("id") == str(ident):
            if message.get("error") or message.get("file"):
                raise ValueError((method, message.get("error")))
            return message.get("result")
    raise TimeoutError(method)


def legacy(exe, home, env, files):
    # The pre-Concord app calls config.validate over an AF_UNIX socket.
    # Check a malformed fixture too so a no-op validator cannot pass.
    invalid = home / "invalid.yaml"
    invalid.write_bytes(b"proxies: [")
    address = str(home / "check.sock")
    with socket.socket(socket.AF_UNIX) as server:
        server.settimeout(15)
        server.bind(address)
        server.listen(1)
        child = subprocess.Popen([str(exe), address], env=env, cwd=home, stdin=subprocess.DEVNULL)
        try:
            conn, _ = server.accept()
            with conn:
                conn.settimeout(15)
                rpc(conn, 1, "core.init", {"home-dir": str(home), "version": 0})
                assert rpc(conn, 2, "config.validate", {"path": str(invalid)})
                for i, path in enumerate(files, 3):
                    issue = rpc(conn, i, "config.validate", {"path": str(path)})
                    assert not issue, (path.name, issue)
        finally:
            if child.poll() is None:
                child.terminate()
            try:
                child.wait(timeout=5)
            except subprocess.TimeoutExpired:
                child.kill()
                child.wait(timeout=5)


def concord(exe, home, env, files):
    for path in files:
        command = [str(exe), "-t", "-c", str(path)]
        result = subprocess.run(command, check=True, capture_output=True, timeout=20, cwd=home,
                                stdin=subprocess.DEVNULL, env=env)
        report = json.loads(result.stdout)
        assert not report.get("error") and not report.get("fellBack"), path.name
        for item in report["warnings"]:
            assert item["level"] == "info", (path.name, item)
            assert ((item["code"] == "unknown_key" and item["path"] in {"x-v14-generated", "x-routeweaver"})
                    or (item["code"] == "rule_unreachable" and item["path"] == "rules")), item


def main():
    if not __debug__ or sys.platform != "linux" or os.getuid() == 0 or os.uname().machine != "x86_64":
        raise SystemExit("Run with assertions enabled on unprivileged Linux amd64")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("packages", type=Path)
    packages = parser.parse_args().packages.resolve(strict=True)
    with tempfile.TemporaryDirectory(prefix="rw-linux-") as folder:
        base = Path(folder).resolve()
        subprocess.run(["node", "tools/test-ubuntu-flclash.cjs", "--fixtures", str(base)],
                       cwd=ROOT, check=True, timeout=60)
        for version in PINNED:
            home = base / version
            home.mkdir(mode=0o700)
            exe = get_core(packages, version, home)
            env = dict(PATH="/usr/bin:/bin", HOME=str(home), TMPDIR=str(home),
                       XDG_CONFIG_HOME=str(home), XDG_CACHE_HOME=str(home), GOMAXPROCS="2", TOKIO_WORKER_THREADS="2")
            old = version == "0.9.5"
            prefix = "mihomo" if old else "concord"
            files = sorted(base.glob(prefix + "-*.yaml"))
            assert len(files) == 4
            (legacy if old else concord)(exe, home, env, files)
            print("Ubuntu FlClash", version, len(files), "configuration checks passed", flush=True)


if __name__ == "__main__":
    main()
