"""Exercise native fallback, cache restoration and resource use with isolated loopback SOCKS nodes."""
import argparse
from contextlib import ExitStack
from collections import Counter
import hashlib
import json
from pathlib import Path
import runpy
import shutil
import socket
import socketserver
import struct
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
MEDIA = runpy.run_path(str(ROOT / "tools/replay-wechat-sniffer.py"))
PROJECT, REPLAY, F, N = (MEDIA[k] for k in ("PROJECT", "REPLAY", "F", "N"))
LOOP = "127.0.0.1"
AI, VIDEO, STEAM = "accounts.google.com", "www.youtube.com", "store.steampowered.com"
LOCK = {s["url"]: s for s in json.loads((ROOT / "releases/v14.3/data/rule-sources.lock.json").read_bytes())["sources"]}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


class Events:
    def __init__(self):
        self.lock = threading.Lock()
        self.count = Counter()
        self.current = Counter()
        self.peak = Counter()
        self.phase = "cold"

    def start(self, kind, name):
        with self.lock:
            key = self.phase, kind
            self.count[key] += 1
            self.count[self.phase, kind, name] += 1
            self.current[key] += 1
            self.peak[key] = max(self.peak[key], self.current[key])
            return key

    def finish(self, key):
        with self.lock:
            self.current[key] -= 1


class GatewayUDP(socketserver.BaseRequestHandler):
    def handle(self):
        packet, sock = self.request
        if not self.server.gateway.up:
            return
        offset = 4 + {1: 4, 3: 1 + packet[4], 4: 16}[packet[3]] + 2
        sock.sendto(packet[:offset] + self.server.gateway.label.encode(), self.client_address)


class GatewayTCP(socketserver.BaseRequestHandler):
    def handle(self):
        client, gateway = self.request, self.server
        exact = N["exact"]
        try:
            client.settimeout(5)
            exact(client, exact(client, 2)[1])
            client.sendall(b"\x05\x00")
            _, command, _, atyp = exact(client, 4)
            _, port = N["address"](client, atyp)
            if command == 3:
                if gateway.up:
                    client.sendall(b"\x05\x00\x00\x01\x7f\x00\x00\x01" + struct.pack("!H", gateway.udp.server_address[1]))
                    while client.recv(32):
                        pass
                return
            client.sendall(b"\x05\x00\x00\x01\x7f\x00\x00\x01\x00\x00")
            if port == gateway.dns_target:
                query = exact(client, struct.unpack("!H", exact(client, 2))[0])
                if gateway.up:
                    reply = F["reply_dns"](query)
                    # The client can receive the reply before sendall returns.
                    gateway.dns_hits.append(query[12:12 + query[12] + 1])
                    client.sendall(struct.pack("!H", len(reply)) + reply)
                return
            request = N["headers"](client).split(b"\r\n", 1)[0].split()
            if len(request) < 2:
                return
            route = request[1].decode()
            if route in ("/fast", "/auto"):
                key = gateway.events.start(route[1:], gateway.label)
                try:
                    # Give the real scheduler an observable, bounded round-trip.
                    time.sleep(.012)
                    if gateway.up:
                        client.sendall(b"HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n")
                finally:
                    gateway.events.finish(key)
            elif gateway.up:
                body = gateway.label.encode()
                client.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: " + str(len(body)).encode()
                               + b"\r\nConnection: close\r\n\r\n" + body)
            else:
                gateway.failed_data += 1
        except (OSError, EOFError):
            pass


def lab(stack, labels):
    origin = F["start"](stack, N["TCP"]((LOOP, 0), N["Origin"]))
    origin.hits = []
    resolver = F["start"](stack, N["UDP"]((LOOP, 0), F["ResolverUDP"]))
    events, gateways, nodes = Events(), {}, []
    dns_target = N["unused_port"]()
    for label in labels:
        gate = REPLAY["LoopbackTCP"]((LOOP, 0), GatewayTCP)
        gate.label, gate.up, gate.events, gate.dns_target = label, True, events, dns_target
        gate.dns_hits, gate.failed_data = [], 0
        gate.udp = N["UDP"]((LOOP, 0), GatewayUDP)
        gate.udp.gateway = gate
        F["start"](stack, gate.udp)
        F["start"](stack, gate)
        gateways[label] = gate
        nodes.append({"name": label, "type": "socks5", "server": LOOP, "port": gate.server_address[1], "udp": True})
    return origin.server_address[1], resolver.server_address[1], gateways, nodes, events


