"""Application routing on disposable loopback origins, DNS and SOCKS relays."""
import base64
from contextlib import ExitStack
import copy
from pathlib import Path
import shutil
import socket
import ssl
import struct
import subprocess
import tempfile
import threading
from urllib.parse import parse_qs, urlsplit

from flclash_host import Application, F, LOOP, MEDIA, N, PORT, R, ROOT, W, env


class DNSOverHTTPS(F["HTTPS"]):
    def response(self, query):
        pos = 12
        while query[pos]:
            pos += query[pos] + 1
        self.server.calls += 1
        reply = F["reply_dns"](query)
        if struct.unpack_from("!H", query, pos + 1)[0] == 1:
            reply = reply[:-4] + socket.inet_aton(LOOP)
        self.respond(200, reply)

    def do_POST(self):
        self.response(self.rfile.read(int(self.headers["Content-Length"])))

    def do_GET(self):
        self.response(base64.urlsafe_b64decode(parse_qs(urlsplit(self.path).query)["dns"][0] + "==="))


class Origin(N["Origin"]):
    def do_HEAD(self):
        self.send_response(204)
        self.send_header("Connection", "close")
        self.end_headers()

    def do_GET(self):
        if self.path == "/probe":
            return self.do_HEAD()
        return super().do_GET()


def certificate(home):
    openssl = shutil.which("openssl")
    if not openssl:
        openssl = Path(shutil.which("git")).resolve().parents[1] / "mingw64/bin/openssl.exe"

    def run(*args):
        subprocess.run([openssl, *args], cwd=home, check=True, capture_output=True, timeout=20)

    # The trust anchor exists only in this temporary app profile.
    run("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", "ca-key.pem", "-out", "ca.pem",
        "-days", "1", "-subj", "/CN=RouteWeaver lab", "-addext", "basicConstraints=critical,CA:TRUE",
        "-addext", "keyUsage=critical,keyCertSign,cRLSign")
    run("req", "-newkey", "rsa:2048", "-nodes", "-keyout", "key.pem", "-out", "srv.csr",
        "-subj", "/CN=dns.failover.test")
    (home / "ext.cnf").write_text("subjectAltName=IP:127.0.0.1,DNS:dns.failover.test\n"
                                   "basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,"
                                   "keyEncipherment\nextendedKeyUsage=serverAuth\n", encoding="ascii")
    run("x509", "-req", "-in", "srv.csr", "-CA", "ca.pem", "-CAkey", "ca-key.pem", "-CAcreateserial",
        "-out", "cert.pem", "-days", "1", "-extfile", "ext.cnf")
    run("verify", "-CAfile", "ca.pem", "cert.pem")
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(home / "cert.pem", home / "key.pem")
    return ctx


def bound(server):
    return server.server_address[1]


def datagram(mixed, host, target):
    with socket.create_connection((LOOP, mixed), timeout=3) as ctrl, socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        ctrl.sendall(b"\x05\x01\0")
        assert N["exact"](ctrl, 2) == b"\x05\0"
        ctrl.sendall(b"\x05\x03\0\x01" + bytes(6))
        header = N["exact"](ctrl, 4)
        assert header[:3] == b"\x05\0\0"
        _, relay = N["address"](ctrl, header[3])
        sock.bind((LOOP, 0))
        sock.settimeout(1)
        sock.sendto(b"\0\0\0\3" + bytes([len(host)]) + host.encode("ascii") + struct.pack("!H", target)
                    + b"ping", (LOOP, relay))
        try:
            return sock.recv(3000).endswith(b"ACK:ping")
        except TimeoutError:
            return False


