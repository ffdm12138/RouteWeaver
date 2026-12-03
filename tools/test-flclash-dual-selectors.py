"""Inspect the same visible proxy model and selection map consumed by FlClash, using private IPC."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile

D = runpy.run_path(str(Path(__file__).with_name("replay-dual-fallback.py")))
HOST = runpy.run_path(str(Path(__file__).with_name("stock-core-host.py")))


def run(binary, entry, mode):
    with tempfile.TemporaryDirectory() as directory:
        home = Path(directory)
        nodes = [{"name": f"Local-{i}", "type": "socks5", "server": "127.0.0.1", "port": 1}
                 for i in range(8)]
        config = D["REPLAY"]["generate"](entry, mode, nodes)
        D["isolate"](config, home, D["MEDIA"]["mixed_port"](), 1, 1, D["MEDIA"]["mixed_port"](), 1, "empty")
        D["F"]["write_json"](home / "config.yaml", config)
        lanes = config["x-v14-generated"]["dualFallback"]["lanes"]
        names = [name for lane in lanes for name in (lane["primary"], *lane["backups"])]
        selected = {name: node["name"] for name, node in zip(names, nodes)}
        for attempt in ("select", "reopen"):
            core = HOST["StockCore"](binary, home)
            try:
                core.call("config.setup", {"selected-map": selected} if attempt == "reopen" else {})
                if attempt == "select":
                    for name, target in selected.items():
                        core.call("proxy.select", {"group-name": name, "proxy-name": target})
                view = core.call("proxy.list")["proxies"]
                assert all(view[n]["now"] == t and not view[n].get("hidden") for n, t in selected.items())
                assert all(view[lane["chain"]]["hidden"] for lane in lanes)
            finally:
                core.close()
        return {"source": entry.name, "sha256": D["digest"](entry), "visibleSelections": selected,
                "reappliedSavedMap": True}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--core", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("entries", nargs="+", type=Path)
    args = parser.parse_args()
    result = {"coreSha256": D["digest"](args.core), "scope": "FlClashCore private IPC",
              "checks": [run(args.core, p.resolve(), "dual-stack") for p in args.entries]}
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
