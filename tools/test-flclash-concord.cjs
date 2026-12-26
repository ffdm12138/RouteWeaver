'use strict';
// Synthetic, offline. Every script runs on its own without a client version or other scripts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const release = require('../CURRENT_RELEASE.json');
const nvidiaConfRows = new Set(["DOMAIN-SUFFIX,nvidia.com,国内网站", "DOMAIN-SUFFIX,geforce.com,国内网站", "nvidia.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "*.nvidia.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "stun.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "stun.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "geforce.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "*.geforce.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "stun.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "stun.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC"]);
function previous(file, text) {
  if (file.endsWith('.conf')) {
    const removed = [];
    const lines = text.split('\n').filter(line => {
      if (!nvidiaConfRows.has(line)) return true;
      removed.push(line);
      return false;
    });
    assert.equal(removed.length, 22, file);
    assert.equal(new Set(removed).size, 22, file);
    return lines.join('\n');
  }
  const marker = '"shiyi.click","nvidia.com","geforce.com"]';
  assert.equal(text.split(marker).length, 2, file);
  return text.replace(marker, '"shiyi.click"]');
}
const read = file => fs.readFileSync(path.join(root, file));
const hash = file => crypto.createHash('sha256').update(read(file)).digest('hex');
const copy = object => JSON.parse(JSON.stringify(object));

function load(file) {
  const code = read(file);
  assert.ok(code.length <= 131072, file);
  const run = new vm.Script(String(code) + '\n;main;', {filename: path.basename(file)})
    .runInNewContext({console: {log() {}}}, {timeout: 3000});
  return input => copy(run(copy(input)));
}
const node = (name, server = '127.0.0.1') => ({name, server, type: 'socks5', udp: true, port: 44001});
const candidates = [node('JP', 'jp.example.invalid'), node('US'), {...node('HK'), udp: false},
  {...node('选项'), 'ip-version': 'dual'}, node('DIRECT node')];
const providers = {
  local: {type: 'inline', payload: [node('Local', 'local.example.invalid'), node('More')]},
  remote: {type: 'http', url: 'https://example.invalid/list', override: {'additional-prefix': 'Lab '}},
  explicit: {type: 'file', path: './lab.yaml', override: {'ip-version': 'dual'}},
};
const normal = {proxies: candidates};
const collision = {proxies: [node('高纯净度AI用'), node('谷歌服务'), node('AI 主节点')]};
const cases = [normal, collision, {'proxy-providers': providers}, {...normal, 'proxy-providers': providers}];
assert.ok(release.flClashConcord, 'missing dedicated Concord entries');
let count = 0;
for (const [track, prior] of Object.entries({main: 'v14.3.0-rc.51', 'ipv4-only': 'v14.3.0-ipv4-only-rc.42'})) {
  const ipv4 = track === 'ipv4-only';
  const original = ipv4 ? release.variants[track].entries : release.entries;
  const entries = release.flClashConcord.entries[track];
  const hashes = new Map(require('../harness/releases/' + prior + '.json').assets.map(a => [a.name, a.sha256]));
  for (const file of [...Object.values(original), ...Object.values(entries), release.openwrt.entries[track], release.projectClash.entries[track]]) {
    const before = crypto.createHash('sha256').update(previous(file, read(file).toString())).digest('hex');
    assert.equal(before, hashes.get(path.basename(file)), 'unexpected rule-mode edit: ' + file);
  }
  for (const platform of ['windows', 'android', 'macosFlClash']) {
    const current = load(entries[platform]), legacy = load(original[platform]);
    assert.notEqual(hash(entries[platform]), hash(original[platform]));
    for (const mode of ipv4 ? ['ipv4-only'] : [null, 'auto', 'dual-stack', 'ipv4-local']) {
      for (const sample of cases) {
        const input = mode ? {...sample, 'x-routeweaver': {'network-mode': mode}} : sample;
        const actual = current(input), old = legacy(input);
        const marker = actual['x-v14-generated'];
        assert.equal(marker.engine, 'concord');
        assert.equal(marker.networkMode, ipv4 ? 'ipv4-only' : mode === 'ipv4-local' ? mode : 'dual-stack');
        assert.equal(marker.automaticNetworkCapability, undefined);
        assert.equal(actual['routeweaver-local-family'], undefined);
        assert.equal(actual.tun?.['inet6-address'], undefined);
        assert.equal(actual.ipv6, !ipv4);
        assert.equal(actual.dns.ipv6, !ipv4 && mode !== 'ipv4-local');
        assert.deepEqual(actual.rules, old.rules);
        assert.deepEqual(actual['proxy-groups'], old['proxy-groups']);
        assert.deepEqual(actual['rule-providers'], old['rule-providers']);
        assert.deepEqual(actual.dns, old.dns);
        assert.deepEqual(actual.proxies, old.proxies);
        assert.ok(!actual['proxy-groups'].some(g => g.type === 'relay'));
        if (ipv4) {
          assert.equal(actual.rules[0], 'IP-CIDR6,::/0,REJECT,no-resolve');
          assert.ok(actual.proxies.every(n => n['ip-version'] === 'ipv4'));
        }
        if (sample['proxy-providers']) {
          const p = actual['proxy-providers'];
          assert.ok(old['proxy-providers'].local.override['override-expr'].length > 0);
          for (const v of Object.values(p)) {
            assert.equal(v.override['override-expr'], undefined);
            assert.ok(v['exclude-type'].includes('Direct'));
          }
          assert.equal(p.explicit.override['ip-version'], ipv4 ? 'ipv4' : 'dual');
          assert.equal(p.remote.proxy, 'REJECT');
          assert.equal(p.remote.override['additional-prefix'], 'Lab ');
          assert.equal(p.local.payload[0]['ip-version'], ipv4 ? 'ipv4' : 'ipv4-prefer');
          if (ipv4) assert.ok(Object.values(p).every(v => v.override['ip-version'] === 'ipv4'));
        }
        assert.deepEqual(current(actual), actual, 'repeat application: ' + entries[platform] + ' ' + mode);
        count++;
      }
    }
    const custom = copy(providers);
    custom.local.override = {'override-expr': ['.udp = false']};
    assert.throws(() => current({'proxy-providers': custom}), /override-expr/);
    const migrated = current({...normal, 'routeweaver-local-family': 'auto', tun: {stack: 'system',
      'inet6-address': ['fdfe:dcba:9876::1/126'], enable: false}});
    assert.equal(migrated['routeweaver-local-family'], undefined);
    assert.equal(migrated.tun.stack, undefined);
    assert.equal(migrated.tun['inet6-address'], undefined);
    assert.equal(migrated.tun.enable, false);
    if (!ipv4) assert.throws(() => current({...normal, 'x-routeweaver': {'network-mode': 'bad'}}), /network-mode/);
  }
}
console.log(JSON.stringify({protected: 24, concord: 6, comparisons: count, reapply: count}));
