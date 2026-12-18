"""Replay public DIRECT/REJECT preferences and fixed business actions over loopback."""
import argparse
from contextlib import ExitStack
import json
from pathlib import Path
import runpy
import socket
import socketserver
import struct
import tempfile

D = runpy.run_path(str(Path(__file__).with_name("replay-dual-fallback.py")))
N, F = D["N"], D["F"]


class DirectDNS(socketserver.BaseRequestHandler):
    def handle(self):
        query = N["exact"](self.request, struct.unpack("!H", N["exact"](self.request, 2))[0])
        self.server.hits.append(query[12:13 + query[12]])
        reply = F["reply_dns"](query)
        self.request.sendall(struct.pack("!H", len(reply)) + reply)


class DirectUDP(socketserver.BaseRequestHandler):
    def handle(self):
        packet, sock = self.request
        self.server.hits.append(packet)
        sock.sendto(b"DIRECT", self.client_address)


class DirectHealth(N["Origin"]):
    def do_HEAD(self):
        self.send_response(204 if self.server.healthy else 503)
        self.send_header("Connection", "close")
        self.end_headers()


def run(binary, source):
    with tempfile.TemporaryDirectory() as directory, ExitStack() as stack:
        home = Path(directory)
        origin, resolver, gates, nodes, _ = D["lab"](stack, ["A","B"])
        probe = F["start"](stack, N["TCP"](("127.0.0.1", 0), DirectHealth))
        probe.healthy = True
        mixed, dns = D["MEDIA"]["mixed_port"](), D["MEDIA"]["mixed_port"]()
        direct_dns = F["start"](stack, N["TCP"](("127.0.0.1", gates["A"].dns_target), DirectDNS))
        direct_dns.hits = []
        udp = []
        for _ in range(2):
            endpoint = F["start"](stack, N["UDP"](("127.0.0.1", 0), DirectUDP))
            endpoint.hits = []
            udp.append(endpoint)
        mode = "ipv4-only" if "ipv4-only" in source.name else "ipv4-local"
        profile = D["isolate"](D["REPLAY"]["generate"](source, mode, nodes), home, mixed, origin, resolver,
                               dns, gates["A"].dns_target, "empty")
        layout = profile["x-v14-generated"]["dualFallback"]
        business = ["谷歌服务", "YouTube"]
        profile["rules"][:2] = [f"DST-PORT,{u.server_address[1]},{g}" for u,g in zip(udp, business)]
        for group in profile["proxy-groups"]:
            if group["type"] == "fallback":
                group["url"] = f"http://127.0.0.1:{probe.server_address[1]}/fast"
        child = D["PROJECT"]["ProjectCore"](binary, home)
        stack.callback(child.close)
        F["write_json"](child.file, profile)
        child.call("config.setup")
        observed = {}

        def choose(group, choice):
            child.call("proxy.select", {"group-name": group, "proxy-name": choice})

        for index, lane in enumerate(layout["lanes"]):
            host, suffix, port = [(D["AI"], "ai", udp[0]), (D["VIDEO"], "video", udp[1])][index]
            backup = ("A", "B")[index]
            def tcp_egress():
                try:
                    egress = N["http_request"](mixed, host, origin).decode()
                    return "DIRECT" if egress == "AUDIT_OK" else egress
                except (OSError, EOFError, StopIteration):
                    return "REJECT"

            def check(label, expected):
                label += "-" + suffix
                F["wait_until"](lambda: tcp_egress() == expected, seconds=16)
                before = len(port.hits), len(direct_dns.hits)
                try:
                    datagram = D["udp_egress"](mixed, port.server_address[1])
                except (OSError, EOFError):
                    datagram = "REJECT"
                try:
                    answers = N["dns_answers"](dns, label + "." + suffix + ".rw.test", 1)
                except socket.timeout:
                    answers = []
                tag = bytes([len(label)]) + label.encode()
                assert datagram == expected, (label, datagram, expected)
                if expected == "DIRECT":
                    assert answers, label
                    assert len(port.hits) > before[0] and tag in direct_dns.hits
                elif expected == "REJECT":
                    assert not answers, label
                    assert before == (len(port.hits), len(direct_dns.hits))
                else:
                    assert before == (len(port.hits), len(direct_dns.hits))
                    assert answers and tag in gates[expected].dns_hits, label
                observed[label] = {"tcp": expected, "udp": datagram,
                                   "dns": expected if answers else "REJECT"}

            check("no-configured-member", "REJECT")
            choose(lane["backups"][2], backup)
            check("reject-preference-with-backup", backup)
            choose(lane["primary"], layout["direct"])
            check("healthy-direct-preference", "DIRECT")
            probe.healthy = False
            check("failed-direct-probe", backup)
            probe.healthy = True
            check("restored-direct-probe", "DIRECT")
            choose(lane["primary"], layout["reject"])
            check("reselected-reject-preference", backup)
            choose(business[index], layout["reject"])
            check("business-hard-reject", "REJECT")
            choose(business[index], layout["direct"])
            check("business-hard-direct", "DIRECT")
        # Both business rules now choose direct, with A/B in the backup slots.
        # Toggle the running core, keeping the exact same connections' targets.
        def flow(target):
            response = N["http_request"](mixed, D["VIDEO"], origin)
            packet = D["udp_egress"](mixed, udp[1].server_address[1])
            assert response == (b"AUDIT_OK" if target == "DIRECT" else target.encode()), (target, response)
            assert packet == target, (target, packet)
            return target

        child.request("/configs", "PATCH", {"mode": "global"})
        live = child.request("/proxies")["proxies"]
        order = live["GLOBAL"]["all"]
        visible = [name for name, group in live.items() if group.get("all") and not group.get("hidden")]
        assert sorted(visible, key=order.index) == [g["name"] for g in profile["proxy-groups"] if not g.get("hidden")]
        assert live["GLOBAL"]["now"] == "全局模式"
        switched = {"aiBackup": flow("A")}
        choose("全局模式", layout["lanes"][1]["root"])
        switched["videoBackup"] = flow("B")
        choose("全局模式", layout["direct"])
        switched["direct"] = flow("DIRECT")
        choose("全局模式", layout["reject"])
        assert tcp_egress() == "REJECT"
        try:
            packet = D["udp_egress"](mixed, udp[1].server_address[1])
        except (OSError, EOFError):
            packet = "REJECT"
        assert packet == "REJECT"
        switched["reject"] = packet
        choose("全局模式", "A")
        switched["node"] = flow("A")
        child.request("/configs", "PATCH", {"mode": "rule"})
        switched["rule"] = flow("DIRECT")
        return {"coreSha256": D["digest"](binary), "sha256": D["digest"](source),
                "cases": observed, "globalTcpUdp": switched}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--core", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    result = run(args.core.resolve(), args.source.resolve())
    args.output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
