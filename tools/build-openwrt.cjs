'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {renameMain} = require('../releases/v14.3/tools/lib/compile-entries.cjs');
const {loadTailscalePolicy} = require('../releases/v14.3/tools/lib/tailscale-policy.cjs');
const release = require('../CURRENT_RELEASE.json');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sources = {main: release.entries.android, 'ipv4-only': release.variants['ipv4-only'].entries.android};
const adapter = read('tools/openwrt-adapter.js');
const {source: derpSource, ipv4Hosts} = loadTailscalePolicy(path.join(root, 'releases/v14.3'));
const nativeDirect = {schema: 1, source: derpSource.url, sha256: derpSource.sha256, ipv4Hosts};
const check = process.argv.includes('--check');
for (const [track, source] of Object.entries(sources)) {
  const destination = release.openwrt.entries[track];
  const policy = renameMain(read(source), 'v14OpenWrtPolicy');
  const code = '// RouteWeaver public profile for OpenWrt/OpenClash. Apply on the server.\n' +
    'const RW_OPENWRT_IPV4_ONLY = ' + (track === 'ipv4-only') + ';\n' +
    'const RW_OPENWRT_NATIVE_DIRECT = ' + JSON.stringify(nativeDirect) + ';\n' + policy + '\n' + adapter;
  assert.ok(Buffer.byteLength(code) <= 131072, destination + ' exceeds 128 KiB');
  if (check) {
    assert.equal(read(destination), code, destination + ' is stale');
  } else {
    const file = path.join(root, destination);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, code);
  }
}
console.log('OpenWrt generation passed for both tracks.');