def business(core, file, mode):
    with tempfile.TemporaryDirectory() as temp, ExitStack() as stack:
        home = Path(temp)

        def tcp(handler, ctx=None):
            return F["start"](stack, W["LoopbackTCP"]((LOOP, 0), handler), ctx)

        def udp(handler):
            return F["start"](stack, N["UDP"]((LOOP, 0), handler))

        origin = tcp(Origin)
        origin.hits = []
        # Lazy health checks can overlap a mode change. Use a separate
        # destination port so a probe cannot count as a second user flow.
        probe = tcp(Origin)
        probe.hits = []
        bootstrap, echo = udp(N["DNSHandler"]), udp(W["DirectUDP"])
        web = tcp(DNSOverHTTPS, certificate(home))
        web.calls = 0
        relays, nodes = {}, []
        for name in ("A", "B", "C", "X", "NoUDP"):
            gate = relays[name] = tcp(F["Relay"])
            gate.udp = udp(N["ProxyUDP"])
            gate.udp.events, gate.events, gate.state, gate.origin = [], [], "up", bound(origin)
            gate.probe_gate = threading.Event()
            gate.probe_gate.set()
            gate.destinations = {(host, bound(web)): bound(web) for host in (LOOP, "dns.failover.test")}
            gate.destinations[LOOP, bound(probe)] = bound(probe)
            nodes.append({"name": name, "type": "socks5", "server": LOOP, "port": bound(gate), "udp": name != "NoUDP"})
        cfg = R["REPLAY"]["generate"](file, mode, nodes)
        before = copy.deepcopy(cfg["dns"])
        mixed, port = PORT(), PORT()
        R["isolate"](cfg, home, mixed, bound(origin), bound(bootstrap), port, bound(web), "full")
        cfg["tls"] = {"custom-certifactes": [(home / "ca.pem").read_text()]}
        cfg["hosts"] = {"dns.failover.test": LOOP}
        cfg["rules"] = cfg["rules"][2:]  # Remove the synthetic UDP port shortcuts.
        for group in cfg["proxy-groups"]:
            if group.get("url"):
                group["url"] = f"http://{LOOP}:{bound(probe)}/probe"

        def replace(value):
            if isinstance(value, list):
                return list(dict.fromkeys(replace(v) for v in value))
            suffix = value.split("#", 1)[1] if "#" in value else "DIRECT"
            return f"https://dns.failover.test:{bound(web)}/dns-query#{suffix}"

        dns = cfg["dns"]
        dns["nameserver-policy"] = {key: replace(value) for key, value in before["nameserver-policy"].items()}
        for key in ("nameserver", "direct-nameserver"):
            dns[key] = replace(before[key])
        app = Application(core, home)
        stack.callback(app.close)
        choices = {"高纯净度AI用 · 主节点": "A", "高网速视频用 · 主节点": "B", "AI 故障转移1": "C", "国内网站": "X"}

        def counts():
            return {k: len(r.events) for k, r in relays.items()}

        def path(since, target):
            return "".join(k for k, r in relays.items() if any(e[0] == "TCP" and e[2] == target
                           for e in r.events[since[k]:])) or "DIRECT"

        def lookup(host, kind=1):
            since, initial = counts(), web.calls
            answers = N["dns_answers"](port, host, kind)
            if web.calls == initial:
                if not answers:
                    return "filtered"
                assert answers[0].startswith("198.18.")
                return "fake"
            if kind == 1:
                assert answers == [LOOP]
            return path(since, bound(web))

        def stream(host):
            since = counts()
            assert N["http_request"](mixed, host, bound(origin)) == b"AUDIT_OK"
            return path(since, bound(origin))

        def packet(host):
            since = {k: len(r.udp.events) for k, r in relays.items()}
            if not datagram(mixed, host, bound(echo)):
                return "blocked"
            return "".join(k for k, r in relays.items() if len(r.udp.events) > since[k]) or "DIRECT"

        def expect(host, target):
            result = lookup(host), stream(host), packet(host)
            assert result == (target,) * 3, (host, result, target)

        dns["enhanced-mode"] = "fake-ip"
        app.reload(cfg, choices)
        assert lookup("api.openai.com") == ("fake" if mode == "ipv4-only" else "A")
        assert lookup("accounts.google.com") == "fake"
        assert lookup(MEDIA["QQ"]) == lookup(MEDIA["WECHAT"]) == "X"
        dns["enhanced-mode"] = "redir-host"
        app.reload(cfg, choices)
        paths = {"api.openai.com": "A", "accounts.google.com": "A", "drive.google.com": "B",
                 "www.youtube.com": "B", MEDIA["QQ"]: "X", MEDIA["WECHAT"]: "X",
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
                 MEDIA["STUN"]: "A", "other.example.net": "A"}
        for host, target in paths.items():
            expect(host, target)
        for kind in (28, 64, 65):
            assert lookup("api.openai.com", kind) == ("filtered" if mode == "ipv4-only" else "A")
        # Use different rule targets for the same hosts. Only fresh data flows
        # are redirected by global mode. Explicit DNS bootstrap policies stay put.
        def flow(host, target):
            observed = stream(host), packet(host)
            assert observed == (target, target), (host, observed, target)
            return target

        ai, video = "高纯净度AI用", "高网速视频用"
        global_cfg = {**cfg, "mode": "global"}
        app.reload(cfg, {**choices, "GLOBAL": "DIRECT"})

        def selected(name):
            return app.request("/proxies")["proxies"][name]["now"]

        app.backend.set_mode("global")
        assert selected("GLOBAL") == "全局模式" and selected("全局模式") == ai
        switch = {"fresh": flow("www.youtube.com", "A"), "domestic": flow(MEDIA["QQ"], "A")}
        app.call("proxy.select", {"group-name": "全局模式", "proxy-name": video})
        switch["manual"] = flow("api.openai.com", "B")
        app.reload(global_cfg)
        assert selected("全局模式") == video
        switch["saved"] = flow(MEDIA["QQ"], "B")
        def choose_global(target):
            app.call("proxy.select", {"group-name": "全局模式", "proxy-name": target})
            assert selected("全局模式") == target
        choose_global("直连 direct")
        switch["direct"] = flow("api.openai.com", "DIRECT")
        choose_global("拒绝 reject")
        try:
            N["http_request"](mixed, "api.openai.com", bound(origin))
        except (OSError, EOFError, StopIteration):
            pass
        else:
            raise AssertionError("Global rejection admitted TCP")
        switch["reject"] = packet("api.openai.com")
        assert switch["reject"] == "blocked"
        choose_global("C")
        switch["node"] = flow("api.openai.com", "C")
        choose_global(video)
        app.backend.set_mode("rule")
        assert selected("全局模式") == video
        switch["rule"] = flow("api.openai.com", "A")
        switch["ruleDomestic"] = flow(MEDIA["QQ"], "X")
        app.call("proxy.select", {"group-name": "Google Drive", "proxy-name": "NoUDP"})
        assert stream("drive.google.com") == "NoUDP" and packet("drive.google.com") == "blocked"
        app.call("proxy.select", {"group-name": "国内网站", "proxy-name": "NoUDP"})
        assert stream("log1.cmpassport.com") == "NoUDP" and packet("log1.cmpassport.com") == "blocked"
        assert stream("international-gfe.download.nvidia.com") == "NoUDP" and packet("international-gfe.download.nvidia.com") == "blocked"
        assert stream("login.oraclecloud.com") == "NoUDP" and packet("login.oraclecloud.com") == "blocked"
        flow("speed-api.codexradar.com", "DIRECT")
        app.call("proxy.select", {"group-name": "国内网站", "proxy-name": "直连 direct"})
        flow("jzts.cmpassport.com", "DIRECT")
        flow("international-gfe.download.nvidia.com", "DIRECT")
        expect("iaas.ap-tokyo-1.oraclecloud.com", "DIRECT")
        expect("www.amemv.com", "DIRECT")
        relays["A"].state = "down"
        F["wait_until"](lambda: stream("chatgpt.com") == "C", seconds=19)
        expect("chatgpt.com", "C")
        return {"dnsTcpUdp": paths, "globalTcpUdp": switch, "explicitDirect": "DIRECT", "fallback": "C", "noUDP": "blocked",
                "qtypes": "filtered" if mode == "ipv4-only" else "A"}


