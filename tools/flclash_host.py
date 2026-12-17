"""Loopback-only FlClash application hosts for the two pinned Windows releases."""
import hmac
import http.client
import json
import os
from pathlib import Path
import runpy
import secrets
import shutil
import socket
import struct
import subprocess
from urllib.parse import urlsplit

from flclash_release import DIGESTS


ROOT = Path(__file__).resolve().parents[1]
R = runpy.run_path(str(ROOT / "tools/replay-dual-fallback.py"))
F, N, W, MEDIA = (R[k] for k in ("F", "N", "REPLAY", "MEDIA"))
LOOP = R["LOOP"]
PORT = MEDIA["mixed_port"]


def checked(path, key):
    if path.is_symlink() or not path.is_file() or R["digest"](path) != DIGESTS[key]:
        raise ValueError("Expected the pinned Windows file: " + key)
    return path.resolve()


def env(home):
    result = {k: v for k, v in os.environ.items() if k.upper() in {
        "SYSTEMROOT", "WINDIR", "COMSPEC", "PROCESSOR_ARCHITECTURE", "NUMBER_OF_PROCESSORS",
        "SYSTEMDRIVE", "PATHEXT", "PATH"}}
    result.update(dict.fromkeys(("HOME", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "TEMP", "TMP"), str(home)))
    return {**result, "TOKIO_WORKER_THREADS": "2", "NO_PROXY": "*"}


def isolated(profile, home):
    if not __debug__:
        raise RuntimeError("Assertions are required")
    # Windows TEMP can contain an 8.3 alias. Compare canonical paths on both sides.
    home = home.resolve(strict=True)
    assert not profile.get("allow-lan") and not profile.get("tun", {}).get("enable")
    assert not any(profile.get(k) for k in ("geo-auto-update", "listeners", "tunnels", "external-controller",
                                            "external-controller-pipe", "external-controller-unix", "external-ui"))
    assert all(p["type"] in {"inline", "file"} and (p["type"] == "inline" or
               (home / p["path"]).resolve(strict=True).parent == home) for p in profile["rule-providers"].values())
    nodes = list(profile["proxies"])
    for provider in profile.get("proxy-providers", {}).values():
        assert provider["type"] == "inline" and not provider.get("url")
        assert not provider.get("health-check", {}).get("enable")
        nodes.extend(provider["payload"])
    assert all(node["server"] == LOOP and node["type"] == "socks5" for node in nodes)
    assert all(not g.get("url") or g["url"].startswith("http://127.0.0.1:") for g in profile["proxy-groups"])
    dns = profile["dns"]
    assert dns["listen"].startswith(LOOP + ":")
    addresses = [dns.get(k, []) for k in ("nameserver", "direct-nameserver", "proxy-server-nameserver",
                                           "default-nameserver", "fallback")]
    for value in [*addresses, *dns["nameserver-policy"].values()]:
        for item in value if isinstance(value, list) else [value]:
            host = urlsplit(item).hostname
            assert host == LOOP or (host == "dns.failover.test" and profile["hosts"].get(host) == LOOP)


def diagnostics(report):
    # A successful -t / apply can still leave a provider empty or a node disabled.
    if report.get("fellBack") or report.get("error"):
        raise ValueError("Concord did not install the requested profile")
    for issue in report.get("warnings", []):
        if issue.get("level") != "info" or issue.get("code") not in {"unknown_key", "rule_unreachable"}:
            raise ValueError((issue.get("level"), issue.get("code"), issue.get("path")))
        if issue["code"] == "unknown_key" and issue["path"] not in {"x-v14-generated", "x-routeweaver"}:
            raise ValueError(("unexpected key", issue["path"]))


