'use strict';
// Compare to the immediately preceding signed-off files (including OpenWrt's
// 15 s probes). Undo only the compact encoding and three exact exceptions.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const direct = 'speed-api.codexradar.com';
const domestic = ['jzts.cmpassport.com', 'log1.cmpassport.com'];

function withoutHosts(text) {
  const rows = text.split('\n');
  assert.deepEqual(rows.splice(-2), domestic);
  return rows.join('\n');
}

function previous(file, source) {
  if (file.endsWith('.conf')) {
    const removed = [];
    const before = source.split('\n').filter(line => {
      for (const host of [direct, ...domestic]) {
        if (line === 'DOMAIN,' + host + ',' + (host === direct ? 'DIRECT' : '国内网站') ||
            line.startsWith(host + ' = server:')) {
          removed.push(host);
          return false;
        }
      }
      return true;
    });
    assert.deepEqual(removed.sort(), [direct, direct, ...domestic, ...domestic].sort());
    return before.join('\n');
  }
  const lines = source.split('\n');
  const start = lines.findIndex(s => s.startsWith('const V14_TABLE_PARTS = '));
  assert.ok(start > 0);
  const codec = lines.splice(start, 4).join('\n');
  // Exercise the actual standalone decoder, including escaped tokens.
  const decode = vm.runInNewContext(codec + '\nv14Table', {}, {timeout: 1000});
  assert.equal(decode('"~00~0H"'), '~0~H');
  const additions = new Set([
    'const directHosts = ["speed-api.codexradar.com"];',
    'for (const host of directHosts) add("DOMAIN," + host, "DIRECT");',
    'for (const host of directHosts) dnsPolicy[host] = V14.directDns.slice();'
  ]);
  let tables = 0;
  const prior = lines.filter(line => !additions.delete(line)).map(line => {
    const match = /^const (V14_COMPANY_CORE|V14_REVIEWED_DOMAINS|V14_SERVICES) = v14Table\((.*)\);$/.exec(line);
    if (!match) return line;
    tables++;
    const data = decode(JSON.parse(match[2]));
    if (match[1] === 'V14_REVIEWED_DOMAINS') data.cn.payloadText = withoutHosts(data.cn.payloadText);
    return 'const ' + match[1] + ' = ' + JSON.stringify(data) + ';';
  }).join('\n');
  assert.equal(tables, 3);
  assert.equal(additions.size, 0);
  assert.ok(Buffer.byteLength(prior) - Buffer.byteLength(source) >= 14000, file);
  return prior;
}

// Restore the historical rule-mode fixture for the separate full-layout test.
function ruleMode(config) {
  const marker = config['x-v14-generated'];
  const cn = marker.embeddedDomainClassifiers.find(entry => entry.tag === 'cn');
  const payload = config['rule-providers'][cn.provider].payload;
  assert.deepEqual(payload.splice(-2), domestic);
  cn.records -= domestic.length;
  const rule = 'DOMAIN,' + direct + ',DIRECT';
  assert.equal(config.rules.filter(r => r === rule).length, 1);
  config.rules.splice(config.rules.indexOf(rule), 1);
  const policy = config.dns['nameserver-policy'];
  assert.deepEqual(policy[direct], config.dns['direct-nameserver']);
  delete policy[direct];
  if (marker.platform === 'openwrt') {
    for (const group of config['proxy-groups'].filter(g => g.type === 'fallback')) {
      assert.equal(group.interval, 15);
      group.interval = 3;
    }
  }
}
module.exports = {previous, ruleMode};
