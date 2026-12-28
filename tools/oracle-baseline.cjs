'use strict';
// Undo the Oracle rows and provider marker shorthand before comparing to rc.52 / IPv4 rc.43.
// Keep this expectation independent of the live policy and of generated entries.
const assert = require('node:assert/strict');
const {compact} = require('../releases/v14.3/tools/lib/compact-tables.cjs');
const exact = 'oracle.112.2o7.net';
const suffixes = [
  'oracle.com', 'oraclecloud.com', 'oraclecloud.net', 'oraclecloudapps.com',
  'customer-oci.com', 'ocir.io', 'oracleimg.com', 'oracleinfinity.io',
  'oracleiaas.com', 'oracledx.com', 'oracleemaildelivery.com', 'oracle-ocna.com',
  'oraclegha.com', 'oraclecorp.com', 'oraclegoviaas.com', 'oraclegovcloud.com',
  'oraclegovcloud.uk', 'oraclecloud.eu', 'oraclecloud8.com', 'oraclecloud9.com',
  'oraclecloud10.com', 'oraclecloud14.com', 'oraclecloud15.com', 'oraclecloud20.com',
  'oraclecloud21.com', 'oraclecloud23.com', 'oraclecloud24.com', 'oraclecloud26.com',
  'oraclecloud29.com', 'oraclecloud35.com', 'oraclecloud42.com', 'oraclecloud51.com',
  'oraclecloud52.com', 'oracle-tencent.com', 'oracle-tencent.net', 'oracle-tencent.org'
];
const rows = [exact, ...suffixes.map(s => '+.' + s)];

function ruleMode(config) {
  const cn = config['x-v14-generated'].embeddedDomainClassifiers.find(c => c.tag === 'cn');
  const provider = config['rule-providers'][cn.provider];
  assert.equal(provider.type, 'inline');
  assert.equal(provider.behavior, 'domain');
  assert.equal(cn.records, provider.payload.length);
  assert.deepEqual(provider.payload.splice(-rows.length), rows);
  cn.records -= rows.length;
  // The global-mode projection has already restored proxy. Reconstruct
  // path before it, preserving the order of the original full marker.
  const marker = config['x-v14-generated'];
  if (!marker.dualFallback) {
    for (const source of marker.ruleSources) {
      assert.ok(!Object.hasOwn(source, 'path'));
      const entry = config['rule-providers'][source.name];
      assert.ok(entry.path && entry.url === source.url);
      assert.equal(source.proxy, marker.ruleDownloadProxy);
      delete source.proxy;
      source.path = entry.path;
      source.proxy = marker.ruleDownloadProxy;
    }
  }
}

function shadowrocket(source) {
  const direct = ' = server:https://dns.alidns.com/dns-query#proxy=' + encodeURIComponent('国内网站') +
    ',https://doh.pub/dns-query#proxy=' + encodeURIComponent('国内网站');
  const guarded = ' = server:https://94.140.14.140/dns-query#proxy=' + encodeURIComponent('漏网之鱼');
  const added = new Set(['DOMAIN,' + exact + ',国内网站', exact + direct]);
  for (const suffix of suffixes) {
    added.add('DOMAIN-SUFFIX,' + suffix + ',国内网站');
    for (const prefix of ['', '*.']) {
      added.add(prefix + suffix + direct);
      for (const name of ['stun.', 'turn.']) {
        added.add(prefix + name + suffix + guarded);
        added.add(prefix + name + '*.' + suffix + guarded);
      }
    }
  }
  const prior = source.split('\n').filter(line => !added.delete(line));
  assert.deepEqual([...added], [], 'Missing Oracle rows or wrong DNS policy');
  return prior.join('\n');
}

function previous(file, source) {
  if (file.endsWith('.conf')) return shadowrocket(source);
  // Match only the suffix of the embedded CN payload, encoded by the public codec.
  const encoded = compact('\n' + rows.join('\n'));
  const tail = JSON.parse(encoded.slice('v14Table('.length, -1)).slice(1, -1);
  assert.equal(source.split(tail).length, 2, file);
  const prior = 'for (const s of marker.ruleSources) if (s.proxy === marker.ruleDownloadProxy) delete s.proxy;';
  const shorthand = [
    'for (const s of marker.ruleSources) {',
    'if (s.proxy === marker.ruleDownloadProxy) delete s.proxy;',
    'if (s.path === config["rule-providers"][s.name].path) delete s.path;',
    '}'
  ].join('\n');
  assert.equal(source.split(shorthand).length, 2, file);
  return source.replace(tail, '').replace(shorthand, prior);
}

module.exports = {previous, ruleMode, shadowrocket};
