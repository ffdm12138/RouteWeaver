'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const release = require('../CURRENT_RELEASE.json');

const expected = '高网速视频用';
assert.equal(release.microsoftDefault, expected);
const tracks = {
  main: release.entries,
  'ipv4-only': release.variants['ipv4-only'].entries,
};
let checks = 0;
for (const [track, entries] of Object.entries(tracks)) {
  for (const [client, entry] of Object.entries({...entries, openwrt: release.openwrt.entries[track],
    projectClash: release.projectClash.entries[track]})) {
    const source = fs.readFileSync(path.resolve(__dirname, '..', entry), 'utf8');
    if (entry.endsWith('.conf')) {
      const selector = source.split(/\r?\n/).find(line => line.startsWith('微软生态 = '));
      assert.ok(selector?.includes(`,policy-select-name=${expected},`), entry);
      checks += 1;
      continue;
    }
    const modes = track === 'ipv4-only' ? ['ipv4-local'] : ['ipv4-local', 'dual-stack'];
    if (track === 'main' && client !== 'openwrt') modes.push('auto');
    for (const mode of modes) {
      const input = {'x-routeweaver': {'network-mode': mode},
        proxies: [{name: 'Fixture', type: 'socks5', server: '127.0.0.1', port: 1080, udp: true}]};
      const config = vm.runInNewContext(source + '\nmain(input, "Microsoft fixture");',
        {input, console: {log() {}}}, {timeout: 5000});
      const selector = config['proxy-groups'].find(group => group.name === '微软生态');
      assert.equal(selector?.['default-selected'], expected, `${entry} / ${mode}`);
      assert.ok(selector.proxies.includes('高纯净度AI用'), entry);
      checks += 1;
    }
  }
}
console.log(`Microsoft default passed in ${checks} entry/mode combinations.`);