class ExclusiveUDP(N["UDP"]):
    allow_reuse_address = False

    def server_bind(self):
        self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def media(core, file, mode, packets):
    # Fail on a busy local port. Never share or take over another listener.
    with tempfile.TemporaryDirectory() as temp, ExitStack() as stack:
        for port in MEDIA["PORTS"]:
            F["start"](stack, ExclusiveUDP((LOOP, port), MEDIA["DirectUDP"]))
        resolver = F["start"](stack, N["UDP"]((LOOP, 0), N["DNSHandler"]))
        remote = F["start"](stack, N["UDP"]((LOOP, 0), N["ProxyUDP"]))
        remote.events = []
        relay = F["start"](stack, N["TCP"]((LOOP, 0), N["ProxyTCP"]))
        relay.udp, relay.events, relay.http_port, relay.tls_port = remote, [], 1, 1
        node = {"name": "MediaTest", "type": "socks5", "server": LOOP, "port": bound(relay), "udp": True}
        profile = R["REPLAY"]["generate"](file, mode, [node])
        mixed = PORT()
        MEDIA["isolate"](profile, mixed, f"udp://{LOOP}:{bound(resolver)}")
        profile["dns"]["listen"] = f"{LOOP}:{PORT()}"
        app = Application(core, Path(temp))
        stack.callback(app.close)
        app.reload(profile, {"漏网之鱼": node["name"]})
        F["wait_until"](lambda: MEDIA["mixed_ready"](mixed), seconds=6)
        assert app.request("/proxies")["proxies"]["漏网之鱼"]["now"] == node["name"]
        observed = {}
        for kind, ports in (("WECHAT", MEDIA["PORTS"]), ("QQ", (443,)), ("STUN", (80, 443)),
                            ("UNKNOWN", (443,)), ("OPAQUE", MEDIA["PORTS"])):
            packet = b"no-hostname" if kind == "OPAQUE" else (packets / (MEDIA[kind] + ".initial")).read_bytes()
            for port in ports:
                result = MEDIA["exchange"](mixed, port, packet)
                assert result == ("DIRECT" if kind in ("WECHAT", "QQ") else "catch-all proxy"), (kind, port, result)
                observed[f"{kind}/{port}"] = result
        return observed


def quic_packets(folder):
    folder.mkdir()
    subprocess.run(["pwsh.exe", "-NoProfile", "-NonInteractive", "-File", str(ROOT / "tools/flclash-quic.ps1")],
                   check=True, timeout=30, cwd=folder, env=env(folder))
