"""Verify the native fallback entries and prepare or verify either release track."""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import runpy
import shutil
import subprocess
import tempfile

from current_audit import checked_path, read, sha
from standard_business_doh import CORE_EXE_SHA256, REVISION as DOH_REVISION, before_doh, verify_receipt
from verify_direct_doh_edu import REVISION as DIRECT_DOH_EDU_REVISION, verify_receipt as verify_direct_doh_edu_receipt


ROOT = Path(__file__).resolve().parents[1]
SUMS = 'SHA256SUMS.txt'
WECHAT_REVISION = 'wechat-media-sniff-r1'
DRIVE_REVISION = 'google-drive-hosts-r1'
WECHAT_QUIC80_REVISION = 'wechat-quic-port80-r1'
DIRECT_DOH_EDU_CHECKS = {
    'edu_real_ip_and_fallback_when_primary_fails',
    'direct_doh_without_system_dependency',
    'edu_direct_and_stun_protected',
}
SELECTOR_ORDER_CHECKS = {
    'selector_order_and_fresh_defaults',
    'selector_order_after_manual_choice',
    'selector_order_and_saved_choices_after_node_removal',
    'public_manual_DIRECT_tcp_udp_dns',
    'catchall_manual_DIRECT_while_domestic_proxies_tcp_udp_dns',
}


def before_microsoft_default(path, source):
    # The historical fallback and media receipts bind the original bytes.
    # Undo only this selector default before matching against those receipts.
    if path.suffix == '.conf':
        pattern = r'(?m)^(微软生态 = select,[^\r\n]*,policy-select-name=)高网速视频用(?=,select=0\r?$)'
        previous, changes = re.subn(pattern.encode(), rb'\g<1>' + '高纯净度AI用'.encode(), source)
    else:
        current = '"微软生态":"高网速视频用"'.encode()
        changes = source.count(current)
        previous = source.replace(current, '"微软生态":"高纯净度AI用"'.encode())
    if changes != 1:
        raise ValueError('Missing unambiguous Microsoft selector default: ' + str(path))
    return previous


def before_google_image(path, source):
    # Reconstruct the input of the receipts signed before the exact domain was promoted.
    if path.suffix == '.conf':
        row = 'DOMAIN,lh3.googleusercontent.com,谷歌服务\n'
        anchor = 'DOMAIN-SUFFIX,tailscale.com,DIRECT'
    else:
        row = '  add("DOMAIN,lh3.googleusercontent.com", "谷歌服务");\n'
        anchor = '  add("DOMAIN-SUFFIX," + V14_TAILSCALE.publicDomain'
    ordered = (row + anchor).encode()
    if source.count(ordered) != 1:
        raise ValueError('Missing priority Google image domain rule: ' + str(path))
    return source.replace(ordered, anchor.encode())


def entry_digest(path, previous_digest, system_dns=False, standard_doh=False, microsoft_default=False):
    source = path.read_bytes()
    previous = before_google_image(path, source)
    if microsoft_default:
        previous = before_microsoft_default(path, previous)
    if standard_doh and path.suffix == '.js':
        previous = before_doh(previous)
    if system_dns:
        # Check the old receipt against the original bytes reconstructed by
        # undoing exactly the DIRECT DNS edit. Its device scope stays historical.
        if path.suffix == '.conf':
            changes = (
                (b'direct-dns-server = system', b'direct-dns-server = https://dns.alidns.com/dns-query,https://doh.pub/dns-query'),
                (b'dns-direct-system = true', b'dns-direct-system = false'),
            )
        else:
            changes = ((
                b'"direct-nameserver": ["system"], "direct-nameserver-follow-policy": false,',
                b'"direct-nameserver": V14.directDns.slice(), "direct-nameserver-follow-policy": true,',
            ),)
        for current, original in changes:
            if previous.count(current) != 1:
                raise ValueError('Missing unambiguous DIRECT DNS change: ' + str(path))
            previous = previous.replace(current, original)
    if sha256(previous).hexdigest() != previous_digest:
        raise ValueError('Stale entry evidence or unrelated source change: ' + str(path))
    return sha256(source).hexdigest()


