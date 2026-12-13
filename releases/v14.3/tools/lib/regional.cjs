'use strict';
// Apply user-reviewed geographical exceptions to locked input, never to arbitrary CN IPs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = function regional(root) {
  const read = name => fs.readFileSync(path.join(root, 'data/rules', name), 'utf8');
  const config = JSON.parse(read('regional-services.json'));
  const ms = config.microsoft;
  const rows = name => read('reviewed/v12r-domain-' + name + '.list').trim().split(/\r?\n/);
  const msCN = rows('microsoft_at_cn'), msAll = rows('microsoft-mrs'), bili = rows('bilibili');
  const suffix = msCN.filter(r => r.startsWith('DOMAIN-SUFFIX,') && r.endsWith('.cn'))
    .map(r => r.split(',')[1]).filter(d => !ms.keepShared.includes(d));
  assert.equal(suffix.length, 99, 'Review the China and shared-infrastructure split again');
  for (const d of ms.cnSuffixes) assert.ok(msCN.includes('DOMAIN-SUFFIX,' + d), d);
  for (const d of ms.cnHosts) assert.ok(msCN.includes('DOMAIN,' + d), d);
  for (const d of config.mainlandBilibili) assert.ok(bili.includes('DOMAIN-SUFFIX,' + d), d);
  for (const d of ms.international) assert.ok(msAll.includes('+.' + d), d);
  for (const d of ms.internationalHosts) assert.ok(msAll.includes('+.azure.com') && (d==='azure.com'||d.endsWith('.azure.com')),d);
  const appleRows = rows('apple_at_cn').map(row=>row.split(','));
  assert.equal(appleRows.length,296);
  const apple = appleRows.filter(([k])=>k==='DOMAIN-SUFFIX').map(([,h])=>h);
  for (const d of config.apple) assert.ok(apple.includes(d));
  const appleExact = appleRows.filter(([k])=>k==='DOMAIN').map(([,h])=>h);
  assert.equal(apple.length+appleExact.length,appleRows.length);
  const githubExact = msAll.filter(r => /^github[-a-z0-9]+\.s3\.amazonaws\.com$/.test(r));
  assert.ok(githubExact.length >= 5);
  suffix.push(...ms.cnSuffixes, ...config.mainlandBilibili);
  const exact = ms.cnHosts;
  const github = ms.githubSharedOverrides;
  const msName = '微软国际', appleName = '苹果服务';
  const rename = name => name==='微软生态' ? msName : name==='苹果国际' ? appleName : name;
  const match = host => exact.includes(host) || suffix.some(d => host===d || host.endsWith('.'+d));
  const payload = suffix.map(d => '+.' + d).concat(exact);
  assert.equal(new Set(payload).size,payload.length);
  return {rename, suffix, exact, match, payload, github, githubExact, msName, appleName,
    international:ms.international, internationalHosts:ms.internationalHosts, apple, appleExact,
    // Literal parents win over rule-set DNS in Mihomo. Override only overlapping names.
    dnsLiterals:[...ms.cnSuffixes.map(d => '+.' + d), ...exact]};
};