def isolate(profile, home, mixed, origin, resolver, dns_port, dns_target, cache):
    # Only substitute transport endpoints and listeners. Preserve application policy order.
    profile.update({"mixed-port": mixed, "allow-lan": False, "bind-address": LOOP, "tun": {"enable": False},
                    "log-level": "warning", "geo-auto-update": False, "listeners": [], "tunnels": [],
                    "ntp": {"enable": False}, "hosts": {AI: LOOP, VIDEO: LOOP, STEAM: LOOP},
                    "profile": {"store-selected": True, "store-fake-ip": False}})
    for key in ("port", "socks-port", "redir-port", "tproxy-port"):
        profile[key] = 0
    dns = "udp://" + LOOP + ":" + str(resolver)
    profile["dns"].update({"listen": f"{LOOP}:{dns_port}", "enhanced-mode": "redir-host", "nameserver": [dns],
                           "use-system-hosts": False, "default-nameserver": [dns], "fallback": [],
                           "direct-nameserver": [dns], "proxy-server-nameserver": [dns],
                           "nameserver-policy": {"+.ai.rw.test": f"tcp://{LOOP}:{dns_target}#谷歌服务",
                                                 "+.video.rw.test": f"tcp://{LOOP}:{dns_target}#YouTube"}})
    # Use loopback literal UDP destinations to exercise the two chains independently.
    profile["rules"][:0] = ["DST-PORT,19001,谷歌服务", "DST-PORT,19002,YouTube"]
    for i, (name, p) in enumerate(list(profile["rule-providers"].items())):
        if p["type"] == "inline":
            continue
        if cache == "empty" or cache == "partial" and i % 2:
            profile["rule-providers"][name] = {"type": "inline", "behavior": p["behavior"], "payload": []}
            continue
        source = LOCK[p["url"]]
        file = ROOT / "releases/v14.3" / source["file"]
        assert digest(file) == source["sha256"]
        dest = home / (name + file.suffix)
        if not dest.exists():
            shutil.copyfile(file, dest)
        profile["rule-providers"][name] = {"type": "file", "path": "./" + dest.name,
                                           "behavior": p["behavior"], "format": p["format"]}
    for group in profile["proxy-groups"]:
        if group["type"] in ("fallback", "url-test"):
            kind = "fast" if group["type"] == "fallback" else "auto"
            group["url"] = f"http://{LOOP}:{origin}/{kind}"
    return profile


def udp_egress(port, destination):
    with socket.create_connection((LOOP, port), timeout=2) as tcp, socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as udp:
        tcp.sendall(b"\x05\x01\x00")
        assert N["exact"](tcp, 2) == b"\x05\x00"
        tcp.sendall(b"\x05\x03\x00\x01" + bytes(6))
        header = N["exact"](tcp, 4)
        assert header[:3] == b"\x05\x00\x00"
        _, relay_port = N["address"](tcp, header[3])
        udp.settimeout(2)
        udp.sendto(b"\x00\x00\x00\x01" + socket.inet_aton(LOOP) + struct.pack("!H", destination) + b"rw", (LOOP, relay_port))
        return udp.recv(2048)[10:].decode()