def projectclash_assets(root, candidate, edition, system_dns=False, selector_order=False, standard_doh=False,
                        microsoft_default=False):
    receipt = read(checked_path(root, candidate['verification']))
    if (receipt['status'] != 'PASS_ISOLATED_PROJECTCLASH_CORE' or receipt['edition'] != edition
            or receipt['revision'] != candidate['revision'] or receipt['core']['commit'] != candidate['reviewedCoreCommit']):
        raise ValueError('Missing or incompatible ProjectClash replay')
    for file, digest in receipt['harness'].items():
        if sha(checked_path(root, file)) != digest:
            raise ValueError('Stale ProjectClash replay harness: ' + file)
    required = {
        'wechat_real_ipv4_with_ordinary_fakeip_and_filtered_aaaa_https',
        'video_egress_tcp_udp_dns:rr4---sn-oguelnsr.googlevideo.com',
        'video_egress_tcp_udp_dns:archive.ubuntu.com',
        'google_egress_tcp_udp_dns:accounts.youtube.com',
        'youtube_unsupported_udp_rejected',
        'fallback_to_D',
        'reload_legacy_reject_skips_to_tier3',
        'reload_removed_primary_and_all_backups_rejects',
        'openai_mode_correct_encrypted_dns_selected_group',
    }
    if selector_order:
        required.update(SELECTOR_ORDER_CHECKS)
    assets = {}
    for track, file in candidate['entries'].items():
        source = checked_path(root, file)
        proof = receipt['tracks'][track]
        if proof['file'] != file or not required.issubset(proof['checks']):
            raise ValueError('Stale or incomplete ProjectClash evidence: ' + file)
        assets[track] = (source, entry_digest(source, proof['sha256'], system_dns, standard_doh, microsoft_default))
    if set(assets) != {'main', 'ipv4-only'}:
        raise ValueError('Expected one ProjectClash entry per track')
    return assets


def verify_media_transport(root, release, tracks, microsoft_default=False):
    settings = release['wechatMedia']
    receipt = read(checked_path(root, settings['transportVerification']))
    project = release['projectClash']
    project_core = read(checked_path(root, project['verification']))['core']
    if (receipt['status'] != 'PASS' or receipt['revision'] != settings['revision']
            or settings['revision'] not in (WECHAT_REVISION, WECHAT_QUIC80_REVISION)
            or receipt['baselineCommit'] != settings['baselineCommit']
            or receipt['mihomoSHA256'] != CORE_EXE_SHA256 or receipt['projectClashCore'] != project_core):
        raise ValueError('Missing verified media transport replay')
    for file, digest in receipt['harness'].items():
        if sha(checked_path(root, file)) != digest:
            raise ValueError('Stale media transport replay harness: ' + file)
    if settings['revision'] == WECHAT_QUIC80_REVISION:
        after = dict.fromkeys(('wechat_quic_80', 'wechat_quic_443', 'wechat_quic_8000', 'qq_image_quic_443'), 'DIRECT')
        after.update(dict.fromkeys(('stun_hostname_80', 'stun_hostname_443', 'unclassified_quic_443',
                                    'opaque_udp_80', 'opaque_udp_443', 'opaque_udp_8000'),
                                   'catch-all proxy'))
    else:
        after = dict.fromkeys(('wechat_quic_443', 'wechat_quic_8000', 'qq_image_quic_443'), 'DIRECT')
        after.update(dict.fromkeys(('stun_hostname_443', 'unclassified_quic_443', 'opaque_udp_443', 'opaque_udp_8000'),
                                   'catch-all proxy'))
    before = dict.fromkeys(after, 'catch-all proxy')
    for track, entries in tracks.items():
        entries = {**entries, 'projectClash': project['entries'][track]}
        results = receipt['tracks'][track]
        if set(entries) != set(results):
            raise ValueError('Incomplete media replay entry inventory: ' + track)
        for client, file in entries.items():
            proof = results[client]
            if proof['file'] != file:
                raise ValueError('Stale media replay source: ' + file)
            entry_digest(checked_path(root, file), proof['sha256'], microsoft_default=microsoft_default)
            if file.endswith('.js') and (proof['before'] != before or proof['after'] != after):
                raise ValueError('Wrong media or protected UDP route: ' + file)


