'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const release = require('../CURRENT_RELEASE.json');
const {loadTailscalePolicy} = require('../releases/v14.3/tools/lib/tailscale-policy.cjs');
const derp = loadTailscalePolicy(path.resolve(__dirname, '../releases/v14.3'));

const exclusions = ['*', '+.lan', '+.local', '+.home.arpa', '+.ts.net', '+.168.192.in-addr.arpa', '+.d.f.ip6.arpa'];
const input = {
  proxies: [{name: 'Example', type: 'socks5', server: 'node.example', port: 1080, udp: true}],
  tun: {enable: true, 'auto-route': true},
  'mixed-port': 7890, 'routing-mark': 12, 'external-controller': '0.0.0.0:9090',
  listeners: [{type: 'tun', name: 'old-inbound'}], dns: {listen: '0.0.0.0:53'},
};

function policy(entry) {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, '..', entry), 'utf8'), context);
  return value => JSON.parse(JSON.stringify(context.main(value, 'OpenWrt fixture')));
}

for (const [track, entry] of Object.entries(release.openwrt.entries)) {
  const apply = policy(entry);
  const modes = track === 'main' ? [undefined, 'ipv4-local', 'dual-stack'] : [undefined];
  for (const mode of modes) {
    const config = apply({...input, ...(mode && {'x-routeweaver': {'network-mode': mode}})});
    assert.equal(config['x-v14-generated'].networkMode, track === 'main' ? mode || 'ipv4-local' : 'ipv4-only');
    assert.equal(config['x-v14-generated'].platform, 'openwrt');
    assert.deepEqual(config['x-routeweaver-native-direct'], {
      schema: 1, source: derp.source.url, sha256: derp.source.sha256, ipv4Hosts: derp.ipv4Hosts,
    });
    assert.deepEqual(config['x-routeweaver-qq-media-direct'], {
      schema: 1, ipv4Destinations: ['111.51.129.0/24', '120.233.38.0/24'], protocol: 'udp', port: 443,
    });
    assert.ok(config.rules.every(rule => !rule.includes('111.51.129.0/24') && !rule.includes('120.233.38.0/24')));
    const scoped = apply({...input, 'x-routeweaver': {
      ...(mode && {'network-mode': mode}), 'qq-media-direct-source': '192.168.8.22',
    }});
    const catchall = config.rules.findIndex(rule => rule.startsWith('AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),'));
    assert.ok(catchall > 0);
    const direct = 'AND,((SRC-IP-CIDR,192.168.8.22/32),(OR,((IP-CIDR,111.51.129.0/24,no-resolve),(IP-CIDR,120.233.38.0/24,no-resolve))),(NETWORK,UDP),(DST-PORT,443)),DIRECT';
    const expectedRules = config.rules.slice();
    expectedRules.splice(catchall, 0, direct);
    assert.deepEqual(scoped.rules, expectedRules);
    assert.deepEqual(apply(scoped), scoped);
    const publicProvider = config.rules.find(rule => /^RULE-SET,v14-tailscale-public-ips(?:-\d+)?,DIRECT,no-resolve$/.test(rule));
    assert.ok(publicProvider);
    const publicPayload = new Set(config['rule-providers'][publicProvider.split(',')[1]].payload);
    assert.ok(derp.ipv4Hosts.every(([address]) => publicPayload.has(address + '/32')));
    assert.equal(config.ipv6, track === 'main');
    assert.equal(config.dns.ipv6, mode === 'dual-stack');
    assert.equal(config.proxies[0]['ip-version'], track === 'main' ? 'ipv4-prefer' : 'ipv4');
    for (const field of ['tun', 'mixed-port', 'routing-mark', 'external-controller', 'listeners', 'allow-lan'])
      assert.ok(!Object.hasOwn(config, field), field);
    assert.ok(!Object.hasOwn(config.dns, 'listen'));
    assert.equal(config['find-process-mode'], 'off');
    assert.ok(!config.rules.some(rule => /PROCESS-(?:NAME|PATH),/.test(rule)));
    assert.ok(!JSON.stringify(config.dns).includes('"system'), 'potential dnsmasq-to-Mihomo loop');
    for (const suffix of exclusions) {
      assert.ok(config.dns['fake-ip-filter'].includes(suffix), suffix);
      assert.deepEqual(config.dns['nameserver-policy'][suffix], ['rcode://name_error']);
    }
    assert.ok(config.dns['nameserver-policy']['+.edu.cn'].every(server => server.startsWith('https://')));
    assert.ok(config.dns['nameserver-policy']['+.google.com'].every(server => /#谷歌服务/.test(server)));
    assert.ok(config.dns['proxy-server-nameserver'].every(server => server.startsWith('https://') && !server.includes('#DIRECT')));
    assert.deepEqual(apply(config), config, track + '/' + mode + ' regeneration');
  }
  for (const source of ['0.0.0.0', '192.168.8.0/24', '192.168.8.256', '192.168.08.22', '1.1.1.1', '::1', null]) {
    assert.throws(() => apply({...input, 'x-routeweaver': {'qq-media-direct-source': source}}), /私有 IPv4/);
  }
}
assert.throws(() => policy(release.openwrt.entries.main)({...input, 'x-routeweaver': {'network-mode': 'auto'}}), /OpenWrt/);
console.log('OpenWrt route, DNS, address family and regeneration checks passed.');
