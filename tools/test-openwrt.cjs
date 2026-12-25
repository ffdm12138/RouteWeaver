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
    assert.ok(!Object.hasOwn(config, 'x-routeweaver-qq-media-direct'));
    const catchall = config.rules.findIndex(rule => rule.startsWith('AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),'));
    assert.ok(catchall > 0);
    const peer = 'AND,((NETWORK,UDP),(SRC-PORT,41641),(DST-PORT,1024-65535),(NOT,((IN-TYPE,INNER))),(DOMAIN-REGEX,^$),(RULE-SET,v12r-ip-cn,no-resolve)),DIRECT';
    assert.equal(config.rules[catchall - 1], peer, 'domestic Tailscale peers precede the unclassified UDP guard');
    assert.deepEqual(config.rules.filter(rule => rule.includes('(SRC-PORT,41641)')), [peer]);
    assert.ok(config.rules[catchall].endsWith(',漏网之鱼'));
    assert.ok(config.rules[catchall + 1].endsWith(',REJECT'));
    assert.ok(config.rules.findIndex(row => row.includes('(DST-PORT,3478)')) > 0);
    assert.ok(config.rules.findLastIndex(row => row.includes('(DST-PORT,3478)')) < catchall - 1);
    for (const cidr of ['111.51.129.0/24', '120.233.38.0/24', '36.155.248.62/32', '36.152.62.145/32']) {
      for (const target of ['国内网站', 'REJECT']) {
        const policyRule = 'AND,((NETWORK,UDP),(DST-PORT,443),(IP-CIDR,' + cidr + ',no-resolve)),' + target;
        const rule = config.rules.findIndex(row => row === policyRule);
        assert.ok(rule >= 0 && rule < catchall, policyRule);
      }
    }
    for (const target of ['国内网站', 'REJECT']) {
      const sunloginRule = 'AND,((NETWORK,UDP),(DST-PORT,4118),(RULE-SET,v12r-ip-cn,no-resolve)),' + target;
      const rule = config.rules.findIndex(row => row === sunloginRule);
      assert.ok(rule >= 0 && rule < catchall, sunloginRule);
    }
    assert.ok(config.sniffer['skip-domain'].includes('+.oray.net'));
    const rustdeskProxy = config.rules.findIndex(row => row === 'DOMAIN,api.rustdesk.com,漏网之鱼');
    const rustdeskAdmin = config.rules.findIndex(row => row === 'DOMAIN,admin.rustdesk.com,漏网之鱼');
    const rustdeskSuffix = config.rules.findIndex(row => row === 'DOMAIN-SUFFIX,rustdesk.com,国内网站');
    assert.ok(rustdeskProxy >= 0 && rustdeskAdmin >= 0 && rustdeskSuffix > Math.max(rustdeskProxy, rustdeskAdmin) && rustdeskSuffix < catchall);
    for (const ip of ['209.250.254.15/32', '15.204.87.212/32']) {
      const rule = config.rules.findIndex(row => row === 'IP-CIDR,' + ip + ',国内网站,no-resolve');
      assert.ok(rule >= 0 && rule < catchall, ip);
    }
    assert.ok(config.dns['fake-ip-filter'].includes('rs-ny.rustdesk.com'));
    assert.ok(!config.dns['fake-ip-filter'].includes('api.rustdesk.com'));
    assert.ok(config.dns['nameserver-policy']['api.rustdesk.com'].every(server => /#漏网之鱼(?:&|$)/.test(server)));
    assert.ok(config.dns['nameserver-policy']['+.rustdesk.com'].every(server => /#国内网站(?:&|$)/.test(server)));
    const legacy = apply({...config, 'x-routeweaver-qq-media-direct': {schema: 1}, 'x-routeweaver': {
      ...config['x-routeweaver'], 'qq-media-direct-source': '192.168.8.22',
    }});
    assert.deepEqual(legacy, config);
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
    const fallback = config['proxy-groups'].filter(g => g.type === 'fallback');
    assert.equal(fallback.length, 4);
    assert.ok(fallback.every(g => g.interval === 15 && g.timeout === 3000 && g.lazy && g['expected-status'] === 204));
    assert.ok(config['proxy-groups'].filter(g => g.type === 'url-test').every(g => g.interval === 600));
    const ip = '203.0.113.9';
    const privateConfig = apply({...input, 'x-routeweaver': {...mode && {'network-mode': mode}, 'derp-ipv4': ip}});
    const rule = `AND,((NETWORK,TCP),(DST-PORT,34443),(IP-CIDR,${ip}/32,no-resolve)),DIRECT`;
    assert.ok(!JSON.stringify(config).includes(ip));
    assert.deepEqual(apply(privateConfig), privateConfig, 'private result must be idempotent');
    assert.equal(privateConfig.rules.splice(6, 1)[0], rule);
    delete privateConfig['x-routeweaver']['derp-ipv4'];
    if (!config['x-routeweaver'] && !Object.keys(privateConfig['x-routeweaver']).length) delete privateConfig['x-routeweaver'];
    assert.deepEqual(privateConfig, config, 'only the opted-in rule can differ');
    for (const bad of [null, [], '203.0.113.9/32', '203.0.113.256', '203.0.113.09', '::1', '1.2.3.4\n'])
      assert.throws(() => apply({...input, 'x-routeweaver': {'derp-ipv4': bad}}), /private DERP/);
  }
}
assert.throws(() => policy(release.openwrt.entries.main)({...input, 'x-routeweaver': {'network-mode': 'auto'}}), /OpenWrt/);
console.log('OpenWrt route, DNS, address family and regeneration checks passed.');
