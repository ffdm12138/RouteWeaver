"""Observe explicit DIRECT/REJECT on TCP, UDP and routed DNS without touching the system resolver."""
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


def run(binary, source):
    with tempfile.TemporaryDirectory() as directory, ExitStack() as stack:
        home = Path(directory)
        origin, resolver, gates, nodes, _ = D["lab"](stack, ["A","B"])
        mixed, dns = D["MEDIA"]["mixed_port"](), D["MEDIA"]["mixed_port"]()
        direct_dns = F["start"](stack, N["TCP"](("127.0.0.1", gates["A"].dns_target), DirectDNS))
        direct_dns.hits = []
        udp = []
        for _ in range(2):
            endpoint = F["start"](stack, N["UDP"](("127.0.0.1", 0), DirectUDP))
            endpoint.hits = []
            udp.append(endpoint)
        profile = D["isolate"](D["REPLAY"]["generate"](source, "ipv4-local", nodes), home, mixed, origin, resolver,
                               dns, gates["A"].dns_target, "empty")
        layout = profile["x-v14-generated"]["dualFallback"]
        profile["rules"][:2] = [f"DST-PORT,{u.server_address[1]},{g}" for u,g in zip(udp, ("谷歌服务","YouTube"))]
        child = D["PROJECT"]["ProjectCore"](binary, home)
        stack.callback(child.close)
        F["write_json"](child.file, profile)
        child.call("config.setup")
        observed = {}
        for index, lane in enumerate(layout["lanes"]):
            host, suffix, port = [(D["AI"], "ai", udp[0]), (D["VIDEO"], "video", udp[1])][index]
            for choice in ("direct","reject"):
                child.call("proxy.select", {"group-name": lane["root"], "proxy-name": layout[choice]})
                label = choice + suffix
                before = len(port.hits), len(direct_dns.hits)
                try:
                    tcp = N["http_request"](mixed, host, origin).decode()
                except (OSError, EOFError, StopIteration):
                    tcp = "REJECT"
                try:
                    datagram = D["udp_egress"](mixed, port.server_address[1])
                except (OSError, EOFError):
                    datagram = "REJECT"
                try:
                    answers = N["dns_answers"](dns, label + "." + suffix + ".rw.test", 1)
                except socket.timeout:
                    answers = []
                tag = bytes([len(label)]) + label.encode()
                if choice == "direct":
                    assert tcp == "AUDIT_OK" and datagram == "DIRECT" and answers, (label,tcp,datagram,answers)
                    assert len(port.hits) > before[0] and tag in direct_dns.hits
                else:
                    assert tcp == datagram == "REJECT" and not answers, (label,tcp,datagram,answers)
                    assert before == (len(port.hits), len(direct_dns.hits))
                observed[label] = {"tcp":tcp, "udp":datagram, "dns":bool(answers)}
        return {"sha256": D["digest"](source), "cases": observed}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--core", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    result = run(args.core.resolve(), args.source.resolve())
    args.output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