def replay(core, source, mode, cache):
    with tempfile.TemporaryDirectory() as tmp, ExitStack() as stack:
        home = Path(tmp)
        origin, resolver, gates, nodes, events = lab(stack, ["A", "B", "C", "D", "E", "F", "Pinned"])
        mixed, dns = MEDIA["mixed_port"](), MEDIA["mixed_port"]()
        child = PROJECT["ProjectCore"](core, home)
        stack.callback(child.close)
        def config(members):
            return isolate(REPLAY["generate"](source, mode, members), home, mixed, origin, resolver, dns,
                           gates["A"].dns_target, cache)
        first = config(nodes)
        F["write_json"](child.file, first)
        child.call("config.setup")
        def choose(group, target):
            child.call("proxy.select", {"group-name": group, "proxy-name": target})
        def tcp(host):
            try:
                return N["http_request"](mixed, host, origin).decode()
            except (OSError, EOFError, StopIteration):
                return "REJECT"
        cases = {}
        def expect(label, a, v, *, transports=True):
            last = []
            def check():
                last[:] = [tcp(AI), tcp(VIDEO)]
                return last == [a, v]
            try:
                F["wait_until"](check, seconds=19)
                if transports:
                    for lane, target, port in (("ai", a, 19001), ("video", v, 19002)):
                        assert udp_egress(mixed, port) == target, (lane, "UDP", target)
                        tag = ("q" + str(len(cases)) + lane).encode()
                        assert N["dns_answers"](dns, tag.decode() + "." + lane + ".rw.test", 1)
                        assert bytes([len(tag)]) + tag in gates[target].dns_hits, (lane, "DNS", target)
            except Exception as err:
                raise AssertionError(f"{label}: observed {last}, expected {[a, v]}; {err}") from err
            cases[label] = {"tcp": [a, v], "udpAndDNS": transports}
        a, v = first["x-v14-generated"]["dualFallback"]["lanes"]
        expect("fresh-reject", "REJECT", "REJECT", transports=False)
        # Restore real v1 cache keys through the controller before reloading the
        # merged layout. Business followers keep the original public name.
        previous = config(nodes)
        layout = previous["x-v14-generated"]["dualFallback"]
        for lane, action in ((a, "direct"), (v, "reject")):
            root = next(g for g in previous["proxy-groups"] if g["name"] == lane["root"])
            root["proxies"].append(layout[action])
        child.reload(previous)
        choose("谷歌服务", a["root"])
        choose("YouTube", v["root"])
        choose(a["root"], layout["direct"])
        choose(v["root"], layout["reject"])
        assert tcp(AI) == "AUDIT_OK" and tcp(VIDEO) == "REJECT"
        child.reload(first)
        expect("stale-root-actions-cannot-bypass-chain", "REJECT", "REJECT", transports=False)
        raw = child.request("/proxies")["proxies"]
        assert raw["谷歌服务"]["now"] == a["root"] and raw["YouTube"]["now"] == v["root"]
        for lane, primary, third in ((a, "A", "C"), (v, "D", "F")):
            choose(lane["backups"][2], third)
        expect("reject-primary-uses-configured-backup", "C", "F")
        for lane, primary in ((a, "A"), (v, "D")):
            choose(lane["primary"], primary)
        choose("Steam", "Pinned")
        expect("primaries", "A", "D")
        gates["A"].up = False
        expect("ai-skip-two", "C", "D")
        gates["D"].up = False
        expect("both-main-down", "C", "F")
        choose(a["backups"][1], "B")
        choose(v["backups"][0], "E")
        expect("independent-first-second", "B", "E")
        assert tcp(STEAM) == "Pinned"
        gates["Pinned"].up = False
        assert tcp(STEAM) == "REJECT"
        cases["manual-business"] = ["Pinned", "REJECT"]
        gates["A"].up = True
        expect("ai-recovered", "A", "E")
        gates["D"].up = True
        expect("video-recovered", "A", "D")
        # A successful reload must preserve both sets of choices and fixed node semantics.
        child.reload(config([node for node in nodes if node["name"] not in ("A", "Pinned")]))
        expect("removed-ai-main", "B", "D")
        assert tcp(STEAM) == "REJECT"
        cases["removed-fixed-business-node"] = "REJECT"
        child.reload(config([node for node in nodes if node["name"] not in ("A", "B", "C")]))
        expect("no-ai-exit", "REJECT", "D", transports=False)
        # Immediately after reload a selector can report alive=False before
        # its first probe. Only count checks started after all three gates fell.
        video = ("D", "E", "F")
        for label in video:
            gates[label].up = False
        with events.lock:
            events.phase = "video-down"

        def video_down():
            with events.lock:
                if events.current["video-down", "fast"] or not all(
                        events.count["video-down", "fast", name] for name in video):
                    return False
            states = child.request("/proxies")["proxies"]
            slots = (v["primary"], v["backups"][0], v["backups"][2])
            return all(not states[slot]["alive"] for slot in slots)

        # OpenWrt checks every 15s, with a 3s timeout. No user flow retries.
        F["wait_until"](video_down, seconds=21)
        before = {name: gate.failed_data for name, gate in gates.items()}
        assert tcp(VIDEO) == "REJECT"
        attempts = {name: gates[name].failed_data - before[name] for name in video}
        assert attempts["D"] > 0 and attempts["E"] == attempts["F"] == 0, attempts
        cases["all-unhealthy-tried-original-video-main"] = "D"
        # A cached physical node called "直连 direct" must never turn into the
        # direct action when that node disappears on the next subscription.
        gates["Pinned"].up = True
        collision = "直连 direct"
        profile = config([*nodes, {**nodes[-1], "name": collision}])
        child.reload(profile)
        select_name = profile["x-v14-generated"]["dualFallback"].get("nodeAliases", {}).get(collision, collision)
        choose("Steam", select_name)
        assert tcp(STEAM) == "Pinned"
        child.reload(config(nodes))
        observed = tcp(STEAM)
        assert observed == "REJECT", f"Removed node named like DIRECT became {observed}"
        cases["removed-node-named-like-direct"] = observed
        return {"source": source.name, "sha256": digest(source), "mode": mode, "cache": cache, "cases": cases}


