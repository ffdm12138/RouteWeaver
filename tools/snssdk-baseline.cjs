'use strict';
// Project the new suffix back to the single reviewed host in rc.54 / IPv4 rc.45.
const assert = require('node:assert/strict');
const {compact} = require('../releases/v14.3/tools/lib/compact-tables.cjs');
const suffix = 'snssdk.com';
const exact = 'aweme.' + suffix;
const row = '+.' + suffix;

function ruleMode(config) {
  const cn = config['x-v14-generated'].embeddedDomainClassifiers.find(c => c.tag === 'cn');
  const provider = config['rule-providers'][cn.provider];
  assert.equal(provider.type, 'inline');
  assert.equal(provider.behavior, 'domain');
  assert.equal(cn.records, provider.payload.length);
  assert.deepEqual(provider.payload.filter(h => h === suffix || h.endsWith('.' + suffix)), [row]);
  provider.payload[provider.payload.indexOf(row)] = exact;
}

function replaceOnce(source, from, to) {
  assert.equal(source.split(from).length, 2, from);
  return source.replace(from, to);
}

function shadowrocket(source) {
  const direct = ' = server:https://dns.alidns.com/dns-query#proxy=' + encodeURIComponent('国内网站') +
    ',https://doh.pub/dns-query#proxy=' + encodeURIComponent('国内网站');
  const guarded = ' = server:https://94.140.14.140/dns-query#proxy=' + encodeURIComponent('漏网之鱼');
  const dns = [suffix + direct, '*.' + suffix + direct];
  for (const label of ['stun.', 'turn.'])
    for (const middle of ['', '*.'])
      for (const prefix of ['', '*.'])
        dns.push(prefix + label + middle + suffix + guarded);
  const prior = replaceOnce(source, '\nDOMAIN-SUFFIX,' + suffix + ',国内网站\n', '\nDOMAIN,' + exact + ',国内网站\n');
  return replaceOnce(prior, '\n' + dns.join('\n') + '\n', '\n' + exact + direct + '\n');
}

function previous(file, source) {
  if (file.endsWith('.conf')) return shadowrocket(source);
  const encode = host => JSON.parse(compact('\n' + host).slice('v14Table('.length, -1)).slice(1, -1);
  return replaceOnce(source, encode(row), encode(exact));
}

module.exports = {previous, ruleMode, shadowrocket};
