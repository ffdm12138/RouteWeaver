'use strict';
// Undo the selectors and expand the provider-only metadata shorthand before
// comparing against the pre-global assets and protected rule-mode outputs.
const assert = require('node:assert/strict');

function shadowrocket(source) {
  assert.equal(source.match(/^全局模式 = select,/gm)?.length, 1);
  return source.replace(/^全局模式 = select,[^\n]+\n/m, '').replaceAll('拒绝 reject|全局模式|', '拒绝 reject|');
}

function previous(file, source) {
  if (file.endsWith('.conf')) return shadowrocket(source);
  const lines = source.split('\n');
  const start = lines.indexOf('function globalMode() {');
  assert.ok(start > 0, file);
  const end = lines.indexOf('}', start + 1);
  assert.ok(end > start && end - start < 12);
  lines.splice(start, end - start + 1);
  return lines.filter(l => l !== 'if (g.name === "GLOBAL") continue;' &&
    l !== 'if (ref === "GLOBAL") v14Fail(owner + " 不能引用全局模式入口 GLOBAL。");' &&
    l !== 'for (const s of marker.ruleSources) if (s.proxy === marker.ruleDownloadProxy) delete s.proxy;' &&
    l !== 'globalMode();').join('\n');
}

function ruleMode(config) {
  const output = JSON.parse(JSON.stringify(config));
  const last = output['proxy-groups'].splice(-2);
  assert.deepEqual(last.map(g => g.name), ['GLOBAL', '全局模式']);
  assert.deepEqual(output['x-v14-generated'].groups.splice(-2), ['GLOBAL', '全局模式']);
  const marker = output['x-v14-generated'];
  if (!marker.dualFallback) {
    for (const source of marker.ruleSources) {
      assert.ok(!Object.hasOwn(source, 'proxy'));
      assert.equal(output['rule-providers'][source.name].proxy, marker.ruleDownloadProxy);
      source.proxy = marker.ruleDownloadProxy;
    }
  }
  return output;
}

module.exports = {previous, shadowrocket, ruleMode};
