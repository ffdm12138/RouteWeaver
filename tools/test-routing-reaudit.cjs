'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const release = require('../CURRENT_RELEASE.json');

const host = 'lh3.googleusercontent.com';
const nodeName = '谷歌服务';
const input = {
  proxies: [nodeName, `${nodeName} [V14]`].map(name => ({
    name, type: 'socks5', server: 'node.example', port: 1080, udp: true,
  })),
};
let count = 0;
for (const [track, entries] of Object.entries({main: release.entries, 'ipv4-only': release.variants['ipv4-only'].entries})) {
  for (const file of [...Object.values(entries), release.openwrt.entries[track], release.projectClash.entries[track]]) {
    if (!file.endsWith('.js')) continue;
    const context = vm.createContext({});
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
    const config = JSON.parse(JSON.stringify(context.main(input, 'Synthetic collision')));
    const policies = config.dns['nameserver-policy'];
    const googleGroup = config['proxy-groups'].find(group => group.name === `${nodeName} [V14-2]`);
    assert.ok(googleGroup, file);
    assert.equal(config.rules.find(rule => rule.startsWith(`DOMAIN,${host},`)), `DOMAIN,${host},${googleGroup.name}`, file);
    assert.deepEqual(policies[host], policies['+.google.com'], file);
    assert.ok(policies[host].every(dns => dns.split('#')[1].split('&')[0] === googleGroup.name), file);

    const expected = file.includes('/openwrt/') ? config.dns['direct-nameserver'] :
      [track === 'main' ? 'system://' : 'system://#disable-ipv6=true&disable-qtype-64=true&disable-qtype-65=true'];
    for (const domain of ['+.edu.cn', '+.ac.cn']) assert.deepEqual(policies[domain], expected, file);
    count++;
  }
}
assert.equal(count, 16);
console.log(`Verified Google rule and DNS group collisions plus campus DNS policy in ${count} JavaScript entries.`);