def verify_source(root):
    release = read(root / 'CURRENT_RELEASE.json')
    if release.get('dualFallback'):
        from dual_fallback_release import verify
        from flclash_release import verify as verify_flclash
        inventory = verify_flclash(root, release, verify(root, release))
        if 'ubuntuFlClash' in release:
            from ubuntu_flclash_release import verify as verify_ubuntu
            return verify_ubuntu(root, release, inventory)
        return inventory
    candidate = release['nativeFallback']
    revision = release.get('currentRevision')
    microsoft_default = release.get('microsoftDefault') == '高网速视频用'
    system_dns = revision == 'direct-system-dns-r1'
    direct_doh_edu = revision == DIRECT_DOH_EDU_REVISION
    media_repair = revision in (WECHAT_REVISION, DRIVE_REVISION, WECHAT_QUIC80_REVISION, DIRECT_DOH_EDU_REVISION)
    standard_doh = revision in (DOH_REVISION, WECHAT_REVISION, DRIVE_REVISION, WECHAT_QUIC80_REVISION)
    historical_core_receipts = revision == DOH_REVISION
    selector_order = revision == 'selector-option-order-r1' or standard_doh or direct_doh_edu
    receipt = read(checked_path(root, candidate['verification']))
    edition = 'personal' if release.get('vpsDirectRevision') else 'public'
    if standard_doh:
        verify_receipt(root, release, edition)
    if direct_doh_edu:
        verify_direct_doh_edu_receipt(root, release, edition)
    if (receipt['revision'] != candidate['revision'] or receipt['edition'] != edition
            or receipt['status'] != 'PASS_ISOLATED_STOCK_CORE'):
        raise ValueError('Missing or incompatible native fallback evidence')

    tracks = {'main': release['entries'], 'ipv4-only': release['variants']['ipv4-only']['entries']}
    projectclash = projectclash_assets(root, release['projectClash'], edition, system_dns, selector_order,
                                      historical_core_receipts, microsoft_default)
    tags = release['directSystemDns']['releaseTags'] if system_dns else candidate['releaseTags']
    if standard_doh:
        tags = release['standardBusinessDoh']['releaseTags']
    if media_repair:
        verify_media_transport(root, release, tracks, microsoft_default)
        feature = 'googleDrive' if revision == DRIVE_REVISION else 'wechatMedia'
        tags = release[feature]['releaseTags']
    if direct_doh_edu:
        tags = release['directDohEdu']['releaseTags']
    if tags is not None and (set(tags) != set(tracks) or len(set(tags.values())) != 2):
        raise ValueError('Expected two distinct track tags')
    assets = {}
    for track, entries in tracks.items():
        proofs = receipt['tracks'][track]
        if len(entries) != 7 or set(entries) != set(proofs):
            raise ValueError('Expected seven bound entries per track')
        files = {}
        for client, file in entries.items():
            path = checked_path(root, file)
            proof = proofs[client]
            if proof['file'] != file:
                raise ValueError('Stale entry evidence: ' + file)
            if path.suffix == '.js' and proof['coreChecks'] != len(receipt['checks']):
                raise ValueError('Incomplete core replay: ' + file)
            files[path.name] = (path, entry_digest(path, proof['sourceSHA256'], system_dns, historical_core_receipts,
                                                  microsoft_default))
        if len(files) != 7:
            raise ValueError('Duplicate asset basename')
        path, digest = projectclash[track]
        if path.name in files:
            raise ValueError('Duplicate ProjectClash asset basename')
        files[path.name] = (path, digest)
        if tags is not None:
            assets[tags[track]] = files
    if not receipt['checks']:
        raise ValueError('Empty core replay inventory')
    if release.get('googleDrive'):
        required = {'drive_default_video_web_api_download_export_tcp_udp_dns', 'drive_shared_google_hosts_tcp_udp_dns',
                    'drive_unsupported_udp_rejected'}
        if revision in (DRIVE_REVISION, WECHAT_QUIC80_REVISION, DIRECT_DOH_EDU_REVISION):
            required.add('drive_frontend_sharing_and_dedicated_apis_tcp_udp_dns')
        project = read(checked_path(root, release['projectClash']['verification']))
        for checks in [receipt['checks'], *(track['checks'] for track in project['tracks'].values())]:
            if not required.issubset(checks):
                raise ValueError('Missing dedicated Google Drive or shared Google routing replay')
            if direct_doh_edu and not DIRECT_DOH_EDU_CHECKS.issubset(checks):
                raise ValueError('Missing DIRECT DoH or edu/ac routing replay')
    if candidate['revision'] in ('domestic-resilience-r1', 'backup-slot-skip-r1'):
        if receipt['runnerSHA256'] != sha(root / 'tools/replay-resilience.py') or receipt['hostSHA256'] != sha(root / 'tools/stock-core-host.py'):
            raise ValueError('Stale isolated replay runner')
    if candidate['revision'] == 'backup-slot-skip-r1':
        required = {
            'skip_tier1_first_connection_uses_tier2',
            'skip_tiers1_and2_first_connection_uses_tier3',
            'reload_legacy_reject_skips_to_tier3',
            'reload_removed_primary_and_tier1_uses_tier2',
            'reload_removed_primary_and_first_two_tiers_uses_tier3',
            'reload_removed_primary_and_all_backups_rejects',
        }
        if not required.issubset(receipt['checks']):
            raise ValueError('Missing backup-slot skip replay')
    if selector_order and not SELECTOR_ORDER_CHECKS.issubset(receipt['checks']):
        raise ValueError('Missing selector order, default or saved choice replay')
    if selector_order or revision in ('youtube-apt-routing-r1', 'direct-system-dns-r1'):
        required = {
            'video_egress_tcp_udp_dns:rr4---sn-oguelnsr.googlevideo.com',
            'video_egress_tcp_udp_dns:archive.ubuntu.com',
            'video_egress_tcp_udp_dns:security.ubuntu.com',
            'google_egress_tcp_udp_dns:geminiweb-pa.clients6.google.com',
            'google_egress_tcp_udp_dns:accounts.youtube.com',
            'google_egress_tcp_udp_dns:youtube.googleapis.com',
            'youtube_unsupported_udp_rejected',
        }
        if not required.issubset(receipt['checks']):
            raise ValueError('Missing YouTube, Ubuntu APT or protected Google egress replay')
    if candidate['revision'] == 'domestic-resilience-r1':
        checks = [
            ('domestic-resilience/after.json', 'tools/test-domestic-resilience.cjs'),
            ('domestic-resilience/dns-order.json', 'tools/test-dns-policy-order.cjs'),
            ('domestic-resilience/quickjs.json', 'tools/check-quickjs.py'),
            ('domestic-resilience/regression.json', 'tools/verify-resilience.py'),
            ('cloud-rule-audit/after.json', 'tools/test-company-audit.cjs'),
        ]
        expected = {file: sha(root / file) for entries in tracks.values() for file in entries.values()}
        for name, runner in checks:
            report = read(root / 'releases/v14.3/validation' / name)
            if report['status'] != 'PASS' or report['testSHA256'] != sha(root / runner):
                raise ValueError('Failed or stale current validation: ' + name)
            subset = {file: digest for file, digest in expected.items() if name != 'domestic-resilience/dns-order.json' or file.endswith('.js')}
            if report['sources'] != subset:
                raise ValueError('Stale source bindings: ' + name)
        dns = read(root / 'releases/v14.3/validation/domestic-resilience/dns-order.json')
        if dns['modelSHA256'] != sha(root / 'releases/v14.3/tests/domain-index.cjs'):
            raise ValueError('Stale DNS model evidence')
    if openwrt := release.get('openwrt'):
        proof = read(checked_path(root, openwrt['verification']))
        if proof['revision'] != openwrt['revision'] or proof['status'] != 'PASS_ISOLATED_OPENCLASH_CONFIG':
            raise ValueError('Missing OpenWrt configuration replay')
        for file, digest in proof['harness'].items():
            if sha(checked_path(root, file)) != digest:
                raise ValueError('Stale OpenWrt replay harness: ' + file)
        if set(openwrt['entries']) != set(tracks) or set(openwrt['releaseTags']) != set(tracks):
            raise ValueError('Expected one OpenWrt entry and release tag per track')
        for track, file in openwrt['entries'].items():
            source = checked_path(root, file)
            digest = sha(source)
            if proof['entries'][file] != sha256(before_google_image(source, source.read_bytes())).hexdigest():
                raise ValueError('Stale OpenWrt entry: ' + file)
            tag = openwrt['releaseTags'][track]
            if tag in assets:
                raise ValueError('OpenWrt requires new release tags')
            assets[tag] = {**assets[tags[track]], source.name: (source, digest)}
    return assets