def benchmark(core, source, size):
    import psutil  # optional, only required for the working-set measurement
    with tempfile.TemporaryDirectory() as tmp, ExitStack() as stack:
        home = Path(tmp)
        origin, resolver, gates, first, events = lab(stack, ["Gateway"])
        nodes = [{**first[0], "name": f"Node {i}"} for i in range(size)]
        mixed = MEDIA["mixed_port"]()
        config = isolate(REPLAY["generate"](source, "ipv4-local", nodes), home, mixed, origin, resolver,
                         MEDIA["mixed_port"](), gates["Gateway"].dns_target, "full")
        child = PROJECT["ProjectCore"](core, home)
        stack.callback(child.close)
        F["write_json"](child.file, config)
        peaks = Counter()
        stop = threading.Event()
        def sample():
            while not stop.wait(.025):
                if child.process is not None:
                    try:
                        peaks[events.phase] = max(peaks[events.phase], psutil.Process(child.process.pid).memory_info().rss)
                    except psutil.NoSuchProcess:
                        return
        thread = threading.Thread(target=sample, daemon=True)
        thread.start()
        try:
            child.call("config.setup")
            time.sleep(3.4)
            events.phase = "idle"
            time.sleep(3.4)
            events.phase = "traffic"
            layout = config["x-v14-generated"].get("dualFallback")
            root = "高纯净度AI用"
            if layout:
                lane = layout["lanes"][0]
                child.call("proxy.select", {"group-name": lane["primary"], "proxy-name": "Node 0"})
                target = lane["chain"]
            else:
                target = "Node 0 ↻"
            child.call("proxy.select", {"group-name": root, "proxy-name": target})
            for _ in range(16):
                assert N["http_request"](mixed, AI, origin) == b"Gateway"
                time.sleep(.23)
            events.phase = "reload"
            child.reload(config)
            time.sleep(3.4)
        finally:
            stop.set()
            thread.join()
        stats = {phase: {"peakRssBytes": peaks[phase],
                         **{kind: {"requests": events.count[phase, kind], "peakConcurrent": events.peak[phase, kind]}
                            for kind in ("fast", "auto")}} for phase in ("cold", "idle", "traffic", "reload")}
        return {"nodes": size, "sha256": digest(source), "groups": len(config["proxy-groups"]),
                "fallbacks": sum(g["type"] == "fallback" for g in config["proxy-groups"]), "phases": stats}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--core", required=True, type=Path)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--mode", default="ipv4-local")
    parser.add_argument("--cache", choices=("full", "partial", "empty"), default="full")
    parser.add_argument("--sizes", nargs="+", type=int)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    core, source = args.core.resolve(), args.source.resolve()
    result = {"coreSha256": digest(core), "measurements": []}
    if args.sizes:
        for size in args.sizes:
            result["measurements"].append(benchmark(core, source, size))
            print("Measured", size, flush=True)
    else:
        result["measurements"].append(replay(core, source, args.mode, args.cache))
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(args.output)


if __name__ == "__main__":
    main()
