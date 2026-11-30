"""Replay the pinned OpenClash YAML writers without starting OpenWrt services."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import tempfile

import yaml


UPSTREAM = 'e553e82e01c697aefbe1555261a503f425e00ccd'
FILES = ('ruby.sh', 'log.sh', 'YAML.rb', 'yml_change.sh', 'yml_rules_change.sh')


def sha(path):
    return sha256(path.read_bytes()).hexdigest()


def run(command, *, cwd, env=None):
    with tempfile.TemporaryFile() as log:
        result = subprocess.run(command, cwd=cwd, env=env, stdout=log, stderr=subprocess.STDOUT, timeout=35)
        if result.returncode:
            log.seek(0)
            raise RuntimeError(f'{Path(command[0]).name}: {log.read()[-3000:].decode("utf-8", errors="replace")}')


def overwrite(args, root, raw, config, *, source_sniffer):
    share, etc, tmp = (root / name for name in ('share', 'etc', 'tmp'))
    for directory in (share, etc / 'custom', tmp):
        directory.mkdir(parents=True, exist_ok=True)
    paths = {'/usr/share/openclash': share, '/etc/openclash': etc, '/tmp': tmp,
             '/lib/functions.sh': root / 'functions.sh'}
    for name in FILES:
        code = (args.upstream / name).read_text(encoding='utf-8')
        if name.endswith('.sh'):
            for prefix, local in paths.items():
                code = code.replace(prefix, local.as_posix())
            code = code.replace('-rYAML', '-rOpenClashFixture')
        # The upstream YAML.rb and stdlib yaml.rb collide on Windows.
        output_name = 'OpenClashFixture.rb' if name == 'YAML.rb' else name
        (share / output_name).write_text(code, encoding='utf-8', newline='\n')
    (share / 'uci.sh').write_text(
        'uci_get_config() { case "$1" in enable_redirect_dns) echo 1;; *) return 1;; esac; }\n'
        'uci() { return 1; }\n', encoding='utf-8', newline='\n')
    functions = 'config_load() { :; }\nconfig_foreach() { :; }\n'
    if os.name == 'nt':
        # Preserve the expanded Ruby program across the MSYS/native argument boundary.
        ruby_source = (tmp / 'expanded.rb').as_posix()
        functions += ('ruby() {\n'
                      '  if [ "$#" -eq 8 ] && [ "$7" = "-e" ]; then\n'
                      f'    printf "%s" "$8" > "{ruby_source}"\n'
                      f'    command ruby "$1" "$2" "$3" "$4" "$5" "$6" "{ruby_source}"\n'
                      '  else\n    command ruby "$@"\n  fi\n}\n')
    (root / 'functions.sh').write_text(functions, encoding='utf-8', newline='\n')
    if source_sniffer:
        (etc / 'custom' / 'openclash_custom_sniffer.yaml').write_text(
            yaml.safe_dump({'sniffer': raw['sniffer']}), encoding='utf-8', newline='\n')
    target = root / 'running.yaml'
    target.write_bytes(config.read_bytes())
    env = {**os.environ, 'PATH': str(args.ruby.parent) + os.pathsep + os.environ['PATH'],
           'LC_ALL': 'C.UTF-8', 'MSYS2_ARG_CONV_EXCL': '*'}
    gen_args = (
        'fake-ip', 'isolated-test', '9090', '7892', target.as_posix(), str(int(raw['ipv6'])),
        '0', '0', 'warning', 'rule', '0', 'mixed', '7874', '0', '7895', str(int(raw['dns']['ipv6'])),
        '1', '1', '0', 'memconservative', str(int(source_sniffer)), '0', '0', 'Meta', '0', '1', 'off',
        '198.18.0.1/16', '0', 'mixed', '0', '0', 'blacklist', '0', '0', '0', '0', '0', '0', '0',
        '0', '0', '0', '0', '0', 'fdfe:dcba:9876::1/64', str(int(raw['dns']['ipv6'])), '0',
    )
    run([str(args.bash), '--noprofile', '--norc', (share / 'yml_change.sh').as_posix(), *gen_args],
        cwd=root, env=env)
    assert (tmp / 'yaml_change_marshal').is_file(), 'OpenClash general writer did not execute'
    rule_args = ['0', target.as_posix(), '0', '1', '192.0.2.1', '1', 'fake-ip', '0', '0', '0', '0', '0', '0', '0']
    run([str(args.bash), '--noprofile', '--norc', (share / 'yml_rules_change.sh').as_posix(), *rule_args],
        cwd=root, env=env)
    assert not (tmp / 'yaml_change_marshal').exists(), 'OpenClash rules writer did not execute'
    log = (tmp / 'openclash.log').read_text(encoding='utf-8')
    assert '[Error]' not in log, log[-2000:]
    return target, yaml.safe_load(target.read_bytes())


def replay(args, root, config):
    raw = yaml.safe_load(config.read_bytes())
    run([str(args.core), '-t', '-d', str(root), '-f', str(config)], cwd=root)
    stock_target, stock = overwrite(args, root / 'stock', raw, config, source_sniffer=False)
    target, final = overwrite(args, root / 'sniffer', raw, config, source_sniffer=True)
    for file, active in ((stock_target, stock), (target, final)):
        assert active['mode'] == 'rule' and active['ipv6'] == raw['ipv6']
        assert active['dns']['listen'] == '0.0.0.0:7874' and active['dns']['enhanced-mode'] == 'fake-ip'
        for key in ('default-nameserver', 'proxy-server-nameserver', 'direct-nameserver', 'nameserver',
                    'nameserver-policy', 'fake-ip-filter', 'ipv6', 'respect-rules'):
            assert active['dns'][key] == raw['dns'][key], (key, repr(active['dns'][key])[:260])
        for key in ('proxy-groups', 'proxies', 'rule-providers', 'rules'):
            assert active[key] == raw[key], key
        run([str(args.core), '-t', '-d', str(root), '-f', str(file)], cwd=root)
    assert 80 not in stock['sniffer']['sniff']['QUIC']['ports']
    for key, value in raw['sniffer'].items():
        assert final['sniffer'][key] == value, key
    if args.final_configs:
        (args.final_configs / config.name).write_bytes(target.read_bytes())
    return {'rawSHA256': sha(config), 'bytes': config.stat().st_size, 'runningSHA256': sha(target),
            'ruleProviders': len(raw['rule-providers']), 'proxyGroups': len(raw['proxy-groups'])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ('upstream', 'bash', 'ruby', 'core'):
        parser.add_argument('--' + option, type=lambda p: Path(p).resolve(strict=True), required=True)
    parser.add_argument('--final-configs', type=Path)
    parser.add_argument('configs', nargs='+', type=lambda p: Path(p).resolve(strict=True))
    args = parser.parse_args()
    if args.final_configs:
        args.final_configs.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='openclash-replay-') as temp:
        results = {}
        for index, config in enumerate(args.configs):
            root = Path(temp) / str(index)
            root.mkdir()
            results[config.stem] = replay(args, root, config)
    print(json.dumps({'openClashCommit': UPSTREAM, 'upstreamSHA256': {name: sha(args.upstream / name) for name in FILES},
                      'mihomoSHA256': sha(args.core), 'configs': results}, indent=2))


if __name__ == '__main__':
    main()