def verify_static():
    # The existing routing suites write receipts. Replay the index in a
    # temporary directory so the older tracked receipts keep their bytes.
    with tempfile.TemporaryDirectory(prefix='routeweaver-release-') as temp:
        snapshot = Path(temp)
        subprocess.run(['git', '-c', 'core.longpaths=true', 'checkout-index', '--all',
                        '--prefix=' + snapshot.as_posix() + '/'],
                       cwd=ROOT, check=True, timeout=60)
        verify_source(snapshot)
        suites = runpy.run_path(str(snapshot / 'tools/run-architecture-audit.py'))['SUITES']
        commands = [*suites['build'], ['node', 'tools/build-projectclash.cjs', '--check'], ['node', 'tools/test-projectclash.cjs'],
                    ['node', 'tools/test-native-fallback.cjs'], ['node', 'tools/test-tailscale-direct.cjs'],
                    ['node', 'tools/test-company-audit.cjs'], ['node', 'tools/test-dns-policy-order.cjs'],
                     ['node', 'tools/test-current-fixture.cjs'],
                    *suites['regression'], *suites['platform']]
        release = read(snapshot / 'CURRENT_RELEASE.json')
        if release.get('dualFallback'):
            commands[commands.index(['node', 'tools/test-native-fallback.cjs'])] = ['node', 'tools/test-dual-fallback.cjs']
            commands.extend((['node', 'tools/build-flclash-concord.cjs', '--check'],
                             ['node', 'tools/test-flclash-concord.cjs'], ['node', 'tools/test-global-mode.cjs']))
            if 'ubuntuFlClash' in release:
                commands.extend((['node', 'tools/build-ubuntu-flclash.cjs', '--check'],
                                 ['node', 'tools/test-ubuntu-flclash.cjs']))
            if 'derpProbeVerification' in release['openwrt'] and release['currentRevision'] == 'global-mode-r2':
                from openwrt_derp_release import original_openwrt
                entries = {snapshot / f: (snapshot / f).read_bytes() for f in release['openwrt']['entries'].values()}
                try:
                    for path, content in entries.items():
                        path.write_bytes(original_openwrt(content))
                    for script in ('tools/test-dual-fallback.cjs', 'tools/test-flclash-concord.cjs'):
                        old_layout = ['node', script]
                        commands.remove(old_layout)
                        subprocess.run(old_layout, cwd=snapshot, check=True, timeout=120)
                finally:
                    for path, content in entries.items():
                        path.write_bytes(content)
        revision = release.get('currentRevision')
        if 'openwrt' in release:
            commands.extend((['node', 'tools/build-openwrt.cjs', '--check'], ['node', 'tools/test-openwrt.cjs']))
        if revision in ('routing-reaudit-r1', 'qq-media-global-direct-r1', 'rustdesk-doh-domestic-r1',
                        'sunlogin-routing-r1', 'qq-upload-routing-r1', 'regional-routing-r1', 'tailscale-cn-r1',
                        'global-mode-r1', 'global-mode-r2', 'compact-routing-r1'):
            commands.append(['node', 'tools/test-routing-reaudit.cjs'])
        if 'microsoftDefault' in release:
            commands.append(['node', 'tools/test-microsoft-default.cjs'])
        if revision in (DOH_REVISION, WECHAT_REVISION, DRIVE_REVISION, WECHAT_QUIC80_REVISION):
            commands.append(['python', '-B', 'tools/standard_business_doh.py'])
        elif revision == DIRECT_DOH_EDU_REVISION:
            commands.append(['python', '-B', 'tools/verify_direct_doh_edu.py'])
        build_commands = []
        verify_commands = []
        for command in commands:
            if '--check' in command:
                build_commands.append(command)
            else:
                verify_commands.append(command)
        cpus = os.cpu_count() or 4
        per_heavy_workers = max(2, min(8, cpus // 3))
        worker_env = os.environ.copy()
        worker_env.setdefault('ROUTEWEAVER_TEST_WORKERS', str(per_heavy_workers))

        def run_captured(cmd, timeout):
            proc = subprocess.run(cmd, cwd=snapshot, capture_output=True, text=True, encoding='utf-8', env=worker_env, timeout=timeout)
            if proc.returncode != 0:
                detail = (proc.stdout or '')[-1500:] + '\n' + (proc.stderr or '')[-1500:]
                raise subprocess.CalledProcessError(proc.returncode, cmd, output=proc.stdout, stderr=detail)
            return proc.stdout

        if build_commands:
            with ThreadPoolExecutor(max_workers=min(len(build_commands), 4)) as pool:
                for fut in [pool.submit(run_captured, cmd, 90) for cmd in build_commands]:
                    out = fut.result()
                    if out:
                        print(out, end='')
        heavy_commands = [
            ['node', 'tools/test-domestic-resilience.cjs'],
            *suites['static'],
            *suites['macos'],
        ]
        all_verify = heavy_commands + verify_commands
        with ThreadPoolExecutor(max_workers=min(len(all_verify), max(4, cpus))) as pool:
            runs = [
                pool.submit(
                    run_captured,
                    command,
                    900 if command == ['node', 'tools/test-domestic-resilience.cjs'] else 480,
                )
                for command in all_verify
            ]
            for run in runs:
                out = run.result()
                if out:
                    print(out, end='')


def sums(files):
    return ''.join(f'{digest}  {name}\n' for name, (_, digest) in sorted(files.items())).encode('ascii')


def verify_assets(directory, files):
    if {path.name for path in directory.iterdir()} != set(files) | {SUMS}:
        raise ValueError('Release assets differ from the track inventory')
    if checked_path(directory, SUMS).read_bytes() != sums(files):
        raise ValueError('SHA256SUMS differs from the track inventory')
    for name, (_, digest) in files.items():
        if sha(checked_path(directory, name)) != digest:
            raise ValueError('Release asset differs: ' + name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--static', action='store_true')
    parser.add_argument('--tag')
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--assets', type=Path)
    action.add_argument('--stage', type=Path)
    args = parser.parse_args()
    inventory = verify_source(ROOT)
    directory = args.assets or args.stage
    if (directory or args.tag) and args.tag not in inventory:
        parser.error('Specify a release tag configured for this candidate')
    if args.static:
        verify_static()
    if directory:
        files = inventory[args.tag]
        directory = directory.resolve()
        if args.stage:
            directory.mkdir(parents=True, exist_ok=True)
            if any(path.is_symlink() or path.name not in set(files) | {SUMS} for path in directory.iterdir()):
                raise ValueError('Staging directory contains unrelated or linked files')
            for name, (source, _) in files.items():
                shutil.copyfile(source, directory / name)
            (directory / SUMS).write_bytes(sums(files))
        verify_assets(directory, files)
    print(json.dumps({'tag': args.tag, 'source': 'PASS', 'static': 'PASS' if args.static else 'NOT_RUN',
                      'assets': len(inventory[args.tag]) + 1 if directory else 'NOT_RUN',
                      'deviceAcceptance': 'NOT_RUN'}))


if __name__ == '__main__':
    main()
