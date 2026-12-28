'use strict';
// Exercise the actual standalone scripts, including provider-only fallback and stale upstream groups.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const release = require('../CURRENT_RELEASE.json');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const node = name => ({name, type: 'socks5', server: '127.0.0.1', port: 40001, udp: true});
const input = {proxies: [node('A'), node('B')]};
const reserved = {'proxy-groups': [{name: 'GLOBAL', type: 'select', proxies: ['DIRECT']}]};
let count = 0;
for (const [track, scripts] of Object.entries({main: release.entries, 'ipv4-only': release.variants['ipv4-only'].entries})) {
  const files = [...Object.values(scripts), ...Object.values(release.flClashConcord.entries[track]),
    release.projectClash.entries[track], release.openwrt.entries[track]];
  for (const file of files.filter(file => file.endsWith('.js'))) {
    const source = read(file);
    assert.ok(Buffer.byteLength(source) <= 131072, file);
    const apply = cfg => JSON.parse(vm.runInNewContext(source + '\nJSON.stringify(main(JSON.parse(data), "Test"));',
      {data: JSON.stringify(cfg), console: {log() {}}}, {timeout: 3000}));
    for (const fixture of [input, {...input, ...reserved}, {proxies: [node('全局模式'), node('高纯净度AI用')]},
         {'proxy-providers': {feed: {type: 'inline', payload: [node('全局模式'), node('B')]}}}]) {
      const out = apply(fixture);
      const groups = out['proxy-groups'], control = groups.at(-1), entry = groups.at(-2);
      assert.match(control.name, /^全局模式(?: \[原生(?:-\d+)?\])?$/, file);
      assert.equal(control.name === '全局模式', !!fixture.proxies && fixture.proxies[0].name !== '全局模式');
      assert.equal(out.mode, 'rule');
      assert.equal(groups.filter(g => g.name === 'GLOBAL').length, 1);
      assert.equal(entry.name, 'GLOBAL');
      assert.equal(entry.hidden, true);
      const router = file === release.openwrt.entries[track];
      if (router) {
        const visible = groups.filter(g => !g.hidden).map(g => g.name);
        // zashboard orders /proxies by GLOBAL.all, starting from the keyed API response.
        const rank = name => entry.proxies.includes(name) ? entry.proxies.indexOf(name) : Infinity;
        assert.deepEqual([...visible].sort().sort((a,b) => rank(a)-rank(b)), visible);
        assert.equal(entry['default-selected'], control.name);
        const bridge = groups.at(-3);
        assert.equal(bridge.name, entry.proxies[0]);
        assert.ok(bridge.hidden);
        assert.deepEqual(bridge.proxies, [control.name]);
        assert.deepEqual(entry.proxies.slice(1), visible);
      } else assert.deepEqual(entry.proxies, [control.name]);
      if (fixture['proxy-providers']) {
        const marker = out['x-v14-generated'];
        assert.equal(marker.ruleDownloadProxy, control['default-selected']);
        for (const source of marker.ruleSources) {
          assert.ok(!Object.hasOwn(source, 'proxy'));
          assert.equal(out['rule-providers'][source.name].proxy, marker.ruleDownloadProxy);
          assert.ok(!Object.hasOwn(source, 'path'));
          const provider = out['rule-providers'][source.name];
          assert.match(provider.path, /^\.\/ruleset\/v12-managed\/.+\.[a-z]+$/);
          assert.equal(provider.url, source.url);
          assert.equal(provider.format, source.format);
          assert.equal(provider.behavior, source.behavior);
        }
      }
      assert.equal(control.type, 'select');
      assert.ok(!control.hidden);
      const [ai, video] = out['x-v14-generated'].dualFallback?.lanes.map(l => l.root) ?? ['高纯净度AI用', '高网速视频用'];
      assert.equal(control['default-selected'], ai);
      assert.deepEqual(control.proxies.slice(0, 2), [ai, video]);
      const marker = out['x-v14-generated'].dualFallback;
      const actions = [marker?.direct ?? '直连 direct', marker?.reject ?? '拒绝 reject'];
      const manual = (fixture.proxies ?? []).map(({name}) => marker?.nodeAliases?.[name] ?? name);
      assert.deepEqual(control.proxies, [ai, video, ...actions, ...manual]);
      assert.deepEqual(control.use ?? [], Object.keys(fixture['proxy-providers'] ?? {}));
      assert.equal(new Set(control.proxies).size, control.proxies.length);
      for (const name of [control.name, 'GLOBAL']) {
        assert.ok(!out.rules.some(r => r.split(',').includes(name)));
        assert.ok(!groups.slice(0, router ? -3 : -2).some(g => g.proxies?.includes(name)));
        assert.ok(!JSON.stringify(out.dns).includes('#' + name));
        assert.equal(out['x-v14-generated'].groups.filter(n => n === name).length, 1);
      }
      assert.deepEqual(apply(out), out, file + ' idempotence');
      count++;
    }
    assert.throws(() => apply({proxies: [node('GLOBAL')]}), /GLOBAL/);
    assert.throws(() => apply({proxies: [{...node('A'), 'dialer-proxy': 'GLOBAL'}]}), /GLOBAL/);
  }
  const conf = read(scripts.shadowrocket);
  const section = conf.split('[Proxy Group]')[1].split('[Rule]')[0].trim().split(/\r?\n/);
  assert.match(section.at(-1), /^全局模式 = select,高纯净度AI用,高网速视频用,直连 direct,拒绝 reject,policy-regex-filter=.+policy-select-name=高纯净度AI用,select=0$/);
  assert.ok(!conf.split('[Rule]')[1].includes('全局模式'));
}
console.log('Verified', count, 'global selectors and two Shadowrocket manual selectors.');
