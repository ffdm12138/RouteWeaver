'use strict';
// Compile the shared rules with Concord's own provider handling and entry points.
// Neither output loads nor executes the Mihomo FlClash script.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {compile, renameMain, omitExplicitTunRouteAddress} =
  require('../releases/v14.3/tools/lib/compile-entries.cjs');
const root = path.resolve(__dirname, '..');
const base = path.join(root, 'releases/v14.3');
const read = name => fs.readFileSync(path.join(base, name), 'utf8').replaceAll('\r\n', '\n');
const target = file => read('runtime/concord/' + file + '.js.in');
const entries = require('../CURRENT_RELEASE.json').flClashConcord.entries;
const check = process.argv.includes('--check');

function anchor(source, text) {
  const at = source.indexOf(text);
  assert.ok(at >= 0 && source.lastIndexOf(text) === at, 'Changed shared source boundary: ' + text);
  return at;
}

// Reuse the reviewed DNS/hosts/IPv6 veto sections, never emit the jq provider functions.
function ipv4Only() {
  const source = read('../../tools/ipv4-only-runtime.js');
  const at = text => anchor(source, text);
  return source.slice(0, at('const RW4_FORCE_FAMILY')) +
    source.slice(at('function rw4Resolver('), at('  if (RW4_ACCEPT_SERIALIZED')) +
    source.slice(at('  if (!v14Object(input))'), at('  for (const provider of Object.values(prepared[')) +
    target('ipv4-providers') + '\n' +
    source.slice(at('  for (const key of ["nameserver", "fallback",'));
}

const local = read('tools/ipv4-local-adapter.js');
const legacyAddress = '  config.tun["inet6-address"] = ["fdfe:dcba:9876::1/126"];\n';
anchor(local, legacyAddress);
const localMode = renameMain(local.replace(legacyAddress, ''), 'v14IPv4LocalMain');
const functions = Object.fromEntries(['v14NetworkDefaults', 'v14ProviderGuard'].map(name =>
  [name, {file: 'runtime/concord/' + name + '.js.in', before: '\n'}]));
const {entries: compiled} = compile(base, {
  functions,
  emit(platform, policy) {
    if (!Object.hasOwn(entries.main, platform)) return;
    return renameMain(policy, 'v14NetworkModeBase')
      .replace('Mihomo-Darwin-utun', 'Concord-Darwin-utun')
      .replace('正则交由 Mihomo 检查', '正则交由 Concord 检查');
  },
});
for (const [track, files] of Object.entries(entries)) {
  const main = track === 'main' ? target('main') : ipv4Only();
  for (const [platform, file] of Object.entries(files)) {
    const policy = compiled.find(item => item.platform === platform).code;
    const darwin = part => platform === 'macosFlClash' && part.includes('  config.tun["route-address"] =')
      ? omitExplicitTunRouteAddress(part) : part;
    const body = ['// RouteWeaver · FlClash 0.9.6+ · Concord · ' + track, policy.trimEnd(),
      darwin(localMode).trimEnd(), darwin(main).trimEnd(), ''].join('\n');
    assert.equal((body.match(/^function main\(/gm) || []).length, 1);
    assert.ok(Buffer.byteLength(body) <= 131072, file + ' exceeds 128 KiB');
    const dest = path.join(root, file);
    if (check) assert.ok(fs.readFileSync(dest).equals(Buffer.from(body)), file + ' needs rebuilding');
    else fs.writeFileSync(dest, body);
  }
}
console.log(check ? 'Concord entries verified' : 'Concord entries built');
