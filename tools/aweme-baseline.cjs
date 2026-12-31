'use strict';
// Reconstruct rc.53 / IPv4 rc.44 by removing exactly one host.
const assert = require('node:assert/strict');
const {compact} = require('../releases/v14.3/tools/lib/compact-tables.cjs');
const host = 'aweme.snssdk.com';

function ruleMode(config) {
  const cn = config['x-v14-generated'].embeddedDomainClassifiers.find(c => c.tag === 'cn');
  const provider = config['rule-providers'][cn.provider];
  assert.equal(provider.type, 'inline');
  assert.equal(provider.behavior, 'domain');
  assert.equal(cn.records, provider.payload.length);
  const index = provider.payload.indexOf(host);
  assert.ok(index >= 0 && index === provider.payload.lastIndexOf(host));
  provider.payload.splice(index, 1);
  cn.records--;
}

function shadowrocket(source) {
  const group = encodeURIComponent('国内网站');
  const expected = new Set([
    'DOMAIN,' + host + ',国内网站',
    host + ' = server:https://dns.alidns.com/dns-query#proxy=' + group + ',https://doh.pub/dns-query#proxy=' + group
  ]);
  const prior = source.split('\n').filter(line => !expected.delete(line));
  assert.deepEqual([...expected], []);
  return prior.join('\n');
}

function previous(file, source) {
  if (file.endsWith('.conf')) return shadowrocket(source);
  const encoded = compact('\n' + host);
  const row = JSON.parse(encoded.slice('v14Table('.length, -1)).slice(1, -1);
  assert.equal(source.split(row).length, 2, file);
  return source.replace(row, '');
}

module.exports = {previous, ruleMode, shadowrocket};