class Concord:
    """Authenticate a disposable child on its own endpoint, never a running client."""
    def __init__(self, core, home):
        self.home, self.serial, self.started = home, 0, False
        self.io = self.process = None
        for name in ("GEOSITE.dat", "GEOIP.metadb"):
            shutil.copyfile(checked(core.parent / name, name), home / name)
        try:
            with socket.socket() as listener, (home / "core.log").open("wb") as log:
                listener.bind((LOOP, 0))
                listener.listen(1)
                listener.settimeout(7)
                key = secrets.token_hex(16).encode()
                self.process = subprocess.Popen(
                    [str(core), str(listener.getsockname()[1])], stdin=subprocess.PIPE, stdout=log,
                    stderr=subprocess.STDOUT, cwd=home, env=env(home), creationflags=subprocess.CREATE_NO_WINDOW)
                self.process.stdin.write(key + b"\n")
                self.process.stdin.close()
                self.io, _ = listener.accept()
                self.io.settimeout(12)
                challenge, nonce = self.read(), secrets.token_bytes(16)
                if len(challenge) != 16:
                    raise ValueError("Unexpected IPC challenge")

                def proof(role):
                    return hmac.digest(key, b"concord-ipc/1" + bytes([role]) + challenge + nonce, "sha256")

                self.send(nonce + proof(2))
                if not hmac.compare_digest(self.read(), proof(1)):
                    raise ValueError("IPC authentication failed")
            self.rpc("core.hello", {"protocol": {"min": 1, "max": 1},
                                    "client": {"name": "RouteWeaverLab", "version": "1"}})
            self.rpc("core.init", {"home": str(home)})
        except BaseException:
            self.close()
            raise

    def read(self):
        size, = struct.unpack("<I", N["exact"](self.io, 4))
        if not 0 < size < 33554432:
            raise ValueError("Invalid frame size")
        return N["exact"](self.io, size)

    def send(self, body):
        self.io.sendall(struct.pack("<I", len(body)) + body)

    def rpc(self, method, params=None):
        self.serial += 1
        self.send(json.dumps({"jsonrpc": "2.0", "id": self.serial, "method": method, "params": params or {}}).encode())
        for _ in range(100):
            data = json.loads(self.read())
            if str(data.get("id")) == str(self.serial):
                if data.get("error"):
                    raise RuntimeError(method, str(data["error"])[:350])
                return data["result"]
        raise RuntimeError("Missing response to " + method)

    def apply(self, selections):
        diagnostics(self.rpc("config.apply", {"selection": selections}))
        view = self.rpc("proxy.groups")
        assert view["groups"] and len(view["groups"]) > 1
        if not self.started:
            self.rpc("engine.start")
            self.started = True

    def select(self, group, name):
        self.rpc("proxy.select", {"group": group, "proxy": name})

    def set_mode(self, mode):
        self.rpc("config.patch", {"mode": mode})

    def proxies(self):
        groups = {g["name"]: g for g in self.rpc("proxy.groups")["groups"]}
        for state in self.rpc("proxy.states")["proxies"]:
            if state["name"] in groups:
                groups[state["name"]]["alive"] = state["alive"]
        return groups

    def close(self):
        if self.io:
            self.io.close()
        if self.process:
            try:
                self.process.wait(4)
            except subprocess.TimeoutExpired:
                self.process.terminate()
                self.process.wait(5)


class Mihomo:
    def __init__(self, core, home):
        self.port, self.key = PORT(), secrets.token_hex(24)
        self.host = W["H"]["StockCore"](core, home)

    def apply(self, selections):
        result = self.host.call("config.setup", {"selected-map": selections}, timeout=10)
        if result and result.get("message"):
            raise ValueError("Mihomo could not apply the test profile")
        self.host.call("listener.start", timeout=5)

    def select(self, group, name):
        self.host.call("proxy.select", {"group-name": group, "proxy-name": name}, timeout=5)

    def set_mode(self, mode):
        connection = http.client.HTTPConnection(LOOP, self.port, timeout=4)
        try:
            connection.request("PATCH", "/configs", json.dumps({"mode": mode}),
                               {"Authorization": "Bearer " + self.key, "Content-Type": "application/json"})
            response = connection.getresponse()
            assert response.status == 204, response.status
        finally:
            connection.close()

    def proxies(self):
        # The old app's proxy.list omits health. Read only our child's private loopback endpoint.
        connection = http.client.HTTPConnection(LOOP, self.port, timeout=4)
        try:
            connection.request("GET", "/proxies", headers={"Authorization": "Bearer " + self.key})
            response = connection.getresponse()
            assert response.status == 200
            return json.loads(response.read())["proxies"]
        finally:
            connection.close()

    def close(self):
        self.host.close()


class Application:
    """Host interface for the existing immutable 15-case fallback replay."""
    def __init__(self, executable, home):
        self.file = home / "config.yaml"
        self.selection = {}
        if R["digest"](executable) == DIGESTS["concord"]:
            self.backend = Concord(checked(executable, "concord"), home)
        else:
            self.backend = Mihomo(checked(executable, "mihomo"), home)

    def reload(self, config, saved=None):
        isolated(config, self.file.parent)
        if saved is not None:
            self.selection = dict(saved)
        # Both apps hand their own selection map back on reload. Avoid any ambient cache.
        config = {**config, "profile": {**config["profile"], "store-selected": False}}
        if isinstance(self.backend, Mihomo):
            config.update({"external-controller": f"{LOOP}:{self.backend.port}", "secret": self.backend.key})
        F["write_json"](self.file, config)
        self.backend.apply(self.selection)

    def request(self, route):
        assert route == "/proxies"
        return {"proxies": self.backend.proxies()}

    def call(self, method, args=None):
        if method == "config.setup":
            return self.reload(json.loads(self.file.read_bytes()))
        if method != "proxy.select":
            raise ValueError(method)
        group, name = args["group-name"], args["proxy-name"]
        self.backend.select(group, name)
        self.selection[group] = name

    def close(self):
        self.backend.close()
